"use client";

import { CLOCK_STYLES } from "@/constants/clockStyles";
import { useNow } from "@/hooks/useNow";
import { cn } from "@/lib/utils";
import { useSettingsStore, type ClockPosition } from "@/store/settingsStore";

const POSITION_CLASS: Record<ClockPosition, string> = {
  "top-left": "left-0 text-left",
  "top-center": "left-1/2 -translate-x-1/2 text-center",
  "top-right": "right-0 text-right",
};

const pad = (value: number) => String(value).padStart(2, "0");

export default function Clock() {
  const { clockColor, clockFormat, clockPosition, clockStyle, showSeconds } =
    useSettingsStore();
  const now = useNow(showSeconds);

  const is12Hour = clockFormat === "12h";
  const hours = is12Hour
    ? String(now.getHours() % 12 || 12)
    : pad(now.getHours());
  const seconds = showSeconds ? `:${pad(now.getSeconds())}` : "";
  const dateLabel = now.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <header
      className={cn(
        "absolute top-0 z-20 select-none p-5 md:p-8",
        POSITION_CLASS[clockPosition],
      )}
    >
      <p
        className="text-5xl font-bold leading-none tabular-nums md:text-6xl"
        style={{ ...CLOCK_STYLES[clockStyle], color: clockColor }}
      >
        {hours}:{pad(now.getMinutes())}
        {seconds}
        {is12Hour && (
          <span className="ml-2 text-2xl opacity-60">
            {now.getHours() >= 12 ? "PM" : "AM"}
          </span>
        )}
      </p>
      <p className="mt-2 text-sm text-white/80">{dateLabel}</p>
    </header>
  );
}
