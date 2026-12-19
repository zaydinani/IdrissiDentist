"use client";

import { useSyncExternalStore } from "react";

const MINUTE = 60_000;

/**
 * One shared clock that ticks at the start of every minute, so a status flips at the exact
 * closing time. It stops while the tab is hidden and catches up as soon as it is shown again.
 */
function subscribe(onTick: () => void) {
  let timer: number | undefined;
  const schedule = () => {
    window.clearTimeout(timer);
    if (document.hidden) return;
    timer = window.setTimeout(
      () => {
        onTick();
        schedule();
      },
      MINUTE - (Date.now() % MINUTE) + 50,
    );
  };
  const onVisibility = () => {
    if (!document.hidden) onTick();
    schedule();
  };
  schedule();
  document.addEventListener("visibilitychange", onVisibility);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}

const currentMinute = () => Math.floor(Date.now() / MINUTE);
// Pages are static: the server can't know the visitor's moment, so it renders the fallback.
const serverMinute = () => null;

/** The current minute as a Date, or null during server rendering and hydration. */
export function useMinuteClock(): Date | null {
  const minute = useSyncExternalStore(subscribe, currentMinute, serverMinute);
  return minute === null ? null : new Date(minute * MINUTE);
}
