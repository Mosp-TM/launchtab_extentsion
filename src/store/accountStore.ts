import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SyncedShortcut } from "@/lib/account/mergeShortcuts";

export interface Tokens {
  access: string;
  refresh: string;
  /** When the access token ends, in milliseconds. */
  accessEnds: number;
}

/** What this browser and the account both had after the last sync. */
export interface SyncedList {
  version: number;
  list: SyncedShortcut[];
  /** When the account was asked last, in milliseconds. */
  checkedAt: number;
}

export type SyncStatus = "saved" | "syncing" | "offline" | "tooMany";

interface AccountState {
  tokens: Tokens | null;
  name: string;
  synced: SyncedList | null;
  status: SyncStatus;
}

const SIGNED_OUT: AccountState = {
  tokens: null,
  name: "",
  synced: null,
  status: "saved",
};

export const useAccountStore = create<AccountState>()(
  persist(() => SIGNED_OUT, {
    name: "account-store",
    // The status belongs to one tab only.
    partialize: ({ tokens, name, synced }) => ({ tokens, name, synced }),
  }),
);

/** The shortcuts stay in this browser and in the account. */
export const forgetAccount = () => useAccountStore.setState(SIGNED_OUT);
