"use client";

import { useRef } from "react";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  DEFAULT_DYNAMIC_WALLPAPERS,
  useSettingsStore,
} from "@/store/settingsStore";
import { useTranslation } from "@/constants/languages";
import { cn } from "@/lib/utils";
import { ChoiceRow } from "./shared/ChoiceRow";
import { ToggleRow } from "./shared/ToggleRow";

const thumbnailUrl = (url: string) =>
  url.replace("/wallpapers/", "/wallpapers/thumbs/");

export function WallpaperTab() {
  const {
    language,
    backgroundImage,
    isDynamicWallpaper,
    dynamicWallpaperMode,
    setBackgroundImage,
    setDynamicWallpaper,
    setDynamicWallpaperMode,
  } = useSettingsStore();
  const t = useTranslation(language);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Choosing a picture means keeping it, so the daily change turns off.
  const keepWallpaper = (image: string | File) => {
    setDynamicWallpaper(false);
    void setBackgroundImage(image);
  };

  return (
    <div>
      <div className="divide-y divide-border/40">
        <ToggleRow
          label={t("dailyWallpaper")}
          checked={isDynamicWallpaper}
          onChange={() => setDynamicWallpaper(!isDynamicWallpaper)}
        />
        {isDynamicWallpaper && (
          <ChoiceRow
            label={t("wallpaperChoice")}
            value={dynamicWallpaperMode}
            onChange={setDynamicWallpaperMode}
            options={[
              { value: "auto", label: t("wallpaperAll") },
              { value: "theme", label: t("wallpaperByTheme") },
              { value: "time", label: t("wallpaperByTime") },
            ]}
          />
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) keepWallpaper(file);
        }}
      />
      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex aspect-video flex-col items-center justify-center gap-1 rounded-lg bg-foreground/5 text-xs text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
        >
          <HugeiconsIcon icon={Add01Icon} size={16} strokeWidth={2} />
          {t("upload")}
        </button>
        {DEFAULT_DYNAMIC_WALLPAPERS.map(({ url }, index) => (
          <button
            key={url}
            type="button"
            aria-label={`${t("wallpaper")} ${index + 1}`}
            aria-pressed={backgroundImage === url}
            onClick={() => keepWallpaper(url)}
            className={cn(
              "aspect-video overflow-hidden rounded-lg ring-offset-2 ring-offset-background transition-opacity hover:opacity-80",
              backgroundImage === url && "ring-2 ring-primary",
            )}
          >
            <img
              src={thumbnailUrl(url)}
              alt=""
              decoding="async"
              className="h-full w-full object-cover"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
