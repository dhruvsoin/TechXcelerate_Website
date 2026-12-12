"use client";

import SilverSweep from "@/components/scroll/SilverSweep";
import Link from "next/link";
import type { EventConfig } from "@/types/event";
import { RoyalCrest, WaxSealButton } from "./DecreePrimitives";

export function EventHero({
  event,
  onRegister,
}: {
  event: EventConfig;
  onRegister: () => void;
}) {
  return (
    <header className="pb-9 sm:pb-11 text-center">
      <div className="flex justify-start mb-6 sm:mb-7" data-decree="hero-meta">
        <Link
          href="/#realm-map"
          className="inline-flex items-center gap-2 font-[family-name:var(--font-display)] text-[0.7rem] tracking-[0.22em] uppercase text-[#65401F] hover:text-[#651E24] transition-colors"
        >
          <span aria-hidden="true">←</span>
          <span>Return to the Realm</span>
        </Link>
      </div>

      <div data-decree="hero-meta">
        <RoyalCrest className="mb-3 sm:mb-4" />
        <p className="decree-brand-label mb-1.5">TechXcelerate</p>
        <p className="decree-masthead-title mb-4 sm:mb-5"><SilverSweep>Event Details</SilverSweep></p>
      </div>

      <div
        className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 mb-3 sm:mb-4 text-[0.68rem] sm:text-xs font-[family-name:var(--font-cinzel)] uppercase tracking-[0.22em]"
        data-decree="hero-meta"
      >
        <span className="text-[#65401F] font-semibold">{event.domain}</span>
        <span className="text-[#98702D]/60" aria-hidden="true">
          ✦
        </span>
        <span className="text-[#65401F]">
          {event.mode === "online" ? "Online Competition" : "On-Campus (Offline)"}
        </span>
        {event.status === "pending" && (
          <>
            <span className="text-[#98702D]/60" aria-hidden="true">
              ✦
            </span>
            <span className="text-[#651E24] font-semibold">
              Details Pending
            </span>
          </>
        )}
      </div>

      <h1
        data-decree="hero-title"
        className="decree-event-name mb-4 sm:mb-5"
      >
        <SilverSweep key={event.slug}>{event.name}</SilverSweep>
      </h1>

      <p
        data-decree="hero-meta"
        className="decree-quote-ink max-w-2xl mx-auto mb-8 sm:mb-9"
      >
        &ldquo;{event.subtitle}&rdquo;
      </p>

      <div
        data-decree="hero-cta"
        className="flex flex-wrap items-center justify-center gap-4"
      >
        <WaxSealButton size="lg" onClick={onRegister}>
          Register Now
        </WaxSealButton>
        <a
          href="#rounds"
          className="decree-secondary-btn px-6 py-3.5 rounded-full text-[0.72rem] sm:text-xs"
        >
          Event Rounds
        </a>
      </div>
    </header>
  );
}
