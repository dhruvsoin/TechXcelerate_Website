"use client";

import { styles } from "./styles";

// Shown when a page cannot load. It deliberately says nothing about the database.
export function ErrorMessage({ retry }: { retry: () => void }) {
  return (
    <div role="alert" className={`${styles.card} ${styles.pad} m-4 flex max-w-lg flex-col items-start gap-4`}>
      <h2 className={styles.heading}>Something went wrong</h2>
      <p>The information could not be loaded. Check your internet connection and try again.</p>
      <button type="button" onClick={() => retry()} className={styles.primaryButton}>
        Try again
      </button>
    </div>
  );
}
