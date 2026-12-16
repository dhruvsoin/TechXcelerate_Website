"use client";

import { useEffect, useRef } from "react";
import { detectMotionMode } from "@/components/scroll/SmoothScroll";

const IMG_W = 1024;
const IMG_H = 576;

interface EmberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  speed: number;
  kind: "ember" | "gold";
  wobbleAmp: number;
}

interface CastleLight {
  u: number;
  v: number;
  phase: number;
  speed: number;
  size: number;
  isBrazier?: boolean;
}

interface TwinkleSpot {
  u: number;
  v: number;
  phase: number;
  speed: number;
  size: number;
}

interface CastleFlag {
  sx: number;
  sy: number;
  w: number;
  h: number;
  skySy: number;
  amp: number;
  speed: number;
  freq: number;
  phase: number;
}

const CASTLE_FLAGS: CastleFlag[] = [
  // Main citadel central keep flag (tallest spire)
  { sx: 85, sy: 296, w: 13, h: 10, skySy: 284, amp: 2.35, speed: 5.4, freq: 5.4, phase: 0.2 },
  // Upper-left turret flag
  { sx: 46, sy: 339, w: 10, h: 8, skySy: 329, amp: 1.75, speed: 6.1, freq: 5.0, phase: 1.6 },
  // Middle-right keep spire flag
  { sx: 122, sy: 339, w: 12, h: 8, skySy: 329, amp: 2.05, speed: 5.7, freq: 5.2, phase: 2.9 },
  // Lower battlement spire flag
  { sx: 140, sy: 371, w: 11, h: 8, skySy: 361, amp: 1.95, speed: 6.3, freq: 5.1, phase: 4.1 },
  // Far-right small parapet turret flag
  { sx: 155, sy: 381, w: 9, h: 8, skySy: 371, amp: 1.65, speed: 6.6, freq: 4.8, phase: 0.9 },
];

interface PreparedFlag extends CastleFlag {
  resScale: number;
  skyLogicW: number;
  skyLogicH: number;
  skyPatch: HTMLCanvasElement;
  flagPatch: HTMLCanvasElement;
}

function buildPreparedFlags(img: HTMLImageElement): PreparedFlag[] {
  const resScale = img.naturalWidth / IMG_W;

  return CASTLE_FLAGS.map((flag) => {
    // 1. Pre-feather a clean parchment sky patch directly above the static flag
    const padX = 2;
    const padY = 2;
    const skyLogicW = flag.w + padX * 2;
    const skyLogicH = flag.h + padY * 2;
    const sw = Math.round(skyLogicW * resScale);
    const sh = Math.round(skyLogicH * resScale);

    const skyPatch = document.createElement("canvas");
    skyPatch.width = sw;
    skyPatch.height = sh;
    const sctx = skyPatch.getContext("2d");
    if (sctx) {
      sctx.drawImage(
        img,
        (flag.sx - 1) * resScale,
        flag.skySy * resScale,
        sw,
        sh,
        0,
        0,
        sw,
        sh,
      );
      sctx.globalCompositeOperation = "destination-in";

      const horiz = sctx.createLinearGradient(0, 0, sw, 0);
      horiz.addColorStop(0, "rgba(0,0,0,0)");
      horiz.addColorStop(0.22, "rgba(0,0,0,1)");
      horiz.addColorStop(0.84, "rgba(0,0,0,1)");
      horiz.addColorStop(1, "rgba(0,0,0,0)");
      sctx.fillStyle = horiz;
      sctx.fillRect(0, 0, sw, sh);

      const vert = sctx.createLinearGradient(0, 0, 0, sh);
      vert.addColorStop(0, "rgba(0,0,0,0)");
      vert.addColorStop(0.24, "rgba(0,0,0,1)");
      vert.addColorStop(0.76, "rgba(0,0,0,1)");
      vert.addColorStop(1, "rgba(0,0,0,0)");
      sctx.fillStyle = vert;
      sctx.fillRect(0, 0, sw, sh);
    }

    // 2. Isolate the painted flag texture at full native resolution with edge feathering
    const fw = Math.round(flag.w * resScale);
    const fh = Math.round(flag.h * resScale);
    const flagPatch = document.createElement("canvas");
    flagPatch.width = fw;
    flagPatch.height = fh;
    const fctx = flagPatch.getContext("2d");
    if (fctx) {
      fctx.drawImage(
        img,
        flag.sx * resScale,
        flag.sy * resScale,
        fw,
        fh,
        0,
        0,
        fw,
        fh,
      );
      fctx.globalCompositeOperation = "destination-in";

      const mask = fctx.createLinearGradient(0, 0, 0, fh);
      mask.addColorStop(0, "rgba(0,0,0,0.08)");
      mask.addColorStop(0.22, "rgba(0,0,0,1)");
      mask.addColorStop(0.78, "rgba(0,0,0,1)");
      mask.addColorStop(1, "rgba(0,0,0,0.08)");
      fctx.fillStyle = mask;
      fctx.fillRect(0, 0, fw, fh);

      const tipFade = fctx.createLinearGradient(0, 0, fw, 0);
      tipFade.addColorStop(0, "rgba(0,0,0,1)");
      tipFade.addColorStop(0.82, "rgba(0,0,0,1)");
      tipFade.addColorStop(1, "rgba(0,0,0,0)");
      fctx.fillStyle = tipFade;
      fctx.fillRect(0, 0, fw, fh);
    }

    return { ...flag, resScale, skyLogicW, skyLogicH, skyPatch, flagPatch };
  });
}

