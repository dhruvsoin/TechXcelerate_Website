"use client";

import { useEffect, useRef } from "react";
import { detectMotionMode } from "../SmoothScroll";

/**
 * Brings Chapter II's panoramic wallpaper (/images/the-ascent.webp) to life in photo UV space:
 *
 *  - Brazier fire (left arch, ~0.092, 0.63): irregular layered FBM flame flicker, rising heat
 *    shimmer immediately above the flame, and synchronized warm bounce light on nearby pillars.
 *  - Direwolf banners (left arch & far-right bridge): pinned top anchors with wind-driven cloth
 *    billowing and subtle fold shading on the lower fabric.
 *  - Dynamic sky & sunset: ultra-slow cloud drift in the upper sky and subtle volumetric gold
 *    light intensity modulation near the distant sunset.
 *  - Valley mist: gentle rolling churn inside the painted valley fog.
 *  - 2D canvas particles: rising golden-orange brazier embers and sparse sunlit foreground dust.
 *
 * Skipped for reduced motion; lighter resolution and particle budgets on mobile/lite devices;
 * paused automatically whenever Chapter II is off-screen or the tab is hidden.
 */

const flicker = (t: number) =>
  0.55 +
  0.22 * Math.sin(t * 7.3) +
  0.14 * Math.sin(t * 13.7 + 1.4) +
  0.09 * Math.sin(t * 23.1 + 0.6);

const VERT = `
attribute vec2 p;
varying vec2 v_uv;
void main() {
  v_uv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const FRAG = `
precision mediump float;
uniform sampler2D u_tex;
uniform float u_t;
uniform float u_flicker;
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
  for (int i = 0; i < 3; i++) {
    s += a * noise(p);
    p = p * 2.04 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return s;
}

float box(vec2 uv, vec4 r, float e) {
  return smoothstep(r.x - e, r.x + e, uv.x) * (1.0 - smoothstep(r.z - e, r.z + e, uv.x))
       * smoothstep(r.y - e, r.y + e, uv.y) * (1.0 - smoothstep(r.w - e, r.w + e, uv.y));
}

