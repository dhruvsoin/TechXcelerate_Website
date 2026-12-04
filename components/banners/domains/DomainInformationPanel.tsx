import { memo, type CSSProperties } from "react";
import { SEVEN_BANNERS } from "@/content/seven-banners";
import { DomainSymbol } from "./DomainSymbol";
import MedievalDivider from "./MedievalDivider";

/**
 * The single shared tapestry. All seven texts are stacked in one grid cell, so it is always as
 * tall as the longest of them: opening or switching a domain can never move anything.
 */
function DomainInformationPanel({ open, shown }: { open: boolean; shown: number }) {
  return (
    <div id="sd-panel" className="sd-panel" data-open={open} role="region" aria-label="Domain details" aria-live="polite">
      <span className="sd-panel-art" aria-hidden="true">
        {SEVEN_BANNERS.map((spec, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={spec.id} src={spec.panelArt} alt="" width={1971} height={362} loading="lazy" draggable={false} data-on={i === shown} />
        ))}
      </span>
      <div className="sd-panel-stack">
        {SEVEN_BANNERS.map((spec, i) => (
          <div key={spec.id} className="sd-panel-page" data-on={open && i === shown} aria-hidden={!(open && i === shown)} style={{ "--accent": spec.accentHex } as CSSProperties}>
            <div className="sd-panel-head">
              <DomainSymbol id={spec.id} className="sd-panel-symbol" />
              <span className="sd-panel-bar" aria-hidden="true" />
              <h3 className="sd-panel-title">{spec.name}</h3>
            </div>
            <MedievalDivider className="sd-panel-rule" />
            <p className="sd-panel-text">{spec.panelDescription}</p>
          </div>
        ))}
      </div>
      <span className="sd-panel-seals" aria-hidden="true">
        {SEVEN_BANNERS.map((spec, i) => (
          <span key={spec.id} data-on={i === shown}><DomainSymbol id={spec.id} /></span>
        ))}
      </span>
    </div>
  );
}

export default memo(DomainInformationPanel);
