// The shapes of the data the dashboard shows. Fields follow PRD FR-10, FR-21 and FR-22.

export type Role = "superadmin" | "admin";

/** What a change on the server reports back. "message" is a plain sentence, or "". */
export type ActionResult = { ok: boolean; message: string };

export type FestEvent = {
  id: string; // matches event_counters.event_id
  name: string;
};

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  phone: string;
};

export type Registration = {
  id: string; // the database's own ID, used when deleting
  code: string; // the public ID, for example TXC-HACK-001
  createdAt: string;
  eventId: string;
  teamName: string; // "" if none
  leadName: string;
  email: string;
  phone: string;
  college: string;
  teamSize: number; // including the lead
  hasAccommodation: boolean; // true if an accommodation request is linked to this ID
  category: "national" | "international";
  country: string;
  // International: the student ID check (verificationStatuses in status.ts).
  // National with a fee: the payment check (paymentStatuses in status.ts).
  verificationStatus: string;
  feeInr: number; // the total for the whole team; 0 means free
  studentIdProofPath: string; // "" if none; International registrations upload one
  members: TeamMember[]; // other than the lead; filled for details and CSV only
};

export type RegistrationFilters = {
  search: string;
  eventId: string; // "" means all events
  accommodation: "" | "yes" | "no";
};


export type AccommodationRequest = {
  id: string;
  createdAt: string;
  registrationCode: string; // "" if not linked to a registration
  contactName: string;
  email: string;
  phone: string;
  college: string;
  gender: string;
  people: number;
  arrival: string; // YYYY-MM-DD
  departure: string; // YYYY-MM-DD
  nights: number; // worked out from the two dates
  notes: string; // food or other needs and special requests
  status: string; // see status.ts
};

export type Query = {
  id: string;
  createdAt: string;
  category: string;
  name: string;
  email: string;
  phone: string; // "" if not given
  subject: string;
  message: string;
  status: string; // see status.ts
};

/** An uploaded file kept in private storage. */
export type PrivateFile = {
  saved: boolean; // the record names a file
  url: string | null; // a short-lived link to it, or null if one could not be made
};

/** Answers shown only on the details view: course information and payment (read only). */
export type RegistrationExtras = {
  registerNumber: string;
  course: string;
  semesterSection: string;
  feeInr: number; // the total for the whole team; 0 means free
  paymentSplit: string; // "free", "combined" or "per_member"
  transactionId: string; // the team lead's payment reference, "" if none
  screenshot: PrivateFile;
  members: Record<string, { registerNumber: string; course: string; transactionId: string; screenshot: PrivateFile }>; // by member ID
};
