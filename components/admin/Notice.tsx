"use client";

import { useEffect, useState } from "react";
import { styles } from "./styles";

const EVENT = "admin-notice";

/** Shows a plain message at the top of the page, for example when a change fails. */
export function showNotice(message: string) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: message }));
}

export function Notice() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    const show = (event: Event) => setMessage((event as CustomEvent<string>).detail);
    window.addEventListener(EVENT, show);
    return () => window.removeEventListener(EVENT, show);
  }, []);

  return (
    // Always on the page, so screen readers notice when a message appears.
    <div role="alert">
      {message && (
        <div className={`${styles.card} ${styles.pad} mb-4 flex items-center justify-between gap-4`}>
          <p>{message}</p>
          <button type="button" onClick={() => setMessage("")} className={styles.smallButton}>
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
