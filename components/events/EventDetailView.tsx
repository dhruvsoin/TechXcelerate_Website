"use client";

import { useRouter } from "next/navigation";
import type { EventConfig } from "@/types/event";
import EventHero from "./EventHero";
import QuickInfoBar from "./QuickInfoBar";
import EventOverview from "./EventOverview";
import EventRounds from "./EventRounds";
import EventGuidelines from "./EventGuidelines";
import EventJudging from "./EventJudging";
import EventPrizes from "./EventPrizes";
import EventCoordinators from "./EventCoordinators";
import EventRegisterCTA from "./EventRegisterCTA";

export default function EventDetailView({ event }: { event: EventConfig }) {
  const router = useRouter();

  const handleRegister = () => {
    try {
      sessionStorage.setItem("txc:preselect-event", event.id);
    } catch {}

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("txc:register", { detail: { eventId: event.id } }));
    }

    router.push("/#throne-room");
  };

  return (
    <main className="min-h-screen bg-navy-950 text-ivory">
      <EventHero event={event} onRegister={handleRegister} />
      <QuickInfoBar event={event} />
      <EventOverview event={event} />
      <EventRounds event={event} />
      <EventGuidelines event={event} />
      <EventJudging event={event} />
      <EventPrizes event={event} />
      <EventCoordinators event={event} />
      <EventRegisterCTA event={event} onRegister={handleRegister} />
    </main>
  );
}
