"use client";

import { useId } from "react";

/**
 * High-resolution antique-gold SVG replacement for the circular university seal
 * positioned cleanly over the upper-left emblem circle (cx = 28.96%, cy = 20.05%).
 * Preserves exact symbols and proportions (graduation cap, sunrise rays, open book,
 * "LIGHT & PROSPERITY" motto, olive sprigs, stars, and legible university name)
 * while replacing distorted AI lettering inside the painted artwork.
 */
export default function UniversityCrest({ className = "" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const gradId = `${uid}-gold`;
  const rimId = `${uid}-rim`;
  const topArc = `${uid}-top-arc`;
  const botLeftArc = `${uid}-bot-left-arc`;
  const botRightArc = `${uid}-bot-right-arc`;

  return (
    <div
      className={`college-crest ${className}`}
      aria-label="Official Crest of Kristu Jayanti (Deemed to be University) — Light & Prosperity"
    >
      <svg viewBox="0 0 240 240" className="h-full w-full block select-none">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff0bd" />
            <stop offset="32%" stopColor="#dfb661" />
            <stop offset="68%" stopColor="#b98332" />
            <stop offset="100%" stopColor="#f5d68a" />
          </linearGradient>
          <linearGradient id={rimId} x1="15%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor="#ffeeb8" />
            <stop offset="45%" stopColor="#c89441" />
            <stop offset="100%" stopColor="#85581b" />
          </linearGradient>
          {/* Top circular text baseline (radius 86 centered at 120,120) */}
          <path id={topArc} d="M 32,120 A 88,88 0 0,1 208,120" fill="none" />
          {/* Bottom left & right circular arcs reading upright left-to-right */}
          <path id={botLeftArc} d="M 33,132 A 89,89 0 0,0 107,208" fill="none" />
          <path id={botRightArc} d="M 133,208 A 89,89 0 0,0 207,132" fill="none" />
        </defs>

        {/* Deep obsidian medallion backing seamlessly covers distorted seal pixels */}
        <circle cx="120" cy="120" r="117" fill="#070a10" />

        {/* Concentric engraved antique-gold rings */}
        <circle cx="120" cy="120" r="114.5" fill="none" stroke={`url(#${rimId})`} strokeWidth="4.2" />
        <circle cx="120" cy="120" r="108" fill="none" stroke={`url(#${gradId})`} strokeWidth="1.6" strokeOpacity="0.9" />
        <circle cx="120" cy="120" r="73.5" fill="none" stroke={`url(#${gradId})`} strokeWidth="2.1" />
        <circle cx="120" cy="120" r="69.5" fill="none" stroke={`url(#${rimId})`} strokeWidth="0.9" strokeOpacity="0.65" />

        {/* Quadrant 5-point divider stars at 9, 3, and 6 o'clock */}
        {[
          [27, 121],
          [213, 121],
          [120, 212],
        ].map(([sx, sy], idx) => (
          <path
            key={idx}
            d="M0,-6 L1.7,-1.9 L6,-1.9 L2.5,0.8 L3.8,5.2 L0,2.5 L-3.8,5.2 L-2.5,0.8 L-6,-1.9 L-1.7,-1.9 Z"
            transform={`translate(${sx} ${sy}) scale(1.02)`}
            fill={`url(#${gradId})`}
          />
        ))}

        {/* Crisp legible curved lettering along the seal track */}
        <text
          fill={`url(#${gradId})`}
          fontSize="17.2"
          fontWeight="700"
          letterSpacing="3.4"
          style={{ fontFamily: "var(--font-cinzel), serif" }}
        >
          <textPath href={`#${topArc}`} startOffset="50%" textAnchor="middle">
            KRISTU JAYANTI
          </textPath>
        </text>
        <text
          fill={`url(#${gradId})`}
          fontSize="12.6"
          fontWeight="600"
          letterSpacing="1.8"
          style={{ fontFamily: "var(--font-cinzel), serif" }}
        >
          <textPath href={`#${botLeftArc}`} startOffset="50%" textAnchor="middle">
            DEEMED TO BE
          </textPath>
        </text>
        <text
          fill={`url(#${gradId})`}
          fontSize="13.2"
          fontWeight="600"
          letterSpacing="2.1"
          style={{ fontFamily: "var(--font-cinzel), serif" }}
        >
          <textPath href={`#${botRightArc}`} startOffset="50%" textAnchor="middle">
            UNIVERSITY
          </textPath>
        </text>

        {/* Dawn sunrise rays in upper-right quadrant (clipped cleanly to inner medallion r=69) */}
        <g stroke={`url(#${gradId})`} strokeLinecap="round" strokeWidth="3.2" opacity="0.92">
          <line x1="126" y1="84" x2="126" y2="52" />
          <line x1="133" y1="86" x2="143" y2="56" />
          <line x1="139" y1="90" x2="158" y2="65" />
          <line x1="143" y1="96" x2="170" y2="79" />
          <line x1="145" y1="103" x2="178" y2="96" />
          <line x1="145" y1="110" x2="180" y2="112" />
        </g>

        {/* Central graduation cap (mortarboard) */}
        <g fill={`url(#${gradId})`} stroke="#070a10" strokeWidth="0.8">
          <polygon points="120,83 144,92 120,101 96,92" />
          <path d="M106,96 L106,105 C115,109 125,109 134,105 L134,96 L120,101 Z" />
          <line x1="141" y1="93" x2="141" y2="107" stroke={`url(#${gradId})`} strokeWidth="1.7" />
          <circle cx="141" cy="108" r="2.1" fill={`url(#${gradId})`} stroke="none" />
        </g>

        {/* Open illuminated manuscript book */}
        <g fill={`url(#${gradId})`}>
          <path d="M118.5,116 C106,112 91,113 79,117 L71,138 C86,133 103,133 118.5,139 Z" />
          <path d="M121.5,116 C134,112 149,113 161,117 L169,138 C154,133 137,133 121.5,139 Z" />
          <path
            d="M68,140.5 C86,134.5 104,135 120,142 C136,135 154,134.5 172,140.5"
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>

        {/* Motto text beneath the open book */}
        <text
          x="120"
          y="157"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontSize="8.8"
          fontWeight="600"
          letterSpacing="1.2"
          style={{ fontFamily: "var(--font-cinzel), serif" }}
        >
          LIGHT &amp; PROSPERITY
        </text>

        {/* Symmetrical golden laurel / olive sprigs in lower inner arc */}
        <g fill={`url(#${gradId})`}>
          <path
            d="M78,162 Q94,179 116,181 M162,162 Q146,179 124,181"
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Left leaves */}
          {[
            [82, 165, -40],
            [89, 171, -30],
            [97, 175, -18],
            [106, 178, -8],
            [85, 160, 22],
            [93, 166, 30],
            [102, 170, 38],
            [110, 173, 45],
          ].map(([lx, ly, rot], idx) => (
            <ellipse
              key={`l-${idx}`}
              cx={lx}
              cy={ly}
              rx="4.8"
              ry="2.1"
              transform={`rotate(${rot} ${lx} ${ly})`}
            />
          ))}
          {/* Right leaves */}
          {[
            [158, 165, 40],
            [151, 171, 30],
            [143, 175, 18],
            [134, 178, 8],
            [155, 160, -22],
            [147, 166, -30],
            [138, 170, -38],
            [130, 173, -45],
          ].map(([rx, ry, rot], idx) => (
            <ellipse
              key={`r-${idx}`}
              cx={rx}
              cy={ry}
              rx="4.8"
              ry="2.1"
              transform={`rotate(${rot} ${rx} ${ry})`}
            />
          ))}
        </g>
      </svg>
      <span className="college-crest-glint" aria-hidden="true" />
    </div>
  );
}
