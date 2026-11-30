/*
 * FAKE SAMPLE DATA. Every person, college, email and phone number here is made up.
 *
 * This is the only file that holds data. To use the real database later, rewrite the
 * bodies of the exported functions with Supabase queries and keep their names.
 * The pages do not need to change.
 *
 * Changes (status, delete, add admin, open/close) are kept in memory only, so they reset
 * when you restart the app.
 */

import { isDemoMode } from "../auth/config";
import type {
  AccommodationRequest,
  AccommodationStatus,
  FestEvent,
  Query,
  QueryStatus,
  RecordKind,
  Registration,
  RegistrationFilters,
  Role,
} from "../types";

// The PRD names eight of the ten events. Spellings are still to be confirmed (PRD section 11).
const events: FestEvent[] = [
  { slug: "hackathon", name: "Hackathon" },
  { slug: "dataforge", name: "DataForge" },
  { slug: "promptathon", name: "Promptathon" },
  { slug: "ctf", name: "CTF" },
  { slug: "valorant", name: "Valorant" },
  { slug: "tech-quiz", name: "Tech Quiz" },
  { slug: "anime-design", name: "Anime Design" },
  { slug: "it-manager", name: "IT Manager" },
  { slug: "event-9", name: "Event 9 (name TBA)" },
  { slug: "event-10", name: "Event 10 (name TBA)" },
];

function sampleRegistrations(): Registration[] {
  // [id, event, lead, college, course and year, team member names, needs stay, special request, date]
  const rows: [string, string, string, string, string, string[], boolean, string, string][] = [
    ["TXC-HACK-0001", "hackathon", "Asha Verma", "Example College of Science", "BCA, Year 3", ["Rohit Das", "Meera Iyer"], true, "Vegetarian food, please.", "2026-11-20T09:15:00+05:30"],
    ["TXC-HACK-0002", "hackathon", "Imran Sheikh", "Sample Institute of Technology", "BSc CS, Year 2", ["Priya Nair"], false, "", "2026-11-21T14:02:00+05:30"],
    ["TXC-DATA-0001", "dataforge", "Divya Menon", "Demo Arts and Science College", "MCA, Year 1", ["Karan Gill"], false, "", "2026-11-21T18:40:00+05:30"],
    ["TXC-PROM-0001", "promptathon", "Joel Mathew", "Example College of Science", "BCA, Year 2", ["Sana Qureshi"], false, "", "2026-11-22T10:05:00+05:30"],
    ["TXC-CTF-0001", "ctf", "Nikhil Rao", "Placeholder University", "BTech, Year 3", ["Fatima Noor"], true, "Need a power socket near our desk.", "2026-11-22T20:31:00+05:30"],
    ["TXC-VALO-0001", "valorant", "Arjun Pillai", "Sample Institute of Technology", "BCom, Year 1", ["Dev Shah"], false, "", "2026-11-23T11:12:00+05:30"],
    ["TXC-QUIZ-0001", "tech-quiz", "Sneha Kulkarni", "Demo Arts and Science College", "BSc IT, Year 3", ["Vikram Bose"], false, "", "2026-11-24T08:47:00+05:30"],
    ["TXC-ANIM-0001", "anime-design", "Leah D'Souza", "Placeholder University", "BVoc, Year 2", ["Tara Singh"], true, 'We will bring our own tablet, "just in case".', "2026-11-25T16:20:00+05:30"],
    ["TXC-ITMN-0001", "it-manager", "Rahul Jain", "Example College of Science", "MCA, Year 2", [], false, "", "2026-11-26T13:00:00+05:30"],
    ["TXC-CTF-0002", "ctf", "Anita George", "Demo Arts and Science College", "BCA, Year 1", ["Manoj Kumar"], false, "", "2026-11-27T09:30:00+05:30"],
  ];

  return rows.map(([id, eventSlug, leadName, college, courseYear, memberNames, needsAccommodation, specialRequests, createdAt], index) => ({
    id,
    createdAt,
    eventSlug,
    leadName,
    email: fakeEmail(leadName),
    phone: `90000000${String(index + 1).padStart(2, "0")}`,
    college,
    courseYear,
    members: memberNames.map((name) => ({ name, email: fakeEmail(name) })),
    needsAccommodation,
    specialRequests,
  }));
}

function fakeEmail(name: string) {
  return `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`;
}

function sampleAccommodation(): AccommodationRequest[] {
  return [
    {
      id: "ACC-0001",
      createdAt: "2026-11-20T09:20:00+05:30",
      registrationId: "TXC-HACK-0001",
      contactName: "Asha Verma",
      email: "asha.verma@example.com",
      phone: "9000000001",
      people: 3,
      arrival: "2027-02-03",
      departure: "2027-02-05",
      nights: 2,
      foodNeeds: "Vegetarian",
      specialRequests: "Rooms close to each other, if possible.",
      status: "handled",
    },
    {
      id: "ACC-0002",
      createdAt: "2026-11-22T20:40:00+05:30",
      registrationId: "TXC-CTF-0001",
      contactName: "Nikhil Rao",
      email: "nikhil.rao@example.com",
      phone: "9000000005",
      people: 2,
      arrival: "2027-02-04",
      departure: "2027-02-05",
      nights: 1,
      foodNeeds: "",
      specialRequests: "",
      status: "new",
    },
    {
      id: "ACC-0003",
      createdAt: "2026-11-26T17:05:00+05:30",
      registrationId: "",
      contactName: "George Thomas",
      email: "george.thomas@example.com",
      phone: "9000000050",
      people: 4,
      arrival: "2027-02-03",
      departure: "2027-02-06",
      nights: 3,
      foodNeeds: "One person has a nut allergy.",
      specialRequests: "Arriving late at night.",
      status: "new",
    },
  ];
}

