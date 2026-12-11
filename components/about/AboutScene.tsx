"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { realmAudio } from "@/components/sound/realm-audio";
import AboutHall from "./hall/AboutHall";
import AboutPhone from "./phone/AboutPhone";
import "./about-constellation.css";

gsap.registerPlugin(ScrollTrigger);

const PARAGRAPHS = [
  "TechXcelerate is the Inter-Institution IT Fest of the Department of Computational Studies, School of Computational and Physical Sciences, Kristu Jayanti University, Bengaluru. It serves as a dynamic platform for students from diverse institutions to come together, compete, collaborate and showcase their capabilities.",
  "Through a diverse lineup of ten competitions, the fest aims to identify emerging talent, encourage innovation and provide opportunities for participants to transform their knowledge and ideas into meaningful solutions. More than a competition, TechXcelerate is a celebration of ideas, ingenuity and the next generation of technological pioneers.",
] as const;

export default function AboutScene({ asChapter = false }: { asChapter?: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting || entry.intersectionRatio < 0.15) continue;
        const paragraph = entry.target;
        const copy = paragraph.parentElement;
        const animationTarget = copy?.classList.contains("ap-copy") ? paragraph : copy;
        animationTarget?.setAttribute("data-constellation", "");
        observer.unobserve(paragraph);
      }
    }, { threshold: 0.15 });

    section.querySelectorAll(".ab-copy.about-constellation > p:first-of-type, .ap-copy.about-constellation > p")
      .forEach((paragraph) => observer.observe(paragraph));
    return () => observer.disconnect();
  }, []);

  // the chapter's ambience swells as it crosses the screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const audioTrigger = asChapter
      ? ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const p = Math.sin(self.progress * Math.PI);
            realmAudio?.ascent(p > 0.08 ? Math.min(1, p * 1.2) : 0);
          },
          onLeave: () => realmAudio?.ascent(0),
          onLeaveBack: () => realmAudio?.ascent(0),
        })
      : null;
    if (!asChapter) realmAudio?.ascent(0.85);

    return () => {
      audioTrigger?.kill();
      realmAudio?.ascent(0);
    };
  }, [asChapter]);

  return (
    <section
      ref={sectionRef}
      id={asChapter ? "ascent" : "about-citadel"}
      data-chapter={asChapter ? "ascent" : undefined}
      aria-label="About"
      className="about-section"
    >
      {/* desktops and tablets held sideways */}
      <AboutHall paragraphs={PARAGRAPHS} asChapter={asChapter} />
      {/* phones and tablets held upright */}
      <AboutPhone paragraphs={PARAGRAPHS} asChapter={asChapter} />
    </section>
  );
}
