import type { Metadata } from "next";
import { ALL_EVENTS } from "@/content/events";
import { site } from "@/content/site";
import ContactView from "@/components/contact/ContactView";

export const metadata: Metadata = {
  title: `The Raven Tower — Contact | ${site.name} 2027`,
  description: `Send a raven to the ${site.name} 2027 royal correspondence tower or reach our student & faculty coordinators directly (${site.dates}).`,
  openGraph: {
    title: `The Raven Tower — Contact | ${site.name} 2027`,
    description: `Official correspondence chamber for ${site.name} 2027 at Kristu Jayanti (Deemed to be University).`,
    type: "website",
    siteName: `${site.name} 2027`,
    locale: "en_IN",
  },
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#071018] text-ivory">
      <link
        rel="preload"
        as="image"
        href="/contact/chamber-plate-4k.webp"
        media="(min-width: 1280px)"
      />
      <link
        rel="preload"
        as="image"
        href="/contact/chamber-plate-2k.webp"
        media="(min-width: 640px) and (max-width: 1279.98px)"
      />
      <link
        rel="preload"
        as="image"
        href="/contact/chamber-plate-mobile.webp"
        media="(max-width: 639.98px)"
      />
      <ContactView events={ALL_EVENTS} />
    </main>
  );
}
