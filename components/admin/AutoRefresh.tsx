"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { styles } from "./styles";

// Refreshes the page every 20 seconds so new registrations, accommodation requests and queries
// show up. It only asks the server for the page again: the checks on who may see it, and the
// no-store rules, stay exactly as they are.
const EVERY = 20_000; // time between refreshes
const BUSY_WAIT = 5_000; // when someone is busy, look again after this long
const STUCK = 30_000; // a refresh that takes longer than this counts as failed
const LONGEST_WAIT = 300_000; // after failures, never wait more than 5 minutes

// Only the pages that show data. Settings has forms, so it is not here.
const pages = ["/admin", "/admin/registrations", "/admin/accommodation", "/admin/queries"];

/** True while a refresh would get in someone's way. */
function personIsBusy() {
  const element = document.activeElement;
  const typing =
    element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement;
  // An open side panel or details box, or a button that is saving ("aria-disabled").
  const somethingOpen = document.querySelector("dialog[open], details[open], [aria-disabled='true']") !== null;
  return typing || somethingOpen || !navigator.onLine;
}

function ago(seconds: number) {
  if (seconds < 5) return "just now";
  if (seconds < 60) return `${seconds}s ago`;
  return `${Math.floor(seconds / 60)}m ago`;
}

export function AutoRefresh() {
  const router = useRouter();
  const active = pages.includes(usePathname());
  const [refreshing, startRefresh] = useTransition();
  const [seconds, setSeconds] = useState(0);
  // What the timers need to know. Only read inside timers and clicks, never while drawing.
  const control = useRef<{ now: () => void; finished: () => void } | null>(null);

  useEffect(() => {
    if (!active) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let watchdog: ReturnType<typeof setTimeout> | undefined;
    let updatedAt = Date.now();
    let failures = 0;
    let running = false; // a refresh has been asked for and has not finished

    const stopTimers = () => {
      clearTimeout(timer);
      clearTimeout(watchdog);
    };
    // Each wait starts only after the last refresh is over, so refreshes can never pile up.
    const schedule = (wait = Math.min(EVERY * 2 ** failures, LONGEST_WAIT)) => {
      clearTimeout(timer);
      if (document.visibilityState === "visible") timer = setTimeout(tick, wait);
    };
    const refresh = () => {
      if (running) return;
      running = true;
      // A failed refresh does not tell us anything, so a stuck one is counted as a failure.
      watchdog = setTimeout(() => {
        failures += 1;
        running = false;
        schedule();
      }, STUCK);
      try {
        startRefresh(() => router.refresh());
      } catch {
        clearTimeout(watchdog);
        running = false;
        failures += 1;
        schedule();
      }
    };
    function tick() {
      if (personIsBusy()) schedule(BUSY_WAIT);
      else refresh();
    }

    control.current = {
      // The Refresh button: the person asked, so go now and start fresh.
      now: () => {
        failures = 0;
        refresh();
      },
      finished: () => {
        if (!running) return;
        clearTimeout(watchdog);
        running = false;
        failures = 0;
        updatedAt = Date.now();
        setSeconds(0);
        schedule();
      },
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") return stopTimers();
      tick(); // back on this tab: refresh once now (unless busy), then carry on
    };
    document.addEventListener("visibilitychange", onVisibility);

    // The "Updated 12s ago" words.
    const clock = setInterval(() => {
      if (document.visibilityState === "visible") setSeconds(Math.floor((Date.now() - updatedAt) / 1000));
    }, 1000);

    schedule();
    return () => {
      stopTimers();
      clearInterval(clock);
      document.removeEventListener("visibilitychange", onVisibility);
      control.current = null;
    };
  }, [active, router]);

  // The refresh is over when the transition ends.
  useEffect(() => {
    if (!refreshing) control.current?.finished();
  }, [refreshing]);

  if (!active) return null;

  return (
    // aria-live="off": screen readers are not told about every refresh. No spinning: just words.
    <div aria-live="off" className="mb-3 flex items-center justify-end gap-3 text-xs text-(--muted)">
      <span>{refreshing ? "Refreshing…" : `Updated ${ago(seconds)}`}</span>
      <button
        type="button"
        onClick={() => control.current?.now()}
        aria-disabled={refreshing || undefined}
        className={`${styles.smallButton} ${styles.waiting}`}
      >
        Refresh
      </button>
    </div>
  );
}
