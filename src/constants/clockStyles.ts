import type { ClockStyle } from "@/store/settingsStore";

export const CLOCK_STYLES: Record<
  ClockStyle,
  { fontFamily: string; letterSpacing: string }
> = {
  modern: { fontFamily: "var(--font-fredoka)", letterSpacing: "-0.02em" },
  classic: {
    fontFamily: "var(--font-share-tech-mono)",
    letterSpacing: "0.02em",
  },
  elegant: { fontFamily: "var(--font-righteous)", letterSpacing: "0.03em" },
  futuristic: { fontFamily: "var(--font-orbitron)", letterSpacing: "0.05em" },
  retro: { fontFamily: "var(--font-vt323)", letterSpacing: "0.04em" },
};
