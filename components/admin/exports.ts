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

/** Where the payment check stands, for National registrations with a fee. */
function paymentCheck(item: { category: string; feeInr: number; verificationStatus: string }) {
  if (item.category === "international" || item.feeInr === 0) return "Not needed";
  return item.verificationStatus === "not_required" ? "to check" : item.verificationStatus;
}

export async function buildCsv(type: ExportType, filters: RegistrationFilters) {
  if (type === "registrations") {
    const events = await listEvents();
    const eventNames = new Map(events.map((event) => [event.id, event.name]));
    const registrations = await listRegistrations(filters, { withMembers: true });

    return toCsv(
      ["Registration ID", "Received", "Event", "Team name", "Team lead", "Email", "Phone", "College", "Category", "Country", "Student ID check", "Payment check", "Team size", "Other team members", "Accommodation request"],
      registrations.map((item) => [
        item.code,
        item.createdAt,
        eventNames.get(item.eventId) ?? item.eventId,
        item.teamName,
        item.leadName,
        item.email,
        item.phone,
        item.college,
        item.category === "international" ? "International" : "National",
        item.country,
        item.category === "international" ? item.verificationStatus : "Not needed",
        paymentCheck(item),
        item.teamSize,
        item.members.map((member) => `${member.name} <${member.email}> ${member.phone}`).join("; "),
        item.hasAccommodation ? "Yes" : "No",
      ]),
    );
  }

  if (type === "accommodation") {
    const requests = await listAccommodationRequests();
    return toCsv(
      ["Request ID", "Received", "Registration ID", "Contact name", "Email", "Phone", "College", "Gender", "People", "Arrival", "Departure", "Nights", "Notes", "Status"],
      requests.map((item) => [
        item.id,
        item.createdAt,
        item.registrationCode,
        item.contactName,
        item.email,
        item.phone,
        item.college,
        item.gender,
        item.people,
        item.arrival,
        item.departure,
        item.nights,
        item.notes,
        item.status, // the word stored in the database
      ]),
    );
  }

  const queries = await listQueries();
  return toCsv(
    ["Query ID", "Received", "Category", "Subject", "Name", "Email", "Phone", "Message", "Status"],
    queries.map((item) => [
      item.id,
      item.createdAt,
      item.category,
      item.subject,
      item.name,
      item.email,
      item.phone,
      item.message,
      item.status, // the word stored in the database
    ]),
  );
}
