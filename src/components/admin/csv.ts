type Cell = string | number;

function toCell(value: Cell) {
  let text = String(value);
  // Public form text could start with "=" and be run as a formula by Excel. The quote stops that.
  // The list covers = + - @, a tab or line break, and the full-width forms ＝ ＋ － ＠.
  if (/^[=+\-@\t\r\n＝＋－＠]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function toCsv(headers: string[], rows: Cell[][]) {
  const lines = [headers, ...rows].map((row) => row.map(toCell).join(","));
  // The invisible first character tells Excel the file is UTF-8.
  return "﻿" + lines.join("\r\n") + "\r\n";
}
