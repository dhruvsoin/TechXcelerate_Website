// Emails the participant after an admin approves or rejects a check.
// The page calls this right after the status is saved, so the buttons do not wait for the mail.
import type { NextRequest } from "next/server";
import { getCurrentUser } from "@/components/admin/auth/session";
import { emailCheckResult } from "@/components/admin/email-result";
import { cleanId } from "@/components/admin/validate";

function answer(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  // Only our own admin pages may call this (same site, JSON only).
  const origin = request.headers.get("origin");
  const sameSite = origin !== null && new URL(origin).host === request.headers.get("host");
  if (!sameSite || !request.headers.get("content-type")?.startsWith("application/json")) {
    return answer({ ok: false, message: "Not allowed." }, 403);
  }

  // The same role checks as every other admin action.
  const { email, role } = await getCurrentUser();
  if (!email) return answer({ ok: false, message: "Please sign in." }, 401);
  if (!role) return answer({ ok: false, message: "Access denied." }, 403);

  const body: unknown = await request.json().catch(() => null);
  const id = cleanId(typeof body === "object" && body !== null ? (body as { id?: unknown }).id : null);
  if (!id) return answer({ ok: false, message: "That record was not found." }, 400);

  return answer(await emailCheckResult(id));
}
