import type { CSSProperties } from "react";
import "./contact-ambience.css";

/** Pixel coordinates on the 1440×810 view of the painted Contact scene. */
function spot(x: number, y: number, w: number, h: number): CSSProperties {
  const p = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`;
  return { left: p(x - w / 2, 1440), top: p(y - h / 2, 810), width: p(w, 1440), height: p(h, 810) };
}

/** Lamps in the castle windows. */
const WINDOWS: readonly (readonly [number, number])[] = [
  [1340, 155], [1370, 178], [1342, 182], [1282, 195], [1270, 202], [1318, 190], [1392, 168], [1370, 365], [1355, 360], [1398, 352],
];

/**
 * Living light and weather over the painted Contact scene (wide screens). The picture itself, the
 * banners and the words never move, and nothing follows the pointer.
 */
export default function ContactAmbience() {
  return (
    <div className="contact-live" aria-hidden="true">
      <div className="cl-plane">
        <span className="cl-moon" style={spot(1337, 78, 330, 330)} />
        <span className="cl-cloud" style={spot(1250, 120, 520, 150)} />
        <span className="cl-cloud is-far" style={spot(560, 345, 520, 140)} />
        {WINDOWS.map(([x, y], n) => <span className="cl-window" key={`${x}-${y}`} style={{ ...spot(x, y, 9, 11), "--n": n } as CSSProperties} />)}
        <span className="cl-fall" style={spot(1272, 297, 22, 76)}><i /></span>
        <span className="cl-mist" style={spot(1270, 375, 420, 110)} />
        <span className="cl-mist is-low" style={spot(1230, 500, 460, 130)} />
        <span className="cl-mist is-valley" style={spot(720, 560, 560, 130)} />
        <span className="cl-eye" style={spot(305, 65, 26, 20)} />
        <span className="cl-sheen" style={spot(440, 207, 400, 14)} />
        <span className="cl-sheen is-late" style={spot(996, 207, 400, 14)} />
        <span className="cl-seal" style={spot(703, 745, 150, 100)} />
      </div>
    </div>
  );
}
