// Dates are shown in Indian time, wherever the server runs.

const dateTime = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

const dateOnly = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeZone: "Asia/Kolkata",
});

export function formatDateTime(value: string) {
  return dateTime.format(new Date(value));
}

/** The first part of a long database ID, short enough to read out. */
export function shortId(id: string) {
  return id.slice(0, 8);
}

export function formatDate(value: string) {
  return dateOnly.format(new Date(value));
}
