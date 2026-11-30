"use client";

import { useEffect, useRef } from "react";
import { detectMotionMode } from "../SmoothScroll";

/**
 * Brings the Concept 1 northern citadel hero photograph (/hero/castle.jpg) to life in photo coordinates:
 *
 *  - Wind in the pines: gentle sway and rustle across the evergreen slopes while the stone citadel,
 *    mountains, and parapet stay completely anchored.
 *  - Rolling valley mist & dusk clouds: subtle FBM churn in the silver-blue river mist and slow drift
 *    across the upper dusk cloud layer.
 *  - Parapet brazier (0.205, 0.610): irregular organic flame flicker, subtle heat shimmer directly
 *    above the fire, warm flickering glow onto the nearby battlements, and rising golden embers.
 */

const gust = (t: number) => 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.42) * Math.sin(t * 0.17 + 1.1), 2);
const flicker = (t: number) => 0.56 + 0.22 * Math.sin(t * 7.1) + 0.13 * Math.sin(t * 14.3 + 1.2) + 0.09 * Math.sin(t * 23.7 + 0.4);

const VERT = `
attribute vec2 p;
varying vec2 v_uv;
void main() { v_uv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision mediump float;
uniform sampler2D u_tex;
uniform float u_t;
uniform float u_g;
uniform float u_f;
varying vec2 v_uv;

float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++) { s += a * n(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return s;
}
float box(vec2 uv, vec4 r, float e) {
  return smoothstep(r.x - e, r.x + e, uv.x) * (1.0 - smoothstep(r.z - e, r.z + e, uv.x))
       * smoothstep(r.y - e, r.y + e, uv.y) * (1.0 - smoothstep(r.w - e, r.w + e, uv.y));
}

void main() {
  vec2 uv = v_uv;
  vec3 c0 = texture2D(u_tex, uv).rgb;
  float mx = max(c0.r, max(c0.g, c0.b)), mn = min(c0.r, min(c0.g, c0.b));
  float lum = dot(c0, vec3(0.299, 0.587, 0.114));
  float sat = (mx - mn) / (mx + 0.001);

  // Keep the northern citadel keep stationary
  float castle = box(uv, vec4(0.48, 0.05, 0.79, 0.45), 0.02);

  // Evergreen pine slopes (left edge, valley floor, and right cliff)
  float pineZone = max(
    max(box(uv, vec4(0.0, 0.40, 0.17, 0.65), 0.025), box(uv, vec4(0.24, 0.65, 0.70, 0.98), 0.03)),
    box(uv, vec4(0.70, 0.39, 1.0, 0.98), 0.03)
  );
  float fol = clamp(pineZone * (1.0 - smoothstep(0.32, 0.52, lum)), 0.0, 1.0) * (1.0 - castle);

  // Rolling mist across the river valley and mountain bases
  float valleyBox = box(uv, vec4(0.22, 0.52, 0.96, 0.88), 0.04);
  float fog = valleyBox * smoothstep(0.22, 0.52, lum) * (1.0 - smoothstep(0.18, 0.36, sat)) * (1.0 - castle);

  // Upper dusk clouds
  float sky = (1.0 - smoothstep(0.22, 0.38, uv.y)) * (1.0 - smoothstep(0.38, 0.68, lum)) * (1.0 - castle);

  // Brazier heat shimmer directly above the parapet fire (0.205, 0.605)
  vec2 heatD = (uv - vec2(0.205, 0.552)) / vec2(0.026, 0.075);
  float heatMask = exp(-dot(heatD, heatD) * 1.6) * smoothstep(0.63, 0.56, uv.y);

  float t = u_t, g = u_g, flk = u_f;
  vec2 dF = vec2(
    sin(t * 1.2 + uv.y * 14.0 + uv.x * 6.0) * 0.0009 + (n(uv * vec2(68.0, 44.0) + vec2(t * 2.0, t * 0.6)) - 0.5) * 0.0018,
    (n(uv * vec2(58.0, 38.0) + vec2(-t * 1.5, t * 1.0)) - 0.5) * 0.0009
  ) * (0.45 + g);
  vec2 q = uv * vec2(5.2, 8.2);
  vec2 dM = (vec2(fbm(q + vec2(t * 0.045, t * 0.01)), fbm(q + vec2(4.1 - t * 0.02, 1.9 + t * 0.03))) - 0.5) * (0.010 + 0.004 * g);
  vec2 dS = vec2((fbm(uv * vec2(4.5, 16.0) + vec2(t * 0.02, 0.0)) - 0.5) * 0.009, 0.0);
  vec2 dH = vec2(sin(uv.y * 110.0 - t * 9.0 + n(uv * 24.0 + t * 2.0) * 3.5), cos(uv.x * 120.0 - t * 6.0) * 0.4) * 0.0018 * heatMask * (0.65 + 0.5 * flk);

  vec2 sampleUv = clamp(uv + dF * fol + dM * fog + dS * sky + dH, vec2(0.001), vec2(0.999));
  vec3 c = texture2D(u_tex, sampleUv).rgb;

  // Soft light drifting through valley mist
  c += fog * (fbm(uv * vec2(3.2, 6.2) + vec2(-t * 0.025, t * 0.008)) - 0.45) * 0.065;

  // Brazier flame flicker & warm bounce onto the stone parapet
  vec2 flameD = (uv - vec2(0.205, 0.606)) / vec2(0.019, 0.045);
  float flameShape = exp(-dot(flameD, flameD) * 1.9);
  float tongue = fbm(vec2(uv.x * 48.0, uv.y * 32.0 + t * 5.0));
  c += vec3(1.0, 0.60, 0.18) * flameShape * (0.55 + 0.7 * tongue) * (0.65 + 0.55 * flk) * 0.28;

  vec2 stoneD = (uv - vec2(0.185, 0.655)) / vec2(0.11, 0.14);
  float stoneReach = exp(-dot(stoneD, stoneD) * 1.6) * box(uv, vec4(0.02, 0.56, 0.27, 0.82), 0.03);
  c += vec3(1.0, 0.56, 0.18) * stoneReach * (0.04 + (flk - 0.56) * 0.14) * (0.35 + 0.65 * lum);

  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

type Ember = { x: number; y: number; vx: number; vy: number; size: number; alpha: number; age: number; life: number; phase: number };

export default function LivingPhoto() {
  const glRef = useRef<HTMLCanvasElement>(null);
  const fxRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const glCanvas = glRef.current, fxCanvas = fxRef.current;
    const frame = glCanvas?.parentElement;
    if (!glCanvas || !fxCanvas || !frame) return;
    const mode = detectMotionMode();
    if (mode === "reduced") return;
    const lite = mode === "lite";

    const html = document.documentElement;
    const ctx2d = fxCanvas.getContext("2d");
    let W = 0, H = 0, dpr = 1, texW = 1200;
    let visible = true, disposed = false, raf = 0, last = performance.now(), spawnAcc = 0;
    const embers: Ember[] = [];
    const mobile = window.matchMedia("(max-width: 1023px)").matches;
    const maxEmbers = mobile || lite ? 5 : 11;

    // ---------- WebGL ----------
    const gl = glCanvas.getContext("webgl", { alpha: false, antialias: false, premultipliedAlpha: false, powerPreference: "low-power" });
    let uT: WebGLUniformLocation | null = null, uG: WebGLUniformLocation | null = null, uF: WebGLUniformLocation | null = null;
    let glReady = false;
    let vs: WebGLShader | null = null, fs: WebGLShader | null = null, prog: WebGLProgram | null = null;
    let buf: WebGLBuffer | null = null, tex: WebGLTexture | null = null;
    const photo = frame.querySelector("img");
    let onPhotoLoad: (() => void) | null = null;

    const onContextLost = (e: Event) => {
      e.preventDefault();
      glReady = false;
      glCanvas.classList.remove("is-live");
    };
    glCanvas.addEventListener("webglcontextlost", onContextLost);

    const draw = (t: number) => {
      if (!gl || !glReady || gl.isContextLost()) return;
      gl.uniform1f(uT, t);
      gl.uniform1f(uG, gust(t));
      gl.uniform1f(uF, flicker(t));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const resize = () => {
      W = frame.offsetWidth;
      H = frame.offsetHeight;
      if (!W || !H) return;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      fxCanvas.width = Math.round(W * dpr);
      fxCanvas.height = Math.round(H * dpr);
      const s = Math.min(lite ? 0.75 : dpr, texW / Math.max(1, W));
      glCanvas.width = Math.round(W * s);
      glCanvas.height = Math.round(H * s);
      if (gl && !gl.isContextLost()) {
        gl.viewport(0, 0, glCanvas.width, glCanvas.height);
        draw(performance.now() / 1000);
      }
    };

    if (gl && !gl.isContextLost()) {
      const sh = (type: number, src: string) => {
        const s = gl.createShader(type);
        if (!s) return null;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (gl.getShaderParameter(s, gl.COMPILE_STATUS)) return s;
        gl.deleteShader(s);
        return null;
      };
      vs = sh(gl.VERTEX_SHADER, VERT);
      fs = sh(gl.FRAGMENT_SHADER, FRAG);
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
        uG = gl.getUniformLocation(prog, "u_g");
        uF = gl.getUniformLocation(prog, "u_f");

        onPhotoLoad = () => {
          const src = photo?.currentSrc || photo?.src;
          if (!src || disposed || gl.isContextLost()) return;
          const img = new Image();
          img.decoding = "async";
          img.onload = () => {
            if (disposed || gl.isContextLost()) return;
            texW = img.naturalWidth || 1200;
            tex = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
            glReady = true;
            resize();
            draw(performance.now() / 1000);
            if (!gl.isContextLost()) glCanvas.classList.add("is-live");
          };
          img.src = src;
        };
        if (photo?.complete && photo.naturalWidth) onPhotoLoad();
        else if (photo) photo.addEventListener("load", onPhotoLoad, { once: true });
      }
    }

    // ---------- Rising brazier embers ----------
    const spawn = () => {
      embers.push({
        x: 0.197 + Math.random() * 0.016,
        y: 0.592 + Math.random() * 0.024,
        vx: (Math.random() - 0.3) * 0.008,
        vy: -0.025 - Math.random() * 0.03,
        size: 1.1 + Math.random() * 1.7,
        alpha: 0.72 + Math.random() * 0.28,
        age: 0,
        life: 2.0 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
      });
    };

    const drawEmbers = (dt: number, t: number) => {
      if (!ctx2d || !W || !H) return;
      const g = gust(t);
      spawnAcc += dt * (mobile || lite ? 2.2 : 4.2);
      while (spawnAcc > 1) {
        spawnAcc -= 1;
        if (embers.length < maxEmbers) spawn();
      }
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx2d.clearRect(0, 0, W, H);
      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i];
        e.age += dt;
        if (e.age >= e.life) {
          embers.splice(i, 1);
          continue;
        }
        e.x += (e.vx + g * 0.004 + Math.sin(t * 3.2 + e.phase) * 0.005) * dt;
        e.y += e.vy * dt;
        const frac = e.age / e.life;
        const fade = Math.min(1, e.age / 0.2) * (1 - frac * frac);
        const twinkle = 0.65 + 0.35 * Math.sin(t * 15 + e.phase);
        ctx2d.save();
        ctx2d.globalAlpha = e.alpha * fade * twinkle;
        ctx2d.fillStyle = frac < 0.45 ? "#ffd47e" : "#e87828";
        ctx2d.shadowColor = "rgba(255, 148, 48, 0.8)";
        ctx2d.shadowBlur = e.size * 3.2;
        ctx2d.beginPath();
        ctx2d.arc(e.x * W, e.y * H, e.size * (1 - frac * 0.35), 0, Math.PI * 2);
        ctx2d.fill();
        ctx2d.restore();
      }
    };

    const frameLoop = (now: number) => {
      raf = requestAnimationFrame(frameLoop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible || document.hidden || html.dataset.realm) return;
      const t = now / 1000;
      draw(t);
      drawEmbers(dt, t);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(frame);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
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
      // Delete GL objects instead of calling loseContext(), which permanently poisons the canvas across React Strict Mode remounts.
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
      <canvas ref={glRef} className="living-photo" aria-hidden="true" />
      <canvas ref={fxRef} className="living-leaves" aria-hidden="true" />
    </>
  );
}
