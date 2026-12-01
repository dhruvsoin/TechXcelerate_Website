import type { EventConfig } from "@/types/event";
import { isTBA } from "@/content/events";

export default function EventOverview({ event }: { event: EventConfig }) {
  return (
    <section id="overview" className="py-16">
      <div className="mx-auto max-w-6xl px-6 sm:px-10">
        {event.announcementMessage && (
          <div className="mb-10 rounded border border-amber-500/40 bg-amber-950/20 p-5 text-amber-200/90 font-serif text-lg italic text-center">
            {event.announcementMessage}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main detailed description */}
          <div className="lg:col-span-2">
            <p className="label text-gold/80 mb-2">Section I</p>
            <h2 className="font-display text-2xl sm:text-3xl text-ivory mb-6 font-semibold">
              About the Competition
            </h2>
            <div className="prose prose-invert max-w-none text-cream/90 font-sans text-base leading-relaxed space-y-4">
              <p>{event.detailedDescription}</p>
            </div>
          </div>

          {/* Eligibility & participation sidebar */}
          <div className="lg:col-span-1">
            <div className="rounded-lg border border-gold/20 bg-navy-900/60 p-6 relative overflow-hidden">
              <span className="realm-corners" aria-hidden="true" />
              <h3 className="font-display text-lg text-gold-bright mb-4 font-semibold uppercase tracking-wider">
                Eligibility &amp; Entry
              </h3>
              <div className="space-y-4 font-sans text-sm text-ivory/90">
                <div>
                  <p className="label text-[0.65rem] text-gold/70">Eligibility</p>
                  <p className="mt-1">
                    {isTBA(event.eligibility) ? <span className="realm-tba">{event.eligibility}</span> : event.eligibility}
                  </p>
                </div>
                <div>
                  <p className="label text-[0.65rem] text-gold/70">Team Formation</p>
                  <p className="mt-1">{event.teamSize.text}</p>
                </div>
                <div>
                  <p className="label text-[0.65rem] text-gold/70">Registration Fee</p>
                  <p className="mt-1">{event.fee}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
