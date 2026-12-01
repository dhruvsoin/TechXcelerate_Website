// Next.js runs this before a request. It only touches /admin pages.
import type { NextRequest } from "next/server";
import { refreshSession } from "@/components/admin/auth/refresh-session";

export function proxy(request: NextRequest) {
  return refreshSession(request);
}

export const config = {
  matcher: "/admin/:path*",
};
