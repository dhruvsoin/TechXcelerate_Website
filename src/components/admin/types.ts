// The shapes of the data the dashboard shows. Fields follow PRD FR-10, FR-21 and FR-22.

export type Role = "superadmin" | "admin";

export type FestEvent = {
  slug: string;
  name: string;
};

export type TeamMember = {
  name: string;
  email: string;
};

export type Registration = {
  id: string; // for example TXC-HACK-0042
  createdAt: string;
  eventSlug: string;
  leadName: string;
  email: string;
  phone: string;
  college: string;
  courseYear: string;
  members: TeamMember[]; // team members other than the lead
  needsAccommodation: boolean;
  specialRequests: string;
};

export type RegistrationFilters = {
  search: string;
  eventSlug: string; // "" means all events
  accommodation: "" | "yes" | "no";
};

export type AccommodationStatus = "new" | "handled";
export type QueryStatus = "open" | "answered";

export type AccommodationRequest = {
  id: string;
  createdAt: string;
  registrationId: string; // "" if not linked to a registration
  contactName: string;
  email: string;
  phone: string;
  people: number;
  arrival: string; // YYYY-MM-DD
  departure: string; // YYYY-MM-DD
  nights: number;
  foodNeeds: string;
  specialRequests: string;
  status: AccommodationStatus;
};

export type Query = {
  id: string;
  createdAt: string;
  category: string;
  name: string;
  email: string;
  message: string;
  status: QueryStatus;
};

export type RecordKind = "registration" | "accommodation" | "query";
