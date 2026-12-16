"use client";

import { useEffect } from "react";

/**
 * Marks the home chapters that are nowhere near the screen with data-away, so CSS can pause their
 * endless animations (see globals.css). Nothing is hidden or removed.
 */
export default function PauseOffscreen() {
  useEffect(() => {
    const home = document.querySelector<HTMLElement>(".home-flow");
    if (!home) return;
    let scrollIdle = 0;
    const resumeAmbience = () => home.removeAttribute("data-scrolling");
    const onScroll = () => {
      if (!home.hasAttribute("data-scrolling")) home.setAttribute("data-scrolling", "");
      window.clearTimeout(scrollIdle);
      scrollIdle = window.setTimeout(resumeAmbience, 150);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.toggleAttribute("data-away", !e.isIntersecting)),
      { rootMargin: "25% 0px" },
    );
    const approach = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute("data-near-art", "");
        approach.unobserve(entry.target);
      }
    }, { rootMargin: `${window.innerHeight}px 0px` });
    home.querySelectorAll(":scope > section").forEach((section) => {
      io.observe(section);
      approach.observe(section);
    });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(scrollIdle);
      resumeAmbience();
      io.disconnect();
      approach.disconnect();
    };
  }, []);
  return null;
}
