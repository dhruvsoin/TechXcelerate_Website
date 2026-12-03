// Shared Tailwind class names, so buttons, inputs, links and cards look the same everywhere.
// Sizes and colours come from the variables in app/admin/admin.css.

// Hover only darkens the 1px border. The keyboard focus ring is set in admin.css.
const buttonBase =
  "inline-flex h-(--control-height) cursor-pointer items-center justify-center whitespace-nowrap rounded-md border text-(length:--control-text) font-medium";
const quiet = "border-(--line) bg-white text-(--text) hover:border-(--line-hover)";

export const styles = {
  button: `${buttonBase} ${quiet} px-4`,
  smallButton: `${buttonBase} ${quiet} px-3`, // used inside table rows
  approveButton: `${buttonBase} border-green-700 bg-green-700 px-3 text-white hover:border-green-900 hover:bg-green-800`,
  rejectButton: `${buttonBase} border-red-700 bg-red-700 px-3 text-white hover:border-red-900 hover:bg-red-800`,
  primaryButton: `${buttonBase} border-(--navy) bg-(--navy) px-4 text-white hover:border-(--navy-dark)`,
  // Inputs use a darker border than cards so their edges are easy to see.
  input:
    "h-(--control-height) rounded-md border border-(--field) bg-white px-2.5 text-(length:--control-text) hover:border-(--field-hover)",
  // How a button looks while its work is being done.
  waiting: "aria-disabled:cursor-progress aria-disabled:opacity-60",
  // A visible label above its box. Full width on phones.
  field: "flex w-full flex-col gap-1 text-xs font-medium text-(--muted) md:w-auto",
  fieldControl: "w-full font-normal text-(--text)", // the box inside such a label
  link: "font-medium text-(--navy) underline underline-offset-2",
  card: "rounded-lg border border-(--line) bg-white",
  pad: "p-4.5", // the space inside cards
  heading: "text-base font-semibold",
  subtle: "text-xs text-(--muted)", // second line inside a table cell
};
