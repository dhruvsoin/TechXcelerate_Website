"use client";

import { showNotice } from "./Notice";
import type { ActionResult } from "./types";

type Props = {
  action: (formData: FormData) => Promise<ActionResult>;
  className?: string;
  children: React.ReactNode;
};

// A form that runs a server action and shows the message it sends back, if any.
export function ActionForm({ action, className, children }: Props) {
  async function run(formData: FormData) {
    showNotice("");
    const result = await action(formData);
    if (result?.message) showNotice(result.message);
  }

  return (
    <form action={run} className={className}>
      {children}
    </form>
  );
}
