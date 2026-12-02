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
    p *= 2.02;
    a *= 0.5;
  }
  return v;
}
float flameFlicker(float t, float seed) {
  return 0.60
    + 0.16 * sin(t * 7.8 + seed)
    + 0.12 * sin(t * 14.3 + seed * 1.7)
    + 0.07 * sin(t * 23.7 + seed * 2.9)
    + 0.05 * noise(vec2(t * 9.8 + seed, seed * 3.0));
}

void main() {
  vec2 uv = v_uv;
  float t = u_time;

  float fLeft  = flameFlicker(t, 1.1);
  float fRight = flameFlicker(t, 5.4);

  vec2 disp = vec2(0.0);

  // 1. Left Stark Direwolf Royal Banner Cloth Wave (pinned cleanly to sloped top bar y <= 0.062)
  // Masked cleanly outside the silver panel border (keep metallic silver frame 100% rigid)
  float inPanelArea = smoothstep(0.122, 0.130, uv.x) * (1.0 - smoothstep(0.870, 0.878, uv.x))
                    * smoothstep(0.312, 0.326, uv.y) * (1.0 - smoothstep(0.832, 0.842, uv.y));
  float poleY = mix(0.012, 0.044, clamp((uv.x - 0.10) / 0.115, 0.0, 1.0));
  float mBanner = smoothstep(0.088, 0.104, uv.x) * (1.0 - smoothstep(0.205, 0.220, uv.x))
                * smoothstep(poleY + 0.015, poleY + 0.12, uv.y) * (1.0 - smoothstep(0.515, 0.560, uv.y))
                * (1.0 - inPanelArea);

  float clothRipple = sin(t * 1.25 - uv.y * 11.5 + uv.x * 15.0) * 0.65
                    + sin(t * 2.30 - uv.y * 19.0 + 0.8) * 0.35;
  disp += vec2(clothRipple * 0.0022, clothRipple * 0.0005) * mBanner;

  // 2. Twin Brazier Upward Flame Turbulence (Left 0.0654, 0.4340; Right 0.9414, 0.4358)
  float mFlameL = smoothstep(0.032, 0.045, uv.x) * (1.0 - smoothstep(0.082, 0.095, uv.x))
                * smoothstep(0.378, 0.405, uv.y) * (1.0 - smoothstep(0.456, 0.472, uv.y));
  float mFlameR = smoothstep(0.908, 0.921, uv.x) * (1.0 - smoothstep(0.958, 0.971, uv.x))
                * smoothstep(0.378, 0.405, uv.y) * (1.0 - smoothstep(0.456, 0.472, uv.y));
  float fireWaveL = sin(t * 13.5 - uv.y * 48.0) * 0.0022 * mFlameL;
  float fireLiftL = (sin(t * 17.2 + uv.x * 80.0) * 0.5 + 0.5) * 0.0028 * mFlameL;
  float fireWaveR = sin(t * 14.1 - uv.y * 48.0 + 2.1) * 0.0022 * mFlameR;
  float fireLiftR = (sin(t * 16.5 + uv.x * 80.0 + 1.4) * 0.5 + 0.5) * 0.0028 * mFlameR;
  disp += vec2(fireWaveL + fireWaveR, fireLiftL + fireLiftR);

  // 3. Reflective Stone Floor Micro-Shimmer below Panel (y >= 0.85)
  float mFloor = smoothstep(0.848, 0.885, uv.y);
  disp.x += sin(uv.y * 190.0 - t * 1.9 + uv.x * 18.0) * 0.00038 * mFloor;

  vec3 col = texture2D(u_tex, clamp(uv + disp, 0.001, 0.999)).rgb;

  // Banner breeze crease light/shadow modulation
  float foldShade = (clothRipple * 0.5 + cos(t * 1.4 - uv.y * 14.0) * 0.5) * 0.075;
  col *= (1.0 + foldShade * mBanner);

  // Brazier Flame Warm Bounce onto Flanking Stone Pillars & Arches
  float dBrazL = length((uv - vec2(0.0654, 0.4340)) * vec2(1.0, 0.65));
  float pLeft = (fLeft - 0.62) * 0.52;
  col += vec3(0.91, 0.54, 0.20) * exp(-dBrazL * 11.0) * (0.12 + pLeft * 0.50);
  col += vec3(0.55, 0.29, 0.08) * exp(-dBrazL * 4.4) * (0.05 + pLeft * 0.16);

  float dBrazR = length((uv - vec2(0.9414, 0.4358)) * vec2(1.0, 0.65));
  float pRight = (fRight - 0.62) * 0.52;
  col += vec3(0.91, 0.54, 0.20) * exp(-dBrazR * 11.0) * (0.12 + pRight * 0.50);
  col += vec3(0.55, 0.29, 0.08) * exp(-dBrazR * 4.4) * (0.05 + pRight * 0.16);

  // Firelight Floor Reflection Response (Left & Right Wet Floor Streaks y > 0.86)
  float floorFireL = exp(-length((uv - vec2(0.145, 0.945)) * vec2(2.6, 8.5)));
  float floorFireR = exp(-length((uv - vec2(0.865, 0.945)) * vec2(2.6, 8.5)));
  col += vec3(0.91, 0.52, 0.18) * floorFireL * (0.06 + pLeft * 0.35);
  col += vec3(0.91, 0.52, 0.18) * floorFireR * (0.06 + pRight * 0.35);

  // 4. Multi-Layer Storm Clouds & Subtle Behind-Cloud Silver Rim (y < 0.33, keep castle sharp)
  float skyMask = smoothstep(0.075, 0.135, uv.x) * (1.0 - smoothstep(0.695, 0.785, uv.x))
                * (1.0 - smoothstep(0.245, 0.325, uv.y));
  if (skyMask > 0.005) {
    float cSlow = fbm(vec2(uv.x * 3.1 - t * 0.009, uv.y * 5.8 + 0.5));
    float cFast = fbm(vec2(uv.x * 5.6 - t * 0.020, uv.y * 8.4 - 0.4));
    float cloudWisp = smoothstep(0.42, 0.78, cSlow * 0.58 + cFast * 0.42);
    float behindGlow = 0.5 + 0.5 * sin(t * 0.36 + uv.x * 1.4);
    col += vec3(0.10, 0.18, 0.27) * cloudWisp * skyMask * (0.28 + behindGlow * 0.22);
  }

  // 5. Distant Mountain Castle Lit Windows Flicker + Mist around Base (x: 0.65..0.95, y: 0.02..0.33)
  float castleWins = smoothstep(0.745, 0.770, uv.x) * (1.0 - smoothstep(0.948, 0.968, uv.x))
                   * smoothstep(0.025, 0.055, uv.y) * (1.0 - smoothstep(0.185, 0.205, uv.y));
  if (castleWins > 0.01) {
    float winGlow = smoothstep(0.48, 0.88, col.r - col.b * 0.32);
    float hearth = sin(t * 4.8 + uv.x * 170.0) * 0.5 + sin(t * 10.6 + uv.y * 130.0) * 0.5;
    col += vec3(0.32, 0.18, 0.05) * winGlow * castleWins * (0.45 + 0.55 * hearth);
  }
  float mtnMist = smoothstep(0.620, 0.710, uv.x) * (1.0 - smoothstep(0.920, 0.975, uv.x))
                * smoothstep(0.165, 0.220, uv.y) * (1.0 - smoothstep(0.310, 0.345, uv.y));
  if (mtnMist > 0.005) {
    float mNoise = fbm(vec2(uv.x * 4.2 - t * 0.015, uv.y * 7.2));
    col += vec3(0.12, 0.20, 0.29) * smoothstep(0.45, 0.78, mNoise) * mtnMist * 0.24;
  }

  // 6. Silver Panel Borders, Top Shield Halo, Icy-Blue Edge Flares & Traveling Highlights
  float frameBandTop = smoothstep(0.316, 0.326, uv.y) * (1.0 - smoothstep(0.330, 0.342, uv.y))
                     * smoothstep(0.124, 0.145, uv.x) * (1.0 - smoothstep(0.855, 0.876, uv.x));
  float frameBandBot = smoothstep(0.816, 0.826, uv.y) * (1.0 - smoothstep(0.831, 0.844, uv.y))
                     * smoothstep(0.124, 0.145, uv.x) * (1.0 - smoothstep(0.855, 0.876, uv.x));
  float glintPos = fract(t * 0.095) * 1.15 - 0.075;
  float sweepTop = exp(-abs(uv.x - glintPos) * 14.0);
  float sweepBot = exp(-abs(uv.x - (1.0 - glintPos)) * 14.0);
  float icePulse = 0.68 + 0.32 * sin(t * 1.35);

  float blueChroma = clamp(col.b - col.r * 0.55, 0.0, 1.0);
  col += vec3(0.24, 0.56, 0.78) * (frameBandTop * sweepTop + frameBandBot * sweepBot) * 0.42;

  // Breathing Shield Emblem Top Halo (0.500, 0.336) & Bottom Diamond Halo (0.500, 0.829)
  float dShield = length((uv - vec2(0.500, 0.336)) * vec2(1.0, 0.85));
  float dDiamond = length((uv - vec2(0.500, 0.829)) * vec2(1.0, 0.85));
  col += vec3(0.20, 0.54, 0.80) * exp(-dShield * 16.0) * (0.045 + 0.045 * sin(t * 1.15));
  col += vec3(0.22, 0.62, 0.90) * exp(-dDiamond * 18.0) * (0.06 + 0.05 * icePulse);

  // Synced Icy-Blue Reflection on Stone Floor beneath Panel (x: 0.36..0.64, y: 0.86..1.00)
  float dFloorBlue = exp(-length((uv - vec2(0.500, 0.940)) * vec2(3.4, 7.5)));
  col += vec3(0.18, 0.52, 0.78) * dFloorBlue * blueChroma * (0.14 + 0.12 * icePulse);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

interface LivingAboutProps {
  stageRef: React.RefObject<HTMLDivElement | null>;
}

export default function LivingAbout({ stageRef }: LivingAboutProps) {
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
                ? "/about/about-plate-4k.webp"
                : window.innerWidth >= 640
                  ? "/about/about-plate-2k.webp"
                  : "/about/about-plate-mobile.webp";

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
      kind: "emberL" | "emberR" | "smokeL" | "smokeR" | "mist";
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
      life: number;
      maxLife: number;
    }

    const particles: Particle[] = [];
    // Sparse embers rising over left & right fire braziers
    for (let i = 0; i < 12; i++) {
      const isLeft = i < 6;
      particles.push({
        kind: isLeft ? "emberL" : "emberR",
        x: (isLeft ? 0.0654 : 0.9414) + (Math.random() - 0.5) * 0.025,
        y: 0.425 - Math.random() * 0.16,
        vx: (Math.random() - 0.5) * 0.009,
        vy: -0.026 - Math.random() * 0.028,
        size: 1.0 + Math.random() * 1.5,
        alpha: 0.72,
        life: Math.random() * 3.0,
        maxLife: 2.2 + Math.random() * 1.8,
      });
    }
    // Whisper-thin smoke curls from both braziers
    for (let i = 0; i < 6; i++) {
      const isLeft = i < 3;
      particles.push({
        kind: isLeft ? "smokeL" : "smokeR",
        x: (isLeft ? 0.0654 : 0.9414) + (Math.random() - 0.5) * 0.015,
        y: 0.39 - Math.random() * 0.12,
        vx: (isLeft ? 0.003 : -0.003) + (Math.random() - 0.5) * 0.004,
        vy: -0.020 - Math.random() * 0.014,
        size: 5 + Math.random() * 7,
        alpha: 0.045,
        life: Math.random() * 4.0,
        maxLife: 3.4 + Math.random() * 2.2,
      });
    }
    // Cold subtle mist drifting low across stone floor (stays strictly clear of reading panel)
    for (let i = 0; i < 8; i++) {
      particles.push({
        kind: "mist",
        x: Math.random(),
        y: 0.87 + Math.random() * 0.10,
        vx: (Math.random() > 0.5 ? 1 : -1) * (0.006 + Math.random() * 0.007),
        vy: (Math.random() - 0.5) * 0.001,
        size: 16 + Math.random() * 20,
        alpha: 0.032 + Math.random() * 0.022,
        life: Math.random() * 9.0,
        maxLife: 8.5 + Math.random() * 5.0,
      });
    }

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
    const uTimeLoc = gl && prog ? gl.getUniformLocation(prog, "u_time") : null;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden || mq.matches) {
        lastTime = now;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;
      elapsed += dt;

      if (gl && prog && readyTex && uTimeLoc) {
        gl.viewport(0, 0, glCanvas.width, glCanvas.height);
        gl.useProgram(prog);
        gl.uniform1f(uTimeLoc, elapsed);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      if (ctx2d) {
        const w = fxCanvas.width;
        const h = fxCanvas.height;
        ctx2d.clearRect(0, 0, w, h);

        for (const p of particles) {
          p.life += dt;
          if (p.life >= p.maxLife) {
            p.life = 0;
            if (p.kind === "emberL" || p.kind === "emberR") {
              p.x = (p.kind === "emberL" ? 0.0654 : 0.9414) + (Math.random() - 0.5) * 0.022;
              p.y = 0.422;
              p.vx = (Math.random() - 0.5) * 0.012;
              p.vy = -0.026 - Math.random() * 0.028;
            } else if (p.kind === "smokeL" || p.kind === "smokeR") {
              p.x = (p.kind === "smokeL" ? 0.0654 : 0.9414) + (Math.random() - 0.5) * 0.012;
              p.y = 0.39;
            } else {
              p.x = p.vx > 0 ? 0.02 : 0.98;
              p.y = 0.87 + Math.random() * 0.10;
            }
          }

          const norm = p.life / p.maxLife;
          const env = Math.sin(norm * Math.PI);
          p.x += (p.vx + Math.sin(elapsed * 1.9 + p.y * 12.0) * 0.0018) * dt;
          p.y += p.vy * dt;

          const px = p.x * w;
          const py = p.y * h;

          if (p.kind === "emberL" || p.kind === "emberR") {
            ctx2d.fillStyle = `rgba(232, 139, 50, ${(p.alpha * env).toFixed(3)})`;
            ctx2d.beginPath();
            ctx2d.arc(px, py, (p.size * w) / 1400, 0, Math.PI * 2);
            ctx2d.fill();
          } else if (p.kind === "smokeL" || p.kind === "smokeR") {
            const rad = ((p.size * (0.8 + norm * 1.9)) * w) / 1400;
            ctx2d.fillStyle = `rgba(184, 197, 208, ${(p.alpha * env).toFixed(3)})`;
            ctx2d.beginPath();
            ctx2d.arc(px, py, rad, 0, Math.PI * 2);
            ctx2d.fill();
          } else {
            const rad = (p.size * w) / 1400;
            ctx2d.fillStyle = `rgba(101, 200, 245, ${(p.alpha * env * 0.55).toFixed(3)})`;
            ctx2d.beginPath();
            ctx2d.ellipse(px, py, rad * 2.1, rad * 0.45, 0, 0, Math.PI * 2);
            ctx2d.fill();
          }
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
  }, [stageRef]);

  return (
    <>
      <canvas ref={glCanvasRef} className="about-live-canvas" aria-hidden="true" />
      <canvas ref={fxCanvasRef} className="about-live-canvas" aria-hidden="true" />
    </>
  );
}
