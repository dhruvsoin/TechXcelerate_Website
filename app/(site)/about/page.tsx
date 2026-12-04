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

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#05090D] text-[#E5E2DA]">
      <link
        rel="preload"
        as="image"
        href="/about/about-knowledge-desktop.webp"
        media="(min-width: 1280px)"
      />
      <link
        rel="preload"
        as="image"
        href="/about/about-knowledge-tablet.webp"
        media="(min-width: 640px) and (max-width: 1279.98px)"
      />
      <link
        rel="preload"
        as="image"
        href="/about/about-knowledge-mobile.webp"
        media="(max-width: 639.98px)"
      />
      <AboutScene />
    </main>
  );
}
