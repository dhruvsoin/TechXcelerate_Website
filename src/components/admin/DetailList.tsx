import type { ReactNode } from "react";
import { styles } from "./styles";

// "Label: value" pairs for the details of one record.
export function DetailList({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className={`${styles.panel} grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[12rem_1fr]`}>
      {items.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="font-semibold">{label}</dt>
          <dd className="break-words">{value || "None"}</dd>
        </div>
      ))}
    </dl>
  );
}
