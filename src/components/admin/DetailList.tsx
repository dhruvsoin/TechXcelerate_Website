import type { ReactNode } from "react";
import { styles } from "./styles";

// "Label: value" pairs for the details of one record.
export function DetailList({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className={`${styles.card} grid gap-x-4 gap-y-2 p-4 sm:grid-cols-[11rem_1fr]`}>
      {items.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-(--muted)">{label}</dt>
          <dd className="break-words">{value || "None"}</dd>
        </div>
      ))}
    </dl>
  );
}
