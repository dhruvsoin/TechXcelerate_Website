"use client";

import React, { useEffect, useRef, useState } from "react";
import { BANNER_ASPECT_RATIO, BANNER_HEIGHT_PCT, BANNER_WIDTH_PCT, type SevenBannerSpec } from "@/content/seven-banners";
import { BannerEmblemSvg, buildEmblemSvgMarkup } from "./BannerEmblems";

const CLOTH_VERT = `
  attribute vec2 aPos;
  attribute vec2 aUv;

  uniform float uTime;
  uniform float uAmpX;
  uniform float uAmpZ;
  uniform float uFreq;
  uniform float uSpeed;
  uniform float uPhase;
  uniform float uGravity;

  varying vec2 vUv;
  varying float vShade;
  varying float vWeight;

  void main() {
    vUv = aUv;
    // Pin top mounting border rigidly to golden banner rod
    float w = pow(clamp((aUv.y - 0.032) / 0.968, 0.0, 1.0), 1.38);
    vWeight = w;

    float t = uTime * uSpeed + uPhase;

    float wave1 = sin(aUv.x * (uFreq * 1.9) + aUv.y * (uFreq * 2.8) - t * 2.3);
    float wave2 = cos(aUv.y * 5.2 - t * 3.1 + aUv.x * 2.1);
    float sway = sin(t * 0.85) * 0.0085 / uGravity;

    float dx = (wave1 * uAmpX * 0.55 + sway) * w;
    float dy = (wave2 * uAmpZ * 0.42) * w;
    float zCurve = (wave1 * 0.65 + wave2 * 0.35) * uAmpZ * 18.0 * w;

    vShade = zCurve;

    // Slight perspective pinch near bottom V-tip for organic hang
    vec2 pos = vec2(aPos.x + dx * 2.0, aPos.y - dy * 0.85);
    gl_Position = vec4(pos, 0.0, 1.0);
  }
`;

const CLOTH_FRAG = `
  precision mediump float;
  uniform sampler2D uTex;
  uniform float uTime;
  uniform float uHover;
  uniform float uDim;
  uniform vec3 uGlowColor;
  uniform vec3 uVelvetColor;

  varying vec2 vUv;
  varying float vShade;
  varying float vWeight;

  void main() {
    vec4 tex = texture2D(uTex, vUv);
    if (tex.a < 0.02) discard;

    // Subtle directional fold highlight + shadow without altering velvet pigment
    float foldLight = 1.0 + vShade * 0.16;
    vec3 sourceCol = tex.rgb * foldLight;

    // Gold embroidery detection for metallic candlelight catch & hover awaken
    float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
    float warmth = tex.r - tex.b;
    float isGold = smoothstep(0.08, 0.24, warmth) * smoothstep(0.22, 0.68, lum);
    vec3 velvetCol = uVelvetColor * (0.34 + lum * 0.92);
    vec3 col = mix(velvetCol, sourceCol, smoothstep(0.15, 0.48, isGold));

    // Subtle slow metallic glint across gold threads (~14s cycle)
    float sweepCoord = fract(vUv.x * 0.72 + vUv.y * 0.45 - uTime * 0.07);
    float glintBand = exp(-pow((sweepCoord - 0.5) * 7.5, 2.0));
    float metallicBoost = isGold * (glintBand * 0.14 + uHover * (0.28 + glintBand * 0.22));
    col += uGlowColor * metallicBoost * tex.a;

    // Soft golden rim breath on awakened banner perimeter
    float edgeGlow = uHover * smoothstep(0.06, 0.48, tex.a) * (1.0 - smoothstep(0.75, 1.0, tex.a));
    col += uGlowColor * edgeGlow * 0.55;

    // Gentle dimming of inactive banners while keeping architectural presence
    col *= mix(1.0, 0.66, uDim);

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), tex.a);
  }
`;

function compileClothShader(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function buildMeshGrid(cols: number, rows: number) {
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r <= rows; r++) {
    const v = r / rows;
    const py = 1.0 - v * 2.0; // top=+1, bottom=-1 in NDC
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      const px = u * 2.0 - 1.0;
      verts.push(px, py);
      uvs.push(u, v);
    }
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i0 = r * (cols + 1) + c;
      const i1 = i0 + 1;
      const i2 = i0 + (cols + 1);
      const i3 = i2 + 1;
      indices.push(i0, i2, i1, i1, i2, i3);
    }
  }
  return {
    verts: new Float32Array(verts),
    uvs: new Float32Array(uvs),
    indices: new Uint16Array(indices),
  };
}

