/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef } from "react";

interface ScheduleRavenProps {
  stageRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Isolated anatomical raven perched beside the left fire brazier (`x: 64..124, y: 312..374` in 1024×576).
 * Performs natural subtle breathing, intermittent blinking, wind feather stir,
 * and slow curious head turns/tilts while remaining anchored to the iron rim.
 */
export default function ScheduleRaven({ stageRef }: ScheduleRavenProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const headWrapRef = useRef<HTMLDivElement>(null);
  const lidRef = useRef<HTMLSpanElement>(null);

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
    const start = performance.now();

    let nextPoseAt = 2.0;
    let targetYaw = 0;
    let targetTilt = 0;
    let curYaw = 0;
    let curTilt = 0;

    let nextBlinkAt = 2.8;
    let blinkEndAt = -1;

    let nextAdjustAt = 6.5;
    let adjustStartAt = -1;

    let seed = 4242;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden) return;

      const t = (now - start) * 0.001;

      // Subtle breathing + occasional posture settle
      const breath = 0.5 + 0.5 * Math.sin(t * 1.38);
      let adjustAngle = 0;
      if (t >= nextAdjustAt) {
        adjustStartAt = t;
        nextAdjustAt = t + 7.5 + rand() * 7.5;
      }
      if (adjustStartAt > 0 && t - adjustStartAt < 1.2) {
        const ap = (t - adjustStartAt) / 1.2;
        adjustAngle = Math.sin(ap * Math.PI) * 1.1;
      }
      if (bodyRef.current) {
        bodyRef.current.style.transform = `scale(${(1 + breath * 0.006).toFixed(4)}, ${(1 + breath * 0.012).toFixed(4)}) rotate(${adjustAngle.toFixed(2)}deg)`;
      }

      // Intermittent slow head turns & curious tilts
      if (t >= nextPoseAt) {
        nextPoseAt = t + 3.0 + rand() * 4.2;
        const r = rand();
        if (r < 0.35) {
          targetYaw = -0.75 - rand() * 0.4;
          targetTilt = -2.4 + rand() * 1.2;
        } else if (r < 0.7) {
          targetYaw = 0.6 + rand() * 0.45;
          targetTilt = 1.6 + rand() * 1.5;
        } else {
          targetYaw = (rand() - 0.5) * 0.35;
          targetTilt = (rand() - 0.5) * 1.0;
        }
      }
      curYaw += (targetYaw - curYaw) * 0.024;
      curTilt += (targetTilt - curTilt) * 0.025;
      if (headWrapRef.current) {
        headWrapRef.current.style.transform = `translate3d(${curYaw.toFixed(2)}%, ${(Math.sin(t * 1.38) * 0.25).toFixed(2)}%, 0) rotate(${curTilt.toFixed(2)}deg)`;
      }

      // Irregular eye blinks at ~ (73.3%, 17.7%)
      let blinkAmt = 0;
      if (t >= nextBlinkAt) {
        blinkEndAt = t + 0.14;
        nextBlinkAt = t + 3.0 + rand() * 4.6;
      }
      if (t <= blinkEndAt) {
        const p = 1 - (blinkEndAt - t) / 0.14;
        blinkAmt = Math.sin(Math.max(0, Math.min(1, p)) * Math.PI);
      }
      if (lidRef.current) {
        lidRef.current.style.transform = `scaleY(${(0.05 + blinkAmt * 0.98).toFixed(3)})`;
        lidRef.current.style.opacity = blinkAmt > 0.05 ? (0.85 * blinkAmt).toFixed(3) : "0";
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [stageRef]);

  return (
    <div ref={rootRef} className="schedule-raven-stage" aria-hidden="true">
      <img
        src="/schedule/raven-patch.webp"
        alt=""
        className="schedule-raven-patch"
        loading="eager"
        decoding="async"
        draggable={false}
      />
      <div ref={bodyRef} className="schedule-raven-body-wrap">
        <img
          src="/schedule/raven-body.webp"
          alt=""
          className="schedule-raven-layer"
          loading="eager"
          decoding="async"
          draggable={false}
        />
        <div ref={headWrapRef} className="schedule-raven-head-wrap">
          <img
            src="/schedule/raven-head.webp"
            alt=""
            className="schedule-raven-layer"
            loading="eager"
            decoding="async"
            draggable={false}
          />
          <span className="schedule-raven-eye-socket">
            <span ref={lidRef} className="schedule-raven-eyelid" />
          </span>
        </div>
      </div>
    </div>
  );
}
