import type { ReactNode } from "react";

type Props = {
  label: string; // read out by screen readers
  headers: string[];
  rows: { key: string; cells: ReactNode[] }[];
  emptyMessage?: string;
};

export function DataTable({ label, headers, rows, emptyMessage = "Nothing here yet." }: Props) {
  if (rows.length === 0) return <p className="text-sm">{emptyMessage}</p>;

  return (
    // tabIndex lets keyboard users scroll a wide table with the arrow keys.
    <div
      className="overflow-x-auto rounded border border-(--line) bg-white"
      role="region"
      aria-label={label}
      tabIndex={0}
    >
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header} scope="col" className="border-b border-(--line) px-3 py-2 font-semibold text-(--navy)">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className="border-b border-(--line) last:border-b-0">
              {row.cells.map((cell, index) => (
                <td key={headers[index]} className="px-3 py-2 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
