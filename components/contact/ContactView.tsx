"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { EventConfig } from "@/types/event";
import { site } from "@/content/site";
import { realmAudio } from "@/components/sound/realm-audio";
import LivingChamber from "./LivingChamber";
import SeatedRaven from "./SeatedRaven";

gsap.registerPlugin(ScrollTrigger);

interface CoordinatorPerson {
  name: string;
  whatsappDisplay: string;
  whatsappHref: string;
  email: string;
}

const STUDENT_COORDINATORS: readonly CoordinatorPerson[] = [
  {
    name: "DHRUV SOIN",
    whatsappDisplay: "+91 95608 55503",
    whatsappHref: "https://wa.me/919560855503",
    email: "24dtsa22@kristujayanti.com",
  },
  {
    name: "EMY ELIZABETH OOMMEN",
    whatsappDisplay: "+91 94970 52528",
    whatsappHref: "https://wa.me/919497052528",
    email: "24bcya47@kristujayanti.com",
  },
];

const FACULTY_COORDINATORS: readonly CoordinatorPerson[] = [
  {
    name: "DR SHIVA PRASAD M S",
    whatsappDisplay: "+91 81057 67212",
    whatsappHref: "https://wa.me/918105767212",
    email: "shiva.pms@kristujayanti.com",
  },
  {
    name: "MS RITIKA M VYAS",
    whatsappDisplay: "+91 96327 02981",
    whatsappHref: "https://wa.me/919632702981",
    email: "ritika.s@kristujayanti.com",
  },
];

interface ContactViewProps {
  events?: EventConfig[];
  asChapter?: boolean;
}

