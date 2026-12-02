/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef } from "react";

interface SeatedRavenProps {
  stageRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Animated segmented seated raven composited over `perch-clean-patch.webp`.
 * Keeps talons anchored firmly on the leather tome while driving organic
 * breathing, irregular eyelid blinks, slow head turns/tilts, subtle wing
 * adjustments, and candlelit chest shimmer.
 */
export default function SeatedRaven({ stageRef }: SeatedRavenProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const wingRef = useRef<HTMLImageElement>(null);
  const headWrapRef = useRef<HTMLDivElement>(null);
  const lidRef = useRef<HTMLSpanElement>(null);
  const chestGlowRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 },
    );
    io.observe(stage);

    let raf = 0;
    let start = performance.now();

    // Organic stateful pose controller
    let nextPoseAt = 1.6;
    let targetYaw = 0;
    let targetTilt = 0;
    let curYaw = 0;
    let curTilt = 0;

    let nextBlinkAt = 2.4;
    let blinkEndAt = -1;
    let queuedDoubleBlink = false;

    let nextWingAt = 5.2;
    let wingStartAt = -1;

    // Deterministic lightweight pseudo-random helper seeded from monotonic counters
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden) return;

      const t = (now - start) * 0.001;

      // 1. Slow chest breathing & feather settle anchored at talons
      const breath = 0.5 + 0.5 * Math.sin(t * 1.42) + 0.14 * Math.sin(t * 2.84);
      const scaleY = 1 + breath * 0.011;
      const scaleX = 1 + breath * 0.0055;
      if (bodyRef.current) {
        bodyRef.current.style.transform = `scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)})`;
      }

      // 2. Slow curious head turn & tilt around neck collar
      if (t >= nextPoseAt) {
        nextPoseAt = t + 2.8 + rand() * 3.8;
        const rLook = rand();
        if (rLook < 0.34) {
          // Glancing slightly left toward the stone wall / lantern
          targetYaw = -0.85 - rand() * 0.45;
          targetTilt = -2.2 + rand() * 1.4;
        } else if (rLook < 0.72) {
          // Curious glance toward candlelight & parchment desk
          targetYaw = 0.65 + rand() * 0.55;
          targetTilt = 1.4 + rand() * 1.5;
        } else {
          // Centered poised watch
          targetYaw = (rand() - 0.5) * 0.4;
          targetTilt = (rand() - 0.5) * 1.2;
        }
      }
      curYaw += (targetYaw - curYaw) * 0.022;
      curTilt += (targetTilt - curTilt) * 0.024;
      const microBob = Math.sin(t * 1.42 - 0.4) * 0.28;
      const yawScale = 1 - Math.abs(curYaw) * 0.018;
      if (headWrapRef.current) {
        headWrapRef.current.style.transform = `translate3d(${curYaw.toFixed(2)}%, ${microBob.toFixed(2)}%, 0) rotate(${curTilt.toFixed(2)}deg) scaleX(${yawScale.toFixed(4)})`;
      }

      // 3. Natural irregular eyelid blinks (with occasional double-blink)
      let blinkAmt = 0;
      if (t >= nextBlinkAt) {
        blinkEndAt = t + 0.14;
        if (!queuedDoubleBlink && rand() < 0.2) {
          queuedDoubleBlink = true;
          nextBlinkAt = t + 0.28;
        } else {
          queuedDoubleBlink = false;
          nextBlinkAt = t + 2.7 + rand() * 4.4;
        }
      }
      if (t <= blinkEndAt) {
        const p = 1 - (blinkEndAt - t) / 0.14;
        blinkAmt = Math.sin(Math.max(0, Math.min(1, p)) * Math.PI);
      }
      if (lidRef.current) {
        lidRef.current.style.transform = `scaleY(${(0.05 + blinkAmt * 0.98).toFixed(3)})`;
        lidRef.current.style.opacity = blinkAmt > 0.04 ? (0.86 * blinkAmt).toFixed(3) : "0";
      }

      // 4. Subtle occasional wing feather adjustment without spreading open
      let wingDeg = 0;
      let wingLift = 0;
      if (t >= nextWingAt) {
        wingStartAt = t;
        nextWingAt = t + 7.5 + rand() * 7.0;
      }
      if (wingStartAt > 0 && t - wingStartAt < 1.15) {
        const wp = (t - wingStartAt) / 1.15;
        const env = Math.sin(wp * Math.PI);
        wingDeg = -1.45 * env * Math.sin(wp * Math.PI * 1.5);
        wingLift = -0.45 * env;
      }
      if (wingRef.current) {
        wingRef.current.style.transform = `translate3d(0, ${wingLift.toFixed(2)}%, 0) rotate(${wingDeg.toFixed(2)}deg)`;
      }

      // 5. Candlelight bounce warmth breathing on chest feathers
      if (chestGlowRef.current) {
        const flick =
          0.55 +
          0.22 * Math.sin(t * 7.3) +
          0.14 * Math.sin(t * 13.7) +
          0.09 * Math.sin(t * 21.1);
        chestGlowRef.current.style.opacity = (0.28 + flick * 0.34).toFixed(3);
      }
    };

    const onVis = () => {
      if (!document.hidden) start = performance.now() - (nextPoseAt - 1.5) * 1000;
    };
    document.addEventListener("visibilitychange", onVis);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVis);
      io.disconnect();
    };
  }, [stageRef]);

  return (
    <div ref={rootRef} className="chamber-raven-stage" aria-hidden="true">
      {/* Reconstructed stone/archway backdrop so anatomical layers leave zero duplicate ghost */}
      <img
        src="/contact/perch-clean-patch.webp"
        alt=""
        className="chamber-raven-patch"
        loading="eager"
        decoding="async"
        draggable={false}
      />

      {/* Articulated Anatomical Raven Layers */}
      <div ref={bodyRef} className="chamber-raven-body-wrap">
        <img
          src="/contact/raven-body.webp"
          alt=""
          className="chamber-raven-layer"
          loading="eager"
          decoding="async"
          draggable={false}
        />

        {/* Occasional Wing Feather Flex Layer */}
        <img
          ref={wingRef}
          src="/contact/raven-wing.webp"
          alt=""
          className="chamber-raven-layer chamber-raven-wing"
          loading="eager"
          decoding="async"
          draggable={false}
        />

        {/* Dynamic Candlelight Bounce on Chest Plumage */}
        <span ref={chestGlowRef} className="chamber-raven-chest-glow" />

        {/* Articulated Head + Neck + Irregular Blinking Eyelid */}
        <div ref={headWrapRef} className="chamber-raven-head-wrap">
          <img
            src="/contact/raven-head.webp"
            alt=""
            className="chamber-raven-layer"
            loading="eager"
            decoding="async"
            draggable={false}
          />
          <span className="chamber-raven-eye-socket">
            <span ref={lidRef} className="chamber-raven-eyelid" />
          </span>
        </div>
      </div>
    </div>
  );
}
