import type { EventConfig, Coordinator } from "@/types/event";

export default function EventCoordinators({ event }: { event: EventConfig }) {
  const coordinators = event.coordinators || [];

  return (
    <section id="coordinators" className="py-16 border-t border-gold/15 bg-navy-950">
      <div className="mx-auto max-w-6xl px-6 sm:px-10">
        <div className="mb-10">
          <p className="label text-gold/80 mb-2">Section VI</p>
          <h2 className="font-display text-3xl sm:text-4xl text-ivory font-semibold">
            Event Coordinators
          </h2>
          <p className="mt-2 font-serif text-lg italic text-cream/75">
            Official student heads and coordinators designated for {event.name}.
          </p>
        </div>

        {coordinators.length === 0 ? (
          <div className="rounded-lg border border-gold/20 bg-navy-900/60 p-8 text-center relative overflow-hidden backdrop-blur-sm">
            <span className="realm-corners" aria-hidden="true" />
            <p className="font-serif text-lg italic realm-tba">
              Event coordinator contact details are currently TBA.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {coordinators.map((c: Coordinator, idx: number) => (
              <div
                key={idx}
                className="rounded-lg border border-gold/20 bg-navy-900/60 p-5 relative overflow-hidden backdrop-blur-sm"
              >
                <span className="realm-corners" aria-hidden="true" />
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="label text-[0.65rem] text-gold-bright">
                    {c.role}
                  </span>
                </div>

                <h3 className="font-display text-lg font-semibold text-ivory">
                  {c.name}
                </h3>

              {c.phone && (
                <div className="mt-3">
                  <a
                    href={`tel:${c.phone.replace(/[^0-9+]/g, "")}`}
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-gold/90 hover:text-gold-bright transition-colors"
                  >
                    <svg className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <span>{c.phone}</span>
                  </a>
                </div>
              )}

              {c.email && (
                <div className="mt-1">
                  <a
                    href={`mailto:${c.email}`}
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-gold/90 hover:text-gold-bright transition-colors"
                  >
                    <svg className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span>{c.email}</span>
                  </a>
                </div>
              )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
