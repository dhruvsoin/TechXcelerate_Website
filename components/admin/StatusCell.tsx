import { ActionForm } from "./ActionForm";
import { CurrentStatus } from "./CurrentStatus";
import { StatusButtons } from "./StatusButtons";
import type { StatusWords } from "./status";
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
      <StatusButtons
        reference={reference}
        choices={Object.entries(words)
          .filter(([value]) => value !== status)
          .map(([value, word]) => ({ value, label: word.button }))}
      />
    </ActionForm>
  );
}
