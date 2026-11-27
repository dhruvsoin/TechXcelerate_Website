import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/components/admin/auth/session";
import {
  getRegistration,
  listAccommodationRequests,
  listEvents,
} from "@/components/admin/data/sample-data";
import { DataTable } from "@/components/admin/DataTable";
import { DetailList } from "@/components/admin/DetailList";
import { formatDate, formatDateTime } from "@/components/admin/format";
import { PageSection } from "@/components/admin/PageSection";
import { styles } from "@/components/admin/styles";

export const metadata: Metadata = { title: "Registration details" };

type Params = Promise<{ id: string }>;

export default function RegistrationPage({ params }: { params: Params }) {
  return (
    <PageSection title="Registration details">
      <Details params={params} />
    </PageSection>
  );
}

async function Details({ params }: { params: Params }) {
  await requireAdmin();

  const { id } = await params;
  const registration = await getRegistration(id);
  const back = (
    <p className="mb-3 text-sm">
      <Link href="/admin/registrations" className={styles.link}>
        Back to all registrations
      </Link>
    </p>
  );

  if (!registration) {
    return (
      <>
        {back}
        <p className="text-sm">No registration has this ID. It may have been deleted.</p>
      </>
    );
  }

  const events = await listEvents();
  const event = events.find((item) => item.slug === registration.eventSlug);
  const stays = (await listAccommodationRequests()).filter(
    (item) => item.registrationId === registration.id,
  );

  return (
    <>
      {back}
      <DetailList
        items={[
          ["Registration ID", registration.id],
          ["Received", formatDateTime(registration.createdAt)],
          ["Event", event?.name ?? registration.eventSlug],
          ["Participant or team lead", registration.leadName],
          ["Email", registration.email],
          ["Phone", registration.phone],
          ["College", registration.college],
          ["Course and year", registration.courseYear],
          ["Accommodation needed", registration.needsAccommodation ? "Yes" : "No"],
          ["Special requests", registration.specialRequests],
        ]}
      />

      <h2 className="mt-6 mb-2 font-semibold text-(--navy)">Other team members</h2>
      <DataTable
        label="Team members"
        emptyMessage="No other team members."
        headers={["Name", "Email"]}
        rows={registration.members.map((member) => ({
          key: member.email,
          cells: [member.name, member.email],
        }))}
      />

      <h2 className="mt-6 mb-2 font-semibold text-(--navy)">Linked accommodation requests</h2>
      <DataTable
        label="Linked accommodation requests"
        emptyMessage="No accommodation request is linked to this registration."
        headers={["Request", "People", "Arrival", "Departure"]}
        rows={stays.map((stay) => ({
          key: stay.id,
          cells: [stay.id, stay.people, formatDate(stay.arrival), formatDate(stay.departure)],
        }))}
      />
    </>
  );
}
