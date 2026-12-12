"use client";

import SilverSweep from "@/components/scroll/SilverSweep";
import Link from "next/link";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import type { EventConfig } from "@/types/event";
import { BoardEmblem, EventEmblem, MetaIcon } from "@/components/schedule/hall/ScheduleEmblems";
import { metaOf } from "@/components/schedule/eventMeta";
import { eventDays, eventRegistrationHref } from "@/content/site";
import { Embers, Fire, Motes, at } from "@/components/mobile/SceneBits";
import Raven from "@/components/schedule/Raven";
import { useScene } from "@/components/mobile/useScene";
import "./schedule-phone.css";

const ART = 738; // width of the picture the layers were cut from

const BOARDS = [
  { side: "online", heading: "Online Events", ...eventDays.online },
  { side: "offline", heading: "Offline Events", ...eventDays.offline },
] as const;

interface Props {
  online: EventConfig[];
  offline: EventConfig[];
  asChapter: boolean;
}

/** The schedule on phones and tablets (below 1024px). Wider screens use ScheduleHall. */
export default function SchedulePhone({ online, offline, asChapter }: Props) {
  const scene = useScene(asChapter);
  const Title = asChapter ? "h2" : "h1";
  const Heading = asChapter ? "h3" : "h2";
  const RowTitle = asChapter ? "h4" : "h3";
  const [open, setOpen] = useState<{ ev: EventConfig; side: "online" | "offline" } | null>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLElement | null>(null);

  // tapping an event opens its facts in a small sheet; a modified tap (new tab) still follows the link
  const show = (e: MouseEvent<HTMLAnchorElement>, ev: EventConfig, side: "online" | "offline") => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    back.current = e.currentTarget;
    setOpen({ ev, side });
  };
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", close);
    sheet.current?.focus();
    const opener = back.current;
    return () => {
      window.removeEventListener("keydown", close);
      opener?.focus();
    };
  }, [open]);

  return (
    <div className="sp mx" {...scene}>
      <div className="sp-column">
        <div className="sp-crest">
          <div className="mx-env" aria-hidden="true">
            <span className="sp-top" />
            <Raven cut="p" style={at(ART, 372, 79, 152, 114)} />
            <span className="mx-cloud" style={at(ART, 540, 70, 300, 90)} />
            <span className="mx-moon" style={at(ART, 556, 47, 130, 130)} />
            <Fire art={ART} x={31} y={188} size={25} />
            <Fire art={ART} x={707} y={188} size={25} delay={-0.9} />
            <Embers art={ART} x={31} y={168} count={3} />
            <Embers art={ART} x={707} y={168} count={3} />
          </div>
          <Title className="sp-title"><SilverSweep>Schedule</SilverSweep></Title>
        </div>

        {BOARDS.map((board, b) => {
          const events = board.side === "online" ? online : offline;
          return (
            <section className="sp-board mx-in" key={board.side} aria-labelledby={`sp-${board.side}`} style={{ "--d": `${0.15 + b * 0.15}s` } as CSSProperties}>
              <header className="sp-head">
                <span className="sp-head-light mx-deco mx-sheen" aria-hidden="true" />
                <Heading className="sp-heading" id={`sp-${board.side}`}>
                  <span className="sp-heading-mark" aria-hidden="true"><BoardEmblem side={board.side} /></span>
                  {board.heading}
                </Heading>
              </header>
              <div className="sp-body">
                <p className="sp-ribbon"><span>{board.day}<sup>th</sup> {board.monthYear}</span></p>
                <ol className="sp-rows">
                  {events.map((event, n) => (
                    <li className="mx-in" key={event.id} style={{ "--d": `${0.25 + b * 0.15 + n * 0.07}s` } as CSSProperties}>
                      <Link className="sp-row" href={`/events/${event.slug}`} data-event={event.id} onClick={(e) => show(e, event, board.side)}>
                        <span className="sp-flag" aria-hidden="true"><EventEmblem id={event.id} /></span>
                        <span className="sp-text">
                          <RowTitle className="sp-name">{String(n + 1).padStart(2, "0")}. {event.name}</RowTitle>
                          <span className="sp-sub">{event.subtitle}</span>
                          {event.date !== board.date && <span className="sp-sub">{event.date}</span>}
                        </span>
                        <svg className="sp-chevron" viewBox="0 0 12 20" aria-hidden="true">
                          <path d="m2.5 2.5 7 7.5-7 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="sp-foot" aria-hidden="true"><span className="sp-star-light" /></div>
            </section>
          );
        })}

        {open && createPortal(
          <div className="sp-sheet-wrap" onClick={() => setOpen(null)}>
            <div
              ref={sheet}
              className="sp-sheet"
              role="dialog"
              aria-modal="true"
              aria-labelledby="sp-sheet-title"
              tabIndex={-1}
              onClick={(e) => e.stopPropagation()}
            >
              <button type="button" className="sp-sheet-x" onClick={() => setOpen(null)} aria-label="Close">×</button>
              <p className="sp-sheet-kind">{open.side === "online" ? "Online" : "Offline"} · {open.ev.date}</p>
              <h3 className="sp-sheet-title" id="sp-sheet-title">{open.ev.name}</h3>
              <p className="sp-sheet-sub">{open.ev.subtitle}</p>
              <ul className="sp-sheet-meta">
                {metaOf(open.ev, open.side).map((item) => (
                  <li key={item.label}>
                    <MetaIcon kind={item.kind} />
                    <span>{item.label}: {item.value}</span>
                  </li>
                ))}
              </ul>
              <div className="sp-sheet-actions">
                <Link className="is-primary" href={eventRegistrationHref(open.ev.slug)}>Register</Link>
                <Link href={`/events/${open.ev.slug}`}>Full details</Link>
              </div>
            </div>
          </div>,
          document.body,
        )}

        <div className="sp-floor" aria-hidden="true">
          <span className="mx-deco sp-floor-art" />
          <span className="mx-deco sp-floor-light" />
          <span className="mx-deco mx-fog" style={at(ART, 300, 40, 720, 120)} />
          <span className="mx-deco mx-fog is-slow" style={at(ART, 480, 66, 700, 110)} />
          <Motes count={4} />
        </div>
      </div>
    </div>
  );
}
