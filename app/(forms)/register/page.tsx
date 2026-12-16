import Link from 'next/link';
import { Suspense } from 'react';
import { RegistrationForm } from '@/components/forms/RegistrationForm';
import { eventIdFromWebsite } from '@/config/events';
import { publicMetadata } from '@/content/metadata';

export const metadata = publicMetadata('/register', {
  title: 'Event Registration | TechXcelerate 2027',
  description: 'Register for TechXcelerate 2027 competitions on 4–5 February 2027.',
});

type Search = Promise<{ [key: string]: string | string[] | undefined }>;

async function FormForEvent({ searchParams }: { searchParams: Search }) {
  const { event } = await searchParams;
  const id = typeof event === 'string' ? eventIdFromWebsite(event) : undefined;
  return <RegistrationForm key={id} defaultEventId={id} />;
}

export default function RegisterPage({ searchParams }: { searchParams: Search }) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 text-ivory">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 rounded border border-gold/40 px-3 py-1.5 text-sm text-gold-bright hover:bg-gold/10"
      >
        <span aria-hidden="true">←</span> Home
      </Link>
      <h1 className="registration-title" aria-label="Event Registration">
        <span>Event</span>
        <span>Registration</span>
      </h1>
      <p className="mt-2 text-center text-sm text-cream/80">
        TechXcelerate · Kristu Jayanti University · 4–5 February 2027
      </p>
      <div className="mt-8">
        <Suspense fallback={<div className="text-sm text-cream/70">Loading registration form...</div>}>
          <FormForEvent searchParams={searchParams} />
        </Suspense>
      </div>
      <footer className="mt-12 border-t border-gold/30 pt-6 text-center">
        <p className="font-serif text-base text-cream/80">Travelling from out of town?</p>
        <Link
          href="/accommodation"
          className="mt-2 inline-flex min-h-11 items-center justify-center border border-gold/70 px-6 py-2 font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.18em] text-gold-bright transition-colors hover:bg-gold/10"
        >
          Request Accommodation
        </Link>
      </footer>
    </main>
  );
}
