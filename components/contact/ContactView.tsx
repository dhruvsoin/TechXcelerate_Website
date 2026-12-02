"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { EventConfig } from "@/types/event";
import { site } from "@/content/site";
import { realmAudio } from "@/components/sound/realm-audio";
import LivingChamber from "./LivingChamber";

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
    name: "EMY ELIZEBATH OOMMEN",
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
  const crowOutRef = useRef(0);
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

      // Phase I (0-1s): Chamber awakens from darkness, warm lantern & mist glow
      tl.fromTo(q("[data-ch=veil]"), { autoAlpha: 0.8 }, { autoAlpha: 0, duration: 1.0 }, 0)
        // Phase II (1-2s): Crow, banner & chamber living canvas emerge
        .fromTo(q("[data-ch=live]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.0 }, 0.85)
        // Phase III (2-3s): Contact Us royal title + sweep & Get In Touch panel
        .fromTo(q("[data-ch=title]"), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.85 }, 1.8)
        .fromTo(q("[data-ch=info]"), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.85 }, 2.15)
        // Phase IV (3-4s): Parchment coordinator columns & seal entrance
        .fromTo(q("[data-ch=parchment]"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.9 }, 2.65)
        .fromTo(q("[data-ch=field]"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.09 }, 2.95);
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
        stage.style.setProperty("--ch-px", `${(-cx * 4.5).toFixed(2)}px`);
        stage.style.setProperty("--ch-py", `${(-cy * 3).toFixed(2)}px`);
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
              <path d="m3 7 9 6 9-6" />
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
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z" />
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
            <span className="chamber-info-value">
              {site.dates} &middot; {site.label}
            </span>
          </div>
        </li>
      </ul>
    </div>
  );

  const renderCoordinatorGroup = (title: string, people: readonly CoordinatorPerson[]) => (
    <div data-ch="field" className="chamber-roster-col">
      <div className="chamber-roster-badge-wrap">
        <span className="chamber-roster-badge">{title}</span>
      </div>

      <div className="chamber-roster-entries">
        {people.map((person, idx) => (
          <div key={person.email}>
            {idx > 0 && (
              <div className="chamber-roster-star-rule" aria-hidden="true">
                <span />
                <svg viewBox="0 0 16 16" className="chamber-roster-star">
                  <path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" fill="currentColor" />
                </svg>
                <span />
              </div>
            )}
            <div className="chamber-roster-person">
              <h3 className="chamber-roster-name">{person.name}</h3>
              <p className="chamber-roster-line">
                <span className="chamber-roster-line-label">WhatsApp: </span>
                <a
                  href={person.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="chamber-roster-link"
                >
                  {person.whatsappDisplay}
                </a>
              </p>
              <p className="chamber-roster-line">
                <a href={`mailto:${person.email}`} className="chamber-roster-link">
                  {person.email}
                </a>
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderParchmentContacts = () => (
    <div className="chamber-roster-sheet">
      <div className="chamber-roster-grid">
        {renderCoordinatorGroup("STUDENT COORDINATORS", STUDENT_COORDINATORS)}

        <div className="chamber-roster-vrule" aria-hidden="true">
          <span className="chamber-roster-vline" />
          <span className="chamber-roster-vdiamond" />
          <span className="chamber-roster-vline" />
        </div>

        {renderCoordinatorGroup("FACULTY COORDINATORS", FACULTY_COORDINATORS)}
      </div>

      {/* Bottom Ornamental Social & Official Links Bar */}
      <nav data-ch="field" aria-label="Official University & TechXcelerate Links" className="chamber-roster-social-bar">
        <a
          href="https://www.instagram.com/kristujayanti_official/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Kristu Jayanti Official Instagram"
          title="Instagram"
          className="chamber-social-btn"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
            <circle cx="12" cy="12" r="4.2" />
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
          </svg>
        </a>

        <span className="chamber-social-sep" aria-hidden="true" />

        <a
          href="https://kristujayanti.edu.in/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Kristu Jayanti University Official Website"
          title="Website"
          className="chamber-social-btn"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9.5" />
            <ellipse cx="12" cy="12" rx="4.2" ry="9.5" />
            <path d="M2.8 9.2h18.4M2.8 14.8h18.4" />
          </svg>
        </a>

        <span className="chamber-social-sep" aria-hidden="true" />

        <a
          href="https://www.linkedin.com/school/kristu-jayanti-college-bengaluru/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Kristu Jayanti University Official LinkedIn"
          title="LinkedIn"
          className="chamber-social-btn"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M4.5 3A1.5 1.5 0 0 0 3 4.5v15A1.5 1.5 0 0 0 4.5 21h15a1.5 1.5 0 0 0 1.5-1.5v-15A1.5 1.5 0 0 0 19.5 3h-15Zm4.2 14.8H6.1V9.9h2.6v7.9ZM7.4 8.8c-.86 0-1.54-.68-1.54-1.54 0-.86.68-1.54 1.54-1.54.86 0 1.54.68 1.54 1.54 0 .86-.68 1.54-1.54 1.54Zm10.5 9h-2.6v-4.2c0-1-.02-2.28-1.39-2.28-1.4 0-1.61 1.09-1.61 2.21v4.27H9.7V9.9h2.5v1.08h.03c.35-.66 1.2-1.35 2.47-1.35 2.64 0 3.13 1.74 3.13 4v4.17Z" />
          </svg>
        </a>

        <span className="chamber-social-sep" aria-hidden="true" />

        <a
          href="mailto:24dtsa22@kristujayanti.com"
          aria-label="Email Festival Coordinator Desk"
          title="Email Coordinators"
          className="chamber-social-btn"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
            <path d="m3.5 6.5 8.5 6.4 8.5-6.4" />
          </svg>
        </a>
      </nav>
    </div>
  );

  return (
    <section
      ref={sectionRef}
      id={asChapter ? "raven-tower" : undefined}
      data-chapter={asChapter ? "raven-tower" : undefined}
      aria-labelledby="chamber-main-title"
      className="chamber-section bg-[#0b0f17] text-ivory"
    >
      {/* ============================================================
          Primary 16:9 Royal Correspondence Chamber Stage
          ============================================================ */}
      <div ref={stageRef} className="chamber-stage">
        <picture className="chamber-picture">
          <source media="(min-width: 1280px)" srcSet="/contact/chamber-plate-4k.webp" />
          <source media="(min-width: 640px)" srcSet="/contact/chamber-plate-2k.webp" />
          <img
            src="/contact/chamber-plate-mobile.webp"
            alt="Moonlit medieval correspondence chamber with a stone arch, hanging lantern, burgundy banner, black crow perched on books beside a lit candle, writing desk with quill and aged parchment scroll overlooking a castle river valley"
            className="chamber-bg-img"
            loading={asChapter ? "lazy" : "eager"}
            fetchPriority={asChapter ? "auto" : "high"}
            decoding="async"
            draggable={false}
          />
        </picture>

        {/* Living WebGL & Canvas 2D Chamber */}
        <div data-ch="live" className="chamber-layer-wrap chamber-plx">
          <LivingChamber
            stageRef={stageRef}
            typingRef={typingRef}
            focusRef={focusRef}
            crowOutRef={crowOutRef}
          />
        </div>

        {/* Phase I darkness veil */}
        <div data-ch="veil" className="chamber-veil" aria-hidden="true" />

        {/* Real HTML Royal Contact Us Title between crown & laurels */}
        <div data-ch="title" className="chamber-title-anchor">
          <h1 id="chamber-main-title" className="chamber-title">
            Contact Us
          </h1>
          <span className="chamber-title-sweep" aria-hidden="true" />
          <p className="chamber-subtitle">Let&rsquo;s Connect</p>
        </div>

        {/* Desktop (>= 1024px): Dark Contact Information Panel & Coordinator Parchment Scroll */}
        <div data-ch="info" className="chamber-info-panel hidden lg:flex">
          {renderInfoContent()}
        </div>

        <div data-ch="parchment" className="chamber-parchment-panel flex">
          <div className="lg:hidden flex flex-col items-center justify-center text-center px-2">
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
          Responsive Tablet & Mobile (< 1024px): Stacked Info Card + Seamless Parchment Scroll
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
