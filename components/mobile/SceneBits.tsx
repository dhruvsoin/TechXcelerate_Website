import type { CSSProperties } from "react";
import "./mobile-scene.css";

/**
 * Places a decoration using the pixel coordinates of the artwork it was cut from.
 * `art` is that picture's width; the scene is a size container, so everything scales with it.
 */
export function at(art: number, x: number, y: number, w: number, h: number): CSSProperties {
  const u = (v: number) => `${((v / art) * 100).toFixed(3)}cqw`;
  return { left: u(x - w / 2), top: u(y - h / 2), width: u(w), height: u(h) };
}

/** A flame that flickers in place, with the warm light it throws on the stone around it. */
export function Fire({ art, x, y, size, delay = 0 }: { art: number; x: number; y: number; size: number; delay?: number }) {
  const late = { animationDelay: `${delay}s` };
  return (
    <>
      <span className="mx-glow" style={{ ...at(art, x, y, size * 7, size * 7), ...late }} />
      <span className="mx-flame" style={{ ...at(art, x, y - size * 0.15, size, size * 1.65), ...late }} />
    </>
  );
}

/** A few sparks drifting up from a flame. */
export function Embers({ art, x, y, count = 4 }: { art: number; x: number; y: number; count?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, n) => (
        <span className="mx-ember" key={n} style={{ ...at(art, x + ((n * 17) % 29) - 14, y, 5, 5), "--n": n } as CSSProperties} />
      ))}
    </>
  );
}

export function Motes({ count = 6 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, n) => <span className="mx-mote" key={n} style={{ "--n": n } as CSSProperties} />)}
    </>
  );
}

/** Silver rule with a diamond at its heart. */
export function Rule({ className }: { className?: string }) {
  return (
    <svg className={`mx-rule${className ? ` ${className}` : ""}`} viewBox="0 0 320 28" aria-hidden="true">
      <path d="M0 14 128 12.4v3.2ZM320 14 192 12.4v3.2Z" fill="#8f8777" />
      <path d="M128 14h12M180 14h12" stroke="#8f8777" strokeWidth="1.6" />
      <path d="M160 2 172 14 160 26 148 14Z" fill="#0b0b0c" stroke="#ab9f89" strokeWidth="1.8" />
      <path d="M160 8 162 12 166 14 162 16 160 20 158 16 154 14 158 12Z" fill="#c4b79d" />
    </svg>
  );
}
