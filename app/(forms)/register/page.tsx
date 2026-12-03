import Link from 'next/link';
import { Suspense } from 'react';
import { RegistrationForm } from '@/components/forms/RegistrationForm';
import { eventIdFromWebsite } from '@/config/events';

type Search = Promise<{ [key: string]: string | string[] | undefined }>;

/** Chooses the event named in the address, for example /register?event=ctf */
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
      <h1 className="font-display text-3xl text-gold-bright">Event Registration</h1>
      <p className="mt-2 text-sm text-cream/80">
        TechXcelerate · Kristu Jayanti University · 4–5 February 2027
      </p>
      <div className="mt-8">
        <Suspense fallback={<div className="text-sm text-cream/70">Loading registration form...</div>}>
          <FormForEvent searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
