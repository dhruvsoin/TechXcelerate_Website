import type { Metadata } from "next";
import { requireAdmin } from "@/components/admin/auth/session";
import {
  countRegistrationsByEvent,
  listAccommodationRequests,
  listQueries,
  listRegistrations,
} from "@/components/admin/data/sample-data";
import { DataTable } from "@/components/admin/DataTable";
import { PageSection } from "@/components/admin/PageSection";
import { styles } from "@/components/admin/styles";

export const metadata: Metadata = { title: "Overview" };

export default function OverviewPage() {
  return (
    <PageSection title="Overview">
      <Summary />
    </PageSection>
  );
}

async function Summary() {
  await requireAdmin();
  const counts = await countRegistrationsByEvent();
  const registrations = await listRegistrations({ search: "", eventSlug: "", accommodation: "" });
  const stays = await listAccommodationRequests();
  const queries = await listQueries();

  const cards = [
    { label: "Total registrations", value: registrations.length },
    { label: "With accommodation", value: registrations.filter((item) => item.needsAccommodation).length },
    { label: "Open accommodation requests", value: stays.filter((item) => item.status === "new").length },
    { label: "Open queries", value: queries.filter((item) => item.status === "open").length },
  ];

  return (
    <div className="flex flex-col gap-4">
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className={`${styles.card} flex flex-col justify-between gap-2 p-4`}>
            <dt className="text-xs font-medium text-(--muted)">{card.label}</dt>
            <dd className="text-2xl font-semibold tabular-nums">{card.value}</dd>
          </div>
        ))}
      </dl>

      <DataTable
        label="Registrations by event"
        toolbar={<h2 className={styles.heading}>Registrations by event</h2>}
        headers={["Event", "Registrations"]}
        numeric={["Registrations"]}
        rows={counts.map((event) => ({
          key: event.slug,
          cells: [event.name, event.count],
        }))}
      />
    </div>
  );
}
