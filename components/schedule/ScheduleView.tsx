"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { EventConfig } from "@/types/event";
import { isTBA } from "@/content/events";
import { realmAudio } from "@/components/sound/realm-audio";
import ScheduleLiving from "./ScheduleLiving";
import ScheduleRaven from "./ScheduleRaven";
import ScheduleInstruments from "./ScheduleInstruments";

gsap.registerPlugin(ScrollTrigger);

const ONLINE_ORDER = ["hackathon", "promptathon", "ctf", "valorant", "tech-quiz"] as const;
const OFFLINE_ORDER = ["data-forge", "it-manager", "architecture-pitch", "anime-design", "genesischain-quest"] as const;

function sortByOrder(events: EventConfig[], order: readonly string[]): EventConfig[] {
  const index = new Map(order.map((id, idx) => [id, idx]));
  return [...events]
    .filter((ev) => index.has(ev.id))
    .sort((a, b) => (index.get(a.id) ?? 99) - (index.get(b.id) ?? 99));
}

function EventDomainGlyph({ id }: { id: string }) {
  switch (id) {
    case "hackathon":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="8 6 2 12 8 18" />
          <polyline points="16 6 22 12 16 18" />
          <line x1="13.5" y1="4" x2="10.5" y2="20" />
        </svg>
      );
    case "promptathon":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9Z" />
          <path d="M5 17l.9 2.1L8 20l-2.1.9L5 23l-.9-2.1L2 20l2.1-.9Z" />
        </svg>
      );
    case "ctf":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3l7 3v5c0 4.5-3 8.4-7 10-4-1.6-7-5.5-7-10V6l7-3Z" />
          <circle cx="12" cy="11" r="2.2" />
        </svg>
      );
    case "valorant":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="8" />
          <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        </svg>
      );
    case "tech-quiz":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="13 2 4 14 11 14 10 22 20 10 13 10 13 2" />
        </svg>
      );
    case "data-forge":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      );
    case "it-manager":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="7" width="18" height="13" rx="2" />
          <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          <line x1="3" y1="12" x2="21" y2="12" />
        </svg>
      );
    case "architecture-pitch":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17.5 19H6.5a4.5 4.5 0 0 1-.4-8.98A5.5 5.5 0 0 1 16.8 8.3 4 4 0 0 1 17.5 19Z" />
        </svg>
      );
    case "anime-design":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 19l7-7 3 3-7 7-3-3Z" />
          <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5Z" />
          <path d="M2 2l7.6 7.6" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.2 1.2" />
          <path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.2-1.2" />
        </svg>
      );
  }
}

