// Settings come from environment variables (.env.local). No keys are written in code.
import type { Role } from "../types";

/** Only the "https://….supabase.co" part, even if a path like /rest/v1/ was pasted too. */
function projectAddress(value: string): string {
  try {
    return new URL(value).origin;
  } catch {
    return "";
  }
}

export const supabaseUrl = projectAddress(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "");

// The PUBLIC key, used only for signing in. Supabase calls it "publishable" or "anon".
// The secret key is NOT read here: see data/supabase-admin.ts.
export const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

// Demo sign-in is for local testing ONLY. It works when the app runs with "npm run dev"
// and is always off in a production build ("npm run build" / Vercel).
export const isDemoMode = process.env.NODE_ENV === "development";

export const DEMO_COOKIE = "txc_demo_role";

/** The only two identities demo sign-in can give. The names are shown in the header. */
export const demoAccounts: Record<Role, string> = {
  admin: "Demo account",
  superadmin: "Demo account",
};
