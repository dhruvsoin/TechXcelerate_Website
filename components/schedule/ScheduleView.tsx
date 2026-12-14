"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { EventConfig } from "@/types/event";
import { realmAudio } from "@/components/sound/realm-audio";
import ScheduleHall from "./hall/ScheduleHall";
import SchedulePhone from "./phone/SchedulePhone";
import ScheduleEventDialog from "./ScheduleEventDialog";

gsap.registerPlugin(ScrollTrigger);

const ONLINE_ORDER = ["hackathon", "promptathon", "ctf", "valorant", "tech-quiz"] as const;
const OFFLINE_ORDER = ["data-forge", "it-manager", "architecture-pitch", "anime-design", "genesischain-quest"] as const;

function sortByOrder(events: EventConfig[], order: readonly string[]): EventConfig[] {
  const index = new Map(order.map((id, idx) => [id, idx]));
  return [...events]
    .filter((ev) => index.has(ev.id))
    .sort((a, b) => (index.get(a.id) ?? 99) - (index.get(b.id) ?? 99));
}

export default function ScheduleView({
  events,
  asChapter = false,
}: {
  events: EventConfig[];
  asChapter?: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const opener = useRef<HTMLAnchorElement>(null);
  const [selected, setSelected] = useState<EventConfig | null>(null);

  const showEvent = (e: MouseEvent<HTMLAnchorElement>, event: EventConfig) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    opener.current = e.currentTarget;
    setSelected(event);
  };

  const onlineEvents = sortByOrder(events, ONLINE_ORDER);
  const offlineEvents = sortByOrder(events, OFFLINE_ORDER);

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

    return () => {
      audioTrigger?.kill();
      realmAudio?.ascent(0);
    };
  }, [asChapter]);

  return (
    <section
      ref={sectionRef}
      id={asChapter ? "schedule" : "schedule-citadel"}
      data-chapter={asChapter ? "schedule" : undefined}
      aria-label="Schedule"
      className="schedule-section bg-[#05090D] text-[#E9E1CF]"
    >
      {/* 1024px and up */}
      <ScheduleHall online={onlineEvents} offline={offlineEvents} asChapter={asChapter} onSelect={showEvent} />
      {/* phones and tablets */}
      <SchedulePhone online={onlineEvents} offline={offlineEvents} asChapter={asChapter} onSelect={showEvent} />
      {selected && <ScheduleEventDialog event={selected} onClose={() => {
        setSelected(null);
        opener.current?.focus({ preventScroll: true });
      }} />}

      {/* Subtle Official Notice Preserving Existing FR-03 Disclosure on Desktop & All Sizes */}
      <div className="schedule-footnote-bar">
        <p className="schedule-footnote-text">
          Schedule Notice · Detailed hour-by-hour time slots and exact on-campus hall numbers are awaiting final
          allotment from the organizing committee (all timings marked TBA where unconfirmed across 4–5 February 2027).
        </p>
      </div>
    </section>
  );
}
