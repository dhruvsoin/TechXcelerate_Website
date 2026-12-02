"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { playSfx } from "@/components/sound/realm-audio";

export type DeliveryPhase = "idle" | "sealing" | "launched" | "delivered";

interface MessengerCrowFlightProps {
  phase: DeliveryPhase;
  onComplete: () => void;
  onSkip: () => void;
}

/**
 * Coordinated Royal Messenger dispatch sequence triggered strictly after
 * confirmed HTTP 200 submission:
 *  - Phase I (0–0.85s): Sealed parchment dispatch materializes with crimson stamp.
 *  - Phase II (0.85–1.6s): A separate obsidian messenger raven glides in from the
 *    open gallery arch while the seated raven remains calmly perched on the books.
 *  - Phase III (1.6–4.0s): Raven lifts the sealed letter across the moonlit valley
 *    sky toward the distant castle spire (~90.5%, 20%), fading softly into dusk mist.
 */
export default function MessengerCrowFlight({ phase, onComplete, onSkip }: MessengerCrowFlightProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const envelopeRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLDivElement>(null);
  const birdRef = useRef<SVGGElement>(null);
  const leftWingRef = useRef<SVGPathElement>(null);
  const rightWingRef = useRef<SVGPathElement>(null);
  const packetRef = useRef<SVGGElement>(null);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    completeRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (phase === "idle" || phase === "delivered") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      completeRef.current();
      return;
    }

    const wrap = wrapRef.current;
    const env = envelopeRef.current;
    const seal = sealRef.current;
    const bird = birdRef.current;
    const lw = leftWingRef.current;
    const rw = rightWingRef.current;
    const pkt = packetRef.current;
    if (!wrap || !env || !seal || !bird || !lw || !rw || !pkt) return;

    const proxy = { t: 0 };
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => completeRef.current(),
      });

      // Phase I: Stamped sealed medieval parchment emerges above the scroll
      tl.fromTo(
        env,
        { autoAlpha: 0, scale: 0.72, y: 18 },
        { autoAlpha: 1, scale: 1, y: 0, duration: 0.65, ease: "power2.out" },
        0,
      )
        .call(() => playSfx("parchment"), undefined, 0.12)
        // Royal crimson & antique gold wax stamp
        .fromTo(
          seal,
          { autoAlpha: 0, scale: 1.85 },
          { autoAlpha: 1, scale: 1, duration: 0.42, ease: "back.out(1.6)" },
          0.65,
        )
        .call(() => playSfx("seal"), undefined, 0.7)
        // Phase II: Separate raven swoops down to parchment packet (~64.5%, 58%)
        .fromTo(bird, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.28 }, 1.15)
        .call(
          () => {
            playSfx("crowWings");
            playSfx("raven");
          },
          undefined,
          1.25,
        )
        .to(env, { autoAlpha: 0, scale: 0.34, duration: 0.34, ease: "power2.in" }, 1.85)
        .to(pkt, { autoAlpha: 1, duration: 0.16 }, 1.85)
        // Phase III: Bezier ascent from parchment into moonlit castle spire (90.5%, 20%)
        .to(
          proxy,
          {
            t: 1,
            duration: 2.55,
            ease: "power1.inOut",
            onUpdate: () => {
              const p = proxy.t;
              const x =
                (1 - p) ** 3 * 475 +
                3 * (1 - p) ** 2 * p * 645 +
                3 * (1 - p) * p ** 2 * 815 +
                p ** 3 * 905;
              const y =
                (1 - p) ** 3 * 195 +
                3 * (1 - p) ** 2 * p * 335 +
                3 * (1 - p) * p ** 2 * 190 +
                p ** 3 * 112;
              const sc = (1 - p) * 1.08 + p * 0.19;
              const ang = Math.atan2(
                3 * (1 - p) ** 2 * (335 - 195) + 6 * (1 - p) * p * (190 - 335) + 3 * p ** 2 * (112 - 190),
                3 * (1 - p) ** 2 * (645 - 475) + 6 * (1 - p) * p * (815 - 645) + 3 * p ** 2 * (905 - 815),
              );
              const fadeIn = Math.min(1, p / 0.1);
              const fadeOut = p > 0.78 ? Math.max(0, 1 - (p - 0.78) / 0.22) : 1;
              bird.setAttribute(
                "transform",
                `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((ang * 180) / Math.PI).toFixed(1)}) scale(${sc.toFixed(3)})`,
              );
              bird.style.opacity = (fadeIn * fadeOut).toFixed(3);

              const beat = Math.sin(p * Math.PI * 13);
              const fold = beat * 23;
              lw.setAttribute(
                "d",
                `M -4,-2 Q -22,${(-26 + fold).toFixed(1)} -42,${(-10 + fold * 1.1).toFixed(1)} Q -24,${(4 + fold * 0.3).toFixed(1)} -2,3 Z`,
              );
              rw.setAttribute(
                "d",
                `M -2,2 Q -18,${(24 - fold * 0.85).toFixed(1)} -36,${(14 - fold * 0.9).toFixed(1)} Q -20,${(4 - fold * 0.2).toFixed(1)} -2,3 Z`,
              );
            },
          },
          1.15,
        );
    }, wrap);

    return () => ctx.revert();
  }, [phase]);

  if (phase === "idle" || phase === "delivered") return null;

  return (
    <div ref={wrapRef} className="messenger-flight-overlay" aria-live="polite">
      {/* Sealed Medieval Dispatch Packet */}
      <div ref={envelopeRef} className="messenger-envelope-card" aria-hidden="true">
        <div className="messenger-envelope-flap" />
        <p className="messenger-envelope-title">The Raven Tower Dispatch</p>
        <div ref={sealRef} className="messenger-envelope-seal">
          <svg viewBox="0 0 40 40" className="h-full w-full">
            <circle cx="20" cy="20" r="18" fill="#650F1B" stroke="#C6A15B" strokeWidth="2" />
            <path d="M20 9v20M20 19l-6-4M20 16l6-3M14 28h12" stroke="#F2D28B" strokeWidth="1.4" strokeLinecap="round" fill="none" />
          </svg>
        </div>
      </div>

      {/* Separate Obsidian Raven Silhouette carrying sealed letter */}
      <svg viewBox="0 0 1000 562.5" className="messenger-crow-svg" aria-hidden="true">
        <g ref={birdRef} style={{ opacity: 0 }}>
          <path ref={rightWingRef} d="M -2,2 Q -18,22 -36,12 Q -20,4 -2,3 Z" fill="#0d1118" stroke="#2c394d" strokeWidth="0.6" />
          <polygon points="-28,7 -12,1 -10,5 -26,11" fill="#0b0e14" />
          <ellipse cx="0" cy="1" rx="14" ry="5.5" fill="#121722" stroke="#3c4f6b" strokeWidth="0.6" />
          <circle cx="13" cy="-1.5" r="4.6" fill="#151c29" />
          <polygon points="16,-3 24,-0.5 16,1.5" fill="#2a303d" />
          <circle cx="14.2" cy="-2.2" r="0.8" fill="#F2D28B" />
          <g ref={packetRef} style={{ opacity: 0 }} transform="translate(8 6)">
            <rect x="-7" y="-3" width="14" height="8" rx="1" fill="#DDB77C" stroke="#7d5324" strokeWidth="0.7" />
            <circle cx="0" cy="1" r="2.1" fill="#650F1B" stroke="#F2D28B" strokeWidth="0.4" />
          </g>
          <path ref={leftWingRef} d="M -4,-2 Q -22,-24 -42,-10 Q -24,2 -2,3 Z" fill="#171e2b" stroke="#475c7a" strokeWidth="0.7" />
        </g>
      </svg>

      <button
        type="button"
        onClick={onSkip}
        className="messenger-skip-btn"
        aria-label="Skip royal messenger delivery animation"
      >
        Skip Dispatch Animation
      </button>
    </div>
  );
}
