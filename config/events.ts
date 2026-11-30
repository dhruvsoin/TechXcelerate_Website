/**
 * Single source of truth for TechXcelerate registration rules.
 * Values are derived from `Event Guidelines/*.docx.md` (confirmed 29 Nov 2026).
 * Any unresolved field (fees, Anime Design exact max size) is marked TBA.
 */

export type EventMode = 'online' | 'offline';
export type TeamMode = 'solo' | 'team';
export type CollegeLimit = 'one' | 'unlimited';

export interface EventConfig {
  id: string;
  code: string;
  name: string;
  mode: EventMode;
  teamMode: TeamMode;
  /** Total participants including team lead. */
  minTeamSize: number;
  /** Total participants including team lead. */
  maxTeamSize: number;
  perCollegeLimit: CollegeLimit;
  fees: 'TBA' | number;
  teamSizeNote?: string;
}

export const EVENTS_CONFIG: readonly EventConfig[] = [
  {
    id: 'hackathon',
    code: 'HACK',
    name: 'Hackathon',
    mode: 'online',
    teamMode: 'team',
    minTeamSize: 2,
    maxTeamSize: 4,
    perCollegeLimit: 'one',
    fees: 'TBA',
  },
  {
    id: 'promptathon',
    code: 'PRMP',
    name: 'Prompt-A-Thon',
    mode: 'online',
    teamMode: 'team',
    minTeamSize: 2,
    maxTeamSize: 2,
    perCollegeLimit: 'one',
    fees: 'TBA',
  },
  {
    id: 'dataforge',
    code: 'DATA',
    name: 'DataForge',
    mode: 'offline',
    teamMode: 'team',
    minTeamSize: 2,
    maxTeamSize: 2,
    perCollegeLimit: 'one',
    fees: 'TBA',
  },
  {
    id: 'ctf',
    code: 'CTFX',
    name: 'CTF',
    mode: 'online',
    teamMode: 'team',
    minTeamSize: 2,
    maxTeamSize: 2,
    perCollegeLimit: 'one',
    fees: 'TBA',
  },
  {
    id: 'it-manager',
    code: 'ITMG',
    name: 'IT Manager',
    mode: 'offline',
    teamMode: 'solo',
    minTeamSize: 1,
    maxTeamSize: 1,
    perCollegeLimit: 'unlimited',
    fees: 'TBA',
  },
  {
    id: 'valorant',
    code: 'VALO',
    name: 'Valorant',
    mode: 'online',
    teamMode: 'team',
    minTeamSize: 5,
    maxTeamSize: 5,
    perCollegeLimit: 'one',
    fees: 'TBA',
  },
  {
    id: 'anime-design',
    code: 'ANIM',
    name: 'Anime Design',
    mode: 'offline',
    teamMode: 'team',
    minTeamSize: 2,
    maxTeamSize: 3,
    perCollegeLimit: 'one',
    fees: 'TBA',
    teamSizeNote: 'TBA (2-3)',
  },
  {
    id: 'tech-quiz',
    code: 'QUIZ',
    name: 'Tech Quiz',
    mode: 'online',
    teamMode: 'team',
    minTeamSize: 2,
    maxTeamSize: 2,
    perCollegeLimit: 'one',
    fees: 'TBA',
  },
  {
    id: 'architecture-pitch',
    code: 'ARCH',
    name: 'Architecture Pitch',
    mode: 'offline',
    teamMode: 'team',
    minTeamSize: 3,
    maxTeamSize: 3,
    perCollegeLimit: 'one',
    fees: 'TBA',
  },
  {
    id: 'genesis-chain-quest',
    code: 'GENQ',
    name: 'GenesisChain Quest',
    mode: 'offline',
    teamMode: 'team',
    minTeamSize: 2,
    maxTeamSize: 2,
    perCollegeLimit: 'one',
    fees: 'TBA',
  },
] as const;

export const EVENTS_BY_ID: Record<string, EventConfig> = Object.fromEntries(
  EVENTS_CONFIG.map((ev) => [ev.id, ev])
);

export function getEventById(id: string): EventConfig | undefined {
  return EVENTS_BY_ID[id];
}

export function getEventByCode(code: string): EventConfig | undefined {
  const upper = code.trim().toUpperCase();
  return EVENTS_CONFIG.find((ev) => ev.code === upper);
}

/**
 * Normalizes a college name for deduplication so minor punctuation, casing,
 * and whitespace differences resolve to the same key.
 */
export function normalizeCollegeName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[.,'"`()&-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
