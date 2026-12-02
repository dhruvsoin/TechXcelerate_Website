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
      id={`plaque-${spec.id}`}
      role="region"
      aria-live="polite"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`banners-plaque ${mobile ? "is-mobile" : ""}`}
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

      <p className="banners-plaque-kicker">Banner {spec.roman}</p>
      <h3 className="banners-plaque-title">{spec.name}</h3>
      <div className="banners-plaque-rule" aria-hidden="true">
        <span />
        <i />
        <span />
      </div>
      <p className="banners-plaque-desc">{spec.description}</p>
    </div>
  );
}

export default function SevenBannersSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const hallStageRef = useRef<HTMLDivElement | null>(null);
  const backdropParallaxRef = useRef<HTMLDivElement | null>(null);
  const bannersParallaxRef = useRef<HTMLDivElement | null>(null);
  const bannerElRefs = useRef<(HTMLDivElement | null)[]>([]);
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [visible, setVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [stageMask, setStageMask] = useState(0);
  const [mobileSlide, setMobileSlide] = useState(3); // Default centered visually on Cloud IV

  const clearPendingClose = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const activateBanner = useCallback(
    (idx: number) => {
      clearPendingClose();
      setActiveIndex((prev) => {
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
      setActiveIndex(null);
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

  // Viewport IntersectionObserver for WebGL / Canvas suspension when offscreen
  useEffect(() => {
    const el = sectionRef.current;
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
        setActiveIndex(null);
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

  // Subtle Desktop Mouse Parallax (3-7px architectural depth; never tilts plaque)
  useEffect(() => {
    const stage = hallStageRef.current;
    if (!stage || reducedMotion) return;

    const isDesktop = () => window.innerWidth >= 1024;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;
    let hoveringStage = false;

    const onMove = (e: MouseEvent) => {
      if (!isDesktop()) return;
      hoveringStage = true;
      const r = stage.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };

    const onLeave = () => {
      hoveringStage = false;
      tx = 0;
      ty = 0;
    };

    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (document.hidden || !isDesktop()) return;
      const speed = hoveringStage ? 0.08 : 0.05;
      cx += (tx - cx) * speed;
      cy += (ty - cy) * speed;
      if (backdropParallaxRef.current) {
        backdropParallaxRef.current.style.transform = `translate3d(${(-cx * 5).toFixed(2)}px, ${(-cy * 3).toFixed(2)}px, 0) scale(1.012)`;
      }
      if (bannersParallaxRef.current) {
        bannersParallaxRef.current.style.transform = `translate3d(${(cx * 2.5).toFixed(2)}px, ${(cy * 1.5).toFixed(2)}px, 0)`;
      }
    };

    stage.addEventListener("mousemove", onMove, { passive: true });
    stage.addEventListener("mouseleave", onLeave, { passive: true });
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      stage.removeEventListener("mousemove", onMove);
      stage.removeEventListener("mouseleave", onLeave);
    };
  }, [reducedMotion]);

  // Sync mobile carousel centering smoothly onto selected slide
  const scrollToMobileSlide = (idx: number) => {
    const clamped = Math.max(0, Math.min(SEVEN_BANNERS.length - 1, idx));
    setMobileSlide(clamped);
    const wrap = carouselRef.current;
    if (!wrap) return;
    const item = wrap.children[clamped] as HTMLElement | undefined;
    if (item) {
      item.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", inline: "center", block: "nearest" });
    }
  };

  useEffect(() => {
    const wrap = carouselRef.current;
    if (!wrap) return;
    const item = wrap.children[3] as HTMLElement | undefined;
    if (item && window.innerWidth < 768) {
      wrap.scrollLeft = Math.max(0, item.offsetLeft - (wrap.clientWidth - item.clientWidth) / 2);
    }
  }, []);

  const activeBanner = activeIndex !== null ? SEVEN_BANNERS[activeIndex] : null;
  const activeCenterPct = activeBanner
    ? activeBanner.pos.leftPct + activeBanner.pos.widthPct * 0.5
    : 50;
  const plaqueTopPct = activeBanner
    ? activeBanner.isCentral
      ? 67.2
      : Math.min(73.2, activeBanner.pos.topPct + activeBanner.pos.heightPct - 1.2)
    : 67.2;

  return (
    <section
      id="banners"
      ref={sectionRef}
      aria-labelledby="seven-banners-heading"
      className="banners-section relative w-full overflow-x-clip bg-[#07090d] pt-14 md:pt-16"
    >
      <h2 id="seven-banners-heading" className="sr-only">
        VII — The Seven Banners: Interactive Technology Domains
      </h2>

      {/* Subtle top blend transition band connecting from Chapter II Ascent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-30 h-16 bg-gradient-to-b from-[#07090d] via-[#07090d]/85 to-transparent"
      />

      {/* ================= DESKTOP & TABLET INTERACTIVE ROYAL HALL (>= 768px) ================= */}
      <div
        ref={hallStageRef}
        onMouseLeave={handleDesktopLeave}
        className="relative mx-auto hidden w-full overflow-hidden md:block"
        style={{ aspectRatio: "16 / 9" }}
      >
        {/* Background Living Royal Hall Architecture */}
        <div
          ref={backdropParallaxRef}
          className="pointer-events-none absolute inset-0 origin-center will-change-transform"
        >
          <LivingHall
            visible={visible}
            reducedMotion={reducedMotion}
            activeIndex={activeIndex}
            stageMask={stageMask}
          />
        </div>

        {/* Interactive Seven Velvet Banners */}
        <div
          ref={bannersParallaxRef}
          className="absolute inset-0 z-10 will-change-transform"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              clearPendingClose();
              setActiveIndex(null);
            }
          }}
        >
          {SEVEN_BANNERS.map((spec, idx) => (
            <ClothBanner
              key={spec.id}
              spec={spec}
              hovered={activeIndex === idx}
              dimmed={activeIndex !== null && activeIndex !== idx}
              visible={visible}
              reducedMotion={reducedMotion}
              onActivate={() => activateBanner(idx)}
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
            left: `clamp(178px, ${activeCenterPct}%, calc(100% - 178px))`,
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

      {/* ================= MOBILE INTERACTIVE ROYAL BANNER CAROUSEL (< 768px) ================= */}
      <div className="banners-mobile-shell md:hidden">
        {/* Atmospheric Royal Crest Hall Banner Header */}
        <div className="relative aspect-[16/7] w-full overflow-hidden border-y border-[#c9a15d]/25">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/banners/hall-fhd.webp"
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover object-[50%_2%]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07090d] via-transparent to-[#07090d]/35"
          />
          <div className="absolute inset-x-0 bottom-2 text-center">
            <p className="font-mono text-[10px] tracking-[0.34em] text-[#e8c681]/90 uppercase drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
              Chapter III · Tap a Banner to Unveil
            </p>
          </div>
        </div>

        {/* Horizontal Snap Carousel */}
        <div className="relative pb-6 pt-3">
          <div
            ref={carouselRef}
            className="banners-mobile-track flex snap-x snap-mandatory gap-4 overflow-x-auto px-12 pb-3"
          >
            {SEVEN_BANNERS.map((spec, idx) => {
              const isSelected = activeIndex === idx;
              const isDim = activeIndex !== null && !isSelected;
              return (
                <div
                  key={spec.id}
                  className="w-[54vw] max-w-[218px] shrink-0 snap-center flex flex-col items-center"
                >
                  {/* Gold hanging mini-rod matching velvet banner width */}
                  <div
                    aria-hidden="true"
                    className="h-2 w-[92%] rounded-full border border-[#f2d288]/50 bg-gradient-to-b from-[#f3d48b] via-[#b48236] to-[#593a10] shadow-[0_2px_10px_rgba(0,0,0,0.8)]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setMobileSlide(idx);
                      if (isSelected) {
                        setActiveIndex(null);
                      } else {
                        playSfx("bannerAwaken");
                        playSfx("plaqueReveal");
                        setActiveIndex(idx);
                      }
                    }}
                    aria-expanded={isSelected}
                    aria-label={`Banner ${spec.roman}: ${spec.name}`}
                    className={`relative -mt-0.5 w-full transition-all duration-300 ${
                      isSelected
                        ? "-translate-y-1.5 scale-[1.04] drop-shadow-[0_0_20px_rgba(232,198,129,0.52)]"
                        : isDim
                          ? "opacity-60 brightness-75"
                          : "opacity-100"
                    }`}
                    style={{ aspectRatio: `${spec.texSize.w} / ${spec.texSize.h}` }}
                  >
                    <span className="sr-only">
                      {spec.roman} — {spec.name}: {spec.description}
                    </span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={spec.fabricSrc}
                      alt=""
                      draggable={false}
                      className="h-full w-full object-fill select-none"
                    />
                    <div
                      className="pointer-events-none absolute"
                      style={{
                        left: `${spec.pos.emCxU * 100}%`,
                        top: `${spec.pos.emCyV * 100}%`,
                        width: `${(spec.pos.emPx / spec.texSize.w) * 100}%`,
                        aspectRatio: "1 / 1",
                        transform: "translate(-50%, -50%)",
                      }}
                    >
                      <BannerEmblemSvg
                        id={spec.id}
                        lightFabric={spec.isLightFabric}
                        className="h-full w-full"
                      />
                    </div>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Mobile Carousel Prev / Next Controls & Roman Pip Strip */}
          <div className="mt-1 flex items-center justify-center gap-3 px-4">
            <button
              type="button"
              onClick={() => scrollToMobileSlide(mobileSlide - 1)}
              disabled={mobileSlide === 0}
              aria-label="Previous banner"
              className="banners-nav-arrow"
            >
              ‹
            </button>
            <div className="flex items-center gap-1.5">
              {SEVEN_BANNERS.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => scrollToMobileSlide(idx)}
                  aria-label={`Scroll to Banner ${s.roman}`}
                  className={`h-2 rounded-full transition-all ${
                    mobileSlide === idx
                      ? "w-5 bg-[#e8c681]"
                      : activeIndex === idx
                        ? "w-2 bg-[#c9a15d]"
                        : "w-2 bg-[#c9a15d]/30"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => scrollToMobileSlide(mobileSlide + 1)}
              disabled={mobileSlide === SEVEN_BANNERS.length - 1}
              aria-label="Next banner"
              className="banners-nav-arrow"
            >
              ›
            </button>
          </div>

          {/* Mobile Awakened Plaque Card (only rendered after tap; hidden in default mystery state) */}
          {activeBanner && (
            <div className="mx-auto mt-4 w-full max-w-sm px-4">
              <RoyalPlaqueCard
                spec={activeBanner}
                mobile
                onClose={() => setActiveIndex(null)}
              />
            </div>
          )}
        </div>
      </div>

      {/* Subtle bottom vignette blending cleanly into Chapter IV Great Hall */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-16 bg-gradient-to-t from-[#07090d] via-[#07090d]/45 to-transparent"
      />
    </section>
  );
}
