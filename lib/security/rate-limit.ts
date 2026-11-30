import 'server-only';
import { getSupabaseAdmin } from '@/lib/supabase/server';

export interface RateLimitResult {
  allowed: boolean;
  retryAfter?: number;
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }

  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;

  const cfIp = request.headers.get('cf-connecting-ip')?.trim();
  if (cfIp) return cfIp;

  return 'unknown';
}

/**
 * Checks and records an IP hit against the Supabase `check_rate_limit` RPC.
 * Default: 10 requests per 60 seconds per IP per endpoint.
 */
export async function checkRateLimit(
  ip: string,
  endpoint: string,
  options: { windowSeconds?: number; maxHits?: number } = {}
): Promise<RateLimitResult> {
  const windowSeconds = options.windowSeconds ?? 60;
  const maxHits = options.maxHits ?? 10;

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.rpc('check_rate_limit', {
    p_ip: ip,
    p_endpoint: endpoint,
    p_window_seconds: windowSeconds,
    p_max_hits: maxHits,
  });

  if (error) {
    console.error('Rate limit RPC failed:', error);
    // Fail open only if rate-limit infrastructure itself errors, so legitimate users aren't locked out.
    return { allowed: true };
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row) {
    return { allowed: true };
  }

  return {
    allowed: Boolean(row.allowed),
    retryAfter: row.allowed ? undefined : Number(row.retry_after ?? windowSeconds),
  };
}
