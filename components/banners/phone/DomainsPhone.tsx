"use client";

import SilverSweep from "@/components/scroll/SilverSweep";
import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { SEVEN_BANNERS, type BannerDomainId } from "@/content/seven-banners";
import { DomainSymbol } from "@/components/banners/domains/DomainSymbol";
import { Embers, Fire, Motes, Rule, at } from "@/components/mobile/SceneBits";
import { useScene } from "@/components/mobile/useScene";
import "./domains-phone.css";

const ART = 738; // width of the picture the layers were cut from

/** Where each name turns onto a second line, as lettered on the cloth. */
const LINES: Record<BannerDomainId, readonly string[]> = {
  "ai-ml": ["AI & Machine", "Learning"],
  "data-science": ["Data", "Science"],
  "cyber-security": ["Cyber", "Security"],
  "cloud-computing": ["Cloud", "Computing"],
  "animation-game-design": ["Animation &", "Game Design"],
  "quantum-computing": ["Quantum", "Computing"],
  blockchain: ["Blockchain"],
};

interface Props {
  selected: number | null;
  onSelect: (next: (current: number | null) => number | null) => void;
  onAwaken: () => void;
}

/** The Seven Domains on phones and upright tablets: seven banners, one of which may unfurl its description. */
export default function DomainsPhone({ selected, onSelect, onAwaken }: Props) {
  const scene = useScene(true);
  const hold = useRef<{ el: HTMLElement; top: number } | null>(null);

  // closing a description higher up must not carry the tapped banner away from the finger
  useLayoutEffect(() => {
    const held = hold.current;
    hold.current = null;
    if (!held) return;
    const moved = held.el.getBoundingClientRect().top - held.top;
    if (Math.abs(moved) > 1) window.scrollBy({ top: moved, behavior: "instant" });
  }, [selected]);

  const tap = (index: number, el: HTMLElement) => {
    const opening = selected !== index;
    const above = opening && selected !== null && selected < index;
    const list = el.closest(".dp-list");
    list?.toggleAttribute("data-swap", above);
    if (above) hold.current = { el, top: el.getBoundingClientRect().top };
    if (opening) onAwaken();
    onSelect(() => (opening ? index : null));
  };

  return (
    <div className="dp mx" {...scene}>
      <div className="mx-env" aria-hidden="true">
        <span className="dp-pillar is-l" />
        <span className="dp-pillar is-r" />
        <span className="dp-top" />
        <span className="mx-cloud" style={at(ART, 369, 86, 300, 120)} />
        <span className="mx-moon" style={at(ART, 369, 88, 340, 220)} />
        <Motes count={6} />
      </div>
      <div className="dp-foot" aria-hidden="true">
        <span className="mx-deco dp-foot-art" />
        <Fire art={ART} x={13} y={108} size={30} />
        <Fire art={ART} x={724} y={108} size={30} delay={-0.8} />
        <Embers art={ART} x={16} y={80} count={4} />
        <Embers art={ART} x={721} y={80} count={4} />
        <span className="mx-deco mx-fog" style={at(ART, 280, 460, 760, 150)} />
        <span className="mx-deco mx-fog is-slow" style={at(ART, 520, 500, 700, 130)} />
        <span className="mx-deco dp-compass-light" />
      </div>

      <h2 className="dp-title mx-in">
        <SilverSweep>The Seven <br />Domains</SilverSweep>
      </h2>
      <Rule className="dp-title-rule mx-in" />

      <ul className="dp-list">
        {SEVEN_BANNERS.map((spec, index) => {
          const open = selected === index;
          const cloth = { "--cloth": `url(/m/domains/banner-${spec.id}.webp)`, "--velvet": spec.velvetHex, "--d": `${0.12 + index * 0.07}s` } as CSSProperties;
          return (
            <li className={`dp-item mx-in${open ? " is-open" : ""}`} key={spec.id} data-banner-id={spec.id} style={cloth}>
              <button
                type="button"
                className="dp-banner"
                id={`dp-banner-${spec.id}`}
                aria-expanded={open}
                aria-controls={`dp-panel-${spec.id}`}
                onClick={(event) => tap(index, event.currentTarget)}
              >
                <span className="dp-cloth" aria-hidden="true" />
                <span className="dp-symbol-wrap" aria-hidden="true"><DomainSymbol id={spec.id} className="dp-symbol" /></span>
                <span className="dp-name">
                  {LINES[spec.id].map((line) => <span key={line}>{line} </span>)}
                </span>
                <svg className="dp-chevron" viewBox="0 0 12 20" aria-hidden="true">
                  <path d="m2.5 2.5 7 7.5-7 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <div className="dp-drop" id={`dp-panel-${spec.id}`} role="region" aria-labelledby={`dp-banner-${spec.id}`} inert={!open}>
                <div className="dp-drop-clip">
                  <div className="dp-panel">
                    <span className="dp-cloth" aria-hidden="true" />
                    <h3>{spec.name}</h3>
                    <p>{spec.panelDescription}</p>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
