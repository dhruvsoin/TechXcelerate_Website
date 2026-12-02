"use client";

import { useEffect, useId, useRef } from "react";
import { gsap } from "gsap";

/**
 * A soaring eagle built as a small 3D model and projected every frame:
 * wings with dihedral and a flexing wrist, banked curved paths, irregular
 * bursts of wingbeats alternating with glides, sun/shade on whichever wing
 * surface faces the viewer, and optional silhouette masking behind castle
 * towers or mountain ridges.
 * Local frame: x = forward, y = left wing, z = up. Half-span = 1.
 */

type V3 = [number, number, number];
type P2 = [number, number];

/** One wing's planform (left wing, y > 0): leading edge → seven primaries → trailing edge. */
const WING: P2[] = [
  [0.1, 0.04], [0.125, 0.2], [0.125, 0.38], [0.105, 0.55], [0.075, 0.7], [0.05, 0.79],
  [0.085, 0.95], [0.04, 0.835], [0.035, 0.99], [0.0, 0.845], [-0.03, 1.0], [-0.04, 0.845],
  [-0.09, 0.975], [-0.08, 0.83], [-0.145, 0.935], [-0.11, 0.81], [-0.185, 0.875], [-0.135, 0.78],
  [-0.165, 0.66], [-0.185, 0.5], [-0.19, 0.34], [-0.175, 0.18], [-0.135, 0.04],
];
/** Body seen from above (z = 0) and in profile (y = 0); both are drawn so it reads from any angle. */
const BODY_TOP: P2[] = [
  [0.34, 0], [0.3, 0.03], [0.24, 0.05], [0.12, 0.07], [-0.1, 0.065], [-0.24, 0.04], [-0.43, 0.1],
  [-0.47, 0.03], [-0.47, -0.03], [-0.43, -0.1], [-0.24, -0.04], [-0.1, -0.065], [0.12, -0.07], [0.24, -0.05], [0.3, -0.03],
];
const BODY_SIDE: P2[] = [
  [0.37, 0.0], [0.33, 0.035], [0.26, 0.055], [0.12, 0.065], [-0.1, 0.05], [-0.26, 0.025], [-0.46, 0.015],
  [-0.46, -0.015], [-0.24, -0.03], [-0.05, -0.075], [0.12, -0.065], [0.26, -0.035], [0.33, -0.012],
];
const BEAK: P2[] = [[0.355, 0.012], [0.41, -0.006], [0.38, -0.03], [0.335, -0.016]];

/** Normalized [0..1] occlusion silhouettes matched to /hero/castle.jpg, /college/college-scene-4k.webp, and /banners/hall-4k.webp. */
const OCCLUDE_POLYS: Record<
  "castle" | "mountains" | "college-left" | "college-right" | "banners-arch",
  readonly P2[]
> = {
  castle: [
    [0.48, 0.52], [0.495, 0.36], [0.508, 0.275], [0.525, 0.35], [0.555, 0.33],
    [0.568, 0.235], [0.580, 0.200], [0.595, 0.27], [0.618, 0.245], [0.640, 0.265],
    [0.642, 0.165], [0.666, 0.068], [0.690, 0.165], [0.690, 0.265], [0.708, 0.225],
    [0.725, 0.29], [0.742, 0.268], [0.758, 0.33], [0.790, 0.36], [0.805, 0.52],
  ],
  mountains: [
    [0.0, 0.65], [0.0, 0.36], [0.05, 0.34], [0.09, 0.35], [0.15, 0.285],
    [0.21, 0.31], [0.26, 0.305], [0.33, 0.355], [0.39, 0.33], [0.45, 0.38],
    [0.48, 0.45], [0.48, 0.65],
  ],
  "college-left": [
    [0.0, 0.54], [0.0, 0.0], [0.115, 0.0], [0.092, 0.14], [0.088, 0.30],
    [0.115, 0.33], [0.152, 0.28], [0.185, 0.32], [0.215, 0.31], [0.245, 0.35],
    [0.245, 0.54],
  ],
  "college-right": [
    [0.745, 0.54], [0.745, 0.35], [0.78, 0.32], [0.815, 0.295], [0.85, 0.315],
    [0.885, 0.285], [0.912, 0.14], [0.885, 0.0], [1.0, 0.0], [1.0, 0.54],
  ],
  "banners-arch": [
    [0.72, 0.27], [0.736, 0.215], [0.768, 0.175], [0.796, 0.158], [0.838, 0.128],
    [0.868, 0.152], [0.892, 0.18], [0.918, 0.08], [0.96, 0.0], [1.0, 0.0],
    [1.0, 0.27],
  ],
};

