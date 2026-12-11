"use client";

import { useEffect, useRef } from "react";
import { EVENTS } from "@/content/events";
import { LANDMARKS, PATHWAY, PATHWAY_STOPS, REALM_MAP } from "@/content/realm-map";
import { detectMotionMode } from "@/components/scroll/SmoothScroll";
import { realmCamera, realmStore } from "./realm-store";

/**
 * Live effects over the realm map, drawn by one small WebGL pass in screen space. It follows the
 * camera at any zoom, so it costs the same at every zoom level and the map image keeps its full quality:
 *
 *  - Sun glints sparkling and drifting on the sea, and surf lines rolling in against every coast.
 *  - Soft cloud shadows drifting across land and sea.
 *  - A faint wind ripple over the forest canopy.
 *  - Lit windows twinkling at each of the ten locations.
 *  - The lighthouse beam sweeping over the water, and chimney smoke rising from the village.
 *
 * On a 2D layer above it, the "Living kingdom": ships crossing the bays with a wake, a flock of birds
 * passing over now and then with their shadows on the ground, a pennant in the fest colours above
 * each location, and a lantern procession walking the part of the golden path drawn so far.
 *
 * Where the sea, coast and forests are comes from the map image itself: it's read once, at low
 * resolution, into a small mask texture (sea, forest, and a blurred sea channel used as a rough
 * distance from the coast; the sea is the bluish area connected to the map's edges). Off for reduced
 * motion, lighter on low-power devices, and paused whenever the map isn't on screen.
 */

// Power-of-two mask dimensions enable native WebGL1 mipmapping (LINEAR_MIPMAP_LINEAR) & anisotropy
const MASK_W = 1024, MASK_H = 512;

const VERT = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D u_mask;
uniform vec2 u_view;   // stage size, CSS px
uniform float u_scale; // device px per CSS px for this canvas
uniform vec4 u_cam;    // map offset (x, y) and on-screen size (w, h), CSS px
uniform float u_t;
uniform vec2 u_lm[10]; // the ten locations, map uv
uniform vec2 u_light;  // lighthouse
uniform vec2 u_smoke;  // village
uniform vec2 u_ships[4]; // active merchant ships, map uv
uniform float u_hover; // hovered event index or -1
uniform float u_active; // active event index or -1

float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { s += a * n(p); p = p * 2.02 + vec2(3.1, 7.7); a *= 0.5; }
  return s;
}

