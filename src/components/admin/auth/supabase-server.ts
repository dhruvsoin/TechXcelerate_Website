import { createServerClient } from "@supabase/ssr";
import type { User } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { supabaseKey, supabaseUrl } from "./config";

export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Pages are not allowed to set cookies. src/proxy.ts refreshes them instead.
        }
      },
    },
  });
}

/** The user's email, but only if it comes from a Google sign-in (PRD FR-30). */
export function getGoogleEmail(user: User): string | null {
  const email = user.email?.toLowerCase();
  if (!email) return null;

  const fromGoogle = user.identities?.some(
    (identity) =>
      identity.provider === "google" &&
      String(identity.identity_data?.email ?? "").toLowerCase() === email,
  );
  return fromGoogle ? email : null;
}
