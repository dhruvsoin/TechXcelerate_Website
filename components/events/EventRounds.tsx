import type { EventConfig, CompetitionRound } from "@/types/event";

export default function EventRounds({ event }: { event: EventConfig }) {
  const rounds = event.rounds || [];

  return (
    <section id="rounds" className="py-16 border-t border-gold/15 bg-navy-950/70">
      <div className="mx-auto max-w-6xl px-6 sm:px-10">
        <div className="mb-12">
          <p className="label text-gold/80 mb-2">Section II</p>
          <h2 className="font-display text-3xl sm:text-4xl text-ivory font-semibold">
            Competition Stages &amp; Rounds
          </h2>
          <p className="mt-2 font-serif text-lg italic text-cream/75">
            {rounds.length === 0
              ? "Official round structure and format details will be announced soon."
              : rounds.length === 1
                ? "A single comprehensive endurance stage determining the winners."
                : `Structured across ${rounds.length} progressive elimination and performance rounds.`}
          </p>
        </div>

        {rounds.length === 0 ? (
          <div className="rounded-lg border border-gold/20 bg-navy-900/60 p-8 text-center relative overflow-hidden backdrop-blur-sm">
            <span className="realm-corners" aria-hidden="true" />
            <p className="font-serif text-lg italic realm-tba">
              Round-wise structure and timelines are currently TBA.
            </p>
          </div>
        ) : (
          <div className="relative space-y-8">
            {rounds.map((round: CompetitionRound) => {
            return (
              <div
                key={round.roundNumber}
                className="relative rounded-lg border border-gold/25 bg-navy-900/70 p-6 sm:p-8 backdrop-blur-sm transition-all hover:border-gold/45"
              >
                <span className="realm-corners" aria-hidden="true" />

                {/* Round Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gold/15 pb-4 mb-6">
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-full border border-gold/40 bg-gold/10 font-display text-sm font-semibold text-gold-bright">
                      {round.roundNumber}
                    </span>
                    <div>
                      <h3 className="font-display text-xl sm:text-2xl font-semibold text-ivory">
                        {round.title}
                      </h3>
                      {round.format && (
                        <p className="label text-[0.65rem] text-gold/70 mt-0.5">{round.format}</p>
                      )}
                    </div>
                  </div>

                  {round.duration && (
                    <span className="rounded border border-gold/20 bg-navy-950/60 px-3 py-1 font-mono text-xs text-gold-bright">
                      {round.duration}
                    </span>
                  )}
                </div>

                {/* Round Description & Task */}
                <div className="space-y-4 text-cream/90 font-sans text-sm sm:text-base leading-relaxed">
                  <p>{round.description}</p>

                  {round.task && (
                    <div className="rounded border border-gold/15 bg-navy-950/40 p-4">
                      <p className="label text-[0.68rem] text-gold-bright mb-1">Assigned Objective / Task</p>
                      <p className="text-ivory text-sm">{round.task}</p>
                    </div>
                  )}

                  {/* Round-specific rules / instructions */}
                  {round.guidelines && round.guidelines.length > 0 && (
                    <div className="mt-4">
                      <p className="label text-[0.68rem] text-gold/80 mb-2">Instructions &amp; Parameters</p>
                      <ul className="list-disc list-inside space-y-1.5 text-sm text-cream/80">
                        {round.guidelines.map((g, idx) => (
                          <li key={idx} className="leading-normal">
                            {g}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Deliverables & Advancement */}
                  <div className="mt-6 pt-4 border-t border-gold/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {round.deliverables && round.deliverables.length > 0 && (
                      <div>
                        <p className="label text-[0.65rem] text-gold/70 mb-1">Expected Deliverables</p>
                        <ul className="text-xs text-cream/80 space-y-1">
                          {round.deliverables.map((d, dIdx) => (
                            <li key={dIdx} className="flex items-center gap-1.5">
                              <span className="text-gold" aria-hidden="true">&bull;</span>
                              <span>{d}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {round.advancementCriteria && (
                      <div>
                        <p className="label text-[0.65rem] text-gold/70 mb-1">Advancement / Outcome</p>
                        <p className="text-xs text-cream/80 font-serif italic">
                          {round.advancementCriteria}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
