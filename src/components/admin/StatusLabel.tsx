const tones = {
  green: "bg-green-100 text-green-800", // handled, answered
  amber: "bg-amber-100 text-amber-800", // new, open
  grey: "bg-gray-100 text-gray-600", // no
};

// A small rounded word. The colour only supports the word; it never replaces it.
export function StatusLabel({ tone, children }: { tone: keyof typeof tones; children: React.ReactNode }) {
  return (
    <span className={`${tones[tone]} inline-block whitespace-nowrap rounded px-2 text-xs font-medium leading-5`}>
      {children}
    </span>
  );
}
