import type { EventConfig } from "@/types/event";
import { DecreeSectionHeader, toRoman } from "./DecreePrimitives";

export function EventGuidelines({ event }: { event: EventConfig }) {
  return (
    <section>
      <DecreeSectionHeader
        eyebrow="Laws of the Tournament"
        title="Rules & Regulations"
      />

      {event.generalGuidelines.length === 0 ? (
        <div className="border-l-2 border-[#98702D]/65 pl-5 py-2">
          <p className="decree-quote-ink">
            The articles governing fair competition, conduct, and equipment are
            being transcribed and will be proclaimed before opening convocation.
          </p>
        </div>
      ) : (
        <ol className="space-y-3.5">
          {event.generalGuidelines.map((rule, i) => (
            <li
              key={i}
              className="flex items-baseline gap-4 border-b decree-ink-rule pb-3.5 last:border-b-0 last:pb-0"
            >
              <span className="font-[family-name:var(--font-cinzel)] text-sm font-bold text-[#98702D] shrink-0 min-w-[2.2rem]">
                {toRoman(i + 1)}.
              </span>
              <span className="decree-body-ink">
                {rule}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
