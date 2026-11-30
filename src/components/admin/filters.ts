import type { RegistrationFilters } from "./types";
import { cleanId, cleanSearch } from "./validate";

/** Reads the search and filter values from the web address (?q=…&event=…&stay=…). */
export function parseFilters(params: Record<string, string | string[] | undefined>): RegistrationFilters {
  const text = (key: string) => {
    const value = params[key];
    return typeof value === "string" ? value : "";
  };
  const stay = text("stay");

  return {
    search: cleanSearch(text("q")),
    eventSlug: cleanId(text("event")),
    accommodation: stay === "yes" || stay === "no" ? stay : "",
  };
}

/** The reverse: turns filters back into the part of the address after "?". */
export function filtersToQuery(filters: RegistrationFilters): string {
  const query = new URLSearchParams();
  if (filters.search) query.set("q", filters.search);
  if (filters.eventSlug) query.set("event", filters.eventSlug);
  if (filters.accommodation) query.set("stay", filters.accommodation);
  return query.toString();
}
