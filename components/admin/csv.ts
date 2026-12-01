type Cell = string | number;

// A phone number: exactly 10 digits, or starting with + or 0 and then only digits, spaces and dashes.
const PHONE = /^(?:\d{10}|[+0][0-9 -]{5,19})$/;

function toCell(value: Cell) {
  let text = String(value);
  if (PHONE.test(text)) {
    // Excel would drop the + or the leading 0. Written as ="…", it shows the exact text.
    // This is safe only because the pattern above allows nothing that could be a command.
    text = `="${text}"`;
  } else if (/^[=+\-@\t\r\n＝＋－＠]/.test(text)) {
    // Public form text could start with "=" and be run as a formula by Excel. The quote stops that.
    // The list covers = + - @, a tab or line break, and the full-width forms ＝ ＋ － ＠.
    text = `'${text}`;
  }
  return `"${text.replace(/"/g, '""')}"`;
}

export function toCsv(headers: string[], rows: Cell[][]) {
  const lines = [headers, ...rows].map((row) => row.map(toCell).join(","));
  // The invisible first character tells Excel the file is UTF-8.
  return "﻿" + lines.join("\r\n") + "\r\n";
}
