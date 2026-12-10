/**
 * Single source of truth for TechXcelerate competition & fee rules.
 * Aligned with `Event Guidelines/*.docx.md`, Apps Script v2, and
 * `Event Guidelines/TechXcelerate – Event Registration Fee Structure.md`.
 */

export type EventMode = 'online' | 'offline';
export type TeamMode = 'solo' | 'team';
export type CollegeLimit = 'one' | 'unlimited';
export type ParticipantCategory = 'national' | 'international';
export type FeeBasis = 'per_team' | 'per_member';

export const COURSE_OPTIONS = [
  'BCA',
  'BSc Data Science',
  'BSc AIML',
  'BSc Cyber Security',
  'BBA AI and Data Science',
  'Other',
] as const;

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
  feeBasis: FeeBasis;
  /** National fee in INR (0 for International students). */
  feeInr: number;
  requiresRiotId?: boolean;
  eventHeads: string;
  summary: string;
  ruleAckStatement: string;
}

export const EVENTS_CONFIG: readonly EventConfig[] = [
  {
    id: 'ctf',
    code: 'CTFX',
    name: 'CTF',
    mode: 'online',
    teamMode: 'team',
    minTeamSize: 1,
    maxTeamSize: 2,
    perCollegeLimit: 'unlimited',
    feeBasis: 'per_member',
    feeInr: 200,
    eventHeads: 'Jitraj Esh (+91 90515 88355), Christy Sen Robert (+91 9497560772)',
    summary: 'Single-round 7-hour Boot-to-Root CTF (3 machines). Laptops only; Kali Linux & VPN required; zero AI tools.',
    ruleAckStatement:
      'We confirm we have Kali Linux/pentesting tools & VPN ready, will NOT use any AI tools/agents, and will submit a human-written writeup immediately after the event.',
  },
  {
    id: 'hackathon',
    code: 'HACK',
    name: 'Hackathon',
    mode: 'online',
    teamMode: 'team',
    minTeamSize: 2, // Event Guidelines: "Team event consisting of 2–4 members."
    maxTeamSize: 4,
    perCollegeLimit: 'unlimited',
    feeBasis: 'per_team',
    feeInr: 800,
    eventHeads: 'Justin Johnson (7696811958) / Anal Shaju (7907658361)',
    summary: '24-hour online innovation challenge on Google Meet across 3 rounds (prototype, demo video + GitHub, live pitch).',
    ruleAckStatement:
      'We confirm all members have laptops with stable internet, will submit original work with public GitHub access, and will disclose any AI tools used.',
  },
  {
    id: 'promptathon',
    code: 'PRMP',
    name: 'Prompt-A-Thon',
    mode: 'online',
    teamMode: 'team',
    minTeamSize: 1,
    maxTeamSize: 2,
    perCollegeLimit: 'unlimited',
    feeBasis: 'per_member',
    feeInr: 200,
    eventHeads: 'Fathimath Rifa (7411872026) / George C A (8317447762)',
    summary: '2-round online AI creative challenge on Google Meet (timed image prompts & creative AI showcase).',
    ruleAckStatement:
      'We confirm both members have laptops with stable internet and will adhere strictly to the 10-minute submission intervals and originality rules.',
  },
  {
    id: 'tech-quiz',
    code: 'QUIZ',
    name: 'Tech Quiz',
    mode: 'online',
    teamMode: 'team',
    minTeamSize: 1,
    maxTeamSize: 2,
    perCollegeLimit: 'unlimited',
    feeBasis: 'per_member',
    feeInr: 200,
    eventHeads: 'Aadhithya Rajesh (9995882264) / Kabir Saboo (8209630341)',
    summary: '3-round online tech quiz (Live Prelims, Semi-final puzzles, Grand Finale buzzer on camera).',
    ruleAckStatement:
      'We confirm we have a laptop/desktop with stable internet plus a working camera and microphone, will join 20 minutes early, and will not use phones, notes, AI tools or search engines unless instructed.',
  },
  {
    id: 'valorant',
    code: 'VALO',
    name: 'VALORANT Tournament',
    mode: 'online',
    teamMode: 'team',
    minTeamSize: 1,
    maxTeamSize: 5,
    perCollegeLimit: 'unlimited',
    feeBasis: 'per_member',
    feeInr: 200,
    requiresRiotId: true,
    eventHeads: 'Franklin G (8904166094)',
    summary: '5v5 online tournament (4–5 Feb 2027) across Knockout, Semi-finals, and Best-of-2 Grand Final.',
    ruleAckStatement:
      'We confirm all 5 players will play only on their own registered VALORANT accounts, have the required setup, and will not use cheats, exploits, or account sharing.',
  },
  {
    id: 'anime-design',
    code: 'ANIM',
    name: 'Anime Design',
    mode: 'offline',
    teamMode: 'team',
    minTeamSize: 1,
    maxTeamSize: 2,
    perCollegeLimit: 'unlimited',
    feeBasis: 'per_member',
    feeInr: 200,
    eventHeads: 'Aryan Salil (8433714280) / Shravya Hegde (9663366888)',
    summary: '2-round offline storytelling & animation event (Sketch & Pitch, Animate Your Story). Zero AI tools allowed.',
    ruleAckStatement:
      'We confirm all work will be our own original creation, NO AI tools or AI-generated content will be used at any stage, and we will complete each round within the allotted time.',
  },
  {
    id: 'architecture-pitch',
    code: 'ARCH',
    name: 'Architecture Pitch',
    mode: 'offline',
    teamMode: 'team',
    minTeamSize: 1,
    maxTeamSize: 3,
    perCollegeLimit: 'unlimited',
    feeBasis: 'per_member',
    feeInr: 200,
    eventHeads: 'Navomi Mathew (7907483759) / Abiya Binu (6282683837)',
    summary: '3-round offline cloud architecture challenge (Cloud Aptitude MCQ, Architect’s Gambit, Build the Cloud).',
    ruleAckStatement:
      'We confirm all 3 members will report 15 minutes early, will not use phones, internet, or reference material during Rounds 1 and 2, and will follow all conduct rules.',
  },
  {
    id: 'dataforge',
    code: 'DATA',
    name: 'DataForge',
    mode: 'offline',
    teamMode: 'team',
    minTeamSize: 1,
    maxTeamSize: 2,
    perCollegeLimit: 'unlimited',
    feeBasis: 'per_member',
    feeInr: 200,
    eventHeads: 'Subham Malla (8837275099) / Aadrish Chakraborty (8910894408)',
    summary: '2-round offline Power BI dashboard building & finalist pitch. Bring laptops with Power BI pre-installed; zero AI.',
    ruleAckStatement:
      'We confirm we will bring fully charged laptops with Power BI installed, report 15 minutes early, and NOT use any AI tools while building the dashboard.',
  },
  {
    id: 'genesis-chain-quest',
    code: 'GENQ',
    name: 'GenesisChain Quest',
    mode: 'offline',
    teamMode: 'team',
    minTeamSize: 1,
    maxTeamSize: 2,
    perCollegeLimit: 'unlimited',
    feeBasis: 'per_member',
    feeInr: 200,
    eventHeads: 'Abhay Binoy (7907523410) / Adrian Cherian Veliyathumalil (9074258575)',
    summary: '3-round offline blockchain competition (Zero-Knowledge Bluff, Virtual Crypto Trading, Proof of Hunt QR finale).',
    ruleAckStatement:
      'We confirm both members will attend and report on time, bring a web-enabled smartphone, keep our team PIN private, and not use external AI tools or outside help.',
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
    feeBasis: 'per_member',
    feeInr: 300,
    eventHeads: 'Ajil Siby (7593007407) / K S Ajay (9113068626)',
    summary: '3-round offline solo event (Spot the Flaw, Split or Steal negotiation, Character Interview & Press Conference).',
    ruleAckStatement:
      'I confirm I will report 15 minutes early and will not use mobile phones, AI tools, notes, or any external help during the rounds.',
  },
] as const;

