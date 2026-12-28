"use client";

import { CLOCK_STYLES } from "@/constants/clockStyles";
import { useTranslation } from "@/constants/languages";
import { cn } from "@/lib/utils";
import { useSettingsStore, type ClockStyle } from "@/store/settingsStore";
import { ChoiceRow } from "./shared/ChoiceRow";
import { SettingRow } from "./shared/SettingRow";
import { ToggleRow } from "./shared/ToggleRow";

const CLOCK_COLORS = ["#ffffff", "#eab308", "#22c55e", "#3b82f6", "#ef4444"];

export function ClockTab() {
  const settings = useSettingsStore();
  const t = useTranslation(settings.language);

  return (
    <div className="divide-y divide-border/40">
      <ToggleRow
        label={t("showClock")}
        checked={settings.showClock}
        onChange={settings.toggleShowClock}
      />
      {settings.showClock && (
        <>
          <div className="grid grid-cols-5 gap-2 py-3">
            {(Object.keys(CLOCK_STYLES) as ClockStyle[]).map((style) => (
              <button
                key={style}
                type="button"
                aria-label={style}
                aria-pressed={settings.clockStyle === style}
                onClick={() => settings.setClockStyle(style)}
                style={CLOCK_STYLES[style]}
                className={cn(
                  "h-14 rounded-lg bg-foreground/5 text-xl transition-colors hover:bg-foreground/10",
                  settings.clockStyle === style && "ring-2 ring-primary",
                )}
              >
                12:34
              </button>
            ))}
          </div>
          <SettingRow label={t("color")}>
            <div className="flex items-center gap-2">
              {CLOCK_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-label={color}
                  aria-pressed={settings.clockColor === color}
                  onClick={() => settings.setClockColor(color)}
                  style={{ backgroundColor: color }}
                  className={cn(
                    "h-5 w-5 rounded-full border border-foreground/20 ring-offset-2 ring-offset-background",
                    settings.clockColor === color && "ring-2 ring-primary",
                  )}
                />
              ))}
              <input
                type="color"
                aria-label={t("color")}
                value={settings.clockColor}
                onChange={(event) => settings.setClockColor(event.target.value)}
                className="h-6 w-6 cursor-pointer bg-transparent"
              />
            </div>
          </SettingRow>
          <ChoiceRow
            label={t("clockPosition")}
            value={settings.clockPosition}
            onChange={settings.setClockPosition}
            options={[
              { value: "top-left", label: t("left") },
              { value: "top-center", label: t("center") },
              { value: "top-right", label: t("right") },
            ]}
          />
          <ChoiceRow
            label={t("timeFormat")}
            value={settings.clockFormat}
            onChange={settings.setClockFormat}
            options={[
              { value: "12h", label: "12h" },
              { value: "24h", label: "24h" },
            ]}
          />
          <ToggleRow
            label={t("showSeconds")}
            checked={settings.showSeconds}
            onChange={() => settings.setShowSeconds(!settings.showSeconds)}
          />
        </>
      )}
    </div>
  );
}
