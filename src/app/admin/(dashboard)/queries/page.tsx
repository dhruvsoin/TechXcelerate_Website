import type { Metadata } from "next";
import { requireAdmin } from "@/components/admin/auth/session";
import { listQueries } from "@/components/admin/data/sample-data";
import { DataTable } from "@/components/admin/DataTable";
import { formatDateTime } from "@/components/admin/format";
import { PageSection } from "@/components/admin/PageSection";
import { styles } from "@/components/admin/styles";

export const metadata: Metadata = { title: "Queries" };

export default function QueriesPage() {
  return (
    <PageSection title="Query inbox">
      <Inbox />
    </PageSection>
  );
}

async function Inbox() {
  await requireAdmin();
  const queries = await listQueries();

  return (
    <DataTable
      label="Queries"
      emptyMessage="No queries yet."
      headers={["Received", "Category", "From", "Message"]}
      rows={queries.map((item) => ({
        key: item.id,
        cells: [
          <span key="received" className="whitespace-nowrap">{formatDateTime(item.createdAt)}</span>,
          item.category,
          <div key="from">
            {item.name}
            <br />
            <a href={`mailto:${item.email}`} className={styles.link}>
              {item.email}
            </a>
          </div>,
          <p key="message" className="min-w-64 whitespace-pre-wrap">{item.message}</p>,
        ],
      }))}
    />
  );
}
