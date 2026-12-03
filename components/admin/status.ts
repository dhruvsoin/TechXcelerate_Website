// The words the database allows in the "status" and "category" columns, and how each one
// is shown. The keys are stored in the database exactly as written here.

type StatusWord = {
  label: string; // shown on screen
  tone: "green" | "amber" | "grey";
  button: string; // the button that changes a record to this status
  colour?: "green" | "red"; // that button's colour: green to approve, red to reject
};

export const accommodationStatuses = {
  pending: { label: "Pending", tone: "amber", button: "Move to pending" },
  approved: { label: "Approved", tone: "green", button: "Approve", colour: "green" },
  rejected: { label: "Rejected", tone: "grey", button: "Reject", colour: "red" },
} satisfies Record<string, StatusWord>;

export const queryStatuses = {
  open: { label: "Open", tone: "amber", button: "Reopen" },
  in_progress: { label: "In progress", tone: "amber", button: "Mark in progress" },
  resolved: { label: "Resolved", tone: "green", button: "Mark resolved" },
} satisfies Record<string, StatusWord>;

/** Student ID check for International (free) registrations. National ones are "not_required". */
export const verificationStatuses = {
  pending: { label: "ID to check", tone: "amber", button: "Move to pending" },
  approved: { label: "ID approved", tone: "green", button: "Approve ID", colour: "green" },
  rejected: { label: "ID rejected", tone: "grey", button: "Reject ID", colour: "red" },
} satisfies Record<string, StatusWord>;

/**
 * Payment check for National registrations that have a fee. It is saved in the same
 * "verification_status" column as the ID check, which National registrations do not otherwise
 * use. The registration form saves them as "not_required", so that word means "not checked yet".
 */
export const paymentStatuses = {
  not_required: { label: "Payment to check", tone: "amber", button: "Check again later" },
  approved: { label: "Payment approved", tone: "green", button: "Approve payment", colour: "green" },
  rejected: { label: "Payment rejected", tone: "grey", button: "Reject payment", colour: "red" },
} satisfies Record<string, StatusWord>;

export type StatusWords = Record<string, StatusWord>;
export type AccommodationStatus = keyof typeof accommodationStatuses;
export type QueryStatus = keyof typeof queryStatuses;
export type VerificationStatus = keyof typeof verificationStatuses;
export type PaymentStatus = keyof typeof paymentStatuses;

/** Queries that still need attention. */
export const unresolvedQueryStatuses: QueryStatus[] = ["open", "in_progress"];

/** Returns the value only if it is one of the allowed words, otherwise null. */
export function allowedStatus<Word extends string>(
  words: Record<Word, StatusWord>,
  value: unknown,
): Word | null {
  return typeof value === "string" && Object.hasOwn(words, value) ? (value as Word) : null;
}

// The same list as the public query form (lib/validation/query.ts on the backend branch).
const categoryLabels: Record<string, string> = {
  general: "General",
  registration: "Registration",
  events: "Events",
  accommodation: "Accommodation",
  sponsorship: "Sponsorship",
  other: "Other",
};

/** A category not in the list is shown exactly as it is stored. */
export function categoryLabel(category: string): string {
  return Object.hasOwn(categoryLabels, category) ? categoryLabels[category] : category;
}
