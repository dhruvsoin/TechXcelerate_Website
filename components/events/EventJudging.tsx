import type { EventConfig } from "@/types/event";
import { DecreeSectionHeader } from "./DecreePrimitives";

export function EventJudging({ event }: { event: EventConfig }) {
  return (
    <section>
      <DecreeSectionHeader
        eyebrow="Measures of Merit"
        title="Judging Criteria"
      />

      {event.judgingCriteria.length === 0 ? (
        <div className="border-l-2 border-[#98702D]/65 pl-5 py-2">
          <p className="decree-quote-ink">
            The Council of Adjudicators will decree the final rubric and marks
            weightage shortly.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
          {event.judgingCriteria.map((j, i) => (
            <div
              key={i}
              className="border-b decree-ink-rule pb-5 flex flex-col justify-between"
            >
              <div className="flex items-baseline justify-between gap-4 mb-2">
                <h3 className="decree-subheading-ink text-[1.125rem] sm:text-[1.25rem]">
                  {j.criterion}
                </h3>
                {j.weightage && (
                  <span className="decree-body-ink font-bold text-[#651E24] shrink-0">
                    {j.weightage}
                  </span>
                )}
              </div>
              {j.description && (
                <p className="decree-body-ink text-[#352014]/90">
                  {j.description}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
