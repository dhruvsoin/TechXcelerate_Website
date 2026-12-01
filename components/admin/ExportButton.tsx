import type { ExportType } from "./exports";
import { styles } from "./styles";

export function ExportButton({ type, query = "" }: { type: ExportType; query?: string }) {
  return (
    // A plain link, because this downloads a file instead of opening a page.
    <a href={`/admin/export/${type}${query ? `?${query}` : ""}`} className={styles.button} download>
      Export CSV
    </a>
  );
}
