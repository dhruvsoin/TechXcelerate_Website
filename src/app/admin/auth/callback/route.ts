// Google sends the person back here after they sign in.
import type { NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/components/admin/auth/config";
import {
  createSupabaseServerClient,
  getGoogleEmail,
} from "@/components/admin/auth/supabase-server";
import { findRole } from "@/components/admin/data/sample-data";

export async function GET(request: NextRequest) {
  // A relative address keeps the person on the same host they signed in from.
  const goTo = (path: string) => new Response(null, { status: 303, headers: { Location: path } });

  const code = request.nextUrl.searchParams.get("code");
  if (!code || !isSupabaseConfigured) return goTo("/admin/login?error=failed");

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return goTo("/admin/login?error=failed");

  const email = getGoogleEmail(data.user);
  if (!email || !(await findRole(email))) {
    // Not on the allowlist: sign them out again straight away.
    await supabase.auth.signOut({ scope: "local" });
    return goTo("/admin/login?error=denied");
  }

  return goTo("/admin");
}
