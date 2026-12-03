"use client";

import { useEffect, useState } from "react";
import { styles } from "./styles";

// A plain form on purpose: signing out must load a completely fresh page.
export function SignOutForm() {
  const [leaving, setLeaving] = useState(false);

  // The browser's Back button can show the page exactly as it was left. Load it again instead.
  useEffect(() => {
    const reset = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  return (
    <form
      method="post"
      action="/admin/auth/signout"
      onSubmit={(event) => {
        if (leaving) event.preventDefault();
        else setLeaving(true);
      }}
    >
      <button type="submit" aria-disabled={leaving || undefined} className={`${styles.button} ${styles.waiting}`}>
        {leaving ? "Signing out…" : "Sign out"}
      </button>
    </form>
  );
}
