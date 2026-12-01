import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site";
import { ALL_EVENTS } from "@/content/events";

export const metadata: Metadata = {
  title: `About ${site.name} 2027 | ${site.label}`,
  description: `Learn about ${site.name} 2027 (${site.tagline}), the ${site.label} organized by the ${site.organiser.department}, ${site.organiser.school}, ${site.organiser.university} on ${site.dates}.`,
  openGraph: {
    title: `About ${site.name} 2027 | ${site.label}`,
    description: `${site.name}: ${site.tagline}. Ten inter-institutional competitions across 7 computing domains on ${site.dates}.`,
    type: "website",
    siteName: `${site.name} 2027`,
    locale: "en_IN",
  },
};

export default function AboutPage() {
  const domains = [
    {
      id: "ds",
      name: "Data Science",
      color: "var(--color-banner-1)",
      desc: "End-to-end analytical problem solving, interactive Power BI dashboard engineering, and insight pitching.",
    },
    {
      id: "ai",
      name: "AI / ML",
      color: "var(--color-banner-2)",
      desc: "Prompt engineering, generative visual storytelling, and AI-driven concept innovation.",
    },
    {
      id: "cloud",
      name: "Cloud Computing",
      color: "var(--color-banner-3)",
      desc: "Resilient cloud architectures under real-world budget, scale, security, and mid-round curveballs.",
    },
    {
      id: "cyber",
      name: "Cybersecurity",
      color: "var(--color-banner-4)",
      desc: "Boot-to-root penetration testing, network enumeration, exploitation, and privilege escalation.",
    },
    {
      id: "gaming",
      name: "Animation & Gaming",
      color: "var(--color-banner-5)",
      desc: "Hand-drawn storytelling, animation production, and competitive international-level 5v5 esports.",
    },
    {
      id: "blockchain",
      name: "Blockchain Technology",
      color: "var(--color-banner-6)",
      desc: "Social deduction, real-time crypto market strategy, QR exploration, and hash-linked blockchain assembly.",
    },
    {
      id: "quantum",
      name: "Quantum & Computing Frontiers",
      color: "var(--color-banner-7)",
      desc: "Cross-domain computing trivia, interdisciplinary reasoning, and next-generation software problem solving.",
    },
  ];

  return (
    <main className="min-h-screen bg-navy-950 text-ivory pt-28 pb-20">
      {/* Header Banner */}
      <section className="relative overflow-hidden border-b border-gold/15 py-16 sm:py-20 bg-gradient-to-b from-navy-950 via-navy-900 to-navy-950">
        <div className="mx-auto max-w-6xl px-6 sm:px-10">
          <p className="label text-gold/80 mb-2">Chapter II &middot; The Ascent</p>
          <h1 className="font-display text-4xl sm:text-6xl font-semibold tracking-tight text-ivory">
            About {site.name} 2027
          </h1>
          <p className="mt-4 font-serif text-xl sm:text-2xl italic text-cream/90 max-w-3xl leading-relaxed">
            {site.hero.intro} &mdash; {site.tagline}. The {site.label} uniting collegiate talent across ten competitions and seven computing domains.
          </p>

          {/* Stats Bar */}
          <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 border-t border-gold/15 pt-8">
            {site.stats.map((s) => (
              <div key={s.label} className="text-center sm:text-left">
                <span className="font-display text-3xl sm:text-5xl font-semibold text-gold-bright block">
                  {s.value}
                </span>
                <span className="label text-[0.68rem] text-cream/70 mt-1 block">
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Narrative Section: The Fest */}
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-6 sm:px-10 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div>
              <p className="label text-gold/80 mb-2">Theme: The Ascent</p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ivory">
                Festival Overview &amp; Objectives
              </h2>
            </div>
            <div className="lg:col-span-2 space-y-4 font-sans text-cream/90 leading-relaxed">
              <p>
                <strong>{site.name} 2027</strong> is the {site.label} hosted by the{" "}
                <span className="text-ivory font-medium">{site.organiser.department}</span> under the{" "}
                <span className="text-ivory font-medium">{site.organiser.school}</span> at{" "}
                <span className="text-ivory font-medium">{site.organiser.university}</span> on{" "}
                <strong>{site.dates}</strong>.
              </p>
              <p>
                Shaped around the theme <strong>The Ascent</strong>, the fest invites participants from colleges and
                universities to rise across ten competitive challenges — evenly balanced between five{" "}
                <strong>online</strong> arenas (Hackathon, Promptathon, Xcelerate CTF, Valorant, and Tech Quiz) and five{" "}
                <strong>on-campus</strong> competitions (Data Forge, IT Manager, Architecture Pitch, Anime Design, and
                GenesisChain Quest).
              </p>
              <p>
                Designed to test problem-solving under pressure, cross-domain thinking, technical precision, creativity,
                and teamwork, {site.name} 2027 brings together aspiring engineers, security researchers, data analysts,
                cloud architects, animators, and strategists on one stage.
              </p>
            </div>
          </div>

          {/* Institutional Heritage */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 border-t border-gold/15 pt-16">
            <div>
              <p className="label text-gold/80 mb-2">Organizing Institution</p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ivory">
                {site.organiser.university}
              </h2>
            </div>
            <div className="lg:col-span-2 space-y-4 font-sans text-cream/90 leading-relaxed">
              <p>
                <strong>{site.organiser.university}</strong> hosts TechXcelerate 2027 through the{" "}
                <strong>{site.organiser.school}</strong> and the{" "}
                <strong>{site.organiser.department}</strong>.
              </p>
              <p>
                The department spans core and emerging computing disciplines including Data Science, Artificial
                Intelligence &amp; Machine Learning, Cloud Computing, Cybersecurity, Animation &amp; Gaming, Blockchain
                Technology, and Quantum Computing &mdash; forming the seven academic pillars behind the fest.
              </p>
            </div>
          </div>

          {/* The Seven Banners / Domains */}
          <div className="border-t border-gold/15 pt-16">
            <div className="mb-10 text-center sm:text-left">
              <p className="label text-gold/80 mb-2">Chapter III &middot; The Seven Banners</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ivory">
                The Seven Domains
              </h2>
              <p className="mt-2 font-serif text-lg italic text-cream/75">
                Seven computing disciplines represented across the department and festival trials.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {domains.map((d) => (
                <div
                  key={d.id}
                  className="rounded-lg border border-gold/20 bg-navy-900/60 p-6 relative overflow-hidden backdrop-blur-sm transition-all hover:border-gold/40"
                >
                  <span className="realm-corners" aria-hidden="true" />
                  <div className="flex items-center gap-3 mb-3">
                    <span
                      className="size-3 rounded-full shrink-0"
                      style={{ backgroundColor: d.color }}
                      aria-hidden="true"
                    />
                    <h3 className="font-display text-lg font-semibold text-ivory">{d.name}</h3>
                  </div>
                  <p className="font-sans text-sm text-cream/80 leading-relaxed">{d.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* All 10 Competitions Overview */}
          <div className="border-t border-gold/15 pt-16">
            <div className="mb-10 text-center sm:text-left">
              <p className="label text-gold/80 mb-2">Chapter IV &middot; The Great Hall</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ivory">
                All 10 Competitions
              </h2>
              <p className="mt-2 font-serif text-lg italic text-cream/75">
                Explore official rules, rounds, judging criteria, and coordinator contacts for each competition.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-5">
              {ALL_EVENTS.map((ev, index) => (
                <Link
                  key={ev.id}
                  href={`/events/${ev.slug}`}
                  className="group rounded-lg border border-gold/20 bg-navy-900/60 p-5 relative overflow-hidden backdrop-blur-sm transition-all hover:border-gold/50 block"
                >
                  <span className="realm-corners" aria-hidden="true" />
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="label text-[0.65rem] text-gold-bright">
                      {String(index + 1).padStart(2, "0")} &middot; {ev.domain}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 text-[0.65rem] font-display uppercase tracking-wider ${
                        ev.mode === "online" ? "bg-cyan-950/60 text-cyan-300" : "bg-amber-950/60 text-amber-300"
                      }`}
                    >
                      {ev.mode === "online" ? "Online" : "Offline"}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-ivory group-hover:text-gold-bright transition-colors">
                    {ev.name}
                  </h3>
                  <p className="mt-1 font-sans text-xs text-cream/75 line-clamp-2">
                    {ev.shortDescription}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          {/* Call to Action */}
          <div className="border-t border-gold/15 pt-12 text-center">
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-ivory mb-4">
              Step Into the Arena
            </h3>
            <p className="font-serif text-lg italic text-cream/80 max-w-xl mx-auto mb-8">
              Explore all ten official competitions, inspect round guidelines, and prepare your team for {site.dates}.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link href="/#great-hall" className="realm-btn-gold px-8 py-3.5 text-xs uppercase tracking-widest font-display text-navy-950 font-semibold">
                Explore Competitions
              </Link>
              <Link href="/schedule" className="realm-btn-line px-8 py-3.5 text-xs uppercase tracking-widest font-display text-ivory/90">
                View Fest Schedule
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
