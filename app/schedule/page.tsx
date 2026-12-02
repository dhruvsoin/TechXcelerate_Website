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
    <main className="min-h-screen bg-[#05090D] text-[#E9E1CF]">
      <link
        rel="preload"
        as="image"
        href="/schedule/schedule-plate-4k.webp"
        media="(min-width: 1280px)"
      />
      <link
        rel="preload"
        as="image"
        href="/schedule/schedule-plate-2k.webp"
        media="(min-width: 640px) and (max-width: 1279.98px)"
      />
      <link
        rel="preload"
        as="image"
        href="/schedule/schedule-plate-mobile.webp"
        media="(max-width: 639.98px)"
      />
      <ScheduleView events={ALL_EVENTS} />
    </main>
  );
}
