"use client";

import { useState } from "react";
import Link from "next/link";
import type { EventConfig } from "@/types/event";
import { isTBA } from "@/content/events";

type DayTab = "all" | "day1" | "day2";
type ModeFilter = "all" | "online" | "offline";

export default function ScheduleView({ events }: { events: EventConfig[] }) {
  const [activeDay, setActiveDay] = useState<DayTab>("all");
  const [modeFilter, setModeFilter] = useState<ModeFilter>("all");

  const day1Ids = new Set(["valorant"]);
  const day2Ids = new Set(["valorant"]);

  const filteredByDay =
    activeDay === "all"
      ? events
      : activeDay === "day1"
        ? events.filter((e) => day1Ids.has(e.id))
        : events.filter((e) => day2Ids.has(e.id));

  const unscheduledDayNotice = activeDay !== "all";
  const otherFestEvents = activeDay === "all" ? [] : events.filter((e) => !day1Ids.has(e.id));

  const visibleEvents = filteredByDay.filter((e) =>
    modeFilter === "all" ? true : e.mode === modeFilter
  );

  const visiblePendingScheduleEvents = otherFestEvents.filter((e) =>
    modeFilter === "all" ? true : e.mode === modeFilter
  );

  return (
    <div className="mx-auto max-w-6xl px-6 sm:px-10">
      {/* Day Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mb-6">
        <button
          type="button"
          onClick={() => setActiveDay("all")}
          className={`px-6 sm:px-8 py-3.5 rounded-lg font-display text-xs uppercase tracking-widest transition-all cursor-pointer ${
            activeDay === "all"
              ? "bg-gold text-navy-950 font-semibold shadow-lg shadow-gold/15"
              : "border border-gold/25 bg-navy-900/60 text-ivory/80 hover:text-ivory hover:border-gold/50"
          }`}
          aria-pressed={activeDay === "all"}
        >
          All Events &middot; 4&ndash;5 Feb 2027
        </button>

        <button
          type="button"
          onClick={() => setActiveDay("day1")}
          className={`px-6 sm:px-8 py-3.5 rounded-lg font-display text-xs uppercase tracking-widest transition-all cursor-pointer ${
            activeDay === "day1"
              ? "bg-gold text-navy-950 font-semibold shadow-lg shadow-gold/15"
              : "border border-gold/25 bg-navy-900/60 text-ivory/80 hover:text-ivory hover:border-gold/50"
          }`}
          aria-pressed={activeDay === "day1"}
        >
          Day 1 &middot; 4 February 2027
        </button>

        <button
          type="button"
          onClick={() => setActiveDay("day2")}
          className={`px-6 sm:px-8 py-3.5 rounded-lg font-display text-xs uppercase tracking-widest transition-all cursor-pointer ${
            activeDay === "day2"
              ? "bg-gold text-navy-950 font-semibold shadow-lg shadow-gold/15"
              : "border border-gold/25 bg-navy-900/60 text-ivory/80 hover:text-ivory hover:border-gold/50"
          }`}
          aria-pressed={activeDay === "day2"}
        >
          Day 2 &middot; 5 February 2027
        </button>
      </div>

      {/* Mode Filter */}
      <div className="flex items-center justify-center gap-2 mb-12">
        {(["all", "online", "offline"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setModeFilter(m)}
            aria-pressed={modeFilter === m}
            className={`px-4 py-1.5 rounded-full text-[0.68rem] font-display uppercase tracking-wider border transition-colors cursor-pointer ${
              modeFilter === m
                ? "border-gold bg-gold/15 text-gold-bright"
                : "border-gold/20 bg-navy-900/40 text-cream/70 hover:text-ivory"
            }`}
          >
            {m === "all" ? "All Modes (10)" : m === "online" ? "Online (5)" : "On-Campus / Offline (5)"}
          </button>
        ))}
      </div>

      {/* Confirmed Day Events */}
      {visibleEvents.length > 0 && (
        <div className="space-y-6">
          {visibleEvents.map((ev) => (
            <EventScheduleCard key={ev.id} ev={ev} />
          ))}
        </div>
      )}

      {/* Honest Day-wise TBA Breakdown */}
      {unscheduledDayNotice && visiblePendingScheduleEvents.length > 0 && (
        <div className="mt-12 space-y-6">
          <div className="rounded-lg border border-gold/20 bg-navy-900/40 p-5 text-center">
            <p className="label text-[0.68rem] text-gold-bright mb-1">Day Slot Allocation Pending</p>
            <p className="font-serif text-sm italic text-cream/75 max-w-2xl mx-auto">
              Exact Day 1 vs Day 2 slot allocations and reporting times for the competitions below have not yet been
              finalized by the organizing committee and are currently marked TBA across 4&ndash;5 February 2027.
            </p>
          </div>
          <div className="space-y-6">
            {visiblePendingScheduleEvents.map((ev) => (
              <EventScheduleCard key={ev.id} ev={ev} />
            ))}
          </div>
        </div>
      )}

      {/* Pending Schedule Note (FR-03) */}
      <div className="mt-16 rounded-lg border border-gold/15 bg-navy-900/40 p-6 text-center">
        <p className="label text-[0.68rem] text-gold/80 mb-1">Schedule Notice &middot; FR-03</p>
        <p className="font-serif text-sm italic text-cream/70 max-w-2xl mx-auto">
          Detailed hour-by-hour time slots and exact on-campus hall numbers are awaiting final allotment from the
          organizing committee. Only verified dates and round durations from official event documents are shown.
        </p>
      </div>
    </div>
  );
}