function hexToRgbNorm(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

export interface ClothBannerProps {
  spec: SevenBannerSpec;
  hovered: boolean;
  dimmed: boolean;
  visible: boolean;
  reducedMotion: boolean;
  onActivate: () => void;
  onSelect: () => void;
  onDeactivate: () => void;
  bannerRef?: (el: HTMLDivElement | null) => void;
}

export default function ClothBanner({
  spec,
  hovered,
  dimmed,
  visible,
  reducedMotion,
  onActivate,
  onSelect,
  onDeactivate,
  bannerRef,
}: ClothBannerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglReady, setWebglReady] = useState(false);

  const hoveredRef = useRef(hovered);
  const dimmedRef = useRef(dimmed);

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  useEffect(() => {
    dimmedRef.current = dimmed;
  }, [dimmed]);

  useEffect(() => {
    if (reducedMotion || !visible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: false,
      antialias: true,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    const vs = compileClothShader(gl, gl.VERTEX_SHADER, CLOTH_VERT);
    const fs = compileClothShader(gl, gl.FRAGMENT_SHADER, CLOTH_FRAG);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    const mesh = buildMeshGrid(14, 28);
    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.verts, gl.STATIC_DRAW);

    const uvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.uvs, gl.STATIC_DRAW);

    const idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    let disposed = false;
    let textureReady = false;
    let blobUrl = "";

    const loadCompositeTexture = () => {
      const fabricImg = new Image();
      fabricImg.crossOrigin = "anonymous";

      const emblemImg = new Image();
      const svgMarkup = buildEmblemSvgMarkup(spec.id, 512, !!spec.isLightFabric, `gl${spec.index}`);
      const svgBlob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
      blobUrl = URL.createObjectURL(svgBlob);

      let fDone = false;
      let eDone = false;

      const tryComposite = () => {
        if (!fDone || !eDone || disposed) return;
        const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096;
        const tw = Math.min(spec.texSize.w, maxTex);
        const th = Math.min(spec.texSize.h, maxTex);

        const off = document.createElement("canvas");
        off.width = tw;
        off.height = th;
        const ctx = off.getContext("2d");
        if (!ctx) return;

        ctx.clearRect(0, 0, tw, th);
        ctx.drawImage(fabricImg, 0, 0, tw, th);

        const emblemWidth = spec.pos.emPx / spec.texSize.w;
        const emSizeW = emblemWidth * tw;
        const emSizeH = emblemWidth * BANNER_ASPECT_RATIO * th;
        const cx = spec.pos.emCxU * tw;
        const cy = spec.pos.emCyV * th;
        ctx.drawImage(emblemImg, cx - emSizeW * 0.5, cy - emSizeH * 0.5, emSizeW, emSizeH);

        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, off);
        textureReady = true;
        setWebglReady(true);
        if (blobUrl) {
          URL.revokeObjectURL(blobUrl);
          blobUrl = "";
        }
      };

      fabricImg.onload = () => {
        fDone = true;
        tryComposite();
      };
      emblemImg.onload = () => {
        eDone = true;
        tryComposite();
      };
      fabricImg.src = spec.fabricSrc;
      emblemImg.src = blobUrl;
    };

    loadCompositeTexture();

    const syncCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(1, Math.round(rect.width * dpr));
      const ch = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
        gl.viewport(0, 0, cw, ch);
      }
    };

    const aPos = gl.getAttribLocation(prog, "aPos");
    const aUv = gl.getAttribLocation(prog, "aUv");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uAmpX = gl.getUniformLocation(prog, "uAmpX");
    const uAmpZ = gl.getUniformLocation(prog, "uAmpZ");
    const uFreq = gl.getUniformLocation(prog, "uFreq");
    const uSpeed = gl.getUniformLocation(prog, "uSpeed");
    const uPhase = gl.getUniformLocation(prog, "uPhase");
    const uHover = gl.getUniformLocation(prog, "uHover");
    const uGravity = gl.getUniformLocation(prog, "uGravity");
    const uDim = gl.getUniformLocation(prog, "uDim");
    const uGlowColor = gl.getUniformLocation(prog, "uGlowColor");
    const uVelvetColor = gl.getUniformLocation(prog, "uVelvetColor");
    const glowRgb = hexToRgbNorm(spec.glowHex);
    const velvetRgb = hexToRgbNorm(spec.velvetHex);

    let rafId = 0;
    const start = performance.now();
    let curHover = 0;
    let curDim = 0;
    let lastTs = start;

    const frame = (now: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(frame);

      if (document.hidden || !textureReady) {
        lastTs = now;
        return;
      }

      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const lerp = 1 - Math.exp(-8.5 * dt);
      curHover += ((hoveredRef.current ? 1 : 0) - curHover) * lerp;
      curDim += ((dimmedRef.current ? 1 : 0) - curDim) * lerp;

      syncCanvasSize();
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      gl.useProgram(prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);

      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
      gl.enableVertexAttribArray(aUv);
      gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);

      gl.uniform1f(uTime, (now - start) / 1000);
      gl.uniform1f(uAmpX, spec.wave.ampX);
      gl.uniform1f(uAmpZ, spec.wave.ampZ);
      gl.uniform1f(uFreq, spec.wave.freq);
      gl.uniform1f(uSpeed, spec.wave.speed);
      gl.uniform1f(uPhase, spec.wave.phase);
      gl.uniform1f(uHover, curHover);
      gl.uniform1f(uGravity, spec.wave.gravity);
      gl.uniform1f(uDim, curDim);
      gl.uniform3f(uGlowColor, glowRgb[0], glowRgb[1], glowRgb[2]);
      gl.uniform3f(uVelvetColor, velvetRgb[0], velvetRgb[1], velvetRgb[2]);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
      gl.drawElements(gl.TRIANGLES, mesh.indices.length, gl.UNSIGNED_SHORT, 0);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      disposed = true;
      setWebglReady(false);
      cancelAnimationFrame(rafId);
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      gl.deleteTexture(tex);
      gl.deleteBuffer(posBuf);
      gl.deleteBuffer(uvBuf);
      gl.deleteBuffer(idxBuf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [spec, reducedMotion, visible]);

  const emblemWidthPct = (spec.pos.emPx / spec.texSize.w) * 100;

  return (
    <div
      ref={bannerRef}
      data-banner-id={spec.id}
      data-banner-roman={spec.roman}
      className="banner-slot"
      style={{
        left: `${spec.pos.centerPct - BANNER_WIDTH_PCT / 2}%`,
        top: `${spec.pos.topPct}%`,
        width: `${BANNER_WIDTH_PCT}%`,
        height: `${BANNER_HEIGHT_PCT}%`,
        zIndex: hovered ? 32 : spec.isCentral ? 22 : 18 + (3 - spec.revealTier),
      }}
    >
      <button
        type="button"
        onMouseEnter={onActivate}
        onFocus={onActivate}
        onMouseLeave={onDeactivate}
        onBlur={onDeactivate}
        onClick={onSelect}
        aria-expanded={hovered}
        aria-controls={`plaque-${spec.id}`}
        aria-label={`Banner ${spec.roman}: ${spec.name}`}
        className={`banner-hit-btn group ${hovered ? "is-hovered" : ""} ${dimmed ? "is-dimmed" : ""}`}
      >
        <span className="sr-only">
          {spec.roman} — {spec.name}: {spec.description}
        </span>

        <span aria-hidden="true" className="banner-domain-title">
          {spec.name}
        </span>

        {/* Soft floor/hall warm aura directly behind awakened banner */}
        <span
          aria-hidden="true"
          className="banner-aura-halo"
          style={{
            opacity: hovered ? 0.92 : 0,
            background: `radial-gradient(ellipse 68% 64% at 50% 42%, ${spec.embroideryTint}, transparent 74%)`,
          }}
        />

        {/* Crisp DOM fallback until WebGL cloth mesh finishes compositing, or when reduced-motion */}
        {(!webglReady || reducedMotion || !visible) && (
          <div className="pointer-events-none absolute inset-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={spec.fabricSrc}
              alt=""
              draggable={false}
              className="banner-fabric-fallback h-full w-full object-fill select-none"
            />
            <span
              aria-hidden="true"
              className="banner-color-wash"
              style={{ backgroundColor: spec.velvetHex }}
            />
            <div
              className="pointer-events-none absolute"
              style={{
                left: `${spec.pos.emCxU * 100}%`,
                top: `${spec.pos.emCyV * 100}%`,
                width: `${emblemWidthPct}%`,
                aspectRatio: "1 / 1",
                transform: "translate(-50%, -50%)",
              }}
            >
              <BannerEmblemSvg id={spec.id} lightFabric={spec.isLightFabric} className="h-full w-full" />
            </div>
          </div>
        )}

        {/* Live WebGL Cloth Shader Layer */}
        {!reducedMotion && (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300 ${
              webglReady && visible ? "opacity-100" : "opacity-0"
            }`}
          />
        )}

        {/* Awakened Subtle Emblem Specular Bloom Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute transition-all duration-300"
          style={{
            left: `${spec.pos.emCxU * 100}%`,
            top: `${spec.pos.emCyV * 100}%`,
            width: `${emblemWidthPct * 1.15}%`,
            aspectRatio: "1 / 1",
            transform: "translate(-50%, -50%)",
            opacity: hovered ? 0.65 : 0,
            background: `radial-gradient(circle, ${spec.glowHex}44 0%, transparent 66%)`,
            filter: "blur(7px)",
          }}
        />
      </button>
    </div>
  );
}
