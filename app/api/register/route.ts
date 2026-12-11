import { after, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  calculateRegistrationFeeInr,
  getEventById,
  isEventEligible,
  normalizeCollegeName,
} from '@/config/events';
import { registeredEmail } from '@/lib/email/messages';
import { emailRecipients, isEmailConfigured, sendEmail } from '@/lib/email/send';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';
import { verifyTurnstile } from '@/lib/security/turnstile';
import { syncRegistrationAndRecord } from '@/lib/sheets/sync';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import {
  MultiRegistrationSchema,
  RegistrationSchema,
  type RegistrationEntryInput,
} from '@/lib/validation/registration';

const uuidSchema = z.string().uuid();

interface RegisterRpcRow {
  registration_id: string;
  registration_code: string;
  already_existed: boolean;
}

interface SingleRegistrationOutcome {
  ok: boolean;
  status: number;
  eventId: string;
  eventName: string;
  registrationId?: string;
  registrationCode?: string;
  alreadyRegistered?: boolean;
  feeAmountInr?: number;
  /** True for International registrations: the organisers still have to check the student ID. */
  pendingVerification?: boolean;
  /** True when an email about this new registration is being sent. */
  emailOn?: boolean;
  message?: string;
  error?: string;
}

async function processSingleRegistration(
  data: RegistrationEntryInput,
  idempotencyKey: string
): Promise<SingleRegistrationOutcome> {
  const event = getEventById(data.eventId);
  if (!event) {
    return {
      ok: false,
      status: 400,
      eventId: data.eventId,
      eventName: data.eventId,
      error: 'Selected event is not valid. Choose an event from the list.',
    };
  }

  if (!isEventEligible(event, data.participantCategory)) {
    return {
      ok: false,
      status: 400,
      eventId: event.id,
      eventName: event.name,
      error: `International students can register for the 5 online events only. ${event.name} is offline.`,
    };
  }

  const supabase = getSupabaseAdmin();
  const teamSize = 1 + data.members.length;
  const feeAmountInr = calculateRegistrationFeeInr(event, data.participantCategory, teamSize);
  const paymentMode = feeAmountInr === 0 ? 'free' : 'upi_screenshot';
  const isInternational = data.participantCategory === 'international';
  const paymentSplit = isInternational ? 'free' : data.paymentSplit;

  const { data: rpcData, error: rpcError } = await supabase.rpc('register_team', {
    p_event_id: event.id,
    p_team_name: data.teamName,
    p_college_name: data.collegeName,
    p_college_normalized: normalizeCollegeName(data.collegeName),
    p_enforce_college_limit: false,
    p_lead_name: data.leadName,
    p_lead_email: data.leadEmail,
    p_lead_email_normalized: data.leadEmail.toLowerCase(),
    p_lead_phone: data.leadPhone,
    p_team_size: teamSize,
    p_min_team_size: event.minTeamSize,
    p_max_team_size: event.maxTeamSize,
    p_payment_mode: paymentMode,
    p_idempotency_key: idempotencyKey,
    p_members: data.members,
    p_participant_category: data.participantCategory,
    p_country: data.country,
    p_lead_register_number: data.leadRegisterNumber,
    p_lead_course: data.leadCourse,
    p_lead_semester_section: data.leadSemesterSection,
    p_lead_riot_id: data.leadRiotId || null,
    p_fee_amount_inr: feeAmountInr,
    p_payment_split: paymentSplit,
    p_transaction_id: feeAmountInr === 0 ? null : data.transactionId || null,
    p_payment_screenshot_path: feeAmountInr === 0 ? null : data.paymentScreenshotPath || null,
    p_rule_acknowledged: data.ruleAcknowledged,
    p_student_id_proof_path: isInternational ? data.studentIdProofPath : null,
  });

  if (rpcError) {
    const msg = rpcError.message ?? '';
    if (msg.includes('DUPLICATE_EMAIL')) {
      return {
        ok: false,
        status: 409,
        eventId: event.id,
        eventName: event.name,
        error: `The email ${data.leadEmail} is already registered for ${event.name}.`,
      };
    }
    if (msg.includes('STUDENT_ID_REQUIRED')) {
      return {
        ok: false,
        status: 400,
        eventId: event.id,
        eventName: event.name,
        error: 'Upload your student ID card to register as an International student.',
      };
    }
    if (msg.includes('TEAM_SIZE_INVALID') || msg.includes('TEAM_SIZE_MISMATCH')) {
      return {
        ok: false,
        status: 400,
        eventId: event.id,
        eventName: event.name,
        error: `${event.name} requires between ${event.minTeamSize} and ${event.maxTeamSize} participant(s) including the team lead.`,
      };
    }

    console.error('register_team RPC error:', rpcError);
    return {
      ok: false,
      status: 500,
      eventId: event.id,
      eventName: event.name,
      error: `Could not save your registration for ${event.name}. Please try again.`,
    };
  }

  const row = (Array.isArray(rpcData) ? rpcData[0] : rpcData) as RegisterRpcRow | undefined;
  if (!row?.registration_code) {
    return {
      ok: false,
      status: 500,
      eventId: event.id,
      eventName: event.name,
      error: `Could not generate a registration ID for ${event.name}. Please try again.`,
    };
  }

  if (row.already_existed) {
    return {
      ok: true,
      status: 200,
      eventId: event.id,
      eventName: event.name,
      registrationId: row.registration_id,
      registrationCode: row.registration_code,
      alreadyRegistered: true,
      feeAmountInr,
      pendingVerification: isInternational,
      message: `Already registered for ${event.name}. ID: ${row.registration_code}.`,
    };
  }

  await syncRegistrationAndRecord(row.registration_id, {
    registrationCode: row.registration_code,
    eventId: event.id,
    eventName: event.name,
    participantCategory: data.participantCategory,
    country: data.country,
    teamName: data.teamName.trim() || null,
    collegeName: data.collegeName,
    leadName: data.leadName,
    leadRegisterNumber: data.leadRegisterNumber,
    leadCourse: data.leadCourse,
    leadSemesterSection: data.leadSemesterSection,
    leadEmail: data.leadEmail,
    leadPhone: data.leadPhone,
    leadRiotId: data.leadRiotId || null,
    teamSize,
    feeAmountInr,
    paymentMode,
    paymentSplit,
    transactionId: feeAmountInr === 0 ? null : data.transactionId || null,
    paymentScreenshotPath: feeAmountInr === 0 ? null : data.paymentScreenshotPath || null,
    members: data.members.map((m) => ({
      full_name: m.fullName,
      register_number: m.registerNumber,
      course: m.course,
      email: m.email,
      phone: m.phone,
      riot_id: m.riotId || null,
      transaction_id: feeAmountInr === 0 || paymentSplit !== 'per_member' ? null : m.transactionId || null,
      payment_screenshot_path:
        feeAmountInr === 0 || paymentSplit !== 'per_member' ? null : m.paymentScreenshotPath || null,
    })),
    createdAt: new Date().toISOString(),
  });

  // Sent after the participant has their answer, so a slow or failed email changes nothing.
  after(async () => {
    const check = isInternational ? 'id' : feeAmountInr > 0 ? 'payment' : null;
    const { subject, body, html } = registeredEmail({ code: row.registration_code, eventName: event.name }, check);
    const memberEmails = data.members.map((m) => m.email);
    await sendEmail(emailRecipients(data.leadEmail, memberEmails, paymentSplit), subject, body, html);
  });

  return {
    ok: true,
    status: 201,
    eventId: event.id,
    eventName: event.name,
    registrationId: row.registration_id,
    registrationCode: row.registration_code,
    alreadyRegistered: false,
    feeAmountInr,
    pendingVerification: isInternational,
    emailOn: isEmailConfigured(),
    message: isInternational
      ? `Registration received for ${event.name}. Your registration ID is ${row.registration_code}. The organisers will check your student ID; your place is confirmed once it is approved.`
      : feeAmountInr > 0
        ? `Registration received for ${event.name}. Your registration ID is ${row.registration_code}. The organisers will check your payment; your place is confirmed once it is approved.`
        : `Registration confirmed for ${event.name}. Your registration ID is ${row.registration_code}.`,
  };
}

