"use server";

// Admins and the SuperAdmin handle accommodation requests and queries (PRD section 3).
// Each action checks the role, then checks the new status against the allowed list.
// Approving or rejecting a payment or a student ID also emails the participant.

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/components/admin/auth/session";
import {
  setAccommodationStatus,
  setPaymentStatus,
  setQueryStatus,
  setVerificationStatus,
} from "@/components/admin/data/sample-data";
import { tellParticipant } from "@/components/admin/email-result";
import {
  accommodationStatuses,
  allowedStatus,
  paymentStatuses,
  queryStatuses,
  verificationStatuses,
  type StatusWords,
} from "@/components/admin/status";
import type { ActionResult } from "@/components/admin/types";
import { cleanId } from "@/components/admin/validate";

async function changeStatus<Word extends string>(
  formData: FormData,
  words: Record<Word, StatusWords[string]>,
  save: (id: string, status: Word) => Promise<ActionResult>,
): Promise<ActionResult> {
  const id = cleanId(formData.get("id"));
  if (!id) return { ok: false, message: "That record was not found. Reload the page." };

  const status = allowedStatus(words, formData.get("status"));
  if (!status) {
    const choices = Object.keys(words).join(", ");
    return { ok: false, message: `That status is not allowed. Allowed values: ${choices}.` };
  }

  const result = await save(id, status);
  revalidatePath("/admin", "layout");
  return result;
}

export async function setAccommodationStatusAction(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  return changeStatus(formData, accommodationStatuses, setAccommodationStatus);
}

export async function setQueryStatusAction(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  return changeStatus(formData, queryStatuses, setQueryStatus);
}

export async function setVerificationStatusAction(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const saved = await changeStatus(formData, verificationStatuses, setVerificationStatus);
  return tellParticipant(saved, cleanId(formData.get("id")), "id", formData.get("status"));
}

export async function setPaymentStatusAction(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const saved = await changeStatus(formData, paymentStatuses, setPaymentStatus);
  return tellParticipant(saved, cleanId(formData.get("id")), "payment", formData.get("status"));
}
