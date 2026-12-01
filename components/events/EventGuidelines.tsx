import type { EventConfig } from "@/types/event";

export default function EventGuidelines({ event }: { event: EventConfig }) {
  const rules = event.generalGuidelines || [];

  return (
    <section id="guidelines" className="py-16 border-t border-gold/15 bg-navy-900/40">
      <div className="mx-auto max-w-6xl px-6 sm:px-10">
        <div className="mb-10">
          <p className="label text-gold/80 mb-2">Section III</p>
          <h2 className="font-display text-3xl sm:text-4xl text-ivory font-semibold">
            Rules &amp; Regulations
          </h2>
          <p className="mt-2 font-serif text-lg italic text-cream/75">
            Official guidelines enforced throughout the competition by presiding event heads.
          </p>
        </div>

        <div className="rounded-lg border border-gold/25 bg-navy-950/80 p-6 sm:p-8 backdrop-blur-sm relative overflow-hidden">
          <span className="realm-corners" aria-hidden="true" />

          {rules.length === 0 ? (
            <p className="font-serif text-base italic realm-tba text-center">
              Official competition guidelines are currently TBA.
            </p>
          ) : (
            <ul className="space-y-3 font-sans text-sm sm:text-base text-cream/90">
              {rules.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-gold/40 text-[0.65rem] font-mono text-gold-bright mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{rule}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
