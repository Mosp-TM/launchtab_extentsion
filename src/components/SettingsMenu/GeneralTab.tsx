"use client";

import { useTheme } from "next-themes";
import { useSettingsStore, type Theme } from "@/store/settingsStore";
import { useTranslation } from "@/constants/languages";
import { ChoiceRow } from "./shared/ChoiceRow";
import { ToggleRow } from "./shared/ToggleRow";
import { AccountRow } from "./AccountRow";
import { DataRows } from "./DataRows";

export function GeneralTab() {
  const {
    theme,
    language,
    searchEngine,
    autoOrderTabs,
    showRightSidebar,
    autoFocusSearch,
    setTheme: saveTheme,
    setLanguage,
    setSearchEngine,
    toggleAutoOrderTabs,
    toggleShowRightSidebar,
    toggleAutoFocusSearch,
  } = useSettingsStore();
  const { setTheme } = useTheme();
  const t = useTranslation(language);

  const changeTheme = (newTheme: Theme) => {
    saveTheme(newTheme);
    setTheme(newTheme);
  };

  return (
    <div className="divide-y divide-border/40">
      <AccountRow />
      <ChoiceRow
        label={t("theme")}
        value={theme}
        onChange={changeTheme}
        options={[
          { value: "system", label: t("system") },
          { value: "light", label: t("light") },
          { value: "dark", label: t("dark") },
        ]}
      />
      <ChoiceRow
        label={t("language")}
        value={language}
        onChange={setLanguage}
        options={[
          { value: "en", label: "English" },
          { value: "bn", label: "বাংলা" },
        ]}
      />
      <ChoiceRow
        label={t("searchEngine")}
        value={searchEngine}
        onChange={setSearchEngine}
        options={[
          { value: "google", label: "Google" },
          { value: "duckduckgo", label: "DuckDuckGo" },
          { value: "bing", label: "Bing" },
          { value: "brave", label: "Brave" },
        ]}
      />
      <ToggleRow
        label={t("autoFocusSearch")}
        checked={autoFocusSearch}
        onChange={toggleAutoFocusSearch}
      />
      <ToggleRow
        label={t("autoOrderTabs")}
        checked={autoOrderTabs}
        onChange={toggleAutoOrderTabs}
      />
      <ToggleRow
        label={t("showRightSidebar")}
        checked={showRightSidebar}
        onChange={toggleShowRightSidebar}
      />
      <DataRows />
    </div>
  );
}
