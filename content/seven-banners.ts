export type BannerDomainId =
  | "ai-ml"
  | "data-science"
  | "cyber-security"
  | "cloud-computing"
  | "animation-game-design"
  | "quantum-computing"
  | "blockchain";

export interface SevenBannerSpec {
  id: BannerDomainId;
  index: number;
  roman: string;
  name: string;
  description: string;
  velvetTone: string;
  velvetHex: string;
  glowHex: string;
  embroideryTint: string;
  isCentral?: boolean;
  fabricSrc: string;
  /** Native extracted cutout dimensions in 3840x2160 scene pixels */
  texSize: { w: number; h: number };
  /** Exact normalized percentages inside 16:9 Royal Hall canvas */
  pos: {
    leftPct: number;
    topPct: number;
    widthPct: number;
    heightPct: number;
    /** Horizontal emblem center inside banner cutout [0..1] */
    emCxU: number;
    /** Vertical emblem center inside banner cutout [0..1] */
    emCyV: number;
    /** Desired emblem SVG size relative to cutout pixel space */
    emPx: number;
  };
  wave: {
    ampX: number;
    ampZ: number;
    freq: number;
    speed: number;
    phase: number;
    gravity: number;
  };
  /** Symmetrical entrance stage order (0 = Cloud central, 1 = inner pair, 2 = middle pair, 3 = outer pair) */
  revealTier: number;
  isLightFabric?: boolean;
}

export const SEVEN_BANNERS: readonly SevenBannerSpec[] = [
  {
    id: "ai-ml",
    index: 0,
    roman: "I",
    name: "AI & Machine Learning",
    description: "Intelligent systems for a smarter world.",
    velvetTone: "Deep Crimson Red",
    velvetHex: "#5C0F14",
    glowHex: "#E8C681",
    embroideryTint: "rgba(232, 198, 129, 0.35)",
    fabricSrc: "/banners/banner-1.webp",
    texSize: { w: 473, h: 1056 },
    pos: {
      leftPct: 6.0417,
      topPct: 27.3148,
      widthPct: 12.3177,
      heightPct: 48.8889,
      emCxU: 0.4989,
      emCyV: 0.3523,
      emPx: 294,
    },
    wave: { ampX: 0.011, ampZ: 0.017, freq: 2.3, speed: 0.56, phase: 0.2, gravity: 1.0 },
    revealTier: 3,
  },
  {
    id: "data-science",
    index: 1,
    roman: "II",
    name: "Data Science",
    description: "Turning data into meaningful insights.",
    velvetTone: "Royal Navy Blue",
    velvetHex: "#102340",
    glowHex: "#E2BE79",
    embroideryTint: "rgba(226, 190, 121, 0.34)",
    fabricSrc: "/banners/banner-2.webp",
    texSize: { w: 419, h: 991 },
    pos: {
      leftPct: 19.0625,
      topPct: 29.1667,
      widthPct: 10.9115,
      heightPct: 45.8796,
      emCxU: 0.4988,
      emCyV: 0.338,
      emPx: 266,
    },
    wave: { ampX: 0.01, ampZ: 0.015, freq: 2.5, speed: 0.61, phase: 1.45, gravity: 1.0 },
    revealTier: 2,
  },
  {
    id: "cyber-security",
    index: 2,
    roman: "III",
    name: "Cyber Security",
    description: "Securing the digital world.",
    velvetTone: "Deep Emerald Green",
    velvetHex: "#0E3422",
    glowHex: "#E4C27C",
    embroideryTint: "rgba(228, 194, 124, 0.34)",
    fabricSrc: "/banners/banner-3.webp",
    texSize: { w: 419, h: 944 },
    pos: {
      leftPct: 30.9375,
      topPct: 30.1852,
      widthPct: 10.9115,
      heightPct: 43.7037,
      emCxU: 0.4988,
      emCyV: 0.3263,
      emPx: 264,
    },
    wave: { ampX: 0.0095, ampZ: 0.014, freq: 2.4, speed: 0.54, phase: 2.8, gravity: 1.0 },
    revealTier: 1,
  },
  {
    id: "cloud-computing",
    index: 3,
    roman: "IV",
    name: "Cloud Computing",
    description: "Scalable solutions for a connected future.",
    velvetTone: "Rich Royal Burgundy",
    velvetHex: "#6D0E14",
    glowHex: "#F4D489",
    embroideryTint: "rgba(244, 212, 137, 0.44)",
    isCentral: true,
    fabricSrc: "/banners/banner-4.webp",
    texSize: { w: 555, h: 905 },
    pos: {
      leftPct: 42.7865,
      topPct: 28.8889,
      widthPct: 14.4531,
      heightPct: 41.8981,
      emCxU: 0.4991,
      emCyV: 0.3735,
      emPx: 344,
    },
    // Central royal banner carries slightly heavier, slower fabric momentum
    wave: { ampX: 0.0075, ampZ: 0.0115, freq: 2.05, speed: 0.42, phase: 0.75, gravity: 1.25 },
    revealTier: 0,
  },
  {
    id: "animation-game-design",
    index: 4,
    roman: "V",
    name: "Animation & Game Design",
    description: "Where creativity meets technology.",
    velvetTone: "Antique Ivory",
    velvetHex: "#D2BC96",
    glowHex: "#F0CC80",
    embroideryTint: "rgba(182, 134, 58, 0.45)",
    isLightFabric: true,
    fabricSrc: "/banners/banner-5.webp",
    texSize: { w: 419, h: 944 },
    pos: {
      leftPct: 58.1771,
      topPct: 30.1852,
      widthPct: 10.9115,
      heightPct: 43.7037,
      emCxU: 0.4988,
      emCyV: 0.3284,
      emPx: 266,
    },
    wave: { ampX: 0.0105, ampZ: 0.016, freq: 2.55, speed: 0.59, phase: 4.1, gravity: 1.0 },
    revealTier: 1,
  },
  {
    id: "quantum-computing",
    index: 5,
    roman: "VI",
    name: "Quantum Computing",
    description: "Exploring the next frontier of computation.",
    velvetTone: "Obsidian Black",
    velvetHex: "#121316",
    glowHex: "#E8C681",
    embroideryTint: "rgba(232, 198, 129, 0.36)",
    fabricSrc: "/banners/banner-6.webp",
    texSize: { w: 419, h: 991 },
    pos: {
      leftPct: 70.0521,
      topPct: 29.1667,
      widthPct: 10.9115,
      heightPct: 45.8796,
      emCxU: 0.4988,
      emCyV: 0.337,
      emPx: 268,
    },
    wave: { ampX: 0.0095, ampZ: 0.015, freq: 2.35, speed: 0.52, phase: 5.3, gravity: 1.0 },
    revealTier: 2,
  },
  {
    id: "blockchain",
    index: 6,
    roman: "VII",
    name: "Blockchain",
    description: "Building trust through decentralized systems.",
    velvetTone: "Royal Amber Gold",
    velvetHex: "#8F5712",
    glowHex: "#F2D288",
    embroideryTint: "rgba(242, 210, 136, 0.4)",
    fabricSrc: "/banners/banner-7.webp",
    texSize: { w: 473, h: 1056 },
    pos: {
      leftPct: 81.6667,
      topPct: 27.3148,
      widthPct: 12.3177,
      heightPct: 48.8889,
      emCxU: 0.4989,
      emCyV: 0.3523,
      emPx: 294,
    },
    wave: { ampX: 0.011, ampZ: 0.017, freq: 2.25, speed: 0.57, phase: 3.35, gravity: 1.0 },
    revealTier: 3,
  },
] as const;
