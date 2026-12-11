/*
 * Every database read and change the dashboard makes. Despite the file name, there is no
 * sample data left: this is the real Supabase database. (The name was kept so that the
 * pages did not need new import paths.)
 *
 * It writes ONLY here:
 *   accommodation_requests, queries : the "status" column, and delete
 *   admins                          : add and remove
 *   settings                        : the "registrations_open" row
 *   registrations                   : the "verification_status" column (ID or payment check), and delete
 *   team_members                    : delete
 * "event_counters" is only read, and "rate_limit_hits" is never touched.
 *
 * Values are passed to Supabase as parameters, never pasted into SQL.
 */

import { cache } from "react";
import type {
  AccommodationRequest,
  ActionResult,
  FestEvent,
  Query,
  Registration,
  PrivateFile,
  RegistrationExtras,
  RegistrationFilters,
  Role,
} from "../types";
import {
  type AccommodationStatus,
  type QueryStatus,
  type PaymentStatus,
  type VerificationStatus,
  unresolvedQueryStatuses,
} from "../status";
import { cleanEmail, cleanId, cleanSearch } from "../validate";
import { checkRead, getDatabase, readAll, readCount, writeFailure } from "./supabase-admin";

// The "event_counters" table holds only IDs and short codes. The names come from the
// registration backend's config/events.ts. An ID that is not listed here is shown as it is.
const eventNames: Record<string, string> = {
  hackathon: "Hackathon",
  promptathon: "Prompt-A-Thon",
  dataforge: "DataForge",
  ctf: "CTF",
  "it-manager": "IT Manager",
  valorant: "Valorant",
  "anime-design": "Anime Design",
  "tech-quiz": "Tech Quiz",
  "architecture-pitch": "Architecture Pitch",
  "genesis-chain-quest": "GenesisChain Quest",
};

/** True for made-up addresses (example.com, example.org, …) in a production build. */
export function isBlockedEmail(email: string): boolean {
  return (
    process.env.NODE_ENV === "production" &&
    /@([a-z0-9-]+\.)*example(\.(com|net|org|edu))?\.?$/i.test(email.trim())
  );
}

// ---------- Admins and roles (real database: table "admins") ----------

/**
 * The admin rows whose email matches, ignoring capitals and surrounding spaces on BOTH
 * sides. The comparison is done here because a database filter cannot trim the stored value.
 * (A "like" filter is not used: "_" in an email would match any character.)
 */
async function findAdminRows(email: string) {
  const rows = await readAll<{ email: string; role: string }>("checking the admin list", (from, to) =>
    getDatabase().from("admins").select("email, role", { count: "exact" }).order("email").range(from, to),
  );
  const wanted = email.trim().toLowerCase();
  return rows.filter((row) => row.email.trim().toLowerCase() === wanted);
}

/** Returns null for anyone who is not on the allowlist. */
export async function findRole(email: string): Promise<Role | null> {
  const wanted = cleanEmail(email);
  if (!wanted || isBlockedEmail(wanted)) return null;

  const roles = (await findAdminRows(wanted)).map((row) => row.role);
  if (roles.includes("superadmin")) return "superadmin";
  return roles.includes("admin") ? "admin" : null;
}

async function listEmailsWithRole(role: Role): Promise<string[]> {
  const { data, error } = await getDatabase()
    .from("admins")
    .select("email")
    .eq("role", role)
    .order("email");
  checkRead(error, "reading the admin list");
  return (data ?? []).map((row) => String(row.email));
}

// There is exactly one SuperAdmin (PRD section 3). It is added in Supabase, not here.
export async function getSuperAdminEmail(): Promise<string> {
  return (await listEmailsWithRole("superadmin")).join(", ");
}

export async function listAdminEmails(): Promise<string[]> {
  return listEmailsWithRole("admin");
}

export async function addAdminEmail(email: string): Promise<ActionResult> {
  const { error } = await getDatabase().from("admins").insert({ email, role: "admin" });
  if (error?.code === "23505") return { ok: false, message: `${email} already has access.` };
  if (error) return writeFailure(error, "adding an admin");
  return { ok: true, message: `${email} is now an Admin.` };
}

// Only removes rows with the role "admin", so the SuperAdmin cannot be removed.
export async function removeAdminEmail(email: string): Promise<ActionResult> {
  let removed = 0;
  // Delete by the exact stored text, which may have capitals or spaces.
  for (const row of await findAdminRows(email)) {
    const { data, error } = await getDatabase()
      .from("admins")
      .delete()
      .eq("email", row.email)
      .eq("role", "admin")
      .select("email");
    if (error) return writeFailure(error, "removing an admin");
    removed += data?.length ?? 0;
  }
  if (!removed) return { ok: false, message: "That admin was not found. Reload the page." };
  return { ok: true, message: "" };
}

