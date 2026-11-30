// What goes into each CSV file.
import { toCsv } from "./csv";
import {
  listAccommodationRequests,
  listEvents,
  listQueries,
  listRegistrations,
} from "./data/sample-data";
import type { RegistrationFilters } from "./types";

export const exportTypes = ["registrations", "accommodation", "queries"] as const;
export type ExportType = (typeof exportTypes)[number];

export async function buildCsv(type: ExportType, filters: RegistrationFilters) {
  if (type === "registrations") {
    const events = await listEvents();
    const eventNames = new Map(events.map((event) => [event.slug, event.name]));
    const registrations = await listRegistrations(filters);

    return toCsv(
      ["Registration ID", "Received", "Event", "Team lead", "Email", "Phone", "College", "Course and year", "Other team members", "Accommodation needed", "Special requests"],
      registrations.map((item) => [
        item.id,
        item.createdAt,
        eventNames.get(item.eventSlug) ?? item.eventSlug,
        item.leadName,
        item.email,
        item.phone,
        item.college,
        item.courseYear,
        item.members.map((member) => `${member.name} <${member.email}>`).join("; "),
        item.needsAccommodation ? "Yes" : "No",
        item.specialRequests,
      ]),
    );
  }

  if (type === "accommodation") {
    const requests = await listAccommodationRequests();
    return toCsv(
      ["Request ID", "Received", "Registration ID", "Contact name", "Email", "Phone", "People", "Arrival", "Departure", "Nights", "Food or other needs", "Special requests", "Status"],
      requests.map((item) => [
        item.id,
        item.createdAt,
        item.registrationId,
        item.contactName,
        item.email,
        item.phone,
        item.people,
        item.arrival,
        item.departure,
        item.nights,
        item.foodNeeds,
        item.specialRequests,
        item.status === "handled" ? "Handled" : "New",
      ]),
    );
  }

  const queries = await listQueries();
  return toCsv(
    ["Query ID", "Received", "Category", "Name", "Email", "Message", "Status"],
    queries.map((item) => [
      item.id,
      item.createdAt,
      item.category,
      item.name,
      item.email,
      item.message,
      item.status === "answered" ? "Answered" : "Open",
    ]),
  );
}
