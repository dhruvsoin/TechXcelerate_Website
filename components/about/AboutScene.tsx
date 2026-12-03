"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { realmAudio } from "@/components/sound/realm-audio";
import { site } from "@/content/site";
import LivingAbout from "./LivingAbout";

gsap.registerPlugin(ScrollTrigger);

const PARAGRAPH_ONE =
  `TechXcelerate is the ${site.label} of the Department of Computational Studies, School of Computational and Physical Sciences, Kristu Jayanti University, Bengaluru. It serves as a dynamic platform for students from diverse institutions to come together, compete, collaborate and showcase their capabilities.`;

const PARAGRAPH_TWO =
  "Through a diverse lineup of ten competitions, the fest aims to identify emerging talent, encourage innovation and provide opportunities for participants to transform their knowledge and ideas into meaningful solutions. More than a competition, TechXcelerate is a celebration of ideas, ingenuity and the next generation of technological pioneers.";

export default function AboutScene({ asChapter = false }: { asChapter?: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const playedRef = useRef(false);

  useEffect(() => {
    const el = sectionRef.current;
    const stage = stageRef.current;
    if (!el || !stage) return;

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

      // Subtle multi-layer depth parallax (3–7px), keeping ABOUT title & readable prose rock-steady
      const desktop = window.matchMedia("(min-width: 1024px) and (hover: hover)").matches;
      let raf = 0;
      let tx = 0;
      let ty = 0;
      let cx = 0;
      let cy = 0;

      const onMove = (e: PointerEvent) => {
        if (!desktop || e.pointerType !== "mouse") return;
        tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      };
      const tick = () => {
        raf = requestAnimationFrame(tick);
        if (document.hidden || !desktop) return;
        cx += (tx - cx) * 0.055;
        cy += (ty - cy) * 0.055;
        stage.style.setProperty("--ab-px", `${(-cx * 3.8).toFixed(2)}px`);
        stage.style.setProperty("--ab-py", `${(-cy * 2.8).toFixed(2)}px`);
        stage.style.setProperty("--ab-fgx", `${(cx * 6.5).toFixed(2)}px`);
        stage.style.setProperty("--ab-fgy", `${(cy * 4.5).toFixed(2)}px`);
      };

      if (desktop) {
        window.addEventListener("pointermove", onMove, { passive: true });
        raf = requestAnimationFrame(tick);
      }

      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("pointermove", onMove);
      };
    });

    return () => {
      audioTrigger?.kill();
      mm.revert();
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
      className="about-section bg-[#05090D] text-[#E5E2DA]"
    >
      {/* ============================================================
          Primary 16:9 Midnight Citadel Hall Stage
          ============================================================ */}
      <div ref={stageRef} className="about-stage">
        {/* Background Plate & Living Environmental Shaders (Subtle 3–4px Depth Layer) */}
        <div data-ab="bg" className="about-plx-bg">
          <picture className="about-picture">
            <source media="(min-width: 1280px)" srcSet="/about/about-plate-4k.webp" />
            <source media="(min-width: 640px)" srcSet="/about/about-plate-2k.webp" />
            <img
              src="/about/about-plate-mobile.webp"
              alt="Stormy midnight medieval stone hall with two burning iron fire braziers, a black royal banner bearing a silver wolf crest, a sunlit mountain castle keep, and an ornate silver-bordered obsidian panel"
              className="about-bg-img"
              loading={asChapter ? "lazy" : "eager"}
              fetchPriority={asChapter ? "low" : "high"}
              decoding="async"
              draggable={false}
            />
          </picture>

          <div data-ab="env" className="about-layer-wrap">
            <LivingAbout stageRef={stageRef} />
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
          <span className="about-title-aura" aria-hidden="true" />
          <TitleTag id="about-main-title" className="about-title">
            ABOUT
          </TitleTag>
          <span className="about-title-sweep" aria-hidden="true" />
        </div>

        {/* Desktop & Tablet (>= 768px): Steady Obsidian & Icy-Silver Central Panel Content */}
        <div data-ab="panel" className="about-panel-shell flex">
          <div className="md:hidden about-m-plaque">
            <p className="about-m-kicker">Kristu Jayanti University · Bengaluru</p>
            <p className="about-m-lead">{site.label}</p>
            <p className="about-m-hint">Scroll below to read the charter</p>
          </div>
          <div className="hidden md:flex about-panel-glass">
            <div className="about-panel-copy">
              <p data-ab="copy">{PARAGRAPH_ONE}</p>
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
