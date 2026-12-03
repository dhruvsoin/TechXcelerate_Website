"use client";

import { useEffect } from "react";
import { useFormStatus } from "react-dom";
import { styles } from "./styles";

// The "Sign in with Google" button. Google's page can take a few seconds to appear, so the
// button says what is happening as soon as it is pressed, and ignores further presses.
export function GoogleButton() {
  const { pending } = useFormStatus();

  // Coming back with the browser's Back button can show this page exactly as it was left,
  // still saying "Opening Google…". Loading it again resets the button.
  useEffect(() => {
    const reset = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  return (
    <button
      type="submit"
      aria-disabled={pending || undefined}
      onClick={(event) => {
        if (pending) event.preventDefault();
      }}
      className={`${styles.primaryButton} w-full aria-disabled:cursor-progress aria-disabled:opacity-60`}
    >
      <span role="status">{pending ? "Opening Google…" : "Sign in with Google"}</span>
    </button>
  );
}
