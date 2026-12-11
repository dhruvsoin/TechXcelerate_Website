// The words and the look of every email. Change them here.
// Nothing typed by a participant (such as a name) is put in an email: the registration form
// is open to anyone, and it must not be usable to send other people's words from our address.
// Each email has a plain-text version (for old mail apps) and a designed HTML version.

/** What the organisers check: payment (National) or student ID (International). */
export type Check = 'payment' | 'id';

type About = { code: string; eventName: string };

const checked: Record<Check, string> = { payment: 'payment', id: 'student ID' };

// Colours of the little status label at the top of the email.
const tones = {
  received: { label: 'Registration received', colour: '#1d4ed8', soft: '#e8efff' },
  approved: { label: 'Confirmed', colour: '#15803d', soft: '#e6f6ec' },
  rejected: { label: 'Action needed', colour: '#b91c1c', soft: '#fdeaea' },
} as const;
type Tone = keyof typeof tones;

const NAVY = '#0b1530';
const SIGN_OFF = ['TechXcelerate 2027', 'Kristu Jayanti University · 4–5 February 2027'];
const REPLY_LINE = 'If you have a question, reply to this email.';

function escape(text: string) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

type Content = { subject: string; tone: Tone; heading: string; lines: string[] };

function email({ subject, tone, heading, lines }: Content, { code, eventName }: About) {
  const body = [
    'Hello,',
    '',
    ...lines,
    '',
    `Event: ${eventName}`,
    `Registration ID: ${code}`,
    '',
    ...SIGN_OFF,
    REPLY_LINE,
  ].join('\n');

  const { label, colour, soft } = tones[tone];
  const font = "font-family:Arial,Helvetica,sans-serif;";
  const paragraphs = lines
    .map((line) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.55;color:#1f2937;">${escape(line)}</p>`)
    .join('');
  const row = (name: string, value: string) =>
    `<tr><td style="padding:6px 0;font-size:13px;color:#6b7280;width:130px;">${name}</td>` +
    `<td style="padding:6px 0;font-size:15px;color:#111827;font-weight:bold;">${escape(value)}</td></tr>`;

  const html =
    `<div style="margin:0;padding:24px 12px;background:#eef1f6;${font}">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:10px;overflow:hidden;">` +
    // Header
    `<tr><td style="background:${NAVY};padding:22px 28px;">` +
    `<div style="${font}font-size:22px;font-weight:bold;letter-spacing:1px;color:#ffffff;">TechXcelerate 2027</div>` +
    `<div style="${font}font-size:13px;color:#aeb8d0;margin-top:4px;">Kristu Jayanti University · 4–5 February 2027</div>` +
    `</td></tr>` +
    // Status colour bar
    `<tr><td style="height:4px;background:${colour};font-size:0;line-height:0;">&nbsp;</td></tr>` +
    // Message
    `<tr><td style="padding:28px 28px 8px;${font}">` +
    `<span style="display:inline-block;padding:5px 12px;border-radius:999px;background:${soft};color:${colour};font-size:13px;font-weight:bold;">${label}</span>` +
    `<h1 style="margin:16px 0 14px;font-size:22px;line-height:1.3;color:#111827;">${escape(heading)}</h1>` +
    `<p style="margin:0 0 14px;font-size:16px;color:#1f2937;">Hello,</p>` +
    paragraphs +
    `</td></tr>` +
    // Details box
    `<tr><td style="padding:6px 28px 24px;${font}">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f8fb;border:1px solid #e3e8f0;border-radius:8px;padding:10px 16px;">` +
    row('Event', eventName) +
    row('Registration ID', code) +
    `</table></td></tr>` +
    // Footer
    `<tr><td style="padding:18px 28px 26px;border-top:1px solid #e5e7eb;${font}font-size:13px;line-height:1.6;color:#6b7280;">` +
    `${escape(REPLY_LINE)}<br>Please keep your Registration ID for any question.` +
    `</td></tr></table></div>`;

  return { subject: `TechXcelerate 2027: ${subject} (${code})`, body, html };
}

/** Sent as soon as someone registers. `check` is null when there is nothing to check. */
export function registeredEmail(about: About, check: Check | null) {
  return email(
    {
      subject: 'we received your registration',
      tone: 'received',
      heading: 'We received your registration',
      lines: [
        'Thank you for registering. We received your registration for TechXcelerate 2027.',
        check
          ? `We are now checking your ${checked[check]}. You will get another email after the check.`
          : 'There is nothing more you need to do.',
      ],
    },
    about,
  );
}

export function checkedEmail(about: About, check: Check, approved: boolean) {
  return approved
    ? email(
        {
          subject: 'your registration is confirmed',
          tone: 'approved',
          heading: 'Your place is confirmed',
          lines: [`Your ${checked[check]} is approved. Your place is confirmed.`, 'We look forward to seeing you at the fest.'],
        },
        about,
      )
    : email(
        {
          subject: 'we could not confirm your registration',
          tone: 'rejected',
          heading: 'We could not confirm your registration',
          lines: [
            `We could not confirm your ${checked[check]}, so your place is not confirmed yet.`,
            `Please reply to this email with your ${check === 'payment' ? 'payment proof' : 'student ID card'}.`,
          ],
        },
        about,
      );
}
