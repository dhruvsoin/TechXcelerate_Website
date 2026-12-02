import { NextRequest, NextResponse } from "next/server";

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  subject?: unknown;
  message?: unknown;
  website?: unknown; // Honeypot field for automated bots
}

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const prev = (ipHits.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (prev.length >= RATE_MAX_REQUESTS) {
    ipHits.set(ip, prev);
    return true;
  }
  prev.push(now);
  ipHits.set(ip, prev);
  return false;
}

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen);
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+\d()\-\s.]{0,32}$/;

export async function POST(req: NextRequest) {
  let body: ContactPayload;
  try {
    body = (await req.json()) as ContactPayload;
  } catch {
    return NextResponse.json(
      { ok: false, code: "INVALID_JSON", error: "Malformed request payload." },
      { status: 400 },
    );
  }

  // Honeypot spam protection
  if (cleanStr(body.website, 64).length > 0) {
    return NextResponse.json(
      { ok: false, code: "SPAM_REJECTED", error: "Unable to process this submission." },
      { status: 400 },
    );
  }

  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || req.headers.get("x-real-ip") || "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      {
        ok: false,
        code: "RATE_LIMITED",
        error: "Too many dispatches sent recently. Please wait a few minutes before trying again.",
      },
      { status: 429, headers: { "Retry-After": "600" } },
    );
  }

  const name = cleanStr(body.name, 120);
  const email = cleanStr(body.email, 180);
  const phone = cleanStr(body.phone, 32);
  const subject = cleanStr(body.subject, 160);
  const message = cleanStr(body.message, 4000);

  if (name.length < 2) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION_ERROR", error: "Please enter your name (at least 2 characters)." },
      { status: 400 },
    );
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION_ERROR", error: "Please enter a valid email address." },
      { status: 400 },
    );
  }
  if (phone && !PHONE_RE.test(phone)) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION_ERROR", error: "Please enter a valid phone number." },
      { status: 400 },
    );
  }
  if (subject.length < 2) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION_ERROR", error: "Please select or enter a subject." },
      { status: 400 },
    );
  }
  if (message.length < 10) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION_ERROR", error: "Please write a message of at least 10 characters." },
      { status: 400 },
    );
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  const toEmail = process.env.CONTACT_TO_EMAIL?.trim();
  const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim() || "TechXcelerate Dispatch <onboarding@resend.dev>";
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL?.trim();

  if (resendKey && toEmail) {
    try {
      const upstream = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: email,
          subject: `[TechXcelerate Contact] ${subject} — ${name}`,
          text: [
            `Name: ${name}`,
            `Email: ${email}`,
            phone ? `Phone: ${phone}` : null,
            `Subject: ${subject}`,
            "",
            message,
          ]
            .filter(Boolean)
            .join("\n"),
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (!upstream.ok) {
        return NextResponse.json(
          { ok: false, code: "DELIVERY_FAILED", error: "Email delivery service rejected the dispatch." },
          { status: 502 },
        );
      }

      return NextResponse.json({ ok: true, provider: "resend", submittedAt: new Date().toISOString() });
    } catch {
      return NextResponse.json(
        { ok: false, code: "DELIVERY_TIMEOUT", error: "Could not reach the email delivery relay. Please try again." },
        { status: 504 },
      );
    }
  }

  if (webhookUrl) {
    try {
      const upstream = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "techxcelerate-contact",
          name,
          email,
          phone: phone || undefined,
          subject,
          message,
          submittedAt: new Date().toISOString(),
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (!upstream.ok) {
        return NextResponse.json(
          { ok: false, code: "DELIVERY_FAILED", error: "The configured contact webhook returned an error." },
          { status: 502 },
        );
      }

      return NextResponse.json({ ok: true, provider: "webhook", submittedAt: new Date().toISOString() });
    } catch {
      return NextResponse.json(
        { ok: false, code: "DELIVERY_TIMEOUT", error: "The configured contact webhook did not respond in time." },
        { status: 504 },
      );
    }
  }

  return NextResponse.json(
    {
      ok: false,
      code: "SERVICE_UNCONFIGURED",
      error:
        "Message delivery is not yet configured on the server (set RESEND_API_KEY and CONTACT_TO_EMAIL, or CONTACT_WEBHOOK_URL). Please reach out directly to our student competition coordinators listed below.",
    },
    { status: 503 },
  );
}
