'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Turnstile } from '@marsidev/react-turnstile';
import { useEffect, useId, useState } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { v4 as uuidv4 } from 'uuid';
import { EVENTS_CONFIG, getEventById } from '@/config/events';
import { RegistrationSchema, type RegistrationInput } from '@/lib/validation/registration';

interface RegisterResponse {
  registrationId?: string;
  registrationCode?: string;
  alreadyRegistered?: boolean;
  message?: string;
  error?: string;
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? '';

export function RegistrationForm({ defaultEventId = 'hackathon' }: { defaultEventId?: string }) {
  const formId = useId();
  const [idempotencyKey, setIdempotencyKey] = useState<string>('');
  const [turnstileKey, setTurnstileKey] = useState(0);

  const [consentChecked, setConsentChecked] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    code: string;
    message: string;
  } | null>(null);

  const initialEvent = getEventById(defaultEventId) ?? EVENTS_CONFIG[0];
  const initialAdditionalCount = Math.max(0, initialEvent.minTeamSize - 1);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(RegistrationSchema) as any,
    defaultValues: {
      eventId: initialEvent.id,
      teamName: '',
      collegeName: '',
      leadName: '',
      leadEmail: '',
      leadPhone: '',
      members: Array.from({ length: initialAdditionalCount }, () => ({
        fullName: '',
        email: '',
        phone: '',
      })),
      turnstileToken: '',
      website: '',
    },
  });

  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: 'members',
  });

  const watchedEventId = useWatch({ control, name: 'eventId' });
  const selectedEvent = getEventById(watchedEventId) ?? EVENTS_CONFIG[0];
  const minAdditional = Math.max(0, selectedEvent.minTeamSize - 1);
  const maxAdditional = Math.max(0, selectedEvent.maxTeamSize - 1);

  useEffect(() => {
    const currentLen = fields.length;
    if (currentLen < minAdditional) {
      const next = [
        ...fields.map((f) => ({ fullName: f.fullName, email: f.email, phone: f.phone })),
        ...Array.from({ length: minAdditional - currentLen }, () => ({
          fullName: '',
          email: '',
          phone: '',
        })),
      ];
      replace(next);
    } else if (currentLen > maxAdditional) {
      replace(
        fields.slice(0, maxAdditional).map((f) => ({
          fullName: f.fullName,
          email: f.email,
          phone: f.phone,
        }))
      );
    }
    if (selectedEvent.teamMode === 'solo') {
      setValue('teamName', '');
    }
    // Only adjust member slots when the selected event changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchedEventId]);

  async function onSubmit(values: RegistrationInput) {
    setServerError(null);

    if (!consentChecked) {
      setServerError('Please confirm that your team details are accurate before submitting.');
      return;
    }

    try {
      const key = idempotencyKey || uuidv4();
      if (!idempotencyKey) {
        setIdempotencyKey(key);
      }

      const res = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Idempotency-Key': key,
        },
        body: JSON.stringify(values),
      });

      const payload = (await res.json()) as RegisterResponse;
      if (!res.ok) {
        setServerError(payload.error ?? 'Could not complete registration. Please check your details.');
        setTurnstileKey((k) => k + 1);
        setValue('turnstileToken', '');
        return;
      }

      setConfirmation({
        code: payload.registrationCode ?? '',
        message: payload.message ?? 'Registration confirmed.',
      });
    } catch {
      setServerError('Network error while submitting. Your progress is still here — try again.');
    }
  }

  function handleResetForNew() {
    setIdempotencyKey(uuidv4());
    setConfirmation(null);
    setServerError(null);
    setConsentChecked(false);
    setTurnstileKey((k) => k + 1);
    reset();
  }

  if (confirmation) {
    return (
      <section
        aria-live="polite"
        className="rounded-lg border border-gold/40 bg-navy-900 p-6 text-ivory"
      >
        <p className="text-xs uppercase tracking-widest text-gold">Registration Confirmed</p>
        <h2 className="mt-2 font-display text-2xl text-gold-bright">{confirmation.code}</h2>
        <p className="mt-2 text-sm text-cream/90">{confirmation.message}</p>
        <p className="mt-4 text-xs text-cream/70">
          Save your registration ID. You can use it if you apply for campus accommodation.
        </p>
        <button
          type="button"
          onClick={handleResetForNew}
          className="mt-6 rounded border border-gold/50 px-4 py-2 text-sm font-medium text-gold-bright hover:bg-gold/10"
        >
          Register another team
        </button>
      </section>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-6 rounded-lg border border-gold/25 bg-navy-900 p-6 text-ivory"
    >
      {/* Honeypot */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="sr-only"
        {...register('website')}
      />

      {/* Event selector */}
      <div>
        <label htmlFor={`${formId}-event`} className="block text-sm font-medium text-cream">
          Event
        </label>
        <select
          id={`${formId}-event`}
          aria-describedby={errors.eventId ? `${formId}-event-err` : undefined}
          className="mt-1.5 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
          {...register('eventId')}
        >
          {EVENTS_CONFIG.map((ev) => (
            <option key={ev.id} value={ev.id}>
              {ev.name} ({ev.mode === 'online' ? 'Online' : 'Offline'})
            </option>
          ))}
        </select>
        <p className="mt-1.5 text-xs text-cream/75">
          {selectedEvent.teamMode === 'solo'
            ? 'Solo entry (1 participant)'
            : selectedEvent.minTeamSize === selectedEvent.maxTeamSize
              ? `Team of ${selectedEvent.minTeamSize} participants`
              : `Team of ${selectedEvent.minTeamSize}–${selectedEvent.maxTeamSize} participants`}
          {selectedEvent.teamSizeNote ? ` (${selectedEvent.teamSizeNote})` : ''} ·{' '}
          {selectedEvent.perCollegeLimit === 'one'
            ? '1 team per college'
            : 'Multiple entries per college allowed'}{' '}
          · Fee: {selectedEvent.fees === 'TBA' ? 'TBA (Free for now)' : `₹${selectedEvent.fees}`}
        </p>
        {errors.eventId && (
          <p id={`${formId}-event-err`} className="mt-1 text-xs text-red-400">
            {errors.eventId.message}
          </p>
        )}
      </div>

      {/* Team Name (hidden for solo events) */}
      {selectedEvent.teamMode === 'team' && (
        <div>
          <label htmlFor={`${formId}-teamName`} className="block text-sm font-medium text-cream">
            Team name
          </label>
          <input
            id={`${formId}-teamName`}
            type="text"
            aria-describedby={errors.teamName ? `${formId}-teamName-err` : undefined}
            className="mt-1.5 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
            {...register('teamName')}
          />
          {errors.teamName && (
            <p id={`${formId}-teamName-err`} className="mt-1 text-xs text-red-400">
              {errors.teamName.message}
            </p>
          )}
        </div>
      )}

      {/* College */}
      <div>
        <label htmlFor={`${formId}-college`} className="block text-sm font-medium text-cream">
          College / Institution name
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

      {/* Team Lead */}
      <fieldset className="space-y-4 rounded border border-gold/20 p-4">
        <legend className="px-1 text-xs uppercase tracking-wider text-gold">
          {selectedEvent.teamMode === 'solo' ? 'Participant Details' : 'Team Lead Details'}
        </legend>

        <div>
          <label htmlFor={`${formId}-leadName`} className="block text-sm font-medium text-cream">
            Full name
          </label>
          <input
            id={`${formId}-leadName`}
            type="text"
            aria-describedby={errors.leadName ? `${formId}-leadName-err` : undefined}
            className="mt-1 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
            {...register('leadName')}
          />
          {errors.leadName && (
            <p id={`${formId}-leadName-err`} className="mt-1 text-xs text-red-400">
              {errors.leadName.message}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${formId}-leadEmail`} className="block text-sm font-medium text-cream">
              Email
            </label>
            <input
              id={`${formId}-leadEmail`}
              type="email"
              aria-describedby={errors.leadEmail ? `${formId}-leadEmail-err` : undefined}
              className="mt-1 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
              {...register('leadEmail')}
            />
            {errors.leadEmail && (
              <p id={`${formId}-leadEmail-err`} className="mt-1 text-xs text-red-400">
                {errors.leadEmail.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor={`${formId}-leadPhone`} className="block text-sm font-medium text-cream">
              Mobile number
            </label>
            <input
              id={`${formId}-leadPhone`}
              type="tel"
              placeholder="9876543210"
              aria-describedby={errors.leadPhone ? `${formId}-leadPhone-err` : undefined}
              className="mt-1 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
              {...register('leadPhone')}
            />
            {errors.leadPhone && (
              <p id={`${formId}-leadPhone-err`} className="mt-1 text-xs text-red-400">
                {errors.leadPhone.message}
              </p>
            )}
          </div>
        </div>
      </fieldset>

      {/* Additional Team Members */}
      {selectedEvent.teamMode === 'team' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-cream">
              Teammates ({fields.length} added · max {maxAdditional})
            </h3>
            {fields.length < maxAdditional && (
              <button
                type="button"
                onClick={() => append({ fullName: '', email: '', phone: '' })}
                className="rounded border border-gold/40 px-3 py-1 text-xs text-gold-bright hover:bg-gold/10"
              >
                + Add teammate
              </button>
            )}
          </div>

          {fields.map((field, index) => {
            const memberErr = errors.members?.[index];
            return (
              <fieldset key={field.id} className="space-y-3 rounded border border-gold/20 p-4">
                <div className="flex items-center justify-between">
                  <legend className="text-xs uppercase tracking-wider text-gold">
                    Teammate {index + 2}
                  </legend>
                  {fields.length > minAdditional && (
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="text-xs text-red-300 hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={`${formId}-m-${index}-name`}
                    className="block text-xs font-medium text-cream"
                  >
                    Full name
                  </label>
                  <input
                    id={`${formId}-m-${index}-name`}
                    type="text"
                    className="mt-1 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
                    {...register(`members.${index}.fullName`)}
                  />
                  {memberErr?.fullName && (
                    <p className="mt-1 text-xs text-red-400">{memberErr.fullName.message}</p>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor={`${formId}-m-${index}-email`}
                      className="block text-xs font-medium text-cream"
                    >
                      Email
                    </label>
                    <input
                      id={`${formId}-m-${index}-email`}
                      type="email"
                      className="mt-1 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
                      {...register(`members.${index}.email`)}
                    />
                    {memberErr?.email && (
                      <p className="mt-1 text-xs text-red-400">{memberErr.email.message}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor={`${formId}-m-${index}-phone`}
                      className="block text-xs font-medium text-cream"
                    >
                      Mobile number
                    </label>
                    <input
                      id={`${formId}-m-${index}-phone`}
                      type="tel"
                      placeholder="9876543210"
                      className="mt-1 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
                      {...register(`members.${index}.phone`)}
                    />
                    {memberErr?.phone && (
                      <p className="mt-1 text-xs text-red-400">{memberErr.phone.message}</p>
                    )}
                  </div>
                </div>
              </fieldset>
            );
          })}

          {errors.members?.message && (
            <p className="text-xs text-red-400">{errors.members.message}</p>
          )}
        </div>
      )}

      {/* Consent */}
      <label className="flex items-start gap-2.5 text-xs text-cream/90">
        <input
          type="checkbox"
          checked={consentChecked}
          onChange={(e) => setConsentChecked(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-gold"
        />
        <span>
          I confirm that all participant details are accurate and agree to the{' '}
          <a href="/privacy" className="underline text-gold-bright">
            privacy policy
          </a>
          .
        </span>
      </label>

      {/* Turnstile */}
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

      {/* Server error */}
      {serverError && (
        <div role="alert" aria-live="polite" className="rounded border border-red-400/50 bg-red-950/50 p-3 text-sm text-red-200">
          {serverError}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded bg-gold px-5 py-2.5 text-sm font-semibold text-navy-950 hover:bg-gold-bright disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting
          ? 'Submitting registration...'
          : selectedEvent.teamMode === 'solo'
            ? 'Register now'
            : 'Register your team'}
      </button>
    </form>
  );
}
