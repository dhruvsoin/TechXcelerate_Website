"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site } from "@/content/site";
import Eagle, { type Flight } from "@/components/scroll/scene/Eagle";
import { playSfx, realmAudio } from "@/components/sound/realm-audio";
import LivingCollege from "./LivingCollege";
import UniversityCrest from "./UniversityCrest";

gsap.registerPlugin(ScrollTrigger);

/** Two realistic 3D mountain eagles keeping strictly to distant peaks, away from title & logo. */
const COLLEGE_EAGLE_LEFT: Flight = {
  cx: 0.165,
  cy: 0.305,
  radius: 0.068,
  size: 0.014,
  period: 34,
  phase: 0.7,
  haze: 0.32,
  flapEvery: 9.5,
  mode: "glide",
  occlude: "college-left",
  scope: "college",
  delay: 3.8,
};

const COLLEGE_EAGLE_RIGHT: Flight = {
  cx: 0.835,
  cy: 0.295,
  radius: 0.072,
  size: 0.015,
  period: -40,
  phase: 2.8,
  haze: 0.36,
  flapEvery: 10.5,
  mode: "circle",
  occlude: "college-right",
  scope: "college",
  delay: 4.3,
};

const ACADEMIC_PILLARS = [
  "Data Science",
  "Artificial Intelligence & Machine Learning",
  "Cloud Computing",
  "Cybersecurity",
  "Animation & Gaming",
  "Blockchain Technology",
  "Quantum Computing",
] as const;

