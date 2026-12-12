"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { REALM_MAP } from "@/content/realm-map";
import { realmCamera, subscribeRealmCamera } from "./realm-store";

interface TileEntry {
  key: string;
  col: number;
  row: number;
  src: string;
}

const PRELOADED_TILE_CACHE = new Map<string, HTMLImageElement>();

let cachedLowTier: boolean | null = null;
function isConstrainedDevice(): boolean {
  if (cachedLowTier !== null) return cachedLowTier;
  if (typeof window === "undefined") return false;
  let constrained = false;
  try {
    const nav = navigator as Navigator & { deviceMemory?: number };
    if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2) {
      constrained = true;
    }
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl") || c.getContext("experimental-webgl");
    if (gl && gl instanceof WebGLRenderingContext) {
      const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
      if (maxTex && maxTex < 4096) constrained = true;
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
  } catch {
    // Default to standard progressive promotion when probe unavailable
  }
  cachedLowTier = constrained;
  return constrained;
}

function getTileSrc(col: number, row: number): string {
  const { cols, rows, tileUrl } = REALM_MAP.levels.l3;
  const c = Math.max(0, Math.min(cols - 1, col));
  const r = Math.max(0, Math.min(rows - 1, row));
  return tileUrl(c, r);
}

function preloadTileImage(col: number, row: number): void {
  if (typeof window === "undefined") return;
  const key = `${col}_${row}`;
  const cached = PRELOADED_TILE_CACHE.get(key);
  if (cached) {
    PRELOADED_TILE_CACHE.delete(key);
    PRELOADED_TILE_CACHE.set(key, cached);
    return;
  }
  if (PRELOADED_TILE_CACHE.size >= 24) {
    const oldest = PRELOADED_TILE_CACHE.keys().next().value;
    if (oldest) PRELOADED_TILE_CACHE.delete(oldest);
  }
  const img = new window.Image();
  img.decoding = "async";
  img.fetchPriority = "low";
  img.onerror = () => {
    if (PRELOADED_TILE_CACHE.get(key) === img) PRELOADED_TILE_CACHE.delete(key);
  };
  PRELOADED_TILE_CACHE.set(key, img);
  img.src = getTileSrc(col, row);
}

/** At the very top of the page the map is still hidden behind the hero: its closest zoom level can wait. */
const behindHero = () => window.scrollY < window.innerHeight * 0.5;
const usesMobileLayout = () => !window.matchMedia("(min-width: 1024px)").matches;

/** Preloads the 2x2 neighborhood of Level 3 tiles around map coordinates (u, v in 0..1). */
export function preloadRealmRegion(u: number, v: number): void {
  if (typeof window === "undefined" || behindHero()) return;
  const { cols, rows } = REALM_MAP.levels.l3;
  const cx = Math.max(0, Math.min(cols - 1, Math.floor(u * cols)));
  const cy = Math.max(0, Math.min(rows - 1, Math.floor(v * rows)));
  if (usesMobileLayout()) {
    preloadTileImage(cx, cy);
    return;
  }
  const cEnd = Math.min(cols - 1, cx + 1);
  const cStart = Math.max(0, cx - (cEnd === cx ? 1 : 0));
  const rEnd = Math.min(rows - 1, cy + 1);
  const rStart = Math.max(0, cy - (rEnd === cy ? 1 : 0));

  for (let r = rStart; r <= rEnd; r++) {
    for (let c = cStart; c <= cEnd; c++) {
      preloadTileImage(c, r);
    }
  }
}

interface TiledRealmLayerProps {
  load: boolean;
}

