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
    const pages = () => Array.from(document.querySelectorAll<HTMLElement>(".home-flow > section"));

    /** Where each page's top edge is laid out in the document, as if nothing were stuck. */
    const layoutTops = () => {
      const list = pages();
      const before = list[0]?.previousElementSibling;
      if (!before) return [];
      let y = before.getBoundingClientRect().bottom + window.scrollY;
      return list.map((page) => {
        y += parseFloat(getComputedStyle(page).marginTop) || 0;
        const top = y;
        y += page.offsetHeight;
        return top;
      });
    };

    const size = () => {
      const vh = window.innerHeight;
      pages().forEach((page) => page.style.setProperty("--stack-top", `${Math.min(0, vh - page.offsetHeight)}px`));
    };

    let frame = 0;
    const cover = () => {
      frame = 0;
      const list = pages();
      list.forEach((page, i) => {
        const next = list[i + 1];
        page.toggleAttribute("data-covered", !!next && next.getBoundingClientRect().top <= 1);
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(cover);
    };

    size();
    cover();
    const resize = new ResizeObserver(() => {
      size();
      schedule();
    });
    pages().forEach((page) => resize.observe(page));
    window.addEventListener("resize", size);
    window.addEventListener("scroll", schedule, { passive: true });

    const unregister = pages().map((page, i) => (page.id ? registerTarget(page.id, () => layoutTops()[i] ?? 0) : () => {}));

    return () => {
      resize.disconnect();
      window.removeEventListener("resize", size);
      window.removeEventListener("scroll", schedule);
      if (frame) cancelAnimationFrame(frame);
      unregister.forEach((fn) => fn());
      pages().forEach((page) => {
        page.style.removeProperty("--stack-top");
        page.removeAttribute("data-covered");
      });
    };
  }, [registerTarget]);

  return null;
}
