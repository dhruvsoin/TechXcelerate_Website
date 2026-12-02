"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { EventConfig } from "@/types/event";
import { site, TBA } from "@/content/site";
import { realmAudio } from "@/components/sound/realm-audio";
import LivingChamber from "./LivingChamber";
import MessengerCrowFlight, { type DeliveryPhase } from "./MessengerCrowFlight";

gsap.registerPlugin(ScrollTrigger);

const SUBJECT_OPTIONS = [
  "General Festival Inquiry",
  "Registration & Eligibility",
  "Competition Rules & Guidelines",
  "Event Logistics & Schedule",
  "Technical / Platform Support",
] as const;

interface ContactViewProps {
  events: EventConfig[];
  asChapter?: boolean;
}

export default function ContactView({ events, asChapter = false }: ContactViewProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const perchPatchRef = useRef<HTMLImageElement>(null);
  const typingRef = useRef(0);
  const focusRef = useRef(0);
  const crowOutRef = useRef(0);
  const typingTimerRef = useRef<number>(0);
  const hasPlayedRef = useRef(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: SUBJECT_OPTIONS[0] as string,
    message: "",
    website: "", // honeypot
  });

  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [phase, setPhase] = useState<DeliveryPhase>("idle");
  const [receiptInfo, setReceiptInfo] = useState<{ name: string; subject: string; provider: string } | null>(null);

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
        // Phase IV (3-4s): Parchment form borders & fields staggered entrance
        .fromTo(q("[data-ch=parchment]"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.9 }, 2.75)
        .fromTo(q("[data-ch=field]"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.09 }, 3.05);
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
      window.clearTimeout(typingTimerRef.current);
      audioTrigger.kill();
      mm.revert();
      realmAudio?.chamber(0);
    };
  }, [asChapter]);

  const handleFieldFocus = (field: string) => {
    setFocusedField(field);
    focusRef.current = 1;
  };

  const handleFieldBlur = () => {
    setFocusedField(null);
    focusRef.current = 0;
  };

  const handleMessageChange = (val: string) => {
    setFormData((prev) => ({ ...prev, message: val }));
    typingRef.current = 1;
    window.clearTimeout(typingTimerRef.current);
    typingTimerRef.current = window.setTimeout(() => {
      typingRef.current = 0;
    }, 1600);
  };

  const handleCrowTakeoff = useCallback(() => {
    crowOutRef.current = 1;
    if (perchPatchRef.current) {
      perchPatchRef.current.style.opacity = "1";
    }
  }, []);

  const handleDeliveryComplete = useCallback(() => {
    setPhase("delivered");
  }, []);

  const handleSkipFlight = useCallback(() => {
    handleCrowTakeoff();
    setPhase("delivered");
  }, [handleCrowTakeoff]);

  const handleResetForm = () => {
    crowOutRef.current = 0;
    if (perchPatchRef.current) {
      perchPatchRef.current.style.opacity = "0";
    }
    setPhase("idle");
    setErrorMsg(null);
    setReceiptInfo(null);
    setFormData({
      name: "",
      email: "",
      phone: "",
      subject: SUBJECT_OPTIONS[0],
      message: "",
      website: "",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || phase === "sealing" || phase === "launched") return;

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedMsg = formData.message.trim();

    if (trimmedName.length < 2) {
      setErrorMsg("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (trimmedMsg.length < 10) {
      setErrorMsg("Please write a message of at least 10 characters.");
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        provider?: string;
      };

      if (!res.ok || !data.ok) {
        setErrorMsg(
          data.error ||
            "Dispatch could not be completed at this moment. Please contact our competition coordinators listed below.",
        );
        return;
      }

      setReceiptInfo({
        name: trimmedName,
        subject: formData.subject,
        provider: data.provider || "relay",
      });
      setPhase("sealing");
    } catch {
      setErrorMsg("Network interruption while dispatching message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const renderInfoContent = () => (
    <div className="chamber-info-inner">
      <h2 className="chamber-info-title">Get in Touch</h2>
      <p className="chamber-info-desc">
        Questions regarding {site.name} 2027 competitions, schedules, or event guidelines? Dispatch a message or reach
        our competition coordinators directly.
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
            <span className="chamber-info-label">Official Desk Email</span>
            <span className="chamber-info-value text-cream/80">{TBA} (Pending Official Release)</span>
          </div>
        </li>
        <li>
          <span className="chamber-info-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z" />
            </svg>
          </span>
          <div>
            <span className="chamber-info-label">Event Helplines</span>
            <a href="#coordinators-directory" className="chamber-info-link">
              View Verified Coordinator Phones &darr;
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

  const renderFormContent = (prefix: string) => {
    if (phase === "delivered" && receiptInfo) {
      return (
        <div className="chamber-success-box" role="status" aria-live="polite">
          <p className="chamber-success-kicker">Royal Dispatch Confirmed</p>
          <h2 className="chamber-form-heading">Message Delivered</h2>
          <div className="chamber-form-rule" aria-hidden="true" />
          <p className="chamber-success-title">
            &ldquo;Your message has been sent across the realm.&rdquo;
          </p>
          <p className="chamber-success-body">
            Thank you, <strong>{receiptInfo.name}</strong>. Your inquiry regarding{" "}
            <strong>{receiptInfo.subject}</strong> was accepted and forwarded to the organizing committee.
          </p>
          <button type="button" onClick={handleResetForm} className="chamber-send-btn mt-4">
            <span>SEND ANOTHER MESSAGE</span>
          </button>
        </div>
      );
    }

    return (
      <form onSubmit={handleSubmit} className="chamber-form" noValidate>
        <h2 className="chamber-form-heading">Send a Message</h2>
        <div className="chamber-form-rule" aria-hidden="true" />

        {errorMsg && (
          <div role="alert" className="chamber-form-error">
            {errorMsg}
          </div>
        )}

        {/* Anti-spam honeypot */}
        <input
          type="text"
          name="website"
          value={formData.website}
          onChange={(e) => setFormData((p) => ({ ...p, website: e.target.value }))}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

        <div data-ch="field" className="chamber-field-row">
          <div className={`chamber-input-wrap ${focusedField === "name" ? "is-focused" : ""}`}>
            <label htmlFor={`${prefix}-name`} className="chamber-label">
              Your Name *
            </label>
            <input
              id={`${prefix}-name`}
              type="text"
              required
              disabled={submitting || phase !== "idle"}
              value={formData.name}
              onFocus={() => handleFieldFocus("name")}
              onBlur={handleFieldBlur}
              onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
              placeholder="Enter your name"
              className="chamber-input"
            />
          </div>

          <div className={`chamber-input-wrap ${focusedField === "email" ? "is-focused" : ""}`}>
            <label htmlFor={`${prefix}-email`} className="chamber-label">
              Your Email *
            </label>
            <input
              id={`${prefix}-email`}
              type="email"
              required
              disabled={submitting || phase !== "idle"}
              value={formData.email}
              onFocus={() => handleFieldFocus("email")}
              onBlur={handleFieldBlur}
              onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
              placeholder="you@example.com"
              className="chamber-input"
            />
          </div>
        </div>

        <div data-ch="field" className="chamber-field-row">
          <div className={`chamber-input-wrap ${focusedField === "subject" ? "is-focused" : ""}`}>
            <label htmlFor={`${prefix}-subject`} className="chamber-label">
              Subject *
            </label>
            <select
              id={`${prefix}-subject`}
              disabled={submitting || phase !== "idle"}
              value={formData.subject}
              onFocus={() => handleFieldFocus("subject")}
              onBlur={handleFieldBlur}
              onChange={(e) => setFormData((p) => ({ ...p, subject: e.target.value }))}
              className="chamber-input chamber-select"
            >
              {SUBJECT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className={`chamber-input-wrap ${focusedField === "phone" ? "is-focused" : ""}`}>
            <label htmlFor={`${prefix}-phone`} className="chamber-label">
              Phone (Optional)
            </label>
            <input
              id={`${prefix}-phone`}
              type="tel"
              disabled={submitting || phase !== "idle"}
              value={formData.phone}
              onFocus={() => handleFieldFocus("phone")}
              onBlur={handleFieldBlur}
              onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
              placeholder="+91 98765 43210"
              className="chamber-input"
            />
          </div>
        </div>

        <div data-ch="field" className={`chamber-input-wrap ${focusedField === "message" ? "is-focused" : ""}`}>
          <label htmlFor={`${prefix}-message`} className="chamber-label">
            Your Message *
          </label>
          <textarea
            id={`${prefix}-message`}
            required
            rows={3}
            disabled={submitting || phase !== "idle"}
            value={formData.message}
            onFocus={() => handleFieldFocus("message")}
            onBlur={handleFieldBlur}
            onChange={(e) => handleMessageChange(e.target.value)}
            placeholder="Inscribe your inquiry for the royal dispatch..."
            className="chamber-input chamber-textarea"
          />
        </div>

        <div data-ch="field" className="chamber-submit-wrap">
          <button
            type="submit"
            disabled={submitting || phase !== "idle"}
            className="chamber-send-btn"
          >
            <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M16 4 4 16M16 4c-4.5 1-8 4-9 8l3 1c4-1 5.5-4.5 6-9Z" />
            </svg>
            <span>
              {submitting
                ? "VERIFYING..."
                : phase === "sealing" || phase === "launched"
                  ? "DISPATCHING..."
                  : "SEND MESSAGE"}
            </span>
            <span aria-hidden="true">&raquo;</span>
          </button>
        </div>
      </form>
    );
  };

  return (
    <section
      ref={sectionRef}
      id={asChapter ? "raven-tower" : undefined}
      data-chapter={asChapter ? "raven-tower" : undefined}
      aria-labelledby="chamber-main-title"
      className="chamber-section bg-[#0b0f17] text-ivory"
    >
      {/* Preload exact UHD/2K/Mobile plate matching viewport */}
      <link rel="preload" as="image" href="/contact/chamber-plate-4k.webp" media="(min-width: 1280px)" />
      <link rel="preload" as="image" href="/contact/chamber-plate-2k.webp" media="(min-width: 640px) and (max-width: 1279px)" />
      <link rel="preload" as="image" href="/contact/chamber-plate-mobile.webp" media="(max-width: 639px)" />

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
            fetchPriority="high"
            decoding="async"
            draggable={false}
          />
        </picture>

        {/* Clean reconstructed book/wall perch revealed smoothly only when crow launches */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={perchPatchRef}
          src="/contact/perch-clean-patch.webp"
          alt=""
          className="chamber-perch-patch"
          aria-hidden="true"
          style={{ opacity: 0 }}
        />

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

        {/* Desktop (>= 1024px): Dark Contact Information Panel & Aged Parchment Form */}
        <div data-ch="info" className="chamber-info-panel hidden lg:flex">
          {renderInfoContent()}
        </div>

        <div data-ch="parchment" className="chamber-parchment-panel flex">
          <div className="lg:hidden flex flex-col items-center justify-center text-center px-2">
            <p className="chamber-m-plaque-kicker">Royal Dispatch</p>
            <h2 className="chamber-m-plaque-title">Send a Message</h2>
            <p className="chamber-m-plaque-sub">Inscribe your letter on the parchment scroll below</p>
          </div>
          <div className="hidden lg:flex w-full">
            {renderFormContent("desktop")}
          </div>
        </div>

        {/* Royal Messenger Crow Delivery Animation (desktop/wide active overlay) */}
        <MessengerCrowFlight
          phase={phase}
          onTakeoff={handleCrowTakeoff}
          onComplete={handleDeliveryComplete}
          onSkip={handleSkipFlight}
        />
      </div>

      {/* ============================================================
          Responsive Tablet & Mobile (< 1024px): Stacked Info Card + Seamless Parchment Scroll
          ============================================================ */}
      <div className="lg:hidden chamber-mobile-stack">
        <div className="chamber-mobile-info">{renderInfoContent()}</div>
        <article className="chamber-mobile-parchment">
          <div className="chamber-m-lip-top" aria-hidden="true" />
          <div className="chamber-m-body">
            <div className="px-5 py-6 sm:px-10 sm:py-8">{renderFormContent("mobile")}</div>
          </div>
          <div className="chamber-m-lip-bottom" aria-hidden="true" />
        </article>
      </div>

      {/* ============================================================
          Verified Event Coordinators Directory (all 10 competitions)
          ============================================================ */}
      <div id="coordinators-directory" className="chamber-directory-wrap">
        <div className="mx-auto max-w-6xl px-6 sm:px-10">
          <div className="mb-10 text-center sm:text-left">
            <p className="label text-gold/80 mb-2">Student Leadership Roster</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ivory">
              Competition Coordinators Directory
            </h2>
            <p className="mt-2 font-serif text-lg italic text-cream/75">
              Designated student event heads and coordinators across all ten {site.name} 2027 competitions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="rounded-lg border border-gold/20 bg-navy-900/60 p-6 relative overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <span className="realm-corners" aria-hidden="true" />
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="label text-[0.65rem] text-gold-bright">{ev.domain}</span>
                    <span className="font-mono text-xs text-cream/55">
                      {ev.mode === "online" ? "Online" : "Offline"}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-semibold text-ivory mb-4">
                    <Link href={`/events/${ev.slug}`} className="hover:text-gold-bright transition-colors">
                      {ev.name}
                    </Link>
                  </h3>

                  {ev.coordinators.length === 0 ? (
                    <p className="font-serif text-sm italic realm-tba">Coordinator details {TBA}</p>
                  ) : (
                    <div className="space-y-3 font-sans text-xs">
                      {ev.coordinators.map((c, i) => (
                        <div key={i} className="border-t border-gold/10 pt-2.5 first:border-none first:pt-0">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-ivory">{c.name}</span>
                            <span className="text-[0.65rem] text-gold/75 font-mono">({c.role})</span>
                          </div>
                          {c.phone && (
                            <a
                              href={`tel:${c.phone.replace(/[^0-9+]/g, "")}`}
                              className="text-gold/90 hover:text-gold-bright font-mono block mt-0.5"
                            >
                              {c.phone}
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-3 border-t border-gold/10">
                  <Link
                    href={`/events/${ev.slug}`}
                    className="text-[0.68rem] font-display uppercase tracking-wider text-gold-bright hover:text-white"
                  >
                    View {ev.name} Page &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
