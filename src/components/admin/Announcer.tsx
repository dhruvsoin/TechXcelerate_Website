"use client";

import { useEffect, useRef } from "react";

const REGION_ID = "admin-announcer";

/** A hidden line that screen readers read aloud whenever its text changes. */
export function Announcer() {
  return <p id={REGION_ID} role="status" className="sr-only" />;
}

export function announce(message: string) {
  const region = document.getElementById(REGION_ID);
  if (!region) return;

  region.textContent = "";
  // A short pause, so the same message is read again if it repeats.
  setTimeout(() => {
    region.textContent = message;
  }, 100);
}

/** Announces `message` when it changes. Says nothing when the page first appears. */
export function AnnounceChange({ message }: { message: string }) {
  const previous = useRef(message);

  useEffect(() => {
    if (previous.current === message) return;
    previous.current = message;
    announce(message);
  }, [message]);

  return null;
}
