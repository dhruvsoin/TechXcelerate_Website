import 'server-only';
import { NextResponse } from 'next/server';
import type { ZodType } from 'zod';
import { checkRateLimit, getClientIp } from './rate-limit';
import { verifyTurnstile } from './turnstile';

export type GuardResult<T> =
  | { ok: true; data: T; ip: string }
  | { ok: false; response: NextResponse };

/**
 * Runs the standard public-form security pipeline:
 * IP rate limit -> JSON parse -> honeypot -> Zod validation -> Turnstile check.
 */
export async function guardPublicFormRequest<T extends { turnstileToken: string; website?: string }>(
  request: Request,
  endpoint: string,
  schema: ZodType<T>
): Promise<GuardResult<T>> {
  const ip = getClientIp(request);
  const rateLimit = await checkRateLimit(ip, endpoint);
  if (!rateLimit.allowed) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Too many requests. Please wait a minute and try again.' },
        {
          status: 429,
          headers: rateLimit.retryAfter ? { 'Retry-After': String(rateLimit.retryAfter) } : undefined,
        }
      ),
    };
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Invalid request body. Send valid JSON and try again.' },
        { status: 400 }
      ),
    };
  }

  if (
    rawBody &&
    typeof rawBody === 'object' &&
    'website' in rawBody &&
    typeof (rawBody as { website?: unknown }).website === 'string' &&
    (rawBody as { website: string }).website.trim().length > 0
  ) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Submission rejected.' }, { status: 400 }),
    };
  }

  const parsed = schema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: firstIssue?.message ?? 'Please check the form fields and try again.',
          issues: parsed.error.issues.map((issue) => ({
            path: issue.path.join('.'),
            message: issue.message,
          })),
        },
        { status: 400 }
      ),
    };
  }

  const turnstileOk = await verifyTurnstile(parsed.data.turnstileToken, ip);
  if (!turnstileOk) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Human verification failed. Complete the verification check and try again.' },
        { status: 400 }
      ),
    };
  }

  return { ok: true, data: parsed.data, ip };
}
