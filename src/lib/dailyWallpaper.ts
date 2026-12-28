import type {
  DynamicWallpaper,
  DynamicWallpaperMode,
} from "@/store/settingsStore";

type ActiveTheme = "light" | "dark";

const themeForHour = (now: Date): ActiveTheme =>
  now.getHours() >= 6 && now.getHours() < 18 ? "light" : "dark";

// While this key stays the same, the wallpaper stays the same.
export function dailyWallpaperKey(
  now: Date,
  mode: DynamicWallpaperMode,
  activeTheme: ActiveTheme,
): string {
  const day = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  if (mode === "theme") return `${day}|theme|${activeTheme}`;
  if (mode === "time") return `${day}|time|${themeForHour(now)}`;
  return `${day}|auto`;
}

export function wallpaperPool(
  wallpapers: DynamicWallpaper[],
  now: Date,
  mode: DynamicWallpaperMode,
  activeTheme: ActiveTheme,
): DynamicWallpaper[] {
  if (mode === "auto") return wallpapers;
  const wanted = mode === "time" ? themeForHour(now) : activeTheme;
  const matching = wallpapers.filter(
    (wallpaper) => wallpaper.mode === "both" || wallpaper.mode === wanted,
  );
  return matching.length > 0 ? matching : wallpapers;
}

export function pickWallpaper(
  pool: DynamicWallpaper[],
  currentUrl: string | null,
): DynamicWallpaper | undefined {
  const others = pool.filter((wallpaper) => wallpaper.url !== currentUrl);
  const choices = others.length > 0 ? others : pool;
  return choices[Math.floor(Math.random() * choices.length)];
}