const CASTLE_LIGHTS: CastleLight[] = [
  { u: 0.098, v: 0.618, phase: 0.3, speed: 5.2, size: 5.2, isBrazier: true },
  { u: 0.104, v: 0.594, phase: 2.1, speed: 6.4, size: 4.5, isBrazier: true },
  { u: 0.088, v: 0.652, phase: 1.9, speed: 3.6, size: 3.8 },
  { u: 0.118, v: 0.658, phase: 3.4, speed: 3.1, size: 3.8 },
  { u: 0.132, v: 0.642, phase: 4.8, speed: 4.1, size: 3.6 },
  { u: 0.072, v: 0.640, phase: 2.5, speed: 3.4, size: 3.4 },
];

const GOLD_FILIGREE_GLINTS: TwinkleSpot[] = [
  { u: 0.048, v: 0.092, phase: 0.0, speed: 1.35, size: 10.5 },
  { u: 0.080, v: 0.062, phase: 2.4, speed: 1.5, size: 7.5 },
  { u: 0.948, v: 0.092, phase: 1.4, speed: 1.3, size: 10.5 },
  { u: 0.916, v: 0.062, phase: 3.9, speed: 1.45, size: 7.5 },
  { u: 0.052, v: 0.904, phase: 2.8, speed: 1.4, size: 10.5 },
  { u: 0.946, v: 0.904, phase: 4.5, speed: 1.25, size: 10.5 },
  { u: 0.500, v: 0.040, phase: 1.9, speed: 1.55, size: 11.5 },
  { u: 0.500, v: 0.960, phase: 4.9, speed: 1.5, size: 11.5 },
  { u: 0.842, v: 0.248, phase: 3.3, speed: 1.2, size: 10.0 },
  { u: 0.865, v: 0.285, phase: 0.8, speed: 1.4, size: 8.0 },
];

