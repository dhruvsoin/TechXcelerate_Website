import type { Metadata } from "next";
import { requireAdmin } from "@/components/admin/auth/session";
import { listQueries } from "@/components/admin/data/sample-data";
import { DataTable } from "@/components/admin/DataTable";
import { ExportButton } from "@/components/admin/ExportButton";
import { formatDateTime, shortId } from "@/components/admin/format";
import { PageSection } from "@/components/admin/PageSection";
import { categoryLabel, queryStatuses } from "@/components/admin/status";
import { StatusCell } from "@/components/admin/StatusCell";
import { styles } from "@/components/admin/styles";
import { setQueryStatusAction } from "../status-actions";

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
  const open = queries.filter((item) => item.status === "open").length;
  const inProgress = queries.filter((item) => item.status === "in_progress").length;

  return (
    <DataTable
      label="Queries"
      toolbar={
        <p className="text-(--muted)">
          {queries.length} {queries.length === 1 ? "query" : "queries"}, {open} open, {inProgress} in progress
        </p>
      }
      actions={<ExportButton type="queries" />}
      emptyMessage="No queries yet."
      headers={["Received", "Category", "From", "Subject and message", "Status"]}
      rows={queries.map((item) => ({
        key: item.id,
        cells: [
          <span key="received" className="whitespace-nowrap">{formatDateTime(item.createdAt)}</span>,
          categoryLabel(item.category),
          <div key="from">
            <span className="whitespace-nowrap">{item.name}</span>
            <div className="text-xs">
              <a href={`mailto:${item.email}`} className={styles.link}>
                {item.email}
              </a>
            </div>
            {item.phone && <div className={styles.subtle}>{item.phone}</div>}
          </div>,
          <div key="message" className="min-w-64 break-words">
            <p className="font-medium">{item.subject}</p>
            <p className="whitespace-pre-wrap">{item.message}</p>
          </div>,
          <StatusCell
            key="status"
            action={setQueryStatusAction}
            id={item.id}
            reference={shortId(item.id)}
            status={item.status}
            words={queryStatuses}
          />,
        ],
      }))}
    />
  );
}
