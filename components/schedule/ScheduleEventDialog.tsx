"use client";

import Link from "next/link";
import { useEffect, useId, useRef } from "react";
import { eventRegistrationHref } from "@/content/site";
import type { EventConfig } from "@/types/event";
import { MetaIcon } from "./hall/ScheduleEmblems";
import { metaOf } from "./eventMeta";
import "./schedule-event-dialog.css";

export default function ScheduleEventDialog({ event, onClose }: { event: EventConfig; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const detailsRef = useRef<HTMLAnchorElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    closeRef.current?.focus({ preventScroll: true });
    return () => { dialog.close(); };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="sp-sheet"
      aria-labelledby={titleId}
      data-lenis-prevent
      onClose={(e) => { if (!e.currentTarget.open) onClose(); }}
      onClick={(e) => {
        if (e.target !== e.currentTarget) return;
        const { left, right, top, bottom } = e.currentTarget.getBoundingClientRect();
        if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) e.currentTarget.close();
      }}
      onKeyDown={(e) => {
        if (e.key !== "Tab") return;
        const from = e.shiftKey ? closeRef.current : detailsRef.current;
        if (e.target !== from) return;
        e.preventDefault();
        (e.shiftKey ? detailsRef.current : closeRef.current)?.focus();
      }}
    >
      <button ref={closeRef} type="button" className="sp-sheet-x" onClick={() => dialogRef.current?.close()} aria-label="Close">×</button>
      <p className="sp-sheet-kind">{event.mode === "online" ? "Online" : "Offline"} · {event.date}</p>
      <h3 className="sp-sheet-title" id={titleId}>{event.name}</h3>
      <p className="sp-sheet-sub">{event.subtitle}</p>
      <ul className="sp-sheet-meta">
        {metaOf(event, event.mode).map((item) => (
          <li key={item.label}>
            <MetaIcon kind={item.kind} />
            <span>{item.label}: {item.value}</span>
          </li>
        ))}
      </ul>
      <div className="sp-sheet-actions">
        <Link className="is-primary" href={eventRegistrationHref(event.slug)}>Register</Link>
        <Link ref={detailsRef} href={`/events/${event.slug}`}>Full details</Link>
      </div>
    </dialog>
  );
}
