import type { Metadata } from "next";
import { ALL_EVENTS } from "@/content/events";
import { site } from "@/content/site";
import ContactView from "@/components/contact/ContactView";

export const metadata: Metadata = {
  title: `Contact Us | ${site.name} 2027`,
  description: `Get in touch with the ${site.name} 2027 organizing committee and competition coordinators (${site.dates}).`,
  openGraph: {
    title: `Contact Us | ${site.name} 2027`,
    description: `Official correspondence chamber and student coordinators directory for ${site.name} 2027.`,
    type: "website",
    siteName: `${site.name} 2027`,
    locale: "en_IN",
  },
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#0b0f17] text-ivory">
      <ContactView events={ALL_EVENTS} />
    </main>
  );
}
