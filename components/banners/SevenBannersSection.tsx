"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { playSfx, realmAudio } from "@/components/sound/realm-audio";
import DesktopChamber from "./domains/DesktopChamber";
import DomainsPhone from "./phone/DomainsPhone";
import "./domains/seven-domains.css";

gsap.registerPlugin(ScrollTrigger);

const awaken = () => {
  playSfx("bannerAwaken");
  playSfx("plaqueReveal");
};

export default function SevenBannersSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const select = useCallback((next: (current: number | null) => number | null) => setSelectedIndex(next), []);

  // the hall's ambience swells as the chapter reaches the middle of the screen
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const dist = Math.abs(self.progress - 0.5) * 2;
          realmAudio?.banners(Math.max(0, Math.min(1, 1.35 - dist * 1.45)));
        },
        onLeave: () => realmAudio?.banners(0),
        onLeaveBack: () => realmAudio?.banners(0),
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="banners"
      ref={sectionRef}
      aria-label="The Seven Domains"
      className="banners-section relative w-full overflow-x-clip bg-[#07090d] md:landscape:pt-16 lg:pt-16"
      onClick={(event) => {
        const target = event.target;
        if (target instanceof Element && !target.closest("[data-banner-id], .sd-panel")) setSelectedIndex(null);
      }}
    >
      {/* desktops and tablets held sideways */}
      <DesktopChamber selected={selectedIndex} onSelect={select} onAwaken={awaken} />

      {/* phones and tablets held upright */}
      <DomainsPhone selected={selectedIndex} onSelect={select} onAwaken={awaken} />
    </section>
  );
}
