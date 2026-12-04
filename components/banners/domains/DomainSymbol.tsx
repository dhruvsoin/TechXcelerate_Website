import type { BannerDomainId } from "@/content/seven-banners";

const METAL = "url(#sd-metal)";

/** Shared aged-bronze gradient. Rendered once; every symbol on the desktop chamber points at it. */
export function SymbolMetal() {
  return (
    <svg width="0" height="0" aria-hidden="true" className="sd-defs">
      <defs>
        {/* user-space units, so perfectly straight strokes still receive the gradient */}
        <linearGradient id="sd-metal" x1="20" y1="0" x2="70" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#e0c79a" />
          <stop offset="0.32" stopColor="#b58f5e" />
          <stop offset="0.52" stopColor="#d6ba8a" />
          <stop offset="0.76" stopColor="#8a673e" />
          <stop offset="1" stopColor="#b99668" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const cube = (x: number, y: number, r: number) =>
  `M${x} ${y - r}L${x + r * 0.9} ${y - r * 0.5}V${y + r * 0.5}L${x} ${y + r}L${x - r * 0.9} ${y + r * 0.5}V${y - r * 0.5}Z` +
  `M${x - r * 0.9} ${y - r * 0.5}L${x} ${y}L${x + r * 0.9} ${y - r * 0.5}M${x} ${y}V${y + r}`;

const dots = (list: [number, number][], r = 3.4) =>
  list.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="none" strokeWidth="2.6" />);

function Glyph({ id }: { id: BannerDomainId }) {
  switch (id) {
    case "ai-ml":
      return (
        <>
          <path d="M50 12C42 4 28 8 27 19C16 19 10 29 15 37C6 43 8 57 19 60C18 70 28 76 37 72M50 12C58 4 72 8 73 19C84 19 90 29 85 37C94 43 92 57 81 60C82 70 72 76 63 72" />
          <path d="M50 12V84M50 36L39 28H31M50 36L61 28H69M50 51L38 45L27 47M50 51L62 45L73 47M50 65L40 59L32 63M50 65L60 59L68 63" strokeWidth="3.4" />
          {dots([[28, 28], [72, 28], [24, 47.5], [76, 47.5], [29, 64.5], [71, 64.5]])}
          {dots([[50, 89]], 5)}
        </>
      );
    case "data-science":
      return (
        <>
          <path d="M12 64H25V90H12ZM32 53H45V90H32ZM52 58H65V90H52ZM72 40H85V90H72Z" fill={METAL} fillOpacity="0.72" strokeWidth="1.6" />
          <path d="M19 45L36 27L55 35L82 11" />
          {[[17, 47], [37, 27], [56, 36], [83, 11]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5.4" fill={METAL} strokeWidth="1.4" />)}
        </>
      );
    case "cyber-security":
      return (
        <>
          <path d="M50 6C62 14 74 17 86 17C87 52 78 78 50 94C22 78 13 52 14 17C26 17 38 14 50 6Z" strokeWidth="4.6" />
          <path d="M40 48V39C40 25 60 25 60 39V48" strokeWidth="4.4" />
          <path d="M33 48H67V73H33ZM50 55.5a4 4 0 0 1 2 7.5l1.4 5h-6.8l1.4-5a4 4 0 0 1 2-7.500Z" fill={METAL} fillRule="evenodd" strokeWidth="1.5" />
        </>
      );
    case "cloud-computing":
      return (
        <>
          <path d="M26 50C13 51 9 32 25 29C23 12 47 5 55 19C62 9 80 14 77 29C92 29 93 50 77 50Z" strokeWidth="4.6" />
          <path d="M50 50V68M19 68V60H81V68" strokeWidth="3.2" />
          {[8, 39, 70].map((x) => (
            <g key={x}>
              <path d={`M${x} 68H${x + 22}V76H${x}ZM${x} 80H${x + 22}V88H${x}Z`} fill={METAL} fillOpacity="0.78" strokeWidth="1.5" />
              <path d={`M${x + 5} 72H${x + 12}M${x + 5} 84H${x + 12}`} stroke="#33220f" strokeWidth="1.8" />
            </g>
          ))}
        </>
      );
    case "animation-game-design":
      return (
        <>
          <path d={cube(50, 22, 17)} strokeWidth="3.4" />
          <path d="M29 52C39 50 41 57 50 57S61 50 71 52C86 55 96 82 87 89C79 94 71 78 63 76H37C29 78 21 94 13 89C4 82 14 55 29 52Z" strokeWidth="4.4" />
          <path d="M27 60V72M21 66H33" strokeWidth="4" />
          {[[73, 60], [67, 66], [79, 66], [73, 72]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.7" fill={METAL} stroke="none" />)}
        </>
      );
    case "quantum-computing":
      return (
        <>
          {[0, 60, 120].map((a) => <ellipse key={a} cx="50" cy="50" rx="44" ry="16.5" fill="none" strokeWidth="3.6" transform={`rotate(${a + 90} 50 50)`} />)}
          <circle cx="50" cy="50" r="8" fill={METAL} strokeWidth="1.5" />
          <circle cx="50" cy="50" r="2" fill="#3a2712" stroke="none" />
        </>
      );
    case "blockchain":
      return (
        <>
          <path d={cube(50, 25, 19)} strokeWidth="3.6" />
          <path d={cube(27, 66, 19)} strokeWidth="3.6" />
          <path d={cube(73, 66, 19)} strokeWidth="3.6" />
          <path d="M42 84L50 92L58 84M50 92V96" strokeWidth="3" />
        </>
      );
  }
}

export function DomainSymbol({ id, className }: { id: BannerDomainId; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className} fill="none" stroke={METAL} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <Glyph id={id} />
    </svg>
  );
}
