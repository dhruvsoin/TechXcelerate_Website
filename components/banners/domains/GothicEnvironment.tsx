import { memo, type CSSProperties } from "react";
import Wave from "@/components/fx/Wave";

/** x, y and delay of each mote, as fractions of the chamber (fixed, so server and browser agree) */
const DUST: [number, number, number][] = [
  [11, 24, 0], [23, 61, 7], [34, 15, 3], [46, 70, 11], [58, 29, 5], [66, 55, 13], [77, 19, 9], [88, 47, 2], [93, 66, 15], [6, 52, 12],
];
const EMBERS = [0, 1, 2, 3, 4];
const vars = (o: Record<string, string | number>) => o as CSSProperties;

function FireBrazier({ side }: { side: "l" | "r" }) {
  return (
    <div className={`sd-brazier is-${side}`}>
      <span className="sd-fireglow" />
      <span className="sd-flame is-a" />
      <span className="sd-flame is-b" />
      {EMBERS.map((i) => <span key={i} className="sd-ember" style={vars({ "--e": i })} />)}
      <span className="sd-floorglow" />
    </div>
  );
}

/** The engraved dais and compass star that fill the foot of the chamber. */
function CompassPlatform() {
  const star = "M0 -92L11 -22L46 -46L22 -11L150 0L22 11L46 46L11 22L0 92L-11 22L-46 46L-22 11L-150 0L-22 -11L-46 -46L-11 -22Z";
  return (
    <svg className="sd-compass" viewBox="-400 -105 800 210" aria-hidden="true">
      <g fill="none" stroke="#59432a">
        <ellipse rx="396" ry="100" strokeWidth="2.4" opacity="0.55" />
        <ellipse rx="372" ry="92" strokeWidth="1" opacity="0.4" />
        <ellipse rx="372" ry="92" strokeWidth="9" strokeDasharray="1.4 26" opacity="0.4" />
        <ellipse rx="268" ry="66" strokeWidth="1.6" opacity="0.6" />
        <ellipse rx="176" ry="43" strokeWidth="1" opacity="0.55" />
      </g>
      <g transform="scale(1 0.62)">
        <path d={star} fill="#241a10" stroke="#80623b" strokeWidth="1.6" />
        <path d="M0 -92L11 -22L0 0ZM150 0L22 11L0 0ZM0 92L-11 22L0 0ZM-150 0L-22 -11L0 0Z" fill="#80623b" opacity="0.75" />
        <circle r="13" fill="#100c08" stroke="#a5834f" strokeWidth="1.8" />
      </g>
      <ellipse className="sd-compass-glint" rx="150" ry="42" fill="url(#sd-compass-light)" />
      <defs>
        <radialGradient id="sd-compass-light">
          <stop offset="0" stopColor="#c8945a" stopOpacity="0.4" />
          <stop offset="1" stopColor="#c8945a" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/** Everything behind the banners. Nothing here follows the mouse or the scroll position. */
function GothicEnvironment() {
  return (
    <div className="sd-env" aria-hidden="true">
      <span className="sd-vault" />
      <span className="sd-window" />
      <span className="sd-moonbeams" />
      <span className="sd-fog is-behind"><i /></span>
      <span className="sd-side is-l"><span className="sd-flag wc"><Wave /></span></span>
      <span className="sd-side is-r"><span className="sd-flag wc"><Wave /></span></span>
      <span className="sd-ivy is-l" />
      <span className="sd-ivy is-r" />
      <CompassPlatform />
      <FireBrazier side="l" />
      <FireBrazier side="r" />
      <span className="sd-fog is-floor"><i /></span>
      <span className="sd-dust">
        {DUST.map(([x, y, d]) => <i key={`${x}-${y}`} style={vars({ left: `${x}%`, top: `${y}%`, "--d": `${-d}s` })} />)}
      </span>
    </div>
  );
}

export default memo(GothicEnvironment);
