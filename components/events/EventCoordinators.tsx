import type { EventConfig } from "@/types/event";
import { DecreeSectionHeader } from "./DecreePrimitives";

export function EventCoordinators({ event }: { event: EventConfig }) {
  const hasStudentCoordinators = event.coordinators.length > 0;
  const hasFacultyCoordinators =
    Array.isArray(event.facultyCoordinators) && event.facultyCoordinators.length > 0;

  return (
    <section>
      <DecreeSectionHeader
        eyebrow="Envoys & Stewards"
        title="Coordinator Details"
      />

      {!hasStudentCoordinators && !hasFacultyCoordinators ? (
        <div className="border-l-2 border-[#98702D]/65 pl-5 py-2">
          <p className="decree-quote-ink">
            The names and dispatches of the appointed event stewards will be
            inscribed here shortly.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {hasStudentCoordinators && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
              {event.coordinators.map((c, i) => (
                <div key={i} className="border-l-2 border-[#98702D]/65 pl-5 py-1">
                  <p className="decree-kicker text-[0.64rem] font-semibold mb-1">
                    {c.role || "Event Steward"}
                  </p>
                  <p className="decree-subheading-ink text-[1.15rem] sm:text-[1.3rem]">
                    {c.name}
                  </p>
                  {c.phone && (
                    <a
                      href={`tel:${c.phone.replace(/\s+/g, "")}`}
                      className="block decree-body-ink mt-1.5 hover:text-[#651E24] underline decoration-[#98702D]/45 underline-offset-4 transition-colors"
                    >
                      {c.phone}
                    </a>
                  )}
                  {c.email && (
                    <a
                      href={`mailto:${c.email}`}
                      className="block decree-body-ink mt-0.5 hover:text-[#651E24] underline decoration-[#98702D]/45 underline-offset-4 transition-colors break-all"
                    >
                      {c.email}
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}

          {hasFacultyCoordinators && (
            <div className="pt-2">
              <p className="decree-kicker text-[0.64rem] font-semibold mb-1.5">
                Faculty Counsel
              </p>
              <p className="decree-body-ink">
                {event.facultyCoordinators!.join("  ✦  ")}
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
