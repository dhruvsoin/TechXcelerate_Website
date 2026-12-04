"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { realmAudio } from "@/components/sound/realm-audio";

gsap.registerPlugin(ScrollTrigger);

const PARAGRAPH_ONE =
  "TechXcelerate is the Inter-Institution IT Fest of the Department of Computational Studies, School of Computational and Physical Sciences, Kristu Jayanti University, Bengaluru. It serves as a dynamic platform for students from diverse institutions to come together, compete, collaborate and showcase their capabilities.";

const PARAGRAPH_TWO =
  "Through a diverse lineup of ten competitions, the fest aims to identify emerging talent, encourage innovation and provide opportunities for participants to transform their knowledge and ideas into meaningful solutions. More than a competition, TechXcelerate is a celebration of ideas, ingenuity and the next generation of technological pioneers.";


export default function AboutScene({ asChapter = false }: { asChapter?: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const playedRef = useRef(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !stageRef.current) return;

    const motionObserver = new IntersectionObserver(([entry]) => {
      el.classList.toggle("about-is-visible", Boolean(entry?.isIntersecting));
    }, { rootMargin: "120px 0px" });
    motionObserver.observe(el);

    const syncDocumentVisibility = () => {
      el.classList.toggle("about-document-hidden", document.hidden);
    };
    syncDocumentVisibility();
    document.addEventListener("visibilitychange", syncDocumentVisibility);

    const audioTrigger = asChapter
      ? ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const p = Math.sin(self.progress * Math.PI);
            realmAudio?.ascent(p > 0.08 ? Math.min(1, p * 1.2) : 0);
          },
          onLeave: () => realmAudio?.ascent(0),
          onLeaveBack: () => realmAudio?.ascent(0),
        })
      : null;
    if (!asChapter) realmAudio?.ascent(0.85);

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(el);
      const playEntrance = () => {
        if (playedRef.current) return;
        playedRef.current = true;
        const tl = gsap.timeline({ defaults: { ease: "power2.out" } });

        // Stage 1 (0.0–0.6s): Dark citadel background emerges smoothly
        tl.fromTo(q("[data-ab=veil]"), { autoAlpha: 0.92 }, { autoAlpha: 0, duration: 0.6 }, 0)
          .fromTo(q("[data-ab=bg]"), { autoAlpha: 0.15 }, { autoAlpha: 1, duration: 0.6 }, 0)
          // Stage 2 (0.3–1.2s): Environmental braziers, clouds, castle & mist activate
          .fromTo(q("[data-ab=env]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.9 }, 0.3)
          .fromTo(q("[data-ab=ambience]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.9 }, 0.35)
          // Stage 3 (0.6–1.5s): ABOUT title fades in smoothly with silver illumination
          .fromTo(q("[data-ab=title]"), { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.9 }, 0.6)
          // Stage 4 (0.9–1.8s): Silver metallic panel borders illuminate
          .fromTo(q("[data-ab=borderfx]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.9 }, 0.9)
          // Stage 5 (1.2–2.0s): Content fades clearly into view
          .fromTo(q("[data-ab=panel]"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 1.2)
          .fromTo(
            q("[data-ab=copy]"),
            { autoAlpha: 0, y: 6 },
            { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.16 },
            1.32,
          );
      };

      if (!asChapter) {
        playEntrance();
      } else {
        ScrollTrigger.create({
          trigger: el,
          start: "top 75%",
          once: true,
          onEnter: playEntrance,
        });
      }

    });

    return () => {
      audioTrigger?.kill();
      mm.revert();
      motionObserver.disconnect();
      document.removeEventListener("visibilitychange", syncDocumentVisibility);
      el.classList.remove("about-is-visible", "about-document-hidden");
      realmAudio?.ascent(0);
    };
  }, [asChapter]);

  const TitleTag = asChapter ? "h2" : "h1";

  return (
    <section
      ref={sectionRef}
      id={asChapter ? "ascent" : "about-citadel"}
      data-chapter={asChapter ? "ascent" : undefined}
      aria-labelledby="about-main-title"
      className="about-section bg-[#0B0907] text-[#D0C4B2]"
    >
      {/* ============================================================
          Primary 16:9 Midnight Citadel Hall Stage
          ============================================================ */}
      <div ref={stageRef} className="about-stage">
        {/* Background Plate & Living Environmental Shaders (Subtle 3–4px Depth Layer) */}
        <div data-ab="bg" className="about-plx-bg">
          <picture className="about-picture">
            <source media="(min-width: 1280px)" srcSet="/about/about-knowledge-desktop.webp" />
            <source media="(min-width: 640px)" srcSet="/about/about-knowledge-tablet.webp" />
            <img
              src="/about/about-knowledge-mobile.webp"
              alt="Peaceful midnight Gothic knowledge chamber with an embroidered fabric banner, ancient books, an armillary sphere, moonlit castle, map table, lantern and scrolls"
              className="about-bg-img"
              loading={asChapter ? "lazy" : "eager"}
              fetchPriority={asChapter ? "low" : "high"}
              decoding="async"
              draggable={false}
            />
          </picture>

          <div data-ab="env" className="about-layer-wrap" aria-hidden="true">
            <span className="about-cloud-layer about-cloud-layer-back" />
            <span className="about-cloud-layer about-cloud-layer-front" />
            <span className="about-moonlight-shift" />
            <span className="about-waterfall-flow" />
            <span className="about-environment-mist about-mist-valley" />
            <span className="about-environment-mist about-mist-table" />
          </div>
        </div>

        {/* Atmospheric Lighting & Foreground Cold Floor Mist Depth (6–7px Layer) */}
        <div data-ab="ambience" className="about-plx-fg" aria-hidden="true">
          <div className="about-atmo-glow" />
        </div>

        {/* Animated Metallic Silver Border Sheen & Shield Breathing Rim */}
        <div data-ab="borderfx" className="about-border-fx" aria-hidden="true">
          <span className="about-edge-trace is-top" />
          <span className="about-edge-trace is-bottom" />
          <span className="about-corner-spark is-tl" />
          <span className="about-corner-spark is-tr" />
          <span className="about-corner-spark is-bl" />
          <span className="about-corner-spark is-br" />
        </div>

        {/* Entrance Veil */}
        <div data-ab="veil" className="about-veil" aria-hidden="true" />

        {/* Real HTML Monumental Silver ABOUT Title centered cleanly in Sky above Shield */}
        <div data-ab="title" className="about-title-anchor">
          <svg className="about-title-ornament" viewBox="0 0 1000 180" aria-hidden="true">
            <circle cx="500" cy="74" r="61" />
            <circle cx="500" cy="74" r="53" />
            <path d="M500 2v31M500 115v27M428 74h26M546 74h26M449 23l19 19M532 106l19 19M551 23l-19 19M468 106l-19 19" />
            <path className="about-laurel" d="M262 146C225 128 197 99 184 63M738 146c37-18 65-47 78-83" />
            <path className="about-leaf" d="M237 131c-20-2-31-13-36-27 18 0 31 8 36 27ZM218 111c-18-5-27-18-28-31 17 4 27 14 28 31ZM204 86c-14-9-19-23-15-36 14 8 20 21 15 36ZM197 62c-9-13-9-27-1-38 10 12 11 25 1 38ZM763 131c20-2 31-13 36-27-18 0-31 8-36 27ZM782 111c18-5 27-18 28-31-17 4-27 14-28 31ZM796 86c14-9 19-23 15-36-14 8-20 21-15 36ZM803 62c9-13 9-27 1-38-10 12-11 25-1 38Z" />
          </svg>
          <span className="about-title-aura" aria-hidden="true" />
          <TitleTag id="about-main-title" className="about-title">
            ABOUT
          </TitleTag>
          <span className="about-title-sweep" aria-hidden="true" />
        </div>

        {/* Desktop & Tablet (>= 768px): Steady Obsidian & Icy-Silver Central Panel Content */}
        <div data-ab="panel" className="about-panel-shell flex">
          <div className="hidden md:flex about-panel-glass">
            <div className="about-panel-copy">
              <p data-ab="copy">{PARAGRAPH_ONE}</p>
              <div className="about-copy-divider" aria-hidden="true"><span /><i /><span /></div>
              <p data-ab="copy">{PARAGRAPH_TWO}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================
          Mobile (< 768px): Full-Legibility Stacked Panel
          ============================================================ */}
      <div className="md:hidden about-mobile-wrap">
        <article className="about-mobile-card">
          <span className="about-m-corner is-tl" aria-hidden="true" />
          <span className="about-m-corner is-tr" aria-hidden="true" />
          <span className="about-m-corner is-bl" aria-hidden="true" />
          <span className="about-m-corner is-br" aria-hidden="true" />
          <div className="about-m-top-trim" aria-hidden="true">
            <span className="about-m-diamond" />
          </div>
          <div className="about-mobile-copy">
            <p>{PARAGRAPH_ONE}</p>
            <p>{PARAGRAPH_TWO}</p>
          </div>
        </article>
      </div>
    </section>
  );
}
