"use client";

import { useEffect, useRef, useState } from "react";
import { realmAudio } from "@/components/sound/realm-audio";

/**
 * Sound on/off. All sound is synthesised live (see components/sound/realm-audio.ts) — no audio
 * files. Enabled by default; starts immediately if browser autoplay permits, or on the first
 * user interaction anywhere on the page if the browser suspends AudioContext until a gesture.
 */
export default function SoundToggle() {
  const [on, setOn] = useState(true);
  const wantOn = useRef(true);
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

        const events = ["pointerdown", "keydown", "touchstart"] as const;
        events.forEach((ev) => window.addEventListener(ev, unlock, { capture: true, passive: true }));
        cleanupUnlockRef.current = () => {
          events.forEach((ev) => window.removeEventListener(ev, unlock, { capture: true }));
        };
      } catch {
        if (!cancelled) setOn(false);
      }
    };

    startOrArm();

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
