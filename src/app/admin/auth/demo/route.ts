// Demo sign-in, for local testing only. It can only give demo Admin or demo SuperAdmin.
// It answers with a full page load, so nothing from the previous user stays in the browser.
import { cookies } from "next/headers";
import { DEMO_COOKIE, isDemoMode } from "@/components/admin/auth/config";

export async function POST(request: Request) {
  // In production this address does not exist.
  if (!isDemoMode) return new Response("Not found.", { status: 404 });

  const role = (await request.formData()).get("role");
  if (role !== "admin" && role !== "superadmin") {
    return new Response("Unknown demo account.", { status: 400 });
  }

  const cookieStore = await cookies();
  cookieStore.set(DEMO_COOKIE, role, { httpOnly: true, sameSite: "lax" });

  return new Response(null, { status: 303, headers: { Location: "/admin" } });
}
