import type { Viewport } from "next";
import { Cinzel, Cinzel_Decorative, Cormorant_Garamond, EB_Garamond, Geist, Spectral_SC, UnifrakturCook } from "next/font/google";
import SmoothScroll from "@/components/scroll/SmoothScroll";
import Header from "@/components/layout/Header";
import WebsiteAnalytics from "@/components/layout/WebsiteAnalytics";
import SoundToggle from "@/components/scroll/SoundToggle";
import { publicMetadata } from "@/content/metadata";
import { site } from "@/content/site";
import "./globals.css";
import "@/components/mobile/site-phone.css";

const decorative = Cinzel_Decorative({
  variable: "--font-cinzel-deco",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
});

const display = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

// only the event pages letter in these two, so they are not fetched ahead of every page
const spectralSc = Spectral_SC({
  preload: false,
  variable: "--font-spectral-sc",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const serif = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const ebGaramond = EB_Garamond({
  variable: "--font-eb-garamond",
  subsets: ["latin"],
  weight: ["500", "700"],
  style: ["normal", "italic"],
});

const sans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const unifraktur = UnifrakturCook({
  preload: false,
  variable: "--font-unifraktur",
  subsets: ["latin"],
  weight: "700",
});

export const metadata = publicMetadata("/", {
  title: `${site.name} 2027 · ${site.label}`,
  description: `${site.name}: ${site.tagline}. The ${site.label} of the ${site.organiser.department}, ${site.organiser.university}. ${site.dates}.`,
});

export const viewport: Viewport = {
  themeColor: "#0b0f17",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${decorative.variable} ${display.variable} ${spectralSc.variable} ${serif.variable} ${ebGaramond.variable} ${unifraktur.variable} ${sans.variable} antialiased`}
    >
      <body className="min-h-full bg-navy-950 text-ivory">
        <WebsiteAnalytics />
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <SmoothScroll>
          <Header />
          {children}
          <SoundToggle />
        </SmoothScroll>
      </body>
    </html>
  );
}
