"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { chapters } from "@/content/site";
import { realmAudio } from "@/components/sound/realm-audio";
import LivingAscent from "./scene/LivingAscent";
import Raven from "./scene/Raven";

gsap.registerPlugin(ScrollTrigger);

const ascentChapter = chapters.find((c) => c.id === "ascent")!;

/**
 * Chapter II — The Ascent.
 * Living medieval fantasy vista with localized WebGL shader animation (brazier flame, stone
 * bounce light, heat shimmer, pinned-anchor direwolf banner cloth wave, slow sky cloud drift),
 * multi-layer depth parallax (mouse + scroll), volumetric valley fog, distant birds,
 * cinematic chapter title sequence, and optional synthesized ambient audio.
 */
export default function AscentSection() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const q = gsap.utils.selector(el);
    const bgLayer = el.querySelector<HTMLElement>("[data-al=bg]");
    const zoomLayer = el.querySelector<HTMLElement>("[data-al=zoom]");
    const skyLayer = el.querySelector<HTMLElement>("[data-al=sky]");
    const mistFar = el.querySelector<HTMLElement>("[data-al=mist-far]");
    const mistNear = el.querySelector<HTMLElement>("[data-al=mist-near]");
    const contentExit = el.querySelector<HTMLElement>("[data-al=content-exit]");
    const veil = el.querySelector<HTMLElement>("[data-al=veil]");
    const label = el.querySelector<HTMLElement>("[data-at=label]");
    const title = el.querySelector<HTMLElement>("[data-at=title]");
    const sub = el.querySelector<HTMLElement>("[data-at=sub]");
    const sheen = el.querySelector<HTMLElement>("[data-at=sheen]");

    // Audio presence follows how much of Chapter II is in view (stays muted until Sound is toggled on).
    const audioTrigger = ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        const presence = Math.sin(self.progress * Math.PI);
        realmAudio?.ascent(presence > 0.08 ? Math.min(1, presence * 1.35) : 0);
      },
      onLeave: () => realmAudio?.ascent(0),
      onLeaveBack: () => realmAudio?.ascent(0),
    });

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // 1. Scroll-driven multilayer depth parallax + very slow camera push toward the distant castle
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        })
        .fromTo(skyLayer, { yPercent: -3 }, { yPercent: 5 }, 0)
        .fromTo(bgLayer, { yPercent: -5 }, { yPercent: 6 }, 0)
        .fromTo(mistFar, { yPercent: 4 }, { yPercent: -6 }, 0)
        .fromTo(mistNear, { yPercent: 8 }, { yPercent: -11 }, 0)
        .fromTo(zoomLayer, { scale: 1 }, { scale: 1.075 }, 0);

      // 2. Gradual reveal from darkness on entry & smooth misted blend when scrolling out
      if (veil) {
        gsap.fromTo(
          veil,
          { autoAlpha: 0.72 },
          {
            autoAlpha: 0,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "top 22%",
              scrub: true,
            },
          }
        );

        gsap.fromTo(
          veil,
          { autoAlpha: 0 },
          {
            autoAlpha: 0.56,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "bottom 72%",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }

      // Boost valley mist gently & fade title as the user scrolls past Chapter II into Chapter III
      if (contentExit) {
        gsap.fromTo(
          contentExit,
          { autoAlpha: 1, y: 0 },
          {
            autoAlpha: 0.1,
            y: -18,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "bottom 72%",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }
      if (mistNear) {
        gsap.fromTo(
          mistNear,
          { opacity: 0.85 },
          {
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "bottom 78%",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }

      // 3. Cinematic chapter title entrance sequence (fog settles slightly before title emerges)
      if (label && title && sub) {
        const intro = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top 72%",
            once: true,
          },
        });

        intro
          .fromTo(
            label,
            { autoAlpha: 0, y: 10 },
            { autoAlpha: 1, y: 0, duration: 0.9, ease: "power2.out" },
            0.15
          )
          .fromTo(
            title,
            { autoAlpha: 0, filter: "blur(8px)", letterSpacing: "0.22em" },
            {
              autoAlpha: 1,
              filter: "blur(0px)",
              letterSpacing: "0.06em",
              duration: 1.45,
              ease: "power3.out",
            },
            0.4
          )
          .fromTo(
            sub,
            { autoAlpha: 0, y: 14 },
            { autoAlpha: 1, y: 0, duration: 1.0, ease: "power2.out" },
            0.95
          );

        if (sheen) {
          intro.fromTo(
            sheen,
            { xPercent: -120, opacity: 0 },
            {
              xPercent: 130,
              opacity: 0.85,
              duration: 1.4,
              ease: "power2.inOut",
              onComplete: () => {
                gsap.set(sheen, { opacity: 0 });
              },
            },
            1.35
          );
        }
      }

      // 4. Restrained desktop mouse parallax across depth planes
      mm.add(
        "(prefers-reduced-motion: no-preference) and (pointer: fine) and (min-width: 1024px)",
        () => {
          if (document.documentElement.dataset.motion === "lite") return;
          const depth: [string, number][] = [
            ["sky", 5],
            ["bg", 8],
            ["mist-far", 14],
            ["mist-near", 22],
            ["content", -6],
          ];
          const movers = depth.map(([name, px]) => {
            const node = q(`[data-al=${name}]`)[0];
            return node
              ? {
                  x: gsap.quickTo(node, "x", { duration: 1.5, ease: "power3" }),
                  y: gsap.quickTo(node, "y", { duration: 1.5, ease: "power3" }),
                  px,
                }
              : null;
          });

          let active = false;
          const io = new IntersectionObserver(([entry]) => {
            active = entry.isIntersecting;
          });
          io.observe(el);

          const onMove = (e: PointerEvent) => {
            if (!active) return;
            const nx = e.clientX / window.innerWidth - 0.5;
            const ny = e.clientY / window.innerHeight - 0.5;
            movers.forEach((m) => {
              if (!m) return;
              m.x(-nx * m.px * 1.6);
              m.y(-ny * m.px * 1.0);
            });
          };

          window.addEventListener("pointermove", onMove, { passive: true });
          return () => {
            io.disconnect();
            window.removeEventListener("pointermove", onMove);
          };
        }
      );
    });

    return () => {
      audioTrigger.kill();
      mm.revert();
      realmAudio?.ascent(0);
    };
  }, []);

  return (
    <section
      ref={rootRef}
      id="ascent"
      aria-labelledby="ascent-title"
      data-chapter="ascent"
      className="ascent-section px-6 py-24 text-ivory"
    >
      {/* ---------- Background & Localized WebGL Living Scene ---------- */}
      <div data-al="bg" aria-hidden="true" className="ascent-parallax">
        <div data-al="zoom" className="ascent-camera-push">
          <div className="ascent-photo-stage">
            <div className="ascent-photo-frame">
              <Image
                src="/images/the-ascent.webp"
                alt=""
                fill
                sizes="(max-aspect-ratio: 1/1) 180vw, 100vw"
                quality={75}
                draggable={false}
                className="select-none object-cover"
              />
              <LivingAscent />
            </div>
          </div>
        </div>
      </div>

      {/* ---------- Sky Layer: Volumetric Sunset Rays & Distant Birds ---------- */}
      <div data-al="sky" aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="ascent-sunbeams" />
        <Raven className="ascent-bird ascent-bird-a" />
        <Raven className="ascent-bird ascent-bird-b lite-hide" />
      </div>

      {/* ---------- Midground Volumetric Valley Fog (lower valley, mountain bases & castle surroundings) ---------- */}
      <div data-al="mist-far" aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="ascent-mist ascent-mist-valley">
          <div className="wisp-track wisp-track-slow" />
        </div>
        <div className="ascent-mist ascent-mist-castle lite-hide">
          <div className="wisp-track wisp-track-rev" />
        </div>
      </div>

      {/* ---------- Near Valley & Foreground Mist ---------- */}
      <div data-al="mist-near" aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="ascent-mist ascent-mist-low">
          <div className="wisp-track" />
        </div>
      </div>

      {/* ---------- Gradient Overlay & Seamless Top/Bottom Edge Blending ---------- */}
      <div aria-hidden="true" className="ascent-overlay" />

      {/* ---------- Scroll-Driven Darkness Reveal / Exit Blend Veil ---------- */}
      <div data-al="veil" aria-hidden="true" className="ascent-veil" />

      {/* ---------- Centered Chapter II Typography ---------- */}
      <div data-al="content-exit" className="relative z-10">
        <div data-al="content" className="ascent-content text-center">
          <p data-at="label" className="label text-xs tracking-[0.32em] text-ivory/80">
            Chapter {ascentChapter.numeral}
          </p>
          <div className="relative inline-block overflow-hidden">
            <h2
              id="ascent-title"
              data-at="title"
              className="mt-3 font-display text-4xl tracking-[0.06em] text-ivory sm:text-5xl lg:text-6xl"
            >
              {ascentChapter.title}
            </h2>
            <span data-at="sheen" aria-hidden="true" className="ascent-title-sheen" />
          </div>
          <p
            data-at="sub"
            className="mt-3 font-serif text-base italic tracking-[0.04em] text-ivory/80 sm:text-lg"
          >
            Beyond the Valley, Toward the Citadel
          </p>
        </div>
      </div>
    </section>
  );
}
