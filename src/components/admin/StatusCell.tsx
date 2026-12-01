import { ActionForm } from "./ActionForm";
import { CurrentStatus } from "./CurrentStatus";
import type { StatusWords } from "./status";
import { styles } from "./styles";
import type { ActionResult } from "./types";

type Props = {
  action: (formData: FormData) => Promise<ActionResult>;
  id: string;
  reference: string; // short name for this record, used by screen readers
  status: string;
  words: StatusWords; // the allowed statuses, from status.ts
};

// The current status, with one button for each other status.
export function StatusCell({ action, id, reference, status, words }: Props) {
  const current = Object.hasOwn(words, status) ? words[status] : undefined;

  return (
    <ActionForm action={action} className="flex flex-col items-start">
      <input type="hidden" name="id" value={id} />
      {/* A word that is not in the list is shown exactly as the database has it. */}
      <CurrentStatus reference={reference} label={current?.label ?? status} tone={current?.tone ?? "grey"} />
      <div className="flex gap-2 py-1">
        {Object.entries(words)
          .filter(([value]) => value !== status)
          .map(([value, word]) => (
            <button
              key={value}
              type="submit"
              name="status"
              value={value}
              className={styles.smallButton}
              aria-label={`${word.button}: ${reference}`}
            >
              {word.button}
            </button>
          ))}
      </div>
    </ActionForm>
  );
}