void main() {
  vec2 uv = v_uv;
  float t = u_t;
  float flk = u_flicker;

  // ---------- 1. Cloth deformation on the two direwolf banners (upper anchors stay pinned) ----------
  // Left arch banner: u 0.128..0.228, v 0.115..0.648 (top rod angled slightly along arch perspective)
  float leftRodY = mix(0.118, 0.180, clamp((uv.x - 0.135) / 0.092, 0.0, 1.0));
  float leftBanner = box(uv, vec4(0.132, 0.118, 0.224, 0.645), 0.014);
  float leftWeight = smoothstep(leftRodY + 0.03, leftRodY + 0.18, uv.y);
  float leftWave = sin(t * 1.45 - uv.y * 13.0 + uv.x * 8.0) * 0.0042
                 + (noise(vec2(uv.x * 10.0 - t * 0.45, uv.y * 8.0 - t * 0.9)) - 0.5) * 0.0048;

  // Right bridge banner: u 0.902..0.978, v 0.580..0.935
  float rightBanner = box(uv, vec4(0.904, 0.585, 0.974, 0.935), 0.012);
  float rightWeight = smoothstep(0.595, 0.680, uv.y);
  float rightWave = sin(t * 1.65 - uv.y * 15.0 + 1.8) * 0.0032
                  + (noise(vec2(uv.x * 12.0 - t * 0.5, uv.y * 9.0 - t * 1.0)) - 0.5) * 0.0036;

  vec2 dCloth = vec2(leftBanner * leftWeight * leftWave + rightBanner * rightWeight * rightWave,
                     (leftBanner * leftWeight * leftWave * 0.22) + (rightBanner * rightWeight * rightWave * 0.18));

  // ---------- 2. Brazier heat shimmer directly above the left flame ----------
  vec2 heatDelta = (uv - vec2(0.094, 0.545)) / vec2(0.032, 0.105);
  float heatMask = exp(-dot(heatDelta, heatDelta) * 1.4) * smoothstep(0.66, 0.56, uv.y);
  vec2 dHeat = vec2(
    sin(uv.y * 95.0 - t * 9.5 + noise(uv * 22.0 + t * 2.0) * 4.0),
    cos(uv.x * 110.0 - t * 6.5) * 0.45
  ) * 0.0022 * heatMask * (0.65 + 0.5 * flk);

  // ---------- 3. Slow sky cloud drift & painted valley mist churn ----------
  vec3 cBase = texture2D(u_tex, uv).rgb;
  float lum = dot(cBase, vec3(0.299, 0.587, 0.114));
  float mx = max(cBase.r, max(cBase.g, cBase.b));
  float mn = min(cBase.r, min(cBase.g, cBase.b));
  float sat = (mx - mn) / (mx + 0.001);

  float skyZone = (1.0 - smoothstep(0.32, 0.44, uv.y)) * smoothstep(0.29, 0.36, uv.x);
  float cloudMask = skyZone * (1.0 - smoothstep(0.45, 0.72, lum));
  vec2 dSky = vec2((fbm(uv * vec2(4.0, 8.0) + vec2(t * 0.016, 0.0)) - 0.5) * 0.009, 0.0) * cloudMask;

  float valleyZone = box(uv, vec4(0.26, 0.54, 0.99, 0.88), 0.04);
  float mistMask = valleyZone * smoothstep(0.22, 0.55, lum) * (1.0 - smoothstep(0.22, 0.42, sat));
  vec2 q = uv * vec2(5.5, 9.0);
  vec2 dMist = (vec2(fbm(q + vec2(t * 0.035, 0.008 * t)), fbm(q + vec2(3.7 - t * 0.018, 2.1))) - 0.5) * 0.0085 * mistMask;

  // Sample final deformed photo
  vec2 sampleUv = clamp(uv + dCloth + dHeat + dSky + dMist, vec2(0.001), vec2(0.999));
  vec3 c = texture2D(u_tex, sampleUv).rgb;

  // ---------- 4. Cloth fold highlight/shadow modulation ----------
  float leftFold = leftBanner * leftWeight * sin(t * 1.45 - uv.y * 13.0 + uv.x * 8.0) * 0.035;
  float rightFold = rightBanner * rightWeight * sin(t * 1.65 - uv.y * 15.0 + 1.8) * 0.03;
  c *= 1.0 + leftFold + rightFold;

  // ---------- 5. Brazier flame flicker + warm stone bounce light ----------
  vec2 flameDelta = (uv - vec2(0.093, 0.625)) / vec2(0.022, 0.068);
  float flameShape = exp(-dot(flameDelta, flameDelta) * 1.8);
  float tongue = fbm(vec2(uv.x * 46.0, uv.y * 28.0 + t * 5.2));
  float flameFlick = flameShape * (0.55 + 0.75 * tongue) * (0.65 + 0.55 * flk);
  c += vec3(1.0, 0.58, 0.18) * flameFlick * 0.34;
  c += vec3(1.0, 0.84, 0.48) * smoothstep(0.35, 0.78, flameShape * tongue) * flk * 0.16;

  // Warm radial bounce onto nearby left pillar, inner column, and stone balustrade
  vec2 glowD = (uv - vec2(0.095, 0.66)) / vec2(0.145, 0.28);
  float stoneReach = exp(-dot(glowD, glowD) * 1.55) * box(uv, vec4(0.0, 0.18, 0.34, 0.98), 0.04);
  // Modulate slightly by original warm luminance so shadowed crevices catch less bounce
  float pulse = (flk - 0.55) * 0.45;
  c += vec3(1.0, 0.54, 0.18) * stoneReach * (0.06 + pulse * 0.12) * (0.4 + 0.6 * lum);

  // ---------- 6. Subtle sunset golden intensity breathing ----------
  vec2 sunD = (uv - vec2(0.92, 0.35)) / vec2(0.28, 0.24);
  float sunGlow = exp(-dot(sunD, sunD) * 1.35) * (0.5 + 0.5 * sin(t * 0.18 + 0.6));
  c += vec3(0.95, 0.68, 0.34) * sunGlow * 0.055 * smoothstep(0.25, 0.75, lum);

  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

type Ember = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  age: number;
  life: number;
  phase: number;
};

type DustMote = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  age: number;
  life: number;
  phase: number;
};

