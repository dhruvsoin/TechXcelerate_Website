"use server";

// Every action here checks for the SuperAdmin first. Hiding a button is not protection:
// someone could send the request by hand.

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/components/admin/auth/session";
import {
  addAdminEmail,
  deleteAccommodationRequest,
  deleteQuery,
  deleteRegistration,
  findRole,
  isBlockedEmail,
  removeAdminEmail,
  setRegistrationOpen,
} from "@/components/admin/data/sample-data";
import type { ActionResult } from "@/components/admin/types";
import { cleanEmail, cleanId } from "@/components/admin/validate";

export type AddAdminState = ActionResult;

export async function changeRegistrationAction(formData: FormData): Promise<ActionResult> {
  await requireSuperAdmin();

  const open = formData.get("open");
  if (open !== "true" && open !== "false") return { ok: false, message: "That change is not allowed." };

  const result = await setRegistrationOpen(open === "true");
  revalidatePath("/admin", "layout");
  return result;
}

export async function addAdminAction(
  _previous: AddAdminState,
  formData: FormData,
): Promise<AddAdminState> {
  await requireSuperAdmin();

  const email = cleanEmail(formData.get("email"));
  if (!email) {
    return { ok: false, message: "Enter a full email address, like name@example.com." };
  }
  if (isBlockedEmail(email)) {
    return { ok: false, message: "Made-up example addresses cannot be admins." };
  }
  if (await findRole(email)) {
    return { ok: false, message: `${email} already has access.` };
  }

  const result = await addAdminEmail(email);
  revalidatePath("/admin", "layout");
  return result;
}

export async function removeAdminAction(formData: FormData): Promise<ActionResult> {
  await requireSuperAdmin();

  // This only removes Admins. The SuperAdmin is not in that list.
  const email = cleanEmail(formData.get("email"));
  if (!email) return { ok: false, message: "That email address is not valid." };

  const result = await removeAdminEmail(email);
  revalidatePath("/admin", "layout");
  return result;
}

export async function deleteRegistrationAction(formData: FormData): Promise<ActionResult> {
  await requireSuperAdmin();

  const id = cleanId(formData.get("id"));
  if (!id) return { ok: false, message: "That registration was not found. Reload the page." };

  const result = await deleteRegistration(id);
  revalidatePath("/admin", "layout");
  return result;
}

export async function deleteAccommodationAction(formData: FormData): Promise<ActionResult> {
  await requireSuperAdmin();

  const id = cleanId(formData.get("id"));
  if (!id) return { ok: false, message: "That request was not found. Reload the page." };

  const result = await deleteAccommodationRequest(id);
  revalidatePath("/admin", "layout");
  return result;
}

export async function deleteQueryAction(formData: FormData): Promise<ActionResult> {
  await requireSuperAdmin();

  const id = cleanId(formData.get("id"));
  if (!id) return { ok: false, message: "That query was not found. Reload the page." };

  const result = await deleteQuery(id);
  revalidatePath("/admin", "layout");
  return result;
}
