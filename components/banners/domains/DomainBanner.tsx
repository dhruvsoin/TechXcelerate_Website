import { memo, type CSSProperties } from "react";
import type { SevenBannerSpec } from "@/content/seven-banners";
import { DomainSymbol } from "./DomainSymbol";
import MedievalDivider from "./MedievalDivider";

export interface DomainBannerProps {
  spec: SevenBannerSpec;
  index: number;
  /** Lit: hovered, keyboard-focused or chosen */
  active: boolean;
  selected: boolean;
  onHover: (index: number) => void;
  onLeave: () => void;
  onFocusKey: (index: number) => void;
  onBlur: () => void;
  onToggle: (index: number) => void;
}

/**
 * One hanging banner. Its box never changes size: lighting it up only cross-fades layers
 * that already occupy their place, including the room reserved for the name.
 */
function DomainBanner({ spec, index, active, selected, onHover, onLeave, onFocusKey, onBlur, onToggle }: DomainBannerProps) {
  return (
    <div className="sd-cell" style={{ "--i": index, "--velvet": spec.velvetHex, "--accent": spec.accentHex } as CSSProperties}>
      <span className="sd-rod" aria-hidden="true"><i /></span>
      <button
        type="button"
        className="sd-banner"
        data-banner-id={spec.id}
        data-active={active}
        aria-label={spec.name}
        aria-pressed={selected}
        aria-expanded={active}
        aria-controls="sd-panel"
        onPointerEnter={(e) => e.pointerType !== "touch" && onHover(index)}
        onPointerLeave={(e) => e.pointerType !== "touch" && onLeave()}
        // only keyboard focus previews a domain; a mouse click must not keep one open after deselecting
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && onFocusKey(index)}
        onBlur={onBlur}
        onClick={() => onToggle(index)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="sd-cloth" src={spec.bannerArt} alt="" width={400} height={1008} loading="lazy" draggable={false} />
        <span className="sd-folds is-a" aria-hidden="true" />
        <span className="sd-folds is-b" aria-hidden="true" />
        <span className="sd-glint" aria-hidden="true" />
        <span className="sd-lit" aria-hidden="true" />
        <span className="sd-halo" aria-hidden="true" />
        <DomainSymbol id={spec.id} className="sd-symbol" />
        <span className="sd-name" aria-hidden="true">
          <span>{spec.name}</span>
        </span>
        <MedievalDivider className="sd-name-rule" jewels={1} />
      </button>
    </div>
  );
}

export default memo(DomainBanner);
