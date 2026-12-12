/**
 * Site-wide content (FR-03).
 * Edit values here — no component changes needed.
 * Anything not yet supplied stays as TBA.
 */

export const TBA = "TBA";

export const eventDays = {
  online: { day: "4", monthYear: "February 2027", date: "4 February 2027" },
  offline: { day: "5", monthYear: "February 2027", date: "5 February 2027" },
} as const;

export const site = {
  name: "TechXcelerate",
  shortName: "TXC",
  /** The fest's official tagline. */
  tagline: "Accelerating to Extraordinary",
  label: "International IT Fest",
  dates: "4–5 February 2027",
  datesShort: "4–5 Feb 2027",
  organiser: {
    department: "Department of Computational Studies",
    school: "School of Computational and Physical Sciences",
    university: "Kristu Jayanti (Deemed to be University)",
  },
  /** Official university description (approved copy — keep wording verbatim). */
  university: {
    about: [
      "Established in 1999 under Bangalore University, Kristu Jayanti (Deemed to be University) has grown into a distinguished centre of academic excellence and innovation. Managed by the St. Joseph Province of the Carmelites of Mary Immaculate (CMI), Kottayam, Kerala, the institution attained Autonomous status in 2013.",
      "On July 8, 2025, it was conferred Deemed-to-be University status under Section 3 of the UGC Act, 1956, by the Ministry of Education, Government of India, under the General Category.",
      "With over two decades of excellence in education, Kristu Jayanti continues to be recognised for its academic programmes, particularly in BCA and B.Sc. According to recent national surveys, the institution secured 4th rank in India and 3rd rank in Bengaluru among colleges offering BCA programmes.",
    ],
    /** University timeline — facts taken only from the official copy above. */
    milestones: [
      { year: "1999", text: "Established under Bangalore University" },
      { year: "2013", text: "Attained Autonomous status" },
      { year: "2025", text: "Deemed-to-be University under Section 3 of the UGC Act, 1956 (July 8)" },
      { year: "Today", text: "4th in India and 3rd in Bengaluru among colleges offering BCA" },
    ],
  },
  venue: "Bengaluru campus · Rooms to be announced",
  /** Countdown target. The start time is a placeholder until the schedule is confirmed. */
  startsAt: "2027-02-04T09:00:00+05:30",
  stats: [
    { value: "10", label: "Competitions" },
    { value: "5", label: "Online" },
    { value: "5", label: "Offline" },
    { value: "2", label: "Days" },
  ],
  hero: {
    intro: "A Journey Beyond the Ordinary",
    subtitle: "Accelerating to Extraordinary", // the tagline, under the title
    enter: { href: "#realm-map" },
    register: { label: "Register", href: "/register" },
  },
  social: [] as { label: string; href: string }[],
} as const;

/** The eight chapters of "The Ascent" (PRD Section 4). Order = scroll order. */
export const chapters = [
  { id: "valley", numeral: "I", title: "The Valley", menu: "Home" },
  { id: "ascent", numeral: "II", title: "The Ascent", menu: "About" },
  { id: "banners", numeral: "III", title: "The Seven Banners", menu: "Domains" },
  { id: "realm-map", numeral: "IV", title: "The Realm of TechXcelerate", menu: "Events" },
  { id: "courtyard", numeral: "V", title: "The Courtyard", menu: "University" },
  { id: "schedule", numeral: "VI", title: "The Schedule", menu: "Schedule" },
  { id: "raven-tower", numeral: "VIII", title: "The Raven Tower", menu: "Contact" },
] as const;

export type ChapterId = (typeof chapters)[number]["id"];

/** Links shown in the top navigation (Register is styled separately). */
export const navLinks = chapters.filter((c) => c.id !== "valley");

export function eventRegistrationHref(event: string) {
  return `${site.hero.register.href}?event=${encodeURIComponent(event)}`;
}
