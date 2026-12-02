"use client";

import React, { useEffect, useRef } from "react";
import Eagle from "@/components/scroll/scene/Eagle";
import { SEVEN_BANNERS } from "@/content/seven-banners";

interface CandlePoint {
  x: number;
  y: number;
  radius: number;
  speed: number;
  phase: number;
  hasFloorReflection?: boolean;
  reflectY?: number;
}

const CANDLES: readonly CandlePoint[] = [
  // Foreground left cluster
  { x: 0.023, y: 0.768, radius: 0.068, speed: 3.1, phase: 0.2, hasFloorReflection: true, reflectY: 0.885 },
  { x: 0.058, y: 0.842, radius: 0.052, speed: 3.8, phase: 1.6 },
  { x: 0.077, y: 0.858, radius: 0.045, speed: 4.3, phase: 2.9 },
  // Foreground right cluster
  { x: 0.984, y: 0.768, radius: 0.068, speed: 2.9, phase: 0.9, hasFloorReflection: true, reflectY: 0.885 },
  { x: 0.953, y: 0.834, radius: 0.052, speed: 3.5, phase: 2.2 },
  { x: 0.927, y: 0.86, radius: 0.045, speed: 4.1, phase: 4.1 },
  // Midground colonnade & pillar clusters
  { x: 0.271, y: 0.275, radius: 0.042, speed: 3.3, phase: 1.1 },
  { x: 0.728, y: 0.275, radius: 0.042, speed: 3.6, phase: 3.7 },
  { x: 0.293, y: 0.744, radius: 0.048, speed: 3.4, phase: 2.4, hasFloorReflection: true, reflectY: 0.82 },
  { x: 0.706, y: 0.744, radius: 0.048, speed: 3.9, phase: 4.8, hasFloorReflection: true, reflectY: 0.82 },
];

const CASTLE_WINDOWS = [
  { x: 0.773, y: 0.184, r: 0.012, sp: 1.7, ph: 0.4 },
  { x: 0.799, y: 0.168, r: 0.015, sp: 2.2, ph: 1.9 },
  { x: 0.824, y: 0.151, r: 0.018, sp: 1.5, ph: 3.2 },
  { x: 0.846, y: 0.156, r: 0.015, sp: 2.5, ph: 4.7 },
  { x: 0.871, y: 0.172, r: 0.012, sp: 1.9, ph: 5.5 },
];

interface AutumnLeaf {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  size: number;
  phase: number;
  alpha: number;
}

interface EmberMote {
  x: number;
  y: number;
  vy: number;
  drift: number;
  size: number;
  phase: number;
}

function createLeaves(): AutumnLeaf[] {
  return [
    { x: 0.17, y: 0.04, vx: 0.008, vy: 0.022, rot: 0.3, vRot: 0.7, size: 7.5, phase: 0.0, alpha: 0.75 },
    { x: 0.24, y: 0.12, vx: -0.005, vy: 0.019, rot: 1.1, vRot: -0.55, size: 6.2, phase: 2.1, alpha: 0.65 },
    { x: 0.30, y: 0.02, vx: 0.006, vy: 0.024, rot: 2.4, vRot: 0.62, size: 6.8, phase: 4.3, alpha: 0.68 },
    { x: 0.13, y: 0.18, vx: 0.004, vy: 0.018, rot: 0.8, vRot: -0.48, size: 5.8, phase: 5.4, alpha: 0.55 },
  ];
}

function createMotes(): EmberMote[] {
  return Array.from({ length: 14 }, (_, i) => {
    const leftSide = i % 2 === 0;
    return {
      x: leftSide ? 0.02 + (i % 5) * 0.025 : 0.87 + (i % 5) * 0.025,
      y: 0.55 + ((i * 19) % 36) / 100,
      vy: 0.014 + (i % 4) * 0.004,
      drift: 0.4 + (i % 3) * 0.25,
      size: 1.1 + (i % 3) * 0.6,
      phase: i * 1.13,
    };
  });
}

export interface LivingHallProps {
  visible: boolean;
  reducedMotion: boolean;
  activeIndex: number | null;
  stageMask: number;
}