export async function POST(request: Request) {
  // 1. Rate limit by IP
  const ip = getClientIp(request);
  const rateLimit = await checkRateLimit(ip, 'register', { windowSeconds: 60, maxHits: 15 });
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: 'Too many registration attempts. Please wait a minute and try again.' },
      {
        status: 429,
        headers: rateLimit.retryAfter ? { 'Retry-After': String(rateLimit.retryAfter) } : undefined,
      }
    );
  }

  // 2. Parse JSON body
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid request body. Send valid JSON and try again.' },
      { status: 400 }
    );
  }

  // 3. Honeypot check before Turnstile / DB
  if (
    rawBody &&
    typeof rawBody === 'object' &&
    'website' in rawBody &&
    typeof (rawBody as { website?: unknown }).website === 'string' &&
    (rawBody as { website: string }).website.trim().length > 0
  ) {
    return NextResponse.json({ error: 'Submission rejected.' }, { status: 400 });
  }

  const isBatch =
    rawBody !== null &&
    typeof rawBody === 'object' &&
    'entries' in rawBody &&
    Array.isArray((rawBody as { entries?: unknown }).entries);

  // 4. Validate payload (batch or single)
  let turnstileToken = '';
  let entriesToProcess: Array<{ entry: RegistrationEntryInput; idempotencyKey: string }> = [];

  if (isBatch) {
    const parsed = MultiRegistrationSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error: firstIssue?.message ?? 'Please check the form fields and try again.',
          issues: parsed.error.issues.map((issue) => ({
            path: issue.path.join('.'),
            message: issue.message,
          })),
        },
        { status: 400 }
      );
    }
    const headerFallback = request.headers.get('x-idempotency-key')?.trim() ?? '';
    for (const entry of parsed.data.entries) {
      const key = entry.idempotencyKey ?? headerFallback;
      if (!uuidSchema.safeParse(key).success) {
        return NextResponse.json(
          { error: 'Missing or invalid idempotency key for one of the events.' },
          { status: 400 }
        );
      }
      entriesToProcess.push({ entry, idempotencyKey: key });
    }
    turnstileToken = parsed.data.turnstileToken;
  } else {
    const idempotencyHeader = request.headers.get('x-idempotency-key')?.trim() ?? '';
    const idempotencyParsed = uuidSchema.safeParse(idempotencyHeader);
    if (!idempotencyParsed.success) {
      return NextResponse.json(
        { error: 'Missing or invalid X-Idempotency-Key header. Refresh the page and try again.' },
        { status: 400 }
      );
    }

    const parsed = RegistrationSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error: firstIssue?.message ?? 'Please check the form fields and try again.',
          issues: parsed.error.issues.map((issue) => ({
            path: issue.path.join('.'),
            message: issue.message,
          })),
        },
        { status: 400 }
      );
    }
    entriesToProcess = [{ entry: parsed.data, idempotencyKey: idempotencyParsed.data }];
    turnstileToken = parsed.data.turnstileToken;
  }

  // 5. Cloudflare Turnstile verification (once per request)
  const turnstileOk = await verifyTurnstile(turnstileToken, ip);
  if (!turnstileOk) {
    return NextResponse.json(
      { error: 'Human verification failed. Complete the verification check and try again.' },
      { status: 400 }
    );
  }

  // 6. Global settings check
  const supabase = getSupabaseAdmin();
  const { data: settingsRows, error: settingsError } = await supabase
    .from('settings')
    .select('key, value')
    .in('key', ['registrations_open']);

  if (settingsError) {
    console.error('Failed to load settings:', settingsError);
    return NextResponse.json(
      { error: 'Unable to process registration right now. Please try again shortly.' },
      { status: 500 }
    );
  }

  const settingsMap = new Map(
    (settingsRows ?? []).map((row: { key: string; value: string }) => [row.key, row.value])
  );

  if (settingsMap.get('registrations_open') !== 'true') {
    return NextResponse.json({ error: 'Registrations are currently closed.' }, { status: 403 });
  }

  // 7. Single vs Batch execution
  if (!isBatch) {
    const outcome = await processSingleRegistration(
      entriesToProcess[0].entry,
      entriesToProcess[0].idempotencyKey
    );
    if (!outcome.ok) {
      return NextResponse.json({ error: outcome.error }, { status: outcome.status });
    }
    return NextResponse.json(
      {
        registrationId: outcome.registrationId,
        registrationCode: outcome.registrationCode,
        alreadyRegistered: outcome.alreadyRegistered,
        feeAmountInr: outcome.feeAmountInr,
        pendingVerification: outcome.pendingVerification,
        message: outcome.message,
      },
      { status: outcome.status }
    );
  }

  const results: SingleRegistrationOutcome[] = [];
  for (const item of entriesToProcess) {
    results.push(await processSingleRegistration(item.entry, item.idempotencyKey));
  }

  const failures = results.filter((r) => !r.ok);
  if (failures.length === results.length) {
    return NextResponse.json(
      {
        error: failures[0].error ?? 'Registration failed.',
        results,
      },
      { status: failures[0].status }
    );
  }

  return NextResponse.json(
    {
      results,
      error: failures.length > 0 ? failures.map((f) => `${f.eventName}: ${f.error}`).join(' ') : undefined,
      message:
        failures.length > 0
          ? 'Some events could not be registered — see details below.'
          : results.some((r) => r.pendingVerification)
            ? `Received ${results.length} event registration(s), pending student ID verification.`
            : `Confirmed ${results.length} event registration(s).`,
    },
    { status: failures.length > 0 ? 207 : 201 }
  );
}
