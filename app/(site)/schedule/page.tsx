import type { Metadata } from "next";
import { ALL_EVENTS } from "@/content/events";
import ScheduleView from "@/components/schedule/ScheduleView";

export const metadata: Metadata = {
  title: "Schedule & Timeline | TechXcelerate 2027",
  description:
    "Official competition schedule and timeline for TechXcelerate 2027 (4–5 February 2027) at Kristu Jayanti (Deemed to be University).",
  openGraph: {
    title: "Schedule & Timeline | TechXcelerate 2027",
    description: "4–5 February 2027 competition dates, modes, durations, and schedule status for all 10 TechXcelerate 2027 events.",
    type: "website",
    siteName: "TechXcelerate 2027",
    locale: "en_IN",
  },
};

export default function SchedulePage() {
  return (
    <main className="min-h-screen bg-navy-950 text-ivory pt-28 pb-20">
      <section className="relative overflow-hidden border-b border-gold/15 py-16 bg-gradient-to-b from-navy-950 via-navy-900 to-navy-950 text-center">
        <div className="mx-auto max-w-6xl px-6 sm:px-10">
          <p className="label text-gold/80 mb-2">Chapter VI · The Schedule</p>
          <h1 className="font-display text-4xl sm:text-6xl font-semibold tracking-tight text-ivory">
            Fest Schedule &amp; Timeline
          </h1>
          <p className="mt-4 font-serif text-xl sm:text-2xl italic text-cream/90 max-w-2xl mx-auto leading-relaxed">
            Two days of continuous innovation, hackathons, and high-intensity trials.
          </p>
        </div>
      </section>

      <section className="py-16">
        <ScheduleView events={ALL_EVENTS} />
      </section>
    </main>
  );
}
