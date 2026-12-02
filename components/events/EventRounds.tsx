import type { EventConfig } from "@/types/event";
import { DecreeSectionHeader, toRoman } from "./DecreePrimitives";

export function EventRounds({ event }: { event: EventConfig }) {
  if (event.rounds.length === 0) {
    return (
      <section id="rounds">
        <DecreeSectionHeader eyebrow="Trials of the Realm" title="Event Rounds" />
        <div className="border-l-2 border-[#98702D]/65 pl-5 py-2">
          <p className="decree-quote-ink">
            The decree governing individual competition stages, tasks, and
            deliverables is being sealed by the stewards and will be proclaimed shortly.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section id="rounds">
      <DecreeSectionHeader eyebrow="Trials of the Realm" title="Event Rounds" />

      <div className="space-y-8">
        {event.rounds.map((round) => (
          <div
            key={round.roundNumber}
            className="border-b decree-ink-rule pb-8 last:border-b-0 last:pb-0"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
              <div>
                <span className="decree-kicker text-[0.68rem] font-semibold block mb-1">
                  Round {toRoman(round.roundNumber)}
                </span>
                <h3 className="decree-subheading-ink text-[1.25rem] sm:text-[1.45rem]">
                  {round.title}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-[family-name:var(--font-cinzel)] text-[0.68rem] uppercase tracking-[0.16em]">
                <span className="text-[#65401F] font-semibold">{round.format}</span>
                <span className="text-[#98702D]" aria-hidden="true">
                  •
                </span>
                <span className="text-[#651E24] font-semibold">{round.duration}</span>
              </div>
            </div>

            <p className="decree-body-ink mb-4">
              {round.description}
            </p>

            {round.task && (
              <div className="mb-4 pl-4 border-l-2 border-[#98702D]/60">
                <p className="decree-kicker text-[0.64rem] font-semibold mb-1">
                  The Charge
                </p>
                <p className="decree-body-ink">
                  {round.task}
                </p>
              </div>
            )}

            {round.guidelines && round.guidelines.length > 0 && (
              <div className="mb-4">
                <p className="decree-kicker text-[0.64rem] font-semibold mb-2">
                  Articles of Conduct
                </p>
                <ul className="space-y-1.5">
                  {round.guidelines.map((g, i) => (
                    <li
                      key={i}
                      className="decree-body-ink flex items-start gap-2.5"
                    >
                      <span
                        className="text-[#98702D] text-[0.7rem] mt-2 shrink-0"
                        aria-hidden="true"
                      >
                        ◆
                      </span>
                      <span>{g}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {round.deliverables && round.deliverables.length > 0 && (
              <div className="mb-4">
                <p className="decree-kicker text-[0.64rem] font-semibold mb-1.5">
                  Required Scrolls &amp; Deliverables
                </p>
                <p className="decree-quote-ink">
                  {round.deliverables.join("  ✦  ")}
                </p>
              </div>
            )}

            {round.advancementCriteria && (
              <p className="decree-body-ink font-bold italic text-[#651E24] mt-3">
                Advancement Decree: {round.advancementCriteria}
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
