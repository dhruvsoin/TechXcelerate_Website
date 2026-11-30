"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { chapters } from "@/content/site";

gsap.registerPlugin(ScrollTrigger);

const ascentChapter = chapters.find((c) => c.id === "ascent")!;

/**
 * Chapter II — The Ascent.
 * Full-bleed panoramic vista with GPU scroll parallax, slow cinematic zoom,
 * seamless top/bottom section blending, and viewport entrance reveal.
 */
export default function AscentSection() {
  const rootRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    const bg = bgRef.current;
    const title = titleRef.current;
    if (!el || !bg || !title) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        bg,
        { yPercent: -8 },
        {
          yPercent: 8,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );

      gsap.fromTo(
        title,
        { autoAlpha: 0, y: 24 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 1.2,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 78%",
            once: true,
          },
        }
      );
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      id="ascent"
      aria-labelledby="ascent-title"
      data-chapter="ascent"
      className="ascent-section px-6 py-24 text-ivory"
    >
      {/* Parallax & slow cinematic zoom layer (extra vertical bleed prevents edge gaps during scrub) */}
      <div ref={bgRef} aria-hidden="true" className="ascent-parallax">
        <div className="ascent-zoom">
          <div className="ascent-bg" />
        </div>
      </div>

      {/* Gradient overlay & top/bottom section edge blend */}
      <div aria-hidden="true" className="ascent-overlay" />

      {/* Centered Chapter II label and title */}
      <div ref={titleRef} className="ascent-content relative z-10 text-center">
        <p className="label text-xs tracking-[0.32em] text-ivory/80">
          Chapter {ascentChapter.numeral}
        </p>
        <h2
          id="ascent-title"
          className="mt-3 font-display text-4xl tracking-[0.06em] text-ivory sm:text-5xl lg:text-6xl"
        >
          {ascentChapter.title}
        </h2>
      </div>
    </section>
  );
}
