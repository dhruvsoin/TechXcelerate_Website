import type { Metadata } from "next";
import { ALL_EVENTS } from "@/content/events";
import ContactView from "@/components/contact/ContactView";

export const metadata: Metadata = {
  title: "Contact & Coordinators | TechXcelerate 2027",
  description:
    "Get in touch with the TechXcelerate 2027 organizing committee and event coordinators at Kristu Jayanti (Deemed to be University).",
  openGraph: {
    title: "Contact & Coordinators | TechXcelerate 2027",
    description: "Official student event coordinators directory and inquiry terminal for TechXcelerate 2027.",
    type: "website",
    siteName: "TechXcelerate 2027",
    locale: "en_IN",
  },
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-navy-950 text-ivory pt-28 pb-20">
      <section className="relative overflow-hidden border-b border-gold/15 py-16 bg-gradient-to-b from-navy-950 via-navy-900 to-navy-950 text-center">
        <div className="mx-auto max-w-6xl px-6 sm:px-10">
          <p className="label text-gold/80 mb-2">Chapter VIII · The Raven Tower</p>
          <h1 className="font-display text-4xl sm:text-6xl font-semibold tracking-tight text-ivory">
            Contact &amp; Coordinators Directory
          </h1>
          <p className="mt-4 font-serif text-xl sm:text-2xl italic text-cream/90 max-w-2xl mx-auto leading-relaxed">
            Reach out to festival organizing leads, domain heads, and student coordinators.
          </p>
        </div>
      </section>

      <section className="py-16">
        <ContactView events={ALL_EVENTS} />
      </section>
    </main>
  );
}
