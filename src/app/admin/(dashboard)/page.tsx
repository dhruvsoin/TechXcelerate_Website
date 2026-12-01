import type { Metadata } from "next";
import { requireAdmin } from "@/components/admin/auth/session";
import { getSummary } from "@/components/admin/data/sample-data";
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
  const summary = await getSummary();

  const cards = [
    { label: "Total registrations", value: summary.total },
    { label: "With accommodation", value: summary.withAccommodation },
    { label: "Open accommodation requests", value: summary.openStays },
    { label: "Open queries", value: summary.openQueries },
  ];

  return (
    <div className="flex flex-col gap-4">
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className={`${styles.card} ${styles.pad} flex flex-col justify-between gap-2`}>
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
        emptyMessage="No events are set up in the database yet."
        rows={summary.events.map((event) => ({
          key: event.id,
          cells: [event.name, event.count],
        }))}
      />
    </div>
  );
}
