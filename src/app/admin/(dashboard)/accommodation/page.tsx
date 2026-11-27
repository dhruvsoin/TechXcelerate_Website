import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/components/admin/auth/session";
import { listAccommodationRequests } from "@/components/admin/data/sample-data";
import { DataTable } from "@/components/admin/DataTable";
import { formatDate, formatDateTime } from "@/components/admin/format";
import { PageSection } from "@/components/admin/PageSection";
import { styles } from "@/components/admin/styles";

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

  return (
    <DataTable
      label="Accommodation requests"
      emptyMessage="No accommodation requests yet."
      headers={["Request", "Contact", "Registration", "People", "Arrival", "Departure", "Nights", "Food or other needs", "Special requests", "Received"]}
      rows={requests.map((item) => ({
        key: item.id,
        cells: [
          <span key="id" className="whitespace-nowrap">{item.id}</span>,
          <div key="contact">
            {item.contactName}
            <br />
            {item.email}
            <br />
            {item.phone}
          </div>,
          item.registrationId ? (
            <Link key="registration" href={`/admin/registrations/${item.registrationId}`} className={`${styles.link} whitespace-nowrap`}>
              {item.registrationId}
            </Link>
          ) : (
            "Not linked"
          ),
          item.people,
          formatDate(item.arrival),
          formatDate(item.departure),
          item.nights,
          item.foodNeeds || "None",
          item.specialRequests || "None",
          formatDateTime(item.createdAt),
        ],
      }))}
    />
  );
}
