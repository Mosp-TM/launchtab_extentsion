"use client";

import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DeleteConfirmDialog } from "@/components/ui/DeleteConfirmDialog";
import { useTranslation } from "@/constants/languages";
import { signOut } from "@/lib/account/signIn";
import { useAccountStore } from "@/store/accountStore";
import { useNotepadStore } from "@/store/notepadStore";
import { useSearchHistoryStore } from "@/store/searchHistoryStore";
import { useSettingsStore } from "@/store/settingsStore";
import { useTabClickHistoryStore } from "@/store/tabClickHistoryStore";
import { useTabsStore } from "@/store/tabsStore";
import { BackupRow } from "./BackupRow";
import { SettingRow } from "./shared/SettingRow";

export function DataRows() {
  const { language, resetSettings } = useSettingsStore();
  const resetTabs = useTabsStore((state) => state.resetTabs);
  const resetNotepad = useNotepadStore((state) => state.resetNotepad);
  const clearSearches = useSearchHistoryStore(
    (state) => state.clearSearchHistory,
  );
  const clearOpenedTabs = useTabClickHistoryStore(
    (state) => state.clearTabClickHistory,
  );
  const { setTheme } = useTheme();
  const t = useTranslation(language);

  const clearHistory = () => {
    clearSearches();
    clearOpenedTabs();
    toast.success(t("historyCleared"));
  };

  const resetEverything = async () => {
    // First, or the empty list would be saved to the account.
    if (useAccountStore.getState().tokens) await signOut();
    await resetSettings();
    setTheme("system");
    resetTabs();
    resetNotepad();
    clearSearches();
    clearOpenedTabs();
    window.location.reload();
  };

  return (
    <>
      <BackupRow />
      <SettingRow label={t("history")}>
        <Button variant="ghost" size="sm" onClick={clearHistory}>
          {t("clear")}
        </Button>
      </SettingRow>
      <SettingRow label={t("resetEverything")}>
        <DeleteConfirmDialog
          title={t("resetEverything")}
          description={t("resetWarning")}
          confirmText={t("reset")}
          cancelText={t("cancel")}
          onConfirm={resetEverything}
        >
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive hover:text-destructive"
          >
            {t("reset")}
          </Button>
        </DeleteConfirmDialog>
      </SettingRow>
    </>
  );
}
