import { Suspense } from 'react';
import Link from 'next/link';
import { RegistrationForm } from '@/components/forms/RegistrationForm';
import { EVENTS_CONFIG } from '@/config/events';

type RegisterSearchParams = Promise<{ event?: string | string[] }>;

async function EventRegistration({ searchParams }: { searchParams: RegisterSearchParams }) {
  const { event } = await searchParams;
  const eventId = event === 'data-forge' ? 'dataforge'
    : event === 'genesischain-quest' ? 'genesis-chain-quest'
      : event;
  const defaultEventId = EVENTS_CONFIG.find(({ id }) => id === eventId)?.id;
  return <RegistrationForm defaultEventId={defaultEventId} />;
}

export default function RegisterPage({ searchParams }: { searchParams: RegisterSearchParams }) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 text-ivory">
      <h1 className="registration-title" aria-label="Event Registration">
        <span>Event</span>
        <span>Registration</span>
      </h1>
      <p className="mt-2 text-sm text-cream/80">
        TechXcelerate · Kristu Jayanti University · 4–5 February 2027
      </p>
      <div className="mt-8">
        <Suspense fallback={<div className="text-sm text-cream/70">Loading registration form...</div>}>
          <EventRegistration searchParams={searchParams} />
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
