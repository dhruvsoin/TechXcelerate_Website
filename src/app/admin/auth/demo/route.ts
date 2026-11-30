// Demo sign-in, for local testing only.
// It answers with a full page load, so nothing from the previous user stays in the browser.
import { cookies } from "next/headers";
import { DEMO_COOKIE, isDemoMode } from "@/components/admin/auth/config";
import { cleanEmail } from "@/components/admin/validate";

export async function POST(request: Request) {
  if (!isDemoMode) return new Response("Not found.", { status: 404 });

  const formData = await request.formData();
  const cookieStore = await cookies();
  cookieStore.set(DEMO_COOKIE, cleanEmail(formData.get("email")), {
    httpOnly: true,
    sameSite: "lax",
  });

  return new Response(null, { status: 303, headers: { Location: "/admin" } });
}
