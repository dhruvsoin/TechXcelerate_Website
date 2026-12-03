import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { getEventById } from '@/config/events';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';
import { MAX_UPLOAD_BYTES } from '@/lib/uploads/shrink-image';
import { getSupabaseAdmin } from '@/lib/supabase/server';

// The form shrinks photos to a few hundred KB before upload (lib/uploads/shrink-image.ts);
// 2 MB leaves room for PDFs and browsers that could not shrink the photo.
const MAX_FILE_BYTES = MAX_UPLOAD_BYTES;
const IMAGE_TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
};

/**
 * Two kinds of upload share this route:
 * - payment (default): payment screenshots for National registrations, filed under the event.
 * - student-id: the student ID card International students must provide (images or PDF).
 * Both buckets are private; only the server (service role) and the admin dashboard read them.
 */
const KINDS = {
  payment: {
    bucket: 'payment-screenshots',
    types: IMAGE_TYPES,
    noun: 'payment screenshot',
    typeError: 'Screenshot must be a PNG, JPG, or WebP image.',
  },
  'student-id': {
    bucket: 'student-id-proofs',
    types: { ...IMAGE_TYPES, 'application/pdf': 'pdf' } as Record<string, string>,
    noun: 'student ID',
    typeError: 'Student ID must be a PNG, JPG, WebP image or a PDF.',
  },
} as const;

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

  const kindName = String(formData.get('kind') ?? 'payment').trim();
  if (kindName !== 'payment' && kindName !== 'student-id') {
    return NextResponse.json({ error: 'Unknown upload type.' }, { status: 400 });
  }
  const kind = KINDS[kindName];

  // Payment screenshots are filed under their event; a student ID belongs to the person.
  let folder = '';
  if (kindName === 'payment') {
    const event = getEventById(String(formData.get('eventId') ?? '').trim());
    if (!event) {
      return NextResponse.json(
        { error: 'Select a valid event before uploading a screenshot.' },
        { status: 400 }
      );
    }
    folder = `${event.id}/`;
  }

  const file = formData.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: `Select a ${kind.noun} file to upload.` },
      { status: 400 }
    );
  }

  const ext = kind.types[file.type];
  if (!ext) {
    return NextResponse.json({ error: kind.typeError }, { status: 400 });
  }

  if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: `The ${kind.noun} must be 2 MB or smaller.` },
      { status: 400 }
    );
  }

  const datePrefix = new Date().toISOString().slice(0, 10);
  const objectPath = `${folder}${datePrefix}/${randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const supabase = getSupabaseAdmin();
  const { error: uploadError } = await supabase.storage
    .from(kind.bucket)
    .upload(objectPath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    console.error('Supabase storage upload failed:', uploadError);
    return NextResponse.json(
      { error: `Could not upload the ${kind.noun}. Please try again.` },
      { status: 500 }
    );
  }

  return NextResponse.json({ path: objectPath }, { status: 201 });
}
