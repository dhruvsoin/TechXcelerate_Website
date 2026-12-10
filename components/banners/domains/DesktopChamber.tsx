"use client";

import SilverSweep from "@/components/scroll/SilverSweep";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { SEVEN_BANNERS } from "@/content/seven-banners";
import DomainBanner from "./DomainBanner";
import DomainInformationPanel from "./DomainInformationPanel";
import { SymbolMetal } from "./DomainSymbol";
import GothicEnvironment from "./GothicEnvironment";
import MedievalDivider from "./MedievalDivider";

interface DesktopChamberProps {
  selected: number | null;
  onSelect: (next: (current: number | null) => number | null) => void;
  /** A domain has just come into view (used for the chamber's sounds) */
  onAwaken: () => void;
}

/** The desktop chamber: seven banners over one shared tapestry. */
export default function DesktopChamber({ selected, onSelect, onAwaken }: DesktopChamberProps) {
  const root = useRef<HTMLDivElement>(null);
  const leaveTimer = useRef<number | undefined>(undefined);
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const [entered, setEntered] = useState(false);

  // a hover or keyboard focus previews a domain; otherwise the clicked one stays
  const active = hovered ?? focused ?? selected;
  // the tapestry keeps showing the last domain while it fades away
  const [shown, setShown] = useState(0);
  if (active !== null && active !== shown) setShown(active);

  const hover = useCallback(
    (index: number) => {
      window.clearTimeout(leaveTimer.current);
      setHovered(index);
      onAwaken();
    },
    [onAwaken],
  );
  // a short grace period, so sweeping across the gaps doesn't blink the tapestry
  const leave = useCallback(() => {
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => setHovered(null), 110);
  }, []);
  const focusKey = useCallback((index: number) => setFocused(index), []);
  const blur = useCallback(() => setFocused(null), []);
  const toggle = useCallback((index: number) => onSelect((current) => (current === index ? null : index)), [onSelect]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      window.clearTimeout(leaveTimer.current);
      setHovered(null);
      setFocused(null);
      onSelect(() => null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(leaveTimer.current);
    };
  }, [onSelect]);

  // keep the open description inside the window, rising no higher than just under the names
  useLayoutEffect(() => {
    const el = root.current;
    const panel = el?.querySelector<HTMLElement>(".sd-panel");
    const names = el?.querySelector<HTMLElement>(".sd-name-rule");
    if (!panel || !names || active === null) return;
    const place = () => {
      // offsetTop ignores the lift already applied, so this measures where the panel naturally sits
      const top = (panel.offsetParent?.getBoundingClientRect().top ?? 0) + panel.offsetTop;
      const room = top - names.getBoundingClientRect().bottom - 6;
      const lift = Math.round(Math.max(0, Math.min(room, top + panel.offsetHeight + 8 - window.innerHeight)));
      panel.style.setProperty("--lift", `${lift}px`);
      panel.toggleAttribute("data-lifted", lift > 1);
    };
    place();
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
    };
  }, [active]);

  // the entrance plays once, the first time the chamber comes into view
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setEntered(true);
        io.disconnect();
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={root} className="sd" data-in={entered}>
      <div className="sd-stage">
        <SymbolMetal />
        <GothicEnvironment />
        <header className="sd-title-block">
          <h2 className="sd-title"><SilverSweep>The Seven Domains</SilverSweep></h2>
          <MedievalDivider className="sd-title-rule" />
        </header>
        <div className="sd-row">
          {SEVEN_BANNERS.map((spec, i) => (
            <DomainBanner
              key={spec.id}
              spec={spec}
              index={i}
              active={active === i}
              selected={selected === i}
              onHover={hover}
              onLeave={leave}
              onFocusKey={focusKey}
              onBlur={blur}
              onToggle={toggle}
            />
          ))}
        </div>
        <DomainInformationPanel open={active !== null} shown={shown} />
      </div>
    </div>
  );
}
