import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { getEventById } from '@/config/events';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';
import { getSupabaseAdmin } from '@/lib/supabase/server';

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
};

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rateLimit = await checkRateLimit(ip, 'upload-screenshot', {
    windowSeconds: 60,
    maxHits: 20,
  });

  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: 'Too many uploads. Please wait a minute and try again.' },
      {
        status: 429,
        headers: rateLimit.retryAfter ? { 'Retry-After': String(rateLimit.retryAfter) } : undefined,
      }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: 'Invalid upload request. Send multipart form data.' },
      { status: 400 }
    );
  }

  const eventId = String(formData.get('eventId') ?? '').trim();
  const event = getEventById(eventId);
  if (!event) {
    return NextResponse.json(
      { error: 'Select a valid event before uploading a screenshot.' },
      { status: 400 }
    );
  }

  const file = formData.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: 'Select a payment screenshot image to upload.' },
      { status: 400 }
    );
  }

  const ext = ALLOWED_MIME_TYPES[file.type];
  if (!ext) {
    return NextResponse.json(
      { error: 'Screenshot must be a PNG, JPG, or WebP image.' },
      { status: 400 }
    );
  }

  if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: 'Screenshot must be 5 MB or smaller.' },
      { status: 400 }
    );
  }

  const datePrefix = new Date().toISOString().slice(0, 10);
  const objectPath = `${event.id}/${datePrefix}/${randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const supabase = getSupabaseAdmin();
  const { error: uploadError } = await supabase.storage
    .from('payment-screenshots')
    .upload(objectPath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    console.error('Supabase storage upload failed:', uploadError);
    return NextResponse.json(
      { error: 'Could not upload payment screenshot. Please try again.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ path: objectPath }, { status: 201 });
}
