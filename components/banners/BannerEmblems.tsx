"use client";

import { useId } from "react";
import type { BannerDomainId } from "@/content/seven-banners";

const motifs: Record<BannerDomainId, string> = {
  "ai-ml": `
    <path d="M50 87V15c-3-12-18-11-20 1-9-4-19 4-17 12-11 4-12 19-2 24-5 9 0 19 9 20 0 11 13 16 22 10M50 87V15c3-12 18-11 20 1 9-4 19 4 17 12 11 4 12 19 2 24 5 9 0 19-9 20 0 11-13 16-22 10"/>
    <path d="M15 33h10l12 10h26l12-10h10M31 18v7l7 7m31-14v7l-7 7M13 54h15l10-9m49 9H72l-10-9M24 71l12-9h28l12 9M50 74l-12 9m12-9 12 9"/>
    <g fill="currentColor" stroke="none">
      <circle cx="24" cy="33" r="4"/><circle cx="76" cy="33" r="4"/>
      <circle cx="38" cy="31" r="4"/><circle cx="62" cy="31" r="4"/>
      <circle cx="30" cy="54" r="4"/><circle cx="70" cy="54" r="4"/>
      <circle cx="24" cy="71" r="4"/><circle cx="76" cy="71" r="4"/>
      <circle cx="39" cy="81" r="4"/><circle cx="61" cy="81" r="4"/><circle cx="50" cy="91" r="5"/>
    </g>`,
  "data-science": `
    <path d="m15 57 22-25 19 14 29-38"/>
    <g fill="currentColor" stroke="none">
      <circle cx="15" cy="57" r="6"/><circle cx="37" cy="32" r="6"/>
      <circle cx="56" cy="46" r="6"/><circle cx="85" cy="8" r="6"/>
      <path d="M10 74h14v21H10zm20-17h14v38H30zm20 9h14v29H50zm20-24h14v53H70z"/>
    </g>`,
  "cyber-security": `
    <path d="M50 6c11 10 25 16 37 17v23c0 24-17 39-37 49-20-10-37-25-37-49V23C25 22 39 16 50 6Z"/>
    <path d="M42 46v-6a8 8 0 0 1 16 0v6"/>
    <path fill="currentColor" stroke="none" fill-rule="evenodd" d="M37 44h26v25H37zm13 5a4 4 0 0 0-2 7v7h4v-7a4 4 0 0 0-2-7z"/>`,
  "cloud-computing": `
    <path d="M23 50a10 10 0 0 1-3-20 11 11 0 0 1 14-10 18 18 0 0 1 34 2 14 14 0 1 1 9 28Z"/>
    <path d="M50 50v24M19 73v-9h62v9"/>
    <g stroke-width="3">
      <rect x="9" y="75" width="20" height="7"/><rect x="40" y="75" width="20" height="7"/><rect x="71" y="75" width="20" height="7"/>
      <rect x="9" y="87" width="20" height="7"/><rect x="40" y="87" width="20" height="7"/><rect x="71" y="87" width="20" height="7"/>
    </g>`,
  "animation-game-design": `
    <path stroke-width="3" d="m50 7 14 8v16l-14 8-14-8V15Zm0 16v16m-14-24 14 8 14-8"/>
    <path d="M27 45c10 0 12 6 23 6s13-6 23-6c14 0 20 20 20 33 0 8-5 13-11 12-9-1-14-16-24-16H42c-10 0-15 15-24 16-6 1-11-4-11-12 0-13 6-33 20-33Zm1 12v14m-7-7h14"/>
    <g fill="currentColor" stroke="none">
      <circle cx="73" cy="57" r="3.5"/><circle cx="80" cy="64" r="3.5"/>
      <circle cx="73" cy="71" r="3.5"/><circle cx="66" cy="64" r="3.5"/>
    </g>`,
  "quantum-computing": `
    <ellipse cx="50" cy="50" rx="15" ry="44"/>
    <ellipse cx="50" cy="50" rx="15" ry="44" transform="rotate(60 50 50)"/>
    <ellipse cx="50" cy="50" rx="15" ry="44" transform="rotate(-60 50 50)"/>
    <circle cx="50" cy="50" r="7" fill="currentColor" stroke="none"/>`,
  "blockchain": `
    <path d="m50 7 15 9v18l-15 9-15-9V16Zm0 18v18m-15-27 15 9 15-9
             M25 48l15 9v18l-15 9-15-9V57Zm0 18v18m-15-27 15 9 15-9
             M75 48l15 9v18l-15 9-15-9V57Zm0 18v18m-15-27 15 9 15-9"/>
    <path d="m25 48 10-15m30 0 10 15M40 57l10-10 10 10M40 75l10 7 10-7M39 87l11 7 11-7"/>`,
};

function emblemMarkup(id: BannerDomainId, lightFabric: boolean, uid: string): string {
  const gradient = `sb-${id}-${uid}`.replace(/[^a-zA-Z0-9_-]/g, "");
  const gold = lightFabric ? "#84541c" : "#efbd60";
  const highlight = lightFabric ? "#aa7028" : "#ffe29b";
  return `<defs>
    <linearGradient id="${gradient}" x2="0%" y2="100%">
      <stop stop-color="${highlight}"/>
      <stop offset="1" stop-color="${gold}"/>
    </linearGradient>
  </defs>
  <g fill="none" stroke="url(#${gradient})" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round" color="${gold}">
    ${motifs[id]}
  </g>`;
}

export function buildEmblemSvgMarkup(
  id: BannerDomainId,
  sizePx = 256,
  lightFabric = false,
  uid = "e"
): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${sizePx}" height="${sizePx}" viewBox="-3 -3 106 106">
    ${emblemMarkup(id, lightFabric, uid)}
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
  const uid = useId();

  return (
    <svg
      viewBox="-3 -3 106 106"
      aria-hidden="true"
      className={className}
      dangerouslySetInnerHTML={{ __html: emblemMarkup(id, lightFabric, uid) }}
    />
  );
}
