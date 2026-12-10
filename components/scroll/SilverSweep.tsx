"use client";

import { useEffect, useRef, type ReactNode } from "react";
import "./silver-sweep.css";

export default function SilverSweep({ children }: { children: ReactNode }) {
  const sheenRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const sheen = sheenRef.current;
    const title = sheen?.parentElement;
    if (!sheen || !title || !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting || entry.intersectionRatio < 0.25) return;
      sheen.setAttribute("data-sweeping", "");
      observer.disconnect();
    }, { threshold: 0.25 });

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
