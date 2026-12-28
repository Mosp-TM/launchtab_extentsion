"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { getTranslation } from "@/constants/languages";
import { canSignIn } from "@/lib/account/addresses";
import { finishSignIn } from "@/lib/account/signIn";
import { syncShortcuts } from "@/lib/account/syncShortcuts";
import { useAccountStore } from "@/store/accountStore";
import { useSettingsStore } from "@/store/settingsStore";
import { useTabsStore } from "@/store/tabsStore";

const WAIT_FOR_MORE = 1000;

async function welcomeBack() {
  const result = await finishSignIn();
  if (result === "none") return;
  const { language } = useSettingsStore.getState();
  if (result === "done") toast.success(getTranslation(language, "signedIn"));
  if (result === "failed")
    toast.error(getTranslation(language, "signInFailed"));
}

// Tabs share localStorage but not memory. Without this an old tab would write
// its old list over a newer one.
function followOtherTabs(event: StorageEvent) {
  if (event.key === "tabs-store") void useTabsStore.persist.rehydrate();
  if (event.key === "account-store") void useAccountStore.persist.rehydrate();
}

/** Keeps the shortcuts of this page and of the signed-in account the same. */
export function useAccountSync() {
  useEffect(() => {
    window.addEventListener("storage", followOtherTabs);
    if (!canSignIn())
      return () => window.removeEventListener("storage", followOtherTabs);

    let timer: number | undefined;
    const syncSoon = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(syncShortcuts, WAIT_FOR_MORE);
    };
    const syncWhenShown = () => {
      if (document.visibilityState === "visible") void syncShortcuts();
    };

    void welcomeBack().then(syncShortcuts);
    const stopWatching = useTabsStore.subscribe((state, before) => {
      if (state.tabs !== before.tabs && useAccountStore.getState().tokens)
        syncSoon();
    });
    document.addEventListener("visibilitychange", syncWhenShown);
    window.addEventListener("online", syncWhenShown);
    return () => {
      window.clearTimeout(timer);
      stopWatching();
      window.removeEventListener("storage", followOtherTabs);
      document.removeEventListener("visibilitychange", syncWhenShown);
      window.removeEventListener("online", syncWhenShown);
    };
  }, []);
}
