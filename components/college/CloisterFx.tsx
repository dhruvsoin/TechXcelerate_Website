"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import "./cloister-fx.css";

/** Size of the artwork the lantern positions below were measured on. */
const ART_W = 1672;
const ART_H = 941;

/** Lanterns on the pillars, as a share of the artwork. `lit` is the side of the pillar the light falls on. */
const LANTERNS = [
  { x: 3.0, y: 47.8, size: 15, lit: 1, main: true },
  { x: 96.9, y: 48.7, size: 15, lit: -1, main: true },
  { x: 14.5, y: 61.4, size: 7.5, lit: 1, main: false },
  { x: 85.3, y: 61.4, size: 7.5, lit: -1, main: false },
] as const;

const vars = (o: Record<string, string | number>) => o as CSSProperties;

/**
 * Live light for the cloister behind the University timeline: the lanterns on the pillars flicker, their
 * warm light breathes on the stonework, embers lift from the two big lanterns and dust drifts in the glow.
 * The layer is laid over the background picture exactly (same "cover" fit), so it stays on the lanterns
 * at every screen size. Endless animations pause with the rest of the page (see PauseOffscreen).
 */
export default function CloisterFx() {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = root.current?.parentElement;
    const el = stage.current;
    if (!host || !el) return;
    const phone = window.matchMedia("(max-width: 640px)");
    const fit = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      const scale = Math.max(w / ART_W, h / ART_H); // background-size: cover
      const sw = ART_W * scale;
      const sh = ART_H * scale;
      // phones show the left edge of the picture, wider screens its centre
      el.style.width = `${sw}px`;
      el.style.height = `${sh}px`;
      el.style.left = `${phone.matches ? 0 : (w - sw) / 2}px`;
      el.style.top = `${(h - sh) / 2}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(host);
    phone.addEventListener("change", fit);
    return () => {
      ro.disconnect();
      phone.removeEventListener("change", fit);
    };
  }, []);

  return (
    <div ref={root} className="cf" aria-hidden="true">
      <div ref={stage} className="cf-stage">
        {LANTERNS.map((l, i) => (
          <div key={i} className="cf-lamp" style={vars({ "--x": l.x, "--y": l.y, "--size": l.size, "--lit": l.lit, "--i": i })}>
            <span className="cf-wash" />
            <span className="cf-glow" />
            <span className="cf-core" />
            {l.main &&
              Array.from({ length: 5 }, (_, n) => (
                <span
                  key={n}
                  className="cf-spark"
                  style={vars({
                    "--dx": ((n % 2 ? 1 : -1) * (0.5 + n * 0.35)).toFixed(2),
                    "--dy": -(7 + n * 2.4).toFixed(1),
                    "--t": `${(3.4 + n * 0.7 + i * 0.4).toFixed(1)}s`,
                    "--d": `${(-n * 1.1 - i * 0.6).toFixed(1)}s`,
                  })}
                />
              ))}
          </div>
        ))}
        {Array.from({ length: 12 }, (_, n) => (
          <span
            key={n}
            className="cf-mote"
            style={vars({
              "--x": n < 6 ? 5 + n * 3.2 : 79 + (n - 6) * 3.2,
              "--y": 24 + ((n * 37) % 52),
              "--dx": ((n % 3) - 1) * 1.4,
              "--dy": -2 - (n % 4),
              "--t": `${9 + (n % 5) * 2}s`,
              "--d": `${-n * 1.7}s`,
            })}
          />
        ))}
      </div>
    </div>
  );
}
