"use client";

import { useEffect, useRef, useState } from "react";
import { showNotice } from "./Notice";
import { styles } from "./styles";
import type { ActionResult } from "./types";

type Props = {
  action: (formData: FormData) => Promise<ActionResult>;
  className?: string;
  // Show the message under the form. Needed inside the side panel, which covers the page.
  messageHere?: boolean;
  // After "approved" or "rejected" is saved, ask the server to email the participant.
  thenEmail?: boolean;
  children: React.ReactNode;
};

// Asks the server to send the email. It never throws.
async function sendEmail(id: string): Promise<ActionResult> {
  try {
    const response = await fetch("/admin/email-result", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const result = (await response.json()) as ActionResult;
    if (typeof result?.message === "string") return result;
  } catch {
    // Fall through to the plain message below.
  }
  return { ok: false, message: "Saved, but the email was not sent. Please email the participant yourself." };
}

// A form that runs a server action and shows the message it sends back, if any.
export function ActionForm({ action, className, messageHere = false, thenEmail = false, children }: Props) {
  const [message, setMessage] = useState("");
  const [retryId, setRetryId] = useState("");
  const [sending, setSending] = useState(false);
  const here = useRef(true); // false once this form has left the page (for example the panel closed)

  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
    };
  }, []);

  function show(text: string | undefined) {
    if (!text) return;
    if (messageHere && here.current) setMessage(text);
    else showNotice(text);
  }

  // The status is already saved, so the buttons are free again. The email goes out in the background.
  async function email(id: string) {
    setSending(true);
    setRetryId("");
    show("Saved. Sending the email…");
    const result = await sendEmail(id);
    if (here.current) {
      setSending(false);
      setRetryId(result.ok ? "" : id);
    }
    show(result.message || "Saved.");
  }

  async function run(formData: FormData) {
    showNotice("");
    setMessage("");
    setRetryId("");
    const result = await action(formData);
    const status = formData.get("status");
    const id = formData.get("id");
    if (result?.ok && thenEmail && typeof id === "string" && (status === "approved" || status === "rejected")) {
      void email(id);
      return;
    }
    show(result?.message);
  }

  return (
    <form action={run} className={className}>
      {children}
      {messageHere && <p role="status">{message}</p>}
      {retryId && !sending && (
        <button type="button" onClick={() => void email(retryId)} className={`${styles.smallButton} mt-1`}>
          Send the email again
        </button>
      )}
    </form>
  );
}
