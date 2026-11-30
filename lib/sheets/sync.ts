import 'server-only';
import { google } from 'googleapis';
import { getSupabaseAdmin } from '@/lib/supabase/server';

export interface SheetTeamMember {
  full_name: string;
  email: string;
  phone: string;
}

export interface RegistrationSheetRow {
  registrationCode: string;
  eventId: string;
  eventName: string;
  teamName: string | null;
  collegeName: string;
  leadName: string;
  leadEmail: string;
  leadPhone: string;
  teamSize: number;
  paymentMode: string;
  members: SheetTeamMember[];
  createdAt: string;
}

/**
 * Appends a single confirmed registration to Google Sheets using a service account.
 * Throws if credentials are missing or the Sheets API call fails.
 */
export async function appendToSheet(row: RegistrationSheetRow): Promise<void> {
  const clientEmail = process.env.GOOGLE_SHEETS_CLIENT_EMAIL;
  const rawPrivateKey = process.env.GOOGLE_SHEETS_PRIVATE_KEY;
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  const tabName = process.env.GOOGLE_SHEETS_TAB_NAME || 'Registrations';

  if (!clientEmail || !rawPrivateKey || !spreadsheetId) {
    throw new Error('Google Sheets credentials or GOOGLE_SHEETS_SPREADSHEET_ID not configured.');
  }

  const privateKey = rawPrivateKey.replace(/\\n/g, '\n');

  const auth = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  const sheets = google.sheets({ version: 'v4', auth });

  const membersSummary = row.members
    .map((m) => `${m.full_name} (${m.email}, ${m.phone})`)
    .join(' | ');

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${tabName}!A:L`,
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [
        [
          row.createdAt,
          row.registrationCode,
          row.eventId,
          row.eventName,
          row.teamName ?? '',
          row.collegeName,
          row.leadName,
          row.leadEmail,
          row.leadPhone,
          row.teamSize,
          row.paymentMode,
          membersSummary,
        ],
      ],
    },
  });
}

/**
 * Best-effort sync that never throws: updates `registrations.sheets_synced`
 * and `sheets_sync_error` in Supabase based on the Sheets API result.
 */
export async function syncRegistrationAndRecord(
  registrationId: string,
  row: RegistrationSheetRow
): Promise<boolean> {
  const supabase = getSupabaseAdmin();

  try {
    await appendToSheet(row);

    const { error } = await supabase
      .from('registrations')
      .update({
        sheets_synced: true,
        sheets_sync_error: null,
        sheets_synced_at: new Date().toISOString(),
      })
      .eq('id', registrationId);

    if (error) {
      console.error('Failed to mark sheets_synced=true:', error);
    }
    return true;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown Google Sheets error';
    console.error(`Google Sheets sync failed for ${row.registrationCode}:`, message);

    const { error } = await supabase
      .from('registrations')
      .update({
        sheets_synced: false,
        sheets_sync_error: message.slice(0, 500),
      })
      .eq('id', registrationId);

    if (error) {
      console.error('Failed to record sheets_sync_error:', error);
    }
    return false;
  }
}