export default function LivingHall({
  visible,
  reducedMotion,
  activeIndex,
  stageMask,
}: LivingHallProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const visibleRef = useRef(visible);
  const activeRef = useRef(activeIndex);
  const smoothCompassRef = useRef(0);
  const smoothBeamXRef = useRef(0.5);

  useEffect(() => {
    visibleRef.current = visible;
  }, [visible]);

  useEffect(() => {
    activeRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const leaves = createLeaves();
    const motes = createMotes();

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const cw = Math.max(1, Math.round(rect.width * dpr));
      const ch = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
    };

    let rafId = 0;
    let last = performance.now();
    const start = last;

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (document.hidden || !visibleRef.current) {
        last = now;
        return;
      }

      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = (now - start) / 1000;

      syncSize();
      const w = canvas.width;
      const h = canvas.height;
      if (!w || !h) return;

      ctx.clearRect(0, 0, w, h);

      // 1. Moonlit Sky Arch Clouds, Moonlight Halo & Mountain Mist (bounded inside upper-right Gothic arch)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(w * 0.722, h * 0.27);
      ctx.quadraticCurveTo(w * 0.745, h * 0.015, w * 0.848, h * 0.0);
      ctx.quadraticCurveTo(w * 0.942, h * 0.015, w * 0.96, h * 0.25);
      ctx.closePath();
      ctx.clip();

      // Subtle breathing moonlight halo around (0.842, 0.088)
      const moonPulse = 0.5 + 0.5 * Math.sin(t * 0.28);
      const moonX = w * 0.842;
      const moonY = h * 0.088;
      const moonGrad = ctx.createRadialGradient(moonX, moonY, w * 0.012, moonX, moonY, w * 0.13);
      moonGrad.addColorStop(0, `rgba(218, 232, 255, ${0.15 + moonPulse * 0.06})`);
      moonGrad.addColorStop(0.55, `rgba(116, 152, 206, ${0.07 + moonPulse * 0.04})`);
      moonGrad.addColorStop(1, "rgba(25, 42, 74, 0)");
      ctx.fillStyle = moonGrad;
      ctx.fillRect(w * 0.71, 0, w * 0.26, h * 0.27);

      // Slow gliding nocturnal cloud wisps (65–95s traversal across moonlit arch)
      for (let i = 0; i < 3; i++) {
        const cycle = ((t * (0.0085 + i * 0.0028) + i * 0.37) % 1.4) - 0.2;
        const cx = w * (0.71 + cycle * 0.26);
        const cy = h * (0.065 + i * 0.042 + Math.sin(t * 0.18 + i) * 0.005);
        const cg = ctx.createRadialGradient(cx, cy, w * 0.005, cx, cy, w * (0.065 + i * 0.014));
        cg.addColorStop(0, `rgba(148, 178, 224, ${0.095 - i * 0.015})`);
        cg.addColorStop(1, "rgba(22, 34, 58, 0)");
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(cx, cy, w * 0.075, h * 0.022, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft valley mist drift along distant ridge beneath castle
      const mistShift = Math.sin(t * 0.14) * w * 0.016;
      const mistG = ctx.createLinearGradient(0, h * 0.17, 0, h * 0.26);
      mistG.addColorStop(0, "rgba(120, 155, 198, 0)");
      mistG.addColorStop(0.55, "rgba(130, 165, 206, 0.11)");
      mistG.addColorStop(1, "rgba(14, 22, 36, 0.04)");
      ctx.fillStyle = mistG;
      ctx.fillRect(w * 0.72 + mistShift, h * 0.17, w * 0.24, h * 0.09);

      // Castle warm amber window shimmer
      ctx.globalCompositeOperation = "lighter";
      for (const cw of CASTLE_WINDOWS) {
        const fl = 0.52 + 0.48 * Math.sin(t * cw.sp + cw.ph) * Math.cos(t * 0.9 + cw.ph);
        const wg = ctx.createRadialGradient(w * cw.x, h * cw.y, 0, w * cw.x, h * cw.y, w * cw.r);
        wg.addColorStop(0, `rgba(255, 194, 96, ${0.14 * fl})`);
        wg.addColorStop(1, "rgba(255, 160, 64, 0)");
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.arc(w * cw.x, h * cw.y, w * cw.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 2. Candle Flames + Marble Floor Reflections (composite lighter glow, sharp stone marble stays intact)
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      for (const c of CANDLES) {
        const fl =
          0.74 +
          0.16 * Math.sin(t * c.speed + c.phase) +
          0.1 * Math.cos(t * (c.speed * 1.71) + c.phase * 1.4);
        const cx = w * c.x;
        const cy = h * c.y;
        const r = w * c.radius * (0.94 + fl * 0.12);

        const fg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        fg.addColorStop(0, `rgba(255, 232, 168, ${0.34 * fl})`);
        fg.addColorStop(0.32, `rgba(255, 168, 66, ${0.18 * fl})`);
        fg.addColorStop(0.7, `rgba(210, 108, 30, ${0.06 * fl})`);
        fg.addColorStop(1, "rgba(180, 75, 10, 0)");
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();

        if (c.hasFloorReflection && c.reflectY) {
          const rx = cx;
          const ry = h * c.reflectY;
          const refG = ctx.createRadialGradient(rx, ry, 0, rx, ry, r * 1.15);
          refG.addColorStop(0, `rgba(255, 178, 72, ${0.14 * fl})`);
          refG.addColorStop(1, "rgba(200, 110, 32, 0)");
          ctx.fillStyle = refG;
          ctx.beginPath();
          ctx.ellipse(rx, ry, r * 0.55, r * 1.1, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Floor Golden Compass Reflection & Awakened Banner Floor Beam
      const activeIdx = activeRef.current;
      const targetActive = activeIdx !== null ? 1 : 0;
      smoothCompassRef.current += (targetActive - smoothCompassRef.current) * (1 - Math.exp(-6 * dt));
      if (activeIdx !== null) {
        const bSpec = SEVEN_BANNERS[activeIdx];
        const targetBeamX = (bSpec.pos.leftPct + bSpec.pos.widthPct * 0.5) / 100;
        smoothBeamXRef.current += (targetBeamX - smoothBeamXRef.current) * (1 - Math.exp(-7 * dt));
      }

      const compPulse = 0.5 + 0.5 * Math.sin(t * 0.85);
      const compGlow = 0.14 + compPulse * 0.08 + smoothCompassRef.current * 0.24;
      const compX = w * 0.5;
      const compY = h * 0.875;
      const cg = ctx.createRadialGradient(compX, compY, w * 0.01, compX, compY, w * 0.18);
      cg.addColorStop(0, `rgba(255, 224, 148, ${compGlow * 1.25})`);
      cg.addColorStop(0.45, `rgba(232, 178, 86, ${compGlow * 0.55})`);
      cg.addColorStop(1, "rgba(180, 120, 36, 0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(compX, compY, w * 0.18, h * 0.085, 0, 0, Math.PI * 2);
      ctx.fill();

      if (smoothCompassRef.current > 0.02) {
        const bx = w * smoothBeamXRef.current;
        const by = h * 0.79;
        const beamG = ctx.createRadialGradient(bx, by, 0, bx, by, w * 0.085);
        beamG.addColorStop(0, `rgba(255, 214, 126, ${0.24 * smoothCompassRef.current})`);
        beamG.addColorStop(1, "rgba(220, 152, 54, 0)");
        ctx.fillStyle = beamG;
        ctx.beginPath();
        ctx.ellipse(bx, by, w * 0.075, h * 0.14, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Tiny Warm Candle Ember Motes
      for (const m of motes) {
        m.y -= m.vy * dt;
        if (m.y < 0.36) m.y = 0.88;
        const mx = w * (m.x + Math.sin(t * m.drift + m.phase) * 0.008);
        const my = h * m.y;
        const fade = Math.sin(((0.88 - m.y) / 0.52) * Math.PI);
        ctx.fillStyle = `rgba(255, 206, 118, ${Math.max(0, fade * 0.48)})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.size * (w / 1440), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 5. Sparse Slow Falling Crimson Autumn Leaves (only under upper-left foliage, fades cleanly above banners)
      ctx.save();
      for (const lf of leaves) {
        lf.y += lf.vy * dt;
        lf.x += (lf.vx + Math.sin(t * 0.9 + lf.phase) * 0.009) * dt;
        lf.rot += lf.vRot * dt;
        if (lf.y > 0.34) {
          lf.y = 0.02 + Math.random() * 0.03;
          lf.x = 0.12 + Math.random() * 0.19;
        }
        const fadeTop = Math.min(1, (lf.y - 0.02) / 0.05);
        const fadeBot = Math.min(1, (0.34 - lf.y) / 0.11);
        const alpha = Math.max(0, Math.min(fadeTop, fadeBot) * lf.alpha);
        if (alpha <= 0.01) continue;

        const px = w * lf.x;
        const py = h * lf.y;
        const sc = lf.size * (w / 1440);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(lf.rot);
        ctx.fillStyle = `rgba(176, 36, 26, ${alpha})`;
        ctx.beginPath();
        ctx.moveTo(0, -sc);
        ctx.quadraticCurveTo(sc * 0.72, -sc * 0.25, sc * 0.35, sc * 0.75);
        ctx.lineTo(0, sc * 0.52);
        ctx.lineTo(-sc * 0.35, sc * 0.75);
        ctx.quadraticCurveTo(-sc * 0.72, -sc * 0.25, 0, -sc);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      data-stage-mask={stageMask}
    >
      {/* Ultra-High-Resolution Responsive Cathedral Royal Hall Plate */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/banners/hall-2k.webp"
        srcSet="/banners/hall-fhd.webp 1920w, /banners/hall-2k.webp 2560w, /banners/hall-4k.webp 3840w"
        sizes="(max-width: 768px) 100vw, (max-width: 1440px) 100vw, 100vw"
        alt=""
        aria-hidden="true"
        draggable={false}
        className="h-full w-full object-cover select-none"
      />

      {/* Subtle Corner Velvet Curtain Ambient Breeze Motion */}
      {!reducedMotion && (
        <>
          <div
            aria-hidden="true"
            className="hall-curtain-breath-left pointer-events-none absolute left-0 top-0 h-[56%] w-[11%]"
            style={{
              background:
                "radial-gradient(ellipse 90% 80% at 15% 18%, rgba(124, 18, 22, 0.22), transparent 72%)",
              mixBlendMode: "screen",
            }}
          />
          <div
            aria-hidden="true"
            className="hall-curtain-breath-right pointer-events-none absolute right-0 top-0 h-[56%] w-[11%]"
            style={{
              background:
                "radial-gradient(ellipse 90% 80% at 85% 18%, rgba(124, 18, 22, 0.22), transparent 72%)",
              mixBlendMode: "screen",
            }}
          />
        </>
      )}

      {/* Subtle Royal Crest Gold Light Sweep ("VII THE SEVEN BANNERS" ~18s cycle) */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[31%] top-[1.5%] h-[23%] w-[38%] overflow-hidden"
          style={{
            maskImage:
              "radial-gradient(ellipse 92% 85% at 50% 52%, rgba(0,0,0,0.95) 45%, transparent 82%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 92% 85% at 50% 52%, rgba(0,0,0,0.95) 45%, transparent 82%)",
          }}
        >
          <div className="hall-title-sheen h-full w-[42%]" />
        </div>
      )}

      {/* Distant Nocturnal Bird Gliding Serenely Across Right Moonlit Fortress Arch */}
      <Eagle
        flight={{
          cx: 0.805,
          cy: 0.084,
          radius: 0.085,
          size: 0.013,
          period: 28,
          phase: 0.9,
          haze: 0.46,
          flapEvery: 7.5,
          mode: "circle",
          occlude: "banners-arch",
          scope: "college",
        }}
      />

      {/* Living Candles, Floor Reflections, Moonlit Clouds, Leaves & Embers Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    </div>
  );
}
