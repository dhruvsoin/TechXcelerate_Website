"use client";

import { useEffect, useRef } from "react";

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;
varying vec2 v_uv;
uniform sampler2D u_tex;
uniform float u_time;
uniform float u_typing;
uniform float u_focus;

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
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * noise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}
float flameFlicker(float t, float seed) {
  return 0.60
    + 0.16 * sin(t * 7.4 + seed)
    + 0.12 * sin(t * 13.9 + seed * 1.9)
    + 0.07 * sin(t * 23.1 + seed * 3.1)
    + 0.05 * noise(vec2(t * 9.5 + seed, seed * 2.0));
}

void main() {
  vec2 uv = v_uv;
  float t = u_time;

  // 1. Irregular natural flicker drivers for Lantern & Candle
  float fLantern = flameFlicker(t, 1.4);
  float fCandle  = flameFlicker(t, 4.7);

  // 2. Royal Crimson Banner Breeze (Top pole pinned at y <= 0.088)
  float bxL = smoothstep(0.114, 0.130, uv.x) * (1.0 - smoothstep(0.194, 0.212, uv.x));
  float byL = smoothstep(0.086, 0.210, uv.y) * (1.0 - smoothstep(0.455, 0.488, uv.y));
  float mLeftBanner = bxL * byL;

  float breezeMain = sin(t * 1.15 - uv.y * 10.5 + uv.x * 16.0) * 0.65
                   + sin(t * 2.05 - uv.y * 19.0) * 0.35;
  vec2 disp = vec2(breezeMain * 0.0024 * mLeftBanner, breezeMain * 0.0005 * mLeftBanner);

  // Distant fortress Keep Banner (pinned at y <= 0.258)
  float mKeepFlag = smoothstep(0.938, 0.946, uv.x) * (1.0 - smoothstep(0.968, 0.976, uv.x))
                  * smoothstep(0.258, 0.295, uv.y) * (1.0 - smoothstep(0.345, 0.365, uv.y));
  disp.x += sin(t * 2.4 - uv.y * 28.0) * 0.0014 * mKeepFlag;

  // 3. Hanging Iron Lantern Subtle Micro-Swing around top chain anchor (0.0576, 0.145)
  float mLantern = smoothstep(0.015, 0.032, uv.x) * (1.0 - smoothstep(0.084, 0.102, uv.x))
                 * smoothstep(0.165, 0.210, uv.y) * (1.0 - smoothstep(0.358, 0.395, uv.y));
  float swingAng = sin(t * 0.92) * 0.0030 + sin(t * 1.68) * 0.0009;
  disp.x += (uv.y - 0.145) * swingAng * mLantern;

  // 4. Table Candle Flame Tip Irregular Dance (flame core ~ 0.2148, 0.6337)
  float mFlameTip = smoothstep(0.203, 0.212, uv.x) * (1.0 - smoothstep(0.219, 0.228, uv.x))
                  * smoothstep(0.578, 0.600, uv.y) * (1.0 - smoothstep(0.636, 0.652, uv.y));
  float flameSwayX = (sin(t * 10.6) * 0.6 + sin(t * 18.2) * 0.4) * 0.0015;
  float flameStretchY = (sin(t * 14.3) * 0.55 + cos(t * 24.5) * 0.45) * 0.0022;
  disp += vec2(flameSwayX, flameStretchY) * mFlameTip;

  // 5. Feather Quill Micro-Sway anchored strictly inside Ink Bottle (neck ~ 0.385, 0.805)
  float dQuillArm = clamp((uv.x - 0.384) / 0.095, 0.0, 1.0);
  float mQuill = smoothstep(0.382, 0.395, uv.x) * (1.0 - smoothstep(0.474, 0.488, uv.x))
               * smoothstep(0.696, 0.720, uv.y) * (1.0 - smoothstep(0.800, 0.816, uv.y));
  float quillBreeze = sin(t * 1.35 + dQuillArm * 2.2) * 0.65 + sin(t * 2.6) * 0.35;
  disp += vec2(quillBreeze * 0.0008, quillBreeze * 0.0011) * dQuillArm * mQuill;

  // 6. Distant Mountain River Moonlight Ripples (right valley ~ 0.865..0.995, y ~ 0.34..0.56)
  float mRiver = smoothstep(0.858, 0.892, uv.x) * (1.0 - smoothstep(0.985, 1.0, uv.x))
               * smoothstep(0.340, 0.375, uv.y) * (1.0 - smoothstep(0.550, 0.585, uv.y));
  disp.x += sin(uv.y * 230.0 - t * 2.9) * 0.0005 * mRiver;

  vec3 col = texture2D(u_tex, clamp(uv + disp, 0.001, 0.999)).rgb;

  // Banner breeze crease fold light & shadow
  float foldShade = (breezeMain * 0.5 + cos(t * 1.35 - uv.y * 14.0) * 0.5) * 0.065;
  col *= (1.0 + foldShade * mLeftBanner);

  // Subtle gold metallic lustre breathing on left/right laurel ornaments (keep clear of title center)
  float mLaurelL = smoothstep(0.292, 0.312, uv.x) * (1.0 - smoothstep(0.345, 0.360, uv.x))
                 * smoothstep(0.132, 0.160, uv.y) * (1.0 - smoothstep(0.262, 0.285, uv.y));
  float mLaurelR = smoothstep(0.650, 0.666, uv.x) * (1.0 - smoothstep(0.702, 0.720, uv.x))
                 * smoothstep(0.132, 0.160, uv.y) * (1.0 - smoothstep(0.262, 0.285, uv.y));
  float laurelPulse = (0.5 + 0.5 * sin(t * 0.42)) * 0.16;
  float goldMask = smoothstep(0.35, 0.72, col.r + col.g * 0.5);
  col += vec3(0.28, 0.19, 0.06) * laurelPulse * (mLaurelL + mLaurelR) * goldMask;

  // Lantern radial amber bounce on surrounding stone arch, leaves & hanging iron frame
  float dLant = length((uv - vec2(0.0576, 0.2830)) * vec2(1.0, 0.62));
  float lantPulse = (fLantern - 0.62) * 0.45;
  col += vec3(0.98, 0.52, 0.14) * exp(-dLant * 11.5) * (0.12 + lantPulse * 0.45);
  col += vec3(0.55, 0.28, 0.07) * exp(-dLant * 4.8) * (0.045 + lantPulse * 0.12);

  // Candle radiant warmth across ancient books, table, & dark panel left edge
  float dCand = length((uv - vec2(0.2148, 0.6337)) * vec2(1.0, 0.72));
  float candPulse = (fCandle - 0.62) * 0.50;
  col += vec3(1.0, 0.60, 0.20) * exp(-dCand * 13.0) * (0.14 + candPulse * 0.55);
  col += vec3(0.58, 0.26, 0.06) * exp(-dCand * 4.5) * (0.045 + candPulse * 0.14);

  // Inkwell & Quill candlelight glint + Typing / Form Focus Illumination
  float dInk = length((uv - vec2(0.398, 0.785)) * vec2(1.0, 0.85));
  float activeInk = clamp(u_focus * 0.35 + u_typing * 0.85, 0.0, 1.0);
  float inkSheen = 0.055 + 0.025 * sin(t * 6.5) + activeInk * 0.24;
  col += vec3(0.96, 0.62, 0.22) * exp(-dInk * 11.0) * inkSheen;

  // Drifting clouds & moonlit sky glow strictly confined around upper-right moon (0.8949, 0.0962)
  float skyBounds = smoothstep(0.685, 0.770, uv.x) * (1.0 - smoothstep(0.240, 0.340, uv.y));
  if (skyBounds > 0.005) {
    float moonBreath = 0.90 + 0.10 * sin(t * 0.32);
    float cl1 = fbm(vec2(uv.x * 4.2 - t * 0.014, uv.y * 7.5 + 1.1));
    float cl2 = fbm(vec2(uv.x * 6.8 + t * 0.009, uv.y * 10.2 - 0.7));
    float cloudWisp = smoothstep(0.46, 0.78, cl1 * 0.62 + cl2 * 0.38);
    float dMoon = length((uv - vec2(0.8949, 0.0962)) * vec2(1.78, 1.0));
    col += vec3(0.11, 0.19, 0.30) * cloudWisp * skyBounds * exp(-dMoon * 1.9) * 0.42;
    col += vec3(0.08, 0.14, 0.23) * exp(-dMoon * 3.4) * skyBounds * (moonBreath - 0.88);
  }

  // Soft flickering hearthlights inside Castle & Lower Village windows
  float castleMask = smoothstep(0.840, 0.865, uv.x) * (1.0 - smoothstep(0.980, 1.0, uv.x))
                   * smoothstep(0.155, 0.180, uv.y) * (1.0 - smoothstep(0.260, 0.285, uv.y));
  float villageMask = smoothstep(0.890, 0.915, uv.x) * (1.0 - smoothstep(0.992, 1.0, uv.x))
                    * smoothstep(0.420, 0.445, uv.y) * (1.0 - smoothstep(0.515, 0.545, uv.y));
  float winBand = castleMask + villageMask;
  if (winBand > 0.01) {
    float lum = smoothstep(0.50, 0.90, col.r - col.b * 0.25);
    float hearth = sin(t * 5.2 + uv.x * 165.0) * 0.5 + sin(t * 11.4 + uv.y * 120.0) * 0.5;
    col += vec3(0.28, 0.15, 0.04) * lum * winBand * (0.45 + 0.55 * hearth);
  }

  // Rolling Mountain Valley Fog & Castle Mist (strictly right mountain gorge x=0.72..1.0, y=0.23..0.64)
  float fogMask = smoothstep(0.715, 0.815, uv.x) * smoothstep(0.215, 0.285, uv.y) * (1.0 - smoothstep(0.540, 0.650, uv.y));
  if (fogMask > 0.005) {
    float fg1 = fbm(vec2(uv.x * 3.6 - t * 0.019, uv.y * 6.8 + t * 0.005));
    float fg2 = fbm(vec2(uv.x * 5.4 + t * 0.011, uv.y * 9.0));
    float mist = smoothstep(0.42, 0.78, fg1 * 0.6 + fg2 * 0.4) * fogMask;
    col = mix(col, col + vec3(0.14, 0.22, 0.34), mist * 0.20);
  }

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

interface LivingChamberProps {
  stageRef: React.RefObject<HTMLDivElement | null>;
  typingRef: React.MutableRefObject<number>;
  focusRef: React.MutableRefObject<number>;
}

export default function LivingChamber({
  stageRef,
  typingRef,
  focusRef,
}: LivingChamberProps) {
  const glCanvasRef = useRef<HTMLCanvasElement>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const glCanvas = glCanvasRef.current;
    const fxCanvas = fxCanvasRef.current;
    if (!stage || !glCanvas || !fxCanvas) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 },
    );
    io.observe(stage);

    const gl = glCanvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      powerPreference: "high-performance",
    });
    const ctx2d = fxCanvas.getContext("2d");

    let raf = 0;
    let disposed = false;
    let nearIo: IntersectionObserver | null = null;
    let prog: WebGLProgram | null = null;
    let tex: WebGLTexture | null = null;
    let readyTex = false;

    const compile = (type: number, src: string) => {
      if (!gl) return null;
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    };

    if (gl) {
      const vs = compile(gl.VERTEX_SHADER, VERT);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG);
      if (vs && fs) {
        prog = gl.createProgram();
        if (prog) {
          gl.attachShader(prog, vs);
          gl.attachShader(prog, fs);
          gl.linkProgram(prog);
          if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            const buf = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buf);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
            const loc = gl.getAttribLocation(prog, "a_pos");
            gl.enableVertexAttribArray(loc);
            gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

            tex = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

            const plateUrl =
              window.innerWidth >= 1440 || (window.devicePixelRatio || 1) > 1.5
                ? "/contact/chamber-plate-4k.webp"
                : window.innerWidth >= 640
                  ? "/contact/chamber-plate-2k.webp"
                  : "/contact/chamber-plate-mobile.webp";

            const img = new Image();
            img.decoding = "async";
            img.onload = () => {
              if (disposed || !gl || !tex) return;
              gl.bindTexture(gl.TEXTURE_2D, tex);
              gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
              readyTex = true;
            };
            // Download the plate only once the section is close to the screen.
            nearIo = new IntersectionObserver(
              ([e]) => {
                if (!e.isIntersecting) return;
                nearIo?.disconnect();
                img.src = plateUrl;
              },
              { rootMargin: "100% 0px" },
            );
            nearIo.observe(stage);
          }
        }
      }
    }

    interface Particle {
      kind: "ember" | "smoke" | "mote";
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
      life: number;
      maxLife: number;
    }

    interface DistantRaven {
      x: number;
      y: number;
      vx: number;
      vy: number;
      scale: number;
      phase: number;
      speed: number;
      alpha: number;
      active: boolean;
    }

    const particles: Particle[] = [];
    for (let i = 0; i < 6; i++) {
      particles.push({
        kind: "ember",
        x: 0.2148 + (Math.random() - 0.5) * 0.01,
        y: 0.61 - Math.random() * 0.14,
        vx: (Math.random() - 0.5) * 0.008,
        vy: -0.025 - Math.random() * 0.025,
        size: 1.0 + Math.random() * 1.4,
        alpha: Math.random() * 0.65,
        life: Math.random() * 3,
        maxLife: 2.2 + Math.random() * 1.8,
      });
    }
    for (let i = 0; i < 5; i++) {
      particles.push({
        kind: "smoke",
        x: 0.2148 + (Math.random() - 0.5) * 0.008,
        y: 0.575 - Math.random() * 0.15,
        vx: 0.002 + Math.random() * 0.004,
        vy: -0.018 - Math.random() * 0.012,
        size: 4 + Math.random() * 6,
        alpha: 0.06,
        life: Math.random() * 4,
        maxLife: 3.5 + Math.random() * 2.5,
      });
    }
    for (let i = 0; i < 12; i++) {
      particles.push({
        kind: "mote",
        x: Math.random(),
        y: Math.random() * 0.85,
        vx: (Math.random() - 0.5) * 0.004,
        vy: -0.004 - Math.random() * 0.004,
        size: 1.0 + Math.random() * 1.2,
        alpha: 0.14 + Math.random() * 0.2,
        life: Math.random() * 7,
        maxLife: 7 + Math.random() * 5,
      });
    }

    const distantRavens: DistantRaven[] = [
      { x: 0.72, y: 0.16, vx: 0.022, vy: -0.003, scale: 0.9, phase: 0.3, speed: 7.2, alpha: 0.85, active: true },
      { x: 0.97, y: 0.24, vx: -0.018, vy: -0.002, scale: 0.72, phase: 2.1, speed: 6.4, alpha: 0.75, active: false },
    ];
    let nextSpawnAt = 5.5;

    const resize = () => {
      const r = stage.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(r.width * dpr);
      const h = Math.round(r.height * dpr);
      if (glCanvas.width !== w || glCanvas.height !== h) {
        glCanvas.width = w;
        glCanvas.height = h;
      }
      if (fxCanvas.width !== w || fxCanvas.height !== h) {
        fxCanvas.width = w;
        fxCanvas.height = h;
      }
    };
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    resize();

    let lastTime = performance.now();
    let elapsed = 0;
    let smoothTyping = 0;
    let smoothFocus = 0;

    const uTimeLoc = gl && prog ? gl.getUniformLocation(prog, "u_time") : null;
    const uTypingLoc = gl && prog ? gl.getUniformLocation(prog, "u_typing") : null;
    const uFocusLoc = gl && prog ? gl.getUniformLocation(prog, "u_focus") : null;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden || mq.matches) {
        lastTime = now;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;
      elapsed += dt;

      typingRef.current = Math.max(0, typingRef.current - dt * 0.68);
      smoothTyping += (typingRef.current - smoothTyping) * 0.08;
      smoothFocus += (focusRef.current - smoothFocus) * 0.08;

      if (gl && prog && readyTex && uTimeLoc && uTypingLoc && uFocusLoc) {
        gl.viewport(0, 0, glCanvas.width, glCanvas.height);
        gl.useProgram(prog);
        gl.uniform1f(uTimeLoc, elapsed);
        gl.uniform1f(uTypingLoc, smoothTyping);
        gl.uniform1f(uFocusLoc, smoothFocus);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      if (ctx2d) {
        const w = fxCanvas.width;
        const h = fxCanvas.height;
        ctx2d.clearRect(0, 0, w, h);

        // Ambient sparks, smoke, & faint chamber dust motes
        for (const p of particles) {
          p.life += dt;
          if (p.life >= p.maxLife) {
            p.life = 0;
            if (p.kind === "ember") {
              p.x = 0.2148 + (Math.random() - 0.5) * 0.008;
              p.y = 0.618;
              p.vx = (Math.random() - 0.5) * 0.012;
              p.vy = -0.028 - Math.random() * 0.025;
            } else if (p.kind === "smoke") {
              p.x = 0.2148 + (Math.random() - 0.5) * 0.005;
              p.y = 0.58;
              p.vx = 0.002 + (Math.random() - 0.5) * 0.004;
            } else {
              p.x = Math.random();
              p.y = 0.88;
            }
          }

          const norm = p.life / p.maxLife;
          const env = Math.sin(norm * Math.PI);
          p.x += (p.vx + Math.sin(elapsed * 2.1 + p.y * 14.0) * 0.002) * dt;
          p.y += p.vy * dt;

          const px = p.x * w;
          const py = p.y * h;

          if (p.kind === "ember") {
            ctx2d.fillStyle = `rgba(255, 198, 108, ${(0.7 * env).toFixed(3)})`;
            ctx2d.beginPath();
            ctx2d.arc(px, py, (p.size * w) / 1400, 0, Math.PI * 2);
            ctx2d.fill();
          } else if (p.kind === "smoke") {
            const rad = ((p.size * (0.8 + norm * 2.0)) * w) / 1400;
            ctx2d.fillStyle = `rgba(182, 178, 196, ${(0.048 * env).toFixed(3)})`;
            ctx2d.beginPath();
            ctx2d.arc(px, py, rad, 0, Math.PI * 2);
            ctx2d.fill();
          } else {
            ctx2d.fillStyle = `rgba(234, 200, 134, ${(p.alpha * env).toFixed(3)})`;
            ctx2d.beginPath();
            ctx2d.arc(px, py, (p.size * w) / 1400, 0, Math.PI * 2);
            ctx2d.fill();
          }
        }

        // Occasional distant ravens gliding cleanly in the right sky above mountain castle (strictly x > 0.675, y < 0.31)
        if (elapsed >= nextSpawnAt) {
          nextSpawnAt = elapsed + 7.5 + Math.random() * 6.5;
          const slot = distantRavens.find((r) => !r.active);
          if (slot) {
            const fromLeft = Math.random() > 0.45;
            slot.active = true;
            slot.x = fromLeft ? 0.678 : 0.985;
            slot.y = 0.11 + Math.random() * 0.14;
            slot.vx = fromLeft ? 0.018 + Math.random() * 0.012 : -(0.018 + Math.random() * 0.012);
            slot.vy = (Math.random() - 0.55) * 0.005;
            slot.scale = 0.65 + Math.random() * 0.42;
            slot.speed = 6.2 + Math.random() * 2.2;
          }
        }

        for (const r of distantRavens) {
          if (!r.active) continue;
          r.x += r.vx * dt;
          r.y += (r.vy + Math.sin(elapsed * 1.4 + r.phase) * 0.002) * dt;
          if (r.x > 1.01 || r.x < 0.668 || r.y > 0.315 || r.y < 0.05) {
            r.active = false;
            continue;
          }

          const edgeFade =
            Math.min(1, (r.x - 0.668) / 0.04) *
            Math.min(1, (1.01 - r.x) / 0.04) *
            Math.min(1, (0.315 - r.y) / 0.04);
          const sc = (w / 1400) * r.scale;
          const flap = Math.sin(elapsed * r.speed + r.phase);
          const wingY = flap * 4.4 * sc;
          const px = r.x * w;
          const py = r.y * h;
          const dir = r.vx >= 0 ? 1 : -1;

          ctx2d.save();
          ctx2d.translate(px, py);
          ctx2d.scale(dir, 1);
          ctx2d.strokeStyle = `rgba(12, 16, 26, ${(r.alpha * edgeFade).toFixed(3)})`;
          ctx2d.lineWidth = 1.65 * sc;
          ctx2d.lineCap = "round";
          ctx2d.beginPath();
          // Distant silhouetted raven M-wingstroke
          ctx2d.moveTo(-7.5 * sc, wingY);
          ctx2d.quadraticCurveTo(-3.2 * sc, -2.5 * sc + wingY * 0.35, 0, 0);
          ctx2d.quadraticCurveTo(3.2 * sc, -2.5 * sc + wingY * 0.35, 7.5 * sc, wingY);
          ctx2d.stroke();
          ctx2d.restore();
        }
      }
    };

    const onVis = () => {
      if (!document.hidden) lastTime = performance.now();
    };
    document.addEventListener("visibilitychange", onVis);
    raf = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      nearIo?.disconnect();
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      if (gl) {
        if (tex) gl.deleteTexture(tex);
        if (prog) gl.deleteProgram(prog);
      }
    };
  }, [stageRef, typingRef, focusRef]);

  return (
    <>
      <canvas ref={glCanvasRef} className="chamber-live-canvas" aria-hidden="true" />
      <canvas ref={fxCanvasRef} className="chamber-live-canvas" aria-hidden="true" />
    </>
  );
}
