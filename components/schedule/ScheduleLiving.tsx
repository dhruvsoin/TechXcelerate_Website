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
uniform float u_hoverL;
uniform float u_hoverR;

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
    + 0.16 * sin(t * 7.6 + seed)
    + 0.12 * sin(t * 14.2 + seed * 1.8)
    + 0.07 * sin(t * 23.4 + seed * 3.1)
    + 0.05 * noise(vec2(t * 9.6 + seed, seed * 2.0));
}

void main() {
  vec2 uv = v_uv;
  float t = u_time;
  float fFire = flameFlicker(t, 2.3);

  vec2 disp = vec2(0.0);

  // 1. Left Fire Brazier Flame Upward Turbulence (core ~ 0.0625, 0.5660)
  float mFlame = smoothstep(0.036, 0.048, uv.x) * (1.0 - smoothstep(0.082, 0.095, uv.x))
               * smoothstep(0.512, 0.538, uv.y) * (1.0 - smoothstep(0.588, 0.604, uv.y));
  float fWave = sin(t * 13.8 - uv.y * 50.0) * 0.0022;
  float fLift = (sin(t * 16.9 + uv.x * 75.0) * 0.5 + 0.5) * 0.0028;
  disp += vec2(fWave, fLift) * mFlame;

  // 2. Foreground Royal Red Velvet Drape (pinned strictly near stone parapet top y <= 0.84)
  float redTopSlope = mix(0.830, 0.895, clamp((uv.x - 0.095) / 0.220, 0.0, 1.0));
  float mFabric = smoothstep(0.094, 0.115, uv.x) * (1.0 - smoothstep(0.305, 0.326, uv.x))
                * smoothstep(redTopSlope, redTopSlope + 0.055, uv.y);
  float clothWave = sin(t * 1.15 - uv.x * 16.0 + uv.y * 10.0) * 0.65
                  + sin(t * 2.10 + uv.x * 22.0) * 0.35;
  disp += vec2(clothWave * 0.0018, clothWave * 0.0008) * mFabric;

  vec3 col = texture2D(u_tex, clamp(uv + disp, 0.001, 0.999)).rgb;

  // Fabric fold light shading across red foreground cloth
  float foldLight = (clothWave * 0.5 + cos(t * 1.3 - uv.x * 18.0) * 0.5) * 0.08;
  col *= (1.0 + foldLight * mFabric);

  // Brazier Orange Illumination & Warm Stone Arch Bounce
  float dFire = length((uv - vec2(0.0625, 0.5660)) * vec2(1.0, 0.68));
  float firePulse = (fFire - 0.62) * 0.52;
  col += vec3(1.0, 0.55, 0.20) * exp(-dFire * 11.5) * (0.12 + firePulse * 0.52);
  col += vec3(0.62, 0.30, 0.08) * exp(-dFire * 4.5) * (0.045 + firePulse * 0.16);

  // 3. Drifting Night Clouds & Subtle Moonlight Atmospheric Scattering (y < 0.25, keep castle static)
  float skyMask = smoothstep(0.080, 0.145, uv.x) * (1.0 - smoothstep(0.240, 0.330, uv.y))
                * (1.0 - smoothstep(0.110, 0.135, uv.y) * smoothstep(0.860, 0.895, uv.x));
  if (skyMask > 0.005) {
    float c1 = fbm(vec2(uv.x * 3.4 - t * 0.011, uv.y * 6.2 + 0.4));
    float c2 = fbm(vec2(uv.x * 6.0 - t * 0.022, uv.y * 9.0 - 0.3));
    float wisp = smoothstep(0.45, 0.78, c1 * 0.6 + c2 * 0.4);
    float dMoon = length((uv - vec2(0.9576, 0.0579)) * vec2(1.78, 1.0));
    float moonPulse = 0.86 + 0.14 * sin(t * 0.42);
    col += vec3(0.11, 0.18, 0.27) * wisp * skyMask * 0.34;
    col += vec3(0.08, 0.14, 0.22) * exp(-dMoon * 3.2) * (moonPulse - 0.82);
  }

  // 4. Distant Medieval Castle Illuminated Windows & Mountain Mist (x: 0.865..0.995, y: 0.06..0.22)
  float castleWins = smoothstep(0.860, 0.880, uv.x) * smoothstep(0.065, 0.090, uv.y) * (1.0 - smoothstep(0.185, 0.210, uv.y));
  if (castleWins > 0.01) {
    float lum = smoothstep(0.46, 0.88, col.r - col.b * 0.25);
    float hearth = sin(t * 4.9 + uv.x * 165.0) * 0.5 + sin(t * 10.8 + uv.y * 125.0) * 0.5;
    col += vec3(0.32, 0.18, 0.04) * lum * castleWins * (0.45 + 0.55 * hearth);
  }

  float mtnMist = smoothstep(0.08, 0.18, uv.x) * (1.0 - smoothstep(0.14, 0.30, uv.y)) * 0.5
                + smoothstep(0.75, 0.88, uv.x) * smoothstep(0.16, 0.22, uv.y) * (1.0 - smoothstep(0.28, 0.36, uv.y));
  if (mtnMist > 0.005) {
    float fg = fbm(vec2(uv.x * 4.0 - t * 0.016, uv.y * 7.0));
    col += vec3(0.10, 0.17, 0.24) * smoothstep(0.45, 0.78, fg) * mtnMist * 0.22;
  }

  // Lower stone & mist ambience
  float lowMist = smoothstep(0.78, 0.87, uv.y) * (1.0 - smoothstep(0.89, 0.96, uv.y))
                * (smoothstep(0.32, 0.45, uv.x) + (1.0 - smoothstep(0.84, 0.96, uv.x)));
  if (lowMist > 0.005) {
    float lm = fbm(vec2(uv.x * 3.8 + t * 0.014, uv.y * 8.0));
    col += vec3(0.09, 0.14, 0.20) * smoothstep(0.48, 0.78, lm) * lowMist * 0.16;
  }

  // 5. Golden Panel Borders Sweeps, Corner Boost on Hover, & Central Vertical Divider Pulse
  float goldChroma = smoothstep(0.30, 0.72, col.r + col.g * 0.55 - col.b * 0.8);
  float sweepX = fract(t * 0.085) * 1.1 - 0.05;

  float panelLMask = smoothstep(0.118, 0.135, uv.x) * (1.0 - smoothstep(0.462, 0.478, uv.x))
                   * smoothstep(0.125, 0.160, uv.y) * (1.0 - smoothstep(0.822, 0.846, uv.y));
  float panelRMask = smoothstep(0.522, 0.538, uv.x) * (1.0 - smoothstep(0.865, 0.882, uv.x))
                   * smoothstep(0.125, 0.160, uv.y) * (1.0 - smoothstep(0.822, 0.846, uv.y));

  float edgeSweep = exp(-abs(uv.x - sweepX) * 14.0);
  col += vec3(0.10, 0.075, 0.035) * goldChroma * (panelLMask + panelRMask) * (edgeSweep * 0.18 + 0.02);
  col += vec3(0.12, 0.095, 0.045) * goldChroma * panelLMask * u_hoverL * 0.28;
  col += vec3(0.12, 0.095, 0.045) * goldChroma * panelRMask * u_hoverR * 0.28;

  // Vertical Central Hourglass Divider Pulse (x = 0.5005, y = 0.17..0.79)
  float divMask = exp(-abs(uv.x - 0.5005) * 95.0)
                * smoothstep(0.165, 0.195, uv.y) * (1.0 - smoothstep(0.775, 0.805, uv.y));
  float pulseWave = 0.5 + 0.5 * sin(uv.y * 18.0 - t * 2.2);
  col += vec3(0.12, 0.09, 0.04) * goldChroma * divMask * (0.10 + 0.22 * pulseWave);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

interface ScheduleLivingProps {
  stageRef: React.RefObject<HTMLDivElement | null>;
  hoverSideRef: React.MutableRefObject<0 | 1 | 2>;
}

export default function ScheduleLiving({ stageRef, hoverSideRef }: ScheduleLivingProps) {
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
                ? "/schedule/schedule-plate-ancient2-4k.webp"
                : window.innerWidth >= 640
                  ? "/schedule/schedule-plate-ancient2-2k.webp"
                  : "/schedule/schedule-plate-ancient2-mobile.webp";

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
      kind: "ember" | "mapSpark" | "dust";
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
    for (let i = 0; i < 8; i++) {
      particles.push({
        kind: "ember",
        x: 0.0625 + (Math.random() - 0.5) * 0.02,
        y: 0.55 - Math.random() * 0.16,
        vx: (Math.random() - 0.5) * 0.008,
        vy: -0.025 - Math.random() * 0.026,
        size: 1.0 + Math.random() * 1.4,
        alpha: 0.74,
        life: Math.random() * 3.0,
        maxLife: 2.2 + Math.random() * 1.8,
      });
    }
    for (let i = 0; i < 6; i++) {
      const rightSide = i >= 2;
      particles.push({
        kind: "mapSpark",
        x: rightSide ? 0.89 + Math.random() * 0.09 : 0.07 + Math.random() * 0.04,
        y: rightSide ? 0.54 + Math.random() * 0.17 : 0.37 + Math.random() * 0.07,
        vx: (Math.random() - 0.5) * 0.004,
        vy: -0.006 - Math.random() * 0.005,
        size: 1.1 + Math.random() * 1.2,
        alpha: 0.55,
        life: Math.random() * 3.5,
        maxLife: 3.0 + Math.random() * 2.0,
      });
    }
    for (let i = 0; i < 8; i++) {
      particles.push({
        kind: "dust",
        x: Math.random() > 0.5 ? 0.04 + Math.random() * 0.08 : 0.88 + Math.random() * 0.1,
        y: Math.random() * 0.85,
        vx: (Math.random() - 0.5) * 0.003,
        vy: -0.004 - Math.random() * 0.003,
        size: 1.0 + Math.random() * 1.1,
        alpha: 0.18 + Math.random() * 0.16,
        life: Math.random() * 6,
        maxLife: 6 + Math.random() * 4,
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
    let smoothHoverL = 0;
    let smoothHoverR = 0;

    const uTimeLoc = gl && prog ? gl.getUniformLocation(prog, "u_time") : null;
    const uHoverLLoc = gl && prog ? gl.getUniformLocation(prog, "u_hoverL") : null;
    const uHoverRLoc = gl && prog ? gl.getUniformLocation(prog, "u_hoverR") : null;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden || mq.matches) {
        lastTime = now;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;
      elapsed += dt;

      smoothHoverL += ((hoverSideRef.current === 1 ? 1 : 0) - smoothHoverL) * 0.1;
      smoothHoverR += ((hoverSideRef.current === 2 ? 1 : 0) - smoothHoverR) * 0.1;

      if (gl && prog && readyTex && uTimeLoc && uHoverLLoc && uHoverRLoc) {
        gl.viewport(0, 0, glCanvas.width, glCanvas.height);
        gl.useProgram(prog);
        gl.uniform1f(uTimeLoc, elapsed);
        gl.uniform1f(uHoverLLoc, smoothHoverL);
        gl.uniform1f(uHoverRLoc, smoothHoverR);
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
            if (p.kind === "ember") {
              p.x = 0.0625 + (Math.random() - 0.5) * 0.018;
              p.y = 0.55;
            } else if (p.kind === "mapSpark") {
              const rightSide = p.x > 0.5;
              p.x = rightSide ? 0.89 + Math.random() * 0.09 : 0.07 + Math.random() * 0.04;
              p.y = rightSide ? 0.55 + Math.random() * 0.16 : 0.37 + Math.random() * 0.06;
            } else {
              p.y = 0.84;
            }
          }

          const norm = p.life / p.maxLife;
          const env = Math.sin(norm * Math.PI);
          p.x += (p.vx + Math.sin(elapsed * 2.0 + p.y * 14.0) * 0.0015) * dt;
          p.y += p.vy * dt;

          const px = p.x * w;
          const py = p.y * h;
          const rad = (p.size * w) / 1400;

          if (p.kind === "ember") {
            ctx2d.fillStyle = `rgba(255, 140, 50, ${(p.alpha * env).toFixed(3)})`;
          } else if (p.kind === "mapSpark") {
            ctx2d.fillStyle = `rgba(139, 113, 61, ${(p.alpha * env * 0.58).toFixed(3)})`;
          } else {
            ctx2d.fillStyle = `rgba(233, 225, 207, ${(p.alpha * env).toFixed(3)})`;
          }
          ctx2d.beginPath();
          ctx2d.arc(px, py, rad, 0, Math.PI * 2);
          ctx2d.fill();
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
  }, [stageRef, hoverSideRef]);

  return (
    <>
      <canvas ref={glCanvasRef} className="schedule-live-canvas" aria-hidden="true" />
      <canvas ref={fxCanvasRef} className="schedule-live-canvas" aria-hidden="true" />
    </>
  );
}
