import { timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { getEventById } from '@/config/events';
import { syncRegistrationAndRecord, type SheetTeamMember } from '@/lib/sheets/sync';
import { getSupabaseAdmin } from '@/lib/supabase/server';

interface UnsyncedRegistrationRow {
  id: string;
  registration_code: string;
  event_id: string;
  team_name: string | null;
  college_name: string;
  lead_name: string;
  lead_email: string;
  lead_phone: string;
  team_size: number;
  payment_mode: string;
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
      'id, registration_code, event_id, team_name, college_name, lead_name, lead_email, lead_phone, team_size, payment_mode, created_at, team_members(full_name, email, phone)'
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
      teamName: row.team_name,
      collegeName: row.college_name,
      leadName: row.lead_name,
      leadEmail: row.lead_email,
      leadPhone: row.lead_phone,
      teamSize: row.team_size,
      paymentMode: row.payment_mode,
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