export type Flight = {
  /** Screen/photo position of the flight centre, as fractions of the container. */
  cx: number;
  cy: number;
  /** Horizontal radius of the trajectory, as a fraction of container width. */
  radius: number;
  /** Half-wingspan as a fraction of container width. */
  size: number;
  /** Seconds per full orbit/cycle (negative = clockwise). */
  period: number;
  phase: number;
  /** Mix toward the dusk sky colour for atmospheric distance (0–1). */
  haze: number;
  /** Base seconds between bursts of wingbeats. */
  flapEvery: number;
  /** Flight behaviour: circular thermal, sweeping mountain glide, or periodic foreground pass. */
  mode?: "circle" | "glide" | "sweep";
  /** Optional silhouette mask behind castle towers or distant mountains. */
  occlude?: "castle" | "mountains" | "college-left" | "college-right" | "banners-arch";
  /** Where this eagle lives: hero sky, realm map, or College mountain skyline. */
  scope?: "hero" | "realm" | "college";
  /** Cast a subtle diffused ground shadow beneath low-flying miniature map eagles. */
  shadow?: boolean;
  /** Optional delay in seconds before entering (used for staggered entrance / sweep passes). */
  delay?: number;
};

const SUN: V3 = (() => {
  const v: V3 = [-0.45, -0.35, 0.82];
  const l = Math.hypot(...v);
  return v.map((c) => c / l) as V3;
})();
const PITCH = 0.42;
const FWD: V3 = [0, Math.cos(PITCH), -Math.sin(PITCH)];
const UP: V3 = [0, Math.sin(PITCH), Math.cos(PITCH)];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgb = (c: number[]) => `rgb(${c[0]} ${c[1]} ${c[2]})`;
const TOP = [44, 34, 26];
const TOP_LIT = [122, 92, 60];
const UNDER = [24, 20, 18];
const UNDER_LIT = [68, 52, 38];
const SKY = [34, 46, 64]; // Matches Concept 1 dark slate-navy dusk atmosphere

