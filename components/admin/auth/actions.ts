"use server";

// A server action: it runs on the server when the Google sign-in button is pressed.

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "./config";
import { createSupabaseServerClient } from "./supabase-server";

export async function signInWithGoogle() {
  if (!isSupabaseConfigured) redirect("/admin/login?error=failed");

  const origin = (await headers()).get("origin");
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/admin/auth/callback`,
      queryParams: { prompt: "select_account" },
    },
  });

  if (error || !data.url) redirect("/admin/login?error=failed");
  redirect(data.url);
}
