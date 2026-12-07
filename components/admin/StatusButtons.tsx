"use client";

import { useFormStatus } from "react-dom";
import { styles } from "./styles";

type Props = {
  reference: string; // short name for the record, used by screen readers
  // "question" is asked before the form is sent.
  choices: { value: string; label: string; colour?: "green" | "red"; question?: string }[];
};

// The buttons that change a status. While a change is being saved, the pressed button says
// "Saving…" and further presses are ignored. (aria-disabled keeps the keyboard where it is.)
export function StatusButtons({ reference, choices }: Props) {
  const { pending, data } = useFormStatus();

  return (
    <div className="flex gap-2 py-1">
      {choices.map(({ value, label, colour, question }) => {
        const look =
          colour === "green" ? styles.approveButton : colour === "red" ? styles.rejectButton : styles.smallButton;
        const text = pending && data?.get("status") === value ? "Saving…" : label;
        return (
          <button
            key={value}
            type="submit"
            name="status"
            value={value}
            aria-disabled={pending || undefined}
            onClick={(event) => {
              if (pending || (question && !window.confirm(question))) event.preventDefault();
            }}
            className={`${look} ${styles.waiting}`}
            aria-label={`${text}: ${reference}`}
          >
            {text}
          </button>
        );
      })}
    </div>
  );
}
