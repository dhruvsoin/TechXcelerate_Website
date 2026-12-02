import { LETTERS, SWASHES, WORDMARK_VIEWBOX } from "./wordmark-paths";
import { LETTER_PATHS, SWASH_PATHS } from "./wordmark-letters";

/**
 * Antique-copper wordmark: a rendered picture of the metalwork, with unfiltered SVG layers on top for
 * the gold writing intro and the travelling light reflection.
 */
const [VX, VY, VW, VH] = WORDMARK_VIEWBOX;
const VB = `${VX} ${VY} ${VW} ${VH}`;

const C = {
  champagne: "#F5D8B0",
  copper: "#D49560",
  bronze: "#A66A3F",
  burnished: "#B87333",
  deep: "#56321F",
  teal: "#326C68",
  verdigris: "#244E4B",
  engraved: "#201B17",
};

export function Wordmark({ title, idPrefix = "wm" }: { title: string; idPrefix?: string }) {
  const id = idPrefix;
  return (
    <span className="wordmark" role="img" aria-label={title}>
      {/* The finished copper title, pre-rendered. As a live SVG with its engraving, hammering and bevel
          filters it was recalculated again and again and was the main cause of lag on integrated graphics.
          The picture has 8% / 20% of room around the title for the soft shadow (see .wordmark-base). */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/hero/wordmark.webp" alt="" aria-hidden="true" className="wordmark-base" width={2320} height={542} fetchPriority="high" draggable={false} />

      {/* Ink & gild intro: the title is written in gold from left to right, then the full copper wordmark
          underneath fades in and this copy fades away. The two wrappers slide in opposite directions, so
          the letters stay still while the visible window opens. Only transforms and opacity move, which
          keeps it running from first paint even while the page's scripts are still starting up. */}
      <span className="wordmark-wipe" aria-hidden="true">
        <span className="wordmark-wipe-counter">
          <span className="wordmark-wipe-box">
            <svg viewBox={VB} className="wordmark-ink" focusable="false">
              <defs>
                <linearGradient id={`${id}-gilt`} gradientUnits="userSpaceOnUse" x1="0" y1={VY + VH * 0.12} x2="0" y2={VY + VH * 0.86}>
                  <stop offset="0" stopColor="#FFE3B8" />
                  <stop offset="0.25" stopColor="#E9B97A" />
                  <stop offset="0.5" stopColor={C.burnished} />
                  <stop offset="0.75" stopColor="#E3A465" />
                  <stop offset="1" stopColor={C.deep} />
                </linearGradient>
              </defs>
              {LETTER_PATHS.map((d, i) => (
                <path key={`l${i}`} d={d} fill={`url(#${id}-gilt)`} className="wordmark-ink-stroke" />
              ))}
              {SWASH_PATHS.map((s, j) => (
                <path key={`s${j}`} d={s.d} fill={`url(#${id}-gilt)`} className="wordmark-ink-stroke" />
              ))}
            </svg>
          </span>
        </span>
      </span>

      {/* Travelling reflection, kept unfiltered so it animates cheaply */}
      <svg viewBox={VB} className="wordmark-sheen" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff4e0" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff4e0" stopOpacity="0.55" />
            <stop offset="1" stopColor="#fff4e0" stopOpacity="0" />
          </linearGradient>
          <clipPath id={`${id}-sheen-clip`}>
            <path d={LETTERS} />
            <path d={SWASHES} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id}-sheen-clip)`}>
          <rect className="wordmark-sheen-bar" x={VX - VW * 0.25} y={VY} width={VW * 0.16} height={VH} fill={`url(#${id}-sheen)`} />
        </g>
      </svg>
    </span>
  );
}

/** Symmetrical copper divider with botanical flourishes and a leaf emblem. */
export function WordmarkDivider({ idPrefix = "wd" }: { idPrefix?: string } = {}) {
  const half = (s: 1 | -1) => {
    const X = (x: number) => 500 + s * x;
    return (
      <g key={s}>
        {/* long tapered line */}
        <path d={`M${X(44)} 28.6 L${X(470)} 30 L${X(44)} 31.4 Z`} fill={`url(#${idPrefix}-metal)`} />
        {/* nodes along the line */}
        <path d={`M${X(200)} 30 l${s * 7} -4 l${s * 7} 4 l${-s * 7} 4 Z`} fill={`url(#${idPrefix}-metal)`} />
        <path d={`M${X(330)} 30 l${s * 5} -3 l${s * 5} 3 l${-s * 5} 3 Z`} fill={`url(#${idPrefix}-metal)`} />
        {/* botanical curls near the centre */}
        <path
          d={`M${X(26)} 30 C${X(40)} 18, ${X(62)} 16, ${X(78)} 24 C${X(90)} 30, ${X(104)} 30, ${X(116)} 26`}
          fill="none"
          stroke={`url(#${idPrefix}-metal)`}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path d={`M${X(78)} 24 c${s * -6} -8 ${s * -2} -16 ${s * 6} -14 c${s * 6} 2 ${s * 5} 9 ${s * -1} 9`} fill="none" stroke={`url(#${idPrefix}-metal)`} strokeWidth="1.3" />
        <path d={`M${X(26)} 30 C${X(40)} 42, ${X(60)} 44, ${X(72)} 37`} fill="none" stroke={`url(#${idPrefix}-metal)`} strokeWidth="1.2" strokeLinecap="round" />
        <path d={`M${X(96)} 29 q${s * 8} -9 ${s * 16} -2 q${s * -8} 7 ${s * -16} 2 Z`} fill="#326C68" stroke={`url(#${idPrefix}-metal)`} strokeWidth="0.8" />
      </g>
    );
  };
  return (
    <svg viewBox="0 0 1000 60" className="wordmark-divider" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${idPrefix}-metal`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F5D8B0" />
          <stop offset="0.45" stopColor="#D49560" />
          <stop offset="0.75" stopColor="#B87333" />
          <stop offset="1" stopColor="#56321F" />
        </linearGradient>
        <filter id={`${idPrefix}-shadow`} x="-5%" y="-50%" width="110%" height="200%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="2.5" />
          <feOffset dy="2.5" result="s" />
          <feFlood floodColor="#06070a" floodOpacity="0.7" />
          <feComposite in2="s" operator="in" />
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#${idPrefix}-shadow)`} className="wordmark-divider-lines">
        {half(1)}
        {half(-1)}
      </g>
      <g filter={`url(#${idPrefix}-shadow)`} className="wordmark-divider-emblem">
        {/* leaf emblem inside a diamond frame */}
        <path d="M500 6 L522 30 L500 54 L478 30 Z" fill="none" stroke={`url(#${idPrefix}-metal)`} strokeWidth="2" />
        <path d="M500 12 C512 20, 512 40, 500 48 C488 40, 488 20, 500 12 Z" fill={`url(#${idPrefix}-metal)`} />
        <path d="M500 18 C506 24, 506 36, 500 42 C494 36, 494 24, 500 18 Z" fill="#244E4B" />
        <path d="M500 19 L500 41" stroke="#F5D8B0" strokeWidth="0.9" strokeOpacity="0.8" />
        <circle cx="470" cy="30" r="2.4" fill={`url(#${idPrefix}-metal)`} />
        <circle cx="530" cy="30" r="2.4" fill={`url(#${idPrefix}-metal)`} />
      </g>
    </svg>
  );
}
