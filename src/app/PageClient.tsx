"use client";

import { useRef, useState } from "react";
import Clock from "@/components/Home/ClockZone/Clock";
import TabsZone from "@/components/Home/TabsZone";
import SettingsMenu from "@/components/SettingsMenu";
import {
  HomeSearchBar,
  type HomeSearchBarHandle,
} from "@/components/Home/HomeSearchBar";
import StickyAlarmDialog from "@/components/Notepad/StickyAlarmDialog";
import { DEFAULT_WALLPAPER_URL, useSettingsStore } from "@/store/settingsStore";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { useAccountSync } from "@/hooks/useAccountSync";
import { useMediaUrl } from "@/hooks/useMediaUrl";
import { useDailyWallpaper } from "@/hooks/useDailyWallpaper";
import { useStickyNoteAlarms } from "@/hooks/useStickyNoteAlarms";
import { cn } from "@/lib/utils";
import { BackgroundLayer } from "./_components/BackgroundLayer";
import { SidebarOverlay } from "./_components/SidebarOverlay";

export function PageClient() {
  const { showClock, showRightSidebar, backgroundImage, autoFocusSearch } =
    useSettingsStore();
  const { url: backgroundImageUrl } = useMediaUrl(
    backgroundImage ?? DEFAULT_WALLPAPER_URL,
  );
  const [isSidebarVisible, setIsSidebarVisible] = useState(false);
  const [isSearchSuggestionsOpen, setIsSearchSuggestionsOpen] = useState(false);
  const searchRef = useRef<HomeSearchBarHandle>(null);

  useKeyboardShortcuts({
    onSearchFocus: (initialQuery) => {
      searchRef.current?.focus(initialQuery ?? "");
    },
  });
  useDailyWallpaper();
  useAccountSync();
  useStickyNoteAlarms();

  return (
    <div className="relative isolate min-h-screen w-full overflow-hidden">
      <BackgroundLayer url={backgroundImageUrl} />

      {showClock && <Clock />}

      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center px-4 pb-20 pt-[34vh]">
        <HomeSearchBar
          ref={searchRef}
          variant="launchpad"
          className="w-full"
          autoFocus={autoFocusSearch}
          onSuggestionsChange={setIsSearchSuggestionsOpen}
        />
        {/* Hidden, not removed, while typing: the page must not jump. */}
        <div
          inert={isSearchSuggestionsOpen}
          className={cn(
            "mt-8 w-full transition-opacity duration-150",
            isSearchSuggestionsOpen && "opacity-0",
          )}
        >
          <TabsZone />
        </div>
      </main>

      {showRightSidebar && (
        <SidebarOverlay
          isVisible={isSidebarVisible}
          onOpen={() => setIsSidebarVisible(true)}
          onClose={() => setIsSidebarVisible(false)}
        />
      )}

      <SettingsMenu />
      <StickyAlarmDialog />
    </div>
  );
}
