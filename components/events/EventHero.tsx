"use client";

import Link from "next/link";
import type { EventConfig } from "@/types/event";

export default function EventHero({ event, onRegister }: { event: EventConfig; onRegister: () => void }) {
  const isOnline = event.mode === "online";

  return (
    <section className="relative overflow-hidden pt-32 pb-16 border-b border-gold/15 bg-gradient-to-b from-navy-950 via-navy-900 to-navy-950">
      {/* Decorative ambient glow */}
      <div
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 size-[600px] rounded-full opacity-20 blur-[120px]"
        style={{
          background: isOnline ? "radial-gradient(circle, #2f6f8f 0%, transparent 70%)" : "radial-gradient(circle, #c9a96a 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl px-6 sm:px-10">
        {/* Breadcrumb / Back link */}
        <div className="mb-8">
          <Link
            href="/#great-hall"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-gold/80 transition-colors hover:text-gold-bright focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold"
          >
            <span aria-hidden="true">&larr;</span> Back to Realm Events
          </Link>
        </div>

        {/* Badge Pills */}
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3.5 py-1 text-xs uppercase tracking-wider text-gold-bright font-display">
            <span className="size-1.5 rounded-full bg-gold animate-pulse" aria-hidden="true" />
            {event.domain}
          </span>

          <span
            className={`inline-flex items-center rounded-full border px-3.5 py-1 text-xs uppercase tracking-wider font-display ${
              isOnline
                ? "border-cyan-500/30 bg-cyan-950/30 text-cyan-300"
                : "border-amber-500/30 bg-amber-950/30 text-amber-300"
            }`}
          >
            {isOnline ? "Online Competition" : "On-Campus (Offline)"}
          </span>

          {event.status === "pending" && (
            <span className="inline-flex items-center rounded-full border border-red-500/30 bg-red-950/30 px-3.5 py-1 text-xs uppercase tracking-wider text-red-300 font-display">
              Details Pending
            </span>
          )}
        </div>

        {/* Event Title & Subtitle */}
        <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-tight text-ivory drop-shadow-sm">
          {event.name}
        </h1>

        <p className="mt-4 font-serif text-xl sm:text-2xl italic text-cream/90 max-w-3xl leading-relaxed">
          {event.subtitle}
        </p>

        {/* Hero CTA & Quick Meta */}
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onRegister}
            className="realm-btn-gold inline-flex items-center gap-2 px-8 py-3.5 text-xs uppercase tracking-widest font-display text-navy-950 font-semibold cursor-pointer shadow-lg hover:shadow-gold/20"
          >
            Register Now
            <span aria-hidden="true">&rarr;</span>
          </button>

          <a
            href="#rounds"
            className="realm-btn-line inline-flex items-center gap-2 px-6 py-3.5 text-xs uppercase tracking-widest font-display text-ivory/80 hover:text-ivory"
          >
            View Rounds &amp; Guidelines
          </a>
        </div>
      </div>
    </section>
  );
}
