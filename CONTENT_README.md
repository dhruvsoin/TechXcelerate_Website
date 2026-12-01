# TechXcelerate 2027 — Content & Pages Architecture

This document summarizes the centralized event configuration, dynamic routes, and page modules implemented for TechXcelerate 2027 (Theme: **The Ascent**, **4–5 February 2027**).

## Implemented Scope (FR-03, FR-04, FR-05, FR-23)

1. **Centralized Event Configuration (`content/events.ts` & `types/event.ts`):**
   - Single source of truth (`ALL_EVENTS`) powering the realm map (`EVENTS`), `/events/[slug]`, `/about`, `/schedule`, `/contact`, and `sitemap.xml`.
   - Ordered along the 10-landmark realm pathway:
     - **Online (5):** Hackathon (`hackathon`), Promptathon (`promptathon`), Xcelerate CTF (`ctf`), Valorant (`valorant`), Tech Quiz (`tech-quiz`).
     - **Offline / On-Campus (5):** Data Forge (`data-forge`), IT Manager (`it-manager`), Architecture Pitch (`architecture-pitch`), Anime Design (`anime-design`), GenesisChain Quest (`genesischain-quest`).
   - Extracted strictly from official `.docx` event guidelines and PRD without inventing unavailable details.

2. **Dynamic Event Pages (`/events/[slug]`):**
   - Server-rendered + statically pre-rendered via `generateStaticParams()` for all 10 official event slugs.
   - Dynamic per-event SEO & OpenGraph metadata via `generateMetadata()`, and proper `notFound()` handling for invalid slugs.
   - Modular theme-consistent components under `components/events/`: `EventHero`, `QuickInfoBar`, `EventOverview`, `EventRounds`, `EventGuidelines`, `EventJudging`, `EventPrizes`, `EventCoordinators`, `EventRegisterCTA`.

3. **Dedicated Informational & Navigation Pages:**
   - **About (`/about`):** Covers TechXcelerate 2027, *The Ascent* theme, Department of Computational Studies, School of Computational and Physical Sciences, Kristu Jayanti (Deemed to be University), the 7 domains, and an overview linking all 10 competitions.
   - **Schedule (`/schedule` & `components/schedule/ScheduleView.tsx`):** Filterable across All Events / Day 1 / Day 2 and Online / Offline modes with verified dates, round durations, venues, and TBA notices for unconfirmed hourly timings.
   - **Contact (`/contact` & `components/contact/ContactView.tsx`):** Verified student coordinators directory with clickable `tel:` links across events, host institution details, TBA indicators for pending official central contacts, and inquiry form (FR-23).
   - **Navigation Integration (`components/layout/Header.tsx` & `components/realm/EventDetailsPanel.tsx`):** Preserves scroll navigation on `/` and links to `/about`, `/schedule`, `/contact`, and `/events/[slug]`.

4. **SEO (`app/sitemap.ts`, `app/robots.ts`):**
   - Dynamic base URL resolution (`NEXT_PUBLIC_SITE_URL`, `VERCEL_URL`, or `localhost` fallback — never hardcodes unverified production domains).
   - Includes `/`, `/about`, `/schedule`, `/contact`, and all 10 `/events/[slug]` routes.