export const EVENTS_BY_ID: Record<string, EventConfig> = Object.fromEntries(
  EVENTS_CONFIG.map((ev) => [ev.id, ev])
);

export function getEventById(id: string): EventConfig | undefined {
  return EVENTS_BY_ID[id];
}

// The public website spells two event names differently from this file.
const WEBSITE_EVENT_IDS: Record<string, string> = {
  'data-forge': 'dataforge',
  'genesischain-quest': 'genesis-chain-quest',
};

/** The form's ID for an event named in a website link, or undefined if there is no such event. */
export function eventIdFromWebsite(name: string): string | undefined {
  const id = WEBSITE_EVENT_IDS[name] ?? name;
  return EVENTS_CONFIG.find((ev) => ev.id === id)?.id;
}

export function getEventByCode(code: string): EventConfig | undefined {
  const upper = code.trim().toUpperCase();
  return EVENTS_CONFIG.find((ev) => ev.code === upper);
}

export function isEventEligible(event: EventConfig, category: ParticipantCategory): boolean {
  if (category === 'international') {
    return event.mode === 'online';
  }
  return true;
}

const INDIA_NAMES = new Set(['india', 'bharat', 'in', 'ind', 'republic of india']);

/** True when the country of study is India (International registration is for students abroad). */
export function isIndiaCountry(country: string): boolean {
  return INDIA_NAMES.has(country.trim().toLowerCase().replace(/[.\s]+/g, ' ').trim());
}

export function calculateRegistrationFeeInr(
  event: EventConfig,
  category: ParticipantCategory,
  teamSize: number
): number {
  if (category === 'international') {
    return 0;
  }
  if (event.feeBasis === 'per_team') {
    return event.feeInr;
  }
  return event.feeInr * teamSize;
}

/**
 * Normalizes a college name for reporting/analytics.
 */
export function normalizeCollegeName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[.,'"`()&-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
