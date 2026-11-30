"use server";

// Admins and the SuperAdmin handle accommodation requests and queries (PRD section 3).
// Each action checks for that on the server before changing anything.

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/components/admin/auth/session";
import { setAccommodationStatus, setQueryStatus } from "@/components/admin/data/sample-data";
import { cleanId } from "@/components/admin/validate";

export async function setAccommodationStatusAction(formData: FormData) {
  await requireAdmin();

  const status = formData.get("status");
  const id = cleanId(formData.get("id"));
  if (!id || (status !== "new" && status !== "handled")) return;

  await setAccommodationStatus(id, status);
  revalidatePath("/admin", "layout");
}

export async function setQueryStatusAction(formData: FormData) {
  await requireAdmin();

  const status = formData.get("status");
  const id = cleanId(formData.get("id"));
  if (!id || (status !== "open" && status !== "answered")) return;

  await setQueryStatus(id, status);
  revalidatePath("/admin", "layout");
}
