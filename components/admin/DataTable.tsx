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

// The first column stays put while the rest of a wide table scrolls under it.
const stickyFirst =
  "first:sticky first:left-0 first:z-1 first:bg-inherit max-xl:first:border-r max-xl:first:border-r-(--line)";
// On phones the first column may wrap, so it never takes up the whole screen.
const firstCell = "max-md:max-w-[40vw] max-md:wrap-anywhere max-md:**:whitespace-normal";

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
        <div className={`flex flex-wrap items-center gap-4 border-b border-(--line) ${styles.pad}`}>
          {toolbar}
          {/* self-end lines the buttons up with the boxes when the toolbar has labels. */}
          {actions && <div className="ml-auto flex flex-wrap items-center justify-end gap-4 self-end">{actions}</div>}
        </div>
      )}

      {rows.length === 0 ? (
        <p className={`text-(--muted) ${styles.pad}`}>{emptyMessage}</p>
      ) : (
        // A wide table scrolls sideways inside its card while the first column stays in place.
        // tabIndex lets keyboard users scroll it with the arrow keys.
        <div className="overflow-x-auto rounded-b-lg" role="region" aria-label={label} tabIndex={0}>
          <table className="w-full border-separate border-spacing-0">
            <caption className="sr-only">{label}</caption>
            <thead>
              <tr className="bg-white">
                {headers.map((header) => (
                  <th
                    key={header}
                    scope="col"
                    className={`${align(header)} ${stickyFirst} h-11 whitespace-nowrap border-b border-(--line) px-4.5 text-xs font-medium uppercase tracking-wide text-(--muted)`}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const rowClass = "bg-white hover:bg-(--bg) last:*:border-b-0";
                const cells = row.cells.map((cell, index) => (
                  // h-12 = 48px row height. Rows grow only when the text needs more room.
                  <td
                    key={headers[index]}
                    className={`${align(headers[index])} ${stickyFirst} h-12 border-b border-(--line) px-4.5 py-1 align-middle`}
                  >
                    {index === 0 ? <div className={firstCell}>{cell}</div> : cell}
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
