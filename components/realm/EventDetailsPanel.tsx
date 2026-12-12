"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { EVENTS, isTBA } from "@/content/events";
import { LANDMARKS } from "@/content/realm-map";
import { eventRegistrationHref } from "@/content/site";
import { realmActions, realmStore, useRealm } from "./realm-store";
import { playSfx } from "@/components/sound/realm-audio";

function register() {
  playSfx("seal");
  realmActions.closeDetails();
}

const Value = ({ v }: { v: string }) => (isTBA(v) ? <span className="realm-tba">{v}</span> : <>{v}</>);

/** Compact card shown when the camera arrives at a location, plus the full details panel. */
export default function EventDetailsPanel() {
  const active = useRealm((s) => s.active);
  const arrived = useRealm((s) => s.arrived);
  const open = useRealm((s) => s.detailsOpen);
  const dialogRef = useRef<HTMLDivElement>(null);
  const detailsButtonRef = useRef<HTMLButtonElement>(null);
  const ev = active >= 0 ? EVENTS[active] : null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    const trigger = detailsButtonRef.current;
    const focusable = () => Array.from(dialog.querySelectorAll<HTMLElement>("button:not(:disabled), a[href]"));
    focusable()[0]?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        realmActions.closeDetails();
      } else if (e.key === "Tab") {
        const items = focusable();
        const edge = e.shiftKey ? items[0] : items.at(-1);
        if (document.activeElement !== edge && dialog.contains(document.activeElement)) return;
        e.preventDefault();
        (e.shiftKey ? items.at(-1) : items[0])?.focus({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (trigger?.isConnected && !realmStore.get().transitionSlug) trigger.focus({ preventScroll: true });
    };
  }, [open]);

  if (!ev) return null;
  const place = LANDMARKS[ev.landmark].label;
  const handleEnterPage = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    realmActions.enterEventDecree(active, ev.slug);
  };

  return (
    <>
      <section className={`realm-card ${arrived && !open ? "is-visible" : ""}`} aria-live="polite" aria-label={`${ev.name} — ${place}`}>
        <span className="realm-corners" aria-hidden="true" />
        <p className="realm-card-kicker">
          {ev.mode === "online" ? "Online" : "Offline"} · {place}
        </p>
        <h3 className="realm-card-title">{ev.name}</h3>
        <dl className="realm-card-facts">
          <div><dt>When</dt><dd><Value v={ev.dateTime} /></dd></div>
          <div><dt>Where</dt><dd><Value v={ev.venue} /></dd></div>
          <div><dt>Team</dt><dd><Value v={ev.teamSize} /></dd></div>
        </dl>
        <div className="realm-card-actions">
          <Link href={eventRegistrationHref(ev.id)} onClick={register} className="realm-btn-gold">
            Register Now
          </Link>
          <Link href={`/events/${ev.slug}`} prefetch={arrived} onClick={handleEnterPage} className="realm-btn-line">
            Event Page
          </Link>
          <button ref={detailsButtonRef} type="button" className="realm-btn-line" onClick={realmActions.openDetails}>
            Details
          </button>
        </div>
      </section>

      {open && (
        <div className="realm-details-backdrop" onClick={realmActions.closeDetails}>
          <div
            ref={dialogRef}
            className="realm-details"
            role="dialog"
            aria-modal="true"
            aria-labelledby="realm-details-title"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="realm-corners" aria-hidden="true" />
            <button type="button" className="realm-back" onClick={realmActions.closeDetails}>
              ← Back to Map
            </button>
            <p className="realm-card-kicker">
              {ev.mode === "online" ? "Online" : "Offline"} competition · {place}
            </p>
            <h3 id="realm-details-title" className="realm-details-title">{ev.name}</h3>
            <p className="realm-details-desc"><Value v={ev.description} /></p>
            <dl className="realm-details-grid">
              <div><dt>Category</dt><dd><Value v={ev.category} /></dd></div>
              <div><dt>Mode</dt><dd>{ev.mode === "online" ? "Online" : "Offline"}{!ev.modeConfirmed && <span className="realm-tba"> (to confirm)</span>}</dd></div>
              <div><dt>Date &amp; time</dt><dd><Value v={ev.dateTime} /></dd></div>
              <div><dt>Venue</dt><dd><Value v={ev.venue} /></dd></div>
              <div><dt>Team size</dt><dd><Value v={ev.teamSize} /></dd></div>
              <div><dt>Fee</dt><dd><Value v={ev.fee} /></dd></div>
            </dl>
            <h4 className="realm-details-sub">Rules &amp; guidelines</h4>
            {ev.rules.length ? (
              <ul className="realm-details-rules">{ev.rules.map((r) => <li key={r}>{r}</li>)}</ul>
            ) : (
              <p className="realm-details-desc"><span className="realm-tba">To be announced</span></p>
            )}
            <div className="realm-card-actions">
              <Link href={eventRegistrationHref(ev.id)} onClick={register} className="realm-btn-gold">
                Register Now
              </Link>
              <Link href={`/events/${ev.slug}`} prefetch={true} onClick={handleEnterPage} className="realm-btn-line">
                Open Full Event Page &rarr;
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
