"use client";

import { useEffect, useRef } from "react";
import { detectMotionMode } from "@/components/scroll/SmoothScroll";

/**
 * Living atmospheric WebGL + Canvas 2D layer locked in exact normalized [0..1]
 * coordinate space over the 16:9 Kristu Jayanti University artwork:
 *
 *  - Heavy burgundy velvet banners (left & right): pinned stationary top rods,
 *    independent asynchronous wind-wave displacement + fold shading.
 *  - Hanging golden arch foliage: leaf-gated gentle breeze + warm sun-dapple.
 *  - Sky & golden sunset: slow (90-170s) moving mountain clouds behind peaks,
 *    diagonal volumetric sunset rays from the right horizon, and gentle light tides.
 *  - Living architecture: luminance-gated warm interior window glow, entrance
 *    portico radiance, and soft sunset reflection across the central glass atrium.
 *  - Ground & mountain mist: subtle turbulent fog hugging distant saddles & lawn.
 *  - Sparse falling golden leaves (1-2 at a time) + sunlit courtyard dust motes.
 *
 * Respects prefers-reduced-motion, uses min(DPR, 2) capped to MAX_TEXTURE_SIZE,
 * and pauses whenever off-screen or when the browser tab is hidden.
 */

const VERT = `
attribute vec2 p;
varying vec2 v_uv;
void main() {
  v_uv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform sampler2D u_tex;
uniform float u_t;
uniform int u_hasTex;
varying vec2 v_uv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    s += a * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return s;
}

float boxMask(vec2 uv, vec4 r, float e) {
  return smoothstep(r.x - e, r.x + e, uv.x) * (1.0 - smoothstep(r.z - e, r.z + e, uv.x))
       * smoothstep(r.y - e, r.y + e, uv.y) * (1.0 - smoothstep(r.w - e, r.w + e, uv.y));
}

void main() {
  vec2 uv = v_uv;
  float t = u_t;
  vec3 col = vec3(0.0);
  float outA = 0.0;

  if (u_hasTex == 1) {
    vec3 orig = texture2D(u_tex, uv).rgb;

    // 1. Burgundy Royal Banners (left & right; upper crossbars remain fixed)
    float lSpan = clamp((uv.x - 0.038) / 0.075, 0.0, 1.0);
    float lRod = mix(0.113, 0.145, lSpan);
    float lTapering = smoothstep(0.42, 0.486, uv.y) * abs(uv.x - 0.075) * 1.1;
    float lMask = boxMask(uv, vec4(0.038, lRod + 0.008, 0.113, 0.505), 0.009) * (1.0 - smoothstep(0.025, 0.038, lTapering));
    float lWeight = smoothstep(lRod + 0.020, lRod + 0.155, uv.y);
    float lWave = sin(t * 1.08 - uv.y * 12.0 + uv.x * 7.5) * 0.0038
                + (noise(vec2(uv.x * 9.0 - t * 0.42, uv.y * 8.5 - t * 0.85)) - 0.5) * 0.0044;

    float rSpan = clamp((uv.x - 0.887) / 0.075, 0.0, 1.0);
    float rRod = mix(0.145, 0.113, rSpan);
    float rTapering = smoothstep(0.42, 0.488, uv.y) * abs(uv.x - 0.925) * 1.1;
    float rMask = boxMask(uv, vec4(0.887, rRod + 0.008, 0.962, 0.505), 0.009) * (1.0 - smoothstep(0.025, 0.038, rTapering));
    float rWeight = smoothstep(rRod + 0.020, rRod + 0.155, uv.y);
    float rWave = sin(t * 1.34 - uv.y * 14.5 + 2.45 + uv.x * 6.5) * 0.0036
                + (noise(vec2(uv.x * 10.5 + t * 0.48, uv.y * 9.5 - t * 0.95 + 3.1)) - 0.5) * 0.0042;

    float bWeight = max(lMask * lWeight, rMask * rWeight);
    if (bWeight > 0.01) {
      vec2 disp = vec2(lMask * lWeight * lWave + rMask * rWeight * rWave,
                       abs(lMask * lWeight * lWave) * 0.25 + abs(rMask * rWeight * rWave) * 0.25);
      vec3 velvet = texture2D(u_tex, clamp(uv - disp, 0.002, 0.998)).rgb;
      float crease = (lMask * sin(t * 1.08 - uv.y * 12.0 + uv.x * 7.5) * 0.075)
                   + (rMask * sin(t * 1.34 - uv.y * 14.5 + 2.45) * 0.070);
      velvet *= (1.0 + crease);
      col = mix(col, velvet, bWeight);
      outA = max(outA, bWeight);
    }

    // Sample the photographed flame shapes in small, independently moving regions.
    float flameLeft = boxMask(uv, vec4(0.024, 0.475, 0.069, 0.605), 0.004);
    float flameRight = boxMask(uv, vec4(0.931, 0.475, 0.976, 0.605), 0.004);
    float flameArea = max(flameLeft, flameRight);
    float flameColor = smoothstep(0.55, 0.9, orig.r) * smoothstep(0.04, 0.36, orig.r - orig.b);
    float flameMask = flameArea * flameColor;
    if (flameMask > 0.01) {
      float phase = flameLeft > flameRight ? 0.0 : 2.1;
      float lift = sin(t * 3.5 + uv.y * 75.0 + phase) * 0.0015;
      vec3 flame = texture2D(u_tex, clamp(uv - vec2(lift, abs(lift) * 1.5), 0.001, 0.999)).rgb;
      float flicker = 0.96 + 0.08 * sin(t * 5.3 + phase);
      col = mix(col, flame * flicker, flameMask);
      outA = max(outA, flameMask);
    }

    // Restrict the moving reflections to the narrow polished strip below the building.
    float ground = boxMask(uv, vec4(0.08, 0.537, 0.92, 0.575), 0.004);
    float warmGround = smoothstep(0.25, 0.75, orig.r) * smoothstep(0.05, 0.32, orig.r - orig.b);
    float shimmer = 0.5 + 0.5 * sin(uv.x * 75.0 + t * 0.7 + sin(uv.y * 100.0 - t * 0.9));
    float reflection = ground * warmGround * shimmer * 0.08;
    col += vec3(1.0, 0.63, 0.25) * reflection;
    outA = max(outA, reflection);

    // 2. Hanging Golden Leaves along upper left & right stone arches (arch stones stay anchored)
    float leafBox = max(
      boxMask(uv, vec4(0.055, 0.005, 0.205, 0.165), 0.015),
      boxMask(uv, vec4(0.795, 0.005, 0.945, 0.165), 0.015)
    );
    float goldLeaf = leafBox * smoothstep(0.18, 0.34, orig.r) * smoothstep(0.08, 0.22, orig.r - orig.b);
    if (goldLeaf > 0.02) {
      float rootPin = smoothstep(0.008, 0.095, uv.y);
      float sway = (sin(t * 1.25 + uv.x * 42.0 + uv.y * 18.0) * 0.0018
                  + (noise(uv * 28.0 + vec2(t * 0.65, -t * 0.35)) - 0.5) * 0.0016) * rootPin;
      vec3 foli = texture2D(u_tex, clamp(uv - vec2(sway, abs(sway) * 0.4), 0.001, 0.999)).rgb;
      float dapple = 0.95 + 0.08 * sin(t * 0.8 + uv.x * 26.0);
      col = mix(col, foli * dapple, goldLeaf);
      outA = max(outA, goldLeaf);
    }

    // 3. Living Architecture: subtle warm interior windows, entrance glow & glass reflections
    float winWings = max(
      boxMask(uv, vec4(0.225, 0.365, 0.450, 0.525), 0.012),
      boxMask(uv, vec4(0.550, 0.365, 0.745, 0.525), 0.012)
    );
    float isWarmPane = smoothstep(0.40, 0.72, orig.r) * smoothstep(0.15, 0.45, orig.r - orig.b * 0.65);
    float breathe = 0.5 + 0.35 * sin(t * 0.48 + floor(uv.x * 38.0) * 1.7 + floor(uv.y * 28.0) * 2.3)
                        + 0.15 * sin(t * 0.85 + uv.x * 19.0);
    float winGlow = winWings * isWarmPane * breathe * 0.22;
    col += vec3(1.0, 0.74, 0.36) * winGlow;
    outA = max(outA, winGlow * 0.85);

    // Central entrance warm radiance
    vec2 eDelta = (uv - vec2(0.500, 0.526)) / vec2(0.045, 0.024);
    float entGlow = exp(-dot(eDelta, eDelta) * 1.35) * (0.14 + 0.05 * sin(t * 0.55));
    col += vec3(1.0, 0.76, 0.38) * entGlow;
    outA = max(outA, entGlow * 0.8);

    // Central clock atrium subtle glass sunset reflection sweep
    float atriumMask = boxMask(uv, vec4(0.464, 0.360, 0.532, 0.502), 0.008);
    float tealGlass = smoothstep(0.10, 0.30, orig.g - orig.r * 0.4);
    float glintBand = smoothstep(0.55, 1.0, sin((uv.x * 8.0 + uv.y * 5.0) - t * 0.28));
    float glassShine = atriumMask * tealGlass * glintBand * 0.11;
    col += vec3(1.0, 0.84, 0.56) * glassShine;
    outA = max(outA, glassShine);
  }

  // 4. Slow Sky Cloud Drift (90-170s cycle), masked strictly behind peaks, arches & royal identity
  float skyArchCeiling = boxMask(uv, vec4(0.095, 0.00, 0.905, 0.365), 0.02);
  float leftPeakRoof = mix(0.275, 0.345, smoothstep(0.10, 0.22, uv.x));
  float rightPeakRoof = mix(0.345, 0.270, smoothstep(0.76, 0.90, uv.x));
  float buildingCut = step(0.205, uv.x) * (1.0 - step(0.775, uv.x)) * smoothstep(0.345, 0.332, uv.y);
  float valleyRoof = uv.x < 0.21 ? smoothstep(leftPeakRoof, leftPeakRoof - 0.025, uv.y)
                   : uv.x > 0.76 ? smoothstep(rightPeakRoof, rightPeakRoof - 0.025, uv.y)
                   : buildingCut;
  // Clear logo, title, vertical bar & wreaths so typography stays razor-sharp
  float clearIdentity = 1.0 - boxMask(uv, vec4(0.18, 0.03, 0.82, 0.29), 0.035);
  float skyMask = skyArchCeiling * valleyRoof * clearIdentity;
  if (skyMask > 0.01) {
    float c1 = fbm(vec2(uv.x * 3.8 + t * 0.0075, uv.y * 6.5 - t * 0.002));
    float c2 = fbm(vec2(uv.x * 6.8 - t * 0.0045 + 4.2, uv.y * 9.5 + t * 0.0015));
    float cloudDensity = smoothstep(0.38, 0.78, c1 * 0.65 + c2 * 0.35);
    float warmRight = smoothstep(0.48, 0.88, uv.x) * (0.78 + 0.22 * sin(t * 0.14));
    vec3 cloudTone = mix(vec3(0.09, 0.12, 0.17), vec3(0.92, 0.64, 0.30), warmRight * 0.55);
    float ca = cloudDensity * skyMask * 0.18;
    col += cloudTone * ca;
    outA = max(outA, ca);
  }

  // 5. Golden Sunset Radiance & Subtle Volumetric Rays (Right Mountain Horizon: 0.775, 0.345)
  vec2 sunOrigin = vec2(0.775, 0.345);
  vec2 toSun = uv - sunOrigin;
  float distSun = length(toSun * vec2(1.0, 1.55));
  float sunAngle = atan(toSun.y, toSun.x);
  float rayNoise = 0.5 + 0.5 * sin(sunAngle * 9.0 + t * 0.18 + noise(vec2(sunAngle * 3.0, t * 0.06)) * 2.5);
  float horizonBand = boxMask(uv, vec4(0.45, 0.18, 0.92, 0.44), 0.04) * (1.0 - smoothstep(0.32, 0.39, uv.y) * step(0.46, uv.x) * (1.0 - step(0.77, uv.x)));
  float sunTide = 0.78 + 0.22 * sin(t * 0.095);
  float sunHalo = exp(-distSun * 4.5) * 0.16 * sunTide;
  float rays = exp(-distSun * 2.6) * rayNoise * horizonBand * 0.12 * sunTide;
  col += vec3(1.0, 0.74, 0.34) * (sunHalo + rays);
  outA = max(outA, sunHalo + rays);

  // Subtle warm sun-kiss on upper right building cornice
  float facadeKiss = boxMask(uv, vec4(0.55, 0.35, 0.76, 0.44), 0.03) * 0.045 * sunTide;
  col += vec3(0.98, 0.76, 0.42) * facadeKiss;
  outA = max(outA, facadeKiss);

  // 6. Localized Mountain & Grounds Mist (never obscures title, logo, or parchment)
  float mountainMistBand = max(
    boxMask(uv, vec4(0.085, 0.295, 0.245, 0.395), 0.025),
    boxMask(uv, vec4(0.745, 0.295, 0.915, 0.395), 0.025)
  );
  float groundMistBand = boxMask(uv, vec4(0.06, 0.492, 0.94, 0.552), 0.018)
                       * (1.0 - 0.55 * exp(-pow((uv.x - 0.50) / 0.08, 2.0))); // keep entrance clear
  float mistFbm1 = fbm(vec2(uv.x * 7.5 - t * 0.026, uv.y * 14.0 + t * 0.008));
  float mistFbm2 = fbm(vec2(uv.x * 11.5 + t * 0.018 + 3.0, uv.y * 18.0));
  float gMist = groundMistBand * smoothstep(0.36, 0.75, mistFbm1) * 0.20;
  float mMist = mountainMistBand * smoothstep(0.40, 0.78, mistFbm2) * 0.16;
  vec3 mistTone = mix(vec3(0.76, 0.72, 0.68), vec3(0.95, 0.78, 0.52), smoothstep(0.58, 0.90, uv.x));
  col += mistTone * (gMist + mMist);
  outA = max(outA, (gMist + mMist) * 0.92);

  gl_FragColor = vec4(col, clamp(outA, 0.0, 0.96));
}`;

