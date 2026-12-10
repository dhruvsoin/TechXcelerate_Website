"use client";

import SilverSweep from "@/components/scroll/SilverSweep";
import { memo, useEffect, useRef, useState, type CSSProperties } from "react";
import Wave from "@/components/fx/Wave";
import "./about-hall.css";

const HallScenery = memo(function HallScenery() {
  return (
    <div className="ab-env" aria-hidden="true">
      <span className="ab-vault" />
      <div className="ab-wall is-l">
        <span className="ab-wall-art" />
        <span className="ab-redbanner wc"><Wave /></span>
        <span className="ab-ivy is-a" />
        <span className="ab-ivy is-b" />
        <span className="ab-globe-light" />
        <span className="ab-banner-glint" />
        <span className="ab-globe-spin" />
        <span className="ab-globe-spin is-back" />
        <span className="ab-globe-glint" />
        <span className="ab-tree-glow" />
      </div>
      <div className="ab-wall is-r">
        <span className="ab-wall-art" />
        <span className="ab-sky"><i className="ab-cloud" /><i className="ab-cloud is-far" /></span>
        <span className="ab-moon" />
        <span className="ab-valley"><i className="ab-cloud" /></span>
        <span className="ab-water"><i /></span>
      </div>
      <span className="ab-fog is-back" />
      <span className="ab-fog is-left" />
      <span className="ab-fog is-right" />
      {Array.from({ length: 9 }, (_, n) => <span className="ab-dust" key={n} style={{ "--n": n } as CSSProperties} />)}
    </div>
  );
});

function Laurel({ mirrored }: { mirrored?: boolean }) {
  return <span className={`ab-laurel${mirrored ? " is-mirrored" : ""}`} aria-hidden="true" />;
}

/** Rule between the two paragraphs: tapered silver points meeting an engraved diamond. */
function CopyDivider() {
  return (
    <svg className="ab-rule" viewBox="0 0 480 36" aria-hidden="true">
      <path d="M0 18 196 16.2v3.600ZM480 18 284 16.2v3.600Z" fill="#8d8475" />
      <path d="M196 18h14M270 18h14" stroke="#8d8475" strokeWidth="1.4" />
      <path d="M240 2 256 18 240 34 224 18Z" fill="#0b0b0c" stroke="#a49a86" strokeWidth="1.6" />
      <path d="M240 7.500 250.500 18 240 28.500 229.500 18Z" fill="none" stroke="#6d6455" strokeWidth="1" />
      <path d="M240 10.500 242 16 247.500 18 242 20 240 25.500 238 20 232.500 18 238 16Z" fill="#b3a891" />
    </svg>
  );
}

/** Warm light from the lantern in the foreground; drawn above everything but never over the text. */
const LanternLight = memo(function LanternLight() {
  return (
    <div className="ab-lantern" aria-hidden="true">
      <span className="ab-lantern-glow" />
      <span className="ab-flame" />
      <span className="ab-book-light" />
    </div>
  );
});

/** The wide About chamber: desktops and tablets held sideways. Narrower screens use AboutPhone. */
export default function AboutHall({ paragraphs, asChapter }: { paragraphs: readonly [string, string]; asChapter: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);
  const [live, setLive] = useState(false);
  const TitleTag = asChapter ? "h2" : "h1";

  // reveal once; keep the scenery moving only while the chamber is on screen
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setLive(entry.isIntersecting);
        if (entry.intersectionRatio > 0 && entry.boundingClientRect.top < window.innerHeight * 0.7) setEntered(true);
      },
      { threshold: [0, 0.05, 0.1, 0.2, 0.3, 0.4, 0.55, 0.7] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="ab" data-in={entered} data-live={live}>
      <div className="ab-stage">
        <HallScenery />

        <div className="ab-title">
          <Laurel />
          <TitleTag className="ab-heading"><SilverSweep>About</SilverSweep></TitleTag>
          <Laurel mirrored />
          <svg className="ab-title-rule" viewBox="0 0 360 20" aria-hidden="true">
            <path d="M0 10 146 8.600v2.800ZM360 10 214 8.600v2.800Z" fill="#8f897d" />
            <path d="M180 1.500 188.500 10 180 18.500 171.500 10ZM180 6l4 4-4 4-4-4ZM152 10h14M194 10h14" fill="none" stroke="#a9a08e" strokeWidth="1.300" />
          </svg>
        </div>

        <div className="ab-banner">
          <span className="ab-velvet" aria-hidden="true" />
          <span className="ab-loose is-l wc" aria-hidden="true"><Wave /></span>
          <span className="ab-loose is-r wc" aria-hidden="true"><Wave /></span>
          <div className="ab-top" aria-hidden="true"><span className="ab-top-light" /></div>
          <div className="ab-mid">
            <span className="ab-edge is-l" aria-hidden="true" />
            <span className="ab-edge is-r" aria-hidden="true" />
            <div className="ab-copy about-constellation">
              <p>{paragraphs[0]}</p>
              <CopyDivider />
              <p>{paragraphs[1]}</p>
            </div>
          </div>
          <div className="ab-bottom" aria-hidden="true">
            <span className="ab-bottom-light" />
            <span className="ab-star-light" />
          </div>
        </div>

        <LanternLight />
      </div>
    </div>
  );
}
