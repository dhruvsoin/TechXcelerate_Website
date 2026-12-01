"use client";

import type { EventConfig } from "@/types/event";

export default function EventRegisterCTA({ event, onRegister }: { event: EventConfig; onRegister: () => void }) {
  return (
    <section className="py-20 border-t border-gold/20 bg-gradient-to-b from-navy-950 via-navy-900 to-navy-950 text-center relative overflow-hidden">
      {/* Decorative center ring */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-96 rounded-full border border-gold/10 opacity-40 blur-sm"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-4xl px-6">
        <p className="label text-gold-bright mb-3">Claim Your Place in the Realm</p>

        <h2 className="font-display text-3xl sm:text-5xl font-semibold text-ivory">
          Ready to Compete in {event.name}?
        </h2>

        <p className="mt-4 font-serif text-lg sm:text-xl italic text-cream/80 max-w-2xl mx-auto">
          {event.status === "pending"
            ? `Additional official specifications for ${event.name} will be published soon. Team participation: ${event.teamSize.text}.`
            : `Participation format: ${event.teamSize.text}. ${event.fee}.`}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onRegister}
            className="realm-btn-gold px-10 py-4 text-xs uppercase tracking-widest font-display font-semibold transition-all text-navy-950 shadow-xl shadow-gold/10 hover:shadow-gold/25 cursor-pointer"
          >
            Register For This Event
          </button>
        </div>
      </div>
    </section>
  );
}
