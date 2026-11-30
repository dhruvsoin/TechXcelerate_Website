import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getEventById, normalizeCollegeName } from '@/config/events';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';
import { verifyTurnstile } from '@/lib/security/turnstile';
import { syncRegistrationAndRecord } from '@/lib/sheets/sync';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import { RegistrationSchema } from '@/lib/validation/registration';

const uuidSchema = z.string().uuid();

interface RegisterRpcRow {
  registration_id: string;
  registration_code: string;
  already_existed: boolean;
}

export async function POST(request: Request) {
  // 1. Rate limit by IP
  const ip = getClientIp(request);
  const rateLimit = await checkRateLimit(ip, 'register');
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

  // 3. Validate X-Idempotency-Key header
  const idempotencyHeader = request.headers.get('x-idempotency-key')?.trim() ?? '';
  const idempotencyParsed = uuidSchema.safeParse(idempotencyHeader);
  if (!idempotencyParsed.success) {
    return NextResponse.json(
      { error: 'Missing or invalid X-Idempotency-Key header. Refresh the page and try again.' },
      { status: 400 }
    );
  }

  // 4. Honeypot check before Turnstile / DB
  if (
    rawBody &&
    typeof rawBody === 'object' &&
    'website' in rawBody &&
    typeof (rawBody as { website?: unknown }).website === 'string' &&
    (rawBody as { website: string }).website.trim().length > 0
  ) {
    return NextResponse.json({ error: 'Submission rejected.' }, { status: 400 });
  }

  // 5. Zod validation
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

  const data = parsed.data;
  const event = getEventById(data.eventId);
  if (!event) {
    return NextResponse.json(
      { error: 'Selected event is not valid. Choose an event from the list.' },
      { status: 400 }
    );
  }

  // 6. Cloudflare Turnstile verification
  const turnstileOk = await verifyTurnstile(data.turnstileToken, ip);
  if (!turnstileOk) {
    return NextResponse.json(
      { error: 'Human verification failed. Complete the verification check and try again.' },
      { status: 400 }
    );
  }

  // 7. Global settings check (registrations_open, payment_mode)
  const supabase = getSupabaseAdmin();
  const { data: settingsRows, error: settingsError } = await supabase
    .from('settings')
    .select('key, value')
    .in('key', ['registrations_open', 'payment_mode']);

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
    return NextResponse.json(
      { error: 'Registrations are currently closed.' },
      { status: 403 }
    );
  }

  const paymentMode = settingsMap.get('payment_mode') ?? 'none';

  // 8. Atomic DB registration (idempotency + ID generation + constraints)
  const teamSize = 1 + data.members.length;
  const { data: rpcData, error: rpcError } = await supabase.rpc('register_team', {
    p_event_id: event.id,
    p_team_name: data.teamName,
    p_college_name: data.collegeName,
    p_college_normalized: normalizeCollegeName(data.collegeName),
    p_enforce_college_limit: event.perCollegeLimit === 'one',
    p_lead_name: data.leadName,
    p_lead_email: data.leadEmail,
    p_lead_email_normalized: data.leadEmail.toLowerCase(),
    p_lead_phone: data.leadPhone,
    p_team_size: teamSize,
    p_min_team_size: event.minTeamSize,
    p_max_team_size: event.maxTeamSize,
    p_payment_mode: paymentMode,
    p_idempotency_key: idempotencyParsed.data,
    p_members: data.members,
  });

  if (rpcError) {
    const msg = rpcError.message ?? '';
    if (msg.includes('DUPLICATE_COLLEGE')) {
      return NextResponse.json(
        { error: 'Your college already has a team registered for this event.' },
        { status: 409 }
      );
    }
    if (msg.includes('DUPLICATE_EMAIL')) {
      return NextResponse.json(
        { error: 'This team lead email is already registered for this event.' },
        { status: 409 }
      );
    }
    if (msg.includes('TEAM_SIZE_INVALID') || msg.includes('TEAM_SIZE_MISMATCH')) {
      return NextResponse.json(
        {
          error: `${event.name} requires between ${event.minTeamSize} and ${event.maxTeamSize} participant(s) including the team lead.`,
        },
        { status: 400 }
      );
    }

    console.error('register_team RPC error:', rpcError);
    return NextResponse.json(
      { error: 'Could not save your registration. Please try again.' },
      { status: 500 }
    );
  }

  const row = (Array.isArray(rpcData) ? rpcData[0] : rpcData) as RegisterRpcRow | undefined;
  if (!row?.registration_code) {
    return NextResponse.json(
      { error: 'Could not generate a registration ID. Please try again.' },
      { status: 500 }
    );
  }

  if (row.already_existed) {
    return NextResponse.json(
      {
        registrationId: row.registration_id,
        registrationCode: row.registration_code,
        alreadyRegistered: true,
        message: `You are already registered. Your registration ID is ${row.registration_code}.`,
      },
      { status: 200 }
    );
  }

  // 9. Non-blocking Google Sheets sync (DB is source of truth; failures are flagged for retry)
  await syncRegistrationAndRecord(row.registration_id, {
    registrationCode: row.registration_code,
    eventId: event.id,
    eventName: event.name,
    teamName: data.teamName.trim() || null,
    collegeName: data.collegeName,
    leadName: data.leadName,
    leadEmail: data.leadEmail,
    leadPhone: data.leadPhone,
    teamSize,
    paymentMode,
    members: data.members.map((m) => ({
      full_name: m.fullName,
      email: m.email,
      phone: m.phone,
    })),
    createdAt: new Date().toISOString(),
  });

  return NextResponse.json(
    {
      registrationId: row.registration_id,
      registrationCode: row.registration_code,
      alreadyRegistered: false,
      message: `Registration confirmed for ${event.name}. Your registration ID is ${row.registration_code}.`,
    },
    { status: 201 }
  );
}
