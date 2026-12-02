"use client";

import React, { useId } from "react";
import type { BannerDomainId } from "@/content/seven-banners";

interface EmblemPalette {
  bright: string;
  mid: string;
  deep: string;
  dark: string;
  rim: string;
  fieldShadow: string;
}

function getPalette(lightFabric?: boolean): EmblemPalette {
  if (lightFabric) {
    return {
      bright: "#E8BA63",
      mid: "#9A661F",
      deep: "#5C380A",
      dark: "#2C1803",
      rim: "#F5D78E",
      fieldShadow: "rgba(38, 22, 4, 0.55)",
    };
  }
  return {
    bright: "#FFF2BD",
    mid: "#E5BF73",
    deep: "#B38236",
    dark: "#5E3D10",
    rim: "#FFF7D6",
    fieldShadow: "rgba(6, 5, 4, 0.65)",
  };
}

function renderMotifPaths(id: BannerDomainId, gid: string, p: EmblemPalette): string {
  const gradMain = `url(#${gid}-g1)`;
  const gradSoft = `url(#${gid}-g2)`;
  const gradGlow = `url(#${gid}-glow)`;

  switch (id) {
    case "ai-ml": {
      return `
        <g filter="url(#${gid}-emboss)">
          <circle cx="128" cy="128" r="102" fill="none" stroke="${gradSoft}" stroke-width="1.6" stroke-dasharray="4 6" opacity="0.55" />
          <circle cx="128" cy="128" r="93" fill="none" stroke="${gradMain}" stroke-width="2.2" opacity="0.72" />
          <path d="M128 31 L133 41 L128 46 L123 41 Z M128 210 L133 220 L128 225 L123 220 Z" fill="${gradMain}" />
          <!-- Left Hemisphere -->
          <path d="M124 62 C104 60 88 70 83 84 C71 89 64 102 68 115 C61 126 64 142 74 150 C75 166 88 179 104 182 C111 189 119 190 124 185 Z"
            fill="${p.fieldShadow}" stroke="${gradMain}" stroke-width="3.4" stroke-linejoin="round" />
          <!-- Right Hemisphere -->
          <path d="M132 62 C152 60 168 70 173 84 C185 89 192 102 188 115 C195 126 192 142 182 150 C181 166 168 179 152 182 C145 189 137 190 132 185 Z"
            fill="${p.fieldShadow}" stroke="${gradMain}" stroke-width="3.4" stroke-linejoin="round" />
          <!-- Brain stem base -->
          <path d="M119 187 L119 201 L128 206 L137 201 L137 187" fill="none" stroke="${gradMain}" stroke-width="3" stroke-linecap="round" />
          <!-- Engraved Neural Pathways -->
          <path d="M118 82 L99 95 L99 114 L84 126 M119 108 L92 108 M119 132 L90 144 L98 164 M118 158 L104 168"
            fill="none" stroke="${gradMain}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M138 82 L157 95 L157 114 L172 126 M137 108 L164 108 M137 132 L166 144 L158 164 M138 158 L152 168"
            fill="none" stroke="${gradMain}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
          <!-- Central Neural Spine -->
          <line x1="128" y1="68" x2="128" y2="180" stroke="${gradSoft}" stroke-width="2" stroke-dasharray="3 4" />
          <!-- Synaptic Nodes -->
          <circle cx="99" cy="95" r="4.2" fill="${p.bright}" />
          <circle cx="84" cy="126" r="4.2" fill="${p.bright}" />
          <circle cx="92" cy="108" r="3.6" fill="${gradMain}" />
          <circle cx="98" cy="164" r="4.2" fill="${p.bright}" />
          <circle cx="157" cy="95" r="4.2" fill="${p.bright}" />
          <circle cx="172" cy="126" r="4.2" fill="${p.bright}" />
          <circle cx="164" cy="108" r="3.6" fill="${gradMain}" />
          <circle cx="158" cy="164" r="4.2" fill="${p.bright}" />
          <circle cx="128" cy="120" r="6" fill="url(#${gid}-glow)" stroke="${p.rim}" stroke-width="1.6" />
        </g>
      `;
    }

    case "data-science": {
      return `
        <g filter="url(#${gid}-emboss)">
          <!-- Astrolabe / Crest Frame -->
          <path d="M128 34 C178 36 212 72 212 122 C212 174 172 212 128 224 C84 212 44 174 44 122 C44 72 78 36 128 34 Z"
            fill="${p.fieldShadow}" stroke="${gradMain}" stroke-width="3.6" />
          <path d="M128 45 C171 47 200 79 200 123 C200 166 165 199 128 210 C91 199 56 166 56 123 C56 79 85 47 128 45 Z"
            fill="none" stroke="${gradSoft}" stroke-width="1.5" opacity="0.72" />
          <!-- Baseline & Axis -->
          <line x1="74" y1="168" x2="182" y2="168" stroke="${gradMain}" stroke-width="3" stroke-linecap="round" />
          <!-- Ascending Bar Columns -->
          <rect x="82" y="138" width="16" height="30" rx="1.5" fill="${gradSoft}" stroke="${p.rim}" stroke-width="1" />
          <rect x="107" y="121" width="16" height="47" rx="1.5" fill="${gradSoft}" stroke="${p.rim}" stroke-width="1" />
          <rect x="132" y="102" width="16" height="66" rx="1.5" fill="${gradMain}" stroke="${p.rim}" stroke-width="1" />
          <rect x="157" y="81" width="16" height="87" rx="1.5" fill="${gradMain}" stroke="${p.rim}" stroke-width="1" />
          <!-- Ascending Analytical Line & Vertices -->
          <path d="M84 114 L115 97 L140 106 L172 68" fill="none" stroke="${p.bright}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M162 68 L173 67 L173 78" fill="none" stroke="${p.bright}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="84" cy="114" r="4.8" fill="${p.rim}" stroke="${p.dark}" stroke-width="1.4" />
          <circle cx="115" cy="97" r="4.8" fill="${p.rim}" stroke="${p.dark}" stroke-width="1.4" />
          <circle cx="140" cy="106" r="4.8" fill="${p.rim}" stroke="${p.dark}" stroke-width="1.4" />
          <circle cx="172" cy="68" r="5.2" fill="${gradGlow}" stroke="${p.rim}" stroke-width="1.4" />
          <!-- Calibrated Bottom Compass Diamond -->
          <path d="M128 181 L136 189 L128 197 L120 189 Z" fill="${gradMain}" />
        </g>
      `;
    }

    case "cyber-security": {
      return `
        <g filter="url(#${gid}-emboss)">
          <!-- Medieval Heraldic Shield (Zero weapons) -->
          <path d="M58 56 C86 52 108 45 128 34 C148 45 170 52 198 56 L198 118 C198 168 165 204 128 222 C91 204 58 168 58 118 Z"
            fill="${p.fieldShadow}" stroke="${gradMain}" stroke-width="4.4" stroke-linejoin="round" />
          <path d="M68 66 C92 62 112 56 128 46 C144 56 164 62 188 66 L188 118 C188 161 160 192 128 208 C96 192 68 161 68 118 Z"
            fill="none" stroke="${gradSoft}" stroke-width="1.8" opacity="0.82" />
          <!-- Subtle Circuit Shield Filigree -->
          <path d="M77 92 L95 92 L102 100 M179 92 L161 92 L154 100 M77 136 L94 136 M179 136 L162 136 M128 54 L128 76 M128 171 L128 196"
            fill="none" stroke="${gradSoft}" stroke-width="1.8" stroke-linecap="round" opacity="0.72" />
          <circle cx="77" cy="92" r="2.8" fill="${p.bright}" />
          <circle cx="179" cy="92" r="2.8" fill="${p.bright}" />
          <circle cx="77" cy="136" r="2.8" fill="${p.bright}" />
          <circle cx="179" cy="136" r="2.8" fill="${p.bright}" />
          <!-- Royal Padlock Shackle -->
          <path d="M104 116 L104 98 C104 82 152 82 152 98 L152 116"
            fill="none" stroke="${gradMain}" stroke-width="8.5" stroke-linecap="round" />
          <!-- Royal Padlock Body -->
          <rect x="94" y="114" width="68" height="54" rx="7" fill="${gradMain}" stroke="${p.dark}" stroke-width="2.2" />
          <rect x="100" y="120" width="56" height="42" rx="4" fill="none" stroke="${p.dark}" stroke-width="1.3" opacity="0.65" />
          <!-- Keyhole -->
          <circle cx="128" cy="136" r="6.5" fill="${p.dark}" />
          <path d="M124 140 L132 140 L134 154 L122 154 Z" fill="${p.dark}" />
        </g>
      `;
    }

    case "cloud-computing": {
      const leftLeaves = Array.from({ length: 8 }, (_, idx) => {
        const t = idx / 7;
        const ang = (2.15 - t * 1.95);
        const cx = 128 - Math.sin(ang) * 96;
        const cy = 132 + Math.cos(ang) * 84;
        const rot = -20 + t * 130;
        return `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="10" ry="4.5" transform="rotate(${rot.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})" fill="${gradMain}" stroke="${p.dark}" stroke-width="0.9" />`;
      }).join("");
      const rightLeaves = Array.from({ length: 8 }, (_, idx) => {
        const t = idx / 7;
        const ang = (2.15 - t * 1.95);
        const cx = 128 + Math.sin(ang) * 96;
        const cy = 132 + Math.cos(ang) * 84;
        const rot = 20 - t * 130;
        return `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="10" ry="4.5" transform="rotate(${rot.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})" fill="${gradMain}" stroke="${p.dark}" stroke-width="0.9" />`;
      }).join("");

      return `
        <g filter="url(#${gid}-emboss)">
          <!-- Royal Laurel Wreath Stem Arcs -->
          <path d="M128 215 C74 205 38 164 36 112" fill="none" stroke="${gradSoft}" stroke-width="2.4" stroke-linecap="round" />
          <path d="M128 215 C182 205 218 164 220 112" fill="none" stroke="${gradSoft}" stroke-width="2.4" stroke-linecap="round" />
          ${leftLeaves}
          ${rightLeaves}
          <!-- Crown Finial at Top -->
          <path d="M111 52 L117 38 L128 46 L139 38 L145 52 Z" fill="${gradMain}" stroke="${p.dark}" stroke-width="1.2" />
          <!-- Sculpted Golden Cloud -->
          <path d="M78 144 C64 144 55 133 56 119 C57 107 67 98 79 98 C83 78 102 65 123 67 C140 68 155 79 160 95 C164 93 169 92 174 93 C190 95 201 109 199 124 C197 136 187 144 174 144 Z"
            fill="${gradMain}" stroke="${p.dark}" stroke-width="2.2" stroke-linejoin="round" />
          <path d="M84 134 C72 134 66 126 67 117 C68 110 74 105 82 105 C87 88 103 76 122 77 C137 78 150 88 153 101"
            fill="none" stroke="${p.rim}" stroke-width="1.8" stroke-linecap="round" opacity="0.7" />
          <!-- Interconnected Nodes Beneath Cloud -->
          <line x1="128" y1="144" x2="128" y2="176" stroke="${gradMain}" stroke-width="2.8" />
          <line x1="106" y1="144" x2="90" y2="170" stroke="${gradMain}" stroke-width="2.6" />
          <line x1="150" y1="144" x2="166" y2="170" stroke="${gradMain}" stroke-width="2.6" />
          <line x1="90" y1="170" x2="128" y2="176" stroke="${gradSoft}" stroke-width="1.8" />
          <line x1="166" y1="170" x2="128" y2="176" stroke="${gradSoft}" stroke-width="1.8" />
          <circle cx="90" cy="170" r="6.5" fill="${gradMain}" stroke="${p.dark}" stroke-width="1.6" />
          <circle cx="128" cy="178" r="7.5" fill="${p.bright}" stroke="${p.dark}" stroke-width="1.6" />
          <circle cx="166" cy="170" r="6.5" fill="${gradMain}" stroke="${p.dark}" stroke-width="1.6" />
          <circle cx="128" cy="112" r="5" fill="${p.dark}" opacity="0.45" />
          <circle cx="128" cy="112" r="3" fill="${p.rim}" />
        </g>
      `;
    }

    case "animation-game-design": {
      return `
        <g filter="url(#${gid}-emboss)">
          <!-- Decorative Medieval Crest Halo -->
          <circle cx="128" cy="128" r="95" fill="none" stroke="${gradSoft}" stroke-width="1.8" stroke-dasharray="6 5" opacity="0.65" />
          <!-- Artistic Acanthus Scroll Flourishes -->
          <path d="M56 84 C74 62 104 54 128 54 C152 54 182 62 200 84" fill="none" stroke="${gradMain}" stroke-width="2.6" stroke-linecap="round" />
          <path d="M62 182 C88 202 168 202 194 182" fill="none" stroke="${gradMain}" stroke-width="2.6" stroke-linecap="round" />
          <path d="M128 40 L135 51 L128 60 L121 51 Z" fill="${gradMain}" />
          <!-- Sculpted Medieval Game Controller -->
          <path d="M78 96 C61 96 47 112 45 144 C43 166 53 180 68 178 C81 177 89 156 102 152 L154 152 C167 156 175 177 188 178 C203 180 213 166 211 144 C209 112 195 96 178 96 C164 96 154 103 142 103 L114 103 C102 103 92 96 78 96 Z"
            fill="${gradMain}" stroke="${p.dark}" stroke-width="2.6" stroke-linejoin="round" />
          <!-- Inner Engraved Trim -->
          <path d="M80 105 C69 105 58 117 57 140 C56 155 62 165 69 165 C76 165 84 146 98 142 L158 142 C172 146 180 165 187 165 C194 165 200 155 199 140 C198 117 187 105 176 105"
            fill="none" stroke="${p.dark}" stroke-width="1.6" opacity="0.58" />
          <!-- Heraldic Cross D-Pad -->
          <path d="M77 116 L85 116 L85 123 L92 123 L92 131 L85 131 L85 138 L77 138 L77 131 L70 131 L70 123 L77 123 Z"
            fill="${p.dark}" stroke="${p.rim}" stroke-width="1.2" />
          <!-- Center Royal Crest Emblem on Controller -->
          <polygon points="128,114 136,127 128,140 120,127" fill="${p.dark}" stroke="${p.rim}" stroke-width="1.3" />
          <!-- Action Rune Jewels -->
          <circle cx="174" cy="116" r="4.8" fill="${p.dark}" stroke="${p.rim}" stroke-width="1.2" />
          <circle cx="186" cy="127" r="4.8" fill="${p.dark}" stroke="${p.rim}" stroke-width="1.2" />
          <circle cx="174" cy="138" r="4.8" fill="${p.dark}" stroke="${p.rim}" stroke-width="1.2" />
          <circle cx="162" cy="127" r="4.8" fill="${p.dark}" stroke="${p.rim}" stroke-width="1.2" />
        </g>
      `;
    }

    case "quantum-computing": {
      return `
        <g filter="url(#${gid}-emboss)">
          <!-- Geometric Octagram Astrolabe Ring -->
          <circle cx="128" cy="128" r="92" fill="none" stroke="${gradSoft}" stroke-width="1.6" stroke-dasharray="3 5" opacity="0.6" />
          <rect x="74" y="74" width="108" height="108" fill="none" stroke="${gradSoft}" stroke-width="1.5" opacity="0.52" />
          <rect x="74" y="74" width="108" height="108" transform="rotate(45 128 128)" fill="none" stroke="${gradSoft}" stroke-width="1.5" opacity="0.52" />
          <!-- Three Orbital Paths -->
          <ellipse cx="128" cy="128" rx="88" ry="34" fill="none" stroke="${gradMain}" stroke-width="3.2" />
          <ellipse cx="128" cy="128" rx="88" ry="34" transform="rotate(60 128 128)" fill="none" stroke="${gradMain}" stroke-width="3.2" />
          <ellipse cx="128" cy="128" rx="88" ry="34" transform="rotate(-60 128 128)" fill="none" stroke="${gradMain}" stroke-width="3.2" />
          <!-- Orbital Qubit Nodes -->
          <circle cx="212" cy="128" r="5" fill="${p.rim}" stroke="${p.dark}" stroke-width="1.2" />
          <circle cx="84" cy="52" r="5" fill="${p.rim}" stroke="${p.dark}" stroke-width="1.2" />
          <circle cx="84" cy="204" r="5" fill="${p.rim}" stroke="${p.dark}" stroke-width="1.2" />
          <!-- Central Quantum Core -->
          <circle cx="128" cy="128" r="14" fill="url(#${gid}-glow)" stroke="${p.dark}" stroke-width="2" />
          <circle cx="128" cy="128" r="5.5" fill="${p.rim}" />
        </g>
      `;
    }

    case "blockchain": {
      const nodes = [
        [128, 56],
        [190, 92],
        [190, 164],
        [128, 200],
        [66, 164],
        [66, 92],
      ];
      const cube = (cx: number, cy: number, s: number) => {
        const h = s * 0.56;
        const w = s * 0.88;
        return `
          <g>
            <polygon points="${cx},${cy - s} ${cx + w},${cy - h} ${cx + w},${cy + h} ${cx},${cy + s} ${cx - w},${cy + h} ${cx - w},${cy - h}"
              fill="${gradMain}" stroke="${p.dark}" stroke-width="1.8" stroke-linejoin="round" />
            <polyline points="${cx - w},${cy - h} ${cx},${cy} ${cx + w},${cy - h}" fill="none" stroke="${p.dark}" stroke-width="1.6" />
            <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy + s}" stroke="${p.dark}" stroke-width="1.6" />
          </g>
        `;
      };
      const ringEdges = nodes
        .map(([x, y], i) => {
          const [nx, ny] = nodes[(i + 1) % nodes.length];
          return `<line x1="${x}" y1="${y}" x2="${nx}" y2="${ny}" stroke="${gradMain}" stroke-width="2.8" />
                  <line x1="${x}" y1="${y}" x2="128" y2="128" stroke="${gradSoft}" stroke-width="2.1" opacity="0.82" />`;
        })
        .join("");

      return `
        <g filter="url(#${gid}-emboss)">
          <circle cx="128" cy="128" r="98" fill="none" stroke="${gradSoft}" stroke-width="1.6" opacity="0.58" />
          ${ringEdges}
          ${nodes.map(([x, y]) => cube(x, y, 20)).join("")}
          ${cube(128, 128, 24)}
        </g>
      `;
    }
  }
}