export default function ScheduleView({
  events,
  asChapter = false,
}: {
  events: EventConfig[];
  asChapter?: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const hoverSideRef = useRef<0 | 1 | 2>(0);
  const playedRef = useRef(false);

  const onlineEvents = sortByOrder(events, ONLINE_ORDER);
  const offlineEvents = sortByOrder(events, OFFLINE_ORDER);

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
            realmAudio?.ascent(p > 0.08 ? Math.min(1, p * 1.15) : 0);
          },
          onLeave: () => realmAudio?.ascent(0),
          onLeaveBack: () => realmAudio?.ascent(0),
        })
      : null;
    if (!asChapter) realmAudio?.ascent(0.8);

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(el);
      const playEntrance = () => {
        if (playedRef.current) return;
        playedRef.current = true;
        const tl = gsap.timeline({ defaults: { ease: "power2.out" } });

        // 0.0–0.5s: Dark citadel backdrop fades into view
        tl.fromTo(q("[data-sc=veil]"), { autoAlpha: 0.9 }, { autoAlpha: 0, duration: 0.5 }, 0)
          .fromTo(q("[data-sc=bg]"), { autoAlpha: 0.15 }, { autoAlpha: 1, duration: 0.5 }, 0)
          // 0.2–0.8s: Brazier flame & environmental shader activate
          .fromTo(q("[data-sc=env]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 0.2)
          // 0.4–1.1s: SCHEDULE metallic gold title illuminates
          .fromTo(q("[data-sc=title]"), { autoAlpha: 0, y: 5 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 0.4)
          // 0.6–1.5s: Map routes, panel border sweeps, compass & central hourglass glow
          .fromTo(q("[data-sc=instruments]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.85 }, 0.6)
          // 1.0–1.7s: Online & Offline panel headings emerge
          .fromTo(q("[data-sc=heading]"), { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 1.0)
          // 1.2–2.0s: Staggered 5-event row reveal
          .fromTo(
            q("[data-sc=row]"),
            { autoAlpha: 0, y: 8 },
            { autoAlpha: 1, y: 0, duration: 0.48, stagger: 0.065 },
            1.2,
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

      // Restrained desktop cursor parallax (3–7px), keeping titles, panels & event rows stationary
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
        stage.style.setProperty("--sc-px", `${(-cx * 3.8).toFixed(2)}px`);
        stage.style.setProperty("--sc-py", `${(-cy * 2.6).toFixed(2)}px`);
        stage.style.setProperty("--sc-fgx", `${(cx * 6.2).toFixed(2)}px`);
        stage.style.setProperty("--sc-fgy", `${(cy * 4.2).toFixed(2)}px`);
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

  const renderPanelBody = (
    heading: string,
    dateLabel: string,
    items: EventConfig[],
    side: "online" | "offline",
  ) => (
    <div className="schedule-panel-inner">
      <header data-sc="heading" className="schedule-panel-header">
        <h2 className="schedule-panel-heading">{heading}</h2>
        <div className="schedule-panel-date-row">
          <span className="schedule-date-rule" aria-hidden="true" />
          <p className="schedule-panel-date">{dateLabel}</p>
          <span className="schedule-date-rule" aria-hidden="true" />
        </div>
      </header>

      <ul className="schedule-event-list">
        {items.map((ev, idx) => {
          const timingText = isTBA(ev.time) ? "Timing: TBA" : ev.time;
          const durationLabel =
            ev.rounds.length > 0
              ? `${ev.rounds.length} ${ev.rounds.length === 1 ? "Round" : "Rounds"} · ${isTBA(ev.duration) ? "Duration TBA" : ev.duration}`
              : ev.status === "pending"
                ? "Details Pending"
                : side === "online"
                  ? "Online Competition"
                  : "On-Campus Trial";

          return (
            <li key={ev.id} data-sc="row" className="schedule-event-item">
              <div className="schedule-row-glow" aria-hidden="true" />
              <div className="schedule-row-motion">
                <div className="schedule-row-top">
                  <div className="schedule-row-title-wrap">
                    <span className="schedule-row-diamond" aria-hidden="true" />
                    <span className="schedule-row-icon" aria-hidden="true">
                      <EventDomainGlyph id={ev.id} />
                    </span>
                    <Link href={`/events/${ev.slug}`} className="schedule-row-link">
                      <h3 className="schedule-row-name">{ev.name}</h3>
                    </Link>
                  </div>

                  <div className="schedule-row-meta-right">
                    <span className="schedule-row-time" title={`${ev.date} · ${ev.time}`}>
                      {timingText}
                    </span>
                    <Link
                      href={`/events/${ev.slug}`}
                      className="schedule-row-cta"
                      aria-label={`View ${ev.name} details and timings`}
                    >
                      Details →
                    </Link>
                  </div>
                </div>

                <p className="schedule-row-subtitle">{ev.subtitle}</p>

                <div className="schedule-row-submeta">
                  <span>{durationLabel}</span>
                  <span className="schedule-meta-dot" aria-hidden="true">
                    ·
                  </span>
                  <span className="schedule-row-venue">{ev.venue}</span>
                  <span className="schedule-meta-dot" aria-hidden="true">
                    ·
                  </span>
                  <Link href={ev.registerHref} className="schedule-row-register">
                    Register
                  </Link>
                </div>
              </div>

              {idx < items.length - 1 && (
                <div className="schedule-row-divider" aria-hidden="true">
                  <span className="schedule-divider-sweep" />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );

  const TitleTag = asChapter ? "h2" : "h1";

  return (
    <section
      ref={sectionRef}
      id={asChapter ? "schedule" : "schedule-citadel"}
      data-chapter={asChapter ? "schedule" : undefined}
      aria-labelledby="schedule-main-title"
      className="schedule-section bg-[#05090D] text-[#E9E1CF]"
    >
      {/* ============================================================
          Primary 16:9 Royal Chronicle Schedule Stage
          ============================================================ */}
      <div ref={stageRef} className="schedule-stage">
        {/* Decorative Background + WebGL Brazier/Clouds/Borders/Fabric (3.8px Parallax) */}
        <div data-sc="bg" className="schedule-plx-bg">
          <picture className="schedule-picture">
            <source media="(min-width: 1280px)" srcSet="/schedule/schedule-plate-4k.webp" />
            <source media="(min-width: 640px)" srcSet="/schedule/schedule-plate-2k.webp" />
            <img
              src="/schedule/schedule-plate-mobile.webp"
              alt="Moonlit medieval archway with a burning brazier and perched raven on the left, luminous ancient map routes, two golden-framed midnight schedule panels, central golden hourglass, and rotating brass compass"
              className="schedule-bg-img"
              loading={asChapter ? "lazy" : "eager"}
              fetchPriority={asChapter ? "low" : "high"}
              decoding="async"
              draggable={false}
            />
          </picture>

          <div data-sc="env" className="schedule-layer-wrap">
            <ScheduleLiving stageRef={stageRef} hoverSideRef={hoverSideRef} />
          </div>

          <ScheduleRaven stageRef={stageRef} />

          <div data-sc="instruments" className="schedule-instruments-wrap">
            <ScheduleInstruments />
          </div>
        </div>

        {/* Foreground Atmospheric Lighting & Dust Layer (6px Counter-Parallax) */}
        <div data-sc="env" className="schedule-plx-fg" aria-hidden="true">
          <div className="schedule-atmo-veil" />
        </div>

        {/* Entrance Veil */}
        <div data-sc="veil" className="schedule-veil" aria-hidden="true" />

        {/* Digital Engraved Antique Gold SCHEDULE Title between Top Horizontal Rules */}
        <div data-sc="title" className="schedule-title-anchor">
          <TitleTag id="schedule-main-title" className="schedule-title">
            SCHEDULE
          </TitleTag>
          <span className="schedule-title-sweep" aria-hidden="true" />
        </div>

        {/* Desktop (>= 1024px): Left Online Events Panel & Right Offline Events Panel */}
        <div
          className="schedule-panel-slot is-left hidden lg:flex"
          onMouseEnter={() => {
            hoverSideRef.current = 1;
          }}
          onMouseLeave={() => {
            hoverSideRef.current = 0;
          }}
        >
          {renderPanelBody("ONLINE EVENTS", "4TH FEBRUARY 2027", onlineEvents, "online")}
        </div>

        <div
          className="schedule-panel-slot is-right hidden lg:flex"
          onMouseEnter={() => {
            hoverSideRef.current = 2;
          }}
          onMouseLeave={() => {
            hoverSideRef.current = 0;
          }}
        >
          {renderPanelBody("OFFLINE EVENTS", "5TH FEBRUARY 2027", offlineEvents, "offline")}
        </div>
      </div>

      {/* Subtle Official Notice Preserving Existing FR-03 Disclosure on Desktop & All Sizes */}
      <div className="schedule-footnote-bar">
        <p className="schedule-footnote-text">
          Schedule Notice · Detailed hour-by-hour time slots and exact on-campus hall numbers are awaiting final
          allotment from the organizing committee (all timings marked TBA where unconfirmed across 4–5 February 2027).
        </p>
      </div>

      {/* ============================================================
          Tablet & Mobile (< 1024px): Stacked Royal Panels + Decorative Hourglass Separator
          ============================================================ */}
      <div className="lg:hidden schedule-mobile-stack">
        <article className="schedule-mobile-panel">
          {renderPanelBody("ONLINE EVENTS", "4TH FEBRUARY 2027", onlineEvents, "online")}
        </article>

        {/* Decorative Hourglass Divider */}
        <div className="schedule-mobile-hourglass-divider" aria-hidden="true">
          <span className="schedule-m-rule" />
          <div className="schedule-m-hg-medallion">
            <svg viewBox="0 0 40 40" className="h-full w-full">
              <circle cx="20" cy="20" r="18" fill="#07131E" stroke="#C89B45" strokeWidth="1.5" />
              <path d="M13 11h14M13 29h14M15 11c0 5 5 7 5 9s-5 4-5 9M25 11c0 5-5 7-5 9s5 4 5 9" stroke="#FFC66D" strokeWidth="1.4" fill="none" strokeLinecap="round" />
            </svg>
          </div>
          <span className="schedule-m-rule" />
        </div>

        <article className="schedule-mobile-panel">
          {renderPanelBody("OFFLINE EVENTS", "5TH FEBRUARY 2027", offlineEvents, "offline")}
        </article>
      </div>
    </section>
  );
}