interface LeafParticle {
  x: number; // 0..1
  y: number; // 0..1
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  size: number;
  swayPhase: number;
  alpha: number;
}

interface SunMote {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

function makeGL(canvas: HTMLCanvasElement, container: HTMLElement, lite: boolean) {
  const gl = canvas.getContext("webgl", {
    premultipliedAlpha: true,
    alpha: true,
    antialias: false,
    powerPreference: lite ? "low-power" : "high-performance",
  });
  if (!gl || gl.isContextLost()) return null;

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (gl.getShaderParameter(s, gl.COMPILE_STATUS)) return s;
    gl.deleteShader(s);
    return null;
  };

  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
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
  const pLoc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(pLoc);
  gl.vertexAttribPointer(pLoc, 2, gl.FLOAT, false, 0, 0);

  const uT = gl.getUniformLocation(prog, "u_t");
  const uHasTex = gl.getUniformLocation(prog, "u_hasTex");
  const uTex = gl.getUniformLocation(prog, "u_tex");
  gl.uniform1i(uTex, 0);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const maxTexSize = (gl.getParameter(gl.MAX_TEXTURE_SIZE) as number) || 4096;
  let tex: WebGLTexture | null = null;
  let hasTex = false;
  let lastTry = 0;

  const tryUpload = () => {
    if (hasTex || gl.isContextLost()) return;
    const img = container.querySelector<HTMLImageElement>(".college-bg-img");
    if (!img || !img.complete || !img.naturalWidth) return;

    let source: TexImageSource = img;
    if (img.naturalWidth > maxTexSize || img.naturalHeight > maxTexSize) {
      const ratio = Math.min(maxTexSize / img.naturalWidth, maxTexSize / img.naturalHeight);
      const off = document.createElement("canvas");
      off.width = Math.floor(img.naturalWidth * ratio);
      off.height = Math.floor(img.naturalHeight * ratio);
      const octx = off.getContext("2d");
      if (octx) {
        octx.drawImage(img, 0, 0, off.width, off.height);
        source = off;
      }
    }

    tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    try {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      hasTex = true;
    } catch {
      // Fallback: continue procedural effects even if image upload fails
    }
  };

