import { describe, expect, test } from "bun:test";
import {
  dailyWallpaperKey,
  pickWallpaper,
  wallpaperPool,
} from "../src/lib/dailyWallpaper";

const light = { url: "/light.webp", mode: "light" as const };
const dark = { url: "/dark.webp", mode: "dark" as const };
const both = { url: "/both.webp", mode: "both" as const };
const all = [light, dark, both];
const morning = new Date(2026, 11, 28, 9);
const night = new Date(2026, 11, 28, 22);

describe("daily wallpaper", () => {
  test("key stays the same all day in auto mode", () => {
    expect(dailyWallpaperKey(morning, "auto", "dark")).toBe(
      dailyWallpaperKey(night, "auto", "light"),
    );
  });

  test("key changes the next day", () => {
    const tomorrow = new Date(2026, 11, 29, 9);
    expect(dailyWallpaperKey(morning, "auto", "dark")).not.toBe(
      dailyWallpaperKey(tomorrow, "auto", "dark"),
    );
  });

  test("time mode changes between day and night", () => {
    expect(dailyWallpaperKey(morning, "time", "dark")).not.toBe(
      dailyWallpaperKey(night, "time", "dark"),
    );
  });

  test("pool follows the theme or the hour", () => {
    expect(wallpaperPool(all, morning, "auto", "dark")).toEqual(all);
    expect(wallpaperPool(all, morning, "theme", "dark")).toEqual([dark, both]);
    expect(wallpaperPool(all, morning, "time", "dark")).toEqual([light, both]);
    expect(wallpaperPool([light], night, "time", "dark")).toEqual([light]);
  });

  test("never repeats the current wallpaper when there is a choice", () => {
    for (let i = 0; i < 50; i++) {
      expect(pickWallpaper(all, "/dark.webp")?.url).not.toBe("/dark.webp");
    }
    expect(pickWallpaper([dark], "/dark.webp")).toEqual(dark);
    expect(pickWallpaper([], null)).toBeUndefined();
  });
});
