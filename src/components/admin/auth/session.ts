/*
 * The server-side checks. Every dashboard page, action and download calls one of
 * these before it reads or changes any data.
 */

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { findRole } from "../data/sample-data";
import type { Role } from "../types";
import { DEMO_COOKIE, isDemoMode, isSupabaseConfigured } from "./config";
import { createSupabaseServerClient, getGoogleEmail } from "./supabase-server";

async function getSignedInEmail(): Promise<string | null> {
  const cookieStore = await cookies();

  if (isDemoMode) return cookieStore.get(DEMO_COOKIE)?.value ?? null;
  if (!isSupabaseConfigured) return null;

  const supabase = await createSupabaseServerClient();
  // getUser() asks Supabase to confirm the sign-in; it does not just trust the cookie.
  const { data } = await supabase.auth.getUser();
  return data.user ? getGoogleEmail(data.user) : null;
}

/** Who is making this request, and what role (if any) they have. */
export const getCurrentUser = cache(async () => {
  const email = await getSignedInEmail();
  const role: Role | null = email ? await findRole(email) : null;
  return { email, role };
});

/** For pages: sends away anyone who is not an Admin or the SuperAdmin. */
export async function requireAdmin(): Promise<{ email: string; role: Role }> {
  const { email, role } = await getCurrentUser();
  if (!email) redirect("/admin/login");
  if (!role) redirect("/admin/login?error=denied");
  return { email, role };
}

/** For SuperAdmin actions: stops everyone else. */
export async function requireSuperAdmin() {
  const admin = await requireAdmin();
  if (admin.role !== "superadmin") {
    throw new Error("Only the SuperAdmin can do this.");
  }
  return admin;
}
