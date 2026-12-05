"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site } from "@/content/site";
import Eagle, { type Flight } from "@/components/scroll/scene/Eagle";
import { realmAudio } from "@/components/sound/realm-audio";
import CloisterFx from "./CloisterFx";

gsap.registerPlugin(ScrollTrigger);

/** Two eagles circling in the dusk sky above the campus (upper third of the photograph). */
const EAGLE_LEFT: Flight = {
  cx: 0.17,
  cy: 0.2,
  radius: 0.05,
  size: 0.014,
  period: 28,
  phase: 0.9,
  haze: 0.35,
  flapEvery: 5.8,
  mode: "glide",
  scope: "college",
  delay: 0,
};

const EAGLE_RIGHT: Flight = {
  cx: 0.84,
  cy: 0.17,
  radius: 0.055,
  size: 0.016,
  period: -24,
  phase: 1.4,
  haze: 0.28,
  flapEvery: 5.2,
  mode: "circle",
  scope: "college",
  delay: 0,
};

export default function CollegeSection({ standalone = false }: { standalone?: boolean }) {
  const rootRef = useRef<HTMLElement>(null);
  const { university, organiser } = site;

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    // Courtyard soundscape follows the section while it is on screen (only when sound is on).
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

    // One orchestrated moment: dusk settles over the campus, the crest surfaces,
    // then the gold line of the chronicle is drawn from the first year to the last.
    let tl: gsap.core.Timeline | null = null;
    const play = () => {
      if (tl) return;
      const q = gsap.utils.selector(el);
      tl = gsap
        .timeline({ defaults: { ease: "power2.out" } })
        .fromTo(q(".uni-veil"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 1.4, ease: "power2.inOut" }, 0)
        .fromTo(q(".uni-crest"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1.1 }, 0.45)
        .fromTo(q(".uni-timeline-rule"), { scaleX: 0 }, { scaleX: 1, duration: 1.3, ease: "power1.inOut" }, 1.0)
        .fromTo(q(".uni-milestone"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, stagger: 0.28 }, 1.15);
    };

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (standalone) {
        play();
      } else {
        ScrollTrigger.create({ trigger: el, start: "top 70%", once: true, onEnter: play });
      }
    });

    return () => {
      audioTrigger.kill();
      tl?.revert();
      mm.revert();
      realmAudio?.courtyard(0);
    };
  }, [standalone]);

  return (
    <section
      ref={rootRef}
      id="courtyard"
      aria-labelledby="college-title"
      data-chapter="courtyard"
      className="uni"
    >
      <h1 id="college-title" className="sr-only">
        {organiser.university}
      </h1>

      <div className="uni-hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="uni-photo"
          src="/college/campus.webp"
          srcSet="/college/campus-820.webp 820w, /college/campus.webp 1440w"
          sizes="100vw"
          alt={`The main building of ${organiser.university}, Bengaluru, across the campus lawn`}
          width={1440}
          height={723}
          loading={standalone ? "eager" : "lazy"}
          fetchPriority={standalone ? "high" : "auto"}
          decoding="async"
          draggable={false}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="uni-lights"
          src="/college/campus.webp"
          srcSet="/college/campus-820.webp 820w, /college/campus.webp 1440w"
          sizes="100vw"
          alt=""
          aria-hidden="true"
          loading={standalone ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
        />
        <div className="uni-dusk" aria-hidden="true" />
        <div className="uni-ember" aria-hidden="true" />
        <div className="uni-shade" aria-hidden="true" />

        <div className="uni-eagles" aria-hidden="true">
          <Eagle flight={EAGLE_LEFT} />
          <Eagle flight={EAGLE_RIGHT} />
        </div>

        <div className="uni-crest">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/college/university-wordmark.webp"
            loading={standalone ? "eager" : "lazy"}
            alt="Kristu Jayanti (Deemed to be University). Under Section 3 of UGC Act 1956. A CMI Institution, Bengaluru, India."
            width={1664}
            height={384}
          />
        </div>

        <div className="uni-veil" aria-hidden="true" />
      </div>

      <div className="uni-chronicle">
        <CloisterFx />
        <div className="uni-timeline-wrap">
          <span className="uni-timeline-rule" aria-hidden="true" />
          <ol className="uni-timeline" aria-label="Milestones of the university">
            {university.milestones.map((m) => (
              <li key={m.year} className="uni-milestone">
                <span className="uni-node" aria-hidden="true" />
                <span className="uni-year">{m.year}</span>
                <span className="uni-event">{m.text}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="uni-prose">
          {university.about.map((para) => (
            <p key={para.slice(0, 24)}>{para}</p>
          ))}
          <p className="uni-host">
            Host of {site.name} 2027, the {site.label} on {site.dates}, organized by the{" "}
            {organiser.department}, {organiser.school}.
          </p>
        </div>
      </div>
    </section>
  );
}
