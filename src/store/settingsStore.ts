import { create } from "zustand";
import { persist } from "zustand/middleware";
import { mediaStorage } from "@/lib/mediaStorage";
import {
  SHARE_SETTINGS_DEFAULTS,
  type ShareProfileSettings,
} from "@/lib/shareProfile";

import { Language } from "@/constants/languages";
import wallpapersData from "@/data/wallpapers.json";

export type Theme = "light" | "dark" | "system";
export type ClockPosition = "top-left" | "top-center" | "top-right";
export type SearchEngine = "google" | "duckduckgo" | "bing" | "brave";
export type ClockStyle =
  | "classic"
  | "modern"
  | "elegant"
  | "futuristic"
  | "retro";
export type WallpaperMode = "light" | "dark" | "both";
export type DynamicWallpaperMode = "auto" | "theme" | "time";

export interface DynamicWallpaper {
  url: string;
  mode: WallpaperMode;
}

export const DEFAULT_DYNAMIC_WALLPAPERS: DynamicWallpaper[] =
  wallpapersData as DynamicWallpaper[];

export const DEFAULT_WALLPAPER_URL = "/wallpapers/1351117.webp";

const OLD_WALLPAPER_HOST = "https://homewalpaper.imurad.me/";

export const normalizeDynamicWallpaper = (
  wallpaper: DynamicWallpaper | string,
): DynamicWallpaper => {
  if (typeof wallpaper === "string") {
    const defaultWallpaper = DEFAULT_DYNAMIC_WALLPAPERS.find(
      (candidate) => candidate.url === wallpaper,
    );

    if (defaultWallpaper) {
      return defaultWallpaper;
    }

    return {
      url: wallpaper,
      mode: "both",
    };
  }

  return wallpaper;
};

