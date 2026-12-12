import type { Metadata } from "next";
import { site } from "@/content/site";
import ContactView from "@/components/contact/ContactView";

export const metadata: Metadata = {
  title: `The Raven Tower — Contact | ${site.name} 2027`,
  description: `Contact the student and faculty coordinators for ${site.name} 2027 (${site.dates}).`,
  openGraph: {
    title: `The Raven Tower — Contact | ${site.name} 2027`,
    description: `Official student and faculty coordinator contacts for ${site.name} 2027 at Kristu Jayanti (Deemed to be University).`,
    type: "website",
    siteName: `${site.name} 2027`,
    locale: "en_IN",
  },
};

export default function ContactPage() {
  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-[#08090B] text-[#C4C6C7]">
      <link rel="preload" as="image" href="/m/contact/top.webp" media="(max-width: 900px)" fetchPriority="high" />
      <ContactView />
    </main>
  );
}
