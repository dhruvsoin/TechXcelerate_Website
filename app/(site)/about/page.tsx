import type { Metadata } from "next";
import { site } from "@/content/site";
import AboutScene from "@/components/about/AboutScene";

export const metadata: Metadata = {
  title: `About ${site.name} 2027 | ${site.label}`,
  description: `Learn about ${site.name} 2027, the ${site.label} of the Department of Computational Studies, School of Computational and Physical Sciences, Kristu Jayanti University, Bengaluru.`,
  openGraph: {
    title: `About ${site.name} 2027 | ${site.label}`,
    description: `${site.name}: Ten competitions celebrating ideas, ingenuity, and the next generation of technological pioneers.`,
    type: "website",
    siteName: `${site.name} 2027`,
    locale: "en_IN",
  },
};

/** Where the phone chamber is shown: phones, and tablets held upright. */
const PHONE = "(max-width: 767.98px), (max-width: 1023.98px) and (orientation: portrait)";

export default function AboutPage() {
  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-[#05090D] text-[#E5E2DA]">
      <link rel="preload" as="image" href="/m/about/top.webp" media={PHONE} fetchPriority="high" />
      <link rel="preload" as="image" href="/m/about/floor.webp" media={PHONE} />
      <AboutScene />
    </main>
  );
}
