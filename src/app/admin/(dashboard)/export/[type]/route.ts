// Sends one CSV file, for example /admin/export/registrations
import type { NextRequest } from "next/server";
import { getCurrentUser } from "@/components/admin/auth/session";
import { buildCsv, exportTypes } from "@/components/admin/exports";
import { parseFilters } from "@/components/admin/filters";

export async function GET(request: NextRequest, context: { params: Promise<{ type: string }> }) {
  // Check on the server before reading any data.
  const { email, role } = await getCurrentUser();
  if (!email) return new Response("Please sign in.", { status: 401 });
  if (!role) return new Response("Access denied.", { status: 403 });

  const { type } = await context.params;
  const exportType = exportTypes.find((item) => item === type);
  if (!exportType) return new Response("Not found.", { status: 404 });

  const filters = parseFilters(Object.fromEntries(request.nextUrl.searchParams));
  const csv = await buildCsv(exportType, filters);
  const today = new Date().toISOString().slice(0, 10);

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="txc-${exportType}-${today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
