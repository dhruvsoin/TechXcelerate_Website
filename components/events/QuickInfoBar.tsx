import type { EventConfig } from "@/types/event";
import { isTBA } from "@/content/events";

export default function QuickInfoBar({ event }: { event: EventConfig }) {
  const items = [
    { label: "Participation", value: event.participationType },
    { label: "Team Size", value: event.teamSize.text },
    { label: "Dates", value: event.date },
    { label: "Timing", value: event.time },
    { label: "Venue", value: event.venue },
    { label: "Duration", value: event.duration },
  ];

  return (
    <div className="relative z-10 -mt-8 mx-auto max-w-6xl px-6 sm:px-10">
      <div className="relative overflow-hidden rounded-lg border border-gold/30 bg-navy-900/90 p-6 shadow-2xl backdrop-blur-md">
        <span className="realm-corners" aria-hidden="true" />
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {items.map((it) => (
            <div key={it.label} className="border-r border-gold/10 last:border-none pr-3">
              <dt className="label text-[0.68rem] text-gold/75 mb-1">{it.label}</dt>
              <dd className="font-sans text-sm font-medium text-ivory">
                {isTBA(it.value) ? <span className="realm-tba font-serif italic">{it.value}</span> : it.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
