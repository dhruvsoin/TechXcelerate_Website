'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Turnstile } from '@marsidev/react-turnstile';
import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { QUERY_CATEGORIES, QuerySchema, type QueryInput } from '@/lib/validation/query';

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? '';

const CATEGORY_LABELS: Record<(typeof QUERY_CATEGORIES)[number], string> = {
  general: 'General',
  registration: 'Registration',
  events: 'Events & Rules',
  accommodation: 'Accommodation',
  sponsorship: 'Sponsorship',
  other: 'Other',
};

export function QueryForm() {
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
  } = useForm<QueryInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(QuerySchema) as any,
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      category: 'general',
      subject: '',
      message: '',
      turnstileToken: '',
      website: '',
    },
  });

  async function onSubmit(values: QueryInput) {
    setServerError(null);
    setServerMessage(null);

    try {
      const res = await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const payload = (await res.json()) as { message?: string; error?: string };

      if (!res.ok) {
        setServerError(payload.error ?? 'Could not send your question. Please check the form.');
        setTurnstileKey((k) => k + 1);
        setValue('turnstileToken', '');
        return;
      }

      setServerMessage(payload.message ?? "Got it! We'll reply soon.");
      reset();
      setTurnstileKey((k) => k + 1);
    } catch {
      setServerError('Network error while sending your question. Please try again.');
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

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${formId}-name`} className="block text-sm font-medium text-cream">
            Your name
          </label>
          <input
            id={`${formId}-name`}
            type="text"
            aria-describedby={errors.name ? `${formId}-name-err` : undefined}
            className="mt-1.5 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
            {...register('name')}
          />
          {errors.name && (
            <p id={`${formId}-name-err`} className="mt-1 text-xs text-red-400">
              {errors.name.message}
            </p>
          )}
        </div>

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
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${formId}-phone`} className="block text-sm font-medium text-cream">
            Mobile number (optional)
          </label>
          <input
            id={`${formId}-phone`}
            type="tel"
            placeholder="9876543210"
            className="mt-1.5 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
            {...register('phone')}
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-red-400">{errors.phone.message}</p>
          )}
        </div>

        <div>
          <label htmlFor={`${formId}-category`} className="block text-sm font-medium text-cream">
            Category
          </label>
          <select
            id={`${formId}-category`}
            className="mt-1.5 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
            {...register('category')}
          >
            {QUERY_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor={`${formId}-subject`} className="block text-sm font-medium text-cream">
          Subject
        </label>
        <input
          id={`${formId}-subject`}
          type="text"
          aria-describedby={errors.subject ? `${formId}-subject-err` : undefined}
          className="mt-1.5 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
          {...register('subject')}
        />
        {errors.subject && (
          <p id={`${formId}-subject-err`} className="mt-1 text-xs text-red-400">
            {errors.subject.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={`${formId}-message`} className="block text-sm font-medium text-cream">
          Message
        </label>
        <textarea
          id={`${formId}-message`}
          rows={4}
          aria-describedby={errors.message ? `${formId}-message-err` : undefined}
          className="mt-1.5 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
          {...register('message')}
        />
        {errors.message && (
          <p id={`${formId}-message-err`} className="mt-1 text-xs text-red-400">
            {errors.message.message}
          </p>
        )}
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
        {isSubmitting ? 'Sending...' : 'Ask a question'}
      </button>
    </form>
  );
}
