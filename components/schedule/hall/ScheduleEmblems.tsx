import type { ReactNode } from "react";

const line = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const EVENT_PATHS: Record<string, ReactNode> = {
  hackathon: <path d="M8 7 3 12l5 5M16 7l5 5-5 5M13.4 5l-2.8 14" />,
  promptathon: <path d="M12 2.6c1.2 5.6 3.8 8.2 9.4 9.4-5.6 1.2-8.2 3.8-9.4 9.4-1.2-5.6-3.8-8.2-9.4-9.4 5.6-1.2 8.2-3.8 9.4-9.4Z" />,
  ctf: <path d="M5.5 21 9 4M8.6 5.4c3.6-2 6 1.8 10.9-.1l-1.8 8.2c-4.6 1.9-7-1.7-10.7.1" />,
  valorant: (
    <>
      <path d="M4 4h5l3 8 4-8h4l-7 16h-3L4 4Z" />
      <path d="M4 4l8 8M20 4l-8 8" opacity="0.72" />
    </>
  ),
  "tech-quiz": (
    <>
      <path d="M11.8 4.1a3.4 3.4 0 0 0-6.2 1.9 3.4 3.4 0 0 0-1.8 5.6 3.4 3.4 0 0 0 1.9 5.9 3.3 3.3 0 0 0 6.1 1.6V4.1Z" />
      <path d="M12.2 4.1a3.4 3.4 0 0 1 6.2 1.9 3.4 3.4 0 0 1 1.8 5.6 3.4 3.4 0 0 1-1.9 5.9 3.3 3.3 0 0 1-6.1 1.6V4.1Z" />
      <path d="M11.8 9.2c-1.9.1-3-1-3.1-2.4M11.8 14.4c-2.2-.2-3.6.7-4 2.2M12.2 9.2c1.9.1 3-1 3.1-2.4M12.2 14.4c2.2-.2 3.6.7 4 2.2" />
    </>
  ),
  "data-forge": <path d="M3 20.5h18M5 17v-3.5h2.6V17ZM10.7 17V9.5h2.6V17ZM16.4 17V4h2.6v13Z" />,
  "it-manager": (
    <>
      <circle cx="12" cy="7.2" r="2.7" />
      <circle cx="5.2" cy="9.4" r="1.9" />
      <circle cx="18.8" cy="9.4" r="1.9" />
      <path d="M7.4 19.4v-1.3a4.6 4.6 0 0 1 9.2 0v1.3ZM5.6 19.4H1.8v-1.2a3.5 3.5 0 0 1 4.9-3.2M18.4 19.4h3.8v-1.2a3.5 3.5 0 0 0-4.9-3.2" />
    </>
  ),
  "architecture-pitch": <path d="M17.5 18.4H6.4a4.3 4.3 0 0 1-.4-8.6 5.6 5.6 0 0 1 10.8-1.5 5.1 5.1 0 0 1 .7 10.1Z" />,
  "anime-design": (
    <>
      <path d="m20.8 3.2-1.2-.4-8.4 9.4 2.6 2.6 7.4-10.4Z" />
      <path d="M10.4 13.2c-2.4-.2-3.8 1.200-4 3.4-.1 1.700-1.3 2.9-3.2 3.1 1.800 1.700 6.8 2 8.6-.7.9-1.4.800-2.800.5-3.5" />
    </>
  ),
  "genesischain-quest": (
    <path d="M10.2 13.8a4.2 4.2 0 0 0 6.3.5l3-3a4.2 4.2 0 0 0-6-6l-1.5 1.5M13.8 10.2a4.2 4.2 0 0 0-6.3-.5l-3 3a4.2 4.2 0 0 0 6 6l1.5-1.5" />
  ),
};

export function EventEmblem({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.5" aria-hidden="true" {...line}>
      {EVENT_PATHS[id] ?? EVENT_PATHS["genesischain-quest"]}
    </svg>
  );
}

