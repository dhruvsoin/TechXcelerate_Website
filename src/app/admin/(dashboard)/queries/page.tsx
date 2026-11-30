import type { Metadata } from "next";
import { requireAdmin } from "@/components/admin/auth/session";
import { listQueries } from "@/components/admin/data/sample-data";
import { DataTable } from "@/components/admin/DataTable";
import { ExportButton } from "@/components/admin/ExportButton";
import { formatDateTime } from "@/components/admin/format";
import { PageSection } from "@/components/admin/PageSection";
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

  return (
    <DataTable
      label="Queries"
      toolbar={
        <p className="text-(--muted)">
          {queries.length} {queries.length === 1 ? "query" : "queries"}, {open} open
        </p>
      }
      actions={<ExportButton type="queries" />}
      emptyMessage="No queries yet."
      headers={["Received", "Category", "From", "Message", "Status"]}
      rows={queries.map((item) => ({
        key: item.id,
        cells: [
          <span key="received" className="whitespace-nowrap">{formatDateTime(item.createdAt)}</span>,
          item.category,
          <div key="from">
            <span className="whitespace-nowrap">{item.name}</span>
            <div className="text-xs">
              <a href={`mailto:${item.email}`} className={styles.link}>
                {item.email}
              </a>
            </div>
          </div>,
          <p key="message" className="min-w-64 whitespace-pre-wrap">{item.message}</p>,
          <StatusCell
            key="status"
            action={setQueryStatusAction}
            id={item.id}
            done={item.status === "answered"}
            label={item.status === "answered" ? "Answered" : "Open"}
            nextStatus={item.status === "answered" ? "open" : "answered"}
            buttonText={item.status === "answered" ? "Mark open" : "Mark answered"}
          />,
        ],
      }))}
    />
  );
}
