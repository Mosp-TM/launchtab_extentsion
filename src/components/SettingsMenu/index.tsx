"use client";

import { Settings01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/constants/languages";
import { useSettingsStore } from "@/store/settingsStore";
import { ClockTab } from "./ClockTab";
import { GeneralTab } from "./GeneralTab";
import { WallpaperTab } from "./WallpaperTab";

const GITHUB_URL = "https://github.com/Mosp-TM/launchtab_extentsion";

export default function SettingsMenu() {
  const language = useSettingsStore((state) => state.language);
  const t = useTranslation(language);

  const tabs = [
    { id: "general", label: t("general"), content: <GeneralTab /> },
    { id: "wallpaper", label: t("wallpaper"), content: <WallpaperTab /> },
    { id: "clock", label: t("clock"), content: <ClockTab /> },
  ];

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={t("settings")}
          className="fixed bottom-4 right-4 z-30 h-10 w-10 rounded-full text-white/70 hover:bg-white/10 hover:text-white dark:hover:bg-white/10"
        >
          <HugeiconsIcon icon={Settings01Icon} size={16} strokeWidth={1.5} />
        </Button>
      </DialogTrigger>

      <DialogContent className="flex h-[min(38rem,88vh)] w-[calc(100%-2rem)] max-w-xl flex-col gap-0 overflow-hidden rounded-2xl p-0">
        <DialogTitle className="px-6 pb-3 pt-5 text-base">
          {t("settings")}
        </DialogTitle>
        <DialogDescription className="sr-only">
          {t("settings")}
        </DialogDescription>

        <Tabs
          defaultValue="general"
          className="flex min-h-0 flex-1 flex-col items-start"
        >
          <TabsList className="mx-6 shrink-0">
            {tabs.map((tab) => (
              <TabsTrigger key={tab.id} value={tab.id} className="px-4">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {tabs.map((tab) => (
            <TabsContent
              key={tab.id}
              value={tab.id}
              className="min-h-0 w-full flex-1 overflow-y-auto px-6 py-3"
            >
              {tab.content}
            </TabsContent>
          ))}
        </Tabs>

        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          className="border-t border-border/40 px-6 py-3 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          LaunchTab · GitHub
        </a>
      </DialogContent>
    </Dialog>
  );
}