function createParticles(count: number): EmberParticle[] {
  const list: EmberParticle[] = [];
  for (let i = 0; i < count; i++) {
    // Cluster embers in the left citadel zone, right royal lion zone, and bottom perimeter
    const zone = i % 10;
    let x: number;
    if (zone <= 3) {
      x = 0.015 + ((i * 23) % 21) / 100; // left border & castle slope (0.015..0.225)
    } else if (zone <= 7) {
      x = 0.77 + ((i * 31) % 21) / 100; // right border & royal lion crest (0.77..0.98)
    } else {
      x = 0.04 + ((i * 41) % 92) / 100; // top/bottom perimeter embers
    }

    const isBottomRim = zone >= 8;
    const y = isBottomRim ? 0.82 + ((i * 13) % 17) / 100 : ((i * 19 + 7) % 96) / 100 + 0.02;

    list.push({
      x,
      y,
      vx: ((i % 7) - 2.5) * 0.0035,
      vy: -(0.016 + (i % 6) * 0.0055),
      size: 1.6 + (i % 5) * 0.65,
      phase: i * 1.13,
      speed: 1.6 + (i % 5) * 0.55,
      kind: i % 3 === 0 ? "gold" : "ember",
      wobbleAmp: 0.005 + (i % 4) * 0.003,
    });
  }
  return list;
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  alpha: number,
) {
  if (alpha <= 0.02 || r <= 0.5) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;

  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2.5);
  halo.addColorStop(0, "rgba(255, 240, 175, 0.92)");
  halo.addColorStop(0.35, "rgba(242, 185, 65, 0.52)");
  halo.addColorStop(1, "rgba(210, 145, 38, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, r * 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#fff9df";
  ctx.beginPath();
  const inner = r * 0.16;
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(inner, -inner, r, 0);
  ctx.quadraticCurveTo(inner, inner, 0, r);
  ctx.quadraticCurveTo(-inner, inner, -r, 0);
  ctx.quadraticCurveTo(-inner, -inner, 0, -r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Unmistakable live parchment atmosphere calibrated to royal-parchment.webp:
 * - Flickering citadel torchlight & luminous keep windows / braziers (bottom-left castle)
 * - Drifting layered valley fog across the mountain ridge & aqueduct bridge
 * - Crisp ink-drawn soaring birds gliding over the mountain sky
 * - Rising glowing hearth embers & golden dust drifting up the borders & castle
 * - Metallic sheen sweeping over the crowned lion watermark & sparkling gold corner filigree
 * - Smooth diagonal sunlit/candlelit parchment rays & interactive cursor taper halo
 */
export function LivingParchment() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const mode = detectMotionMode();
    if (mode === "reduced") return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mobile = window.matchMedia("(max-width: 1023px)").matches;
    const lite = mode === "lite" || mobile;
    const particleCount = lite ? 26 : 46;
    const particles = createParticles(particleCount);

    let preparedFlags: PreparedFlag[] = [];
    let cancelled = false;
    const img = canvas.parentElement?.querySelector<HTMLImageElement>(".decree-stage-img");
    const initFlags = () => {
      if (cancelled || !img?.complete || img.naturalWidth === 0) return;
      preparedFlags = buildPreparedFlags(img);
    };
    initFlags();
    img?.addEventListener("load", initFlags);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    const startTime = performance.now();
    let lastTime = startTime;
    let resumeTimer = 0;

    let targetMouseX = 0.5;
    let targetMouseY = 0.38;
    let mouseX = 0.5;
    let mouseY = 0.38;
    let hasPointerHover = false;

    const resize = () => {
      dpr = lite ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || width === 0 || height === 0) return;
      hasPointerHover = true;
      targetMouseX = e.clientX / width;
      targetMouseY = e.clientY / height;
    };

    const resumeDrawing = () => {
      if (document.hidden || rafId || resumeTimer) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(frame);
    };

    const pauseDrawing = () => {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    };

    const onScroll = () => {
      if (rafId) pauseDrawing();
      window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        resumeTimer = 0;
        resumeDrawing();
      }, 120);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        pauseDrawing();
      } else {
        resumeDrawing();
      }
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    const frame = (now: number) => {
      rafId = window.requestAnimationFrame(frame);
      if (width === 0 || height === 0 || (lite && now - lastTime < 30)) return;

      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      const t = (now - startTime) / 1000;
      const scrollRatio = Math.min(1, (window.scrollY || 0) / Math.max(height * 3, 1200));

      // Project image UV coordinates onto object-fit: cover viewport
      const coverScale = Math.max(width / IMG_W, height / IMG_H);
      const drawW = IMG_W * coverScale;
      const drawH = IMG_H * coverScale;
      const offsetX = (width - drawW) * 0.5;
      const offsetY = (height - drawH) * 0.5;
      const px = (u: number) => offsetX + u * drawW;
      const py = (v: number) => offsetY + v * drawH;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Smooth cursor candle interpolation
      mouseX += (targetMouseX - mouseX) * Math.min(dt * 3.2, 1);
      mouseY += (targetMouseY - mouseY) * Math.min(dt * 3.2, 1);

      const flicker =
        0.74 +
        0.14 * Math.sin(t * 4.7) +
        0.08 * Math.sin(t * 9.3 + 1.1) +
        0.04 * Math.sin(t * 16.1 + 0.4);

      // 1. Diagonal warm candlelit sunbeams gently swaying over the parchment
      ctx.save();
      const beamShift = Math.sin(t * 0.35 + scrollRatio * 2.2) * width * 0.05;
      for (let b = 0; b < 2; b++) {
        const bx0 = width * (0.18 + b * 0.36) + beamShift * (b === 0 ? 1 : -0.7);
        const beamGrad = ctx.createLinearGradient(bx0, 0, bx0 + width * 0.22, height);
        const alpha = (b === 0 ? 0.14 : 0.1) * (0.82 + 0.18 * Math.sin(t * 0.8 + b * 1.8));
        beamGrad.addColorStop(0, `rgba(255, 224, 152, ${alpha.toFixed(3)})`);
        beamGrad.addColorStop(0.55, `rgba(244, 198, 112, ${(alpha * 0.45).toFixed(3)})`);
        beamGrad.addColorStop(1, "rgba(244, 198, 112, 0)");
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(bx0 - width * 0.09, 0);
        ctx.lineTo(bx0 + width * 0.11, 0);
        ctx.lineTo(bx0 + width * 0.34, height);
        ctx.lineTo(bx0 + width * 0.06, height);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 2. Noticeable warm flickering candle halo (follows cursor on desktop hover, or drifts gently)
      const cx = hasPointerHover ? width * mouseX : width * (0.5 + 0.14 * Math.sin(t * 0.42));
      const cy = hasPointerHover ? height * mouseY : height * (0.34 + 0.08 * Math.cos(t * 0.31));
      const candleRadius = Math.max(width, height) * 0.38;
      const candleHalo = ctx.createRadialGradient(cx, cy, 0, cx, cy, candleRadius);
      candleHalo.addColorStop(0, `rgba(255, 228, 160, ${(0.20 * flicker).toFixed(3)})`);
      candleHalo.addColorStop(0.35, `rgba(240, 178, 86, ${(0.09 * flicker).toFixed(3)})`);
      candleHalo.addColorStop(1, "rgba(218, 145, 55, 0)");
      ctx.fillStyle = candleHalo;
      ctx.fillRect(0, 0, width, height);

      // 3. Artwork-locked desktop effects (citadel, valley mist, ink birds, lion sheen, gold filigree)
      const isDesktop = width >= 1024;
      if (isDesktop) {
        // Warm firelight & glowing haze behind castle cliff & battlements
        const keepX = px(0.105);
        const keepY = py(0.65);
        const hearth = ctx.createRadialGradient(keepX, keepY, 0, keepX, keepY, drawW * 0.19);
        hearth.addColorStop(0, `rgba(255, 165, 62, ${(0.24 * flicker).toFixed(3)})`);
        hearth.addColorStop(0.45, `rgba(232, 128, 42, ${(0.11 * flicker).toFixed(3)})`);
        hearth.addColorStop(1, "rgba(232, 128, 42, 0)");
        ctx.fillStyle = hearth;
        ctx.beginPath();
        ctx.arc(keepX, keepY, drawW * 0.19, 0, Math.PI * 2);
        ctx.fill();

        // Layered animated sepia-ivory mist drifting continuously past citadel bridge & valley pass
        for (let i = 0; i < 4; i++) {
          const cycle = (t * (0.028 + i * 0.005) + i * 0.25) % 1;
          const mistU = 0.05 + cycle * 0.25;
          const mistV = 0.72 + i * 0.036 + Math.sin(cycle * Math.PI * 2 + i) * 0.018;
          const fade = Math.sin(cycle * Math.PI);
          const rx = drawW * (0.085 + i * 0.015);
          const mx = px(mistU);
          const my = py(mistV);

          const mist = ctx.createRadialGradient(mx, my, 0, mx, my, rx);
          mist.addColorStop(0, `rgba(252, 239, 210, ${(0.34 * fade).toFixed(3)})`);
          mist.addColorStop(0.55, `rgba(235, 212, 172, ${(0.17 * fade).toFixed(3)})`);
          mist.addColorStop(1, "rgba(235, 212, 172, 0)");
          ctx.fillStyle = mist;
          ctx.beginPath();
          ctx.ellipse(mx, my, rx, rx * 0.34, -0.06, 0, Math.PI * 2);
          ctx.fill();
        }

        // Vivid glowing castle windows & keep braziers
        for (const win of CASTLE_LIGHTS) {
          const wFlicker =
            0.55 +
            0.3 * Math.sin(t * win.speed + win.phase) +
            0.15 * Math.cos(t * (win.speed * 1.7));
          const wx = px(win.u);
          const wy = py(win.v);
          const r = win.size * coverScale;
          const glow = ctx.createRadialGradient(wx, wy, 0, wx, wy, r * (win.isBrazier ? 2.6 : 2.1));
          glow.addColorStop(0, `rgba(255, 236, 170, ${(0.92 * wFlicker).toFixed(3)})`);
          glow.addColorStop(0.38, `rgba(255, 148, 42, ${(0.62 * wFlicker).toFixed(3)})`);
          glow.addColorStop(1, "rgba(255, 120, 28, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(wx, wy, r * 2.6, 0, Math.PI * 2);
          ctx.fill();
        }

        // Crisp dark-sepia soaring ink birds above castle mountains
        for (let b = 0; b < 4; b++) {
          const loop = (t * (0.026 + b * 0.004) + b * 0.24) % 1;
          const bu = 0.025 + loop * 0.26;
          const bv = 0.39 + b * 0.032 + Math.sin(loop * Math.PI * 2 + b * 1.4) * 0.016;
          const alpha = Math.sin(loop * Math.PI) * 0.62;
          const bx = px(bu);
          const by = py(bv);
          const wingSpan = (6.2 - b * 0.75) * coverScale;
          const flap = Math.sin(t * (4.4 + b * 0.55) + b * 1.9) * wingSpan * 0.42;

          ctx.strokeStyle = `rgba(54, 28, 12, ${alpha.toFixed(3)})`;
          ctx.lineWidth = Math.max(1.15, 1.35 * coverScale);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(bx - wingSpan, by - flap);
          ctx.quadraticCurveTo(bx - wingSpan * 0.42, by - wingSpan * 0.36, bx, by);
          ctx.quadraticCurveTo(bx + wingSpan * 0.42, by - wingSpan * 0.36, bx + wingSpan, by - flap);
          ctx.stroke();
        }

        // Animated golden sheen sweeping gently across the Crowned Lion watermark
        const lionX = px(0.845);
        const lionY = py(0.46 + 0.08 * Math.sin(t * 0.7));
        const lionPulse = 0.55 + 0.45 * Math.sin(t * 1.05);
        const lionSheen = ctx.createRadialGradient(
          lionX,
          lionY,
          0,
          lionX,
          lionY,
          drawW * 0.17,
        );
        lionSheen.addColorStop(0, `rgba(255, 206, 98, ${(0.18 * lionPulse).toFixed(3)})`);
        lionSheen.addColorStop(0.55, `rgba(218, 152, 52, ${(0.08 * lionPulse).toFixed(3)})`);
        lionSheen.addColorStop(1, "rgba(218, 152, 52, 0)");
        ctx.fillStyle = lionSheen;
        ctx.beginPath();
        ctx.arc(lionX, lionY, drawW * 0.17, 0, Math.PI * 2);
        ctx.fill();

        // Crisp 4-point golden filigree twinkles on corners, medallions, & lion crown
        for (const spot of GOLD_FILIGREE_GLINTS) {
          const wave = Math.pow(Math.max(0, Math.sin(t * spot.speed + spot.phase)), 3);
          if (wave > 0.04) {
            drawFourPointStar(ctx, px(spot.u), py(spot.v), spot.size * coverScale, wave * 0.9);
          }
        }

        // Wind-blown castle spire pennants: softly mask static cloth, then ripple sampled ink texture
        if (preparedFlags.length > 0) {
          const globalGust =
            0.78 + 0.22 * (Math.sin(t * 0.85) * 0.6 + Math.sin(t * 0.37 + 1.2) * 0.4);

          for (const flag of preparedFlags) {
            const baseX = px(flag.sx / IMG_W);
            const baseY = py(flag.sy / IMG_H);

            // Feathered sky patch clears static flag tail behind the moving cloth
            ctx.drawImage(
              flag.skyPatch,
              baseX - 0.5 * coverScale,
              baseY - 2 * coverScale,
              flag.skyLogicW * coverScale,
              flag.skyLogicH * coverScale,
            );

            // Draw native-resolution sliced strips of the real sepia flag with pinned wind wave
            const slices = flag.flagPatch.width;
            const sh = flag.flagPatch.height;
            const stripW = (1.35 / flag.resScale) * coverScale;
            for (let col = 0; col < slices; col++) {
              const u = col / Math.max(1, slices - 1);
              const pin = Math.pow(u, 1.3);
              const travel = Math.sin(u * flag.freq - t * flag.speed + flag.phase);
              const micro = Math.sin(u * 9.5 - t * (flag.speed * 1.65) + flag.phase) * 0.28;
              const dy = (travel + micro) * flag.amp * pin * globalGust;
              const dx =
                (col / flag.resScale) * (1 + 0.08 * globalGust * pin) -
                Math.abs(travel) * 0.55 * pin;

              ctx.drawImage(
                flag.flagPatch,
                col,
                0,
                1,
                sh,
                baseX + dx * coverScale,
                baseY + dy * coverScale,
                stripW,
                flag.h * coverScale,
              );
            }
          }
        }
      } else {
        // Mobile & portrait tablets: responsive golden corner twinkles + top/bottom edge warm shimmer
        const mobileCorners: Array<[number, number, number]> = [
          [22, 22, 0.2],
          [width - 22, 22, 1.5],
          [width * 0.5, 16, 2.7],
          [22, height - 22, 3.6],
          [width - 22, height - 22, 5.1],
        ];
        for (const [mcx, mcy, phase] of mobileCorners) {
          const wave = Math.pow(Math.max(0, Math.sin(t * 1.3 + phase)), 3);
          if (wave > 0.04) {
            drawFourPointStar(ctx, mcx, mcy, 8.5, wave * 0.85);
          }
        }
      }

      // 4. Rising glowing hearth embers & golden sparkles along perimeter margins
      for (const p of particles) {
        p.y += p.vy * dt;
        p.x += (p.vx + Math.sin(t * 1.1 + p.phase) * p.wobbleAmp) * dt;

        if (p.y < -0.03) {
          p.y = 1.03;
        }
        if (p.x < 0.01) p.x = 0.99;
        if (p.x > 0.99) p.x = 0.01;

        const screenX = p.x * width;
        const screenY = p.y * height;

        // Keep center text column subdued while lighting up outer castle, lion, & border margins
        const centerDist = Math.abs(p.x - 0.5);
        const edgeMask = width >= 1024 ? Math.max(0.18, Math.min(1, (centerDist - 0.16) / 0.16)) : 0.85;
        const pulse = 0.45 + 0.55 * Math.sin(t * p.speed + p.phase);
        const alpha = (mode === "lite" ? 0.62 : 0.88) * pulse * edgeMask;

        if (alpha <= 0.04) continue;

        const r = p.size * (width >= 1024 ? 1.25 : 1.05);
        const haloRadius = r * (p.kind === "ember" ? 3.8 : 3.2);
        const grad = ctx.createRadialGradient(screenX, screenY, 0, screenX, screenY, haloRadius);

        if (p.kind === "ember") {
          grad.addColorStop(0, `rgba(255, 245, 200, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.28, `rgba(255, 164, 48, ${(alpha * 0.82).toFixed(3)})`);
          grad.addColorStop(0.65, `rgba(214, 92, 22, ${(alpha * 0.34).toFixed(3)})`);
          grad.addColorStop(1, "rgba(214, 92, 22, 0)");
        } else {
          grad.addColorStop(0, `rgba(255, 248, 214, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.35, `rgba(222, 168, 58, ${(alpha * 0.65).toFixed(3)})`);
          grad.addColorStop(1, "rgba(184, 128, 36, 0)");
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(screenX, screenY, haloRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    onVisibilityChange();

    return () => {
      cancelled = true;
      pauseDrawing();
      window.clearTimeout(resumeTimer);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      img?.removeEventListener("load", initFlags);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-decree="live-canvas"
      className="decree-live-canvas"
      aria-hidden="true"
    />
  );
}
