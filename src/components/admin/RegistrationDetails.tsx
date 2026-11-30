// Everything about one registration (PRD FR-10). Used by the side panel and the full page.
// This runs on the server. The page that shows it must call requireAdmin() first.

import { listAccommodationRequests, listEvents } from "./data/sample-data";
import { DataTable } from "./DataTable";
import { DetailList } from "./DetailList";
import { formatDate, formatDateTime } from "./format";
import { StatusLabel } from "./StatusLabel";
import { styles } from "./styles";
import type { Registration } from "./types";

export async function RegistrationDetails({ registration }: { registration: Registration }) {
  const events = await listEvents();
  const event = events.find((item) => item.slug === registration.eventSlug);
  const stays = (await listAccommodationRequests()).filter(
    (item) => item.registrationId === registration.id,
  );

  return (
    <div className="flex flex-col gap-4">
      <DetailList
        items={[
          ["Registration ID", registration.id],
          ["Received", formatDateTime(registration.createdAt)],
          ["Participant or team lead", registration.leadName],
          ["Email", registration.email],
          ["Phone", registration.phone],
          ["College", registration.college],
          ["Course and year", registration.courseYear],
          ["Event", event?.name ?? registration.eventSlug],
          [
            "Accommodation needed",
            <StatusLabel key="stay" tone={registration.needsAccommodation ? "amber" : "grey"}>
              {registration.needsAccommodation ? "Yes" : "No"}
            </StatusLabel>,
          ],
          ["Special requests", registration.specialRequests],
        ]}
      />

      <DataTable
        label="Team members"
        toolbar={<h3 className={styles.heading}>Other team members</h3>}
        emptyMessage="No other team members."
        headers={["Name", "Email"]}
        rows={registration.members.map((member) => ({
          key: member.email,
          cells: [member.name, member.email],
        }))}
      />

      <DataTable
        label="Linked accommodation requests"
        toolbar={<h3 className={styles.heading}>Linked accommodation requests</h3>}
        emptyMessage="No accommodation request is linked to this registration."
        headers={["Request", "People", "Stay", "Food or other needs"]}
        numeric={["People"]}
        rows={stays.map((stay) => ({
          key: stay.id,
          cells: [
            <span key="id" className="whitespace-nowrap">{stay.id}</span>,
            stay.people,
            <div key="stay" className="whitespace-nowrap">
              {formatDate(stay.arrival)}
              <div className={styles.subtle}>to {formatDate(stay.departure)}</div>
            </div>,
            stay.foodNeeds || "None",
          ],
        }))}
      />
    </div>
  );
}
