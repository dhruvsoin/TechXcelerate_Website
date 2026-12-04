"use client";

import { Embers, Fire, Motes, Rule, at } from "@/components/mobile/SceneBits";
import { useScene } from "@/components/mobile/useScene";
import Wave from "@/components/fx/Wave";
import "./about-phone.css";

const ART = 900; // width of the picture the layers were cut from

/** The About chamber on phones (below 768px). Wider screens use AboutHall. */
export default function AboutPhone({ paragraphs, asChapter }: { paragraphs: readonly [string, string]; asChapter: boolean }) {
  const scene = useScene(asChapter);
  const Title = asChapter ? "h2" : "h1";

  return (
    <div className="ap mx" {...scene}>
      <div className="mx-env" aria-hidden="true">
        <span className="ap-pillar is-l" />
        <span className="ap-pillar is-r" />
        <span className="ap-top" />
        <span className="mx-cloud" style={at(ART, 540, 150, 640, 200)} />
        <span className="mx-moon" style={at(ART, 668, 60, 230, 230)} />
        <span className="ap-red mx-sway wc" style={at(ART, 123, 199, 126, 256)}><Wave /></span>
        <Fire art={ART} x={851} y={472} size={24} />
        <Embers art={ART} x={851} y={440} count={3} />
        <Motes count={5} />
      </div>

      <div className="ap-title">
        <span className="ap-laurel mx-in" style={{ "--d": "0.25s" } as React.CSSProperties} aria-hidden="true" />
        <Title className="ap-heading mx-in">About</Title>
        <span className="ap-laurel is-r mx-in" style={{ "--d": "0.25s" } as React.CSSProperties} aria-hidden="true" />
        <Rule className="ap-title-rule mx-in" />
      </div>

      <div className="ap-banner mx-in" style={{ "--d": "0.2s" } as React.CSSProperties}>
        <div className="ap-banner-top" aria-hidden="true"><span className="ap-rod-light mx-sheen" /></div>
        <div className="ap-banner-mid">
          <span className="ap-edge is-l" aria-hidden="true" />
          <span className="ap-edge is-r" aria-hidden="true" />
          <span className="ap-motif is-a is-l" aria-hidden="true" />
          <span className="ap-motif is-a is-r" aria-hidden="true" />
          <span className="ap-motif is-b is-l" aria-hidden="true" />
          <span className="ap-motif is-b is-r" aria-hidden="true" />
          <span className="ap-drape is-l mx-sway wc" aria-hidden="true"><Wave /></span>
          <span className="ap-drape is-r mx-sway is-late wc" aria-hidden="true"><Wave /></span>
          <span className="ap-fold" aria-hidden="true" />
          <div className="ap-copy">
            <p className="mx-in" style={{ "--d": "0.35s" } as React.CSSProperties}>{paragraphs[0]}</p>
            <Rule className="ap-copy-rule mx-in" />
            <p className="mx-in" style={{ "--d": "0.5s" } as React.CSSProperties}>{paragraphs[1]}</p>
          </div>
        </div>
        <div className="ap-banner-bottom" aria-hidden="true"><span className="ap-star-light" /></div>
      </div>

      <div className="ap-floor" aria-hidden="true">
        <span className="mx-deco ap-floor-art" />
        <Fire art={ART} x={792} y={196} size={34} delay={-0.7} />
        <Embers art={ART} x={792} y={140} count={4} />
        <span className="mx-deco mx-fog" style={at(ART, 330, 150, 900, 220)} />
        <span className="mx-deco mx-fog is-slow" style={at(ART, 600, 400, 900, 190)} />
      </div>
    </div>
  );
}
