import {
  useAccountStore,
  type SyncedList,
  type SyncStatus,
} from "@/store/accountStore";
import { isDefaultTab, useTabsStore, type Tab } from "@/store/tabsStore";
import { callAccount, SignedOutError } from "./api";
import {
  firstMerge,
  mergeShortcuts,
  sameShortcuts,
  type SyncedShortcut,
} from "./mergeShortcuts";

type Saved = Pick<SyncedList, "version" | "list">;
interface ServerList {
  version: number;
  shortcuts: SyncedShortcut[];
}

// The server refuses more (ababilx/ACCOUNT_WALLET.md 1f).
const MAX_SHORTCUTS = 200;
const MAX_TITLE = 200;
const MAX_URL = 2048;
const MAX_KEYS = 50;
const CHECK_EVERY = 60_000;
const MAX_TRIES = 5;

/** A tab the server cannot keep stays in this browser only. */
const canSync = (tab: Tab) =>
  /^https?:\/\/[^/]/i.test(tab.url) &&
  tab.url.length <= MAX_URL &&
  tab.title.trim() !== "";

const toSynced = (tabs: Tab[]): SyncedShortcut[] =>
  tabs.filter(canSync).map((tab) => {
    const keys = tab.shortcut ?? "";
    return {
      id: tab.id,
      title: [...tab.title].slice(0, MAX_TITLE).join(""),
      url: tab.url,
      shortcut: keys.length <= MAX_KEYS ? keys : "",
      open_in_new_window: tab.openInNewWindow ?? false,
    };
  });

function showInThisBrowser(list: SyncedShortcut[]) {
  useTabsStore.setState(({ tabs }) => {
    const known = new Map(tabs.map((tab) => [tab.id, tab]));
    const synced = list.map(
      (shortcut): Tab => ({
        id: shortcut.id,
        title: shortcut.title,
        url: shortcut.url,
        shortcut: shortcut.shortcut || undefined,
        openInNewWindow: shortcut.open_in_new_window,
        createdAt: known.get(shortcut.id)?.createdAt ?? Date.now(),
        visitCount: known.get(shortcut.id)?.visitCount ?? 0,
      }),
    );
    return { tabs: [...synced, ...tabs.filter((tab) => !canSync(tab))] };
  });
}

function joinWith(
  local: SyncedShortcut[],
  remote: Saved,
  base: SyncedList | null,
) {
  // An account with an older version than before is not the list we knew.
  return base && remote.version >= base.version
    ? mergeShortcuts(base.list, local, remote.list)
    : firstMerge(local, remote.list, remote.version, isDefaultTab);
}

const readList = ({ version, shortcuts }: ServerList): Saved => ({
  version,
  list: shortcuts,
});

/** Sends the joined list until nobody else saved in between. */
async function save(
  local: SyncedShortcut[],
  base: SyncedList | null,
): Promise<Saved> {
  const first = await callAccount<ServerList>("GET", "/shortcuts");
  if (first.status !== 200) throw new Error(`read: ${first.status}`);
  let remote = readList(first.data);

  for (let tries = 0; tries < MAX_TRIES; tries++) {
    const list = joinWith(local, remote, base);
    if (remote.version > 0 && sameShortcuts(list, remote.list)) return remote;
    if (list.length > MAX_SHORTCUTS) throw new TooManyError();
    const answer = await callAccount<ServerList>("PUT", "/shortcuts", {
      version: remote.version,
      shortcuts: list,
    });
    if (answer.status === 200) return { version: answer.data.version, list };
    if (answer.status !== 409) throw new Error(`save: ${answer.status}`);
    remote = readList(answer.data);
  }
  throw new Error("other browsers keep saving");
}

class TooManyError extends Error {}

const setStatus = (status: SyncStatus) => useAccountStore.setState({ status });

async function syncOnce() {
  // Another tab may have changed both while this one was in the background.
  await useTabsStore.persist.rehydrate();
  await useAccountStore.persist.rehydrate();
  const { tokens, synced } = useAccountStore.getState();
  if (!tokens) return;

  const sent = toSynced(useTabsStore.getState().tabs);
  const isUnchanged = synced !== null && sameShortcuts(sent, synced.list);
  if (isUnchanged && Date.now() - synced.checkedAt < CHECK_EVERY) return;

  setStatus("syncing");
  const saved = await save(sent, synced);
  // Signed out meanwhile: the answer belongs to nobody.
  if (!useAccountStore.getState().tokens) return;

  // Changes made here while the server was answering are kept; the next sync
  // sends them.
  await useTabsStore.persist.rehydrate();
  const now = toSynced(useTabsStore.getState().tabs);
  const shown = mergeShortcuts(sent, now, saved.list);
  if (!sameShortcuts(shown, now)) showInThisBrowser(shown);
  useAccountStore.setState({
    synced: { ...saved, checkedAt: Date.now() },
    status: "saved",
  });
}

/** Brings this browser and the account together. Tabs take turns. */
export async function syncShortcuts() {
  if (!useAccountStore.getState().tokens) return;
  try {
    await navigator.locks.request("launchtab-sync", syncOnce);
  } catch (error) {
    if (error instanceof SignedOutError) return;
    setStatus(error instanceof TooManyError ? "tooMany" : "offline");
  }
}
