// Tells the participant the result of the payment or student ID check.
// This runs on the server. The caller must check that the person is an admin first.

import { getEventById } from "@/config/events";
import { checkedEmail } from "@/lib/email/messages";
import { emailRecipients, isEmailConfigured, sendEmail } from "@/lib/email/send";
import { getEmailDetails } from "./data/sample-data";
import type { ActionResult } from "./types";

/**
 * Emails the participant the saved result of their check. It reads everything from the
 * database (never from the browser), so the browser cannot choose who gets an email or what
 * it says. Only "approved" and "rejected" send an email. A failed email never undoes the
 * saved result; the message says it was not sent.
 */
export async function emailCheckResult(id: string): Promise<ActionResult> {
  const notSent: ActionResult = {
    ok: false,
    message: "Saved, but the email was not sent. Please email the participant yourself.",
  };
  if (!isEmailConfigured()) return { ok: true, message: "" };

  try {
    const details = await getEmailDetails(id);
    if (!details) return notSent;
    if (details.status !== "approved" && details.status !== "rejected") return { ok: true, message: "" };

    // International: the student ID, to the team lead only.
    // National with a fee: the payment, to whoever pays.
    const check = details.category === "international" ? "id" : details.feeInr > 0 ? "payment" : null;
    if (!check) return { ok: true, message: "" };

    const to = emailRecipients(details.leadEmail, details.memberEmails, check === "id" ? "combined" : details.paymentSplit);
    const eventName = getEventById(details.eventId)?.name ?? details.eventId;
    const { subject, body, html } = checkedEmail({ code: details.code, eventName }, check, details.status === "approved");

    if (!(await sendEmail(to, subject, body, html))) return notSent;
    return { ok: true, message: `Saved. Email sent to ${to.length} ${to.length === 1 ? "person" : "people"}.` };
  } catch (error) {
    console.error("Could not email the result of a check:", error instanceof Error ? error.message : error);
    return notSent;
  }
}
