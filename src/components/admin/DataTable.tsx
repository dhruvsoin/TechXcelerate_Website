import type { ReactNode } from "react";
import { ClickableRow } from "./ClickableRow";
import { styles } from "./styles";

type Props = {
  label: string; // read out by screen readers
  headers: string[];
  rows: { key: string; cells: ReactNode[]; href?: string }[]; // href makes the row clickable
  numeric?: string[]; // headers of the columns to right-align
  toolbar?: ReactNode; // top left of the card
  actions?: ReactNode; // top right of the card
  emptyMessage?: string;
  bare?: boolean; // leave out the card border when already inside one
};

export function DataTable({
  label,
  headers,
  rows,
  numeric = [],
  toolbar,
  actions,
  emptyMessage = "Nothing here yet.",
  bare = false,
}: Props) {
  const align = (header: string) => (numeric.includes(header) ? "text-right tabular-nums" : "text-left");

  return (
    <div className={bare ? "" : styles.card}>
      {(toolbar || actions) && (
        <div className="flex flex-wrap items-center gap-4 border-b border-(--line) p-4">
          {toolbar}
          {/* self-end lines the buttons up with the boxes when the toolbar has labels. */}
          {actions && <div className="ml-auto flex items-center gap-4 self-end">{actions}</div>}
        </div>
      )}

      {rows.length === 0 ? (
        <p className="p-4 text-(--muted)">{emptyMessage}</p>
      ) : (
        // tabIndex lets keyboard users scroll a wide table with the arrow keys.
        <div className="overflow-x-auto rounded-b-lg" role="region" aria-label={label} tabIndex={0}>
          <table className="w-full border-collapse">
            <caption className="sr-only">{label}</caption>
            <thead>
              <tr className="border-b border-(--line)">
                {headers.map((header) => (
                  <th
                    key={header}
                    scope="col"
                    className={`${align(header)} h-10 whitespace-nowrap px-4 text-xs font-medium uppercase tracking-wide text-(--muted)`}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const rowClass = "border-b border-(--line) last:border-b-0 hover:bg-(--bg)";
                const cells = row.cells.map((cell, index) => (
                  // h-11 = 44px row height. Rows grow only when the text needs more room.
                  <td key={headers[index]} className={`${align(headers[index])} h-11 px-4 py-0.5 align-middle`}>
                    {cell}
                  </td>
                ));

                return row.href ? (
                  <ClickableRow key={row.key} href={row.href} className={rowClass}>
                    {cells}
                  </ClickableRow>
                ) : (
                  <tr key={row.key} className={rowClass}>
                    {cells}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
