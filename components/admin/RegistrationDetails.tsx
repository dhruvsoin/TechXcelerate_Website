// Everything about one registration (PRD FR-10). Used by the side panel and the full page.
// This runs on the server. The page that shows it must call requireAdmin() first.

import { listAccommodationRequests, listEvents } from "./data/sample-data";
import { DataTable } from "./DataTable";
import { DetailList } from "./DetailList";
import { formatDate, formatDateTime, shortId } from "./format";
import { StatusLabel } from "./StatusLabel";
import { styles } from "./styles";
import type { Registration } from "./types";

export async function RegistrationDetails({ registration }: { registration: Registration }) {
  const events = await listEvents();
  const event = events.find((item) => item.id === registration.eventId);
  const stays = await listAccommodationRequests(registration.code);

  return (
    <div className="flex flex-col gap-4">
      <DetailList
        items={[
          ["Registration ID", registration.code],
          ["Received", formatDateTime(registration.createdAt)],
          ["Participant or team lead", registration.leadName],
          ["Email", registration.email],
          ["Phone", registration.phone],
          ["College", registration.college],
          // PRD FR-10 asks for this and "Special requests", but the database has no columns yet.
          ["Course and year", "Not collected yet"],
          ["Event", event?.name ?? registration.eventId],
          ["Team name", registration.teamName],
          ["Team size", registration.teamSize],
          [
            "Accommodation request",
            <StatusLabel key="stay" tone={registration.hasAccommodation ? "amber" : "grey"}>
              {registration.hasAccommodation ? "Yes" : "No"}
            </StatusLabel>,
          ],
          ["Special requests", "Not collected yet"],
        ]}
      />

      <DataTable
        label="Team members"
        toolbar={<h3 className={styles.heading}>Other team members</h3>}
        emptyMessage="No other team members."
        headers={["Name", "Email", "Phone"]}
        rows={registration.members.map((member) => ({
          key: member.id,
          cells: [member.name, member.email, member.phone],
        }))}
      />

      <DataTable
        label="Linked accommodation requests"
        toolbar={<h3 className={styles.heading}>Linked accommodation requests</h3>}
        emptyMessage="No accommodation request is linked to this registration."
        headers={["Request", "People", "Stay", "Notes"]}
        numeric={["People"]}
        rows={stays.map((stay) => ({
          key: stay.id,
          cells: [
            <span key="id" className="whitespace-nowrap">{shortId(stay.id)}</span>,
            stay.people,
            <div key="stay" className="whitespace-nowrap">
              {formatDate(stay.arrival)}
              <div className={styles.subtle}>to {formatDate(stay.departure)}</div>
            </div>,
            stay.notes || "None",
          ],
        }))}
      />
    </div>
  );
}