  return {
    resize(w: number, h: number) {
      if (gl.isContextLost() || w <= 0 || h <= 0) return;
      const dpr = lite ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.min(maxTexSize, Math.round(w * dpr));
      canvas.height = Math.min(maxTexSize, Math.round(h * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(nowMs: number) {
      if (gl.isContextLost()) return;
      if (!hasTex && nowMs - lastTry > 400) {
        lastTry = nowMs;
        tryUpload();
      }
      gl.uniform1f(uT, nowMs / 1000);
      gl.uniform1i(uHasTex, hasTex ? 1 : 0);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    dispose() {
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

function makeParticles(canvas: HTMLCanvasElement, lite: boolean) {
  const ctx = canvas.getContext("2d");
  let W = 0;
  let H = 0;
  let dpr = 1;

  // 1-2 gentle falling golden leaves at a time (never cluttered)
  const leaves: LeafParticle[] = [
    { x: 0.14, y: 0.08, vx: 0.006, vy: 0.018, rot: 0.4, vRot: 0.85, size: 1, swayPhase: 0.2, alpha: 0 },
    ...(lite ? [] : [{ x: 0.86, y: 0.34, vx: -0.005, vy: 0.016, rot: 1.9, vRot: -0.7, size: 0.9, swayPhase: 2.6, alpha: 0 }]),
  ];

  // Subtle sunlit atmospheric dust motes drifting across the right sunset & lawn
  const moteCount = lite ? 6 : 12;
  const motes: SunMote[] = Array.from({ length: moteCount }, (_, i) => ({
    x: 0.56 + ((i * 37) % 34) / 100,
    y: 0.30 + ((i * 19) % 23) / 100,
    r: 1.0 + (i % 2) * 0.6,
    phase: i * 1.15,
    speed: 0.45 + (i % 3) * 0.2,
  }));

  return {
    resize(w: number, h: number) {
      if (w <= 0 || h <= 0) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = w;
      H = h;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    },
    draw(t: number, dt: number) {
      if (!ctx || !W || !H) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const scale = Math.max(0.75, Math.min(1.6, W / 1280));

      // 1. Occasional slow falling golden leaves from upper arches (stay clear of parchment)
      leaves.forEach((lf, idx) => {
        lf.x += (lf.vx + Math.sin(t * 0.9 + lf.swayPhase) * 0.009) * dt;
        lf.y += lf.vy * dt;
        lf.rot += lf.vRot * dt;
        if (lf.y > 0.54) {
          lf.y = 0.05 + (idx * 0.03);
          lf.x = idx === 0 ? 0.09 + (Math.sin(t) * 0.5 + 0.5) * 0.08 : 0.82 + (Math.cos(t) * 0.5 + 0.5) * 0.08;
        }
        const fade = Math.min(1, Math.max(0, (lf.y - 0.06) / 0.06)) * Math.min(1, Math.max(0, (0.54 - lf.y) / 0.1));
        if (fade <= 0.01) return;

        ctx.save();
        ctx.translate(lf.x * W, lf.y * H);
        ctx.rotate(lf.rot);
        ctx.scale(Math.cos(t * 1.3 + lf.swayPhase) * 0.55 + 0.45, 1);
        ctx.globalAlpha = fade * 0.72;
        ctx.fillStyle = idx === 0 ? "#a52b19" : "#d55626";
        ctx.beginPath();
        const sz = 4.6 * lf.size * scale;
        ctx.moveTo(0, -sz);
        ctx.quadraticCurveTo(sz * 0.75, -sz * 0.15, 0, sz);
        ctx.quadraticCurveTo(-sz * 0.75, -sz * 0.15, 0, -sz);
        ctx.fill();
        ctx.restore();
      });

      // Sparse sparks rise from each brazier and fade before reaching the title.
      for (let side = 0; side < 2; side++) {
        for (let i = 0; i < (lite ? 3 : 6); i++) {
          const phase = (t * (0.12 + i * 0.009) + i * 0.17 + side * 0.37) % 1;
          const x = (side === 0 ? 0.047 : 0.953) * W + Math.sin(t * 0.8 + i * 2) * 6 * scale;
          const y = (0.55 - phase * 0.16) * H;
          const alpha = Math.sin(phase * Math.PI) * 0.65;
          ctx.fillStyle = `rgb(255 185 83 / ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, (0.7 + (i % 2) * 0.5) * scale, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Fine smoke wisps stay immediately above the flames.
      for (let side = 0; side < 2; side++) {
        for (let i = 0; i < (lite ? 2 : 3); i++) {
          const phase = (t * 0.06 + i / 3 + side * 0.2) % 1;
          const x = (side === 0 ? 0.047 : 0.953) * W + Math.sin(t * 0.3 + i) * 3 * scale;
          const y = (0.48 - phase * 0.07) * H;
          ctx.save();
          ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.045;
          ctx.fillStyle = "#c7bab0";
          ctx.beginPath();
          ctx.ellipse(x, y, (2 + phase * 4) * scale, (5 + phase * 6) * scale, 0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // 2. Restrained sunlit dust motes near horizon & lawn
      motes.forEach((m) => {
        const mx = (m.x + Math.sin(t * 0.18 + m.phase) * 0.012) * W;
        const my = (m.y + Math.cos(t * 0.22 + m.phase) * 0.008) * H;
        const a = 0.16 + 0.22 * (0.5 + 0.5 * Math.sin(t * m.speed + m.phase));
        ctx.fillStyle = `rgb(255 218 145 / ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.r * scale, 0, Math.PI * 2);
        ctx.fill();
      });
    },
  };
}

export default function LivingCollege({ stageRef }: { stageRef: React.RefObject<HTMLDivElement | null> }) {
  const glCanvasRef = useRef<HTMLCanvasElement>(null);
  const ptCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const glCanvas = glCanvasRef.current;
    const ptCanvas = ptCanvasRef.current;
    const stage = stageRef.current;
    const mode = detectMotionMode();
    if (!glCanvas || !ptCanvas || !stage || mode === "reduced") return;

    const lite = mode === "lite";
    const fx = makeGL(glCanvas, stage, lite);
    const pts = makeParticles(ptCanvas, lite);

    const resize = () => {
      fx?.resize(stage.clientWidth, stage.clientHeight);
      pts.resize(stage.clientWidth, stage.clientHeight);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    let visible = false;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible || document.hidden) return;
      fx?.draw(now);
      pts.draw(now / 1000, dt);
    };
    const syncAnimation = () => {
      if (visible && !document.hidden) {
        if (!raf) {
          last = performance.now();
          raf = requestAnimationFrame(loop);
        }
      } else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncAnimation();
    });
    io.observe(glCanvas);
    document.addEventListener("visibilitychange", syncAnimation);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", syncAnimation);
      ro.disconnect();
      io.disconnect();
      fx?.dispose();
    };
  }, [stageRef]);

  return (
    <>
      <canvas ref={glCanvasRef} className="college-live-canvas" aria-hidden="true" />
      <canvas ref={ptCanvasRef} className="college-live-canvas college-particles-canvas" aria-hidden="true" />
    </>
  );
}
