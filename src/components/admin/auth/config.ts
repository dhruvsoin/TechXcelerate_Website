// Settings come from environment variables (.env.local). No keys are written in code.

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

// Demo sign-in is for local testing only. It is always off in a production build,
// and off as soon as the Supabase keys are set.
export const isDemoMode =
  process.env.NODE_ENV === "development" && !isSupabaseConfigured;

export const DEMO_COOKIE = "txc_demo_email";
