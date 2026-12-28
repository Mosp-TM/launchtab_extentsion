"use client";

import { useEffect, useState } from "react";

// Current time, refreshed exactly when the shown minute (or second) changes.
export function useNow(everySecond: boolean): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const step = everySecond ? 1000 : 60_000;
    let timer: number;
    const scheduleNext = () => {
      timer = window.setTimeout(
        () => {
          setNow(new Date());
          scheduleNext();
        },
        step - (Date.now() % step),
      );
    };
    // Timers sleep in background tabs, so catch up when the tab is shown.
    const refresh = () => setNow(new Date());

    scheduleNext();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [everySecond]);

  return now;
}
