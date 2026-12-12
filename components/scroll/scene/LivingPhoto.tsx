"use client";

import { useEffect, useRef } from "react";
import { detectMotionMode } from "../SmoothScroll";

/**
 * Brings the Concept 1 northern citadel hero photograph (/hero/castle.jpg) to life in photo coordinates:
 *
 *  - Wind-driven pines: localized branch-tip sway across evergreen slopes (trunks & ground stay still).
 *  - Volumetric mountain & valley fog: animated mist in the left mountains, around the castle's rocky
 *    foundation, and rolling slowly across the river valley.
 *  - Flowing valley river: exact curve-matched mask along the meandering river with directional water
 *    flow, ripples, and subtle silver reflections (surrounding banks & forest remain stationary).
 *  - Moving sky clouds & twilight light: two-speed cloud drift and gentle atmospheric light breathing
 *    behind the citadel and mountain ridges.
 *  - Live parapet brazier (0.205, 0.606): irregular flame flicker, heat shimmer above the flames,
 *    warm firelight bouncing onto the stone battlements, and rising golden embers.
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

// Closest point info on segment a->b: returns (distance, local t 0..1)
vec2 segDist(vec2 p, vec2 a, vec2 b) {
  vec2 ab = b - a;
  float l2 = dot(ab, ab);
  float u = clamp(dot(p - a, ab) / max(l2, 0.00001), 0.0, 1.0);
  return vec2(length(p - (a + ab * u)), u);
}

// Winding valley river mask & tangent flow vector
void riverInfo(vec2 uv, out float mask, out vec2 flowDir) {
  vec2 pts[8];
  pts[0] = vec2(0.340, 0.618);
  pts[1] = vec2(0.382, 0.635);
  pts[2] = vec2(0.320, 0.660);
  pts[3] = vec2(0.372, 0.692);
  pts[4] = vec2(0.338, 0.715);
  pts[5] = vec2(0.480, 0.752);
  pts[6] = vec2(0.452, 0.788);
  pts[7] = vec2(0.528, 0.835);

  float minD = 9.0;
  vec2 bestDir = vec2(0.0, 1.0);
  for (int i = 0; i < 7; i++) {
    vec2 sd = segDist(uv, pts[i], pts[i + 1]);
    if (sd.x < minD) {
      minD = sd.x;
      bestDir = normalize(pts[i + 1] - pts[i]);
    }
  }
  float width = mix(0.0085, 0.023, clamp((uv.y - 0.615) / 0.22, 0.0, 1.0));
  mask = 1.0 - smoothstep(width * 0.55, width * 1.35, minD);
  flowDir = bestDir;
}

void main() {
  vec2 uv = v_uv;
  vec3 c0 = texture2D(u_tex, uv).rgb;
  float mx = max(c0.r, max(c0.g, c0.b)), mn = min(c0.r, min(c0.g, c0.b));
  float lum = dot(c0, vec3(0.299, 0.587, 0.114));
  float sat = (mx - mn) / (mx + 0.001);

  // Keep the castle architecture anchored
  float castle = box(uv, vec4(0.48, 0.05, 0.79, 0.45), 0.02);

  // 1. Pine slopes: branch sway weighted upward away from lower trunks
  float pineZone = max(
    max(box(uv, vec4(0.0, 0.40, 0.16, 0.65), 0.025), box(uv, vec4(0.24, 0.68, 0.70, 0.98), 0.03)),
    box(uv, vec4(0.70, 0.40, 1.0, 0.98), 0.03)
  );
  float branchCrown = smoothstep(0.95, 0.44, uv.y);
  float fol = clamp(pineZone * (1.0 - smoothstep(0.28, 0.48, lum)) * (0.45 + 0.55 * branchCrown), 0.0, 1.0) * (1.0 - castle);

  // 2. Multi-zone mountain & valley fog (left mountains, castle rocky foundation, and river valley)
  float leftMtFog = box(uv, vec4(0.02, 0.26, 0.44, 0.54), 0.04) * smoothstep(0.22, 0.50, lum) * (1.0 - smoothstep(0.16, 0.34, sat));
  float castleBaseFog = box(uv, vec4(0.44, 0.40, 0.84, 0.57), 0.035) * smoothstep(0.18, 0.46, lum) * (1.0 - smoothstep(0.16, 0.34, sat));
  float valleyFog = box(uv, vec4(0.22, 0.52, 0.96, 0.88), 0.04) * smoothstep(0.20, 0.50, lum) * (1.0 - smoothstep(0.18, 0.36, sat));
  float fog = clamp(max(leftMtFog * 0.85, max(castleBaseFog, valleyFog)), 0.0, 1.0) * (1.0 - castle);

  // 3. Upper sky clouds (two-speed layers, masked cleanly around citadel towers & snowy peaks)
  float cloudNear = (1.0 - smoothstep(0.12, 0.28, uv.y)) * (1.0 - smoothstep(0.36, 0.64, lum)) * (1.0 - castle);
  float cloudFar = smoothstep(0.14, 0.24, uv.y) * (1.0 - smoothstep(0.28, 0.40, uv.y)) * (1.0 - smoothstep(0.36, 0.66, lum)) * (1.0 - castle);

  // 4. Exact river curve mask (water pixels only — bright/cool reflectance along the riverbed)
  float rCurve;
  vec2 rDir;
  riverInfo(uv, rCurve, rDir);
  float waterTone = smoothstep(0.13, 0.27, lum) * smoothstep(-0.02, 0.04, c0.b - c0.r);
  float river = clamp(rCurve * waterTone, 0.0, 1.0);

  // 5. Brazier heat shimmer directly above the parapet fire (0.205, 0.606)
  vec2 heatD = (uv - vec2(0.205, 0.548)) / vec2(0.025, 0.075);
  float heatMask = exp(-dot(heatD, heatD) * 1.6) * smoothstep(0.63, 0.555, uv.y);

  float t = u_t, g = u_g, flk = u_f;
  vec2 dF = vec2(
    sin(t * 1.15 + uv.y * 15.0 + uv.x * 6.0) * 0.0008 + (n(uv * vec2(72.0, 46.0) + vec2(t * 1.9, t * 0.6)) - 0.5) * 0.0016,
    (n(uv * vec2(60.0, 38.0) + vec2(-t * 1.4, t * 0.9)) - 0.5) * 0.0008
  ) * (0.45 + g);
  vec2 q = uv * vec2(5.2, 8.2);
  vec2 dM = (vec2(fbm(q + vec2(t * 0.045, t * 0.01)), fbm(q + vec2(4.1 - t * 0.02, 1.9 + t * 0.03))) - 0.5) * (0.010 + 0.004 * g);
  vec2 dS = vec2((fbm(uv * vec2(4.2, 15.0) + vec2(t * 0.022, 0.0)) - 0.5) * 0.011, 0.0) * cloudNear
          + vec2((fbm(uv * vec2(5.5, 18.0) + vec2(t * 0.011, 0.0)) - 0.5) * 0.007, 0.0) * cloudFar;
  vec2 dH = vec2(sin(uv.y * 112.0 - t * 9.2 + n(uv * 24.0 + t * 2.0) * 3.5), cos(uv.x * 120.0 - t * 6.0) * 0.4) * 0.0018 * heatMask * (0.65 + 0.5 * flk);

  // Flowing river UV displacement along tangent
  float rWave = fbm(uv * vec2(95.0, 145.0) - rDir * t * 0.55) - 0.5;
  vec2 dR = (rDir * 0.0032 + vec2(-rDir.y, rDir.x) * rWave * 0.0042) * river;

  vec2 sampleUv = clamp(uv + dF * fol + dM * fog + dS + dH + dR, vec2(0.001), vec2(0.999));
  vec3 c = texture2D(u_tex, sampleUv).rgb;

  // Moving silver reflections along the river surface
  float glint = smoothstep(0.56, 0.86, n(uv * vec2(120.0, 180.0) - rDir * t * 0.72));
  c += vec3(0.58, 0.68, 0.82) * river * glint * 0.11;

  // Soft light drifting through valley & mountain mist
  c += fog * (fbm(uv * vec2(3.2, 6.2) + vec2(-t * 0.025, t * 0.008)) - 0.45) * 0.065;

  // Subtle twilight glow breathing behind the castle & right peaks (no sudden flashes)
  vec2 twiD = (uv - vec2(0.75, 0.28)) / vec2(0.22, 0.16);
  float twi = exp(-dot(twiD, twiD) * 1.4) * (1.0 - castle) * smoothstep(0.20, 0.58, lum);
  c += vec3(0.86, 0.66, 0.36) * twi * (0.5 + 0.5 * sin(t * 0.21 + 0.4)) * 0.045;

  // Brazier flame flicker & warm bounce onto the stone parapet wall
  vec2 flameD = (uv - vec2(0.205, 0.606)) / vec2(0.019, 0.045);
  float flameShape = exp(-dot(flameD, flameD) * 1.9);
  float tongue = fbm(vec2(uv.x * 48.0, uv.y * 32.0 + t * 5.0));
  c += vec3(1.0, 0.60, 0.18) * flameShape * (0.55 + 0.7 * tongue) * (0.65 + 0.55 * flk) * 0.28;

  vec2 stoneD = (uv - vec2(0.185, 0.655)) / vec2(0.125, 0.155);
  float stoneReach = exp(-dot(stoneD, stoneD) * 1.5) * box(uv, vec4(0.01, 0.55, 0.27, 0.85), 0.03);
  c += vec3(1.0, 0.56, 0.18) * stoneReach * (0.042 + (flk - 0.56) * 0.15) * (0.35 + 0.65 * lum);

  // Per-window candlelight blinking directly on the actual painted castle windows (zero extra overlays)
  float winWarm = smoothstep(0.16, 0.34, c0.r - c0.b) * smoothstep(0.42, 0.68, c0.r) * smoothstep(0.28, 0.52, c0.g);
  // The yellow sunset behind the right turrets is as warm as a lit window: leave it out, or it blinks in squares
  float sunset = smoothstep(0.694, 0.702, uv.x) * (1.0 - smoothstep(0.332, 0.342, uv.y));
  float winMask = castle * winWarm * (1.0 - sunset);
  vec2 winCell = floor(uv * vec2(88.0, 64.0));
  float seed = h(winCell);
  float speed = 1.1 + seed * 2.2;
  float phase = seed * 6.28318;
  // Irregular candlelight rhythm: gentle wave + occasional deeper dim/blink on select chambers
  float candle = 0.5 + 0.5 * sin(t * speed + phase) * cos(t * (speed * 0.43) + phase * 1.7);
  float blinkDip = smoothstep(0.72, 0.96, sin(t * (0.55 + seed * 0.8) + seed * 19.0));
  float winMod = mix(1.28, 0.32, blinkDip) * (0.78 + 0.42 * candle);
  // Modulate luminance of the actual painted window pixels + add a soft golden micro-bloom
  c = mix(c, c * winMod + vec3(0.24, 0.14, 0.04) * (1.0 - blinkDip) * candle, winMask);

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
    let visible = false, disposed = false, raf = 0, last = 0, spawnAcc = 0;
    const embers: Ember[] = [];
    const mobile = window.matchMedia("(max-width: 1023px)").matches;
    const maxEmbers = mobile || lite ? 5 : 12;

    // ---------- WebGL ----------
    // Phones keep the castle photo and embers without running a second full-scene render.
    const gl = mobile ? null : glCanvas.getContext("webgl", { alpha: false, antialias: false, premultipliedAlpha: false, powerPreference: "low-power" });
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
      dpr = mobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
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
      spawnAcc += dt * (mobile || lite ? 2.2 : 4.4);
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
      // ~30 frames a second is plenty for drifting mist and swaying pines
      if (now - last < (mobile ? 40 : 30)) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      draw(t);
      drawEmbers(dt, t);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(frame);
    const sync = () => {
      const active = visible && !document.hidden && !html.dataset.realm;
      if (active && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frameLoop);
      } else if (!active && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(frame);
    const realmObserver = new MutationObserver(sync);
    realmObserver.observe(html, { attributeFilter: ["data-realm"] });
    document.addEventListener("visibilitychange", sync);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      realmObserver.disconnect();
      document.removeEventListener("visibilitychange", sync);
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
