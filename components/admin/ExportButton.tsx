"use client";

import { useState } from "react";
import type { ExportType } from "./exports";
import { showNotice } from "./Notice";
import { styles } from "./styles";

export function ExportButton({ type, query = "" }: { type: ExportType; query?: string }) {
  const [preparing, setPreparing] = useState(false);
  const href = `/admin/export/${type}${query ? `?${query}` : ""}`;

  // Making the file takes a moment, so it is fetched here and the button says what is happening.
  async function download() {
    setPreparing(true);
    showNotice("");
    try {
      const response = await fetch(href, { cache: "no-store" });
      const name = response.headers.get("content-disposition")?.match(/filename="([^"]+)"/)?.[1];
      if (!response.ok || !name) throw new Error("no file");

      const file = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = file;
      link.download = name;
      link.click();
      // Later, so the browser has time to take the file.
      setTimeout(() => URL.revokeObjectURL(file), 60_000);
    } catch {
      showNotice("The file could not be downloaded. Reload the page and try again.");
    } finally {
      setPreparing(false);
    }
  }

  return (
    // A real link, so it still downloads if the page's scripts have not loaded yet.
    <a
      href={href}
      download
      aria-disabled={preparing || undefined}
      className={`${styles.button} ${styles.waiting}`}
      onClick={(event) => {
        // "Save link as" and other special clicks are left to the browser.
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (!preparing) void download();
      }}
    >
      {preparing ? "Preparing file…" : "Export CSV"}
    </a>
  );
}
