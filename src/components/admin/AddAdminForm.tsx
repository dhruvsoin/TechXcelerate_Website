"use client";

import { useActionState } from "react";
import { addAdminAction } from "@/app/admin/(dashboard)/settings/actions";
import { styles } from "./styles";

export function AddAdminForm() {
  const [state, formAction, pending] = useActionState(addAdminAction, { ok: true, message: "" });

  return (
    <form action={formAction} className="mt-3 flex flex-wrap items-end gap-3">
      <label className="flex flex-col gap-1 text-sm">
        New admin&apos;s Google email
        <input type="email" name="email" required className={`${styles.input} w-72 max-w-full`} />
      </label>
      <button type="submit" disabled={pending} className={styles.primaryButton}>
        Add admin
      </button>
      <p role="status" className={`w-full text-sm ${state.ok ? "" : "text-red-800"}`}>
        {state.message}
      </p>
    </form>
  );
}
