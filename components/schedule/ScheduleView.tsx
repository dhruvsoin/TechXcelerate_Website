"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { EventConfig } from "@/types/event";
import { isTBA } from "@/content/events";
import { eventRegistrationHref } from "@/content/site";
import { realmAudio } from "@/components/sound/realm-audio";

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
          <path d="M4 4h5l3 8 4-8h4l-7 16h-3L4 4Z" />
          <path d="M4 4l8 8M20 4l-8 8" opacity="0.72" />
        </svg>
      );
    case "tech-quiz":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11.8 4.1a4 4 0 0 0-6.8 2.8 3.5 3.5 0 0 0-.6 6 3.5 3.5 0 0 0 2.9 5.3 3.6 3.6 0 0 0 4.5 1.7V4.1Z" />
          <path d="M12.2 4.1A4 4 0 0 1 19 6.9a3.5 3.5 0 0 1 .6 6 3.5 3.5 0 0 1-2.9 5.3 3.6 3.6 0 0 1-4.5 1.7V4.1Z" />
          <path d="M8.5 8.1h1.8M7.6 12.4h2.2m4-3.2h1.8m-1.7 5.2h2" />
          <circle cx="8.1" cy="8.1" r=".55" fill="currentColor" />
          <circle cx="16" cy="9.2" r=".55" fill="currentColor" />
          <circle cx="9.8" cy="12.4" r=".55" fill="currentColor" />
          <circle cx="14.9" cy="14.4" r=".55" fill="currentColor" />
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
          <circle cx="12" cy="7" r="2.4" />
          <circle cx="5.4" cy="9" r="1.8" />
          <circle cx="18.6" cy="9" r="1.8" />
          <path d="M7.8 19v-1.1a4.2 4.2 0 0 1 8.4 0V19M1.8 18v-.8a3.6 3.6 0 0 1 5.9-2.8M22.2 18v-.8a3.6 3.6 0 0 0-5.9-2.8M3 20h18" />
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
  const playedRef = useRef(false);
  const [expandedMobileEvents, setExpandedMobileEvents] = useState<Record<"online" | "offline", string | null>>({ online: null, offline: null });

  const onlineEvents = sortByOrder(events, ONLINE_ORDER);
  const offlineEvents = sortByOrder(events, OFFLINE_ORDER);

  // Keep the artwork's depth movement subtle and separate from the clickable event panels.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const canParallax = window.matchMedia(
      "(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    if (!canParallax.matches) return;

    let frame = 0;
    const moveBackground = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const bounds = stage.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
      const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        stage.style.setProperty("--sc-px", `${(x * 3).toFixed(2)}px`);
        stage.style.setProperty("--sc-py", `${(y * 2).toFixed(2)}px`);
      });
    };
    const resetBackground = () => {
      cancelAnimationFrame(frame);
      stage.style.setProperty("--sc-px", "0px");
      stage.style.setProperty("--sc-py", "0px");
    };

    stage.addEventListener("pointermove", moveBackground, { passive: true });
    stage.addEventListener("pointerleave", resetBackground);
    return () => {
      cancelAnimationFrame(frame);
      stage.removeEventListener("pointermove", moveBackground);
      stage.removeEventListener("pointerleave", resetBackground);
    };
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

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
          .fromTo(q("[data-sc=title]"), { autoAlpha: 0, y: 18, filter: "blur(7px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.85, ease: "power2.out" }, 0.35)
          .fromTo(q("[data-sc=subtitle]"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.55 }, 0.72)
          .fromTo(q("[data-sc=date]"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.55 }, 0.9)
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
    mobile = false,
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
          const timingText = isTBA(ev.time) ? "TBA" : ev.time;
          const roundsText = ev.rounds.length > 0 ? `${ev.rounds.length} ${ev.rounds.length === 1 ? "Round" : "Rounds"}` : "Rounds TBA";
          const durationText = isTBA(ev.duration) ? "Duration TBA" : ev.duration;
          const venueLabel = side === "online" ? "Platform" : "Venue";
          const venueText = isTBA(ev.venue) ? `${venueLabel}: TBA` : `${venueLabel}: ${ev.venue}`;
          const expanded = mobile && expandedMobileEvents[side] === ev.id;
          const detailsId = `schedule-${side}-${ev.id}${mobile ? "-mobile" : ""}-details`;
          const details = (
            <div className="schedule-row-details" id={mobile ? detailsId : undefined} hidden={mobile && !expanded}>
              <p>{roundsText} <span aria-hidden="true">·</span> {durationText}</p>
              <p>Mode: {ev.mode === "online" ? "Online" : "Offline"}</p>
              <p>{venueText}</p>
              <p title={`${ev.date} · ${timingText}`}>Timing: {timingText}</p>
              <div className="schedule-row-actions">
                <Link href={`/events/${ev.slug}`} className="schedule-row-cta" aria-label={`View ${ev.name} details and timings`}>Details</Link>
                <Link href={eventRegistrationHref(ev.slug)} className="schedule-row-register">Register</Link>
              </div>
            </div>
          );

          return (
            <li key={ev.id} data-sc="row" className={`schedule-event-item${mobile ? " is-mobile-row" : ""}`}>
              <div className="schedule-row-glow" aria-hidden="true" />
              {mobile ? (
                <div className={`schedule-row-motion${expanded ? " is-expanded" : ""}`}>
                  <span className="schedule-row-icon" aria-hidden="true"><EventDomainGlyph id={ev.id} /></span>
                  <div className="schedule-row-copy">
                    <button
                      type="button"
                      className="schedule-mobile-event-toggle"
                      aria-expanded={expanded}
                      aria-controls={detailsId}
                      onClick={() => setExpandedMobileEvents((current) => ({ ...current, [side]: expanded ? null : ev.id }))}
                    >
                      <h3 className="schedule-row-name">{ev.name}</h3>
                      <span className="schedule-row-subtitle">{ev.subtitle}</span>
                      <span className="schedule-mobile-chevron" aria-hidden="true">›</span>
                    </button>
                  </div>
                  {details}
                </div>
              ) : (
                <div className="schedule-row-motion">
                  <span className="schedule-row-icon" aria-hidden="true"><EventDomainGlyph id={ev.id} /></span>
                  <div className="schedule-row-copy">
                    <div className="schedule-row-top">
                      <Link href={`/events/${ev.slug}`} className="schedule-row-link"><h3 className="schedule-row-name">{ev.name}</h3></Link>
                    </div>
                    <p className="schedule-row-subtitle">{ev.subtitle}</p>
                  </div>
                  {details}
                </div>
              )}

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
      className={`schedule-section bg-[#05090D] text-[#E9E1CF]`}
    >
      {/* ============================================================
          Primary 16:9 Royal Chronicle Schedule Stage
          ============================================================ */}
      <div ref={stageRef} className="schedule-stage">
        <div data-sc="bg" className="schedule-plx-bg">
          <Image
            src="/schedule/schedule-council-chamber.webp"
            alt="Moonlit Gothic council chamber with two hanging schedule boards and an ancient map table"
            className="schedule-bg-img"
            fill
            sizes="100vw"
            priority={!asChapter}
            loading={asChapter ? "lazy" : undefined}
            draggable={false}
          />
        </div>

        <div className="schedule-atmosphere" aria-hidden="true">
          <span className="schedule-fog schedule-fog-back" />
          <span className="schedule-fog schedule-fog-front" />
          <span className="schedule-dust schedule-dust-one" />
          <span className="schedule-dust schedule-dust-two" />
        </div>

        {/* Entrance Veil */}
        <div data-sc="veil" className="schedule-veil" aria-hidden="true" />

        <div data-sc="title" className="schedule-title-anchor">
          <TitleTag id="schedule-main-title" className="schedule-title">SCHEDULE</TitleTag>
          <p data-sc="subtitle" className="schedule-main-subtitle">TECHXCELERATE 2027</p>
          <p data-sc="date" className="schedule-main-date">4–5 FEBRUARY 2027</p>
        </div>

        {/* Desktop (>= 1024px): Left Online Events Panel & Right Offline Events Panel */}
        <div
          className="schedule-panel-slot is-left hidden lg:flex"
        >
          {renderPanelBody("ONLINE EVENTS", "4TH FEBRUARY 2027", onlineEvents, "online")}
        </div>

        <div
          className="schedule-panel-slot is-right hidden lg:flex"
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
          {renderPanelBody("ONLINE EVENTS", "4TH FEBRUARY 2027", onlineEvents, "online", true)}
        </article>

        {/* Decorative Hourglass Divider */}
        <div className="schedule-mobile-hourglass-divider" aria-hidden="true">
          <span className="schedule-m-rule" />
          <div className="schedule-m-hg-medallion">
            <svg viewBox="0 0 40 40" className="h-full w-full">
              <circle cx="20" cy="20" r="18" fill="#07131E" stroke="var(--antique-gold)" strokeWidth="1.5" />
              <path d="M13 11h14M13 29h14M15 11c0 5 5 7 5 9s-5 4-5 9M25 11c0 5-5 7-5 9s5 4 5 9" stroke="var(--gold-highlight)" strokeWidth="1.4" fill="none" strokeLinecap="round" />
            </svg>
          </div>
          <span className="schedule-m-rule" />
        </div>

        <article className="schedule-mobile-panel">
          {renderPanelBody("OFFLINE EVENTS", "5TH FEBRUARY 2027", offlineEvents, "offline", true)}
        </article>
      </div>
    </section>
  );
}
