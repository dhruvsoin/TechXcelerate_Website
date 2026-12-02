import type { EventConfig } from "@/types/event";
import { isTBA } from "@/content/events";
import { DecreeSectionHeader } from "./DecreePrimitives";

export function EventPrizes({ event }: { event: EventConfig }) {
  return (
    <section>
      <DecreeSectionHeader
        eyebrow="Honours & Bounties"
        title="Prizes & Rewards"
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-7 md:gap-6">
        {event.prizes.map((p, i) => {
          const tba = isTBA(p.amount);
          return (
            <div
              key={i}
              className="border-t border-b decree-ink-rule py-5 text-center md:text-left"
            >
              <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                <span className="text-[#98702D] text-xs" aria-hidden="true">
                  ✦
                </span>
                <p className="decree-kicker text-[0.68rem] font-semibold">
                  {p.position}
                </p>
              </div>
              <p
                className={
                  tba
                    ? "decree-quote-ink text-[#651E24]"
                    : "font-[family-name:var(--font-cinzel-deco)] text-2xl sm:text-[1.75rem] font-bold text-[#651E24] tracking-[0.5px] leading-[1.2]"
                }
              >
                {p.amount}
              </p>
              {p.perks && (
                <p className="decree-body-ink mt-2.5 text-[#352014]/90">
                  {p.perks}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
