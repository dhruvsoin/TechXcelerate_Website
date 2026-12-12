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
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-[#05090D] text-[#E9E1CF]">
      <link rel="preload" as="image" href="/m/schedule/top.webp" media="(max-width: 1023.98px)" fetchPriority="high" />
      <ScheduleView events={ALL_EVENTS} />
    </main>
  );
}
