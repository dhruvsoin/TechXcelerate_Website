// Signs out, then does a full page load so the dashboard is cleared from the browser.
import { cookies } from "next/headers";
import { DEMO_COOKIE, isSupabaseConfigured } from "@/components/admin/auth/config";
import { createSupabaseServerClient } from "@/components/admin/auth/supabase-server";

export async function POST() {
  const cookieStore = await cookies();
  cookieStore.delete(DEMO_COOKIE);

  if (isSupabaseConfigured) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut({ scope: "local" });
  }

  return new Response(null, { status: 303, headers: { Location: "/admin/login" } });
}