function sampleQueries(): Query[] {
  return [
    {
      id: "QRY-0001",
      createdAt: "2026-11-21T12:00:00+05:30",
      category: "Registration",
      name: "Pooja Hegde",
      email: "pooja.hegde@example.com",
      message: "Can two students from different years be in one team?",
      status: "answered",
    },
    {
      id: "QRY-0002",
      createdAt: "2026-11-23T15:45:00+05:30",
      category: "Accommodation",
      name: "Sameer Ali",
      email: "sameer.ali@example.com",
      message: "Is accommodation available on the night of 3 February?",
      status: "open",
    },
    {
      id: "QRY-0003",
      createdAt: "2026-11-27T08:10:00+05:30",
      category: "Events",
      name: "Ritu Sharma",
      email: "ritu.sharma@example.com",
      message: "Do we need to bring our own laptops for the Hackathon?",
      status: "open",
    },
  ];
}

/** True for made-up addresses (example.com, example.org, …) in a production build. */
export function isBlockedEmail(email: string): boolean {
  return (
    process.env.NODE_ENV === "production" &&
    /@([a-z0-9-]+\.)*example(\.(com|net|org|edu))?\.?$/i.test(email.trim())
  );
}

// Test emails for real Google sign-in can be listed in ADMIN_EMAILS (see .env.local).
function sampleAdminEmails(): string[] {
  const fromEnv = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  return ["admin@example.com", ...fromEnv].filter((email) => !isBlockedEmail(email));
}

function createStore() {
  return {
    registrations: sampleRegistrations(),
    accommodation: sampleAccommodation(),
    queries: sampleQueries(),
    adminEmails: sampleAdminEmails(),
    registrationOpen: true,
  };
}

// Kept on globalThis so every page and download sees the same copy.
const globalForStore = globalThis as typeof globalThis & {
  txcAdminStore?: ReturnType<typeof createStore>;
};
const store = (globalForStore.txcAdminStore ??= createStore());

function newestFirst<T extends { createdAt: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

// ---------- Admins and roles ----------

// There is exactly one SuperAdmin (PRD section 3).
export async function getSuperAdminEmail(): Promise<string> {
  if (isDemoMode) return "superadmin@example.com";
  const email = (process.env.SUPERADMIN_EMAIL ?? "").trim().toLowerCase();
  return isBlockedEmail(email) ? "" : email;
}

export async function listAdminEmails(): Promise<string[]> {
  const superAdmin = await getSuperAdminEmail();
  return store.adminEmails.filter((email) => email !== superAdmin).sort();
}

/** Returns null for anyone who is not on the allowlist. */
export async function findRole(email: string): Promise<Role | null> {
  const wanted = email.trim().toLowerCase();
  // Checked here too, so it holds wherever the address came from.
  if (!wanted || isBlockedEmail(wanted)) return null;
  if (wanted === (await getSuperAdminEmail())) return "superadmin";
  return store.adminEmails.includes(wanted) ? "admin" : null;
}

export async function addAdminEmail(email: string): Promise<void> {
  if (!store.adminEmails.includes(email)) store.adminEmails.push(email);
}

export async function removeAdminEmail(email: string): Promise<void> {
  store.adminEmails = store.adminEmails.filter((item) => item !== email);
}

// ---------- Events and registrations ----------

export async function listEvents(): Promise<FestEvent[]> {
  return events;
}

export async function countRegistrationsByEvent() {
  return events.map((event) => ({
    ...event,
    count: store.registrations.filter((item) => item.eventSlug === event.slug).length,
  }));
}

export async function listRegistrations(filters: RegistrationFilters): Promise<Registration[]> {
  const search = filters.search.trim().toLowerCase();

  const matches = store.registrations.filter((item) => {
    if (filters.eventSlug && item.eventSlug !== filters.eventSlug) return false;
    if (filters.accommodation === "yes" && !item.needsAccommodation) return false;
    if (filters.accommodation === "no" && item.needsAccommodation) return false;
    if (!search) return true;

    const searchable = [
      item.id,
      item.leadName,
      item.email,
      item.phone,
      item.college,
      ...item.members.flatMap((member) => [member.name, member.email]),
    ];
    return searchable.some((value) => value.toLowerCase().includes(search));
  });

  return newestFirst(matches);
}

export async function getRegistration(id: string): Promise<Registration | null> {
  return store.registrations.find((item) => item.id === id) ?? null;
}

// ---------- Accommodation and queries ----------

export async function listAccommodationRequests(): Promise<AccommodationRequest[]> {
  return newestFirst(store.accommodation);
}

export async function listQueries(): Promise<Query[]> {
  return newestFirst(store.queries);
}

export async function setAccommodationStatus(id: string, status: AccommodationStatus): Promise<void> {
  const request = store.accommodation.find((item) => item.id === id);
  if (request) request.status = status;
}

export async function setQueryStatus(id: string, status: QueryStatus): Promise<void> {
  const query = store.queries.find((item) => item.id === id);
  if (query) query.status = status;
}

// ---------- SuperAdmin ----------

export async function deleteRecord(kind: RecordKind, id: string): Promise<void> {
  if (kind === "registration") {
    store.registrations = store.registrations.filter((item) => item.id !== id);
  } else if (kind === "accommodation") {
    store.accommodation = store.accommodation.filter((item) => item.id !== id);
  } else {
    store.queries = store.queries.filter((item) => item.id !== id);
  }
}

export async function isRegistrationOpen(): Promise<boolean> {
  return store.registrationOpen;
}

export async function setRegistrationOpen(open: boolean): Promise<void> {
  store.registrationOpen = open;
}
