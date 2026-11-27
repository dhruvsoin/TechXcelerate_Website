import type { Metadata } from "next";
import { requireAdmin } from "@/components/admin/auth/session";
import { countRegistrationsByEvent } from "@/components/admin/data/sample-data";
import { DataTable } from "@/components/admin/DataTable";
import { PageSection } from "@/components/admin/PageSection";

export const metadata: Metadata = { title: "Overview" };

export default function OverviewPage() {
  return (
    <PageSection title="Overview">
      <Counts />
    </PageSection>
  );
}

async function Counts() {
  await requireAdmin();
  const counts = await countRegistrationsByEvent();
  const total = counts.reduce((sum, event) => sum + event.count, 0);

  return (
    <div className="max-w-lg">
      <p className="mb-3 text-sm">
        Total registrations: <strong>{total}</strong>
      </p>
      <DataTable
        label="Registrations by event"
        headers={["Event", "Registrations"]}
        rows={counts.map((event) => ({
          key: event.slug,
          cells: [event.name, event.count],
        }))}
      />
    </div>
  );
}