export default function CollegeSection({ standalone = false }: { standalone?: boolean }) {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const hasPlayedRef = useRef(false);
  const [charterOpen, setCharterOpen] = useState(false);

  useEffect(() => {
    const el = rootRef.current;
    const stage = stageRef.current;
    if (!el || !stage) return;

    // Crossfade subtle mountain courtyard soundscape when sound toggle is active
    const audioTrigger = ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        const presence = Math.sin(self.progress * Math.PI);
        realmAudio?.courtyard(presence > 0.08 ? Math.min(1, presence * 1.35) : 0);
      },
      onLeave: () => realmAudio?.courtyard(0),
      onLeaveBack: () => realmAudio?.courtyard(0),
    });

    const playEntrance = () => {
      if (hasPlayedRef.current) return;
      hasPlayedRef.current = true;
      const q = gsap.utils.selector(el);

      const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
      // Phase I (0-1s): Academy awakens from charcoal shadow, sunset & mist emerge
      tl.fromTo(q("[data-col=veil]"), { autoAlpha: 0.82 }, { autoAlpha: 0, duration: 1.0, ease: "power2.inOut" }, 0)
        .fromTo(q("[data-col=atmos]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.1 }, 0.15)
        // Phase II (1-2s): Campus building facade warmth & banner layers settle cleanly
        .fromTo(q("[data-col=live]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.1 }, 0.95)
        // Phase III (2-3s): Corrected University Seal & embossed Title sweep
        .fromTo(
          q("[data-col=crest]"),
          { autoAlpha: 0, scale: 0.95 },
          { autoAlpha: 1, scale: 1, duration: 0.9, ease: "power2.out" },
          1.9,
        )
        .fromTo(
          q("[data-col=title-sweep]"),
          { autoAlpha: 0, xPercent: -45 },
          { autoAlpha: 0.85, xPercent: 120, duration: 1.35, ease: "sine.inOut" },
          2.05,
        )
        // Phase IV (3-4s): Royal Parchment Chronicle opens + ink emergence + rules
        .fromTo(
          q("[data-col=parchment-reveal]"),
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.85 },
          2.85,
        )
        .fromTo(
          q("[data-col=ink-head]"),
          { autoAlpha: 0, letterSpacing: "0.09em" },
          { autoAlpha: 1, letterSpacing: "0.025em", duration: 0.9 },
          3.0,
        )
        .fromTo(
          q("[data-col=ink-rule]"),
          { scaleX: 0 },
          { scaleX: 1, duration: 0.8, ease: "power3.out" },
          3.15,
        )
        .fromTo(
          q("[data-col=ink-body]"),
          { autoAlpha: 0, y: 8 },
          { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.14 },
          3.25,
        );
    };

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (standalone) {
        playEntrance();
      } else {
        ScrollTrigger.create({
          trigger: el,
          start: "top 75%",
          once: true,
          onEnter: playEntrance,
        });
      }

      // Desktop-only subtle 3-6px atmospheric parallax on atmospheric glow/clouds (keeps building, title, seal & parchment crisp)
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
        cx += (tx - cx) * 0.06;
        cy += (ty - cy) * 0.06;
        stage.style.setProperty("--col-px", `${(-cx * 5).toFixed(2)}px`);
        stage.style.setProperty("--col-py", `${(-cy * 3.5).toFixed(2)}px`);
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
      audioTrigger.kill();
      mm.revert();
      realmAudio?.courtyard(0);
    };
  }, [standalone]);

  const toggleCharter = () => {
    playSfx("parchment");
    setCharterOpen((v) => !v);
  };

  return (
    <section
      ref={rootRef}
      id="courtyard"
      aria-labelledby="college-title"
      data-chapter="courtyard"
      className="college-section relative bg-[#0b0f17] text-ivory"
    >
      {/* Preload exact 4K/2K/mobile vista tier matching viewport */}
      <link
        rel="preload"
        as="image"
        href="/college/college-scene-4k.webp"
        media="(min-width: 1280px)"
      />
      <link
        rel="preload"
        as="image"
        href="/college/college-scene-2k.webp"
        media="(min-width: 640px) and (max-width: 1279px)"
      />
      <link
        rel="preload"
        as="image"
        href="/college/college-scene-mobile.webp"
        media="(max-width: 639px)"
      />

      {/* Semantic H1 without duplicating embedded artwork lettering */}
      <h1 id="college-title" className="sr-only">
        {site.organiser.university} — Chapter V: The Courtyard
      </h1>

      {/* ============================================================
          Primary 16:9 Royal Academy Stage (exact reference design preserved)
          ============================================================ */}
      <div ref={stageRef} className="college-stage">
        {/* Background: Sharp responsive UHD 4K / 2K / Mobile artwork */}
        <picture className="college-picture">
          <source media="(min-width: 1280px)" srcSet="/college/college-scene-4k.webp" />
          <source media="(min-width: 640px)" srcSet="/college/college-scene-2k.webp" />
          <img
            src="/college/college-scene-mobile.webp"
            alt="Kristu Jayanti (Deemed to be University) royal academy courtyard set against dramatic dusk peaks, velvet banners, stone arches, and an ornate parchment panel"
            className="college-bg-img"
            fetchPriority="high"
            decoding="async"
            draggable={false}
          />
        </picture>

        {/* Living WebGL + Canvas 2D layer (banners, sky clouds, sunset rays, windows, mist, leaves) */}
        <div data-col="live" className="college-layer-wrap college-plx-atmos">
          <LivingCollege stageRef={stageRef} />
        </div>

        {/* Distant soaring 3D mountain eagles (depth-masked behind left & right peaks) */}
        <div data-col="atmos" className="college-eagles-layer" aria-hidden="true">
          <Eagle flight={COLLEGE_EAGLE_LEFT} />
          <Eagle flight={COLLEGE_EAGLE_RIGHT} className="lite-hide" />
        </div>

        {/* Repaired antique-gold circular University Crest */}
        <div data-col="crest" className="college-crest-anchor">
          <UniversityCrest />
        </div>

        {/* Subtle staggered metallic light sweeps across title & engraved parchment border ornaments */}
        <div className="college-metallic-layer" aria-hidden="true">
          <span data-col="title-sweep" className="college-title-sweep" />
          <span className="college-border-glint" />
        </div>

        {/* Phase I darkness reveal veil */}
        <div data-col="veil" className="college-veil" aria-hidden="true" />

      {/* Desktop (>= 1024px): Chronicle inside parchment | Tablet & Mobile (< 1024px): Royal Crest Plaque linking smoothly to full scroll below */}
        <div
          data-col="parchment-reveal"
          className="college-parchment-overlay flex"
        >
          <div className="lg:hidden flex flex-col items-center justify-center text-center px-2">
            <p className="college-eyebrow">Chapter V &middot; The Royal Academy</p>
            <h2 className="college-mobile-plaque-title">{site.organiser.university}</h2>
            <p className="college-quote mt-0.5">&ldquo;Light &amp; Prosperity &mdash; {site.tagline}.&rdquo;</p>
          </div>
          <div className="college-parchment-grid hidden lg:grid">
            <div className="college-parchment-left">
              <p className="college-eyebrow">
                Chapter V &middot; The Courtyard &middot; {site.name} 2027
              </p>
              <h2 data-col="ink-head" className="college-heading">
                {site.organiser.university}
              </h2>
              <span data-col="ink-rule" className="college-ink-rule" aria-hidden="true" />
              <p data-col="ink-body" className="college-body">
                Host institution of <strong>{site.name} 2027</strong> ({site.dates}), our{" "}
                {site.label} curated by the{" "}
                <strong>{site.organiser.department}</strong> under the{" "}
                <strong>{site.organiser.school}</strong>.
              </p>
              <p data-col="ink-body" className="college-quote">
                &ldquo;Light &amp; Prosperity &mdash; {site.tagline}.&rdquo;
              </p>
            </div>

            <div data-col="ink-body" className="college-parchment-right">
              <p className="college-section-label">Seven Academic Computing Pillars</p>
              <ul className="college-pillars-list">
                {ACADEMIC_PILLARS.map((pillar) => (
                  <li key={pillar}>{pillar}</li>
                ))}
              </ul>
              <div className="college-actions">
                <button
                  type="button"
                  onClick={toggleCharter}
                  aria-expanded={charterOpen}
                  className="college-action-btn"
                >
                  {charterOpen ? "Fold Royal Charter" : "Unfold Full Charter"}
                </button>
                <Link href="/about" className="college-action-link">
                  Fest Overview
                </Link>
                <Link href="/schedule" className="college-action-link">
                  Schedule
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================
          Responsive Mobile/Tablet Scroll OR Unfolded Extended Chronicle
          Uses sliced top border + seamless repeatable center + bottom border
          so text never overflows borders and background never stretches.
          ============================================================ */}
      <div className={`${charterOpen ? "block" : "block lg:hidden"} college-extended-parchment-wrap`}>
        <article className="college-extended-parchment">
          <div className="college-ext-lip-top" aria-hidden="true" />
          <div className="college-ext-body">
            <div className="mx-auto max-w-4xl px-6 py-8 sm:px-12 sm:py-10">
              <p className="college-eyebrow text-center">
                Chapter V &middot; The Courtyard &middot; Host Institution Charter
              </p>
              <h2 className="college-heading text-center mt-1">
                {site.organiser.university}
              </h2>
              <span className="college-ink-rule mx-auto mt-3 mb-6 block" aria-hidden="true" />

              <p className="college-quote text-center mb-6">
                &ldquo;Light &amp; Prosperity &mdash; {site.tagline}.&rdquo;
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                <div className="space-y-4">
                  <h3 className="college-subhead">The Organizing Institution</h3>
                  <p className="college-body">
                    <strong>{site.organiser.university}</strong> proudly hosts{" "}
                    <strong>{site.name} 2027</strong>, the {site.label} scheduled for{" "}
                    <strong>{site.dates}</strong>.
                  </p>
                  <p className="college-body">
                    The fest is organized by the{" "}
                    <strong>{site.organiser.department}</strong> within the{" "}
                    <strong>{site.organiser.school}</strong>, uniting collegiate talent across
                    ten competitions evenly balanced between five online arenas and five on-campus trials.
                  </p>
                </div>

                <div className="space-y-4">
                  <h3 className="college-subhead">Seven Domains of Computing</h3>
                  <p className="college-body">
                    Academic disciplines spanning the host department form the seven pillars behind
                    every domain trial in The Realm:
                  </p>
                  <ul className="college-pillars-extended">
                    {ACADEMIC_PILLARS.map((pillar) => (
                      <li key={pillar}>{pillar}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-[#98702D]/35 flex flex-wrap items-center justify-center gap-4">
                <Link href="/about" className="college-action-btn">
                  Explore Full About Chronicle
                </Link>
                <Link href="/#realm-map" className="college-action-link">
                  Enter Events Realm
                </Link>
                <Link href="/contact" className="college-action-link">
                  Contact Organizers
                </Link>
              </div>
            </div>
          </div>
          <div className="college-ext-lip-bottom" aria-hidden="true" />
        </article>
      </div>
    </section>
  );
}
