"use client";

import { useEffect } from "react";

/**
 * Marks the home chapters that are nowhere near the screen with data-away, so CSS can pause their
 * endless animations (see globals.css). Nothing is hidden or removed.
 */
export default function PauseOffscreen() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.toggleAttribute("data-away", !e.isIntersecting)),
      { rootMargin: "25% 0px" },
    );
    document.querySelectorAll(".home-flow > section").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);
  return null;
}
