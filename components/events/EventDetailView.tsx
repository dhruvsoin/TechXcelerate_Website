"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { EventConfig } from "@/types/event";
import { eventRegistrationHref } from "@/content/site";
import { DecreeDivider, MobileBorderCorners } from "./DecreePrimitives";
import { LivingParchment } from "./LivingParchment";
import { EventHero } from "./EventHero";
import { QuickInfoBar } from "./QuickInfoBar";
import { EventOverview } from "./EventOverview";
import { EventRounds } from "./EventRounds";
import { EventGuidelines } from "./EventGuidelines";
import { EventJudging } from "./EventJudging";
import { EventPrizes } from "./EventPrizes";
import { EventCoordinators } from "./EventCoordinators";
import { EventRegisterCTA } from "./EventRegisterCTA";

gsap.registerPlugin(ScrollTrigger);

export function EventDetailView({ event }: { event: EventConfig }) {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);

  const handleRegister = () => {
    router.push(eventRegistrationHref(event.slug));
  };

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        const parchment = root.querySelector('[data-decree="parchment"]');
        const heroSeal = root.querySelector('[data-decree="hero-cta"] [data-decree="seal"]');

        if (parchment) {
          gsap.fromTo(
            parchment,
            { opacity: 0.78 },
            { opacity: 1, duration: 0.85, ease: "power2.out", clearProps: "opacity" },
          );
        }

        if (heroSeal) {
          gsap.fromTo(
            heroSeal,
            { scale: 1.06, opacity: 0.85 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.6,
              delay: 0.28,
              ease: "back.out(1.4)",
              clearProps: "transform,opacity",
            },
          );
        }

        root.querySelectorAll<HTMLElement>('[data-decree="section"]').forEach((section) => {
          gsap.fromTo(
            section,
            { opacity: 0, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.7,
              ease: "power2.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: section,
                start: "top 86%",
                once: true,
              },
            },
          );
        });

        root.querySelectorAll<HTMLElement>('[data-decree="divider-line"]').forEach((line) => {
          gsap.fromTo(
            line,
            { scaleX: 0, opacity: 0.25 },
            {
              scaleX: 1,
              opacity: 1,
              duration: 0.75,
              ease: "power2.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: line,
                start: "top 90%",
                once: true,
              },
            },
          );
        });

        root.querySelectorAll<HTMLElement>('[data-decree="divider-emblem"]').forEach((emblem) => {
          gsap.fromTo(
            emblem,
            { scale: 0.8, opacity: 0.4 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.65,
              ease: "power2.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: emblem,
                start: "top 90%",
                once: true,
              },
            },
          );
        });

        const footerSeal = root.querySelector('[data-decree="footer-cta"] [data-decree="seal"]');
        if (footerSeal) {
          gsap.fromTo(
            footerSeal,
            { scale: 1.09, opacity: 0.75 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.65,
              ease: "back.out(1.5)",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: footerSeal,
                start: "top 88%",
                once: true,
              },
            },
          );
        }
      }, rootRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [event.slug]);

  // lets the header take the parchment colours (see globals.css)
  useEffect(() => {
    document.documentElement.dataset.decreePage = "";
    return () => {
      delete document.documentElement.dataset.decreePage;
    };
  }, []);

  return (
    <div ref={rootRef} data-decree="root" className="decree-root">
      {/* Continuous viewport-fixed parchment canvas behind all scrollable event content */}
      <div className="decree-stage" data-decree="parchment" aria-hidden="true">
        <Image
          src="/images/royal-parchment.webp"
          alt=""
          fill
          preload
          sizes="(max-width: 767px) 100vw, max(100vw, 178vh)"
          className="decree-stage-img"
        />
        <LivingParchment />
        <div className="decree-edge-shade lg:hidden" />
        <div className="decree-mobile-frame lg:hidden">
          <MobileBorderCorners />
        </div>
      </div>

      {/* Subtle top scrim so the fixed site header stays legible over parchment */}
      <div className="decree-nav-scrim" aria-hidden="true" />

      <main id="main-content" tabIndex={-1} className="relative z-10 min-h-dvh pt-24 sm:pt-32 pb-20 sm:pb-28 px-4 sm:px-10 md:px-16">
        <article className="decree-reading-panel mx-auto max-w-[840px] px-4 py-7 sm:p-8">
          <EventHero event={event} onRegister={handleRegister} />

          <div data-decree="section">
            <QuickInfoBar event={event} />
          </div>

          <DecreeDivider />

          <div data-decree="section">
            <EventOverview event={event} />
          </div>

          <DecreeDivider />

          <div data-decree="section">
            <EventRounds event={event} />
          </div>

          <DecreeDivider />

          <div data-decree="section">
            <EventGuidelines event={event} />
          </div>

          <DecreeDivider />

          <div data-decree="section">
            <EventJudging event={event} />
          </div>

          <DecreeDivider />

          <div data-decree="section">
            <EventPrizes event={event} />
          </div>

          <DecreeDivider />

          <div data-decree="section">
            <EventCoordinators event={event} />
          </div>

          <DecreeDivider />

          <div data-decree="section">
            <EventRegisterCTA event={event} onRegister={handleRegister} />
          </div>
        </article>
      </main>
    </div>
  );
}

export default EventDetailView;
