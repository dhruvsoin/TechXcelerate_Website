import type { LandmarkKey } from "@/content/realm-map";

export type EventMode = "online" | "offline";
export type ContentStatus = "confirmed" | "pending";

export interface Coordinator {
  name: string;
  role: "Head" | "Co-Head" | "Member" | "Domain Head";
  regNo?: string;
  phone?: string;
  email?: string;
}

export interface CompetitionRound {
  roundNumber: number;
  title: string;
  duration?: string;
  format?: string;
  description: string;
  task?: string;
  guidelines?: string[];
  deliverables?: string[];
  advancementCriteria?: string;
}

export interface JudgingCriterion {
  criterion: string;
  weightage?: string | number;
  description?: string;
}

export interface PrizeItem {
  position: string;
  amount: string;
  perks?: string;
}

export interface EventConfig {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  domain: string;
  category: string;
  mode: EventMode;
  modeConfirmed: boolean;
  status: ContentStatus;
  landmark: LandmarkKey;
  banner?: string;
  shortDescription: string;
  detailedDescription: string;
  participationType: "Solo" | "Team" | "Solo or Team";
  teamSize: {
    min: number;
    max: number;
    text: string;
  };
  eligibility: string;
  generalGuidelines: string[];
  rounds: CompetitionRound[];
  judgingCriteria: JudgingCriterion[];
  date: string;
  time: string;
  venue: string;
  duration: string;
  fee: string;
  prizes: PrizeItem[];
  coordinators: Coordinator[];
  facultyCoordinators?: string[];
  registerHref: string;
  announcementMessage?: string;
  seo: {
    title: string;
    description: string;
    keywords?: string[];
  };
}

/** Legacy type alias for compatibility with realm components */
export interface RealmEvent {
  id: string;
  slug: string;
  name: string;
  mode: EventMode;
  modeConfirmed: boolean;
  category: string;
  landmark: LandmarkKey;
  description: string;
  dateTime: string;
  venue: string;
  teamSize: string;
  rules: string[];
  fee: string;
  registerHref: string;
  status: ContentStatus;
}
