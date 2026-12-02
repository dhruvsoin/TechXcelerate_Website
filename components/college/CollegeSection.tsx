"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site } from "@/content/site";
import Eagle, { type Flight } from "@/components/scroll/scene/Eagle";
import { playSfx, realmAudio } from "@/components/sound/realm-audio";
import LivingCollege from "./LivingCollege";

gsap.registerPlugin(ScrollTrigger);

/** Live 3D-projected soaring eagles gliding across left dusk sky & right golden sunset opening (no static frozen birds). */
const COLLEGE_EAGLE_LEFT: Flight = {
  cx: 0.184,
  cy: 0.185,
  radius: 0.048,
  size: 0.015,
  period: 28,
  phase: 0.9,
  haze: 0.3,
  flapEvery: 5.8,
  mode: "glide",
  scope: "college",
  delay: 0,
};

const COLLEGE_EAGLE_RIGHT: Flight = {
  cx: 0.822,
  cy: 0.172,
  radius: 0.052,
  size: 0.016,
  period: -24,
  phase: 1.4,
  haze: 0.24,
  flapEvery: 5.2,
  mode: "circle",
  scope: "college",
  delay: 0,
};

const COLLEGE_EAGLE_RIGHT_COMPANION: Flight = {
  cx: 0.798,
  cy: 0.208,
  radius: 0.042,
  size: 0.0115,
  period: 31,
  phase: 3.1,
  haze: 0.36,
  flapEvery: 6.5,
  mode: "glide",
  scope: "college",
  delay: 0,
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

function AcademicEmblem() {
  return (
    <svg viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <g stroke="#edc477" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 63C17 79 28 88 46 91M87 63C83 79 72 88 54 91" />
        <path d="M18 67l8 3m-3 7 8 2m46-12-8 3m3 7-8 2" />
        <path d="M14 33l36-15 36 15-36 15zM28 40v13c12 8 32 8 44 0V40M84 34v18" />
        <path d="M50 63c-8-7-20-7-31-5v18c12-2 23 0 31 7 8-7 19-9 31-7V58c-11-2-23-2-31 5zM50 63v20" />
      </g>
    </svg>
  );
}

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

    let entranceTimeline: gsap.core.Timeline | null = null;
    const playEntrance = () => {
      if (hasPlayedRef.current) return;
      hasPlayedRef.current = true;
      const q = gsap.utils.selector(el);

      const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
      entranceTimeline = tl;
      // Phase I (0-1s): Academy awakens from charcoal shadow, sunset & mist emerge
      tl.fromTo(q("[data-col=veil]"), { autoAlpha: 0.82 }, { autoAlpha: 0, duration: 1.0, ease: "power2.inOut" }, 0)
        .fromTo(q("[data-col=atmos]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.1 }, 0.15)
        // Phase II (1-2s): Campus building facade warmth & banner layers settle cleanly
        .fromTo(q("[data-col=live]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.1 }, 0.95)
        // Phase III (2-3s): Corrected University Seal & embossed Title sweep
        .fromTo(
          q("[data-col=crest]"),
          { autoAlpha: 0, scale: 0.95 },
          { autoAlpha: 1, scale: 1, duration: 0.8, ease: "power2.out" },
          0.2,
        )
        // Phase IV (3-4s): Royal Parchment Chronicle opens + ink emergence + rules
        .fromTo(
          q("[data-col=parchment-reveal]"),
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.85 },
          1.1,
        )
        .fromTo(
          q("[data-col=ink-head]"),
          { autoAlpha: 0, letterSpacing: "0.09em" },
          { autoAlpha: 1, letterSpacing: "0.025em", duration: 0.9 },
          1.3,
        )
        .fromTo(
          q("[data-col=ink-body]"),
          { autoAlpha: 0, y: 8 },
          { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.14 },
          1.5,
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
      let stageVisible = false;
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
        cx += (tx - cx) * 0.06;
        cy += (ty - cy) * 0.06;
        stage.style.setProperty("--col-px", `${(-cx * 5).toFixed(2)}px`);
        stage.style.setProperty("--col-py", `${(-cy * 3.5).toFixed(2)}px`);
      };
      const syncParallax = () => {
        if (desktop && stageVisible && !document.hidden) {
          if (!raf) raf = requestAnimationFrame(tick);
        } else {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      };
      const visibilityObserver = new IntersectionObserver(([entry]) => {
        stageVisible = entry.isIntersecting;
        syncParallax();
      });
      visibilityObserver.observe(stage);
      document.addEventListener("visibilitychange", syncParallax);
      if (desktop) window.addEventListener("pointermove", onMove, { passive: true });

      return () => {
        cancelAnimationFrame(raf);
        visibilityObserver.disconnect();
        document.removeEventListener("visibilitychange", syncParallax);
        window.removeEventListener("pointermove", onMove);
      };
    });

    return () => {
      audioTrigger.kill();
      entranceTimeline?.revert();
      hasPlayedRef.current = false;
      mm.revert();
      realmAudio?.courtyard(0);
    };
  }, [standalone]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let inView = false;
    const update = () => {
      stage.dataset.animating = String(inView && !document.hidden);
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(stage);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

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
      {standalone && (
        <link
          rel="preload"
          as="image"
          href="/college/academy-scene.webp"
          imageSrcSet="/college/academy-scene-960.webp 960w, /college/academy-scene.webp 1670w"
          imageSizes="100vw"
        />
      )}

      {/* Semantic H1 without duplicating embedded artwork lettering */}
      <h1 id="college-title" className="sr-only">
        {site.organiser.university} — Chapter V: The Courtyard
      </h1>

      {/* ============================================================
          Primary 16:9 Royal Academy Stage (exact reference design preserved)
          ============================================================ */}
      <div ref={stageRef} className="college-stage">
        <picture className="college-picture">
          <img
            src="/college/academy-scene.webp"
            srcSet="/college/academy-scene-960.webp 960w, /college/academy-scene.webp 1670w"
            sizes="100vw"
            alt=""
            className="college-bg-img"
            loading={standalone ? "eager" : "lazy"}
            fetchPriority={standalone ? "high" : "auto"}
            decoding="async"
            draggable={false}
          />
        </picture>

        <div data-col="live" className="college-layer-wrap college-plx-atmos" aria-hidden="true">
          <LivingCollege stageRef={stageRef} />
        </div>

        <div data-col="atmos" className="college-eagles-layer" aria-hidden="true">
          <Eagle flight={COLLEGE_EAGLE_LEFT} />
          <Eagle flight={COLLEGE_EAGLE_RIGHT} />
          <Eagle flight={COLLEGE_EAGLE_RIGHT_COMPANION} />
        </div>

        <div className="academy-flag-emblem academy-flag-emblem-left" aria-hidden="true"><AcademicEmblem /></div>
        <div className="academy-flag-emblem academy-flag-emblem-right" aria-hidden="true"><AcademicEmblem /></div>

        <div className="academy-identity">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            data-col="crest"
            className="academy-wordmark"
            src="/college/university-wordmark.png"
            alt="Kristu Jayanti (Deemed to be University). Under Section 3 of UGC Act 1956. A CMI Institution, Bengaluru, India."
            width={1664}
            height={383}
          />
        </div>

        <div className="college-metallic-layer" aria-hidden="true">
          <span data-col="title-sweep" className="college-title-sweep" />
          <span className="college-border-glint" />
          <span className="academy-flame academy-flame-left" />
          <span className="academy-flame academy-flame-right" />
        </div>
        <div data-col="veil" className="college-veil" aria-hidden="true" />

        <div data-col="parchment-reveal" className="academy-content">
          <div className="academy-content-inner">
            <div data-col="ink-head" className="academy-about-heading">
              <span>About</span>
              <h2>Kristu Jayanti<br />University</h2>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="academy-mobile-illustration" src="/college/academy-illustration.webp" alt="" loading="lazy" />
            </div>
            <div className="academy-about-copy">
              <p data-col="ink-body">University description pending official approval.</p>
              <p data-col="ink-body">
                <strong>{site.organiser.university}</strong> proudly hosts <strong>{site.name} 2027</strong>,
                the {site.label} scheduled for <strong>{site.dates}</strong>.
              </p>
              <p data-col="ink-body">
                The fest is organized by the <strong>{site.organiser.department}</strong> within the{" "}
                <strong>{site.organiser.school}</strong>, uniting collegiate talent across ten competitions
                evenly balanced between five online arenas and five on-campus trials.
              </p>
              <button type="button" onClick={toggleCharter} aria-expanded={charterOpen} className="academy-charter-button">
                {charterOpen ? "Close full charter" : "Explore the full charter"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================
          Responsive Mobile/Tablet Scroll OR Unfolded Extended Chronicle
          Uses sliced top border + seamless repeatable center + bottom border
          so text never overflows borders and background never stretches.
          ============================================================ */}
      <div className={`${charterOpen ? "block" : "hidden"} college-extended-parchment-wrap`}>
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
