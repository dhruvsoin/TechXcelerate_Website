"use client";

import { useFormStatus } from "react-dom";
import { CurrentStatus } from "./CurrentStatus";
import type { StatusWords } from "./status";
import { StatusLabel } from "./StatusLabel";

type Props = {
  reference: string; // short name for the record
  label: string; // the saved status
  tone: "green" | "amber" | "grey";
  words: StatusWords;
};

// The status word. While a change is being saved it shows the new word at once, marked
// "saving…". If the save fails, the old word simply comes back (with a message at the top).
export function StatusNow({ reference, label, tone, words }: Props) {
  const { pending, data } = useFormStatus();
  const chosen = String(data?.get("status") ?? "");
  const next = pending && Object.hasOwn(words, chosen) ? words[chosen] : undefined;

  return (
    <>
      {/* Stays on the page, so it can announce the new status once it is really saved. */}
      <span className={next ? "sr-only" : undefined}>
        <CurrentStatus reference={reference} label={label} tone={tone} />
      </span>
      {next && (
        <span aria-hidden>
          <StatusLabel tone={next.tone}>{next.label} · saving…</StatusLabel>
        </span>
      )}
    </>
  );
}
