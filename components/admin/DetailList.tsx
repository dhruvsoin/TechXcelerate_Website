import type { ReactNode } from "react";
import { styles } from "./styles";

// "Label: value" pairs for the details of one record.
export function DetailList({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className={`${styles.card} ${styles.pad} grid grid-cols-[minmax(0,1fr)] gap-x-4 gap-y-2 sm:grid-cols-[12rem_minmax(0,1fr)]`}>
      {items.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-(--muted)">{label}</dt>
          <dd className="wrap-anywhere">{value || "None"}</dd>
        </div>
      ))}
    </dl>
  );
}
