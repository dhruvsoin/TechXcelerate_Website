import type { EventConfig } from "@/types/event";
import { isTBA } from "@/content/events";
import type { MetaKind } from "./hall/ScheduleEmblems";

type Side = "online" | "offline";

/** The venue as the event data states it, without the "Online ·" / "On Campus ·" the Mode line already says. */
function placeOf(venue: string): string {
  const place = venue.replace(/^(Online|On Campus)\s*·\s*/, "").replace(/^Online \((.+)\)$/, "$1").trim();
  return place ? place[0].toUpperCase() + place.slice(1) : "TBA";
}

export function metaOf(ev: EventConfig, side: Side): { kind: MetaKind; label: string; value: string }[] {
  return [
    { kind: "rounds", label: "Rounds", value: ev.rounds.length > 0 ? String(ev.rounds.length) : "TBA" },
    { kind: "duration", label: "Duration", value: ev.duration || "TBA" },
    { kind: side === "online" ? "mode-online" : "mode-offline", label: "Mode", value: ev.mode === "online" ? "Online" : "Offline" },
    { kind: side === "online" ? "platform" : "venue", label: side === "online" ? "Platform" : "Venue", value: placeOf(ev.venue ?? "") },
    { kind: "timing", label: "Timing", value: isTBA(ev.time) ? "TBA" : ev.time },
  ];
}