void main() {
  vec2 css = vec2(gl_FragCoord.x, u_view.y * u_scale - gl_FragCoord.y) / u_scale;
  vec2 uv = (css - u_cam.xy) / u_cam.zw;
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) { gl_FragColor = vec4(0.0); return; }
  float zoom = u_cam.z / u_view.x;      // 1 = whole map fills the width
  vec2 px = u_cam.zw;                   // map size in CSS px, to measure things on screen
  vec3 m = texture2D(u_mask, uv).rgb;
  float water = m.r, forest = m.g, depth = m.b;
  float t = u_t;

  vec3 P = vec3(0.0); // premultiplied light
  float A = 0.0;      // light coverage

  // --- sea: rhythmic rolling ocean waves, cross-swells, & drifting moonlight glints
  float band = smoothstep(0.40, 0.86, fbm(uv * vec2(3.8, 2.8) + vec2(t * 0.018, -t * 0.012)));
  float waveA = smoothstep(0.68, 1.0, sin(dot(uv, vec2(44.0, 72.0)) * 6.28 + fbm(uv * 6.5) * 4.8 - t * 0.72));
  float waveB = smoothstep(0.74, 1.0, sin(dot(uv, vec2(-26.0, 54.0)) * 6.28 + fbm(uv * 5.0) * 3.6 - t * 0.50));
  float swell = (waveA * 0.65 + waveB * 0.45) * water * (0.28 + 0.72 * depth) * (0.65 + 0.55 * band);
  P += vec3(0.56, 0.72, 0.86) * swell * 0.22; A += swell * 0.22;

  vec2 gq = uv * vec2(780.0, 480.0) + vec2(t * 0.48, -t * 0.30);
  float glint = pow(n(gq), 34.0) * 2.5;
  glint *= water * (0.22 + band) * (0.5 + 0.5 * sin(t * 2.1 + h(floor(gq)) * 6.28));
  P += vec3(0.95, 0.88, 0.76) * glint * 0.62; A += glint * 0.62;

  // --- coastline contour surf waves breaking softly around capes, islands, and bays
  float near = water * (1.0 - smoothstep(0.52, 0.92, depth)) * smoothstep(0.18, 0.48, depth);
  float contourPulse = smoothstep(0.68, 1.0, sin(depth * 84.0 - t * 1.45 + fbm(uv * 24.0) * 2.8));
  float contourSecondary = smoothstep(0.78, 1.0, sin(depth * 42.0 - t * 0.92 + fbm(uv * 16.0) * 2.2));
  float foam = near * (contourPulse * 0.85 + contourSecondary * 0.45) * (0.52 + 0.48 * n(uv * 240.0 + t * 0.32));
  P += vec3(0.74, 0.86, 0.94) * foam * 0.34; A += foam * 0.34;

  // --- localized ship waves radiating smoothly in open water around the 4 ships
  for (int s = 0; s < 4; s++) {
    vec2 sd = (uv - u_ships[s]) * px;
    float sdist = length(sd);
    float sring = smoothstep(0.80, 1.0, sin(sdist * (0.55 / max(0.5, zoom)) - t * 3.2));
    float sfall = exp(-sdist / (26.0 * zoom)) * water;
    P += vec3(0.82, 0.90, 0.96) * sring * sfall * 0.34;
    A += sring * sfall * 0.34;
  }

  // --- forest canopy: faint breeze shimmer passing over pine clusters
  float rip = n(uv * vec2(520.0, 330.0) + vec2(t * 0.72, t * 0.28)) * n(uv * vec2(90.0, 60.0) + vec2(t * 0.22, 0.0));
  float leaf = forest * smoothstep(0.35, 0.72, rip) * 0.075;
  P += vec3(0.82, 0.88, 0.68) * leaf; A += leaf;

  // --- terrain atmospheric edge sheen across raised mountain ridges under moving fog
  float ridgeWave = smoothstep(0.56, 0.88, fbm(uv * vec2(4.2, 2.8) + vec2(t * 0.011, -t * 0.007)));
  float mGlow = (1.0 - water) * ridgeWave * 0.045;
  P += vec3(0.86, 0.74, 0.54) * mGlow; A += mGlow;

  // --- lit castle windows, entrance torchlight, and hover/active illumination
  for (int i = 0; i < 10; i++) {
    float isFocus = 0.0;
    if (abs(float(i) - u_hover) < 0.25 || abs(float(i) - u_active) < 0.25) isFocus = 1.0;
    for (int k = 0; k < 4; k++) {
      vec2 off = (vec2(h(vec2(float(i), float(k))), h(vec2(float(k) + 7.0, float(i) + 3.0))) - 0.5) * vec2(0.011, 0.013);
      vec2 d = (uv - u_lm[i] - off) * px;
      float r = (1.1 + 1.4 * zoom) * (1.0 + 0.35 * isFocus);
      float flick = 0.55 + 0.45 * sin(t * (2.1 + float(k)) + float(i * 7 + k) * 1.7) * n(vec2(t * 3.0, float(i * 4 + k)));
      float g = flick * (r * r) / (dot(d, d) + r * r) * (0.9 + 0.85 * isFocus);
      P += vec3(1.0, 0.78, 0.42) * g * 0.62; A += g * 0.62;
    }
    // Restrained golden under-glow around keep entrance, intensified on hover/active
    vec2 ed = (uv - u_lm[i]) * px;
    float eDist = length(ed);
    float ePool = exp(-eDist / ((14.0 + 8.0 * isFocus) * zoom)) * (0.14 + 0.28 * isFocus);
    P += vec3(0.95, 0.74, 0.40) * ePool; A += ePool;
  }

  // --- lighthouse: a sweeping golden beam over the eastern bay
  vec2 lv = (uv - u_light) * px;
  float ld = length(lv);
  float ang = atan(lv.y, lv.x) - t * 0.82;
  float beam = pow(max(0.0, cos(ang)), 55.0) * (1.0 - smoothstep(10.0 * zoom, 360.0 * zoom, ld)) * smoothstep(2.0, 2.0 + 10.0 * zoom, ld);
  float lamp = exp(-ld / (3.0 + 2.2 * zoom)) * (0.72 + 0.28 * sin(t * 5.0));
  P += vec3(1.0, 0.90, 0.68) * (beam * 0.36 + lamp * 0.92); A += beam * 0.36 + lamp * 0.92;

  // --- village chimney smoke: wisps rising and drifting with mountain winds
  vec2 sv = (uv - u_smoke) * px / (24.0 * zoom);
  float rise = clamp(-sv.y, 0.0, 4.0);
  float plume = (1.0 - smoothstep(0.0, 0.9 + rise * 0.35, abs(sv.x - rise * rise * 0.12 - sin(rise * 2.0 - t) * 0.12)))
              * smoothstep(0.0, 0.4, rise) * (1.0 - smoothstep(2.6, 4.0, rise));
  float smoke = plume * smoothstep(0.35, 0.8, fbm(sv * 1.6 + vec2(-t * 0.1, t * 0.8))) * 0.48;

  // --- dual drifting cloud/fog shadows & soft veil over mountains, forests, and oceans (45-75s cycles)
  float f1 = smoothstep(0.48, 0.80, fbm(uv * vec2(2.8, 1.8) + vec2(t * 0.014, t * 0.005)));
  float f2 = smoothstep(0.50, 0.84, fbm(uv * vec2(4.4, 3.0) + vec2(-t * 0.011, t * 0.008)));
  float fogGlow = (f1 * 0.065 + f2 * 0.045) * (0.6 + 0.4 * water);
  float shade = f1 * 0.22;

  A = clamp(A + fogGlow, 0.0, 1.0);
  P = min(P + vec3(0.58, 0.66, 0.74) * fogGlow, vec3(A));
  vec3 col = P + vec3(0.72, 0.7, 0.68) * smoke * (1.0 - A);
  float a = A + smoke * (1.0 - A);
  a = a + shade * (1.0 - a);
  gl_FragColor = vec4(col, a);
}
`;

/** Read the map once into a small mask: R = water, G = forest, B = blurred water (rough distance from the coast). */
async function buildMask(img: HTMLImageElement): Promise<Uint8Array | null> {
  // built in slices, with a pause between them, so a scroll that is under way never freezes
  const pause = () => new Promise<void>((resolve) => window.setTimeout(resolve));
  // decode and shrink the map away from the main thread (a file from the browser's cache can be, an
  // <img> element cannot); the picture itself will do if that isn't possible
  const file = await fetch(img.currentSrc || img.src).then((r) => r.blob()).catch(() => null);
  const small = await createImageBitmap(file ?? img, { resizeWidth: MASK_W, resizeHeight: MASK_H }).catch(() => null);
  const c = document.createElement("canvas");
  c.width = MASK_W;
  c.height = MASK_H;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(small ?? img, 0, 0, MASK_W, MASK_H);
  small?.close();
  let src: ImageData;
  try {
    src = ctx.getImageData(0, 0, MASK_W, MASK_H);
  } catch {
    return null; // a cross-origin image can't be read; skip the effects
  }
  await pause();
  const N = MASK_W * MASK_H, d = src.data;
  const candidate = new Uint8Array(N), water = new Float32Array(N), out = new Uint8Array(N * 4);
  const keepPts = Object.values(LANDMARKS).map((l) => [l.gx * MASK_W, l.gy * MASK_H] as const);
  const minX = MASK_W * 0.036, maxX = MASK_W * 0.964;
  const minY = MASK_H * 0.048, maxY = MASK_H * 0.952;

  for (let i = 0; i < N; i++) {
    const x = i % MASK_W;
    const y = (i / MASK_W) | 0;
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
    const lum = 0.3 * r + 0.59 * g + 0.11 * b;
    const insideFrame = x >= minX && x <= maxX && y >= minY && y <= maxY;
    // Obsidian War Table oceans are dark abyssal tones (lum < 35) outside the sculpted frame & keeps
    const nearKeep = keepPts.some(([kx, ky]) => Math.hypot(x - kx, y - ky) < 20);
    candidate[i] = insideFrame && !nearKeep && lum < 35 && r < 46 ? 1 : 0;
    const f = !candidate[i] && g >= r && g >= b && lum < 85 ? 1 : 0; // dark forest pine clusters
    out[i * 4 + 1] = f * 255;
    out[i * 4 + 3] = 255;
  }

  await pause();

  // Flood-fill directly from open-ocean anchor points across the War Table
  const queue = new Int32Array(N);
  let qh = 0, qt = 0;
  const seed = (u: number, v: number) => {
    const idx = Math.round(v * MASK_H) * MASK_W + Math.round(u * MASK_W);
    if (idx >= 0 && idx < N && candidate[idx] && !water[idx]) {
      water[idx] = 1;
      queue[qt++] = idx;
    }
  };
  const oceanAnchors: [number, number][] = [
    [0.12, 0.28], [0.50, 0.14], [0.90, 0.50], [0.52, 0.88],
    [0.26, 0.86], [0.76, 0.88], [0.10, 0.68], [0.68, 0.12],
  ];
  oceanAnchors.forEach(([u, v]) => seed(u, v));
  while (qh < qt) {
    const i = queue[qh++], x = i % MASK_W;
    if (x > 0 && candidate[i - 1] && !water[i - 1]) { water[i - 1] = 1; queue[qt++] = i - 1; }
    if (x < MASK_W - 1 && candidate[i + 1] && !water[i + 1]) { water[i + 1] = 1; queue[qt++] = i + 1; }
    if (i >= MASK_W && candidate[i - MASK_W] && !water[i - MASK_W]) { water[i - MASK_W] = 1; queue[qt++] = i - MASK_W; }
    if (i < N - MASK_W && candidate[i + MASK_W] && !water[i + MASK_W]) { water[i + MASK_W] = 1; queue[qt++] = i + MASK_W; }
  }
  for (let i = 0; i < N; i++) out[i * 4] = water[i] * 255;
  // separable box blur, three passes ≈ gaussian, radius 10 mask px at 1024x512
  const blur = (a: Float32Array) => {
    const tmp = new Float32Array(N), R = 10, k = 1 / (2 * R + 1);
    for (let y = 0; y < MASK_H; y++) {
      let s = 0;
      for (let x = -R; x <= R; x++) s += a[y * MASK_W + Math.min(MASK_W - 1, Math.max(0, x))];
      for (let x = 0; x < MASK_W; x++) {
        tmp[y * MASK_W + x] = s * k;
        s += a[y * MASK_W + Math.min(MASK_W - 1, x + R + 1)] - a[y * MASK_W + Math.max(0, x - R)];
      }
    }
    for (let x = 0; x < MASK_W; x++) {
      let s = 0;
      for (let y = -R; y <= R; y++) s += tmp[Math.min(MASK_H - 1, Math.max(0, y)) * MASK_W + x];
      for (let y = 0; y < MASK_H; y++) {
        a[y * MASK_W + x] = s * k;
        s += tmp[Math.min(MASK_H - 1, y + R + 1) * MASK_W + x] - tmp[Math.max(0, y - R) * MASK_W + x];
      }
    }
  };
  const deep = water.slice();
  for (let pass = 0; pass < 3; pass++) {
    await pause();
    blur(deep);
  }
  for (let i = 0; i < N; i++) out[i * 4 + 2] = Math.round(deep[i] * 255);
  return out;
}

// ---------------------------------------------------------------- "Living kingdom" sprites
const RATIO = REALM_MAP.width / REALM_MAP.height;
/** Sea lanes for the ships, in map uv (open water around the island). */
const ROUTES: [number, number][][] = [
  [[0.26, 0.115], [0.42, 0.138], [0.58, 0.128], [0.73, 0.135]],
  [[0.935, 0.34], [0.925, 0.50], [0.915, 0.68], [0.895, 0.84]],
  [[0.36, 0.855], [0.49, 0.905], [0.64, 0.875], [0.78, 0.885]],
  [[0.085, 0.25], [0.115, 0.40], [0.095, 0.56]],
];
/** Shared current map uv of each merchant ship for WebGL coastal ripples. */
const shipPositions = new Float32Array(8);
/** Pennant colours: the fest's banner palette. */
const PENNANTS = ["#8e2b3a", "#c4772d", "#c9a23a", "#3f7d4f", "#2f6f8f", "#3b4a9a", "#6c3f8f", "#8e2b3a", "#c4772d", "#3f7d4f"];

/** Smooth Catmull-Rom curve point and tangent along open ocean waypoints. */
function alongSmooth(pts: [number, number][], p: number) {
  const n = pts.length;
  const scaled = Math.max(0, Math.min(n - 1 - 0.0001, p * (n - 1)));
  const i = Math.floor(scaled);
  const t = scaled - i;
  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[Math.min(n - 1, i + 1)];
  const p3 = pts[Math.min(n - 1, i + 2)];
  const t2 = t * t;
  const t3 = t2 * t;
  const cat = (a: number, b: number, c: number, d: number) =>
    0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
  const catDt = (a: number, b: number, c: number, d: number) =>
    0.5 * ((-a + c) + 2 * (2 * a - 5 * b + 4 * c - d) * t + 3 * (-a + 3 * b - 3 * c + d) * t2);
  const u = cat(p0[0], p1[0], p2[0], p3[0]);
  const v = cat(p0[1], p1[1], p2[1], p3[1]);
  const du = catDt(p0[0], p1[0], p2[0], p3[0]) * RATIO;
  const dv = catDt(p0[1], p1[1], p2[1], p3[1]);
  return { u, v, ang: Math.atan2(dv, du) };
}
/** The golden path, measured once so the lanterns walk at an even pace. */
const PATH_LEN: number[] = [0];
for (let i = 1; i < PATHWAY.length; i++) PATH_LEN.push(PATH_LEN[i - 1] + Math.hypot((PATHWAY[i][0] - PATHWAY[i - 1][0]) * RATIO, PATHWAY[i][1] - PATHWAY[i - 1][1]));
function pathAt(f: number): [number, number] {
  const d = f * PATH_LEN[PATH_LEN.length - 1];
  let i = 1;
  while (i < PATH_LEN.length - 1 && PATH_LEN[i] < d) i++;
  const k = (d - PATH_LEN[i - 1]) / (PATH_LEN[i] - PATH_LEN[i - 1] || 1);
  return [PATHWAY[i - 1][0] + (PATHWAY[i][0] - PATHWAY[i - 1][0]) * k, PATHWAY[i - 1][1] + (PATHWAY[i][1] - PATHWAY[i - 1][1]) * k];
}

/** Detailed wooden merchant sailing ships, castle wind pennants, chimney smoke, & golden road pulses. */
function makeSprites(canvas: HTMLCanvasElement, lite: boolean) {
  const ctx = canvas.getContext("2d");
  // 55–88 second round-trip ocean routes across the 4 sea lanes
  const ships = ROUTES.map((r, i) => ({
    r,
    p: (i * 0.27) % 1,
    dir: i % 2 ? -1 : 1,
    speed: 0.011 + i * 0.0021,
  }));
  let W = 0, H = 0, dpr = 1;

  const resize = (w: number, h: number) => {
    dpr = lite ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    W = w;
    H = h;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  };

  const draw = (t: number, dt: number) => {
    if (!ctx) return;
    const { tx, ty, ws, hs } = realmCamera;
    const { hover, active } = realmStore.get();
    const at = (u: number, v: number): [number, number] => [tx + u * ws, ty + v * hs];
    const sz = Math.max(0.85, Math.min(3, ws / Math.max(1, W)));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // 1. Medieval wooden merchant vessels gliding along smooth curved ocean routes
    ships.forEach((s, si) => {
      s.p += s.dir * s.speed * dt;
      if (s.p > 1) {
        s.p = 1;
        s.dir = -1;
      } else if (s.p < 0) {
        s.p = 0;
        s.dir = 1;
      }
      const a = alongSmooth(s.r, s.p);
      shipPositions[si * 2] = a.u;
      shipPositions[si * 2 + 1] = a.v;

      const [x, y] = at(a.u, a.v);
      if (x < -48 || y < -48 || x > W + 48 || y > H + 48) return;

      const ang = a.ang + (s.dir < 0 ? Math.PI : 0);
      const rock = Math.sin(t * 1.45 + si * 1.9) * 0.065;
      const sailSwirl = Math.sin(t * 2.1 + si) * 0.7 * sz;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);

      // Fading V-shaped water wake + hull ripple
      ctx.strokeStyle = "rgb(205 224 236)";
      ctx.lineWidth = 0.85 * sz;
      for (let k = 1; k <= 4; k++) {
        ctx.globalAlpha = 0.24 / k;
        ctx.beginPath();
        ctx.moveTo(-5.5 * sz, 0);
        ctx.lineTo((-6 - k * 6.5) * sz, (2.2 + k * 2.3) * sz);
        ctx.moveTo(-5.5 * sz, 0);
        ctx.lineTo((-6 - k * 6.5) * sz, -(2.2 + k * 2.3) * sz);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Miniature wooden caravel hull & bowsprit
      ctx.fillStyle = "#3f2614";
      ctx.strokeStyle = "#7a5330";
      ctx.lineWidth = 0.65 * sz;
      ctx.beginPath();
      ctx.moveTo(7 * sz, 0);
      ctx.quadraticCurveTo(2 * sz, 2.5 * sz, -5.5 * sz, 1.8 * sz);
      ctx.lineTo(-6.2 * sz, -1.8 * sz);
      ctx.quadraticCurveTo(2 * sz, -2.5 * sz, 7 * sz, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Upright rigged masts & gently billowing linen sails
      ctx.rotate(-ang + rock);
      ctx.strokeStyle = "#2b190d";
      ctx.lineWidth = 0.7 * sz;
      ctx.beginPath();
      ctx.moveTo(0, -1 * sz);
      ctx.lineTo(0, -10.5 * sz);
      ctx.stroke();

      ctx.fillStyle = "#efe0c4";
      ctx.beginPath();
      ctx.moveTo(0.2 * sz, -2.2 * sz);
      ctx.lineTo(0.2 * sz, -10 * sz);
      ctx.quadraticCurveTo(5.8 * sz + sailSwirl, -6.2 * sz, 4.8 * sz, -2.2 * sz);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#dfd0b2";
      ctx.beginPath();
      ctx.moveTo(-0.5 * sz, -2.4 * sz);
      ctx.lineTo(-0.5 * sz, -7.8 * sz);
      ctx.quadraticCurveTo(-4.2 * sz + sailSwirl * 0.5, -5.2 * sz, -3.5 * sz, -2.4 * sz);
      ctx.closePath();
      ctx.fill();

      // Tiny warm bow lantern
      ctx.fillStyle = "rgba(255, 206, 118, 0.88)";
      ctx.beginPath();
      ctx.arc(4.8 * sz, -1.2 * sz, 0.9 * sz, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    });

    // 2. Wind-driven castle silk pennants pinned to stationary poles + gentle chimney wisps
    EVENTS.forEach((e, i) => {
      const l = LANDMARKS[e.landmark];
      const [x, y] = at(l.x, l.y - 0.005);
      const isFocused = i === hover || i === active;
      const s = sz * (isFocused ? 1.25 : 1.08);
      if (x < -30 || y < -40 || x > W + 30 || y > H + 30) return;

      // Subtle rising chimney smoke plume on keeps
      if (i % 2 === 0 || isFocused) {
        for (let w = 0; w < 3; w++) {
          const p = (t * 0.35 + w * 0.33 + i * 0.2) % 1;
          const sy = y - (6 + p * 16) * s;
          const sx = x - (3 + p * 7 + Math.sin(t * 2 + w) * 2) * s;
          ctx.fillStyle = `rgba(195, 198, 204, ${(Math.sin(p * Math.PI) * 0.16).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, (1.2 + p * 2.2) * s, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Stationary antique-bronze flagpole anchored cleanly to the keep
      ctx.strokeStyle = "#8a6a3a";
      ctx.lineWidth = 0.95 * s;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y - 13 * s);
      ctx.stroke();

      // Multi-segment fluttering banner fabric anchored at x (stationarity at pole)
      ctx.fillStyle = PENNANTS[i % PENNANTS.length];
      ctx.beginPath();
      ctx.moveTo(x, y - 13 * s);
      const flagLen = 11.2 * s;
      const gust = 0.78 + 0.22 * Math.sin(t * 1.15 + i);
      for (let j = 0; j <= 8; j++) {
        const f = j / 8;
        const pin = Math.pow(f, 1.2);
        const dy = (Math.sin(t * 6.4 - f * 4.5 + i * 1.3) * 1.55 * pin * gust + f * 1.3) * s;
        ctx.lineTo(x + f * flagLen, y - 13 * s + dy);
      }
      for (let j = 8; j >= 0; j--) {
        const f = j / 8;
        const pin = Math.pow(f, 1.2);
        const dy = (Math.sin(t * 6.4 - f * 4.5 + i * 1.3) * 1.55 * pin * gust + f * 1.3) * s;
        ctx.lineTo(x + f * flagLen, y - 13 * s + 4.4 * s * (1 - f * 0.55) + dy);
      }
      ctx.closePath();
      ctx.fill();

      // Subtle antique-gold top trim edge along silk flag
      ctx.strokeStyle = "rgba(230, 207, 156, 0.45)";
      ctx.lineWidth = 0.55 * s;
      ctx.beginPath();
      ctx.moveTo(x, y - 13 * s);
      for (let j = 1; j <= 8; j++) {
        const f = j / 8;
        const pin = Math.pow(f, 1.2);
        const dy = (Math.sin(t * 6.4 - f * 4.5 + i * 1.3) * 1.55 * pin * gust + f * 1.3) * s;
        ctx.lineTo(x + f * flagLen, y - 13 * s + dy);
      }
      ctx.stroke();
    });

    // 3. Travelling golden light pulses gliding along illuminated & active paths
    const routeTarget = hover >= 0 ? PATHWAY_STOPS[hover] : Math.max(realmCamera.path, active >= 0 ? PATHWAY_STOPS[active] : 0);
    if (routeTarget > 0.01) {
      const pulseCount = hover >= 0 ? 12 : 16;
      for (let k = 0; k < pulseCount; k++) {
        const f = ((k / pulseCount + t * 0.018) % 1) * routeTarget;
        const [u, v] = pathAt(f);
        const [x, y] = at(u, v);
        if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue;
        const fl = 0.72 + 0.28 * Math.sin(t * 6.5 + k * 2.1);
        const r = (hover >= 0 ? 3.5 : 3.0) * sz;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.6);
        g.addColorStop(0, `rgb(255 218 145 / ${(0.82 * fl).toFixed(3)})`);
        g.addColorStop(1, "rgb(255 170 80 / 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r * 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgb(255 244 214 / ${fl.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, 1.0 * sz, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  return { resize, draw };
}

/** Compile the WebGL effects pass; returns null if WebGL or the shader isn't available. */
function makeGL(canvas: HTMLCanvasElement, stage: HTMLElement, lite: boolean) {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false, powerPreference: "low-power" });
  if (!gl || gl.isContextLost()) return null;
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (gl.getShaderParameter(s, gl.COMPILE_STATUS)) return s;
    gl.deleteShader(s);
    return null;
  };
  const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (name: string) => gl.getUniformLocation(prog, name);
  const uView = U("u_view"), uScale = U("u_scale"), uCam = U("u_cam"), uT = U("u_t");
  const uShips = U("u_ships"), uHover = U("u_hover"), uActive = U("u_active");
  gl.uniform2fv(U("u_lm"), new Float32Array(EVENTS.flatMap((e) => [LANDMARKS[e.landmark].gx, LANDMARKS[e.landmark].gy])));
  gl.uniform2f(U("u_light"), LANDMARKS.lighthouse.x, LANDMARKS.lighthouse.y);
  gl.uniform2f(U("u_smoke"), LANDMARKS.village.x - 0.004, LANDMARKS.village.y - 0.012);
  gl.uniform1i(U("u_mask"), 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let ready = false, building = false, disposed = false, scale = 1, lastMaskTry = 0;
  let tex: WebGLTexture | null = null;
  const maxTextureSize = (gl.getParameter(gl.MAX_TEXTURE_SIZE) as number) || 4096;
  const anisoExt =
    gl.getExtension("EXT_texture_filter_anisotropic") ||
    gl.getExtension("MOZ_EXT_texture_filter_anisotropic") ||
    gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
  const tryMask = async () => {
    if (building || gl.isContextLost()) return;
    const img = stage.querySelector<HTMLImageElement>(".realm-world-img");
    if (!img || !img.complete || !img.naturalWidth) return;
    building = true;
    const data = await buildMask(img);
    building = false;
    if (!data || disposed || gl.isContextLost()) return;
    tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, MASK_W, MASK_H, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (anisoExt) {
      const maxAniso = (gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) as number) || 1;
      if (maxAniso > 1) gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, maxAniso));
    }
    ready = true;
    canvas.classList.add("is-live");
  };

  return {
    resize(w: number, h: number) {
      if (gl.isContextLost()) return;
      scale = lite ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.min(maxTextureSize, Math.round(w * scale));
      canvas.height = Math.min(maxTextureSize, Math.round(h * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(now: number, w: number, h: number) {
      if (gl.isContextLost()) return;
      if (!ready) {
        if (now - lastMaskTry > 500) {
          lastMaskTry = now;
          void tryMask(); // the map image loads lazily; build the mask once it's there
        }
        if (!ready) return;
      }
      const { hover, active } = realmStore.get();
      gl.uniform2f(uView, w, h);
      gl.uniform1f(uScale, scale);
      gl.uniform4f(uCam, realmCamera.tx, realmCamera.ty, realmCamera.ws, realmCamera.hs);
      gl.uniform1f(uT, now / 1000);
      gl.uniform2fv(uShips, shipPositions);
      gl.uniform1f(uHover, hover);
      gl.uniform1f(uActive, active);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    dispose() {
      disposed = true;
      canvas.classList.remove("is-live");
      // Delete GL objects instead of calling loseContext(), which permanently poisons the canvas across React Strict Mode remounts.
      if (!gl.isContextLost()) {
        if (tex) gl.deleteTexture(tex);
        if (buf) gl.deleteBuffer(buf);
        gl.deleteProgram(prog);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      }
    },
  };
}

export default function MapLife() {
  const glRef = useRef<HTMLCanvasElement>(null);
  const spriteRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const glCanvas = glRef.current, spriteCanvas = spriteRef.current;
    const stage = glCanvas?.parentElement;
    const mode = detectMotionMode();
    // Off only when the visitor asked for reduced motion; lower-power devices get a lighter version.
    if (!glCanvas || !spriteCanvas || !stage || mode === "reduced") return;
    const lite = mode === "lite" || !window.matchMedia("(min-width: 1024px)").matches;
    let fx: ReturnType<typeof makeGL> = null;
    let sprites: ReturnType<typeof makeSprites> | null = null;
    let raf = 0, visible = false, last = 0, width = 0, height = 0;
    const frameInterval = lite ? 40 : 30;
    const resize = () => {
      width = stage.clientWidth;
      height = stage.clientHeight;
      fx?.resize(width, height);
      sprites?.resize(width, height);
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!sprites) {
        fx = makeGL(glCanvas, stage, lite);
        sprites = makeSprites(spriteCanvas, lite);
        spriteCanvas.classList.add("is-live");
        resize();
      }
      if (now - last < frameInterval) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      fx?.draw(now, width, height);
      sprites.draw(now / 1000, dt);
    };

    const sync = () => {
      const realm = realmStore.get().stage;
      const active = visible && !document.hidden && realm !== "hero" && realm !== "fade";
      if (active && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else if (!active && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(stage);
    const unsubscribe = realmStore.subscribe(sync);
    document.addEventListener("visibilitychange", sync);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      unsubscribe();
      document.removeEventListener("visibilitychange", sync);
      spriteCanvas.classList.remove("is-live");
      fx?.dispose();
    };
  }, []);

  return (
    <>
      <canvas ref={glRef} className="realm-life" aria-hidden="true" />
      <canvas ref={spriteRef} className="realm-life realm-life-sprites" aria-hidden="true" />
    </>
  );
}
