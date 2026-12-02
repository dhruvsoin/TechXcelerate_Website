import { Suspense } from 'react';
import { RegistrationForm } from '@/components/forms/RegistrationForm';

export default function RegisterPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 text-ivory">
      <h1 className="font-display text-3xl text-gold-bright">Event Registration</h1>
      <p className="mt-2 text-sm text-cream/80">
        TechXcelerate · Kristu Jayanti University · 4–5 February 2027
      </p>
      <div className="mt-8">
        <Suspense fallback={<div className="text-sm text-cream/70">Loading registration form...</div>}>
          <RegistrationForm />
        </Suspense>
      </div>
    </main>
  );
}
