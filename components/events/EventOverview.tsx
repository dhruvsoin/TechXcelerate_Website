import type { EventConfig } from "@/types/event";
import { isTBA } from "@/content/events";
import { DecreeSectionHeader } from "./DecreePrimitives";

export function EventOverview({ event }: { event: EventConfig }) {
  return (
    <section>
      <DecreeSectionHeader
        eyebrow="Royal Proclamation"
        title="Overview & Objectives"
      />

      {event.announcementMessage && (
        <aside className="mb-6 pl-5 py-1.5 border-l-2 border-[#651E24]/70">
          <p className="font-[family-name:var(--font-cinzel)] text-[0.68rem] uppercase tracking-[0.22em] text-[#651E24] font-semibold mb-1">
            Royal Dispatch
          </p>
          <p className="decree-quote-ink text-[#4f2622]">
            {event.announcementMessage}
          </p>
        </aside>
      )}

      <p className="decree-body-ink mb-7 first-letter:font-[family-name:var(--font-cinzel-deco)] first-letter:text-4xl first-letter:font-bold first-letter:text-[#651E24] first-letter:float-left first-letter:mr-2.5 first-letter:leading-[0.9] first-letter:pt-1">
        {event.detailedDescription}
      </p>

      <dl className="grid grid-cols-1 sm:grid-cols-3 gap-5 border-t border-b decree-ink-rule py-5">
        <div>
          <dt className="decree-kicker text-[0.65rem] font-semibold mb-1">
            Eligibility
          </dt>
          <dd
            className={
              isTBA(event.eligibility)
                ? "decree-quote-ink text-[#651E24]"
                : "decree-body-ink font-bold"
            }
          >
            {event.eligibility}
          </dd>
        </div>
        <div>
          <dt className="decree-kicker text-[0.65rem] font-semibold mb-1">
            Team Requirements
          </dt>
          <dd className="decree-body-ink font-bold">
            {event.teamSize.text}
          </dd>
        </div>
        <div>
          <dt className="decree-kicker text-[0.65rem] font-semibold mb-1">
            Registration Fee
          </dt>
          <dd className="decree-body-ink font-bold text-[#651E24]">
            {event.fee}
          </dd>
        </div>
      </dl>
    </section>
  );
}
