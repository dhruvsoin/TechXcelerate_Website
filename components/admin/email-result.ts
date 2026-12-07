// Tells the participant the result of the payment or student ID check.
// This runs on the server. The action that calls it must call requireAdmin() first.

import { getEventById } from "@/config/events";
import { checkedEmail, type Check } from "@/lib/email/messages";
import { emailRecipients, isEmailConfigured, sendEmail } from "@/lib/email/send";
import { getEmailDetails } from "./data/sample-data";
import type { ActionResult } from "./types";

/**
 * Call after a check has been saved. Only "approved" and "rejected" send an email.
 * A failed email never undoes the saved result; the message says it was not sent.
 */
export async function tellParticipant(
  saved: ActionResult,
  id: string,
  check: Check,
  status: unknown,
): Promise<ActionResult> {
  if (!saved.ok || !isEmailConfigured() || (status !== "approved" && status !== "rejected")) return saved;

  const notSent: ActionResult = {
    ok: false,
    message: "Saved, but the email was not sent. Please email the participant yourself.",
  };
  try {
    const details = await getEmailDetails(id);
    if (!details) return notSent;

    // A student ID belongs to the team lead only.
    const to = emailRecipients(details.leadEmail, details.memberEmails, check === "id" ? "combined" : details.paymentSplit);
    const eventName = getEventById(details.eventId)?.name ?? details.eventId;
    const { subject, body } = checkedEmail({ code: details.code, eventName }, check, status === "approved");

    if (!(await sendEmail(to, subject, body))) return notSent;
    return { ok: true, message: `Saved. Email sent to ${to.length} ${to.length === 1 ? "person" : "people"}.` };
  } catch (error) {
    console.error("Could not email the result of a check:", error instanceof Error ? error.message : error);
    return notSent;
  }
}
