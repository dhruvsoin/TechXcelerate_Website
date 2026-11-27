"use client";

import { styles } from "./styles";

type Props = {
  question: string; // asked before the form is sent
  label?: string; // longer name for screen readers
  children: React.ReactNode;
};

// A submit button that asks "are you sure?" using the browser's own dialog.
export function ConfirmButton({ question, label, children }: Props) {
  return (
    <button
      type="submit"
      className={styles.button}
      aria-label={label}
      onClick={(event) => {
        if (!window.confirm(question)) event.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
