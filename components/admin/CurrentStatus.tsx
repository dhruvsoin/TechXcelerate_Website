"use client";

import { useLayoutEffect, useRef } from "react";
import { announce } from "./Announcer";
import { StatusLabel } from "./StatusLabel";

type Props = {
  reference: string; // short name for the record
  label: string;
  tone: "green" | "amber" | "grey";
};

// The status word. When it changes, it is read out to screen readers. The button that was
// pressed disappears, so keyboard focus is moved here instead of being lost.
export function CurrentStatus({ reference, label, tone }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const previous = useRef(label);

  useLayoutEffect(() => {
    if (previous.current === label) return;
    previous.current = label;
    announce(`${reference} is now ${label}`);
    if (document.activeElement === document.body) ref.current?.focus();
  }, [label, reference]);

  return (
    <span ref={ref} tabIndex={-1} className="rounded">
      <StatusLabel tone={tone}>{label}</StatusLabel>
    </span>
  );
}
