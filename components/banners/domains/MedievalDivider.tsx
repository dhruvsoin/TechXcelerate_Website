/** A thin tapering rule with small diamonds at its centre. */
export default function MedievalDivider({ className = "", jewels = 3 }: { className?: string; jewels?: 1 | 3 }) {
  return (
    <span aria-hidden="true" className={`sd-divider ${className}`}>
      <i />
      <svg viewBox="0 0 60 16" fill="none" stroke="currentColor" strokeWidth="1.2">
        <path d="M30 2L36 8L30 14L24 8Z" />
        <path d="M30 6L32 8L30 10L28 8Z" fill="currentColor" />
        {jewels === 3 && <path d="M14 5L17 8L14 11L11 8ZM46 5L49 8L46 11L43 8Z" fill="currentColor" />}
      </svg>
      <i />
    </span>
  );
}
