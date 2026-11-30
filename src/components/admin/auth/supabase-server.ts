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

/**
 * The signed-in email, but only if THIS sign-in was done with Google (PRD FR-30).
 *
 * Supabase records how a session was made ("oauth", "password", …) but not which
 * company was used for "oauth". So the session must be "oauth", AND Google must be the
 * only such company linked to the account. Together that means Google was used.
 */
export async function getGoogleSessionEmail(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
): Promise<string | null> {
  // Both calls verify the sign-in instead of just trusting the cookie.
  const { data: userData } = await supabase.auth.getUser();
  const { data: claimsData } = await supabase.auth.getClaims();
  const user = userData.user;
  const claims = claimsData?.claims;
  if (!user || !claims || claims.sub !== user.id) return null;

  const madeWithOAuth = (claims.amr ?? []).some(
    (entry) => (typeof entry === "string" ? entry : entry.method) === "oauth",
  );
  return madeWithOAuth ? getGoogleOnlyEmail(user) : null;
}

/** The email, if Google confirms it and no other sign-in company is linked. */
function getGoogleOnlyEmail(user: User): string | null {
  const email = user.email?.toLowerCase();
  if (!email) return null;

  const identities = user.identities ?? [];
  const otherCompany = identities.some(
    (identity) => !["google", "email", "phone"].includes(identity.provider),
  );
  const fromGoogle = identities.some(
    (identity) =>
      identity.provider === "google" &&
      String(identity.identity_data?.email ?? "").toLowerCase() === email,
  );
  return fromGoogle && !otherCompany ? email : null;
}
