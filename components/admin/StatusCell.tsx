import { ActionForm } from "./ActionForm";
import { StatusButtons } from "./StatusButtons";
import { StatusNow } from "./StatusNow";
import type { StatusWords } from "./status";
import type { ActionResult } from "./types";

type Props = {
  action: (formData: FormData) => Promise<ActionResult>;
  id: string;
  reference: string; // short name for this record, used by screen readers
  status: string;
  words: StatusWords; // the allowed statuses, from status.ts
  messageHere?: boolean; // show the answer under the buttons
  emails?: number; // if approving or rejecting sends email: to how many people
};

// The current status, with one button for each other status.
export function StatusCell({ action, id, reference, status, words, messageHere, emails }: Props) {
  const current = Object.hasOwn(words, status) ? words[status] : undefined;

  return (
    <ActionForm
      action={action}
      className="flex flex-col items-start"
      messageHere={messageHere}
      thenEmail={Boolean(emails)}
    >
      <input type="hidden" name="id" value={id} />
      {/* A word that is not in the list is shown exactly as the database has it. */}
      <StatusNow reference={reference} label={current?.label ?? status} tone={current?.tone ?? "grey"} words={words} />
      <StatusButtons
        reference={reference}
        choices={Object.entries(words)
          .filter(([value]) => value !== status)
          .map(([value, word]) => ({
            value,
            label: word.button,
            colour: word.colour,
            // Approve and Reject are the coloured buttons; they ask first when email goes out.
            question:
              emails && word.colour
                ? `${word.button} and send an email to ${emails} ${emails === 1 ? "person" : "people"}?`
                : undefined,
          }))}
      />
    </ActionForm>
  );
}
