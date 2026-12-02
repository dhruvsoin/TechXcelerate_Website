"use client";

import { useEffect, useRef } from "react";
import { detectMotionMode } from "@/components/scroll/SmoothScroll";

/**
 * Living WebGL + Canvas 2D renderer for the Royal Correspondence Chamber
 * (aligned in normalized [0..1] UV space to the clean 16:9 chamber artwork):
 *
 *  - Perched Obsidian Crow: subtle chest breathing, irregular eyelid blink at exact
 *    eye UV (0.1781, 0.4852), head tilt & parchment glance when user types, gentle wing
 *    adjustments; yields seamlessly to MessengerCrowFlight when dispatched.
 *  - Burgundy Royal Banner: stationary upper crossbar, heavy velvet billowing & fold light.
 *  - Hanging Lantern & Candle: realistic irregular flame flicker, warm bounce light on
 *    stonework/books/desk, subtle lantern micro-swing, whisper-thin rising smoke.
 *  - Moonlit Sky, Castle & Flowing River: slow (95-175s) drifting clouds grazing the moon,
 *    volumetric moonlight shafts, flickering castle keep windows, valley mist & rippled river.
 *  - Autumn Vines & Quill/Ink Reflection: leaf-gated foliage sway + 1-2 drifting leaves +
 *    inkwell glint when typing or focusing form fields.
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
uniform float u_typing;
uniform float u_focus;
uniform float u_crowOut;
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

vec2 rotatePt(vec2 uv, vec2 pivot, float ang) {
  float c = cos(ang), s = sin(ang);
  vec2 d = (uv - pivot) * vec2(16.0 / 9.0, 1.0);
  vec2 r = vec2(d.x * c - d.y * s, d.x * s + d.y * c);
  return pivot + r * vec2(9.0 / 16.0, 1.0);
}

void main() {
  vec2 uv = v_uv;
  float t = u_t;
  vec3 col = vec3(0.0);
  float outA = 0.0;

  float candleFlicker = 0.62 + 0.18 * sin(t * 7.2) + 0.12 * sin(t * 13.7 + 1.1) + 0.08 * sin(t * 22.9 + 2.4);
  float lanternFlicker = 0.72 + 0.14 * sin(t * 5.6 + 0.7) + 0.09 * sin(t * 11.9 + 2.2) + 0.05 * sin(t * 19.3);

  if (u_hasTex == 1) {
    vec3 orig = texture2D(u_tex, uv).rgb;

    // 1. Left Burgundy Velvet Royal Banner (pinned crossbar from u 0.120..0.206)
    float bSpan = clamp((uv.x - 0.118) / 0.090, 0.0, 1.0);
    float bRod = mix(0.056, 0.118, bSpan);
    float bMask = boxMask(uv, vec4(0.118, bRod + 0.008, 0.206, 0.484), 0.010);
    float bWeight = smoothstep(bRod + 0.022, bRod + 0.165, uv.y);
    float bWave = sin(t * 1.18 - uv.y * 12.8 + uv.x * 8.0) * 0.0038
                + (noise(vec2(uv.x * 10.0 - t * 0.45, uv.y * 9.0 - t * 0.85)) - 0.5) * 0.0044;
    if (bMask * bWeight > 0.01) {
      vec2 duv = clamp(uv - vec2(bWave, abs(bWave) * 0.24) * bMask * bWeight, 0.002, 0.998);
      vec3 velvet = texture2D(u_tex, duv).rgb;
      float fold = sin(t * 1.18 - uv.y * 12.8 + uv.x * 8.0) * 0.075 * bMask * bWeight;
      velvet *= (1.0 + fold);
      col = mix(col, velvet, bMask * bWeight);
      outA = max(outA, bMask * bWeight);
    }

    // 2. Hanging Medieval Lantern subtle micro-swing (fixed hook around 0.053, 0.165)
    float lanternBox = boxMask(uv, vec4(0.016, 0.168, 0.092, 0.415), 0.012);
    float lArm = smoothstep(0.175, 0.255, uv.y);
    float lSwing = sin(t * 0.92 + 0.4) * 0.0014 * lArm;
    if (lanternBox * lArm > 0.01) {
      vec3 lTex = texture2D(u_tex, clamp(uv - vec2(lSwing, 0.0), 0.001, 0.999)).rgb;
      float lPatch = lanternBox * lArm * 0.85;
      col = mix(col, lTex, lPatch);
      outA = max(outA, lPatch);
    }

    // 3. Autumn Foliage (masked strictly to red-crimson leaves; stone masonry remains fixed)
    float leafBox = boxMask(uv, vec4(0.005, 0.005, 0.255, 0.435), 0.016);
    float isAutumn = leafBox * smoothstep(0.24, 0.42, orig.r) * smoothstep(0.10, 0.24, orig.r - orig.b);
    if (isAutumn > 0.02) {
      float fSway = (sin(t * 1.35 + uv.x * 36.0 + uv.y * 22.0) * 0.0018
                   + (noise(uv * 24.0 + vec2(t * 0.65, -t * 0.4)) - 0.5) * 0.0015);
      vec3 leafTex = texture2D(u_tex, clamp(uv - vec2(fSway, abs(fSway) * 0.35), 0.001, 0.999)).rgb;
      float lBounce = exp(-length((uv - vec2(0.06, 0.28)) * vec2(1.0, 0.7)) * 7.0) * lanternFlicker * 0.18;
      col = mix(col, leafTex * (1.0 + lBounce), isAutumn);
      outA = max(outA, isAutumn);
    }

    // 4. Perched Living Black Crow (0.056..0.205, 0.440..0.646), turns off smoothly during launch flight
    if (u_crowOut < 0.5) {
      float headRegion = boxMask(uv, vec4(0.145, 0.445, 0.205, 0.530), 0.014);
      float wingTail = boxMask(uv, vec4(0.056, 0.505, 0.165, 0.635), 0.012);
      float chestRegion = boxMask(uv, vec4(0.135, 0.515, 0.188, 0.605), 0.014);
      float isCrowMask = max(headRegion, max(wingTail, chestRegion)) * (1.0 - smoothstep(0.24, 0.55, dot(orig, vec3(0.33))));

      if (isCrowMask > 0.02) {
        // Subtle natural idle tilt + brief glance rightward when typing in form + wing settle
        float idleHead = (sin(t * 0.55) * 0.018 + sin(t * 1.45 + 0.9) * 0.012) * smoothstep(0.3, 1.0, sin(t * 0.35));
        float typeLook = u_typing * (-0.028 - 0.012 * sin(t * 2.2));
        vec2 headUV = rotatePt(uv, vec2(0.1667, 0.5050), idleHead + typeLook);
        float breath = sin(t * 1.85) * 0.0016;
        float wingStretch = max(0.0, sin(t * 0.42 + 1.8) - 0.84) * 5.0 * 0.0032;
        vec2 crowUV = mix(uv, headUV, headRegion);
        crowUV.y += chestRegion * breath;
        crowUV.x -= wingTail * wingStretch;
        crowUV.y -= wingTail * wingStretch * 0.4;

        vec3 crowPx = texture2D(u_tex, clamp(crowUV, 0.002, 0.998)).rgb;

        // Irregular organic eye blink right over glossy crow eye (0.1781, 0.4852)
        float blinkCycle = mod(t + 1.2, 4.6);
        float blinkAmt = smoothstep(0.0, 0.07, blinkCycle) * (1.0 - smoothstep(0.09, 0.18, blinkCycle));
        float eyeDist = length((uv - vec2(0.1781, 0.4852)) * vec2(1.0, 16.0 / 9.0));
        float eyeLid = (1.0 - smoothstep(0.0025, 0.0055, eyeDist)) * blinkAmt;
        crowPx = mix(crowPx, vec3(0.04, 0.045, 0.055), eyeLid * 0.92);

        col = mix(col, crowPx, isCrowMask);
        outA = max(outA, isCrowMask);
      }
    }

    // 5. Realistic Flickering Candle Flame (0.2156, 0.580..0.646) + warm desk bounce
    float flameBox = boxMask(uv, vec4(0.203, 0.576, 0.228, 0.648), 0.006);
    if (flameBox > 0.01) {
      float heightFrac = clamp((0.646 - uv.y) / 0.068, 0.0, 1.0);
      float swayF = (sin(t * 8.4 + uv.y * 45.0) * 0.0016 + (noise(vec2(uv.y * 28.0 - t * 6.5, t * 2.0)) - 0.5) * 0.0022) * heightFrac;
      vec3 flameTex = texture2D(u_tex, clamp(uv - vec2(swayF, swayF * 0.4), 0.001, 0.999)).rgb;
      float flameBright = 0.92 + 0.25 * candleFlicker;
      col = mix(col, flameTex * flameBright, flameBox * 0.92);
      outA = max(outA, flameBox * 0.92);
    }

    // 6. Distant Moonlit Valley River Flow & Moonlight Reflections (0.835..0.960, 0.365..0.665)
    float riverBox = boxMask(uv, vec4(0.835, 0.365, 0.960, 0.665), 0.015);
    float isWater = riverBox * smoothstep(0.12, 0.30, orig.b - orig.r * 0.65) * smoothstep(0.18, 0.36, orig.g);
    if (isWater > 0.02) {
      float rip1 = noise(vec2(uv.x * 48.0 - t * 0.45, uv.y * 92.0 + t * 1.15));
      float rip2 = sin(uv.y * 180.0 + t * 2.4 + uv.x * 40.0) * 0.5 + 0.5;
      float glint = smoothstep(0.55, 0.92, rip1 * 0.7 + rip2 * 0.3);
      vec3 rCol = mix(vec3(0.45, 0.68, 0.88), vec3(0.96, 0.82, 0.56), smoothstep(0.58, 0.44, uv.y) * 0.45);
      col += rCol * glint * isWater * 0.24;
      outA = max(outA, glint * isWater * 0.26);
    }

    // 7. Living Castle Windows (upper fortress 0.84..0.975, 0.14..0.34 & lower rampart 0.89..0.99, 0.56..0.66)
    float castleWinMask = max(
      boxMask(uv, vec4(0.840, 0.140, 0.975, 0.340), 0.012),
      boxMask(uv, vec4(0.890, 0.560, 0.992, 0.660), 0.012)
    );
    float warmWin = smoothstep(0.42, 0.74, orig.r) * smoothstep(0.15, 0.45, orig.r - orig.b * 0.7);
    float winVar = 0.55 + 0.30 * sin(t * 0.75 + floor(uv.x * 65.0) * 2.1 + floor(uv.y * 45.0))
                        + 0.15 * sin(t * 1.55 + uv.x * 31.0);
    float cw = castleWinMask * warmWin * winVar * 0.26;
    col += vec3(1.0, 0.72, 0.32) * cw;
    outA = max(outA, cw);
  }

  // 8. Warm Candlelight & Hanging Lantern Radiance + Subtle Quill/Inkwell Reflection
  vec2 dCandle = (uv - vec2(0.215, 0.635)) / vec2(0.085, 0.115);
  float cAura = exp(-dot(dCandle, dCandle) * 1.65) * 0.16 * candleFlicker;
  vec2 dLantern = (uv - vec2(0.054, 0.285)) / vec2(0.068, 0.095);
  float lAura = exp(-dot(dLantern, dLantern) * 1.55) * 0.15 * lanternFlicker;
  col += vec3(1.0, 0.68, 0.26) * (cAura + lAura);
  outA = max(outA, cAura + lAura);

  // Subtle fading candle smoke wisp rising directly above flame tip
  vec2 sDelta = (uv - vec2(0.2156, 0.542)) / vec2(0.012, 0.055);
  float smokeSway = sin(t * 1.4 - uv.y * 36.0) * 0.0025;
  float smokeNoise = smoothstep(0.45, 0.80, noise(vec2((uv.x + smokeSway) * 55.0, uv.y * 28.0 + t * 0.65)));
  float smoke = exp(-dot(sDelta, sDelta) * 2.6) * smoothstep(0.585, 0.520, uv.y) * smokeNoise * 0.09;
  col += vec3(0.75, 0.74, 0.78) * smoke;
  outA = max(outA, smoke);

  // Quill & Inkwell gentle warm focus reflection (non-intrusive decorative cue when field is focused)
  if (u_focus > 0.01) {
    vec2 inkDelta = (uv - vec2(0.372, 0.775)) / vec2(0.032, 0.042);
    float inkGlow = exp(-dot(inkDelta, inkDelta) * 2.2) * (0.15 + 0.06 * sin(t * 2.2)) * u_focus;
    vec2 qDelta = (uv - vec2(0.405, 0.665)) / vec2(0.035, 0.055);
    float qGlow = exp(-dot(qDelta, qDelta) * 2.4) * 0.09 * u_focus;
    col += vec3(1.0, 0.79, 0.42) * (inkGlow + qGlow);
    outA = max(outA, inkGlow + qGlow);
  }

  // 9. Moonlit Night Sky Clouds & Volumetric Moonlight Rays (95-175s drift; keeps title, panels & fortress clear)
  float nightSky = boxMask(uv, vec4(0.24, 0.00, 0.99, 0.31), 0.025)
                 * (1.0 - boxMask(uv, vec4(0.30, 0.12, 0.71, 0.29), 0.04)); // keep title crisp
  float cloud1 = fbm(vec2(uv.x * 3.2 + t * 0.0068, uv.y * 5.8 - t * 0.0018));
  float cloud2 = fbm(vec2(uv.x * 5.8 - t * 0.0042 + 3.1, uv.y * 8.5));
  float cloudDensity = smoothstep(0.36, 0.76, cloud1 * 0.65 + cloud2 * 0.35);
  // Allow subtle thin cloud wisps occasionally drifting across the moon (0.892, 0.098)
  float moonDist = length((uv - vec2(0.892, 0.098)) * vec2(1.0, 1.4));
  float moonWisps = smoothstep(0.14, 0.01, moonDist) * smoothstep(0.48, 0.78, cloud2) * 0.14;
  float skyClouds = nightSky * cloudDensity * 0.15 + moonWisps;
  col += vec3(0.48, 0.62, 0.84) * skyClouds;
  outA = max(outA, skyClouds);

  // Soft moonlight rays radiating down-left from the full moon toward mountain valley
  vec2 toMoon = uv - vec2(0.892, 0.098);
  float rayAng = atan(toMoon.y, toMoon.x);
  float mRayNoise = 0.5 + 0.5 * sin(rayAng * 8.0 - t * 0.12);
  float mRays = exp(-length(toMoon * vec2(1.0, 1.3)) * 3.8) * mRayNoise * smoothstep(0.08, 0.25, uv.y) * smoothstep(0.50, 0.30, uv.y) * 0.08;
  col += vec3(0.68, 0.82, 1.0) * mRays;
  outA = max(outA, mRays);

  // 10. Thin Valley & Mountain Mist around distant fortress and river gorge
  float mMistArea = max(
    boxMask(uv, vec4(0.65, 0.25, 0.99, 0.45), 0.03),
    boxMask(uv, vec4(0.84, 0.62, 0.99, 0.84), 0.03)
  );
  float mistLayer = fbm(vec2(uv.x * 6.5 - t * 0.022, uv.y * 12.0 + t * 0.008));
  float vMist = mMistArea * smoothstep(0.40, 0.78, mistLayer) * 0.18;
  col += vec3(0.54, 0.66, 0.82) * vMist;
  outA = max(outA, vMist);

  gl_FragColor = vec4(col, clamp(outA, 0.0, 0.95));
}`;

interface AutumnLeaf {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  phase: number;
}

function makeChamberGL(canvas: HTMLCanvasElement, stage: HTMLElement, lite: boolean) {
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
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uT = gl.getUniformLocation(prog, "u_t");
  const uTyping = gl.getUniformLocation(prog, "u_typing");
  const uFocus = gl.getUniformLocation(prog, "u_focus");
  const uCrowOut = gl.getUniformLocation(prog, "u_crowOut");
  const uHasTex = gl.getUniformLocation(prog, "u_hasTex");
  gl.uniform1i(gl.getUniformLocation(prog, "u_tex"), 0);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const maxTexSize = (gl.getParameter(gl.MAX_TEXTURE_SIZE) as number) || 4096;
  let tex: WebGLTexture | null = null;
  let hasTex = false;
  let lastTry = 0;

  const tryUpload = () => {
    if (hasTex || gl.isContextLost()) return;
    const img = stage.querySelector<HTMLImageElement>(".chamber-bg-img");
    if (!img || !img.complete || !img.naturalWidth) return;

    let srcImg: TexImageSource = img;
    if (img.naturalWidth > maxTexSize || img.naturalHeight > maxTexSize) {
      const ratio = Math.min(maxTexSize / img.naturalWidth, maxTexSize / img.naturalHeight);
      const off = document.createElement("canvas");
      off.width = Math.floor(img.naturalWidth * ratio);
      off.height = Math.floor(img.naturalHeight * ratio);
      const octx = off.getContext("2d");
      if (octx) {
        octx.drawImage(img, 0, 0, off.width, off.height);
        srcImg = off;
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
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcImg);
      hasTex = true;
    } catch {
      // Fallback safely to procedural moonlight & flame lighting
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
    draw(nowMs: number, typing: number, focused: number, crowOut: number) {
      if (gl.isContextLost()) return;
      if (!hasTex && nowMs - lastTry > 400) {
        lastTry = nowMs;
        tryUpload();
      }
      gl.uniform1f(uT, nowMs / 1000);
      gl.uniform1f(uTyping, typing);
      gl.uniform1f(uFocus, focused);
      gl.uniform1f(uCrowOut, crowOut);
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

function makeChamberParticles(canvas: HTMLCanvasElement, lite: boolean) {
  const ctx = canvas.getContext("2d");
  let W = 0;
  let H = 0;
  let dpr = 1;

  // 1-2 gentle falling crimson autumn leaves along the left arch vines
  const leaves: AutumnLeaf[] = [
    { x: 0.11, y: 0.09, vx: 0.005, vy: 0.017, rot: 0.5, vRot: 0.9, phase: 0.4 },
    ...(lite ? [] : [{ x: 0.21, y: 0.24, vx: -0.004, vy: 0.015, rot: 2.1, vRot: -0.7, phase: 2.8 }]),
  ];

  const motes = Array.from({ length: lite ? 5 : 10 }, (_, i) => ({
    x: 0.16 + ((i * 23) % 18) / 100,
    y: 0.48 + ((i * 17) % 28) / 100,
    phase: i * 1.3,
    r: 0.9 + (i % 2) * 0.5,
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

      leaves.forEach((lf, idx) => {
        lf.x += (lf.vx + Math.sin(t * 0.95 + lf.phase) * 0.008) * dt;
        lf.y += lf.vy * dt;
        lf.rot += lf.vRot * dt;
        if (lf.y > 0.52) {
          lf.y = 0.06;
          lf.x = idx === 0 ? 0.08 + (Math.sin(t) * 0.5 + 0.5) * 0.06 : 0.18 + (Math.cos(t) * 0.5 + 0.5) * 0.05;
        }
        const alpha = Math.min(1, (lf.y - 0.06) / 0.05) * Math.min(1, (0.52 - lf.y) / 0.08);
        if (alpha <= 0.01) return;

        ctx.save();
        ctx.translate(lf.x * W, lf.y * H);
        ctx.rotate(lf.rot);
        ctx.scale(Math.cos(t * 1.4 + lf.phase) * 0.55 + 0.45, 1);
        ctx.globalAlpha = alpha * 0.72;
        ctx.fillStyle = idx === 0 ? "#a92d19" : "#872414";
        const sz = 4.6 * scale;
        ctx.beginPath();
        ctx.moveTo(0, -sz);
        ctx.quadraticCurveTo(sz * 0.8, -sz * 0.15, 0, sz);
        ctx.quadraticCurveTo(-sz * 0.8, -sz * 0.15, 0, -sz);
        ctx.fill();
        ctx.restore();
      });

      motes.forEach((m) => {
        const mx = (m.x + Math.sin(t * 0.35 + m.phase) * 0.01) * W;
        const my = (m.y - ((t * 0.015 + m.phase * 0.1) % 0.16)) * H;
        const a = 0.18 + 0.25 * (0.5 + 0.5 * Math.sin(t * 1.3 + m.phase));
        ctx.fillStyle = `rgb(255 186 92 / ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.r * scale, 0, Math.PI * 2);
        ctx.fill();
      });
    },
  };
}

interface LivingChamberProps {
  stageRef: React.RefObject<HTMLDivElement | null>;
  typingRef: React.MutableRefObject<number>;
  focusRef: React.MutableRefObject<number>;
  crowOutRef: React.MutableRefObject<number>;
}

export default function LivingChamber({ stageRef, typingRef, focusRef, crowOutRef }: LivingChamberProps) {
  const glCanvasRef = useRef<HTMLCanvasElement>(null);
  const ptCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const glCanvas = glCanvasRef.current;
    const ptCanvas = ptCanvasRef.current;
    const stage = stageRef.current;
    const mode = detectMotionMode();
    if (!glCanvas || !ptCanvas || !stage || mode === "reduced") return;

    const lite = mode === "lite";
    const fx = makeChamberGL(glCanvas, stage, lite);
    const pts = makeChamberParticles(ptCanvas, lite);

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
    let smoothTyping = 0;
    let smoothFocus = 0;

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible || document.hidden) return;
      smoothTyping += (typingRef.current - smoothTyping) * 0.08;
      smoothFocus += (focusRef.current - smoothFocus) * 0.1;
      fx?.draw(now, smoothTyping, smoothFocus, crowOutRef.current);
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
    io.observe(stage);
    document.addEventListener("visibilitychange", syncAnimation);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", syncAnimation);
      ro.disconnect();
      io.disconnect();
      fx?.dispose();
    };
  }, [stageRef, typingRef, focusRef, crowOutRef]);

  return (
    <>
      <canvas ref={glCanvasRef} className="chamber-live-canvas" aria-hidden="true" />
      <canvas ref={ptCanvasRef} className="chamber-live-canvas chamber-particles-canvas" aria-hidden="true" />
    </>
  );
}
