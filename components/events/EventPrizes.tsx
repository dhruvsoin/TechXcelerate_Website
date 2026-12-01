import type { EventConfig, PrizeItem } from "@/types/event";
import { isTBA } from "@/content/events";

export default function EventPrizes({ event }: { event: EventConfig }) {
  const prizes = event.prizes || [];

  return (
    <section id="prizes" className="py-16 border-t border-gold/15 bg-navy-900/50">
      <div className="mx-auto max-w-6xl px-6 sm:px-10">
        <div className="mb-10 text-center">
          <p className="label text-gold/80 mb-2">Section V</p>
          <h2 className="font-display text-3xl sm:text-4xl text-ivory font-semibold">
            Prizes &amp; Recognition
          </h2>
          <p className="mt-2 font-serif text-lg italic text-cream/75">
            Honors, trophies, and awards presented to top performers.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 justify-center max-w-4xl mx-auto">
          {prizes.map((p: PrizeItem, idx: number) => {
            const isFirst = idx === 0;
            return (
              <div
                key={p.position}
                className={`relative rounded-lg border p-6 text-center overflow-hidden transition-all backdrop-blur-sm ${
                  isFirst
                    ? "border-gold/50 bg-gradient-to-b from-gold/10 to-navy-900/90 shadow-xl shadow-gold/5"
                    : "border-gold/20 bg-navy-950/70"
                }`}
              >
                <span className="realm-corners" aria-hidden="true" />
                <p className="label text-xs font-semibold text-gold-bright mb-2">
                  {p.position}
                </p>

                <p className="font-display text-2xl sm:text-3xl font-semibold text-ivory my-2">
                  {isTBA(p.amount) ? <span className="realm-tba font-serif">{p.amount}</span> : p.amount}
                </p>

                {p.perks && (
                  <p className="font-sans text-xs text-cream/80 mt-2">
                    {p.perks}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
