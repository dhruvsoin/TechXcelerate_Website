import type { EventConfig } from "@/types/event";
import { isTBA } from "@/content/events";

export function QuickInfoBar({ event }: { event: EventConfig }) {
  const items = [
    { label: "Format", value: event.participationType },
    { label: "Team Size", value: event.teamSize.text },
    { label: "Date", value: event.date },
    { label: "Time", value: event.time },
    { label: "Venue", value: event.venue },
    { label: "Duration", value: event.duration },
  ];

  return (
    <section
      aria-label="Event summary details"
      className="border-y decree-ink-rule py-5 sm:py-6"
    >
      <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-y-5 gap-x-4 text-center">
        {items.map((item) => {
          const tba = isTBA(item.value);
          return (
            <div key={item.label} className="px-1">
              <dt className="decree-kicker text-[0.64rem] font-semibold mb-1.5">
                {item.label}
              </dt>
              <dd
                className={
                  tba
                    ? "decree-quote-ink text-[#651E24]"
                    : "decree-body-ink font-bold leading-snug"
                }
              >
                {item.value}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
