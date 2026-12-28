"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";
import {
  normalizeDynamicWallpaper,
  useSettingsStore,
} from "@/store/settingsStore";
import {
  dailyWallpaperKey,
  pickWallpaper,
  wallpaperPool,
} from "@/lib/dailyWallpaper";

const STORAGE_KEY = "launchtab-wallpaper-day";

// Picks one wallpaper per day, so new tabs do not change the picture.
export function useDailyWallpaper() {
  const {
    backgroundImage,
    dynamicWallpapers,
    dynamicWallpaperMode,
    isDynamicWallpaper,
    isHydrated,
    setBackgroundImage,
  } = useSettingsStore();
  const { resolvedTheme } = useTheme();
  const activeTheme = resolvedTheme === "dark" ? "dark" : "light";

  useEffect(() => {
    if (!isHydrated) return;
    if (!isDynamicWallpaper) {
      window.localStorage.removeItem(STORAGE_KEY);
      return;
    }

    const now = new Date();
    const key = dailyWallpaperKey(now, dynamicWallpaperMode, activeTheme);
    if (window.localStorage.getItem(STORAGE_KEY) === key) return;

    const pool = wallpaperPool(
      dynamicWallpapers.map(normalizeDynamicWallpaper),
      now,
      dynamicWallpaperMode,
      activeTheme,
    );
    const wallpaper = pickWallpaper(pool, backgroundImage);
    if (!wallpaper) return;

    window.localStorage.setItem(STORAGE_KEY, key);
    void setBackgroundImage(wallpaper.url);
  }, [
    activeTheme,
    backgroundImage,
    dynamicWallpapers,
    dynamicWallpaperMode,
    isDynamicWallpaper,
    isHydrated,
    setBackgroundImage,
  ]);
}
