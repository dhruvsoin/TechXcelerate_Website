'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Turnstile } from '@marsidev/react-turnstile';
import { MAX_UPLOAD_BYTES, shrinkImage } from '@/lib/uploads/shrink-image';
import { COUNTRIES } from '@/config/countries';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { v4 as uuidv4 } from 'uuid';
import {
  EVENTS_CONFIG,
  calculateRegistrationFeeInr,
  getEventById,
  isEventEligible,
  isIndiaCountry,
  type EventConfig,
  type EventMode,
  type ParticipantCategory,
} from '@/config/events';
import {
  clearRegistrationDraft,
  loadRegistrationDraft,
  saveRegistrationDraft,
} from '@/lib/forms/registration-draft';
import {
  RegistrationEntrySchema,
  type RegistrationEntryInput,
} from '@/lib/validation/registration';

type WizardStep = 'details' | 'category' | 'event' | 'review';
const WIZARD_STEPS: WizardStep[] = ['details', 'category', 'event', 'review'];

interface QueuedEventEntry extends RegistrationEntryInput {
  idempotencyKey: string;
  eventName: string;
  feeAmountInr: number;
}

interface BatchResultItem {
  ok: boolean;
  eventId: string;
  eventName: string;
  registrationCode?: string;
  feeAmountInr?: number;
  pendingVerification?: boolean;
  emailOn?: boolean;
  message?: string;
  error?: string;
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? '';

const UPLOAD_KINDS = {
  payment: { accept: 'image/png,image/jpeg,image/webp', formats: 'PNG / JPG / WebP' },
  'student-id': {
    accept: 'image/png,image/jpeg,image/webp,application/pdf',
    formats: 'PNG / JPG / WebP / PDF',
  },
} as const;

function ScreenshotUploadField({
  id,
  label,
  eventId = '',
  kind = 'payment',
  value,
  error,
  onUploaded,
}: {
  id: string;
  label: string;
  eventId?: string;
  kind?: keyof typeof UPLOAD_KINDS;
  value: string;
  error?: string;
  onUploaded: (path: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setUploading(true);

    try {
      const upload = await shrinkImage(file);
      if (upload.size > MAX_UPLOAD_BYTES) {
        setUploadError(
          upload.type === 'application/pdf'
            ? 'This PDF is larger than 2 MB. Upload a photo of your ID card instead.'
            : 'This file is larger than 2 MB. Try a screenshot or a smaller photo.'
        );
        onUploaded('');
        return;
      }

      const formData = new FormData();
      formData.append('kind', kind);
      if (eventId) formData.append('eventId', eventId);
      formData.append('file', upload);

      const res = await fetch('/api/upload-payment-screenshot', {
        method: 'POST',
        body: formData,
      });
      const payload = (await res.json()) as { path?: string; error?: string };

      if (!res.ok || !payload.path) {
        setUploadError(payload.error ?? 'Upload failed. Please try another file.');
        onUploaded('');
        return;
      }

      setFileName(file.name);
      onUploaded(payload.path);
    } catch {
      setUploadError('Network error while uploading. Try again.');
      onUploaded('');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-cream">
        {label} ({UPLOAD_KINDS[kind].formats}, max 2 MB)
      </label>
      <p className="mt-0.5 text-[11px] text-cream/60">
        Phone photos are made smaller automatically before upload.
      </p>
      <input
        id={id}
        type="file"
        accept={UPLOAD_KINDS[kind].accept}
        onChange={handleFileChange}
        disabled={uploading}
        className="mt-1 block w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-xs text-ivory file:mr-3 file:rounded file:border-0 file:bg-gold/20 file:px-3 file:py-1 file:text-xs file:font-medium file:text-gold-bright hover:file:bg-gold/30"
      />
      {uploading && <p className="mt-1 text-xs text-gold">Uploading...</p>}
      {!uploading && value && (
        <p className="mt-1 text-xs text-emerald-300">
          Uploaded{fileName ? `: ${fileName}` : ''}
        </p>
      )}
      {(uploadError || error) && (
        <p className="mt-1 text-xs text-red-400">{uploadError ?? error}</p>
      )}
    </div>
  );
}

function emptyMember() {
  return {
    fullName: '',
    registerNumber: '',
    course: '',
    email: '',
    phone: '',
    riotId: '',
    transactionId: '',
    paymentScreenshotPath: '',
  };
}

function resizeMembersForEvent(
  event: EventConfig,
  current: RegistrationEntryInput['members']
): RegistrationEntryInput['members'] {
  const minAdditional = Math.max(0, event.minTeamSize - 1);
  const maxAdditional = Math.max(0, event.maxTeamSize - 1);
  if (current.length < minAdditional) {
    return [
      ...current,
      ...Array.from({ length: minAdditional - current.length }, () => emptyMember()),
    ];
  }
  if (current.length > maxAdditional) {
    return current.slice(0, maxAdditional);
  }
  return current;
}

export function RegistrationForm({ defaultEventId }: { defaultEventId?: string }) {
  const formId = useId();
  // Set only when the student arrived from an event's Register button (/register?event=ctf).
  const requestedEvent = defaultEventId ? getEventById(defaultEventId) : undefined;
  const initialEvent = requestedEvent ?? getEventById('hackathon') ?? EVENTS_CONFIG[0];

  // False until a saved draft (if any) has been loaded from this browser.
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState<WizardStep>('details');
  const [selectedMode, setSelectedMode] = useState<EventMode>(initialEvent.mode);
  const [queuedEvents, setQueuedEvents] = useState<QueuedEventEntry[]>([]);
  const [honeypot, setHoneypot] = useState('');
  const [generalDeclared, setGeneralDeclared] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileKey, setTurnstileKey] = useState(0);
  const [submittingBatch, setSubmittingBatch] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [results, setResults] = useState<BatchResultItem[] | null>(null);

  const {
    register,
    control,
    trigger,
    getValues,
    setValue,
    reset,
    clearErrors,
    formState: { errors },
  } = useForm<RegistrationEntryInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(RegistrationEntrySchema) as any,
    defaultValues: {
      participantCategory: 'national',
      eventId: initialEvent.id,
      teamName: '',
      collegeName: '',
      country: '', // the student must choose it
      leadName: '',
      leadRegisterNumber: '',
      leadCourse: '',
      leadSemesterSection: '',
      leadEmail: '',
      leadPhone: '',
      leadRiotId: '',
      members: resizeMembersForEvent(initialEvent, []),
      paymentSplit: 'combined',
      transactionId: '',
      paymentScreenshotPath: '',
      studentIdProofPath: '',
      ruleAcknowledged: false,
    },
  });

  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: 'members',
  });

  const category = useWatch({ control, name: 'participantCategory' }) ?? 'national';
  const eventId = useWatch({ control, name: 'eventId' }) ?? initialEvent.id;
  const paymentSplit = useWatch({ control, name: 'paymentSplit' }) ?? 'combined';
  const leadScreenshotPath = useWatch({ control, name: 'paymentScreenshotPath' }) ?? '';
  const studentIdProofPath = useWatch({ control, name: 'studentIdProofPath' }) ?? '';
  const watchedMembers = useWatch({ control, name: 'members' }) ?? [];
  const countryValue = useWatch({ control, name: 'country' }) ?? '';
  const studiesInIndia = isIndiaCountry(countryValue);

  const selectedEvent = getEventById(eventId) ?? EVENTS_CONFIG[0];
  const minAdditional = Math.max(0, selectedEvent.minTeamSize - 1);
  const maxAdditional = Math.max(0, selectedEvent.maxTeamSize - 1);
  const teamSize = 1 + fields.length;
  const currentFeeInr = calculateRegistrationFeeInr(selectedEvent, category, teamSize);
  // No combined payments: every member of a per-member-fee team pays individually.
  const mustPayIndividually =
    category === 'national' &&
    selectedEvent.teamMode === 'team' &&
    selectedEvent.feeBasis === 'per_member' &&
    fields.length > 0;
  useEffect(() => {
    if (category !== 'national') return;
    const wanted = mustPayIndividually ? 'per_member' : 'combined';
    if (paymentSplit !== wanted) setValue('paymentSplit', wanted);
  }, [category, mustPayIndividually, paymentSplit, setValue]);

  const eligibleEvents = EVENTS_CONFIG.filter(
    (ev) => isEventEligible(ev, category) && ev.mode === selectedMode
  );
  const queuedEventIds = new Set(queuedEvents.map((q) => q.eventId));
  const leadNameValue = useWatch({ control, name: 'leadName' }) ?? '';
  const allValues = useWatch({ control });

  // ---- Saved progress (this browser only) ---------------------------------------------------
  // Restored once, after the page has loaded, so a refresh returns to the same step.
  // localStorage does not exist while the server renders the page, so this cannot happen earlier.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const draft = loadRegistrationDraft<RegistrationEntryInput, QueuedEventEntry>();
    const savedStep = draft ? WIZARD_STEPS.find((s) => s === draft.step) : undefined;
    const savedEvent = draft ? getEventById(String(draft.values.eventId)) : undefined;

    if (draft && savedStep && savedEvent) {
      const values: RegistrationEntryInput = { ...getValues(), ...draft.values };
      const queued = draft.queuedEvents.filter(
        (q) => typeof q?.idempotencyKey === 'string' && getEventById(String(q.eventId))
      );
      let mode: EventMode = draft.selectedMode === 'offline' ? 'offline' : 'online';
      const nextStep: WizardStep = savedStep === 'review' && queued.length === 0 ? 'event' : savedStep;

      // They came from a different event's Register button: open that event, keep everything else.
      if (
        requestedEvent &&
        requestedEvent.id !== values.eventId &&
        nextStep === 'event' &&
        isEventEligible(requestedEvent, values.participantCategory) &&
        !queued.some((q) => q.eventId === requestedEvent.id)
      ) {
        values.eventId = requestedEvent.id;
        values.teamName = '';
        values.leadRiotId = '';
        values.transactionId = '';
        values.paymentScreenshotPath = '';
        values.ruleAcknowledged = false;
        values.paymentSplit = values.participantCategory === 'international' ? 'free' : 'combined';
        values.members = resizeMembersForEvent(requestedEvent, []);
        mode = requestedEvent.mode;
      }

      // keepDefaultValues: "Clear saved details" must go back to a blank form, not to this draft.
      reset(values, { keepDefaultValues: true });
      setQueuedEvents(queued);
      setSelectedMode(mode);
      setStep(nextStep);
    }
    // Loading from localStorage is only possible in the browser, after hydration.
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // The latest state, for the save below (which also runs when the page is being closed).
  const latestRef = useRef({ ready, step, selectedMode, queuedEvents, results });
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const persistDraftNow = useCallback(() => {
    const s = latestRef.current;
    if (!s.ready) return;
    if (s.results) {
      clearRegistrationDraft(); // submitted: nothing left to resume
      return;
    }
    const values = getValues();
    const isBlank =
      s.step === 'details' &&
      s.queuedEvents.length === 0 &&
      !values.leadName.trim() &&
      !values.leadEmail.trim() &&
      !values.collegeName.trim() &&
      !values.leadRegisterNumber.trim();
    if (isBlank) {
      clearRegistrationDraft();
      return;
    }
    saveRegistrationDraft({
      step: s.step,
      selectedMode: s.selectedMode,
      queuedEvents: s.queuedEvents,
      values,
    });
  }, [getValues]);

  const schedulePersist = useCallback(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(persistDraftNow, 400);
  }, [persistDraftNow]);

  // Step, mode, queued events and the submitted state change: save soon after.
  useEffect(() => {
    latestRef.current = { ready, step, selectedMode, queuedEvents, results };
    schedulePersist();
  }, [ready, step, selectedMode, queuedEvents, results, schedulePersist]);

  // Typing in any field: save soon after.
  useEffect(() => {
    if (ready) schedulePersist();
  }, [ready, allValues, schedulePersist]);

  // Closing or refreshing the page: save right away.
  useEffect(() => {
    if (!ready) return;
    const saveNow = () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      persistDraftNow();
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') saveNow();
    };
    window.addEventListener('pagehide', saveNow);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', saveNow);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [ready, persistDraftNow]);

  function handleSelectEvent(nextEventId: string) {
    const nextEvent = getEventById(nextEventId);
    if (!nextEvent) return;
    setValue('eventId', nextEvent.id, { shouldValidate: false });
    setSelectedMode(nextEvent.mode);

    const resized = resizeMembersForEvent(nextEvent, getValues('members'));
    replace(resized);

    if (nextEvent.teamMode === 'solo') {
      setValue('teamName', '');
    }
    // Read the form, not `category`: this also runs inside handleCategoryChange, before re-render.
    if (getValues('participantCategory') === 'international') {
      setValue('paymentSplit', 'free');
    } else if (nextEvent.teamMode === 'solo' || nextEvent.feeBasis === 'per_team') {
      setValue('paymentSplit', 'combined');
    }
    setValue('leadRiotId', '');
    setValue('transactionId', '');
    setValue('paymentScreenshotPath', '');
    setValue('ruleAcknowledged', false);
    setServerError(null);
  }

  function handleCategoryChange(nextCategory: ParticipantCategory) {
    setCategoryError(null);
    if (nextCategory === 'international' && isIndiaCountry(getValues('country'))) {
      setCategoryError(
        'Your country of study is India, so register as an Indian – National student. International registration is for students studying outside India; to change your country, go back to Participant Details.'
      );
      return;
    }
    if (nextCategory === 'national' && !isIndiaCountry(getValues('country'))) {
      setCategoryError(
        'Indian – National registration is for students studying in India. Your country of study is outside India, so register as an International student; to change your country, go back to Participant Details.'
      );
      return;
    }
    setValue('participantCategory', nextCategory);
    setQueuedEvents([]); // Category determines fee & eligibility across all events
    setServerError(null);

    if (nextCategory === 'international') {
      setSelectedMode('online');
      setValue('paymentSplit', 'free');
      setValue('transactionId', '');
      setValue('paymentScreenshotPath', '');
      const curr = getEventById(getValues('eventId'));
      if (!curr || curr.mode !== 'online') {
        const firstOnline = EVENTS_CONFIG.find((ev) => ev.mode === 'online')!;
        handleSelectEvent(firstOnline.id);
      }
    } else {
      setValue('paymentSplit', 'combined');
      setValue('studentIdProofPath', '');
    }
  }

  /** Checks the category step; returns false (and shows why) if the student cannot go on yet. */
  function categoryStepIsComplete(): boolean {
    setCategoryError(null);
    // Read the form, not `category`: this can run straight after the category was changed.
    if (getValues('participantCategory') === 'international') {
      if (isIndiaCountry(getValues('country'))) {
        setCategoryError(
          'Your country of study is India, so register as an Indian – National student. To change your country, go back to Participant Details.'
        );
        return false;
      }
      if (!getValues('studentIdProofPath')) {
        setCategoryError('Upload your student ID card to continue as an International student.');
        return false;
      }
    } else if (!isIndiaCountry(getValues('country'))) {
      setCategoryError(
        'Indian – National registration is for students studying in India. Register as an International student, or go back to Participant Details to change your country.'
      );
      return false;
    }
    return true;
  }

  function handleContinueFromCategory() {
    if (categoryStepIsComplete()) setStep('event');
  }

  function handleModeSwitch(mode: EventMode) {
    if (category === 'international' && mode === 'offline') return;
    setSelectedMode(mode);
    const firstAvailable =
      EVENTS_CONFIG.find((ev) => ev.mode === mode && !queuedEventIds.has(ev.id)) ??
      EVENTS_CONFIG.find((ev) => ev.mode === mode);
    if (firstAvailable) {
      handleSelectEvent(firstAvailable.id);
    }
  }

  /** Checks the details step; returns false (and shows the errors) if something is missing. */
  async function detailsStepIsComplete(): Promise<boolean> {
    setServerError(null);
    // The country of study decides the category (India = Indian – National, anywhere else =
    // International). Match it before validating, so a student who changes their country after
    // choosing a category is not left with a combination the form rejects. A changed category
    // clears events already added, because fees and eligible events differ.
    const country = getValues('country');
    if (country) {
      const wanted: ParticipantCategory = isIndiaCountry(country) ? 'national' : 'international';
      if (getValues('participantCategory') !== wanted) handleCategoryChange(wanted);
    }

    return trigger([
      'leadName',
      'leadRegisterNumber',
      'leadCourse',
      'leadSemesterSection',
      'collegeName',
      'country',
      'leadEmail',
      'leadPhone',
    ]);
  }

  async function handleNextFromDetails() {
    if (await detailsStepIsComplete()) setStep('category');
  }

  /**
   * Step tabs: going back is always allowed; going forward checks each step on the way,
   * stopping at the first one that is not complete.
   */
  async function goToStep(target: WizardStep) {
    const from = WIZARD_STEPS.indexOf(step);
    const to = WIZARD_STEPS.indexOf(target);
    if (to === from) return;

    if (to < from) {
      // The review step leaves the last queued event in the fields; clear them so the
      // events step starts on a fresh event.
      if (step === 'review') resetPerEventFields(selectedMode);
      // Old error messages would greet the student when they come forward again.
      clearErrors();
      setServerError(null);
      setCategoryError(null);
      setStep(target);
      return;
    }

    if (from < 1) {
      if (!(await detailsStepIsComplete())) return;
      if (target === 'category') return setStep('category');
    }
    if (from < 2) {
      if (!categoryStepIsComplete()) return setStep('category');
      if (target === 'event') return setStep('event');
    }
    // target is 'review'
    if (queuedEvents.length > 0) return setStep('review');
    if (step === 'event') return handleGoToReview();
    setServerError('Add at least one event before going to Review.');
    setStep('event');
  }

  function resetPerEventFields(nextMode: EventMode) {
    const remaining = EVENTS_CONFIG.filter(
      (ev) => isEventEligible(ev, category) && !queuedEventIds.has(ev.id)
    );
    const nextCandidate =
      remaining.find((ev) => ev.mode === nextMode) ?? remaining[0] ?? EVENTS_CONFIG[0];
    setSelectedMode(nextCandidate.mode);
    setValue('eventId', nextCandidate.id);
    setValue('teamName', '');
    setValue('leadRiotId', '');
    setValue('transactionId', '');
    setValue('paymentScreenshotPath', '');
    setValue('paymentSplit', category === 'international' ? 'free' : 'combined');
    setValue('ruleAcknowledged', false);
    replace(resizeMembersForEvent(nextCandidate, []));
  }

  async function validateAndQueueCurrentEvent(): Promise<QueuedEventEntry | null> {
    setServerError(null);
    const ok = await trigger();
    if (!ok) {
      return null;
    }

    const values = getValues();
    if (queuedEventIds.has(values.eventId)) {
      setServerError(`You already added ${selectedEvent.name} to your registration list.`);
      return null;
    }

    const computedFee = calculateRegistrationFeeInr(
      selectedEvent,
      values.participantCategory,
      1 + values.members.length
    );

    const entry: QueuedEventEntry = {
      ...values,
      paymentSplit: values.participantCategory === 'international' ? 'free' : values.paymentSplit,
      idempotencyKey: uuidv4(),
      eventName: selectedEvent.name,
      feeAmountInr: computedFee,
    };
    return entry;
  }

  async function handleAddAnotherEvent() {
    const entry = await validateAndQueueCurrentEvent();
    if (!entry) return;

    const updatedQueue = [...queuedEvents, entry];
    setQueuedEvents(updatedQueue);

    const nextIds = new Set(updatedQueue.map((q) => q.eventId));
    const remaining = EVENTS_CONFIG.filter(
      (ev) => isEventEligible(ev, category) && !nextIds.has(ev.id)
    );
    if (remaining.length === 0) {
      setStep('review');
      return;
    }
    const nextEvent = remaining.find((ev) => ev.mode === selectedMode) ?? remaining[0];
    setSelectedMode(nextEvent.mode);
    setValue('eventId', nextEvent.id);
    setValue('teamName', '');
    setValue('leadRiotId', '');
    setValue('transactionId', '');
    setValue('paymentScreenshotPath', '');
    setValue('paymentSplit', category === 'international' ? 'free' : 'combined');
    setValue('ruleAcknowledged', false);
    replace(resizeMembersForEvent(nextEvent, []));
  }

  async function handleGoToReview() {
    const entry = await validateAndQueueCurrentEvent();
    if (!entry) return;
    setQueuedEvents((prev) => [...prev, entry]);
    setStep('review');
  }

  function handleRemoveQueued(removeEventId: string) {
    setQueuedEvents((prev) => prev.filter((item) => item.eventId !== removeEventId));
  }

  async function handleFinalSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);

    if (queuedEvents.length === 0) {
      setServerError('Add at least one event before submitting.');
      return;
    }
    if (!generalDeclared) {
      setServerError('Please accept the General Declaration before submitting.');
      return;
    }
    if (!turnstileToken) {
      setServerError('Please complete the human verification check.');
      return;
    }

    // The lead's details and student ID come from steps 1–2 as they are now, not as they were
    // when each event was queued, so corrections made by going back are not lost.
    const lead = getValues();

    setSubmittingBatch(true);
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entries: queuedEvents.map((item) => ({
            participantCategory: item.participantCategory,
            eventId: item.eventId,
            teamName: item.teamName,
            collegeName: lead.collegeName,
            country: lead.country,
            leadName: lead.leadName,
            leadRegisterNumber: lead.leadRegisterNumber,
            leadCourse: lead.leadCourse,
            leadSemesterSection: lead.leadSemesterSection,
            leadEmail: lead.leadEmail,
            leadPhone: lead.leadPhone,
            leadRiotId: item.leadRiotId,
            members: item.members,
            paymentSplit: item.paymentSplit,
            transactionId: item.transactionId,
            paymentScreenshotPath: item.paymentScreenshotPath,
            studentIdProofPath: item.participantCategory === 'international' ? lead.studentIdProofPath : '',
            ruleAcknowledged: item.ruleAcknowledged,
            idempotencyKey: item.idempotencyKey,
          })),
          turnstileToken,
          website: honeypot,
        }),
      });

      const payload = (await res.json()) as {
        error?: string;
        results?: BatchResultItem[];
      };

      if (!res.ok && res.status !== 207) {
        setServerError(payload.error ?? 'Registration failed. Please check your details.');
        setTurnstileKey((k) => k + 1);
        setTurnstileToken('');
        return;
      }

      if (payload.results) {
        setResults(payload.results);
      }
      if (payload.error) {
        setServerError(payload.error);
      }
    } catch {
      setServerError('Network error while submitting. Your progress is still saved — try again.');
    } finally {
      setSubmittingBatch(false);
    }
  }

  function handleClearSaved() {
    if (window.confirm('Clear everything you have entered so far and start again?')) {
      handleStartOver();
    }
  }

  function handleStartOver() {
    setCategoryError(null);
    setQueuedEvents([]);
    setResults(null);
    setServerError(null);
    setGeneralDeclared(false);
    setTurnstileToken('');
    setTurnstileKey((k) => k + 1);
    setStep('details');
    reset();
  }

  if (!ready) {
    return <div className="text-sm text-cream/70">Loading registration form...</div>;
  }

  if (results) {
    return (
      <section
        aria-live="polite"
        className="space-y-4 rounded-lg border border-gold/40 bg-navy-900 p-6 text-ivory"
      >
        <p className="text-xs uppercase tracking-widest text-gold">Registration Summary</p>
        <h2 className="font-display text-2xl text-gold-bright">
          {results.some((r) => !r.ok)
            ? 'Partial Registration'
            : results.some((r) => r.pendingVerification || (r.feeAmountInr ?? 0) > 0)
              ? 'Registration Received'
              : 'Registration Confirmed'}
        </h2>

        <div className="space-y-3">
          {results.map((item) => (
            <div
              key={item.eventId}
              className={`rounded border p-4 ${
                item.ok
                  ? 'border-emerald-400/40 bg-emerald-950/30'
                  : 'border-red-400/40 bg-red-950/30'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium text-cream">{item.eventName}</span>
                {item.registrationCode && (
                  <span className="font-mono text-sm font-semibold text-gold-bright">
                    {item.registrationCode}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-cream/85">
                {item.ok ? item.message : item.error}
              </p>
            </div>
          ))}
        </div>

        {results.some((r) => r.ok && r.emailOn) && (
          <p className="rounded border border-amber-400/40 bg-amber-950/25 p-3 text-sm text-amber-100">
            We are sending you an email. Please also check your <strong>Spam</strong> folder.
          </p>
        )}

        <p className="text-xs text-cream/75">
          Save your Registration ID(s). You can reference them when requesting campus accommodation.
        </p>

        <button
          type="button"
          onClick={handleStartOver}
          className="rounded border border-gold/50 px-4 py-2 text-sm font-medium text-gold-bright hover:bg-gold/10"
        >
          Register another student or team
        </button>
      </section>
    );
  }

  const totalFeeInr = queuedEvents.reduce((sum, item) => sum + item.feeAmountInr, 0);

  return (
    <div className="registration-flow space-y-6 rounded-lg border border-gold/25 bg-navy-900 p-6 text-ivory">
      {/* Step indicator */}
      <nav aria-label="Registration steps" className="flex flex-wrap gap-2 text-xs">
        {(
          [
            ['details', '1. Participant Details'],
            ['category', '2. Category'],
            ['event', '3. Events & Payment'],
            ['review', `4. Review (${queuedEvents.length})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => void goToStep(key)}
            aria-current={step === key ? 'step' : undefined}
            className={`rounded px-2.5 py-1 ${
              step === key
                ? 'bg-gold font-semibold text-navy-950'
                : 'border border-gold/25 text-cream/70 hover:border-gold/60 hover:text-cream'
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {(step !== 'details' || queuedEvents.length > 0 || leadNameValue.trim()) && (
        <p className="text-[11px] text-cream/60">
          Your progress is saved on this device, so a refresh will not lose it.{' '}
          <button
            type="button"
            onClick={handleClearSaved}
            className="underline hover:text-cream"
          >
            Clear saved details
          </button>
        </p>
      )}

      {/* Honeypot */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="sr-only"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
      />

      {/* STEP 1: LEAD DETAILS */}
      {step === 'details' && (
        <div className="space-y-4">
          <h2 className="font-display text-xl text-gold-bright">Participant / Team Lead Details</h2>
          <p className="text-xs text-cream/75">
            Fill in your details once — they will apply across every event you add.
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`${formId}-leadName`} className="block text-sm font-medium text-cream">
                Full name (Participant 1 / Team Lead)
              </label>
              <input
                id={`${formId}-leadName`}
                type="text"
                className="mt-1 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
                {...register('leadName')}
              />
              {errors.leadName && (
                <p className="mt-1 text-xs text-red-400">{errors.leadName.message}</p>
              )}
            </div>

            <div>
              <label htmlFor={`${formId}-regNo`} className="block text-sm font-medium text-cream">
                Register Number / Student ID
              </label>
              <input
                id={`${formId}-regNo`}
                type="text"
                className="mt-1 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
                {...register('leadRegisterNumber')}
              />
              {errors.leadRegisterNumber && (
                <p className="mt-1 text-xs text-red-400">{errors.leadRegisterNumber.message}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`${formId}-course`} className="block text-sm font-medium text-cream">
                Course / Program
              </label>
              <input
                id={`${formId}-course`}
                type="text"
                placeholder="e.g. BSc Data Science"
                className="mt-1 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
                {...register('leadCourse')}
              />
              {errors.leadCourse && (
                <p className="mt-1 text-xs text-red-400">{errors.leadCourse.message}</p>
              )}
            </div>

            <div>
              <label htmlFor={`${formId}-sem`} className="block text-sm font-medium text-cream">
                Semester & Section
              </label>
              <input
                id={`${formId}-sem`}
                type="text"
                placeholder="e.g. 4th Sem B"
                className="mt-1 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
                {...register('leadSemesterSection')}
              />
              {errors.leadSemesterSection && (
                <p className="mt-1 text-xs text-red-400">{errors.leadSemesterSection.message}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`${formId}-college`} className="block text-sm font-medium text-cream">
                Institution / College Name
              </label>
              <input
                id={`${formId}-college`}
                type="text"
                className="mt-1 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
                {...register('collegeName')}
              />
              {errors.collegeName && (
                <p className="mt-1 text-xs text-red-400">{errors.collegeName.message}</p>
              )}
            </div>

            <div>
              <label htmlFor={`${formId}-country`} className="block text-sm font-medium text-cream">
                Country of Study
              </label>
              <select
                id={`${formId}-country`}
                className="mt-1 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
                {...register('country')}
              >
                <option value="" disabled>
                  Choose your country
                </option>
                {/* India first: most participants study there. */}
                <option value="India">India</option>
                <option disabled>──────────</option>
                {COUNTRIES.filter((c) => c !== 'India').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {errors.country && (
                <p className="mt-1 text-xs text-red-400">{errors.country.message}</p>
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
                className="mt-1 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
                {...register('leadEmail')}
              />
              {errors.leadEmail && (
                <p className="mt-1 text-xs text-red-400">{errors.leadEmail.message}</p>
              )}
            </div>

            <div>
              <label htmlFor={`${formId}-phone`} className="block text-sm font-medium text-cream">
                WhatsApp Number
              </label>
              <input
                id={`${formId}-phone`}
                type="tel"
                placeholder="9876543210 or +971501234567"
                className="mt-1 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
                {...register('leadPhone')}
              />
              {errors.leadPhone && (
                <p className="mt-1 text-xs text-red-400">{errors.leadPhone.message}</p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleNextFromDetails}
            className="w-full rounded bg-gold px-5 py-2.5 text-sm font-semibold text-navy-950 hover:bg-gold-bright"
          >
            Continue to Participant Category
          </button>
        </div>
      )}

      {/* STEP 2: PARTICIPANT CATEGORY */}
      {step === 'category' && (
        <div className="space-y-5">
          <h2 className="font-display text-xl text-gold-bright">Participant Category</h2>
          <p className="text-xs text-cream/80">
            A valid college / university student ID card is mandatory for all participants.
          </p>

          {/* The country of study decides the category, so the other card is shown but locked. */}
          <div className="grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleCategoryChange('international')}
              disabled={studiesInIndia}
              className={`rounded-lg border p-4 text-left ${
                category === 'international'
                  ? 'border-gold bg-gold/15'
                  : studiesInIndia
                    ? 'cursor-not-allowed border-gold/10 bg-navy-950 opacity-50'
                    : 'border-gold/25 bg-navy-950 hover:border-gold/50'
              }`}
            >
              <p className="font-semibold text-gold-bright">International Student</p>
              <p className="mt-1 text-xs text-cream/80">
                For students studying outside India. Eligible for the 5 Online events only.{' '}
                <strong>Free registration (₹0)</strong> — no payment required.
              </p>
              {studiesInIndia && (
                <p className="mt-2 text-xs text-cream/60">Not available: your country of study is India.</p>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleCategoryChange('national')}
              disabled={!studiesInIndia}
              className={`rounded-lg border p-4 text-left ${
                category === 'national'
                  ? 'border-gold bg-gold/15'
                  : !studiesInIndia
                    ? 'cursor-not-allowed border-gold/10 bg-navy-950 opacity-50'
                    : 'border-gold/25 bg-navy-950 hover:border-gold/50'
              }`}
            >
              <p className="font-semibold text-gold-bright">Indian – National Student</p>
              <p className="mt-1 text-xs text-cream/80">
                For students studying in India. Eligible for all 10 events (5 Online + 5 Offline). Event
                registration fee applies per event.
              </p>
              {!studiesInIndia && (
                <p className="mt-2 text-xs text-cream/60">
                  Not available: your country of study is {countryValue || 'outside India'}.
                </p>
              )}
            </button>
          </div>
          <p className="text-xs text-cream/60">
            Your category follows your country of study. To change it, go back to Participant Details.
          </p>

          {category === 'international' && (
            <div className="space-y-2 rounded border border-gold/30 bg-navy-950 p-4">
              <p className="text-sm font-medium text-cream">Student ID verification</p>
              <p className="text-xs text-cream/80">
                Free registration is for students studying outside India. Upload a photo or PDF of your
                current student ID card from your institution. The organisers check it before your place is
                confirmed.
              </p>
              <ScreenshotUploadField
                id={`${formId}-student-id`}
                label="Student ID card"
                kind="student-id"
                value={studentIdProofPath}
                error={errors.studentIdProofPath?.message}
                onUploaded={(path) => {
                  setCategoryError(null);
                  setValue('studentIdProofPath', path, { shouldValidate: false });
                }}
              />
            </div>
          )}

          {categoryError && (
            <p role="alert" className="rounded border border-red-400/40 bg-red-950/30 p-3 text-xs text-red-300">
              {categoryError}
            </p>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setStep('details')}
              className="rounded border border-gold/40 px-4 py-2.5 text-sm text-cream hover:bg-gold/10"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleContinueFromCategory}
              className="flex-1 rounded bg-gold px-5 py-2.5 text-sm font-semibold text-navy-950 hover:bg-gold-bright"
            >
              Select Events
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: EVENT SELECTION, TEAM & PAYMENT */}
      {step === 'event' && (
        <div className="space-y-5">
          {queuedEvents.length > 0 && (
            <div className="rounded border border-emerald-400/35 bg-emerald-950/25 p-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-emerald-300">
                  Queued events ({queuedEvents.length}):{' '}
                  {queuedEvents.map((q) => q.eventName).join(', ')}
                </span>
                <button
                  type="button"
                  onClick={() => setStep('review')}
                  className="rounded border border-emerald-400/50 px-2.5 py-1 text-emerald-200 hover:bg-emerald-900/40"
                >
                  Review & Submit ({queuedEvents.length})
                </button>
              </div>
            </div>
          )}

          {/* Mode tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleModeSwitch('online')}
                className={`rounded border px-3 py-1.5 text-xs ${
                  selectedMode === 'online'
                    ? 'border-gold bg-gold text-navy-950 font-semibold'
                    : 'border-gold/30 text-cream/80'
                }`}
              >
                Online Events (5)
              </button>
              {category === 'national' && (
                <button
                  type="button"
                  onClick={() => handleModeSwitch('offline')}
                  className={`rounded border px-3 py-1.5 text-xs ${
                    selectedMode === 'offline'
                      ? 'border-gold bg-gold text-navy-950 font-semibold'
                      : 'border-gold/30 text-cream/80'
                  }`}
                >
                  Offline Events (5)
                </button>
              )}
            </div>
            <span className="text-xs text-cream/70">
              Category: <strong>{category === 'international' ? 'International (Free)' : 'Indian – National'}</strong>
            </span>
          </div>

          {/* Event dropdown/cards */}
          <div>
            <label htmlFor={`${formId}-event`} className="block text-sm font-medium text-cream">
              Choose an event
            </label>
            <select
              id={`${formId}-event`}
              value={eventId}
              onChange={(e) => handleSelectEvent(e.target.value)}
              className="mt-1.5 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
            >
              {eligibleEvents.map((ev) => (
                <option key={ev.id} value={ev.id} disabled={queuedEventIds.has(ev.id)}>
                  {ev.name} —{' '}
                  {ev.teamMode === 'solo'
                    ? 'Solo'
                    : ev.minTeamSize === 1
                      ? `Solo or up to ${ev.maxTeamSize} members`
                      : ev.minTeamSize === ev.maxTeamSize
                        ? `${ev.minTeamSize} members`
                        : `${ev.minTeamSize}–${ev.maxTeamSize} members`}
                  {category === 'international'
                    ? ' (Free)'
                    : ` (₹${ev.feeInr} ${ev.feeBasis === 'per_team' ? 'per team' : 'per member'})`}
                  {queuedEventIds.has(ev.id) ? ' [Already added]' : ''}
                </option>
              ))}
            </select>
            {errors.eventId && (
              <p className="mt-1 text-xs text-red-400">{errors.eventId.message}</p>
            )}
          </div>

          {/* Event details card */}
          <div className="rounded border border-gold/25 bg-navy-950/70 p-4 text-xs text-cream/85 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-sm text-gold-bright">{selectedEvent.name}</span>
              <span className="rounded bg-gold/15 px-2 py-0.5 text-gold-bright">
                Fee: {currentFeeInr === 0 ? '₹0 (Free — International)' : `₹${currentFeeInr}`}
              </span>
            </div>
            <p>{selectedEvent.summary}</p>
            <p className="text-cream/65">Event Head(s): {selectedEvent.eventHeads}</p>
          </div>

          {/* Team Name */}
          {selectedEvent.teamMode === 'team' && (
            <div>
              <label htmlFor={`${formId}-teamName`} className="block text-sm font-medium text-cream">
                Team Name ({selectedEvent.name}
                {fields.length === 0 ? ' — optional if solo' : ''})
              </label>
              <input
                id={`${formId}-teamName`}
                type="text"
                className="mt-1 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
                {...register('teamName')}
              />
              {errors.teamName && (
                <p className="mt-1 text-xs text-red-400">{errors.teamName.message}</p>
              )}
            </div>
          )}

          {/* Lead Riot ID for Valorant */}
          {selectedEvent.requiresRiotId && (
            <div>
              <label htmlFor={`${formId}-leadRiot`} className="block text-sm font-medium text-cream">
                Player 1 (Team Lead) — Riot ID (e.g. Name#TAG)
              </label>
              <input
                id={`${formId}-leadRiot`}
                type="text"
                placeholder="PlayerName#TAG"
                className="mt-1 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
                {...register('leadRiotId')}
              />
              {errors.leadRiotId && (
                <p className="mt-1 text-xs text-red-400">{errors.leadRiotId.message}</p>
              )}
            </div>
          )}

          {/* Teammates */}
          {selectedEvent.teamMode === 'team' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-cream">
                  Teammates ({minAdditional > 0 ? `${minAdditional} required` : 'optional'} ·{' '}
                  {fields.length} added · max {maxAdditional})
                </h3>
                {fields.length < maxAdditional && (
                  <button
                    type="button"
                    onClick={() => append(emptyMember())}
                    className="rounded border border-gold/40 px-3 py-1 text-xs text-gold-bright hover:bg-gold/10"
                  >
                    + Add teammate
                  </button>
                )}
              </div>

              {fields.map((field, index) => {
                const memberErr = errors.members?.[index];
                const memberShotPath = watchedMembers[index]?.paymentScreenshotPath ?? '';
                return (
                  <fieldset key={field.id} className="space-y-3 rounded border border-gold/20 p-4">
                    <div className="flex items-center justify-between">
                      <legend className="text-xs uppercase tracking-wider text-gold">
                        Member {index + 2}
                        {minAdditional > 0 && (index < minAdditional ? ' (required)' : ' (optional)')}
                      </legend>
                      {fields.length > minAdditional && (
                        <button
                          type="button"
                          onClick={() => {
                            if (fields.length === 1 && paymentSplit === 'per_member') {
                              setValue('paymentSplit', 'combined');
                            }
                            remove(index);
                          }}
                          className="text-xs text-red-300 hover:underline"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label className="block text-xs text-cream">Full name</label>
                        <input
                          type="text"
                          className="mt-1 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
                          {...register(`members.${index}.fullName`)}
                        />
                        {memberErr?.fullName && (
                          <p className="mt-1 text-xs text-red-400">{memberErr.fullName.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs text-cream">Register No. / Student ID</label>
                        <input
                          type="text"
                          className="mt-1 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
                          {...register(`members.${index}.registerNumber`)}
                        />
                        {memberErr?.registerNumber && (
                          <p className="mt-1 text-xs text-red-400">
                            {memberErr.registerNumber.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs text-cream">Course / Program</label>
                        <input
                          type="text"
                          placeholder="e.g. BSc Data Science"
                          className="mt-1 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
                          {...register(`members.${index}.course`)}
                        />
                        {memberErr?.course && (
                          <p className="mt-1 text-xs text-red-400">{memberErr.course.message}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs text-cream">Email</label>
                        <input
                          type="email"
                          className="mt-1 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
                          {...register(`members.${index}.email`)}
                        />
                        {memberErr?.email && (
                          <p className="mt-1 text-xs text-red-400">{memberErr.email.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs text-cream">WhatsApp Number</label>
                        <input
                          type="tel"
                          placeholder="9876543210 or +971..."
                          className="mt-1 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
                          {...register(`members.${index}.phone`)}
                        />
                        {memberErr?.phone && (
                          <p className="mt-1 text-xs text-red-400">{memberErr.phone.message}</p>
                        )}
                      </div>
                    </div>

                    {selectedEvent.requiresRiotId && (
                      <div>
                        <label className="block text-xs text-cream">
                          Riot ID (e.g. Name#TAG)
                        </label>
                        <input
                          type="text"
                          placeholder="PlayerName#TAG"
                          className="mt-1 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
                          {...register(`members.${index}.riotId`)}
                        />
                        {memberErr?.riotId && (
                          <p className="mt-1 text-xs text-red-400">{memberErr.riotId.message}</p>
                        )}
                      </div>
                    )}

                    {/* Per-member payment proof if user chose individual payment */}
                    {category === 'national' && paymentSplit === 'per_member' && (
                      <div className="mt-2 space-y-3 rounded border border-gold/25 bg-navy-950/60 p-3">
                        <p className="text-xs font-medium text-gold">
                          Member {index + 2} Payment Proof (₹{selectedEvent.feeInr})
                        </p>
                        <div>
                          <label className="block text-xs text-cream">
                            Transaction / UTR ID
                          </label>
                          <input
                            type="text"
                            placeholder="Enter Transaction ID"
                            className="mt-1 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
                            {...register(`members.${index}.transactionId`)}
                          />
                          {memberErr?.transactionId && (
                            <p className="mt-1 text-xs text-red-400">
                              {memberErr.transactionId.message}
                            </p>
                          )}
                        </div>
                        <ScreenshotUploadField
                          id={`${formId}-m-${index}-shot`}
                          label={`Member ${index + 2} Payment Screenshot`}
                          eventId={selectedEvent.id}
                          value={memberShotPath}
                          error={memberErr?.paymentScreenshotPath?.message}
                          onUploaded={(path) =>
                            setValue(`members.${index}.paymentScreenshotPath`, path, {
                              shouldValidate: true,
                            })
                          }
                        />
                      </div>
                    )}
                  </fieldset>
                );
              })}

              {errors.members?.message && (
                <p className="text-xs text-red-400">{errors.members.message}</p>
              )}
            </div>
          )}

          {/* PAYMENT SECTION — NATIONAL STUDENTS ONLY */}
          {category === 'national' ? (
            <fieldset className="space-y-4 rounded border border-gold/35 bg-navy-950/70 p-4">
              <legend className="px-1 text-xs uppercase tracking-wider text-gold">
                Event Payment — {mustPayIndividually ? `₹${selectedEvent.feeInr} per member` : `₹${currentFeeInr}`}
              </legend>

              <div className="space-y-3 rounded border border-gold/30 bg-navy-950/60 p-3 text-xs text-cream">
                <p className="font-medium text-gold">Scan to pay</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/payment-qr.png"
                  alt="TechXcelerate payment QR code"
                  width={200}
                  height={200}
                  className="rounded bg-white p-1"
                />
                <p>
                  Payment Url:{' '}
                  <a
                    href="https://kjusys-events.kristujayanti.edu.in/#/?id=6b12418d42e2e605e20fdb4e"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-all text-gold-bright underline"
                  >
                    https://kjusys-events.kristujayanti.edu.in/#/?id=6b12418d42e2e605e20fdb4e
                  </a>
                </p>
                <p>Enter your Transaction ID and upload the payment screenshot below.</p>
                {mustPayIndividually && (
                  <p className="text-amber-200">
                    There is no combined payment — every team member pays ₹{selectedEvent.feeInr}{' '}
                    individually and enters their own Transaction ID and screenshot.
                  </p>
                )}
              </div>

              <div>
                <label htmlFor={`${formId}-txn`} className="block text-xs font-medium text-cream">
                  {paymentSplit === 'per_member'
                    ? `Team Lead Transaction / UTR ID (₹${selectedEvent.feeInr})`
                    : `Transaction / UTR ID (₹${currentFeeInr})`}
                </label>
                <input
                  id={`${formId}-txn`}
                  type="text"
                  placeholder="Enter UPI / Bank Transaction ID"
                  className="mt-1 w-full rounded border border-gold/30 bg-navy-950 px-3 py-2 text-sm text-ivory"
                  {...register('transactionId')}
                />
                {errors.transactionId && (
                  <p className="mt-1 text-xs text-red-400">{errors.transactionId.message}</p>
                )}
              </div>

              <ScreenshotUploadField
                id={`${formId}-lead-shot`}
                label={
                  paymentSplit === 'per_member'
                    ? 'Team Lead Payment Screenshot'
                    : 'Payment Screenshot'
                }
                eventId={selectedEvent.id}
                value={leadScreenshotPath}
                error={errors.paymentScreenshotPath?.message}
                onUploaded={(path) =>
                  setValue('paymentScreenshotPath', path, { shouldValidate: true })
                }
              />
            </fieldset>
          ) : (
            <div className="rounded border border-emerald-400/30 bg-emerald-950/20 p-3 text-xs text-emerald-200">
              International Student — <strong>₹0 registration fee</strong>. No payment needed. Your place is
              confirmed once the organisers approve your student ID.
            </div>
          )}

          {/* Mandatory per-event Rule Acknowledgment */}
          <label className="registration-ack flex items-start gap-2.5 text-xs text-cream/90">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 accent-gold"
              {...register('ruleAcknowledged')}
            />
            <span>{selectedEvent.ruleAckStatement}</span>
          </label>
          {errors.ruleAcknowledged && (
            <p className="text-xs text-red-400">{errors.ruleAcknowledged.message}</p>
          )}

          {serverError && (
            <div role="alert" aria-live="polite" className="rounded border border-red-400/50 bg-red-950/50 p-3 text-sm text-red-200">
              {serverError}
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setStep('category')}
              className="rounded border border-gold/40 px-4 py-2.5 text-sm text-cream hover:bg-gold/10"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleAddAnotherEvent}
              className="rounded border border-gold/60 px-4 py-2.5 text-sm font-medium text-gold-bright hover:bg-gold/10"
            >
              Save & Add Another Event
            </button>
            <button
              type="button"
              onClick={handleGoToReview}
              className="flex-1 rounded bg-gold px-5 py-2.5 text-sm font-semibold text-navy-950 hover:bg-gold-bright"
            >
              Review & Submit
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: REVIEW & SUBMIT */}
      {step === 'review' && (
        <form onSubmit={handleFinalSubmit} noValidate className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl text-gold-bright">Review & Final Confirmation</h2>
            <button
              type="button"
              onClick={() => {
                resetPerEventFields(selectedMode);
                setStep('event');
              }}
              className="rounded border border-gold/40 px-3 py-1 text-xs text-gold-bright hover:bg-gold/10"
            >
              + Add Another Event
            </button>
          </div>

          <div className="space-y-3">
            {queuedEvents.map((item) => (
              <div
                key={item.idempotencyKey}
                className="flex flex-wrap items-center justify-between gap-2 rounded border border-gold/25 bg-navy-950/70 p-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-sm text-cream">
                    {item.eventName} {item.teamName ? `— ${item.teamName}` : '(Solo)'}
                  </p>
                  <p className="text-cream/75">
                    {1 + item.members.length} participant(s) · Fee: ₹{item.feeAmountInr}
                    {item.transactionId ? ` · Txn: ${item.transactionId}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveQueued(item.eventId)}
                  className="text-red-300 hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between rounded border border-gold/30 bg-navy-950 px-4 py-3 text-sm">
            <span>Total Events: <strong>{queuedEvents.length}</strong></span>
            <span>Total Fee: <strong className="text-gold-bright">₹{totalFeeInr}</strong></span>
          </div>

          <label className="registration-ack flex items-start gap-2.5 text-xs text-cream/90">
            <input
              type="checkbox"
              checked={generalDeclared}
              onChange={(e) => setGeneralDeclared(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-gold"
            />
            <span>
              I confirm that I am a currently enrolled student with a valid college/university ID card,
              all team members are eligible, and we agree to abide by the official rules and decisions
              for TechXcelerate 2026 (and the{' '}
              <a href="/privacy" className="underline text-gold-bright">
                privacy policy
              </a>
              ).
            </span>
          </label>

          <div>
            {SITE_KEY ? (
              <Turnstile
                key={turnstileKey}
                siteKey={SITE_KEY}
                onSuccess={(token) => setTurnstileToken(token)}
                onExpire={() => setTurnstileToken('')}
                onError={() => setTurnstileToken('')}
              />
            ) : (
              <p className="text-xs text-amber-300">
                Turnstile site key (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`) is not configured.
              </p>
            )}
          </div>

          {serverError && (
            <div role="alert" aria-live="polite" className="rounded border border-red-400/50 bg-red-950/50 p-3 text-sm text-red-200">
              {serverError}
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                resetPerEventFields(selectedMode);
                setStep('event');
              }}
              className="rounded border border-gold/40 px-4 py-2.5 text-sm text-cream hover:bg-gold/10"
            >
              Back to Events
            </button>
            <button
              type="submit"
              disabled={submittingBatch || queuedEvents.length === 0}
              className="flex-1 rounded bg-gold px-5 py-2.5 text-sm font-semibold text-navy-950 hover:bg-gold-bright disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submittingBatch ? 'Submitting registration...' : 'Register & Submit'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
