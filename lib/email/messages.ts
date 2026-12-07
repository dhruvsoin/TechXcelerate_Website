// The words of every email. Change them here.
// Nothing typed by a participant (such as a name) is put in an email: the registration form
// is open to anyone, and it must not be usable to send other people's words from our address.

/** What the organisers check: payment (National) or student ID (International). */
export type Check = 'payment' | 'id';

type About = { code: string; eventName: string };

const checked: Record<Check, string> = { payment: 'payment', id: 'student ID' };

const SIGN_OFF = [
  '',
  'TechXcelerate 2027',
  'Kristu Jayanti University · 4–5 February 2027',
  'If you have a question, reply to this email.',
];

function email(subject: string, { code, eventName }: About, lines: string[]) {
  return {
    subject: `TechXcelerate 2027: ${subject} (${code})`,
    body: ['Hello,', '', ...lines, '', `Event: ${eventName}`, `Registration ID: ${code}`, ...SIGN_OFF].join('\n'),
  };
}

/** Sent as soon as someone registers. `check` is null when there is nothing to check. */
export function registeredEmail(about: About, check: Check | null) {
  return email('we received your registration', about, [
    'We received your registration.',
    check
      ? `We are now checking your ${checked[check]}. You will get another email after the check.`
      : 'There is nothing more you need to do.',
  ]);
}

export function checkedEmail(about: About, check: Check, approved: boolean) {
  return approved
    ? email('your registration is confirmed', about, [
        `Your ${checked[check]} is approved. Your place is confirmed.`,
      ])
    : email('we could not confirm your registration', about, [
        `We could not confirm your ${checked[check]}, so your place is not confirmed yet.`,
        `Please reply to this email with your ${check === 'payment' ? 'payment proof' : 'student ID card'}.`,
      ]);
}
