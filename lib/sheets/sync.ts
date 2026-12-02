import 'server-only';
import { google } from 'googleapis';
import { getSupabaseAdmin } from '@/lib/supabase/server';

export interface SheetTeamMember {
  full_name: string;
  register_number?: string;
  course?: string;
  email: string;
  phone: string;
  riot_id?: string | null;
  transaction_id?: string | null;
  payment_screenshot_path?: string | null;
}

export interface RegistrationSheetRow {
  registrationCode: string;
  eventId: string;
  eventName: string;
  participantCategory: string;
  country: string;
  teamName: string | null;
  collegeName: string;
  leadName: string;
  leadRegisterNumber: string;
  leadCourse: string;
  leadSemesterSection: string;
  leadEmail: string;
  leadPhone: string;
  leadRiotId?: string | null;
  teamSize: number;
  feeAmountInr: number;
  paymentMode: string;
  paymentSplit: string;
  transactionId?: string | null;
  paymentScreenshotPath?: string | null;
  members: SheetTeamMember[];
  createdAt: string;
}

async function resolveScreenshotUrl(path: string | null | undefined): Promise<string> {
  if (!path) return '';
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.storage
      .from('payment-screenshots')
      .createSignedUrl(path, 60 * 60 * 24 * 30);
    if (error || !data?.signedUrl) return path;
    return data.signedUrl;
  } catch {
    return path;
  }
}

function extractSpreadsheetId(raw: string): string {
  const match = raw.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return (match ? match[1] : raw).trim();
}

/**
 * Appends a single confirmed registration to Google Sheets using a service account.
 * Throws if credentials are missing or the Sheets API call fails.
 */
export async function appendToSheet(row: RegistrationSheetRow): Promise<void> {
  const clientEmail = process.env.GOOGLE_SHEETS_CLIENT_EMAIL;
  const rawPrivateKey = process.env.GOOGLE_SHEETS_PRIVATE_KEY;
  const rawSpreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  const tabName = process.env.GOOGLE_SHEETS_TAB_NAME || 'Registrations';

  if (!clientEmail || !rawPrivateKey || !rawSpreadsheetId) {
    throw new Error('Google Sheets credentials or GOOGLE_SHEETS_SPREADSHEET_ID not configured.');
  }

  const spreadsheetId = extractSpreadsheetId(rawSpreadsheetId);

  const privateKey = rawPrivateKey.replace(/\\n/g, '\n');

  const auth = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  const sheets = google.sheets({ version: 'v4', auth });

  const leadScreenshotUrl = await resolveScreenshotUrl(row.paymentScreenshotPath);
  const memberParts = await Promise.all(
    row.members.map(async (m) => {
      const extras = [
        m.register_number,
        m.course,
        m.email,
        m.phone,
        m.riot_id ? `Riot:${m.riot_id}` : '',
        m.transaction_id ? `Txn:${m.transaction_id}` : '',
        m.payment_screenshot_path ? `Proof:${await resolveScreenshotUrl(m.payment_screenshot_path)}` : '',
      ].filter(Boolean);
      return `${m.full_name} (${extras.join(', ')})`;
    })
  );

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${tabName}!A:S`,
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [
        [
          row.createdAt,
          row.registrationCode,
          row.eventId,
          row.eventName,
          row.participantCategory,
          row.country,
          row.teamName ?? '',
          row.collegeName,
          row.leadName,
          row.leadRegisterNumber,
          `${row.leadCourse} (${row.leadSemesterSection})`,
          row.leadEmail,
          row.leadPhone,
          row.leadRiotId ?? '',
          row.teamSize,
          row.feeAmountInr,
          `${row.paymentMode} / ${row.paymentSplit}${row.transactionId ? ` — ${row.transactionId}` : ''}`,
          leadScreenshotUrl,
          memberParts.join(' | '),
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
