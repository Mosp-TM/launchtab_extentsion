// A shortcut as the server keeps it. Counts of visits stay in this browser.
export interface SyncedShortcut {
  id: string;
  title: string;
  url: string;
  shortcut: string;
  open_in_new_window: boolean;
}

const sameShortcut = (one: SyncedShortcut, other: SyncedShortcut) =>
  one.id === other.id &&
  one.title === other.title &&
  one.url === other.url &&
  one.shortcut === other.shortcut &&
  one.open_in_new_window === other.open_in_new_window;

export const sameShortcuts = (one: SyncedShortcut[], other: SyncedShortcut[]) =>
  one.length === other.length &&
  one.every((shortcut, index) => sameShortcut(shortcut, other[index]));

const byId = (list: SyncedShortcut[]) =>
  new Map(list.map((shortcut) => [shortcut.id, shortcut]));

// Did this side move anything? Only shortcuts that both lists have can tell.
function wasReordered(base: SyncedShortcut[], list: SyncedShortcut[]) {
  const inBase = byId(base);
  const inList = byId(list);
  const before = base.filter(({ id }) => inList.has(id));
  const after = list.filter(({ id }) => inBase.has(id));
  return before.some(({ id }, index) => id !== after[index].id);
}

/**
 * Joins the changes of this browser (local) and of the others (remote) since
 * both had the list base. When both changed the same shortcut, local stays.
 */
export function mergeShortcuts(
  base: SyncedShortcut[],
  local: SyncedShortcut[],
  remote: SyncedShortcut[],
): SyncedShortcut[] {
  const [before, here, there] = [byId(base), byId(local), byId(remote)];
  const isChanged = (shortcut: SyncedShortcut) => {
    const old = before.get(shortcut.id);
    return !old || !sameShortcut(old, shortcut);
  };

  const [first, second] = wasReordered(base, local)
    ? [local, remote]
    : [remote, local];
  const ids = new Set([...first, ...second].map(({ id }) => id));

  return [...ids].flatMap((id) => {
    const mine = here.get(id);
    const theirs = there.get(id);
    if (mine && theirs) return [isChanged(mine) ? mine : theirs];
    // Only one side has it. New or edited there: it stays. If not, the other
    // side removed it.
    const only = (mine ?? theirs)!;
    return isChanged(only) ? [only] : [];
  });
}

const addressOf = (url: string) => {
  try {
    return new URL(url).href;
  } catch {
    return url;
  }
};

/**
 * Joins this browser's shortcuts with an account it never met. The starting
 * shortcuts are left out when the account has a list of its own already.
 */
export function firstMerge(
  local: SyncedShortcut[],
  remote: SyncedShortcut[],
  remoteVersion: number,
  isDefault: (shortcut: SyncedShortcut) => boolean,
): SyncedShortcut[] {
  if (remoteVersion === 0) return local;
  const ids = byId(remote);
  const addresses = new Set(remote.map(({ url }) => addressOf(url)));
  const added = local.filter(
    (shortcut) =>
      !isDefault(shortcut) &&
      !ids.has(shortcut.id) &&
      !addresses.has(addressOf(shortcut.url)),
  );
  return [...remote, ...added];
}