interface SettingsState {
  theme: Theme;
  language: Language;
  autoOrderTabs: boolean;
  showClock: boolean;
  showRightSidebar: boolean;
  backgroundImage: string | null;
  clockColor: string;
  clockFormat: "12h" | "24h";
  showSeconds: boolean;
  searchEngine: SearchEngine;
  clockPosition: ClockPosition;
  clockStyle: ClockStyle;
  isHydrated: boolean;
  isDynamicWallpaper: boolean;
  dynamicWallpapers: Array<DynamicWallpaper | string>;
  alarmSoundRef: string | null;
  autoFocusSearch: boolean;
  dynamicWallpaperMode: DynamicWallpaperMode;
  setTheme: (theme: Theme) => void;
  toggleAutoOrderTabs: () => void;
  toggleShowClock: () => void;
  toggleShowRightSidebar: () => void;
  toggleAutoFocusSearch: () => void;
  setBackgroundImage: (image: string | File | null) => Promise<void>;
  setClockColor: (color: string) => void;
  setClockFormat: (format: "12h" | "24h") => void;
  setShowSeconds: (show: boolean) => void;
  setSearchEngine: (engine: SearchEngine) => void;
  setClockPosition: (position: ClockPosition) => void;
  setClockStyle: (style: ClockStyle) => void;
  setLanguage: (language: Language) => void;
  setHydrated: (hydrated: boolean) => void;
  setDynamicWallpaper: (enabled: boolean) => void;
  setDynamicWallpaperMode: (mode: DynamicWallpaperMode) => void;
  ensureAlarmSoundCached: () => Promise<string | null>;
  getShareableSettings: () => ShareProfileSettings;
  applyShareProfileSettings: (settings: ShareProfileSettings) => void;
  resetSettings: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      theme: SHARE_SETTINGS_DEFAULTS.theme,
      language: SHARE_SETTINGS_DEFAULTS.language,
      autoOrderTabs: SHARE_SETTINGS_DEFAULTS.autoOrderTabs,
      showClock: SHARE_SETTINGS_DEFAULTS.showClock,
      showRightSidebar: SHARE_SETTINGS_DEFAULTS.showRightSidebar,
      backgroundImage: null,
      clockColor: SHARE_SETTINGS_DEFAULTS.clockColor,
      clockFormat: SHARE_SETTINGS_DEFAULTS.clockFormat,
      showSeconds: SHARE_SETTINGS_DEFAULTS.showSeconds,
      searchEngine: SHARE_SETTINGS_DEFAULTS.searchEngine,
      clockPosition: SHARE_SETTINGS_DEFAULTS.clockPosition,
      clockStyle: SHARE_SETTINGS_DEFAULTS.clockStyle,
      isHydrated: false,
      isDynamicWallpaper: SHARE_SETTINGS_DEFAULTS.isDynamicWallpaper,
      dynamicWallpapers: DEFAULT_DYNAMIC_WALLPAPERS,
      alarmSoundRef: null,
      autoFocusSearch: SHARE_SETTINGS_DEFAULTS.autoFocusSearch,
      dynamicWallpaperMode: "auto" as DynamicWallpaperMode,
      setTheme: (theme) => set({ theme }),
      toggleAutoOrderTabs: () =>
        set((state) => ({ autoOrderTabs: !state.autoOrderTabs })),
      toggleShowClock: () => set((state) => ({ showClock: !state.showClock })),
      toggleShowRightSidebar: () =>
        set((state) => ({ showRightSidebar: !state.showRightSidebar })),
      toggleAutoFocusSearch: () =>
        set((state) => ({
          autoFocusSearch: !state.autoFocusSearch,
        })),
      setBackgroundImage: async (image) => {
        // console.log("Setting background image in store:", image);

        // If it's a File object, store it in IndexedDB
        if (image instanceof File) {
          try {
            const id = mediaStorage.generateId();
            const mediaRef = await mediaStorage.storeMedia(id, image);
            set({ backgroundImage: mediaRef });
            // console.log("Background image stored in IndexedDB:", mediaRef);
          } catch {
            // console.error(
            //   "Failed to store background image in IndexedDB:",
            //   error,
            // );

            // Check file size for fallback decision
            const maxDataUrlSize = 5 * 1024 * 1024; // 5MB limit for data URL

            if (image.size > maxDataUrlSize) {
              // console.warn(
              //   "File too large for data URL fallback, skipping background image",
              // );
              // Don't set the background image if it's too large for data URL
              return;
            }

            // Fallback to data URL if IndexedDB fails and file is small enough
            try {
              const dataUrl = await new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (e) => resolve(e.target?.result as string);
                reader.onerror = () => reject(reader.error);
                reader.readAsDataURL(image);
              });
              set({ backgroundImage: dataUrl });
              // console.log("Background image stored as data URL fallback");
            } catch {
              // console.error(
              //   "Failed to create data URL fallback:",
              //   fallbackError,
              // );
            }
          }
        } else {
          // If it's a string (data URL or media reference), store it directly
          set({ backgroundImage: image });
        }
      },
      setClockColor: (color) => set({ clockColor: color }),
      setClockFormat: (format) => set({ clockFormat: format }),
      setShowSeconds: (show) => set({ showSeconds: show }),
      setSearchEngine: (engine) => set({ searchEngine: engine }),
      setClockPosition: (position) => set({ clockPosition: position }),
      setClockStyle: (style) => set({ clockStyle: style }),
      setLanguage: (language) => set({ language }),
      setHydrated: (hydrated) => set({ isHydrated: hydrated }),
      setDynamicWallpaper: (enabled) => set({ isDynamicWallpaper: enabled }),
      setDynamicWallpaperMode: (mode) => set({ dynamicWallpaperMode: mode }),
      ensureAlarmSoundCached: async () => {
        const existingRef = get().alarmSoundRef;
        if (existingRef) {
          return existingRef;
        }

        try {
          const response = await fetch("/video/alarmsounds.mp3");
          if (!response.ok) {
            throw new Error(`Failed to fetch alarm sound: ${response.status}`);
          }

          const blob = await response.blob();
          const file = new File([blob], "alarmsounds.mp3", {
            type: blob.type || "audio/mpeg",
          });
          const mediaId = mediaStorage.generateId();
          const mediaRef = await mediaStorage.storeMedia(mediaId, file);
          set({ alarmSoundRef: mediaRef });
          return mediaRef;
        } catch {
          // console.error("Failed to cache alarm sound:", error);
          return null;
        }
      },
      getShareableSettings: () => {
        const state = get();
        return {
          theme: state.theme,
          language: state.language,
          autoOrderTabs: state.autoOrderTabs,
          showClock: state.showClock,
          showRightSidebar: state.showRightSidebar,
          clockColor: state.clockColor,
          clockFormat: state.clockFormat,
          showSeconds: state.showSeconds,
          searchEngine: state.searchEngine,
          clockPosition: state.clockPosition,
          clockStyle: state.clockStyle,
          isDynamicWallpaper: state.isDynamicWallpaper,
          autoFocusSearch: state.autoFocusSearch,
        };
      },
      applyShareProfileSettings: (settings) =>
        set({
          theme: settings.theme,
          language: settings.language,
          autoOrderTabs: settings.autoOrderTabs,
          showClock: settings.showClock,
          showRightSidebar: settings.showRightSidebar,
          clockColor: settings.clockColor,
          clockFormat: settings.clockFormat,
          showSeconds: settings.showSeconds,
          searchEngine: settings.searchEngine,
          clockPosition: settings.clockPosition,
          clockStyle: settings.clockStyle,
          isDynamicWallpaper: settings.isDynamicWallpaper,
          autoFocusSearch: settings.autoFocusSearch,
        }),
      resetSettings: async () => {
        set({
          theme: SHARE_SETTINGS_DEFAULTS.theme,
          language: SHARE_SETTINGS_DEFAULTS.language,
          autoOrderTabs: SHARE_SETTINGS_DEFAULTS.autoOrderTabs,
          backgroundImage: null,
          showClock: SHARE_SETTINGS_DEFAULTS.showClock,
          showRightSidebar: SHARE_SETTINGS_DEFAULTS.showRightSidebar,
          isDynamicWallpaper: SHARE_SETTINGS_DEFAULTS.isDynamicWallpaper,
          clockColor: SHARE_SETTINGS_DEFAULTS.clockColor,
          clockFormat: SHARE_SETTINGS_DEFAULTS.clockFormat,
          showSeconds: SHARE_SETTINGS_DEFAULTS.showSeconds,
          searchEngine: SHARE_SETTINGS_DEFAULTS.searchEngine,
          clockPosition: SHARE_SETTINGS_DEFAULTS.clockPosition,
          clockStyle: SHARE_SETTINGS_DEFAULTS.clockStyle,
          autoFocusSearch: SHARE_SETTINGS_DEFAULTS.autoFocusSearch,
          isHydrated: true,
        });
      },
    }),
    {
      name: "settings-store",
      version: 5,
      migrate: (persistedState, version) => {
        if (!persistedState || typeof persistedState !== "object")
          return persistedState;
        const state = persistedState as Record<string, unknown>;
        state.dynamicWallpapers = DEFAULT_DYNAMIC_WALLPAPERS;
        if (version < 4) {
          state.autoFocusSearch = true;
        }
        // Wallpapers now ship with the page instead of loading from the web.
        const background = state.backgroundImage;
        if (
          typeof background === "string" &&
          background.startsWith(OLD_WALLPAPER_HOST)
        ) {
          const name = background.slice(OLD_WALLPAPER_HOST.length);
          state.backgroundImage = `/wallpapers/${name.replace(/\.\w+$/, "")}.webp`;
        }
        return state;
      },
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
