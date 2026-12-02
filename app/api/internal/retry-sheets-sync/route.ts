import { timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { getEventById } from '@/config/events';
import { syncRegistrationAndRecord, type SheetTeamMember } from '@/lib/sheets/sync';
import { getSupabaseAdmin } from '@/lib/supabase/server';

interface UnsyncedRegistrationRow {
  id: string;
  registration_code: string;
  event_id: string;
  participant_category: string;
  country: string;
  team_name: string | null;
  college_name: string;
  lead_name: string;
  lead_register_number: string;
  lead_course: string;
  lead_semester_section: string;
  lead_email: string;
  lead_phone: string;
  lead_riot_id: string | null;
  team_size: number;
  fee_amount_inr: number;
  payment_mode: string;
  payment_split: string;
  transaction_id: string | null;
  payment_screenshot_path: string | null;
  created_at: string;
  team_members: SheetTeamMember[] | null;
}

function isAuthorized(authHeader: string | null, expectedSecret: string): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const a = Buffer.from(token);
  const b = Buffer.from(expectedSecret);
  if (a.length !== b.length) {
    return false;
  }
  return timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  const expectedSecret = process.env.INTERNAL_SYNC_SECRET;
  if (!expectedSecret) {
    return NextResponse.json(
      { error: 'INTERNAL_SYNC_SECRET is not configured.' },
      { status: 500 }
    );
  }

  if (!isAuthorized(request.headers.get('authorization'), expectedSecret)) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('registrations')
    .select(
      'id, registration_code, event_id, participant_category, country, team_name, college_name, lead_name, lead_register_number, lead_course, lead_semester_section, lead_email, lead_phone, lead_riot_id, team_size, fee_amount_inr, payment_mode, payment_split, transaction_id, payment_screenshot_path, created_at, team_members(full_name, register_number, course, email, phone, riot_id, transaction_id, payment_screenshot_path)'
    )
    .eq('sheets_synced', false)
    .order('created_at', { ascending: true })
    .limit(100);

  if (error) {
    console.error('Failed to query unsynced registrations:', error);
    return NextResponse.json(
      { error: 'Failed to load unsynced registrations.' },
      { status: 500 }
    );
  }

  const rows = (data ?? []) as UnsyncedRegistrationRow[];
  let synced = 0;
  let failed = 0;

  for (const row of rows) {
    const event = getEventById(row.event_id);
    const ok = await syncRegistrationAndRecord(row.id, {
      registrationCode: row.registration_code,
      eventId: row.event_id,
      eventName: event?.name ?? row.event_id,
      participantCategory: row.participant_category ?? 'national',
      country: row.country ?? 'India',
      teamName: row.team_name,
      collegeName: row.college_name,
      leadName: row.lead_name,
      leadRegisterNumber: row.lead_register_number ?? '',
      leadCourse: row.lead_course ?? '',
      leadSemesterSection: row.lead_semester_section ?? '',
      leadEmail: row.lead_email,
      leadPhone: row.lead_phone,
      leadRiotId: row.lead_riot_id,
      teamSize: row.team_size,
      feeAmountInr: row.fee_amount_inr ?? 0,
      paymentMode: row.payment_mode,
      paymentSplit: row.payment_split ?? 'free',
      transactionId: row.transaction_id,
      paymentScreenshotPath: row.payment_screenshot_path,
      members: row.team_members ?? [],
      createdAt: row.created_at,
    });

    if (ok) {
      synced += 1;
    } else {
      failed += 1;
    }
  }

  return NextResponse.json({
    total: rows.length,
    synced,
    failed,
  });
}
