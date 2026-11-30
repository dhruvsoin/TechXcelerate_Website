'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Turnstile } from '@marsidev/react-turnstile';
import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { AccommodationSchema, type AccommodationInput } from '@/lib/validation/accommodation';

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? '';

export function AccommodationForm({
  defaultRegistrationCode = '',
}: {
  defaultRegistrationCode?: string;
}) {
  const formId = useId();
  const [turnstileKey, setTurnstileKey] = useState(0);
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AccommodationInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(AccommodationSchema) as any,
    defaultValues: {
      registrationCode: defaultRegistrationCode,
      fullName: '',
      email: '',
      phone: '',
      collegeName: '',
      gender: 'male',
      checkInDate: '2027-02-03',
      checkOutDate: '2027-02-06',
      peopleCount: 1,
      notes: '',
      turnstileToken: '',
      website: '',
    },
  });

  async function onSubmit(values: AccommodationInput) {
    setServerError(null);
    setServerMessage(null);

    try {
      const res = await fetch('/api/accommodation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const payload = (await res.json()) as { message?: string; error?: string };

      if (!res.ok) {
        setServerError(payload.error ?? 'Could not submit request. Please check the form.');
        setTurnstileKey((k) => k + 1);
        setValue('turnstileToken', '');
        return;
      }

      setServerMessage(payload.message ?? "Request received — we'll be in touch.");
      reset();
      setTurnstileKey((k) => k + 1);
    } catch {
      setServerError('Network error while sending request. Please try again.');
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-5 rounded-lg border border-gold/25 bg-navy-900 p-6 text-ivory"
    >
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="sr-only"
        {...register('website')}
      />

      <div>
        <label htmlFor={`${formId}-regCode`} className="block text-sm font-medium text-cream">
          Registration ID (optional)
        </label>
        <input
          id={`${formId}-regCode`}
          type="text"
          placeholder="TXC-HACK-001"
          aria-describedby={errors.registrationCode ? `${formId}-regCode-err` : undefined}
          className="mt-1.5 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory uppercase"
          {...register('registrationCode')}
        />
        {errors.registrationCode && (
          <p id={`${formId}-regCode-err`} className="mt-1 text-xs text-red-400">
            {errors.registrationCode.message}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${formId}-name`} className="block text-sm font-medium text-cream">
            Full name
          </label>
          <input
            id={`${formId}-name`}
            type="text"
            aria-describedby={errors.fullName ? `${formId}-name-err` : undefined}
            className="mt-1.5 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
            {...register('fullName')}
          />
          {errors.fullName && (
            <p id={`${formId}-name-err`} className="mt-1 text-xs text-red-400">
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`${formId}-college`} className="block text-sm font-medium text-cream">
            College / Institution
          </label>
          <input
            id={`${formId}-college`}
            type="text"
            aria-describedby={errors.collegeName ? `${formId}-college-err` : undefined}
            className="mt-1.5 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
            {...register('collegeName')}
          />
          {errors.collegeName && (
            <p id={`${formId}-college-err`} className="mt-1 text-xs text-red-400">
              {errors.collegeName.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${formId}-email`} className="block text-sm font-medium text-cream">
            Email
          </label>
          <input
            id={`${formId}-email`}
            type="email"
            aria-describedby={errors.email ? `${formId}-email-err` : undefined}
            className="mt-1.5 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
            {...register('email')}
          />
          {errors.email && (
            <p id={`${formId}-email-err`} className="mt-1 text-xs text-red-400">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`${formId}-phone`} className="block text-sm font-medium text-cream">
            Mobile number
          </label>
          <input
            id={`${formId}-phone`}
            type="tel"
            placeholder="9876543210"
            aria-describedby={errors.phone ? `${formId}-phone-err` : undefined}
            className="mt-1.5 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
            {...register('phone')}
          />
          {errors.phone && (
            <p id={`${formId}-phone-err`} className="mt-1 text-xs text-red-400">
              {errors.phone.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <div>
          <label htmlFor={`${formId}-gender`} className="block text-sm font-medium text-cream">
            Gender
          </label>
          <select
            id={`${formId}-gender`}
            className="mt-1.5 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
            {...register('gender')}
          >
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label htmlFor={`${formId}-people`} className="block text-sm font-medium text-cream">
            People
          </label>
          <input
            id={`${formId}-people`}
            type="number"
            min={1}
            max={10}
            className="mt-1.5 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
            {...register('peopleCount')}
          />
          {errors.peopleCount && (
            <p className="mt-1 text-xs text-red-400">{errors.peopleCount.message}</p>
          )}
        </div>

        <div>
          <label htmlFor={`${formId}-checkIn`} className="block text-sm font-medium text-cream">
            Check-in
          </label>
          <input
            id={`${formId}-checkIn`}
            type="date"
            className="mt-1.5 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
            {...register('checkInDate')}
          />
          {errors.checkInDate && (
            <p className="mt-1 text-xs text-red-400">{errors.checkInDate.message}</p>
          )}
        </div>

        <div>
          <label htmlFor={`${formId}-checkOut`} className="block text-sm font-medium text-cream">
            Check-out
          </label>
          <input
            id={`${formId}-checkOut`}
            type="date"
            className="mt-1.5 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
            {...register('checkOutDate')}
          />
          {errors.checkOutDate && (
            <p className="mt-1 text-xs text-red-400">{errors.checkOutDate.message}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor={`${formId}-notes`} className="block text-sm font-medium text-cream">
          Additional notes (optional)
        </label>
        <textarea
          id={`${formId}-notes`}
          rows={3}
          className="mt-1.5 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
          {...register('notes')}
        />
      </div>

      <div>
        {SITE_KEY ? (
          <Turnstile
            key={turnstileKey}
            siteKey={SITE_KEY}
            onSuccess={(token) => setValue('turnstileToken', token, { shouldValidate: true })}
            onExpire={() => setValue('turnstileToken', '')}
            onError={() => setValue('turnstileToken', '')}
          />
        ) : (
          <p className="text-xs text-amber-300">
            Turnstile site key (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`) is not configured.
          </p>
        )}
        {errors.turnstileToken && (
          <p className="mt-1 text-xs text-red-400">{errors.turnstileToken.message}</p>
        )}
      </div>

      {serverError && (
        <div role="alert" aria-live="polite" className="rounded border border-red-400/50 bg-red-950/50 p-3 text-sm text-red-200">
          {serverError}
        </div>
      )}

      {serverMessage && (
        <div role="status" aria-live="polite" className="rounded border border-emerald-400/50 bg-emerald-950/40 p-3 text-sm text-emerald-200">
          {serverMessage}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded bg-gold px-5 py-2.5 text-sm font-semibold text-navy-950 hover:bg-gold-bright disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? 'Sending request...' : 'Send request'}
      </button>
    </form>
  );
}
