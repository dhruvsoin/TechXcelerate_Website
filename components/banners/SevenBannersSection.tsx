"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SEVEN_BANNERS, type SevenBannerSpec } from "@/content/seven-banners";
import { playSfx, realmAudio } from "@/components/sound/realm-audio";
import { BannerEmblemSvg } from "./BannerEmblems";
import ClothBanner from "./ClothBanner";
import LivingHall from "./LivingHall";

gsap.registerPlugin(ScrollTrigger);

function BannersTitle() {
  return (
    <h2 className="banners-hall-title">
      <span aria-hidden="true" className="banners-title-crest">✦</span>
      <span className="banners-hall-name">The Seven Domains</span>
      <span aria-hidden="true" className="banners-title-divider"><i /></span>
    </h2>
  );
}

function RoyalPlaqueCard({
  spec,
  onMouseEnter,
  onMouseLeave,
  mobile,
  onClose,
}: {
  spec: SevenBannerSpec;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  mobile?: boolean;
  onClose?: () => void;
}) {
  return (
    <div
      id={`plaque-${spec.id}${mobile ? "-mobile" : ""}`}
      role="region"
      aria-live="polite"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`banners-plaque ${mobile ? "is-mobile" : ""}`}
      style={{ "--domain-velvet": spec.velvetHex } as React.CSSProperties}
    >
      {/* Top golden diamond keystone linking plaque to hovered banner point */}
      {!mobile && (
        <span aria-hidden="true" className="banners-plaque-keystone">
          <svg viewBox="0 0 24 24" className="h-full w-full" fill="none">
            <path
              d="M12 1 L22 12 L12 23 L2 12 Z"
              fill="#19130D"
              stroke="#D8B36A"
              strokeWidth="1.6"
            />
            <path d="M12 5 L17 12 L12 19 L7 12 Z" fill="#F1D084" />
          </svg>
        </span>
      )}

      {/* Corner ornamental filigree anchors */}
      <svg aria-hidden="true" viewBox="0 0 20 20" className="banners-corner is-tl" fill="none">
        <path d="M2 16 V4 Q2 2 4 2 H16 M5 5 L9 9" stroke="#C9A15D" strokeWidth="1.4" />
      </svg>
      <svg aria-hidden="true" viewBox="0 0 20 20" className="banners-corner is-tr" fill="none">
        <path d="M18 16 V4 Q18 2 16 2 H4 M15 5 L11 9" stroke="#C9A15D" strokeWidth="1.4" />
      </svg>
      <svg aria-hidden="true" viewBox="0 0 20 20" className="banners-corner is-bl" fill="none">
        <path d="M2 4 V16 Q2 18 4 18 H16 M5 15 L9 11" stroke="#C9A15D" strokeWidth="1.4" />
      </svg>
      <svg aria-hidden="true" viewBox="0 0 20 20" className="banners-corner is-br" fill="none">
        <path d="M18 4 V16 Q18 18 16 18 H4 M15 15 L11 11" stroke="#C9A15D" strokeWidth="1.4" />
      </svg>

      {mobile && onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Hide domain plaque"
          className="banners-plaque-close"
        >
          ×
        </button>
      )}

      <div className="banners-plaque-content">
        <span aria-hidden="true" className="banners-plaque-emblem">
          <BannerEmblemSvg id={spec.id} lightFabric={spec.isLightFabric} className="h-full w-full" />
        </span>
        <p className="banners-plaque-kicker">Banner {spec.roman}</p>
        <h3 className="banners-plaque-title">{spec.name}</h3>
        <div className="banners-plaque-rule" aria-hidden="true">
          <span />
          <i />
          <span />
        </div>
        <p className="banners-plaque-desc">{spec.description}</p>
      </div>
    </div>
  );
}

