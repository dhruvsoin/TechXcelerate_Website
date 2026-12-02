/*
 * The server-side checks. Every dashboard page, action and download calls one of
 * these before it reads or changes any data.
 */

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { findRole } from "../data/sample-data";
import type { Role } from "../types";
import { DEMO_COOKIE, demoAccounts, isDemoMode, isSupabaseConfigured } from "./config";
import { createSupabaseServerClient, getGoogleSessionEmail } from "./supabase-server";

type CurrentUser = { email: string | null; role: Role | null };

/** Who is making this request, and what role (if any) they have. */
export const getCurrentUser = cache(async (): Promise<CurrentUser> => {
  const cookieStore = await cookies();

  // The demo cookie is only ever looked at in development.
  if (isDemoMode) {
    const demo = cookieStore.get(DEMO_COOKIE)?.value;
    if (demo === "admin" || demo === "superadmin") {
      return { email: demoAccounts[demo], role: demo };
    }
  }

  if (!isSupabaseConfigured) return { email: null, role: null };

  const email = await getGoogleSessionEmail(await createSupabaseServerClient());
  // The role always comes from the "admins" table.
  return { email, role: email ? await findRole(email) : null };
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
