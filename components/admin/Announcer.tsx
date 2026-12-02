"use client";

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
