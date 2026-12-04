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
  name: string;
  /** One-line description (the mobile list) */
  description: string;
  /** Fuller description shown in the desktop tapestry */
  panelDescription: string;
  /** Cloth colour */
  velvetHex: string;
  /** Aged-metal accent used by the domain's highlights */
  accentHex: string;
  /** Text-free banner cloth (400×1008, transparent) */
  bannerArt: string;
  /** Text-free information tapestry in the same cloth (1971×362, transparent) */
  panelArt: string;
  isLightFabric?: boolean;
}

const art = (id: BannerDomainId) => ({ bannerArt: `/domains/banner-${id}.webp`, panelArt: `/domains/panel-${id}.webp` });

/** The seven domains, left to right. Their symbols live in components/banners/domains/DomainSymbol.tsx. */
export const SEVEN_BANNERS: readonly SevenBannerSpec[] = [
  {
    id: "ai-ml",
    name: "AI & Machine Learning",
    description: "Intelligent systems for a smarter world.",
    panelDescription:
      "Explore the world of intelligent systems, machine learning algorithms and artificial intelligence, transforming data into innovative solutions for a smarter future.",
    velvetHex: "#321016",
    accentHex: "#B59A6D",
    ...art("ai-ml"),
  },
  {
    id: "data-science",
    name: "Data Science",
    description: "Turning data into meaningful insights.",
    panelDescription:
      "Discover the power of data through analytics, visualization and intelligent insights, transforming complex information into meaningful decisions and real-world solutions.",
    velvetHex: "#14251A",
    accentHex: "#AA946B",
    ...art("data-science"),
  },
  {
    id: "cyber-security",
    name: "Cyber Security",
    description: "Securing the digital world.",
    panelDescription:
      "Explore the art of securing the digital world through ethical hacking, threat detection, vulnerability analysis and resilient security solutions.",
    velvetHex: "#101E30",
    accentHex: "#A89975",
    ...art("cyber-security"),
  },
  {
    id: "cloud-computing",
    name: "Cloud Computing",
    description: "Scalable solutions for a connected future.",
    panelDescription:
      "Explore the world of scalable, resilient and intelligent cloud systems, from infrastructure and deployment to real-world, cloud-driven solutions.",
    velvetHex: "#28152F",
    accentHex: "#B19B75",
    ...art("cloud-computing"),
  },
  {
    id: "animation-game-design",
    name: "Animation & Game Design",
    description: "Where creativity meets technology.",
    panelDescription:
      "Enter a world where creativity meets technology through digital storytelling, immersive game experiences, animation and interactive design.",
    velvetHex: "#10292B",
    accentHex: "#A99470",
    ...art("animation-game-design"),
  },
  {
    id: "quantum-computing",
    name: "Quantum Computing",
    description: "Exploring the next frontier of computation.",
    panelDescription:
      "Explore the next frontier of computation through quantum principles, advanced algorithms and revolutionary approaches to solving complex problems.",
    velvetHex: "#352217",
    accentHex: "#B49A70",
    ...art("quantum-computing"),
  },
  {
    id: "blockchain",
    name: "Blockchain",
    description: "Building trust through decentralized systems.",
    panelDescription:
      "Discover the foundations of decentralized technology, digital trust, transparent transactions and innovative blockchain-driven solutions.",
    velvetHex: "#14212B",
    accentHex: "#A89A79",
    ...art("blockchain"),
  },
] as const;
