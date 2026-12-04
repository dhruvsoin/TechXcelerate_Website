import type { CSSProperties } from "react";
import "./raven.css";

/**
 * The raven above the Schedule plaque, built from layers so it can look about, blink, flick its tail
 * and ruffle its wing. It moves by itself on long, uneven cycles; nothing follows the pointer.
 * `cut` picks the drawing: "d" for the wide hall, "p" for the narrow one.
 */
export default function Raven({ cut, style }: { cut: "d" | "p"; style?: CSSProperties }) {
  return (
    <span className={`raven is-${cut}`} style={style} aria-hidden="true">
      <span className="raven-hop">
        <span className="raven-tail raven-layer" />
        <span className="raven-breath">
          <span className="raven-torso raven-layer" />
          <span className="raven-wing raven-layer" />
          <span className="raven-head raven-layer">
            <span className="raven-lid" />
          </span>
        </span>
      </span>
    </span>
  );
}
