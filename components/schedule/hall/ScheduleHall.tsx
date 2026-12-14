"use client";

import SilverSweep from "@/components/scroll/SilverSweep";
import { memo, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import Link from "next/link";
import type { EventConfig } from "@/types/event";
import { eventDays, eventRegistrationHref } from "@/content/site";
import { BoardEmblem, BoardFoot, EventEmblem, MetaIcon, TitleDivider } from "./ScheduleEmblems";
import { metaOf } from "../eventMeta";
import Raven from "../Raven";
import Wave from "@/components/fx/Wave";
import "./schedule-hall.css";

const BOARDS = [
  { side: "online", heading: "Online Events", ...eventDays.online },
  { side: "offline", heading: "Offline Events", ...eventDays.offline },
] as const;


const HallScenery = memo(function HallScenery() {
  return (
    <div className="sh-env" aria-hidden="true">
      <span className="sh-vault" />
      {(["l", "r"] as const).map((side) => (
        <div className={`sh-wall is-${side}`} key={side}>
          <span className="sh-wall-art" />
          <span className="sh-sky"><i className="sh-cloud" /></span>
          {side === "r" && <span className="sh-moon" />}
          <span className="sh-hanging wc"><Wave /></span>
          {side === "l" && (
            <>
              <span className="sh-glow is-upper" />
              <span className="sh-glow is-lower" />
              {["a", "b", "c", "d"].map((f) => <span className={`sh-flame is-${f}`} key={f} />)}
              {[0, 1, 2, 3, 4].map((n) => <span className="sh-ember" key={n} style={{ "--n": n } as CSSProperties} />)}
            </>
          )}
        </div>
      ))}
      <span className="sh-fog is-a" />
      <span className="sh-fog is-b" />
      {Array.from({ length: 8 }, (_, n) => <span className="sh-dust" key={n} style={{ "--n": n } as CSSProperties} />)}
    </div>
  );
});

type SelectEvent = (e: MouseEvent<HTMLAnchorElement>, event: EventConfig) => void;

function Board({ side, heading, day, monthYear, date, events, titleTag, onSelect }: (typeof BOARDS)[number] & { events: EventConfig[]; titleTag: "h3" | "h2"; onSelect: SelectEvent }) {
  const Heading = titleTag;
  const RowTitle = titleTag === "h3" ? "h4" : "h3";
  return (
    <article className="sh-board" data-side={side} aria-labelledby={`sh-board-${side}`}>
      <span className="sh-board-body" aria-hidden="true" />
      <header className="sh-head">
        <span className="sh-head-art" aria-hidden="true" />
        <span className="sh-head-light" aria-hidden="true" />
        <span className="sh-head-emblem"><BoardEmblem side={side} /></span>
        <Heading className="sh-head-title" id={`sh-board-${side}`}>{heading}</Heading>
        <p className="sh-ribbon"><span>{day}<sup>th</sup> {monthYear}</span></p>
        <span className="sh-drape is-l wc" aria-hidden="true"><Wave /></span>
        <span className="sh-drape is-r wc" aria-hidden="true"><Wave /></span>
      </header>

      <ol className="sh-rows">
        {events.map((ev, index) => (
          <li className="sh-row" key={ev.id} data-event={ev.id} style={{ "--i": index } as CSSProperties}>
            <span className="sh-badge" aria-hidden="true"><EventEmblem id={ev.id} /></span>
            <div className="sh-copy">
              <RowTitle className="sh-name">
                <Link href={`/events/${ev.slug}`} onClick={(e) => onSelect(e, ev)} prefetch={false} aria-haspopup="dialog">
                  <span className="sh-number">{String(index + 1).padStart(2, "0")}.</span> {ev.name}
                </Link>
              </RowTitle>
              <p className="sh-sub">{ev.subtitle}</p>
              {ev.date !== date && <p className="sh-sub">{ev.date}</p>}
              <p className="sh-actions">
                <Link href={`/events/${ev.slug}`} onClick={(e) => onSelect(e, ev)} prefetch={false} aria-haspopup="dialog" aria-label={`Details for ${ev.name}`}>Details</Link>
                <Link href={eventRegistrationHref(ev.slug)} aria-label={`Register for ${ev.name}`}>Register</Link>
              </p>
            </div>
            <span className="sh-rule" aria-hidden="true" />
            <ul className="sh-meta">
              {metaOf(ev, side).map((item) => (
                <li key={item.label}>
                  <MetaIcon kind={item.kind} />
                  <span>{item.label}: {item.value}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <div className="sh-board-foot" aria-hidden="true"><BoardFoot /></div>
    </article>
  );
}

/** Desktop schedule (1024px and up). Smaller screens keep the stacked panels in ScheduleView. */
export default function ScheduleHall({ online, offline, asChapter, onSelect }: { online: EventConfig[]; offline: EventConfig[]; asChapter: boolean; onSelect: SelectEvent }) {
  const ref = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);
  const [live, setLive] = useState(false);
  const TitleTag = asChapter ? "h2" : "h1";
  const boardTag = asChapter ? "h3" : "h2";

  // reveal once; keep the scenery moving only while the hall is on screen
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setLive(entry.isIntersecting);
        if (entry.intersectionRatio > 0 && entry.boundingClientRect.top < window.innerHeight * 0.75) setEntered(true);
      },
      { threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.3, 0.45, 0.6] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="sh" data-in={entered} data-live={live}>
      <div className="sh-stage">
        <HallScenery />

        <div className="sh-crest">
          <span className="sh-crest-art" aria-hidden="true" />
          <Raven cut="d" />
          <TitleTag className="sh-title"><SilverSweep>Schedule</SilverSweep></TitleTag>
          <TitleDivider className="sh-title-rule" />
        </div>

        <div className="sh-boards">
          {BOARDS.map((board) => (
            <Board key={board.side} {...board} events={board.side === "online" ? online : offline} titleTag={boardTag} onSelect={onSelect} />
          ))}
        </div>

        <div className="sh-table" aria-hidden="true">
          <span className="sh-table-art" />
          <span className="sh-glow is-table" />
          <span className="sh-flame is-e" />
          <span className="sh-flame is-f" />
          <span className="sh-sand" />
        </div>
      </div>
    </div>
  );
}
