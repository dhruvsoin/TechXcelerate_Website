/**
 * Realm map data — Obsidian & Antique Gold War Table multi-LOD pyramid.
 * Master original backup: /public/realm/realm-map-original.jpg (1376×768).
 * Level 1: 1920×1072 (overview / low-memory fallback)
 * Level 2: 3840×2144 (4K desktop base)
 * Level 3: 7680×4290 sliced into an 8×5 grid of 960×858 tiles (public/realm/tiles/l3/)
 */
export const REALM_MAP = {
  srcOriginal: "/realm/realm-map-original.jpg",
  src: "/realm/realm-map-l2.webp",
  srcLow: "/realm/realm-map-l1.webp",
  width: 7680,
  height: 4290,
  levels: {
    l1: { src: "/realm/realm-map-l1.webp", width: 1920, height: 1072 },
    l2: { src: "/realm/realm-map-l2.webp", width: 3840, height: 2144 },
    l3: {
      cols: 8,
      rows: 5,
      tileW: 960,
      tileH: 858,
      width: 7680,
      height: 4290,
      tileUrl: (col: number, row: number) => `/realm/tiles/l3/c${col}_r${row}.webp`,
    },
  },
  /** Maximum usable zoom before source upscaling loses geological/architectural clarity. */
  maxUsableZoom: { desktop: 1.65, mobile: 1.45 },
  eventZoom: { desktop: 1.38, mobile: 1.28 },
  blur: "data:image/webp;base64,UklGRowAAABXRUJQVlA4IIAAAADQBACdASogABIAPp1Em0klpCKhMBgIALATiWUAvdARUwlkZmjyoSZsIKj81seOQAD+73pCAccOiI/T1zLm7fDN3r3mRBCdp862CLJnXslZ2zo5WUH3MyxkyvRIZR+CrqPrDWPYruc5Phc8ttROYIWClWM/2g2CF/C7VZebFpEAAA==",
} as const;

export type LandmarkKey = "citadel" | "observatory" | "workshop" | "castle" | "palace" | "exhibition" | "lighthouse" | "garden" | "village" | "library";

/** Marker point (top of the landmark) and ground point (camera target) for each landmark. */
export const LANDMARKS: Record<LandmarkKey, { x: number; y: number; gx: number; gy: number; label: string }> = {
  citadel: { x: 0.205, y: 0.148, gx: 0.205, gy: 0.158, label: "University Citadel" },
  observatory: { x: 0.210, y: 0.415, gx: 0.210, gy: 0.425, label: "Astronomical Observatory" },
  workshop: { x: 0.303, y: 0.500, gx: 0.303, gy: 0.510, label: "Mechanical Workshop" },
  castle: { x: 0.448, y: 0.446, gx: 0.448, gy: 0.456, label: "Mountain Castle" },
  palace: { x: 0.627, y: 0.416, gx: 0.627, gy: 0.426, label: "Marble Palace" },
  exhibition: { x: 0.802, y: 0.334, gx: 0.802, gy: 0.344, label: "Grand Exhibition Hall" },
  lighthouse: { x: 0.878, y: 0.452, gx: 0.878, gy: 0.462, label: "Coastal Lighthouse" },
  garden: { x: 0.820, y: 0.652, gx: 0.820, gy: 0.662, label: "Royal Garden" },
  village: { x: 0.352, y: 0.665, gx: 0.352, gy: 0.675, label: "Riverside Village" },
  library: { x: 0.184, y: 0.592, gx: 0.184, gy: 0.602, label: "Ancient Library" },
};

/** The golden pathway through all ten landmarks, in event order. */
export const PATHWAY: readonly [number, number][] = [
  [0.205, 0.148], [0.218, 0.220], [0.232, 0.285], [0.220, 0.352], [0.210, 0.415],
  [0.242, 0.432], [0.275, 0.448], [0.294, 0.478], [0.303, 0.500],
  [0.326, 0.512], [0.348, 0.476], [0.382, 0.456], [0.415, 0.464], [0.448, 0.446],
  [0.486, 0.416], [0.528, 0.400], [0.576, 0.422], [0.627, 0.416],
  [0.676, 0.392], [0.722, 0.356], [0.765, 0.342], [0.802, 0.334],
  [0.824, 0.382], [0.848, 0.422], [0.878, 0.452],
  [0.856, 0.478], [0.834, 0.535], [0.826, 0.595], [0.820, 0.652],
  [0.770, 0.682], [0.715, 0.722], [0.640, 0.738], [0.570, 0.708], [0.515, 0.678], [0.450, 0.665], [0.395, 0.648], [0.352, 0.665],
  [0.312, 0.672], [0.275, 0.658], [0.252, 0.620], [0.218, 0.602], [0.184, 0.592],
];

/** Fraction of the pathway length at which each landmark (in event order) is reached. */
export const PATHWAY_STOPS: readonly number[] = [0.0, 0.0932, 0.1573, 0.2507, 0.3606, 0.4686, 0.5291, 0.6073, 0.8936, 1.0];

/** Convert normalized pathway waypoints into a smooth cubic Bezier SVG path so deep zoom curves stay crisp. */
export function buildSmoothPathD(pts: readonly [number, number][], w: number, h: number): string {
  if (pts.length < 2) return "";
  const sx = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))][0] * w;
  const sy = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))][1] * h;
  let d = `M${sx(0).toFixed(1)},${sy(0).toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const c1x = sx(i) + (sx(i + 1) - sx(i - 1)) / 6;
    const c1y = sy(i) + (sy(i + 1) - sy(i - 1)) / 6;
    const c2x = sx(i + 1) - (sx(i + 2) - sx(i)) / 6;
    const c2y = sy(i + 1) - (sy(i + 2) - sy(i)) / 6;
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${sx(i + 1).toFixed(1)},${sy(i + 1).toFixed(1)}`;
  }
  return d;
}
