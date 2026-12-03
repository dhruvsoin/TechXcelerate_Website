/**
 * Keeps a half-finished registration in the participant's own browser (localStorage), so a
 * refresh, an accidental tab close or a dropped connection puts them back where they were.
 *
 * Nothing here is sent anywhere. What is NOT kept: the human-check token, the declaration
 * checkbox on the review step (they confirm it again), and anything after a submit.
 * Browser only.
 */

const STORAGE_KEY = 'techx-registration-draft-v1';
/** Shared computers: an abandoned draft disappears after three days. */
const MAX_AGE_MS = 3 * 24 * 60 * 60 * 1000;

export interface RegistrationDraft<TValues, TEntry> {
  step: string;
  selectedMode: string;
  queuedEvents: TEntry[];
  values: TValues;
}

interface StoredDraft<TValues, TEntry> extends RegistrationDraft<TValues, TEntry> {
  v: 1;
  savedAt: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Returns the saved draft, or null if there is none, it is too old, or it looks damaged. */
export function loadRegistrationDraft<TValues, TEntry>(): RegistrationDraft<TValues, TEntry> | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data: unknown = JSON.parse(raw);
    if (
      !isRecord(data) ||
      data.v !== 1 ||
      typeof data.savedAt !== 'number' ||
      Date.now() - data.savedAt > MAX_AGE_MS ||
      typeof data.step !== 'string' ||
      typeof data.selectedMode !== 'string' ||
      !Array.isArray(data.queuedEvents) ||
      !isRecord(data.values)
    ) {
      clearRegistrationDraft();
      return null;
    }
    return {
      step: data.step,
      selectedMode: data.selectedMode,
      queuedEvents: data.queuedEvents as TEntry[],
      values: data.values as TValues,
    };
  } catch {
    // Storage blocked (private mode, browser setting) or the saved text is not valid JSON.
    return null;
  }
}

export function saveRegistrationDraft<TValues, TEntry>(draft: RegistrationDraft<TValues, TEntry>): void {
  try {
    const stored: StoredDraft<TValues, TEntry> = { v: 1, savedAt: Date.now(), ...draft };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // Storage full or blocked: the form keeps working, it just cannot remember.
  }
}

export function clearRegistrationDraft(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear if storage is blocked.
  }
}