export function buildEmblemSvgMarkup(
  id: BannerDomainId,
  sizePx = 256,
  lightFabric = false,
  uid = "e"
): string {
  const p = getPalette(lightFabric);
  const gid = `sb-${id}-${uid}`.replace(/[^a-zA-Z0-9_-]/g, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${sizePx}" height="${sizePx}" viewBox="0 0 256 256" fill="none">
    <defs>
      <linearGradient id="${gid}-g1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${p.bright}" />
        <stop offset="48%" stop-color="${p.mid}" />
        <stop offset="100%" stop-color="${p.deep}" />
      </linearGradient>
      <linearGradient id="${gid}-g2" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="${p.deep}" />
        <stop offset="55%" stop-color="${p.mid}" />
        <stop offset="100%" stop-color="${p.bright}" />
      </linearGradient>
      <radialGradient id="${gid}-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${p.rim}" />
        <stop offset="55%" stop-color="${p.mid}" />
        <stop offset="100%" stop-color="${p.deep}" />
      </radialGradient>
      <filter id="${gid}-emboss" x="-12%" y="-12%" width="124%" height="124%">
        <feDropShadow dx="0" dy="3" stdDeviation="2.8" flood-color="#050403" flood-opacity="0.72" />
      </filter>
    </defs>
    ${renderMotifPaths(id, gid, p)}
  </svg>`;
}

export function BannerEmblemSvg({
  id,
  lightFabric = false,
  className = "",
}: {
  id: BannerDomainId;
  lightFabric?: boolean;
  className?: string;
}) {
  const reactUid = useId().replace(/:/g, "");
  const p = getPalette(lightFabric);
  const gid = `ui-${id}-${reactUid}`;

  return (
    <svg
      viewBox="0 0 256 256"
      fill="none"
      aria-hidden="true"
      className={className}
      dangerouslySetInnerHTML={{
        __html: `
          <defs>
            <linearGradient id="${gid}-g1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="${p.bright}" />
              <stop offset="48%" stop-color="${p.mid}" />
              <stop offset="100%" stop-color="${p.deep}" />
            </linearGradient>
            <linearGradient id="${gid}-g2" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="${p.deep}" />
              <stop offset="55%" stop-color="${p.mid}" />
              <stop offset="100%" stop-color="${p.bright}" />
            </linearGradient>
            <radialGradient id="${gid}-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="${p.rim}" />
              <stop offset="55%" stop-color="${p.mid}" />
              <stop offset="100%" stop-color="${p.deep}" />
            </radialGradient>
            <filter id="${gid}-emboss" x="-12%" y="-12%" width="124%" height="124%">
              <feDropShadow dx="0" dy="3" stdDeviation="2.8" flood-color="#050403" flood-opacity="0.72" />
            </filter>
          </defs>
          ${renderMotifPaths(id, gid, p)}
        `,
      }}
    />
  );
}