/** Emblem carved above each board: a signal for online, an open gatehouse for on campus. */
export function BoardEmblem({ side }: { side: "online" | "offline" }) {
  return (
    <svg viewBox="0 0 48 40" strokeWidth="2.6" aria-hidden="true" {...line}>
      {side === "online" ? (
        <>
          <path d="M5 16.5a27 27 0 0 1 38 0M11.6 23.4a17.6 17.6 0 0 1 24.8 0M18 30a8.6 8.6 0 0 1 12 0" />
          <circle cx="24" cy="36" r="1.8" fill="currentColor" />
        </>
      ) : (
        <path d="M8 37V9h5v4h4V9h4v7h6V9h4v4h4V9h5v28M4 37h40M19 37V27a5 5 0 0 1 10 0v10M24 16V4l8 3-8 3" />
      )}
    </svg>
  );
}

export type MetaKind = "rounds" | "duration" | "mode-online" | "mode-offline" | "platform" | "venue" | "timing";

const META_PATHS: Record<MetaKind, ReactNode> = {
  rounds: <path d="m8 2 6.5 3L8 8 1.5 5ZM1.5 8 8 11l6.5-3M1.5 11 8 14l6.500-3" />,
  duration: <path d="M3.5 1.800h9M3.5 14.2h9M4.8 2c0 3.4 3.2 4 3.2 6s-3.2 2.6-3.2 6M11.2 2c0 3.4-3.2 4-3.2 6s3.2 2.6 3.2 6" />,
  "mode-online": (
    <>
      <circle cx="8" cy="8" r="6.300" />
      <path d="M1.7 8h12.600M8 1.7c-3.6 3.5-3.6 9.1 0 12.600M8 1.7c3.6 3.5 3.6 9.1 0 12.600" />
    </>
  ),
  "mode-offline": (
    <>
      <circle cx="8" cy="4.8" r="2.7" />
      <path d="M2.8 14.2v-.9a5.2 5.2 0 0 1 10.400 0v.9Z" />
    </>
  ),
  platform: <path d="M2 2.800h12v8.400H2ZM5.5 14h5M8 11.2V14M6.8 5.200 10 7 6.800 8.800Z" />,
  venue: (
    <>
      <path d="M8 14.600S3 9.8 3 6.4a5 5 0 0 1 10 0c0 3.4-5 8.200-5 8.200Z" />
      <circle cx="8" cy="6.400" r="1.700" />
    </>
  ),
  timing: (
    <>
      <circle cx="8" cy="8" r="6.300" />
      <path d="M8 4.2V8l2.7 1.700" />
    </>
  ),
};

export function MetaIcon({ kind }: { kind: MetaKind }) {
  return (
    <svg viewBox="0 0 16 16" strokeWidth="1.25" aria-hidden="true" {...line}>
      {META_PATHS[kind]}
    </svg>
  );
}

/** Silver rule with a diamond at its heart, drawn under the title. */
export function TitleDivider({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 376 20" aria-hidden="true">
      <path d="M0 10 150 8.600v2.800ZM376 10 226 8.600v2.800Z" fill="#8f8a7f" />
      <path d="M188 1.500 196.500 10 188 18.500 179.500 10ZM188 6l4 4-4 4-4-4ZM158 10h16M202 10h16" fill="none" stroke="#a59e8f" strokeWidth="1.300" />
    </svg>
  );
}

/** Lower frame of a board, drawn once so both boards finish identically. */
export function BoardFoot() {
  return (
    <svg className="sh-foot" viewBox="0 0 634 52" aria-hidden="true">
      <path d="M1 0h632v14q0 7-9 7H358c-20 1-28 8-41 22-13-14-21-21-41-22H10q-9 0-9-7Z" fill="#0b0c0d" />
      <g fill="none" strokeLinecap="round">
        <path d="M1.500 0v14q0 7 9 7H276c20 1 28 8 41 22 13-14 21-21 41-22h266q9 0 9-7V0" stroke="#6f6250" strokeWidth="2.200" />
        <path d="M8 2h618M12 12.500h262c19 1 30 7 43 19 13-12 24-18 43-19h262" stroke="#4c453a" strokeWidth="1.100" />
        <path d="M317 8c2.5 10 6 13.500 16 16-10 2.500-13.500 6-16 20-2.500-14-6-17.500-16-20 10-2.500 13.500-6 16-16Z" stroke="#9a8a6c" strokeWidth="1.600" fill="#121314" />
        <path d="M317 15v21M307 24h20" stroke="#8a7b60" strokeWidth="1" />
      </g>
    </svg>
  );
}
