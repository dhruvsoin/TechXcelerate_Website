"use client";

import { useEffect, useRef } from "react";
import { useScroll } from "./SmoothScroll";
import "./chapter-transitions.css";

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
  const leafRef = useRef<HTMLSpanElement>(null);
  const coinRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const pages = Array.from(document.querySelectorAll<HTMLElement>(".home-flow > section"));
    const coveredPages = pages.slice(0, -1);
    const mobile = window.matchMedia("(max-width: 1023px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const armed = pages.map(() => false);
    let lastScrollY = window.scrollY;
    let transition: Animation | undefined;

    const playTransition = () => {
      const effect = mobile.matches ? coinRef.current : leafRef.current;
      if (!effect || reduced.matches || document.hidden) return;
      transition?.cancel();
      transition = mobile.matches
        ? effect.animate([
            { opacity: 0, transform: "translateY(35px) rotateX(18deg)" },
            { opacity: 1, transform: "translateY(-44px) rotateX(265deg)", offset: 0.48 },
            { opacity: 0, transform: "translateY(44px) rotateX(540deg)" },
          ], { duration: 540, easing: "ease-in-out" })
        : effect.animate([
            { opacity: 0, transform: "rotateY(0deg)" },
            { opacity: 0.85, transform: "rotateY(-20deg)", offset: 0.2 },
            { opacity: 0, transform: "rotateY(-94deg)" },
          ], { duration: 610, easing: "cubic-bezier(.38,.16,.26,1)" });
    };
    const cancelTransition = () => transition?.cancel();
    reduced.addEventListener("change", cancelTransition);

    // Let the browser handle swipe inertia while the touch starts on a stacked chapter.
    const updateTouchScrolling = () => {
      pages.forEach((page) => page.toggleAttribute("data-lenis-prevent-touch", mobile.matches));
    };
    updateTouchScrolling();
    mobile.addEventListener("change", updateTouchScrolling);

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
      const tops = pages.map((page) => page.getBoundingClientRect().top);
      coveredPages.forEach((page, index) => {
        // A few pixels of tolerance avoid toggling effects at a fractional sticky boundary.
        const edge = page.hasAttribute("data-covered") ? 8 : 1;
        page.toggleAttribute("data-covered", tops[index + 1] <= edge);
      });
      const scrollY = window.scrollY;
      const viewport = window.innerHeight;
      let entering = false;
      tops.forEach((top, index) => {
        if (top >= viewport) armed[index] = true;
        else if (armed[index] && top <= viewport * 0.74 && scrollY > lastScrollY) {
          armed[index] = false;
          if (top > -viewport * 0.15) entering = true;
        }
      });
      lastScrollY = scrollY;
      if (entering) playTransition();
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
      mobile.removeEventListener("change", updateTouchScrolling);
      reduced.removeEventListener("change", cancelTransition);
      cancelTransition();
      window.removeEventListener("resize", updateStacking);
      window.removeEventListener("scroll", schedule);
      if (frame) cancelAnimationFrame(frame);
      unregister.forEach((fn) => fn());
      pages.forEach((page) => {
        page.style.removeProperty("--stack-top");
        page.style.removeProperty("--stack-height");
        page.removeAttribute("data-covered");
        page.removeAttribute("data-lenis-prevent-touch");
      });
    };
  }, [registerTarget]);

  return (
    <div className="chapter-transition" aria-hidden="true">
      <span ref={leafRef} className="chapter-transition-leaf" />
      <span ref={coinRef} className="chapter-transition-coin">◇</span>
    </div>
  );
}
