import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/components/admin/auth/session";
import { listAccommodationRequests } from "@/components/admin/data/sample-data";
import { DataTable } from "@/components/admin/DataTable";
import { ExportButton } from "@/components/admin/ExportButton";
import { formatDate, formatDateTime, shortId } from "@/components/admin/format";
import { PageSection } from "@/components/admin/PageSection";
import { accommodationStatuses } from "@/components/admin/status";
import { StatusCell } from "@/components/admin/StatusCell";
import { styles } from "@/components/admin/styles";
import { setAccommodationStatusAction } from "../status-actions";

export const metadata: Metadata = { title: "Accommodation" };

export default function AccommodationPage() {
  return (
    <PageSection title="Accommodation requests">
      <Requests />
    </PageSection>
  );
}

async function Requests() {
  await requireAdmin();
  const requests = await listAccommodationRequests();
  const pending = requests.filter((item) => item.status === "pending").length;

  return (
    <DataTable
      label="Accommodation requests"
      toolbar={
        <p className="text-(--muted)">
          {requests.length} {requests.length === 1 ? "request" : "requests"}, {pending} pending
        </p>
      }
      actions={<ExportButton type="accommodation" />}
      emptyMessage="No accommodation requests yet."
      headers={["Request", "Contact", "College", "People", "Stay", "Nights", "Notes", "Status"]}
      numeric={["People", "Nights"]}
      rows={requests.map((item) => ({
        key: item.id,
        cells: [
          // The linked registration, with this request's short reference underneath.
          <div key="id">
            {item.registrationCode ? (
              <Link href={`/admin/registrations/${item.registrationCode}`} className={`${styles.link} whitespace-nowrap`}>
                {item.registrationCode}
              </Link>
            ) : (
              <span className="text-(--muted)">Not linked</span>
            )}
            <div className={styles.subtle}>
              {shortId(item.id)} · {formatDateTime(item.createdAt)}
            </div>
          </div>,
          <div key="contact" className="min-w-36">
            {item.contactName}
            <div className={styles.subtle}>{item.phone}</div>
            <div className={`${styles.subtle} break-all`}>{item.email}</div>
          </div>,
          <div key="college" className="min-w-32">
            {item.college}
            <div className={`${styles.subtle} capitalize`}>{item.gender}</div>
          </div>,
          item.people,
          <div key="stay" className="whitespace-nowrap">
            {formatDate(item.arrival)}
            <div className={styles.subtle}>to {formatDate(item.departure)}</div>
          </div>,
          item.nights,
          <p key="notes" className="min-w-24 whitespace-pre-wrap">{item.notes || "None"}</p>,
          <StatusCell
            key="status"
            action={setAccommodationStatusAction}
            id={item.id}
            reference={shortId(item.id)}
            status={item.status}
            words={accommodationStatuses}
          />,
        ],
      }))}
    />
  );
}
