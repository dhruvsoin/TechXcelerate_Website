// Rules for every piece of text the server accepts from a browser. Never trust the page
// to have limited it: anyone can send their own request.

export const maxLength = {
  search: 100,
  email: 254, // the longest an email address can be
  id: 64, // record IDs and event names in the address
  signInCode: 512,
};

/**
 * Makes search text safe for a database query.
 * Removes " and \ (they could break out of the quoted value in a Supabase filter),
 * the wildcards % *, and invisible control characters.
 * Commas and brackets are kept: inside the quoted value they are ordinary characters.
 * Note: "_" is kept because emails use it. In a database LIKE search it matches any
 * single character, which can only widen the results.
 */
export function cleanSearch(value: string): string {
  return value
    .slice(0, maxLength.search)
    .replace(/[\p{Cc}"\\%*]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** A record ID or event name: letters, numbers and dashes only. Returns "" otherwise. */
export function cleanId(value: unknown): string {
  return typeof value === "string" && value.length <= maxLength.id && /^[A-Za-z0-9-]+$/.test(value)
    ? value
    : "";
}

/** A trimmed, lower-case email address, or "" if it is not a sensible one. */
export function cleanEmail(value: unknown): string {
  if (typeof value !== "string" || value.length > maxLength.email) return "";
  const email = value.trim().toLowerCase();
  const valid = /^[a-z0-9._%+'-]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(email);
  return valid ? email : "";
}