export default function LivingAscent() {
  const glRef = useRef<HTMLCanvasElement>(null);
  const fxRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const glCanvas = glRef.current;
    const fxCanvas = fxRef.current;
    const frame = glCanvas?.parentElement;
    if (!glCanvas || !fxCanvas || !frame) return;

    const mode = detectMotionMode();
    if (mode === "reduced") return;
    const lite = mode === "lite";
    const mobile = window.matchMedia("(max-width: 1023px)").matches;

    const ctx2d = fxCanvas.getContext("2d");
    let W = 0;
    let H = 0;
    let dpr = 1;
    let texW = 1024;
    let visible = false;
    let disposed = false;
    let raf = 0;
    let last = performance.now();
    let emberAcc = 0;

    const maxEmbers = mobile || lite ? 7 : 14;
    const maxDust = mobile || lite ? 5 : 10;
    const embers: Ember[] = [];
    const dust: DustMote[] = [];

    // Seed subtle foreground dust motes near the stone arch / balcony
    for (let i = 0; i < maxDust; i++) {
      dust.push({
        x: 0.02 + Math.random() * 0.36,
        y: 0.2 + Math.random() * 0.65,
        vx: (Math.random() - 0.3) * 0.005,
        vy: -0.003 - Math.random() * 0.005,
        size: 1.1 + Math.random() * 1.5,
        age: Math.random() * 10,
        life: 9 + Math.random() * 7,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // ---------- WebGL pass ----------
    const gl = glCanvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      premultipliedAlpha: false,
      powerPreference: "low-power",
    });

    let uT: WebGLUniformLocation | null = null;
    let uFlicker: WebGLUniformLocation | null = null;
    let glReady = false;
    let vs: WebGLShader | null = null;
    let fs: WebGLShader | null = null;
    let prog: WebGLProgram | null = null;
    let buf: WebGLBuffer | null = null;
    let tex: WebGLTexture | null = null;

    const photo = frame.querySelector("img");
    let onPhotoLoad: (() => void) | null = null;

    const onContextLost = (e: Event) => {
      e.preventDefault();
      glReady = false;
      glCanvas.classList.remove("is-live");
    };
    glCanvas.addEventListener("webglcontextlost", onContextLost);

    const drawGL = (t: number) => {
      if (!gl || !glReady || gl.isContextLost()) return;
      gl.uniform1f(uT, t);
      gl.uniform1f(uFlicker, flicker(t));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const resize = () => {
      W = frame.offsetWidth;
      H = frame.offsetHeight;
      if (!W || !H) return;
      dpr = Math.min(window.devicePixelRatio || 1, lite || mobile ? 1 : 1.5);
      fxCanvas.width = Math.round(W * dpr);
      fxCanvas.height = Math.round(H * dpr);

      const s = Math.min(lite ? 0.75 : dpr, Math.max(1, texW) / Math.max(1, W));
      glCanvas.width = Math.max(1, Math.round(W * s));
      glCanvas.height = Math.max(1, Math.round(H * s));
      if (gl && !gl.isContextLost()) {
        gl.viewport(0, 0, glCanvas.width, glCanvas.height);
        drawGL(performance.now() / 1000);
      }
    };

    if (gl && !gl.isContextLost()) {
      const compile = (type: number, src: string) => {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, src);
        gl.compileShader(shader);
        if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
        gl.deleteShader(shader);
        return null;
      };

      vs = compile(gl.VERTEX_SHADER, VERT);
      fs = compile(gl.FRAGMENT_SHADER, FRAG);
      prog = gl.createProgram();
      if (vs && fs && prog) {
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
      }

      if (vs && fs && prog && gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.useProgram(prog);
        buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, "p");
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        uT = gl.getUniformLocation(prog, "u_t");
        uFlicker = gl.getUniformLocation(prog, "u_flicker");

        onPhotoLoad = () => {
          const src = photo?.currentSrc || photo?.src;
          if (!src || disposed || gl.isContextLost()) return;
          const img = new Image();
          img.decoding = "async";
          img.onload = () => {
            if (disposed || gl.isContextLost()) return;
            texW = img.naturalWidth || 1024;
            tex = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
            glReady = true;
            resize();
            drawGL(performance.now() / 1000);
            if (!gl.isContextLost()) glCanvas.classList.add("is-live");
          };
          img.src = src;
        };

        if (photo?.complete && photo.naturalWidth) onPhotoLoad();
        else if (photo) photo.addEventListener("load", onPhotoLoad, { once: true });
      }
    }

    // ---------- 2D particles: rising brazier embers & foreground dust ----------
    const spawnEmber = () => {
      embers.push({
        x: 0.082 + Math.random() * 0.022,
        y: 0.61 + Math.random() * 0.035,
        vx: (0.002 + Math.random() * 0.01) * (Math.random() > 0.25 ? 1 : -0.5),
        vy: -0.028 - Math.random() * 0.035,
        size: 1.1 + Math.random() * 1.9,
        alpha: 0.7 + Math.random() * 0.3,
        age: 0,
        life: 2.2 + Math.random() * 2.4,
        phase: Math.random() * Math.PI * 2,
      });
    };

    const drawParticles = (dt: number, t: number) => {
      if (!ctx2d || !W || !H) return;
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx2d.clearRect(0, 0, W, H);

      emberAcc += dt * (mobile || lite ? 2.4 : 4.6);
      while (emberAcc >= 1) {
        emberAcc -= 1;
        if (embers.length < maxEmbers) spawnEmber();
      }

      // Embers rising from the brazier
      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i];
        e.age += dt;
        if (e.age >= e.life) {
          embers.splice(i, 1);
          continue;
        }
        e.x += (e.vx + Math.sin(t * 3.1 + e.phase) * 0.006) * dt;
        e.y += e.vy * dt;
        const lifeFrac = e.age / e.life;
        const fade = Math.min(1, e.age / 0.25) * (1 - lifeFrac * lifeFrac);
        const twinkle = 0.65 + 0.35 * Math.sin(t * 14 + e.phase);
        const px = e.x * W;
        const py = e.y * H;

        ctx2d.save();
        ctx2d.globalAlpha = e.alpha * fade * twinkle;
        ctx2d.fillStyle = lifeFrac < 0.45 ? "#ffd47e" : "#e87828";
        ctx2d.shadowColor = "rgba(255, 148, 48, 0.85)";
        ctx2d.shadowBlur = e.size * 3.5;
        ctx2d.beginPath();
        ctx2d.arc(px, py, e.size * (1 - lifeFrac * 0.35), 0, Math.PI * 2);
        ctx2d.fill();
        ctx2d.restore();
      }

      // Subtle foreground dust near stone arch
      for (let i = 0; i < dust.length; i++) {
        const d = dust[i];
        d.age += dt;
        if (d.age >= d.life) {
          d.age = 0;
          d.x = 0.02 + Math.random() * 0.36;
          d.y = 0.25 + Math.random() * 0.6;
        }
        d.x += (d.vx + Math.cos(t * 0.8 + d.phase) * 0.0018) * dt;
        d.y += d.vy * dt;
        const fade = Math.sin((d.age / d.life) * Math.PI);
        ctx2d.save();
        ctx2d.globalAlpha = 0.28 * fade;
        ctx2d.fillStyle = "#efe2c6";
        ctx2d.beginPath();
        ctx2d.arc(d.x * W, d.y * H, d.size, 0, Math.PI * 2);
        ctx2d.fill();
        ctx2d.restore();
      }
    };

    const frameLoop = (now: number) => {
      raf = requestAnimationFrame(frameLoop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible || document.hidden) return;
      const t = now / 1000;
      drawGL(t);
      drawParticles(dt, t);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(frame);
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { rootMargin: "120px 0px" }
    );
    io.observe(frame);
    raf = requestAnimationFrame(frameLoop);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      glCanvas.removeEventListener("webglcontextlost", onContextLost);
      if (photo && onPhotoLoad) photo.removeEventListener("load", onPhotoLoad);
      glCanvas.classList.remove("is-live");
      // Delete GL resources instead of calling loseContext(), keeping the canvas healthy across Strict Mode remounts.
      if (gl && !gl.isContextLost()) {
        if (tex) gl.deleteTexture(tex);
        if (buf) gl.deleteBuffer(buf);
        if (prog) gl.deleteProgram(prog);
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
      }
    };
  }, []);

  return (
    <>
      <canvas ref={glRef} className="ascent-living-photo" aria-hidden="true" />
      <canvas ref={fxRef} className="ascent-living-fx" aria-hidden="true" />
    </>
  );
}
