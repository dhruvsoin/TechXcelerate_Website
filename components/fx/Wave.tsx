"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { detectMotionMode } from "@/components/scroll/SmoothScroll";
import "./wave.css";

const BANDS = 8;
const STEPS = 16;
const PERIOD = 3600;
const LAG = 0.667; // how far the foot of the cloth trails its rod, in ripples

/**
 * A ripple running down a hanging flag. Put it inside the element that carries the flag's picture and
 * give that element the class "wc". The picture is drawn in bands; each is slid and sheared so its
 * edges stay joined to its neighbours. The browser's compositor plays it, only while the flag is on screen.
 */
export default function Wave() {
  const first = useRef<HTMLElement>(null);

  useEffect(() => {
    const flag = first.current?.parentElement;
    if (!flag || detectMotionMode() !== "full") return;
    const bands = Array.from(flag.querySelectorAll<HTMLElement>(":scope > .wc-s"));
    const mobile = window.matchMedia("(max-width: 1023px)");
    let running: Animation[] = [];
    let seen = false;
    const play = () => running.forEach((a) => (seen ? a.play() : a.pause()));

    const build = () => {
      running.forEach((a) => a.cancel());
      running = [];
      const w = flag.offsetWidth;
      const h = flag.offsetHeight;
      if (!w || !h || mobile.matches) return;
      // --wc-amp: sideways travel gained by each twentieth of the flag, as a share of its width
      const amp = parseFloat(getComputedStyle(flag).getPropertyValue("--wc-amp")) || 0.26;
      const reach = (w * amp * 20) / 100;
      const slide = (y: number, t: number) => reach * y * Math.sin(2 * Math.PI * (t - LAG * y));
      running = bands.map((band, i) => {
        const top = i / BANDS;
        const foot = (i + 1) / BANDS;
        const frames = Array.from({ length: STEPS + 1 }, (_, j) => {
          const a = slide(top, j / STEPS);
          const shear = (slide(foot, j / STEPS) - a) / ((foot - top) * h);
          return { transform: `matrix(1, 0, ${shear.toFixed(5)}, 1, ${(a - shear * top * h).toFixed(2)}, 0)` };
        });
        return band.animate(frames, { duration: PERIOD, iterations: Infinity });
      });
      play();
    };

    const size = new ResizeObserver(build);
    size.observe(flag);
    mobile.addEventListener("change", build);
    const view = new IntersectionObserver(([entry]) => {
      seen = !!entry?.isIntersecting;
      play();
    });
    view.observe(flag);
    return () => {
      size.disconnect();
      mobile.removeEventListener("change", build);
      view.disconnect();
      running.forEach((a) => a.cancel());
    };
  }, []);

  return (
    <>
      {Array.from({ length: BANDS }, (_, s) => (
        <i className="wc-s" key={s} ref={s === 0 ? first : undefined} style={{ "--s": s } as CSSProperties} />
      ))}
    </>
  );
}
