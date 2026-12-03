"use client";

import { useActionState } from "react";
import { addAdminAction } from "@/app/admin/(dashboard)/settings/actions";
import { styles } from "./styles";
import { maxLength } from "./validate";

export function AddAdminForm() {
  const [state, formAction, pending] = useActionState(addAdminAction, { ok: true, message: "" });

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <label className="flex w-full flex-col gap-2 font-medium md:w-72">
        New admin&apos;s Google email
        <input
          type="email"
          name="email"
          required
          maxLength={maxLength.email}
          className={`${styles.input} w-full min-w-0 font-normal`}
        />
      </label>
      <button type="submit" disabled={pending} className={`${styles.primaryButton} w-full md:w-auto`}>
        {pending ? "Adding…" : "Add admin"}
      </button>
      {/* Always on the page, even when empty, so screen readers notice new messages. */}
      <p role="status" className={`w-full ${state.ok ? "" : "text-red-800"}`}>
        {state.message}
      </p>
    </form>
  );
}
