"use client";

import { useEffect, useRef, useState } from "react";
import { realmAudio } from "@/components/sound/realm-audio";

/**
 * Sound is opt-in on the mobile layout. On desktop, try autoplay once the page is idle
 * and fall back to the first user gesture if the browser blocks it.
 */
export default function SoundToggle() {
  const [on, setOn] = useState(false);
  const wantOn = useRef<boolean | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const cleanupUnlockRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    let cancelled = false;

    const detachUnlock = () => {
      cleanupUnlockRef.current?.();
      cleanupUnlockRef.current = null;
    };

    const startOrArm = async () => {
      try {
        const running = await realmAudio?.enable();
        if (cancelled || !wantOn.current || running) return;

        const unlock = async (e: Event) => {
          if (btnRef.current?.contains(e.target as Node)) return;
          if (!wantOn.current) {
            detachUnlock();
            return;
          }
          try {
            const ok = await realmAudio?.enable();
            if (ok) detachUnlock();
          } catch {
            /* ignore until next gesture */
          }
        };

        // touchend and click count as a tap on phones (touchstart alone does not unlock audio on iOS)
        const events = ["pointerdown", "pointerup", "keydown", "touchstart", "touchend", "click"] as const;
        events.forEach((ev) => window.addEventListener(ev, unlock, { capture: true, passive: true }));
        cleanupUnlockRef.current = () => {
          events.forEach((ev) => window.removeEventListener(ev, unlock, { capture: true }));
        };
      } catch {
        if (!cancelled) {
          wantOn.current = false;
          setOn(false);
        }
      }
    };

    // Build the sound graph and try to start only once the page is idle: it is a heavy job that would
    // otherwise delay the first paint and the hero's own start-up.
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const go = () => {
      if (cancelled || wantOn.current !== null || !window.matchMedia("(min-width: 1024px)").matches) return;
      wantOn.current = true;
      setOn(true);
      void startOrArm();
    };
    if (idle) idle(go, { timeout: 900 }); else setTimeout(go, 400);

    return () => {
      cancelled = true;
      detachUnlock();
    };
  }, []);

  const toggle = async () => {
    const next = !on;
    wantOn.current = next;
    setOn(next);
    if (!next) {
      cleanupUnlockRef.current?.();
      cleanupUnlockRef.current = null;
      realmAudio?.disable();
      return;
    }
    try {
      await realmAudio?.enable();
    } catch {
      wantOn.current = false;
      setOn(false); // audio unavailable in this browser
    }
  };

  return (
    <button ref={btnRef} type="button" className={`sound-toggle ${on ? "is-on" : ""}`} aria-pressed={on} onClick={toggle}>
      <span className="sound-bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span>Sound · {on ? "On" : "Off"}</span>
    </button>
  );
}
