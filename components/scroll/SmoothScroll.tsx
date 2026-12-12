"use client";

import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

type MotionMode = "full" | "lite" | "reduced";

type ScrollOpts = { duration?: number; easing?: (t: number) => number };

type ScrollApi = {
  /** Smoothly scroll to a chapter id or "#id", a registered target name, or a pixel offset. */
  scrollTo: (target: string | number, opts?: ScrollOpts) => void;
  /** Register a named scroll position that is computed on demand (e.g. a point inside a pinned timeline). */
  registerTarget: (name: string, getY: () => number) => () => void;
  /** Hold the page still while an overlay (the phone menu) is open. */
  hold: (held: boolean) => void;
};

const ScrollContext = createContext<ScrollApi>({ scrollTo: () => {}, registerTarget: () => () => {}, hold: () => {} });
const targets = new Map<string, () => number>();

export const useScroll = () => useContext(ScrollContext);

/** "reduced" (visitor asked for less motion), "lite" (low-power device) or "full". */
export function detectMotionMode(): MotionMode {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "reduced";
  const nav = navigator as Navigator & { deviceMemory?: number };
  // Only genuinely weak devices: most ordinary laptops have 4 threads or 4 GB and handle the full scene.
  const lowCpu = (nav.hardwareConcurrency ?? 8) <= 2;
  const lowMem = (nav.deviceMemory ?? 8) <= 2;
  return lowCpu || lowMem ? "lite" : "full";
}

/**
 * Lenis smooth scroll synced with GSAP ScrollTrigger.
 * Sets data-motion="full|lite|reduced" on <html> so CSS can simplify scenes.
 */
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const goRef = useRef<(hash: string) => boolean>(() => false);

  useEffect(() => {
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (navigation?.type === "reload") {
      window.history.scrollRestoration = "manual";
      window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}`);
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }

    const m = detectMotionMode();
    document.documentElement.dataset.motion = m;

    if (m === "reduced") return;

    // A lower lerp glides longer. allowNestedScroll lets boxes with their own scrollbar (long lists,
    // text areas, panels) scroll normally instead of moving the page behind them.
    // wheelMultiplier / touchMultiplier set how far each wheel tick or swipe travels (1 = default speed).
    // syncTouch routes touch scrolling through Lenis so touchMultiplier applies on phones too.
    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.085,
      allowNestedScroll: true,
      wheelMultiplier: 0.55,
      syncTouch: true,
      touchMultiplier: window.matchMedia("(min-width: 1024px)").matches ? 0.6 : 0.68,
      virtualScroll: (input) => {
        // Check the current route because the same scroll provider survives navigation.
        if (/^\/events\/[^/]+\/?$/.test(window.location.pathname)) {
          input.deltaY *= 1.45;
        }
        return true;
      },
    });
    lenisRef.current = lenis;
    // In-page links (#something) are handled here rather than by Lenis, so they use the registered chapter
    // positions: a page that is stuck in the stack is no longer where it was laid out.
    const onLink = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      const hash = link?.getAttribute("href");
      if (!hash || hash === "#") return;
      if (goRef.current(hash)) e.preventDefault();
    };
    document.addEventListener("click", onLink);
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      document.removeEventListener("click", onLink);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTo = useCallback((target: string | number, opts?: ScrollOpts) => {
    const duration = opts?.duration ?? 1.8;
    const easing = opts?.easing;
    const named = typeof target === "string" ? targets.get(target.replace(/^#/, "")) : undefined;
    if (typeof target === "number" || named) {
      const y = typeof target === "number" ? target : named!();
      if (lenisRef.current) lenisRef.current.scrollTo(y, { duration, easing });
      else window.scrollTo({ top: y });
      return;
    }
    const id = target.startsWith("#") ? target : `#${target}`;
    const el = document.querySelector<HTMLElement>(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration, easing });
    } else {
      el.scrollIntoView({ behavior: "auto" });
    }
    // Move focus for keyboard and screen-reader users.
    el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    goRef.current = (hash: string) => {
      // Let the browser move keyboard focus straight to the skip link destination.
      if (hash === "#main-content") return false;
      const id = hash.replace(/^#/, "");
      if (!targets.has(id) && !document.getElementById(id)) return false;
      scrollTo(hash);
      return true;
    };
  }, [scrollTo]);

  const registerTarget = useCallback((name: string, getY: () => number) => {
    targets.set(name, getY);
    return () => {
      if (targets.get(name) === getY) targets.delete(name);
    };
  }, []);

  const hold = useCallback((held: boolean) => {
    document.documentElement.style.overflow = held ? "hidden" : "";
    if (held) lenisRef.current?.stop();
    else lenisRef.current?.start();
  }, []);

  return <ScrollContext.Provider value={{ scrollTo, registerTarget, hold }}>{children}</ScrollContext.Provider>;
}