export default function Eagle({ flight, className = "" }: { flight: Flight; className?: string }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const maskId = useId().replace(/:/g, "");

  useEffect(() => {
    const svg = svgRef.current;
    const box = svg?.parentElement;
    if (!svg || !box) return;
    const group = svg.querySelector("g.eagle-group") as SVGGElement | null;
    const maskRect = svg.querySelector("mask rect") as SVGRectElement | null;
    const maskPoly = svg.querySelector("mask polygon") as SVGPolygonElement | null;
    const paths = Array.from(svg.querySelectorAll("g.eagle-group > path"));
    const [farW, body, bodySide, beak, nearW] = paths;
    const shadowPaths = Array.from(svg.querySelectorAll("g.eagle-shadow > path"));
    if (!group || paths.length < 5) return;

    let W = box.clientWidth;
    let H = box.clientHeight;
    const updateMask = () => {
      if (!flight.occlude || !maskRect || !maskPoly || !W || !H) return;
      maskRect.setAttribute("width", String(W));
      maskRect.setAttribute("height", String(H));
      const pts = OCCLUDE_POLYS[flight.occlude]
        .map(([u, v]) => `${(u * W).toFixed(1)},${(v * H).toFixed(1)}`)
        .join(" ");
      maskPoly.setAttribute("points", pts);
    };
    updateMask();

    const ro = new ResizeObserver(() => {
      W = box.clientWidth;
      H = box.clientHeight;
      updateMask();
    });
    ro.observe(box);

    const dir = Math.sign(flight.period) || 1;
    const omega = (Math.PI * 2) / Math.abs(flight.period);
    const mode = flight.mode ?? "circle";
    const delay = flight.delay ?? 0;

    const draw = (t: number) => {
      if (!W || !H) return;
      if (t < delay) {
        group.style.opacity = "0";
        return;
      }
      const lt = t - delay;

      // Irregular flap intervals using subtle low-frequency phase drift
      const flapPeriod = flight.flapEvery * (0.85 + 0.3 * Math.sin(lt * 0.23 + flight.phase));
      const ft = lt % flapPeriod;
      const flap =
        ft < 1.65
          ? 0.48 * Math.sin((ft / 0.825) * Math.PI * 2) * Math.sin((ft / 1.65) * Math.PI)
          : -0.025 + 0.02 * Math.sin(lt * 1.6 + flight.phase);

      let pos: V3;
      let yaw = 0;
      let roll = 0;
      let pitch = 0;
      let scaleBoost = 1;
      let opacity = 1;

      if (mode === "sweep") {
        // Periodic foreground pass: sweeps diagonally across lower valley/side away from central title, then rests
        const cycle = Math.abs(flight.period);
        const activeDur = 11.5;
        const cTime = lt % cycle;
        if (cTime > activeDur) {
          group.style.opacity = "0";
          return;
        }
        const u = cTime / activeDur; // 0..1 across sweep
        opacity = Math.min(1, u / 0.14) * Math.min(1, (1 - u) / 0.14);
        const rx = flight.radius * W;
        const S = flight.size * W;
        // Curved arc from right-lower valley toward bottom-left foreground, approaching camera
        const sx = (0.52 - u * 1.15) * rx;
        const sy = (0.35 - u * 0.95) * rx; // moves toward negative y (closer to camera!)
        const sz = Math.sin(u * Math.PI) * S * 1.4 - u * S * 0.5;
        pos = [sx, sy, sz];
        yaw = -Math.PI * 0.78 + Math.sin(u * Math.PI) * 0.32;
        roll = -0.34 + 0.18 * Math.cos(u * Math.PI);
        pitch = 0.05 * Math.cos(u * Math.PI * 2);
        scaleBoost = 0.65 + u * 0.95; // gradually grows larger as it approaches
      } else if (mode === "glide") {
        // Wide gentle mountain glide with smooth S-curve and altitude thermals
        const phi = flight.phase + dir * omega * lt;
        const R = flight.radius * W;
        const S = flight.size * W;
        pos = [
          R * Math.cos(phi),
          R * 0.42 * Math.sin(phi * 2) + R * 0.25 * Math.sin(phi),
          S * 0.45 * Math.sin(lt * 0.45 + flight.phase),
        ];
        const vx = -R * Math.sin(phi) * dir;
        const vy = (R * 0.84 * Math.cos(phi * 2) + R * 0.25 * Math.cos(phi)) * dir;
        yaw = Math.atan2(vy, vx);
        roll = -dir * (0.24 + 0.1 * Math.sin(phi * 2));
        pitch = 0.03 * Math.sin(lt * 0.9);
        opacity = Math.min(1, lt / 1.5);
      } else {
        // Inclined circular thermal around the castle towers
        const phi = flight.phase + dir * omega * lt;
        const R = flight.radius * W;
        const S = flight.size * W;
        pos = [R * Math.cos(phi), R * 0.82 * Math.sin(phi), S * 0.32 * Math.sin(lt * 0.65 + flight.phase)];
        yaw = phi + (dir * Math.PI) / 2;
        roll = -dir * (0.36 + 0.06 * Math.sin(lt * 0.85));
        pitch = 0.04 * Math.sin(lt * 1.05);
      }

      group.style.opacity = opacity.toFixed(3);

      // Occlude behind castle or mountains when on the far half of the trajectory
      const behind = flight.occlude === "castle" ? pos[1] > 0 : flight.occlude === "mountains" ? pos[1] > -flight.radius * W * 0.1 : false;
      if (behind && flight.occlude) group.setAttribute("mask", `url(#${maskId})`);
      else group.removeAttribute("mask");

      const S = flight.size * W * scaleBoost;
      const F = W * 2.2;
      const cr = Math.cos(roll), sr = Math.sin(roll), cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw);

      const toWorld = (v: V3): V3 => {
        let [x, y, z] = v;
        [y, z] = [y * cr - z * sr, y * sr + z * cr];
        [x, z] = [x * cp + z * sp, -x * sp + z * cp];
        [x, y] = [x * cy - y * sy, x * sy + y * cy];
        return [pos[0] + x * S, pos[1] + y * S, pos[2] + z * S];
      };
      const project = (w: V3): P2 => {
        const depth = dot(w, FWD);
        const k = F / Math.max(F * 0.35, F + depth);
        return [flight.cx * W + w[0] * k, flight.cy * H - dot(w, UP) * k];
      };
      const wingPoint = ([x, u]: P2, side: 1 | -1): V3 => {
        const a1 = 0.14 + flap;
        const a2 = a1 + flap * 0.7 - 0.05;
        const sweep = -0.05 * flap * Math.max(0, u - 0.5);
        if (u <= 0.55) return [x + sweep, side * u * Math.cos(a1), u * Math.sin(a1)];
        const wy = 0.55 * Math.cos(a1), wz = 0.55 * Math.sin(a1), d = u - 0.55;
        return [x + sweep, side * (wy + d * Math.cos(a2)), wz + d * Math.sin(a2)];
      };
      const path = (pts: P2[]) => "M" + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("L") + "Z";

      // Dynamic haze increases slightly when flying behind on the far side of the orbit
      const dynHaze = Math.min(0.85, flight.haze + (pos[1] > 0 ? 0.1 : 0));

      const wings = ([1, -1] as const).map((side) => {
        const world = WING.map((p) => toWorld(wingPoint(p, side)));
        let n = cross(sub(world[8], world[0]), sub(world[22], world[0]));
        const l = Math.hypot(...n) || 1;
        n = n.map((c) => c / l) as V3;
        if (side === -1) n = n.map((c) => -c) as V3;
        const facing = -dot(n, FWD);
        const surfN = facing > 0 ? n : (n.map((c) => -c) as V3);
        const lit = Math.max(0, dot(surfN, SUN));
        const base = facing > 0 ? mix(TOP, TOP_LIT, lit * 0.75) : mix(UNDER, UNDER_LIT, lit * 0.5 + 0.15);
        const depth = world.reduce((s, w) => s + dot(w, FWD), 0) / world.length;
        return { d: path(world.map(project)), fill: rgb(mix(base, SKY, dynHaze)), depth };
      });
      wings.sort((a, b) => b.depth - a.depth);
      farW.setAttribute("d", wings[0].d);
      farW.setAttribute("fill", wings[0].fill);
      nearW.setAttribute("d", wings[1].d);
      nearW.setAttribute("fill", wings[1].fill);
      const bodyFill = rgb(mix([40, 31, 24], SKY, dynHaze));
      const bodyD = path(BODY_TOP.map(([x, y]) => project(toWorld([x, y, 0]))));
      body.setAttribute("d", bodyD);
      bodySide.setAttribute("d", path(BODY_SIDE.map(([x, z]) => project(toWorld([x, 0, z])))));
      body.setAttribute("fill", bodyFill);
      bodySide.setAttribute("fill", bodyFill);
      beak.setAttribute("d", path(BEAK.map(([x, z]) => project(toWorld([x, 0, z])))));

      if (flight.shadow && shadowPaths.length >= 3) {
        shadowPaths[0].setAttribute("d", wings[0].d);
        shadowPaths[1].setAttribute("d", wings[1].d);
        shadowPaths[2].setAttribute("d", bodyD);
      }
    };

    const html = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t = 0;
    draw(t);
    if (reduced) return () => ro.disconnect();

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(box);
    let due = 0;
    const tick = (_time: number, deltaMs: number) => {
      const r = html.dataset.realm;
      const wrongScope =
        flight.scope === "college"
          ? false
          : flight.scope === "realm"
            ? !r || r === "hero" || r === "fade"
            : Boolean(r);
      if (!visible || document.hidden || wrongScope) return;
      // ~30 redraws a second: smooth for a gliding bird, at half the cost
      due += Math.min(0.05, deltaMs / 1000);
      if (due < 0.03) return;
      t += due;
      due = 0;
      draw(t);
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
      ro.disconnect();
    };
  }, [flight, maskId]);

  return (
    <svg ref={svgRef} className={`eagle ${className}`} aria-hidden="true" focusable="false">
      {(flight.occlude || flight.shadow) && (
        <defs>
          {flight.occlude && (
            <mask id={maskId} maskUnits="userSpaceOnUse">
              <rect x="0" y="0" width="1200" height="896" fill="white" />
              <polygon points="" fill="black" />
            </mask>
          )}
          {flight.shadow && (
            <filter id={`${maskId}-sh`} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="2.6" />
            </filter>
          )}
        </defs>
      )}
      {flight.shadow && (
        <g
          className="eagle-shadow"
          transform="translate(10 18)"
          opacity="0.22"
          fill="#05080d"
          filter={`url(#${maskId}-sh)`}
        >
          <path />
          <path />
          <path />
        </g>
      )}
      <g className="eagle-group">
        <path />
        <path />
        <path />
        <path fill="#c99a3a" />
        <path />
      </g>
    </svg>
  );
}
