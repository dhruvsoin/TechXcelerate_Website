export type BannerDomainId =
  | "ai-ml"
  | "data-science"
  | "cyber-security"
  | "cloud-computing"
  | "animation-game-design"
  | "quantum-computing"
  | "blockchain";

const BANNER_WIDTH_PCT = 12.6;
const BANNER_HEIGHT_PCT = 55;
export const BANNER_ASPECT_RATIO = (16 * BANNER_WIDTH_PCT) / (9 * BANNER_HEIGHT_PCT);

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
    centerPct: number;
    topPct: number;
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

export { BANNER_WIDTH_PCT, BANNER_HEIGHT_PCT };

export const SEVEN_BANNERS: readonly SevenBannerSpec[] = [
  {
    id: "ai-ml",
    index: 0,
    roman: "I",
    name: "AI & Machine Learning",
    description: "Intelligent systems for a smarter world.",
    velvetTone: "Dark Burgundy",
    velvetHex: "#321016",
    glowHex: "#B59A6D",
    embroideryTint: "rgba(181, 154, 109, 0.23)",
    fabricSrc: "/banners/banner-1.webp",
    texSize: { w: 473, h: 1056 },
    pos: {
      centerPct: 12.2006,
      topPct: 17.2,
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
    velvetTone: "Dark Forest Green",
    velvetHex: "#14251A",
    glowHex: "#AA946B",
    embroideryTint: "rgba(170, 148, 107, 0.2)",
    fabricSrc: "/banners/banner-2.webp",
    texSize: { w: 419, h: 991 },
    pos: {
      centerPct: 24.5183,
      topPct: 18.35,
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
    velvetTone: "Midnight Blue",
    velvetHex: "#101E30",
    glowHex: "#A89975",
    embroideryTint: "rgba(168, 153, 117, 0.2)",
    fabricSrc: "/banners/banner-3.webp",
    texSize: { w: 419, h: 944 },
    pos: {
      centerPct: 36.3933,
      topPct: 19.05,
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
    velvetTone: "Dark Royal Purple",
    velvetHex: "#28152F",
    glowHex: "#B19B75",
    embroideryTint: "rgba(177, 155, 117, 0.23)",
    isCentral: true,
    fabricSrc: "/banners/banner-4.webp",
    texSize: { w: 555, h: 905 },
    pos: {
      centerPct: 50,
      topPct: 17.9,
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
    velvetTone: "Dark Teal",
    velvetHex: "#10292B",
    glowHex: "#A99470",
    embroideryTint: "rgba(169, 148, 112, 0.2)",
    fabricSrc: "/banners/banner-5.webp",
    texSize: { w: 419, h: 944 },
    pos: {
      centerPct: 63.6328,
      topPct: 19.05,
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
    velvetTone: "Dark Copper Brown",
    velvetHex: "#352217",
    glowHex: "#B49A70",
    embroideryTint: "rgba(180, 154, 112, 0.22)",
    fabricSrc: "/banners/banner-6.webp",
    texSize: { w: 419, h: 991 },
    pos: {
      centerPct: 75.5078,
      topPct: 18.35,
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
    velvetTone: "Deep Slate Blue",
    velvetHex: "#14212B",
    glowHex: "#A89A79",
    embroideryTint: "rgba(168, 154, 121, 0.2)",
    fabricSrc: "/banners/banner-7.webp",
    texSize: { w: 473, h: 1056 },
    pos: {
      centerPct: 87.8256,
      topPct: 17.2,
      emCxU: 0.4989,
      emCyV: 0.3523,
      emPx: 294,
    },
    wave: { ampX: 0.011, ampZ: 0.017, freq: 2.25, speed: 0.57, phase: 3.35, gravity: 1.0 },
    revealTier: 3,
  },
] as const;