export default function ContactView({ asChapter = false }: ContactViewProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const typingRef = useRef(0);
  const focusRef = useRef(0);
  const hasPlayedRef = useRef(false);

  useEffect(() => {
    const el = sectionRef.current;
    const stage = stageRef.current;
    if (!el || !stage) return;

    const audioTrigger = ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        const presence = Math.sin(self.progress * Math.PI);
        realmAudio?.chamber(presence > 0.08 ? Math.min(1, presence * 1.35) : 0);
      },
      onLeave: () => realmAudio?.chamber(0),
      onLeaveBack: () => realmAudio?.chamber(0),
    });

    const playEntrance = () => {
      if (hasPlayedRef.current) return;
      hasPlayedRef.current = true;
      const q = gsap.utils.selector(el);
      const tl = gsap.timeline({ defaults: { ease: "power2.out" } });

      // Stage 1 (0–0.8s): Reveal moonlit environment
      tl.fromTo(q("[data-ch=veil]"), { autoAlpha: 0.88 }, { autoAlpha: 0, duration: 0.8 }, 0)
        .fromTo(q("[data-ch=live]"), { autoAlpha: 0.15 }, { autoAlpha: 1, duration: 0.8 }, 0)
        // Stage 2 (0.5–1.5s): Illuminate candles and hanging lantern warmth
        .fromTo(q("[data-ch=warmth]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.0 }, 0.5)
        // Stage 3 (0.8–2.0s): Reveal THE RAVEN TOWER royal title
        .fromTo(q("[data-ch=title]"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 1.2 }, 0.8)
        // Stage 4 (1.2–2.0s): Fade in GET IN TOUCH panel
        .fromTo(q("[data-ch=info]"), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 1.2)
        // Stage 5 (1.5–2.3s): Reveal Royal Parchment Coordinator Roster
        .fromTo(q("[data-ch=parchment]"), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 1.5)
        .fromTo(
          q("[data-ch=field]"),
          { autoAlpha: 0, y: 6 },
          { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.06 },
          1.62,
        );
    };

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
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
      audioTrigger.kill();
      mm.revert();
      realmAudio?.chamber(0);
    };
  }, [asChapter]);

  const renderInfoContent = () => (
    <div className="chamber-info-inner">
      <h2 className="chamber-info-title">Get in Touch</h2>
      <p className="chamber-info-desc">
        Questions regarding {site.name} 2027 competitions, schedules, or event guidelines? Reach our student &amp;
        faculty coordinators directly via WhatsApp or email.
      </p>
      <div className="chamber-info-divider" aria-hidden="true" />
      <ul className="chamber-info-list">
        <li>
          <span className="chamber-info-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="1.6">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m4 7 8 6 8-6" />
            </svg>
          </span>
          <div>
            <span className="chamber-info-label">Coordinator Desk</span>
            <a href="mailto:24dtsa22@kristujayanti.com" className="chamber-info-link">
              24dtsa22@kristujayanti.com
            </a>
          </div>
        </li>
        <li>
          <span className="chamber-info-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92Z" />
            </svg>
          </span>
          <div>
            <span className="chamber-info-label">Faculty Desk</span>
            <a href="mailto:shiva.pms@kristujayanti.com" className="chamber-info-link">
              shiva.pms@kristujayanti.com
            </a>
          </div>
        </li>
        <li>
          <span className="chamber-info-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="1.6">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
          </span>
          <div>
            <span className="chamber-info-label">Festival Dates &amp; Realm</span>
            <span className="chamber-info-value">4–5 February 2027 · International IT Fest</span>
          </div>
        </li>
      </ul>
    </div>
  );

  const renderCoordinatorGroup = (heading: string, members: readonly CoordinatorPerson[]) => (
    <div data-ch="field" className="chamber-roster-col">
      <div className="chamber-roster-badge-wrap">
        <span className="chamber-roster-badge">{heading}</span>
      </div>
      <div className="chamber-roster-entries">
        {members.map((person) => (
          <div
            key={person.email}
            className="chamber-roster-person"
            onMouseEnter={() => {
              focusRef.current = 0.65;
            }}
            onMouseLeave={() => {
              focusRef.current = 0;
            }}
          >
            <div className="chamber-roster-person-head">
              <span className="chamber-roster-node" aria-hidden="true" />
              <h3 className="chamber-roster-name">{person.name}</h3>
              <span className="chamber-roster-node" aria-hidden="true" />
            </div>
            <div className="chamber-roster-rows">
              <a
                href={person.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="chamber-roster-row-link"
              >
                <span className="chamber-roster-row-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
                  </svg>
                </span>
                <span className="chamber-roster-line">
                  <span className="chamber-roster-line-label">WhatsApp:</span>{" "}
                  <span className="chamber-roster-link-val">{person.whatsappDisplay}</span>
                </span>
              </a>
              <a href={`mailto:${person.email}`} className="chamber-roster-row-link">
                <span className="chamber-roster-row-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m4 7 8 6 8-6" />
                  </svg>
                </span>
                <span className="chamber-roster-line">
                  <span className="chamber-roster-line-label">Email:</span>{" "}
                  <span className="chamber-roster-link-val">{person.email}</span>
                </span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderParchmentContacts = () => (
    <div className="chamber-roster-sheet">
      <div className="chamber-roster-grid">
        {renderCoordinatorGroup("Student Coordinators", STUDENT_COORDINATORS)}

        <div data-ch="field" className="chamber-roster-vrule" aria-hidden="true">
          <span className="chamber-roster-vline" />
          <span className="chamber-roster-vdiamond" />
          <span className="chamber-roster-vline" />
        </div>

        {renderCoordinatorGroup("Faculty Coordinators", FACULTY_COORDINATORS)}
      </div>
    </div>
  );

  return (
    <section
      ref={sectionRef}
      id={asChapter ? "raven-tower" : undefined}
      data-chapter={asChapter ? "raven-tower" : undefined}
      aria-labelledby="chamber-main-title"
      className="chamber-section bg-[#071018] text-ivory"
    >
      {/* ============================================================
          Primary 16:9 Royal Correspondence Chamber Stage
          ============================================================ */}
      <div ref={stageRef} className="chamber-stage">
        {/* Decorative environmental & raven layers receive restrained mouse parallax */}
        <div className="chamber-plx-stage">
          <picture className="chamber-picture">
            <source media="(min-width: 1280px)" srcSet="/contact/chamber-plate-4k.webp" />
            <source media="(min-width: 640px)" srcSet="/contact/chamber-plate-2k.webp" />
            <img
              src="/contact/chamber-plate-mobile.webp"
              alt="Moonlit medieval stone chamber with a hanging amber lantern, burgundy banner with golden tree emblem, perched raven beside a burning candle, quill and inkwell, royal parchment scroll, and distant castle under a full moon"
              className="chamber-bg-img"
              loading={asChapter ? "lazy" : "eager"}
              fetchPriority={asChapter ? "auto" : "high"}
              decoding="async"
              draggable={false}
            />
          </picture>

          {/* Living WebGL Sky/Cloth/Candles/Quill & ParticleFX */}
          <div data-ch="live" className="chamber-layer-wrap">
            <LivingChamber
              stageRef={stageRef}
              typingRef={typingRef}
              focusRef={focusRef}
            />
          </div>

          {/* Isolated Anatomical Seated Raven on Ancient Books */}
          <SeatedRaven stageRef={stageRef} />

          {/* Stage 2 Warmth Boost Veil (Candles & Hanging Lantern Ignition) */}
          <div data-ch="warmth" className="chamber-warmth-veil" aria-hidden="true" />
        </div>

        {/* Stage 1 Nocturnal Darkness Veil */}
        <div data-ch="veil" className="chamber-veil" aria-hidden="true" />

        {/* Real HTML Royal Title centered cleanly between existing Golden Laurels */}
        <div data-ch="title" className="chamber-title-anchor">
          <h1 id="chamber-main-title" className="chamber-title">
            THE RAVEN TOWER
          </h1>
          <span className="chamber-title-sweep" aria-hidden="true" />
        </div>

        {/* Desktop (>= 1024px): Steady Left Get in Touch Panel & Right Coordinator Parchment Scroll */}
        <div data-ch="info" className="chamber-info-panel hidden lg:flex">
          {renderInfoContent()}
        </div>

        <div data-ch="parchment" className="chamber-parchment-panel flex">
          <div className="lg:hidden flex flex-col items-center justify-center text-center px-3">
            <p className="chamber-m-plaque-kicker">Royal Dispatch</p>
            <h2 className="chamber-m-plaque-title">Coordinators</h2>
            <p className="chamber-m-plaque-sub">View student &amp; faculty contacts on the scroll below</p>
          </div>
          <div className="hidden lg:flex w-full h-full items-center">
            {renderParchmentContacts()}
          </div>
        </div>
      </div>

      {/* ============================================================
          Responsive Tablet & Mobile (< 1024px): Stacked Info + Rolled Coordinator Parchment
          ============================================================ */}
      <div className="lg:hidden chamber-mobile-stack">
        <div className="chamber-mobile-info">{renderInfoContent()}</div>
        <article className="chamber-mobile-parchment">
          <div className="chamber-m-lip-top" aria-hidden="true" />
          <div className="chamber-m-body">
            <div className="px-4 py-6 sm:px-8 sm:py-8">{renderParchmentContacts()}</div>
          </div>
          <div className="chamber-m-lip-bottom" aria-hidden="true" />
        </article>
      </div>
    </section>
  );
}
