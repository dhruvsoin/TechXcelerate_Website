"use client";

import { useFormStatus } from "react-dom";
import { styles } from "./styles";

type Props = {
  waiting: string; // shown from the press until the work is done
  className: string;
  children: React.ReactNode;
};

// A submit button that says it is working, and ignores further presses until it has finished.
export function SubmitButton({ waiting, className, children }: Props) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      aria-disabled={pending || undefined}
      onClick={(event) => {
        if (pending) event.preventDefault();
      }}
      className={`${className} ${styles.waiting}`}
    >
      {pending ? waiting : children}
    </button>
  );
}