// ---------- Events and registrations ----------

// ---------- Events and counts (real database) ----------

export const listEvents = cache(async (): Promise<FestEvent[]> => {
  const { data, error } = await getDatabase()
    .from("event_counters") // only ever read: the dashboard never writes to it
    .select("event_id");
  checkRead(error, "reading the events");

  return (data ?? [])
    .map((row) => ({
      id: String(row.event_id),
      name: eventNames[String(row.event_id)] ?? String(row.event_id),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
});

/** The registration IDs that have at least one accommodation request. */
async function readAccommodationCodes(): Promise<Set<string>> {
  const rows = await readAll<{ registration_code: string }>("reading accommodation links", (from, to) =>
    getDatabase()
      .from("accommodation_requests")
      .select("registration_code", { count: "exact" })
      .not("registration_code", "is", null)
      .order("id")
      .range(from, to),
  );
  return new Set(rows.map((row) => row.registration_code));
}

/** Everything the Overview page shows. */
export async function getSummary() {
  const db = getDatabase();
  const [events, registrations, withStay, openStays, openQueries] = await Promise.all([
    listEvents(),
    readAll<{ event_id: string; registration_code: string }>("counting registrations", (from, to) =>
      db.from("registrations").select("event_id, registration_code").order("id").range(from, to),
    ),
    readAccommodationCodes(),
    readCount(
      "counting accommodation requests",
      db
        .from("accommodation_requests")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending" satisfies AccommodationStatus),
    ),
    readCount(
      "counting queries",
      db.from("queries").select("id", { count: "exact", head: true }).in("status", unresolvedQueryStatuses),
    ),
  ]);

  return {
    total: registrations.length,
    withAccommodation: registrations.filter((item) => withStay.has(item.registration_code)).length,
    openStays,
    openQueries,
    events: events.map((event) => ({
      ...event,
      count: registrations.filter((item) => item.event_id === event.id).length,
    })),
  };
}

// ---------- Registrations (real database: "registrations" and "team_members") ----------

const REGISTRATION_COLUMNS =
  "id, registration_code, created_at, event_id, team_name, lead_name, lead_email, lead_phone, college_name, team_size, participant_category, country, verification_status, student_id_proof_path, fee_amount_inr";
const WITH_MEMBERS = `${REGISTRATION_COLUMNS}, team_members(id, full_name, email, phone)`;

type RegistrationRow = {
  id: string;
  registration_code: string;
  created_at: string;
  event_id: string;
  team_name: string | null;
  lead_name: string;
  lead_email: string;
  lead_phone: string;
  college_name: string;
  team_size: number;
  participant_category: string;
  country: string;
  verification_status: string;
  student_id_proof_path: string | null;
  fee_amount_inr: number;
  team_members?: { id: string; full_name: string; email: string; phone: string }[];
};

function toRegistration(row: RegistrationRow, withStay: Set<string>): Registration {
  return {
    id: row.id,
    code: row.registration_code,
    createdAt: row.created_at,
    eventId: row.event_id,
    teamName: row.team_name ?? "",
    leadName: row.lead_name,
    email: row.lead_email,
    phone: row.lead_phone,
    college: row.college_name,
    teamSize: row.team_size,
    hasAccommodation: withStay.has(row.registration_code),
    category: row.participant_category === "international" ? "international" : "national",
    country: row.country,
    verificationStatus: row.verification_status,
    feeInr: row.fee_amount_inr,
    studentIdProofPath: row.student_id_proof_path ?? "",
    members: (row.team_members ?? []).map((member) => ({
      id: member.id,
      name: member.full_name,
      email: member.email,
      phone: member.phone,
    })),
  };
}

/**
 * "Any of these columns contains the text". The text must already be cleaned with
 * cleanSearch(), and must stay inside the double quotes below: together that stops it
 * from changing the meaning of the filter.
 */
function matchAny(columns: string[], cleanText: string): string {
  return columns.map((column) => `${column}.ilike."%${cleanText}%"`).join(",");
}

export async function listRegistrations(
  filters: RegistrationFilters,
  { withMembers = false } = {},
): Promise<Registration[]> {
  const [rows, withStay] = await Promise.all([findRegistrationRows(filters, withMembers), readAccommodationCodes()]);
  return rows
    .map((row) => toRegistration(row, withStay))
    .filter((item) => {
      if (filters.accommodation === "yes") return item.hasAccommodation;
      if (filters.accommodation === "no") return !item.hasAccommodation;
      return true;
    });
}

/** The registrations that match the search and event filters, newest first. */
async function findRegistrationRows(filters: RegistrationFilters, withMembers: boolean) {
  const db = getDatabase();
  const search = cleanSearch(filters.search);
  const eventId = cleanId(filters.eventId);

  const readRegistrations = (extra: { anyOf?: string; ids?: string[] }) =>
    readAll<RegistrationRow>("reading registrations", (from, to) => {
      let query = db.from("registrations").select(withMembers ? WITH_MEMBERS : REGISTRATION_COLUMNS, { count: "exact" });
      if (eventId) query = query.eq("event_id", eventId);
      if (extra.anyOf) query = query.or(extra.anyOf);
      if (extra.ids) query = query.in("id", extra.ids);
      return query.order("created_at", { ascending: false }).order("id").range(from, to);
    });

  const searchedColumns = ["registration_code", "lead_name", "lead_email", "lead_phone", "college_name", "team_name"];
  const rows = await readRegistrations(search ? { anyOf: matchAny(searchedColumns, search) } : {});

  if (search) {
    // Team members are in their own table: find them, then add their registrations.
    const members = await readAll<{ registration_id: string }>("searching team members", (from, to) =>
      db
        .from("team_members")
        .select("registration_id", { count: "exact" })
        .or(matchAny(["full_name", "email", "phone"], search))
        .order("id")
        .range(from, to),
    );
    const found = new Set(rows.map((row) => row.id));
    const missing = [...new Set(members.map((member) => member.registration_id))].filter(
      (id) => !found.has(id),
    );
    // In groups of 100, so the request never gets too long.
    for (let start = 0; start < missing.length; start += 100) {
      rows.push(...(await readRegistrations({ ids: missing.slice(start, start + 100) })));
    }
    rows.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  }
  return rows;
}

/** One registration with its team members, looked up by its public ID (TXC-…). */
export async function getRegistration(code: string): Promise<Registration | null> {
  const wanted = cleanId(code);
  if (!wanted) return null;

  const db = getDatabase();
  const [found, stay] = await Promise.all([
    db.from("registrations").select(WITH_MEMBERS).eq("registration_code", wanted).limit(1),
    db.from("accommodation_requests").select("registration_code").eq("registration_code", wanted).limit(1),
  ]);
  checkRead(found.error, "reading one registration");
  checkRead(stay.error, "reading its accommodation link");

  const row = found.data?.[0] as unknown as RegistrationRow | undefined;
  return row ? toRegistration(row, new Set(stay.data?.length ? [row.registration_code] : [])) : null;
}

// ---------- Course and payment details (read only, for the details view) ----------

// The shape of the file names the upload route creates: <event>/<date>/<random ID>.<type>
// The registration form does not check this, so a link is only made for a name that matches.
const SCREENSHOT_PATH =
  /^[a-z0-9-]+\/\d{4}-\d{2}-\d{2}\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp)$/;

/** A private link to a payment screenshot that stops working after 10 minutes. */
async function paymentScreenshot(path: string | null): Promise<PrivateFile> {
  if (!path) return { saved: false, url: null };
  if (!SCREENSHOT_PATH.test(path)) return { saved: true, url: null };
  const { data, error } = await getDatabase().storage.from("payment-screenshots").createSignedUrl(path, 600);
  if (error) console.error("Could not create a link to a payment screenshot:", error.message);
  return { saved: true, url: data?.signedUrl ?? null };
}

type ExtraRow = {
  lead_register_number: string | null;
  lead_course: string | null;
  lead_semester_section: string | null;
  fee_amount_inr: number;
  payment_split: string;
  transaction_id: string | null;
  payment_screenshot_path: string | null;
  team_members: {
    id: string;
    register_number: string | null;
    course: string | null;
    transaction_id: string | null;
    payment_screenshot_path: string | null;
  }[];
};

/** For one registration (by the database's own ID). The page must call requireAdmin() first. */
export async function getRegistrationExtras(id: string): Promise<RegistrationExtras | null> {
  const wanted = cleanId(id);
  if (!wanted) return null;

  const { data, error } = await getDatabase()
    .from("registrations")
    .select(
      "lead_register_number, lead_course, lead_semester_section, fee_amount_inr, payment_split, transaction_id, payment_screenshot_path, team_members(id, register_number, course, transaction_id, payment_screenshot_path)",
    )
    .eq("id", wanted)
    .limit(1);
  checkRead(error, "reading course and payment details");

  const row = data?.[0] as unknown as ExtraRow | undefined;
  if (!row) return null;

  const memberDetails = Promise.all(
    (row.team_members ?? []).map(async (member) => {
      const details = {
        registerNumber: member.register_number ?? "",
        course: member.course ?? "",
        transactionId: member.transaction_id ?? "",
        screenshot: await paymentScreenshot(member.payment_screenshot_path),
      };
      return [member.id, details] as const;
    }),
  );
  const [members, screenshot] = await Promise.all([memberDetails, paymentScreenshot(row.payment_screenshot_path)]);

  return {
    registerNumber: row.lead_register_number ?? "",
    course: row.lead_course ?? "",
    semesterSection: row.lead_semester_section ?? "",
    feeInr: row.fee_amount_inr,
    paymentSplit: row.payment_split,
    transactionId: row.transaction_id ?? "",
    screenshot,
    members: Object.fromEntries(members),
  };
}

/** Who to email about one registration. The caller must call requireAdmin() first. */
export async function getEmailDetails(id: string) {
  const wanted = cleanId(id);
  if (!wanted) return null;

  const { data, error } = await getDatabase()
    .from("registrations")
    .select(
      "registration_code, event_id, lead_email, payment_split, participant_category, verification_status, fee_amount_inr, team_members(email)",
    )
    .eq("id", wanted)
    .limit(1);
  checkRead(error, "reading who to email");

  const row = data?.[0] as unknown as
    | {
        registration_code: string;
        event_id: string;
        lead_email: string;
        payment_split: string;
        participant_category: string;
        verification_status: string;
        fee_amount_inr: number;
        team_members: { email: string }[];
      }
    | undefined;
  if (!row) return null;

  return {
    code: row.registration_code,
    eventId: row.event_id,
    leadEmail: row.lead_email,
    paymentSplit: row.payment_split,
    category: row.participant_category,
    status: row.verification_status,
    feeInr: row.fee_amount_inr,
    memberEmails: (row.team_members ?? []).map((member) => member.email),
  };
}

// ---------- Accommodation and queries ----------

// ---------- Accommodation (real database: "accommodation_requests") ----------

type AccommodationRow = {
  id: string;
  registration_code: string | null;
  full_name: string;
  email: string;
  phone: string;
  college_name: string;
  gender: string;
  check_in_date: string;
  check_out_date: string;
  people_count: number;
  notes: string | null;
  status: string;
  created_at: string;
};

const ACCOMMODATION_COLUMNS =
  "id, registration_code, full_name, email, phone, college_name, gender, check_in_date, check_out_date, people_count, notes, status, created_at";

/** All requests, or only those linked to one registration ID. */
export async function listAccommodationRequests(registrationCode?: string): Promise<AccommodationRequest[]> {
  const code = registrationCode === undefined ? undefined : cleanId(registrationCode);
  if (code === "") return [];

  const rows = await readAll<AccommodationRow>("reading accommodation requests", (from, to) => {
    let query = getDatabase().from("accommodation_requests").select(ACCOMMODATION_COLUMNS, { count: "exact" });
    if (code) query = query.eq("registration_code", code);
    return query.order("created_at", { ascending: false }).order("id").range(from, to);
  });

  return rows.map((row) => ({
    id: row.id,
    createdAt: row.created_at,
    registrationCode: row.registration_code ?? "",
    contactName: row.full_name,
    email: row.email,
    phone: row.phone,
    college: row.college_name,
    gender: row.gender,
    people: row.people_count,
    arrival: row.check_in_date,
    departure: row.check_out_date,
    nights: Math.max(0, Math.round((Date.parse(row.check_out_date) - Date.parse(row.check_in_date)) / 86_400_000)),
    notes: row.notes ?? "",
    status: row.status,
  }));
}

// ---------- Status changes (only the "status" column is ever written) ----------

async function updateStatus(
  table: "accommodation_requests" | "queries",
  id: string,
  status: string,
): Promise<ActionResult> {
  const { data, error } = await getDatabase().from(table).update({ status }).eq("id", id).select("id");
  if (error) return writeFailure(error, `changing a status in ${table}`);
  if (!data?.length) return { ok: false, message: "That record was not found. Reload the page." };
  return { ok: true, message: "" };
}

export async function setAccommodationStatus(id: string, status: AccommodationStatus): Promise<ActionResult> {
  return updateStatus("accommodation_requests", id, status);
}

export async function setQueryStatus(id: string, status: QueryStatus): Promise<ActionResult> {
  return updateStatus("queries", id, status);
}

/** Approve or reject an International student ID. National registrations are never changed. */
export async function setVerificationStatus(id: string, status: VerificationStatus): Promise<ActionResult> {
  const { data, error } = await getDatabase()
    .from("registrations")
    .update({ verification_status: status })
    .eq("id", id)
    .eq("participant_category", "international")
    .select("id");
  if (error) return writeFailure(error, "changing a student ID check");
  if (!data?.length) return { ok: false, message: "That international registration was not found. Reload the page." };
  return { ok: true, message: "" };
}

/** Approve or reject the payment of a National registration that has a fee. */
export async function setPaymentStatus(id: string, status: PaymentStatus): Promise<ActionResult> {
  const { data, error } = await getDatabase()
    .from("registrations")
    .update({ verification_status: status })
    .eq("id", id)
    .eq("participant_category", "national")
    .gt("fee_amount_inr", 0)
    .select("id");
  if (error) return writeFailure(error, "changing a payment check");
  if (!data?.length) return { ok: false, message: "That paid registration was not found. Reload the page." };
  return { ok: true, message: "" };
}

/** A private link to an uploaded student ID that stops working after 10 minutes. */
export async function getStudentIdProofUrl(path: string): Promise<string | null> {
  if (!path) return null;
  const { data, error } = await getDatabase()
    .storage.from("student-id-proofs")
    .createSignedUrl(path, 600);
  if (error || !data?.signedUrl) {
    console.error("Could not create a link to a student ID:", error?.message ?? "no link returned");
    return null;
  }
  return data.signedUrl;
}

// ---------- Queries (real database: "queries") ----------

export async function listQueries(): Promise<Query[]> {
  const rows = await readAll<Omit<Query, "createdAt" | "phone"> & { created_at: string; phone: string | null }>(
    "reading queries",
    (from, to) =>
      getDatabase()
        .from("queries")
        .select("id, name, email, phone, category, subject, message, status, created_at")
        .order("created_at", { ascending: false })
        .order("id")
        .range(from, to),
  );

  return rows.map(({ created_at, phone, ...row }) => ({ ...row, createdAt: created_at, phone: phone ?? "" }));
}

// ---------- Deleting records (SuperAdmin; the actions check the role) ----------

async function deleteRow(table: "accommodation_requests" | "queries", id: string): Promise<ActionResult> {
  const { data, error } = await getDatabase().from(table).delete().eq("id", id).select("id");
  if (error) return writeFailure(error, `deleting from ${table}`);
  if (!data?.length) return { ok: false, message: "That record was not found. Reload the page." };
  return { ok: true, message: "" };
}

export async function deleteAccommodationRequest(id: string): Promise<ActionResult> {
  return deleteRow("accommodation_requests", id);
}

export async function deleteQuery(id: string): Promise<ActionResult> {
  return deleteRow("queries", id);
}

export async function deleteRegistration(id: string): Promise<ActionResult> {
  const db = getDatabase();
  const remove = () => db.from("registrations").delete().eq("id", id).select("registration_code");

  let { data, error } = await remove();
  let membersDeletedFirst = false;

  // 23503: the database refused because team members still point at this registration.
  if (error?.code === "23503" && `${error.message} ${error.details}`.includes("team_members")) {
    const members = await db.from("team_members").delete().eq("registration_id", id);
    if (members.error) return writeFailure(members.error, "deleting team members");
    membersDeletedFirst = true;

    ({ data, error } = await remove());
    if (error) {
      writeFailure(error, "deleting a registration after its team members");
      return {
        ok: false,
        message: "The team members were deleted, but the registration could not be. Please try again.",
      };
    }
  }

  if (error) return writeFailure(error, "deleting a registration");
  if (!data?.length) return { ok: false, message: "That registration was not found. Reload the page." };

  return {
    ok: true,
    message: membersDeletedFirst
      ? `${data[0].registration_code} was deleted. The database required its team members to be deleted first.`
      : "",
  };
}

// ---------- Registration open or closed (settings row "registrations_open") ----------

const OPEN_SETTING = "registrations_open";

export async function isRegistrationOpen(): Promise<boolean> {
  const { data, error } = await getDatabase()
    .from("settings")
    .select("value")
    .eq("key", OPEN_SETTING)
    .limit(1);
  checkRead(error, "reading the registration setting");
  // The same rule as the registration form: open only when the value is exactly "true".
  return data?.[0]?.value === "true";
}

export async function setRegistrationOpen(open: boolean): Promise<ActionResult> {
  const { error } = await getDatabase()
    .from("settings")
    .upsert(
      { key: OPEN_SETTING, value: String(open), updated_at: new Date().toISOString() },
      { onConflict: "key" },
    );
  if (error) return writeFailure(error, "saving the registration setting");
  return { ok: true, message: "" };
}