export default function SevenBannersSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const hallStageRef = useRef<HTMLDivElement | null>(null);
  const bannerElRefs = useRef<(HTMLDivElement | null)[]>([]);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [visible, setVisible] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [stageMask, setStageMask] = useState(0);

  const clearPendingClose = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const activateBanner = useCallback(
    (idx: number) => {
      clearPendingClose();
      setHoveredIndex((prev) => {
        if (prev !== idx) {
          playSfx("bannerAwaken");
          playSfx("plaqueReveal");
        }
        return idx;
      });
    },
    [clearPendingClose]
  );

  const scheduleDeactivate = useCallback(() => {
    clearPendingClose();
    closeTimerRef.current = setTimeout(() => {
      setHoveredIndex(null);
    }, 95);
  }, [clearPendingClose]);

  const handleDesktopLeave = useCallback(() => {
    scheduleDeactivate();
  }, [scheduleDeactivate]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const syncVisibility = () => setDocumentVisible(!document.hidden);
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    return () => document.removeEventListener("visibilitychange", syncVisibility);
  }, []);

  // Viewport IntersectionObserver for WebGL / Canvas suspension when offscreen
  useEffect(() => {
    const el = hallStageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Escape key dismissal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        clearPendingClose();
        setHoveredIndex(null);
        setSelectedIndex(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [clearPendingClose]);

  // 4-Stage Choreography ("Awakening of the Seven Banners") + Audio Crossfade
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const dist = Math.abs(self.progress - 0.5) * 2;
          const level = Math.max(0, Math.min(1, 1.35 - dist * 1.45));
          realmAudio?.banners(level);
        },
        onLeave: () => realmAudio?.banners(0),
        onLeaveBack: () => realmAudio?.banners(0),
      });

      if (reducedMotion) {
        setStageMask(4);
        return;
      }

      const byTier = [
        bannerElRefs.current[3],
        bannerElRefs.current[2],
        bannerElRefs.current[4],
        bannerElRefs.current[1],
        bannerElRefs.current[5],
        bannerElRefs.current[0],
        bannerElRefs.current[6],
      ].filter(Boolean) as HTMLDivElement[];

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 74%",
          once: true,
        },
      });

      tl.call(() => setStageMask(1))
        .fromTo(
          hallStageRef.current,
          { opacity: 0.72 },
          { opacity: 1, duration: 0.85, ease: "power2.out" },
          0
        )
        .call(() => setStageMask(2), undefined, 0.55)
        .fromTo(
          byTier[0] ? [byTier[0]] : [],
          { opacity: 0.72, y: -14 },
          { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" },
          0.9
        )
        .fromTo(
          byTier.slice(1, 3),
          { opacity: 0.72, y: -12 },
          { opacity: 1, y: 0, duration: 0.75, ease: "power3.out" },
          1.08
        )
        .fromTo(
          byTier.slice(3, 5),
          { opacity: 0.72, y: -12 },
          { opacity: 1, y: 0, duration: 0.75, ease: "power3.out" },
          1.26
        )
        .fromTo(
          byTier.slice(5, 7),
          { opacity: 0.72, y: -12 },
          { opacity: 1, y: 0, duration: 0.75, ease: "power3.out" },
          1.44
        )
        .call(() => setStageMask(4), undefined, 1.8);
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const activeIndex = hoveredIndex ?? selectedIndex;
  const activeBanner = activeIndex !== null ? SEVEN_BANNERS[activeIndex] : null;
  const plaqueTopPct = 74;
  const sceneActive = visible && documentVisible;

  return (
    <section
      id="banners"
      ref={sectionRef}
      aria-label="The Seven Domains"
      className="banners-section relative w-full overflow-x-clip bg-[#07090d] pt-14 md:pt-16"
      onClick={(event) => {
        const target = event.target;
        if (target instanceof Element && !target.closest("[data-banner-id]")) {
          clearPendingClose();
          setHoveredIndex(null);
          setSelectedIndex(null);
        }
      }}
    >
      {/* ================= DESKTOP & TABLET INTERACTIVE ROYAL HALL (>= 768px) ================= */}
      <div
        ref={hallStageRef}
        onMouseLeave={handleDesktopLeave}
        className="relative mx-auto hidden w-full overflow-hidden md:block"
        style={{ aspectRatio: "16 / 9" }}
      >
        {/* Background Living Royal Hall Architecture */}
        <LivingHall
          visible={sceneActive}
          reducedMotion={reducedMotion}
          activeIndex={activeIndex}
          stageMask={stageMask}
        />
        <BannersTitle />

        {/* Interactive Seven Velvet Banners */}
        <div
          className="absolute inset-0 z-10"
        >
          {SEVEN_BANNERS.map((spec, idx) => (
            <ClothBanner
              key={spec.id}
              spec={spec}
              hovered={activeIndex === idx}
              dimmed={activeIndex !== null && activeIndex !== idx}
              visible={sceneActive}
              reducedMotion={reducedMotion}
              onActivate={() => activateBanner(idx)}
              onSelect={() => {
                clearPendingClose();
                setHoveredIndex(idx);
                setSelectedIndex((previous) => {
                  if (previous === idx) return null;
                  return idx;
                });
              }}
              onDeactivate={scheduleDeactivate}
              bannerRef={(el) => {
                bannerElRefs.current[idx] = el;
              }}
            />
          ))}
        </div>

        {/* Awakened Domain Plaque (Hidden on load; revealed exclusively beneath hovered/focused banner) */}
        <div
          className={`banners-plaque-anchor ${activeBanner ? "is-open" : ""}`}
          style={{
            left: "50%",
            top: `${plaqueTopPct}%`,
          }}
          aria-hidden={!activeBanner}
        >
          {activeBanner && (
            <RoyalPlaqueCard
              spec={activeBanner}
              onMouseEnter={clearPendingClose}
              onMouseLeave={scheduleDeactivate}
            />
          )}
        </div>
      </div>

      {/* ================= MOBILE VERTICAL DOMAIN BANNERS (< 768px) ================= */}
      <div className="banners-mobile-shell md:hidden">
        <div className="banners-mobile-chamber">
          <div className="banners-mobile-arch" aria-hidden="true">
            <span className="banners-mobile-window" />
            <span className="banners-mobile-ivy banners-mobile-ivy-left">❧</span>
            <span className="banners-mobile-ivy banners-mobile-ivy-right">❧</span>
          </div>
          <BannersTitle />
          <div className="banners-mobile-list">
            {SEVEN_BANNERS.map((spec, idx) => {
              const isSelected = selectedIndex === idx;
              return (
                <article className={`banners-mobile-item${isSelected ? " is-expanded" : ""}`} key={spec.id} data-banner-id={spec.id} style={{ "--domain-velvet": spec.velvetHex } as React.CSSProperties}>
                  <span className="banners-mobile-rod" aria-hidden="true" />
                  <button
                    type="button"
                    className="banners-mobile-button"
                    aria-expanded={isSelected}
                    aria-controls={`domain-description-${spec.id}`}
                    aria-label={`${isSelected ? "Collapse" : "Expand"} ${spec.name}`}
                    onClick={() => {
                      setHoveredIndex(null);
                      setSelectedIndex((current) => {
                        if (current === idx) return null;
                        playSfx("bannerAwaken");
                        playSfx("plaqueReveal");
                        return idx;
                      });
                    }}
                  >
                    <span className="banners-mobile-emblem" aria-hidden="true">
                      <BannerEmblemSvg id={spec.id} lightFabric={spec.isLightFabric} className="h-full w-full" />
                    </span>
                    <span className="banners-mobile-divider" aria-hidden="true" />
                    <span className="banners-mobile-label">{spec.name}</span>
                    <span className="banners-mobile-chevron" aria-hidden="true">›</span>
                  </button>
                  <div className="banners-mobile-description" id={`domain-description-${spec.id}`} hidden={!isSelected}>
                    {spec.description}
                  </div>
                </article>
              );
            })}
          </div>
          <div className="banners-mobile-compass" aria-hidden="true"><span /></div>
        </div>
      </div>

      {/* Subtle bottom vignette blending into the next section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-16 bg-gradient-to-t from-[#07090d] via-[#07090d]/45 to-transparent"
      />
    </section>
  );
}
