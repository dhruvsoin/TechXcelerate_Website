"use client";

import { useEffect } from "react";
import { useScroll } from "./SmoothScroll";

/**
 * Makes the chapters after the map stack on top of each other as the visitor scrolls (the CSS is the
 * `.home-flow` block in globals.css). This only does the measuring:
 *
 * - sets how far up each page may stick (a page taller than the screen scrolls to its foot first),
 * - tells the menu where each page really sits in the scroll, because a page that is stuck no longer
 *   sits where it was laid out,
 * - marks pages that are completely covered so their endless animations pause.
 */
export default function StackedChapters() {
  const { registerTarget } = useScroll();

  useEffect(() => {
    const pages = Array.from(document.querySelectorAll<HTMLElement>(".home-flow > section"));

    /** Where each page's top edge is laid out in the document, as if nothing were stuck. */
    const layoutTops = () => {
      const before = pages[0]?.previousElementSibling;
      if (!before) return [];
      let y = before.getBoundingClientRect().bottom + window.scrollY;
      return pages.map((page) => {
        y += parseFloat(getComputedStyle(page).marginTop) || 0;
        const top = y;
        y += page.offsetHeight;
        return top;
      });
    };

    const size = () => {
      const vh = window.innerHeight;
      const heights = pages.map((page) => page.offsetHeight);
      pages.forEach((page, index) => {
        const height = `${heights[index]}px`;
        if (page.style.getPropertyValue("--stack-height") !== height) page.style.setProperty("--stack-height", height);
        const top = `${Math.min(0, vh - heights[index])}px`;
        if (page.style.getPropertyValue("--stack-top") !== top) page.style.setProperty("--stack-top", top);
      });
    };

    let frame = 0;
    const cover = () => {
      frame = 0;
      const atTop = pages.map((page) => page.getBoundingClientRect().top <= 1);
      pages.forEach((page, index) => page.toggleAttribute("data-covered", atTop[index + 1] ?? false));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(cover);
    };
    const updateStacking = () => {
      size();
      schedule();
    };

    updateStacking();
    const resize = new ResizeObserver(updateStacking);
    pages.forEach((page) => resize.observe(page));
    window.addEventListener("resize", updateStacking);
    window.addEventListener("scroll", schedule, { passive: true });

    const unregister = pages.map((page, i) => (page.id ? registerTarget(page.id, () => layoutTops()[i] ?? 0) : () => {}));

    return () => {
      resize.disconnect();
      window.removeEventListener("resize", updateStacking);
      window.removeEventListener("scroll", schedule);
      if (frame) cancelAnimationFrame(frame);
      unregister.forEach((fn) => fn());
      pages.forEach((page) => {
        page.style.removeProperty("--stack-top");
        page.style.removeProperty("--stack-height");
        page.removeAttribute("data-covered");
      });
    };
  }, [registerTarget]);

  return null;
}
