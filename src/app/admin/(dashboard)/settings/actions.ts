"use server";

// Every action here checks for the SuperAdmin first. Hiding a button is not protection:
// someone could send the request by hand.

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/components/admin/auth/session";
import {
  addAdminEmail,
  deleteRecord,
  findRole,
  isBlockedEmail,
  removeAdminEmail,
  setRegistrationOpen,
} from "@/components/admin/data/sample-data";
import type { RecordKind } from "@/components/admin/types";
import { cleanEmail, cleanId } from "@/components/admin/validate";

export type AddAdminState = { ok: boolean; message: string };

export async function changeRegistrationAction(formData: FormData) {
  await requireSuperAdmin();

  const open = formData.get("open");
  if (open !== "true" && open !== "false") return;

  await setRegistrationOpen(open === "true");
  revalidatePath("/admin", "layout");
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

  await addAdminEmail(email);
  revalidatePath("/admin", "layout");
  return { ok: true, message: `${email} is now an Admin.` };
}

export async function removeAdminAction(formData: FormData) {
  await requireSuperAdmin();

  // This only removes Admins. The SuperAdmin is not in that list.
  const email = cleanEmail(formData.get("email"));
  if (!email) return;

  await removeAdminEmail(email);
  revalidatePath("/admin", "layout");
}

export async function deleteRecordAction(formData: FormData) {
  await requireSuperAdmin();

  const kinds: RecordKind[] = ["registration", "accommodation", "query"];
  const kind = kinds.find((item) => item === formData.get("kind"));
  const id = cleanId(formData.get("id"));
  if (!kind || !id) return;

  await deleteRecord(kind, id);
  revalidatePath("/admin", "layout");
}
