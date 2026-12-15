"use client";

import { useEffect } from "react";
import { useScroll } from "./SmoothScroll";

export default function StackedChapters() {
  const { registerTarget } = useScroll();

  useEffect(() => {
    const pages = Array.from(document.querySelectorAll<HTMLElement>(".home-flow > section"));
    const coveredPages = pages.slice(0, -1);
    const mobile = window.matchMedia("(max-width: 1023px)");

    const updateTouchScrolling = () => {
      pages.forEach((page) => page.toggleAttribute("data-lenis-prevent-touch", mobile.matches));
    };
    updateTouchScrolling();
    mobile.addEventListener("change", updateTouchScrolling);

    // A stuck page's visible top no longer identifies its scroll destination.
    const layoutTops = () => {
      const before = pages[0]?.previousElementSibling;
      if (!before) return [];
      let top = before.getBoundingClientRect().bottom + window.scrollY;
      return pages.map((page) => {
        top += parseFloat(getComputedStyle(page).marginTop) || 0;
        const destination = top;
        top += page.offsetHeight;
        return destination;
      });
    };

    let frame = 0;
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const tops = pages.map((page) => page.getBoundingClientRect().top);
        coveredPages.forEach((page, index) => {
          const edge = page.hasAttribute("data-covered") ? 8 : 1;
          page.toggleAttribute("data-covered", tops[index + 1] <= edge);
        });
      });
    };

    const measureStack = () => {
      const viewport = window.innerHeight;
      const heights = pages.map((page) => page.offsetHeight);
      pages.forEach((page, index) => {
        const height = `${heights[index]}px`;
        const top = `${Math.min(0, viewport - heights[index])}px`;
        if (page.style.getPropertyValue("--stack-height") !== height) page.style.setProperty("--stack-height", height);
        if (page.style.getPropertyValue("--stack-top") !== top) page.style.setProperty("--stack-top", top);
      });
      schedule();
    };

    measureStack();
    const resize = new ResizeObserver(measureStack);
    pages.forEach((page) => resize.observe(page));
    window.addEventListener("resize", measureStack);
    window.addEventListener("scroll", schedule, { passive: true });

    const unregister = pages.map((page, index) =>
      page.id ? registerTarget(page.id, () => layoutTops()[index] ?? 0) : () => {}
    );

    return () => {
      resize.disconnect();
      mobile.removeEventListener("change", updateTouchScrolling);
      window.removeEventListener("resize", measureStack);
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

  return null;
}
