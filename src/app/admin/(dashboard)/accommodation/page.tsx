import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/components/admin/auth/session";
import { listAccommodationRequests } from "@/components/admin/data/sample-data";
import { DataTable } from "@/components/admin/DataTable";
import { ExportButton } from "@/components/admin/ExportButton";
import { formatDate, formatDateTime } from "@/components/admin/format";
import { PageSection } from "@/components/admin/PageSection";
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
  const open = requests.filter((item) => item.status === "new").length;

  return (
    <DataTable
      label="Accommodation requests"
      toolbar={
        <p className="text-(--muted)">
          {requests.length} {requests.length === 1 ? "request" : "requests"}, {open} new
        </p>
      }
      actions={<ExportButton type="accommodation" />}
      emptyMessage="No accommodation requests yet."
      headers={["Request", "Contact", "Registration", "People", "Stay", "Nights", "Needs and requests", "Status"]}
      numeric={["People", "Nights"]}
      rows={requests.map((item) => ({
        key: item.id,
        cells: [
          <div key="id" className="whitespace-nowrap">
            {item.id}
            <div className={styles.subtle}>{formatDateTime(item.createdAt)}</div>
          </div>,
          <div key="contact" className="whitespace-nowrap">
            {item.contactName} <span className={styles.subtle}>· {item.phone}</span>
            <div className={styles.subtle}>{item.email}</div>
          </div>,
          item.registrationId ? (
            <Link key="registration" href={`/admin/registrations/${item.registrationId}`} className={`${styles.link} whitespace-nowrap`}>
              {item.registrationId}
            </Link>
          ) : (
            <span key="registration" className="whitespace-nowrap text-(--muted)">Not linked</span>
          ),
          item.people,
          <div key="stay" className="whitespace-nowrap">
            {formatDate(item.arrival)}
            <div className={styles.subtle}>to {formatDate(item.departure)}</div>
          </div>,
          item.nights,
          <div key="needs" className="min-w-56">
            {item.foodNeeds || (item.specialRequests ? "" : "None")}
            {item.specialRequests && <div className={styles.subtle}>{item.specialRequests}</div>}
          </div>,
          <StatusCell
            key="status"
            action={setAccommodationStatusAction}
            id={item.id}
            done={item.status === "handled"}
            label={item.status === "handled" ? "Handled" : "New"}
            nextStatus={item.status === "handled" ? "new" : "handled"}
            buttonText={item.status === "handled" ? "Mark new" : "Mark handled"}
          />,
        ],
      }))}
    />
  );
}
