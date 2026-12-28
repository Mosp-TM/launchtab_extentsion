"use client";

import { useState } from "react";
import { faviconUrl } from "@/lib/favicon";
import { cn } from "@/lib/utils";

// Google answers a site without an icon with a tiny globe. It would be blurred.
const SMALLEST_ICON = 32;

interface ShortcutIconProps {
  hostname: string;
  title: string;
}

/** Fills its tile: the site's icon on white, or its first letter on glass. */
export function ShortcutIcon({ hostname, title }: ShortcutIconProps) {
  const [state, setState] = useState<"loading" | "ready" | "missing">(
    "loading",
  );
  const letter = [...(title.trim() || hostname || "?")][0].toUpperCase();

  if (state === "missing") {
    return (
      <span className="flex h-full w-full items-center justify-center bg-white/20 text-xl font-semibold text-white backdrop-blur-md">
        {letter}
      </span>
    );
  }

  return (
    <span className="flex h-full w-full items-center justify-center bg-white">
      <img
        src={faviconUrl(hostname)}
        alt=""
        draggable={false}
        onLoad={(event) =>
          setState(
            event.currentTarget.naturalWidth < SMALLEST_ICON
              ? "missing"
              : "ready",
          )
        }
        onError={() => setState("missing")}
        className={cn(
          "h-[58%] w-[58%] object-contain transition-opacity duration-150",
          state === "loading" && "opacity-0",
        )}
      />
    </span>
  );
}
