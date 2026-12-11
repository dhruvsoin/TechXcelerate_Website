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
    // On phones, wait until the title clears the browser edges and the fixed menu.
    const threshold = mobile ? 0.65 : 0.25;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting || entry.intersectionRatio < threshold) return;
      sheen.setAttribute("data-sweeping", "");
      observer.disconnect();
    }, { threshold, rootMargin: mobile ? "-48px 0px -12% 0px" : "0px" });

    observer.observe(title);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {children}
      <span ref={sheenRef} className="silver-sweep" aria-hidden="true">{children}</span>
    </>
  );
}
