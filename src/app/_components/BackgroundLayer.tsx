import { useState } from "react";
import { cn } from "@/lib/utils";

interface BackgroundLayerProps {
  url: string | null | undefined;
}

export function BackgroundLayer({ url }: BackgroundLayerProps) {
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  if (!url) return null;

  return (
    <div
      className={cn(
        "absolute inset-0 -z-10 transition-opacity duration-300",
        loadedUrl === url ? "opacity-100" : "opacity-0",
      )}
    >
      <img
        src={url}
        alt=""
        decoding="async"
        fetchPriority="high"
        onLoad={() => setLoadedUrl(url)}
        className="h-full w-full object-cover"
      />
      {/* Keeps the clock and shortcuts readable on bright pictures. */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/15 to-black/25" />
    </div>
  );
}