export default function TiledRealmLayer({ load }: TiledRealmLayerProps) {
  const { l1, l2, l3 } = REALM_MAP.levels;
  const [baseSrc, setBaseSrc] = useState<string>(l1.src);
  const [visibleTiles, setVisibleTiles] = useState<TileEntry[]>([]);
  const lastRangeRef = useRef("");
  const baseWidth = baseSrc === l2.src ? l2.width : l1.width;

  // Smoothly promote Level 1 (1920px overview) -> Level 2 (3840px desktop) after decode
  useEffect(() => {
    if (!load || usesMobileLayout() || isConstrainedDevice()) return;
    let cancelled = false;
    const hi = new window.Image();
    hi.decoding = "async";
    hi.fetchPriority = "low";
    hi.src = l2.src;
    const promote = () => {
      if (cancelled) return;
      if (typeof hi.decode === "function") {
        hi.decode()
          .then(() => {
            if (!cancelled) setBaseSrc(l2.src);
          })
          .catch(() => {});
      } else if (hi.naturalWidth > 0) {
        setBaseSrc(l2.src);
      }
    };
    if (hi.complete) promote();
    else hi.addEventListener("load", promote, { once: true });
    return () => {
      cancelled = true;
    };
  }, [load, l2.src]);

  // Stream only visible Level 3 tiles (+ 1-tile prefetch collar) when camera zooms in
  useEffect(() => {
    if (!load) return;

    let frame = 0;
    let settleTimer = 0;
    const updateVisibleTiles = () => {
      frame = 0;
      if (behindHero()) return;
      const dpr = window.devicePixelRatio || 1;
      const { ws, hs, tx, ty, vw, vh, z } = realmCamera;
      const effectiveWidth = ws * dpr;
      const mobile = usesMobileLayout();

      // Keep the phone overview on the base image. Stream detail as the visitor zooms in.
      if (ws <= 0 || hs <= 0 || vw <= 0 || vh <= 0 || (z < 1.1 && (mobile || effectiveWidth < baseWidth * 0.8))) {
        if (lastRangeRef.current !== "") {
          lastRangeRef.current = "";
          setVisibleTiles([]);
        }
        return;
      }

      // Visible world UV bounds
      const uMin = Math.max(0, Math.min(1, -tx / ws));
      const uMax = Math.max(0, Math.min(1, (vw - tx) / ws));
      const vMin = Math.max(0, Math.min(1, -ty / hs));
      const vMax = Math.max(0, Math.min(1, (vh - ty) / hs));

      // Visible tile range
      const c0 = Math.max(0, Math.floor(uMin * l3.cols));
      const c1 = Math.min(l3.cols - 1, Math.floor(uMax * l3.cols));
      const r0 = Math.max(0, Math.floor(vMin * l3.rows));
      const r1 = Math.min(l3.rows - 1, Math.floor(vMax * l3.rows));

      const rangeKey = `${c0},${c1},${r0},${r1},${mobile}`;
      if (rangeKey === lastRangeRef.current) return;
      lastRangeRef.current = rangeKey;

      const entries: TileEntry[] = [];
      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          const src = getTileSrc(c, r);
          entries.push({ key: `${c}_${r}`, col: c, row: r, src });
        }
      }
      setVisibleTiles(entries);
      if (mobile) return;

      // Fetch surrounding tiles at lower priority after requesting the visible detail.
      const pc0 = Math.max(0, c0 - 1);
      const pc1 = Math.min(l3.cols - 1, c1 + 1);
      const pr0 = Math.max(0, r0 - 1);
      const pr1 = Math.min(l3.rows - 1, r1 + 1);

      for (let r = pr0; r <= pr1; r++) {
        for (let c = pc0; c <= pc1; c++) {
          if (c < c0 || c > c1 || r < r0 || r > r1) {
            preloadTileImage(c, r);
          }
        }
      }
    };

    const schedule = () => {
      // Keep the sharp base artwork in view while swipes move between tile ranges.
      if (usesMobileLayout()) {
        window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(updateVisibleTiles, 120);
        return;
      }
      if (!frame) frame = requestAnimationFrame(updateVisibleTiles);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    const unsubscribe = subscribeRealmCamera(schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settleTimer);
      window.removeEventListener("scroll", schedule);
      unsubscribe();
    };
  }, [load, baseWidth, l3.cols, l3.rows]);

  const tileStyleBase = useMemo(() => {
    // 0.02% subpixel overlap prevents hairline gaps at fractional CSS transform scales
    const wPct = (100 / l3.cols + 0.02).toFixed(4) + "%";
    const hPct = (100 / l3.rows + 0.02).toFixed(4) + "%";
    return { wPct, hPct };
  }, [l3.cols, l3.rows]);

  if (!load) return null;

  return (
    <div className="realm-terrain">
      {/* Base Level 1 -> Level 2 progressive layer consumed by MapLife for terrain/coastline sampling */}
      <picture>
        <source media="(max-width: 1023px)" srcSet="/realm/realm-map-m.webp" />
        <img src={baseSrc} alt="" decoding="async" className="realm-world-img" draggable={false} />
      </picture>

      {/* Streamed Level 3 (7680x4290) 8x5 tile grid active during zoom */}
      {visibleTiles.length > 0 && (
        <div className="realm-tile-layer" aria-hidden="true">
          {visibleTiles.map((t) => {
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={t.key}
                src={t.src}
                alt=""
                decoding="async"
                fetchPriority="high"
                draggable={false}
                className="realm-tile"
                onLoad={(event) => { event.currentTarget.dataset.loaded = "1"; }}
                style={{
                  left: `${((t.col / l3.cols) * 100).toFixed(4)}%`,
                  top: `${((t.row / l3.rows) * 100).toFixed(4)}%`,
                  width: tileStyleBase.wPct,
                  height: tileStyleBase.hPct,
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
