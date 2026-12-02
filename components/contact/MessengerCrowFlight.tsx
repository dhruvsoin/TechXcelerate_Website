"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { playSfx } from "@/components/sound/realm-audio";

export type DeliveryPhase = "idle" | "sealing" | "launched" | "delivered";

interface MessengerCrowFlightProps {
  phase: DeliveryPhase;
  onTakeoff: () => void;
  onComplete: () => void;
  onSkip: () => void;
}

/**
 * Coordinated Royal Messenger submission sequence (Phases I–IV, ~4.0 seconds total):
 *  - Phase I & II (0–1.5s): Folded royal parchment packet + stamped burgundy wax seal + seal SFX.
 *  - Phase III (1.5–2.2s): Obsidian crow launches from books, opens wings & snags letter.
 *  - Phase IV (2.2–4.0s): Wingbeat arcs cleanly across moonlit mountains toward distant castle
 *    keep (89%, 17%), shrinking gradually into nocturnal mist.
 * Supports instant completion / skip accessibility and prefers-reduced-motion.
 */
export default function MessengerCrowFlight({ phase, onTakeoff, onComplete, onSkip }: MessengerCrowFlightProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const envelopeRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLDivElement>(null);
  const birdRef = useRef<SVGGElement>(null);
  const leftWingRef = useRef<SVGPathElement>(null);
  const rightWingRef = useRef<SVGPathElement>(null);
  const packetRef = useRef<SVGGElement>(null);
  const callbacksRef = useRef({ onTakeoff, onComplete });
  useEffect(() => {
    callbacksRef.current = { onTakeoff, onComplete };
  }, [onTakeoff, onComplete]);

  useEffect(() => {
    if (phase === "idle" || phase === "delivered") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      callbacksRef.current.onComplete();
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
        onComplete: () => callbacksRef.current.onComplete(),
      });

      // Phase I: Envelope emerges & folds inside parchment center (0 - 0.8s)
      tl.fromTo(
        env,
        { autoAlpha: 0, scale: 0.72, y: 18 },
        { autoAlpha: 1, scale: 1, y: 0, duration: 0.65, ease: "power2.out" },
        0,
      )
        .call(() => playSfx("parchment"), undefined, 0.15)
        // Phase II: Burgundy wax seal stamps with golden shimmer (0.8 - 1.5s)
        .fromTo(
          seal,
          { autoAlpha: 0, scale: 1.9 },
          { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(1.6)" },
          0.75,
        )
        .call(() => playSfx("seal"), undefined, 0.78)
        // Phase III: Crow lifts from books (13.5%, 52%) toward packet (64%, 64%)
        .call(() => callbacksRef.current.onTakeoff(), undefined, 1.42)
        .fromTo(bird, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.22 }, 1.45)
        .call(() => {
          playSfx("crowWings");
          playSfx("raven");
        }, undefined, 1.55)
        .to(env, { autoAlpha: 0, scale: 0.35, duration: 0.35, ease: "power2.in" }, 2.15)
        .to(pkt, { autoAlpha: 1, duration: 0.15 }, 2.15)
        // Phase IV: Smooth Bezier trajectory carrying sealed letter toward moonlit castle (89%, 17%)
        .to(
          proxy,
          {
            t: 1,
            duration: 2.45,
            ease: "power1.inOut",
            onUpdate: () => {
              const p = proxy.t;
              // Cubic curve: Perch (14, 52) -> Scoop (56, 62) -> Valley climb (78, 34) -> Castle keep (89, 17)
              const x =
                (1 - p) ** 3 * 140 +
                3 * (1 - p) ** 2 * p * 560 +
                3 * (1 - p) * p ** 2 * 780 +
                p ** 3 * 895;
              const y =
                (1 - p) ** 3 * 290 +
                3 * (1 - p) ** 2 * p * 365 +
                3 * (1 - p) * p ** 2 * 185 +
                p ** 3 * 98;
              const sc = (1 - p) * 1.15 + p * 0.22;
              const ang = Math.atan2(
                3 * (1 - p) ** 2 * (365 - 290) + 6 * (1 - p) * p * (185 - 365) + 3 * p ** 2 * (98 - 185),
                3 * (1 - p) ** 2 * (560 - 140) + 6 * (1 - p) * p * (780 - 560) + 3 * p ** 2 * (895 - 780),
              );
              const op = p > 0.82 ? Math.max(0, 1 - (p - 0.82) / 0.18) : 1;
              bird.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((ang * 180) / Math.PI).toFixed(1)}) scale(${sc.toFixed(3)})`);
              bird.style.opacity = op.toFixed(3);

              // Natural asymmetric obsidian wingbeats + brief glides
              const beat = Math.sin(p * Math.PI * 12.5);
              const fold = beat * 24;
              lw.setAttribute("d", `M -4,-2 Q -22,${(-26 + fold).toFixed(1)} -42,${(-10 + fold * 1.1).toFixed(1)} Q -24,${(4 + fold * 0.3).toFixed(1)} -2,3 Z`);
              rw.setAttribute("d", `M -2,2 Q -18,${(24 - fold * 0.85).toFixed(1)} -36,${(14 - fold * 0.9).toFixed(1)} Q -20,${(4 - fold * 0.2).toFixed(1)} -2,3 Z`);
            },
          },
          1.45,
        );
    }, wrap);

    return () => ctx.revert();
  }, [phase]);

  if (phase === "idle" || phase === "delivered") return null;

  return (
    <div ref={wrapRef} className="messenger-flight-overlay" aria-live="polite">
      {/* Phase I–II: Royal Folded Packet & Stamped Wax Seal above the parchment */}
      <div ref={envelopeRef} className="messenger-envelope-card" aria-hidden="true">
        <div className="messenger-envelope-flap" />
        <p className="messenger-envelope-title">TechXcelerate Dispatch</p>
        <div ref={sealRef} className="messenger-envelope-seal">
          <svg viewBox="0 0 40 40" className="h-full w-full">
            <circle cx="20" cy="20" r="18" fill="#721a20" stroke="#d5a650" strokeWidth="2" />
            <path d="M20 9v20M20 19l-6-4M20 16l6-3M14 28h12" stroke="#ebd18b" strokeWidth="1.4" strokeLinecap="round" fill="none" />
          </svg>
        </div>
      </div>

      {/* Phase III–IV: Obsidian Raven SVG flying toward distant moonlit fortress */}
      <svg viewBox="0 0 1000 562.5" className="messenger-crow-svg" aria-hidden="true">
        <g ref={birdRef} style={{ opacity: 0 }}>
          {/* Far/Right wing */}
          <path ref={rightWingRef} d="M -2,2 Q -18,22 -36,12 Q -20,4 -2,3 Z" fill="#0d1118" stroke="#2c394d" strokeWidth="0.6" />
          {/* Tail & obsidian sleek body */}
          <polygon points="-28,7 -12,1 -10,5 -26,11" fill="#0b0e14" />
          <ellipse cx="0" cy="1" rx="14" ry="5.5" fill="#121722" stroke="#3c4f6b" strokeWidth="0.6" />
          {/* Curved raven head & beak */}
          <circle cx="13" cy="-1.5" r="4.6" fill="#151c29" />
          <polygon points="16,-3 24,-0.5 16,1.5" fill="#2a303d" />
          <circle cx="14.2" cy="-2.2" r="0.8" fill="#d9be83" />
          {/* Sealed royal parchment packet held firmly in talons/beak during Phase IV */}
          <g ref={packetRef} style={{ opacity: 0 }} transform="translate(8 6)">
            <rect x="-7" y="-3" width="14" height="8" rx="1" fill="#ebd2a0" stroke="#7d5324" strokeWidth="0.7" />
            <circle cx="0" cy="1" r="2.1" fill="#821922" stroke="#e4c06c" strokeWidth="0.4" />
          </g>
          {/* Near/Left broad primary wing */}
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
