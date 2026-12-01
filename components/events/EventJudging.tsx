import type { EventConfig, JudgingCriterion } from "@/types/event";

export default function EventJudging({ event }: { event: EventConfig }) {
  const criteria = event.judgingCriteria || [];

  return (
    <section id="judging" className="py-16 border-t border-gold/15 bg-navy-950">
      <div className="mx-auto max-w-6xl px-6 sm:px-10">
        <div className="mb-10">
          <p className="label text-gold/80 mb-2">Section IV</p>
          <h2 className="font-display text-3xl sm:text-4xl text-ivory font-semibold">
            Judging &amp; Evaluation Criteria
          </h2>
          <p className="mt-2 font-serif text-lg italic text-cream/75">
            Key dimensions and scoring metrics considered by the panel of judges.
          </p>
        </div>

        {criteria.length === 0 ? (
          <div className="rounded-lg border border-gold/20 bg-navy-900/60 p-8 text-center relative overflow-hidden backdrop-blur-sm">
            <span className="realm-corners" aria-hidden="true" />
            <p className="font-serif text-lg italic realm-tba">
              Judging &amp; evaluation criteria are currently TBA.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {criteria.map((item: JudgingCriterion, idx: number) => (
            <div
              key={idx}
              className="rounded-lg border border-gold/20 bg-navy-900/60 p-6 relative overflow-hidden backdrop-blur-sm hover:border-gold/40 transition-colors"
            >
              <span className="realm-corners" aria-hidden="true" />
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="font-display text-lg font-semibold text-ivory">
                  {item.criterion}
                </h3>
                {item.weightage && (
                  <span className="rounded bg-gold/15 border border-gold/30 px-2.5 py-0.5 font-mono text-xs font-semibold text-gold-bright">
                    {item.weightage}
                  </span>
                )}
              </div>
              {item.description && (
                <p className="font-sans text-sm text-cream/80 leading-relaxed">
                  {item.description}
                </p>
              )}
            </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
