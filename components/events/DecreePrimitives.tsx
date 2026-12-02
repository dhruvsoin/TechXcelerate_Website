"use client";

import type { ReactNode } from "react";

const ROMAN_NUMERALS: Array<[number, string]> = [
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];

/** Convert a positive integer into uppercase Roman numerals for royal decrees. */
export function toRoman(value: number): string {
  if (!Number.isFinite(value) || value < 1) return "I";
  let remaining = Math.floor(value);
  let result = "";
  for (const [num, glyph] of ROMAN_NUMERALS) {
    while (remaining >= num) {
      result += glyph;
      remaining -= num;
    }
  }
  return result || String(value);
}

/** Small heraldic crown and botanical laurel crest displayed above the decree title. */
export function RoyalCrest({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col items-center gap-2 ${className}`} aria-hidden="true">
      <svg
        width="74"
        height="42"
        viewBox="0 0 74 42"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-[#98702D]"
      >
        <path
          d="M19 31L13 15L26 22L37 8L48 22L61 15L55 31H19Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
          fill="#98702D"
          fillOpacity="0.14"
        />
        <circle cx="37" cy="5.5" r="2.2" fill="#651E24" stroke="currentColor" strokeWidth="1" />
        <circle cx="12.5" cy="12.5" r="1.7" fill="currentColor" />
        <circle cx="61.5" cy="12.5" r="1.7" fill="currentColor" />
        <path d="M18 34.5H56" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <path
          d="M4 36.5C11 36.5 14 33 17 31M70 36.5C63 36.5 60 33 57 31"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <circle cx="37" cy="24.5" r="2.1" fill="#651E24" />
      </svg>
    </div>
  );
}

/** Center-outward antique gold ornamental divider between decree sections. */
export function DecreeDivider({ className = "" }: { className?: string }) {
  return (
    <div
      className={`my-9 sm:my-11 flex items-center justify-center gap-3 sm:gap-4 ${className}`}
      aria-hidden="true"
    >
      <div className="decree-divider-line flex-1 max-w-[16rem]" data-decree="divider-line" />
      <svg
        width="36"
        height="16"
        viewBox="0 0 36 16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 text-[#98702D]"
        data-decree="divider-emblem"
      >
        <path d="M2 8H11M25 8H34" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
        <path
          d="M18 2L23 8L18 14L13 8L18 2Z"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="#98702D"
          fillOpacity="0.18"
        />
        <circle cx="18" cy="8" r="1.6" fill="#651E24" />
      </svg>
      <div className="decree-divider-line flex-1 max-w-[16rem]" data-decree="divider-line" />
    </div>
  );
}

/** Section heading with subtle medieval scrollwork flourishes and optional eyebrow. */
export function DecreeSectionHeader({
  eyebrow,
  title,
  centered = false,
}: {
  eyebrow?: string;
  title: string;
  centered?: boolean;
}) {
  return (
    <div className={`mb-5 sm:mb-6 ${centered ? "text-center" : ""}`}>
      {eyebrow && (
        <p className="decree-kicker text-[0.68rem] sm:text-xs font-semibold mb-1.5">
          {eyebrow}
        </p>
      )}
      <div
        className={`flex items-center gap-3 ${centered ? "justify-center" : "justify-start"}`}
      >
        <svg
          width="24"
          height="12"
          viewBox="0 0 24 12"
          fill="none"
          aria-hidden="true"
          className="shrink-0 text-[#98702D]"
        >
          <path
            d="M1 6H15M18 3L21 6L18 9L15 6L18 3Z"
            stroke="currentColor"
            strokeWidth="1.15"
          />
        </svg>
        <h2 className="decree-heading-ink">
          {title}
        </h2>
        <svg
          width="24"
          height="12"
          viewBox="0 0 24 12"
          fill="none"
          aria-hidden="true"
          className="shrink-0 text-[#98702D] scale-x-[-1]"
        >
          <path
            d="M1 6H15M18 3L21 6L18 9L15 6L18 3Z"
            stroke="currentColor"
            strokeWidth="1.15"
          />
        </svg>
      </div>
    </div>
  );
}

/** Royal wax seal emblem paired with burgundy seal button styling. */
export function WaxSealButton({
  onClick,
  children,
  size = "md",
  className = "",
}: {
  onClick: () => void;
  children: ReactNode;
  size?: "md" | "lg";
  className?: string;
}) {
  const paddingClass =
    size === "lg"
      ? "px-7 py-3.5 rounded-full"
      : "px-6 py-3 rounded-full";

  return (
    <button
      type="button"
      onClick={onClick}
      data-decree="seal"
      className={`decree-seal-btn ${paddingClass} ${className}`}
    >
      <span
        className="inline-flex items-center justify-center w-6 h-6 rounded-full border border-[#e6cf9c]/55 bg-[#4a1318]/75 shrink-0"
        aria-hidden="true"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path
            d="M2.5 8.5L1.8 4.2L4.2 5.8L6 2.5L7.8 5.8L10.2 4.2L9.5 8.5H2.5Z"
            stroke="#e6cf9c"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span>{children}</span>
    </button>
  );
}

/** Corner filigree marks shown inside the responsive frame on narrow screens. */
export function MobileBorderCorners() {
  const cornerPositions = [
    "top-2.5 left-2.5",
    "top-2.5 right-2.5 scale-x-[-1]",
    "bottom-2.5 left-2.5 scale-y-[-1]",
    "bottom-2.5 right-2.5 scale-[-1]",
  ];

  return (
    <>
      {cornerPositions.map((pos, index) => (
        <svg
          key={index}
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className={`pointer-events-none absolute ${pos} text-[#98702D]/75`}
        >
          <path
            d="M2 20V5C2 3.34315 3.34315 2 5 2H20"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M5 12C5 8 8 5 12 5"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <circle cx="5.5" cy="5.5" r="1.4" fill="currentColor" />
        </svg>
      ))}
    </>
  );
}