function EventScheduleCard({ ev }: { ev: EventConfig }) {
  return (
    <div className="rounded-lg border border-gold/20 bg-navy-900/70 p-6 backdrop-blur-sm relative overflow-hidden transition-all hover:border-gold/45">
      <span className="realm-corners" aria-hidden="true" />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="rounded bg-gold/10 border border-gold/25 px-2 py-0.5 text-[0.65rem] font-display uppercase tracking-wider text-gold-bright">
              {ev.domain}
            </span>
            <span
              className={`rounded px-2 py-0.5 text-[0.65rem] font-display uppercase tracking-wider ${
                ev.mode === "online" ? "bg-cyan-950/60 text-cyan-300" : "bg-amber-950/60 text-amber-300"
              }`}
            >
              {ev.mode === "online" ? "Online" : "On-Campus"}
            </span>
            {ev.status === "pending" && (
              <span className="rounded bg-amber-950/40 border border-amber-500/30 px-2 py-0.5 text-[0.65rem] font-display uppercase tracking-wider text-amber-200">
                Details Pending
              </span>
            )}
          </div>

          <h3 className="font-display text-xl sm:text-2xl font-semibold text-ivory">
            {ev.name}
          </h3>
          <p className="font-serif text-sm italic text-cream/70">
            {ev.subtitle}
          </p>
          {ev.rounds.length > 0 && (
            <p className="font-sans text-xs text-cream/60 pt-1">
              {ev.rounds.length} {ev.rounds.length === 1 ? "Round" : "Rounds"} &middot; Duration:{" "}
              {isTBA(ev.duration) ? <span className="realm-tba">{ev.duration}</span> : ev.duration}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:items-end gap-2 shrink-0">
          <div className="text-sm font-sans sm:text-right">
            <span className="text-gold/80 label text-[0.65rem] block sm:text-right">Date &amp; Timing</span>
            <span className="text-ivory font-medium block">
              {ev.date} &middot;{" "}
              {isTBA(ev.time) ? <span className="realm-tba">{ev.time}</span> : ev.time}
            </span>
            <span className="text-cream/60 block text-xs mt-0.5">
              {ev.venue}
            </span>
          </div>

          <Link
            href={`/events/${ev.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-display uppercase tracking-wider text-gold-bright hover:text-white mt-1"
          >
            View Event Page &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
