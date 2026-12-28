"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { getTranslation } from "@/constants/languages";
import { canSignIn } from "@/lib/account/addresses";
import { signOut, startSignIn } from "@/lib/account/signIn";
import { useAccountStore, type SyncStatus } from "@/store/accountStore";
import { useSettingsStore } from "@/store/settingsStore";

const STATUS_TEXT: Record<SyncStatus, string> = {
  saved: "shortcutsSaved",
  syncing: "shortcutsSyncing",
  offline: "shortcutsOffline",
  tooMany: "shortcutsTooMany",
};

export function AccountRow() {
  const language = useSettingsStore((state) => state.language);
  const { tokens, name, status } = useAccountStore();
  const [isBusy, setIsBusy] = useState(false);
  const t = (key: string) => getTranslation(language, key);
  if (!canSignIn()) return null;

  const isSignedIn = tokens !== null;
  const press = async () => {
    setIsBusy(true);
    await (isSignedIn ? signOut() : startSignIn());
    setIsBusy(false);
  };

  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-foreground">
          {isSignedIn ? name || "AbabilX" : t("account")}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {t(isSignedIn ? STATUS_TEXT[status] : "accountHint")}
        </p>
      </div>
      <Button
        variant={isSignedIn ? "ghost" : "default"}
        size="sm"
        disabled={isBusy}
        onClick={press}
      >
        {t(isSignedIn ? "signOut" : "signIn")}
      </Button>
    </div>
  );
}
