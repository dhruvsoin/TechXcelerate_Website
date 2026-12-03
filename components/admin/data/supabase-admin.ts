// The database connection that uses the SECRET key. That key can read and change data,
// so this file must only ever run on the server: "server-only" makes the build fail if
// browser code imports it.
import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseUrl } from "../auth/config";
import type { ActionResult } from "../types";

type DatabaseError = { code?: string; message?: string };

/** Safe to show: it never contains anything the database said. */
export class DataError extends Error {
  constructor() {
    super("The database request failed.");
    this.name = "DataError";
  }
}

let client: SupabaseClient | null = null;

export function getDatabase(): SupabaseClient {
  // No NEXT_PUBLIC_ prefix, so Next.js never sends this value to the browser.
  const secretKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  if (!supabaseUrl || !secretKey) {
    console.error("The Supabase address or SUPABASE_SERVICE_ROLE_KEY is missing from .env.local.");
    throw new DataError();
  }

  client ??= createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    // Give up after 15 seconds instead of showing "Loading…" for ever.
    global: {
      fetch: (input, init) =>
        fetch(input, { ...init, signal: init?.signal ?? AbortSignal.timeout(15_000) }),
    },
  });
  return client;
}

// Written to the server's log only, never sent to the browser.
function logError(error: DatabaseError, doing: string) {
  console.error(`Database error while ${doing}: ${error.code ?? "no code"} ${error.message ?? ""}`);
}

/** For reading: stops the page, which then shows a plain "something went wrong". */
export function checkRead(error: DatabaseError | null, doing: string) {
  if (!error) return;
  logError(error, doing);
  throw new DataError();
}

const PAGE_SIZE = 1000;

/** Reads every matching row, in pages, because Supabase returns at most 1000 at a time. */
export async function readAll<Row>(
  doing: string,
  page: (from: number, to: number) => PromiseLike<{ data: unknown; error: DatabaseError | null; count?: number | null }>,
): Promise<Row[]> {
  const rows: Row[] = [];
  // The upper limit is only a safety stop; a college fest will not reach it.
  while (rows.length < 50_000) {
    const { data, error, count } = await page(rows.length, rows.length + PAGE_SIZE - 1);
    checkRead(error, doing);
    const batch = (data ?? []) as Row[];
    if (batch.length === 0) break;
    rows.push(...batch);
    // When the query asked for the total, stop there instead of asking once more for an empty page.
    if (typeof count === "number" && rows.length >= count) break;
  }
  return rows;
}

/** Counts matching rows without downloading them. */
export async function readCount(
  doing: string,
  query: PromiseLike<{ count: number | null; error: DatabaseError | null }>,
): Promise<number> {
  const { count, error } = await query;
  checkRead(error ?? (count === null ? { message: "no count returned" } : null), doing);
  return count ?? 0;
}

/** For changes: turns a database error into a plain sentence for the person. */
export function writeFailure(error: DatabaseError, doing: string): ActionResult {
  logError(error, doing);
  const messages: Record<string, string> = {
    "42501": "The database does not allow this change. Ask your database admin.",
    "23514": "The database does not accept this value. Ask your database admin.",
  };
  return {
    ok: false,
    message: messages[error.code ?? ""] ?? "Could not save the change. Please try again.",
  };
}
