"use client";

import { useEffect, useRef, type ReactNode } from "react";
import "./silver-sweep.css";

export default function SilverSweep({ children }: { children: ReactNode }) {
  const sheenRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const sheen = sheenRef.current;
    const title = sheen?.parentElement;
    if (!sheen || !title || !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

    const mobile = window.matchMedia("(max-width: 1023px)").matches;
    // Wait until most of the title clears the fixed header and the bottom edge.
    const threshold = 0.65;
    let revealTimer: number | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      window.clearTimeout(revealTimer);
      if (!entry?.isIntersecting || entry.intersectionRatio < threshold) return;
      revealTimer = window.setTimeout(() => {
        sheen.setAttribute("data-sweeping", "");
        observer.disconnect();
      }, 120);
    }, { threshold, rootMargin: mobile ? "-48px 0px -12% 0px" : "-64px 0px -8% 0px" });

    observer.observe(title);
    return () => {
      window.clearTimeout(revealTimer);
      observer.disconnect();
    };
  }, []);

  return (
    <>
      {children}
      <span ref={sheenRef} className="silver-sweep" aria-hidden="true">{children}</span>
    </>
  );
}
