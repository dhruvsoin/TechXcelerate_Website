import 'server-only';

// Emails are sent by a small helper script inside the event's own Gmail (email-helper/Code.gs).
// It needs MAIL_HELPER_URL and MAIL_HELPER_SECRET. Without both, nothing is sent and the
// website works as before.
function helper() {
  const url = process.env.MAIL_HELPER_URL?.trim();
  const secret = process.env.MAIL_HELPER_SECRET?.trim();
  return url && secret ? { url, secret } : null;
}

export function isEmailConfigured(): boolean {
  return helper() !== null;
}

/** Who hears about a registration: the team lead, or everyone if each member paid separately. */
export function emailRecipients(leadEmail: string, memberEmails: string[], paymentSplit: string): string[] {
  const all = paymentSplit === 'per_member' ? [leadEmail, ...memberEmails] : [leadEmail];
  return [...new Set(all.map((email) => email.trim().toLowerCase()).filter(Boolean))];
}

/** `body` is plain text; `html` is the designed version. True only if every email went. Never throws. */
export async function sendEmail(to: string[], subject: string, body: string, html?: string): Promise<boolean> {
  const settings = helper();
  if (!settings || to.length === 0) return false;

  try {
    const response = await fetch(settings.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: settings.secret, to, subject, body, html }),
      cache: 'no-store',
      signal: AbortSignal.timeout(20_000),
    });
    const answer = (await response.json()) as { ok?: boolean; error?: string };
    if (answer.ok !== true) console.error('Email was not sent:', answer.error ?? response.status);
    return answer.ok === true;
  } catch (error) {
    console.error('Email was not sent:', error instanceof Error ? error.message : 'unknown error');
    return false;
  }
}
