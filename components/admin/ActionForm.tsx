"use client";

import { useState } from "react";
import { showNotice } from "./Notice";
import type { ActionResult } from "./types";

type Props = {
  action: (formData: FormData) => Promise<ActionResult>;
  className?: string;
  // Show the message under the form. Needed inside the side panel, which covers the page.
  messageHere?: boolean;
  children: React.ReactNode;
};

// A form that runs a server action and shows the message it sends back, if any.
export function ActionForm({ action, className, messageHere = false, children }: Props) {
  const [message, setMessage] = useState("");

  async function run(formData: FormData) {
    showNotice("");
    setMessage("");
    const result = await action(formData);
    if (!result?.message) return;
    if (messageHere) setMessage(result.message);
    else showNotice(result.message);
  }

  return (
    <form action={run} className={className}>
      {children}
      {messageHere && <p role="status">{message}</p>}
    </form>
  );
}
