// Shared Tailwind class names, so buttons, inputs, links and cards look the same everywhere.
// Spacing follows an 8px scale: 2 = 8px, 4 = 16px, 6 = 24px, 8 = 32px.

const buttonBase =
  "inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-md border font-medium";
const quiet = "border-(--line) bg-white text-(--text) hover:bg-(--bg)";

export const styles = {
  button: `${buttonBase} ${quiet} h-8 px-4`,
  smallButton: `${buttonBase} ${quiet} h-6 px-2 text-xs`,
  primaryButton: `${buttonBase} h-8 border-(--navy) bg-(--navy) px-4 text-white`,
  // Inputs use the darker grey border so their edges are easy to see.
  input: "h-8 rounded-md border border-(--muted) bg-white px-2",
  field: "flex flex-col gap-1 text-xs font-medium text-(--muted)", // a visible label above its box
  fieldControl: "text-sm font-normal text-(--text)", // the box inside such a label
  link: "font-medium text-(--navy) underline underline-offset-2",
  card: "rounded-lg border border-(--line) bg-white",
  heading: "text-base font-semibold",
  subtle: "text-xs text-(--muted)", // second line inside a table cell
};
