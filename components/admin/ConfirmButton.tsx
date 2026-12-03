"use client";

import { useLayoutEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { announce } from "./Announcer";
import { styles } from "./styles";

type Props = {
  question: string; // asked before the form is sent
  label?: string; // longer name for screen readers
  small?: boolean; // the size used inside table rows
  // For buttons that delete their own row:
  removedMessage?: string; // read aloud once the row is gone
  focusAfterRemove?: string; // id of the element that gets keyboard focus then
  children: React.ReactNode;
};

// A submit button that asks "are you sure?" using the browser's own dialog.
export function ConfirmButton({
  question,
  label,
  small = false,
  removedMessage,
  focusAfterRemove,
  children,
}: Props) {
  const confirmed = useRef(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { pending } = useFormStatus();

  // The cleanup runs as this button disappears from the page. Without it, keyboard
  // focus would be dropped when a deleted row vanishes.
  useLayoutEffect(() => {
    const button = buttonRef.current;
    return () => {
      if (!confirmed.current || !focusAfterRemove) return;
      // The cleanup also runs when another page is opened, which only hides this one.
      // A moment later, a button whose row was really deleted is gone from the document.
      queueMicrotask(() => {
        if (button?.isConnected) return;
        document.getElementById(focusAfterRemove)?.focus();
        if (removedMessage) announce(removedMessage);
      });
    };
  }, [focusAfterRemove, removedMessage]);

  return (
    <button
      ref={buttonRef}
      type="submit"
      className={`${small ? styles.smallButton : styles.button} ${styles.waiting}`}
      aria-label={pending && label ? `Working…: ${label}` : label}
      aria-disabled={pending || undefined}
      onClick={(event) => {
        // Already being done: ignore the extra press.
        if (pending) {
          event.preventDefault();
          return;
        }
        confirmed.current = window.confirm(question);
        if (!confirmed.current) event.preventDefault();
      }}
    >
      {pending ? "Working…" : children}
    </button>
  );
}
