"use client";

import SilverSweep from "@/components/scroll/SilverSweep";
import { FACULTY_COORDINATORS, STUDENT_COORDINATORS, type CoordinatorPerson } from "@/content/contacts";
import { Embers, Fire, Motes, Rule, at } from "@/components/mobile/SceneBits";
import { useScene } from "@/components/mobile/useScene";
import Wave from "@/components/fx/Wave";
import "./contact-phone.css";

const ART = 800; // width of the picture the layers were cut from

const GROUPS = [
  { id: "student", words: ["Student", "Coordinators"], people: STUDENT_COORDINATORS },
  { id: "faculty", words: ["Faculty", "Coordinators"], people: FACULTY_COORDINATORS },
] as const;

function WhatsAppMark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.6 11.7a8.6 8.6 0 0 1-12.8 7.5L3.2 20.6l1.5-4.4A8.6 8.6 0 1 1 20.6 11.7Z" />
      <path d="M8.9 7.9c.2-.5.5-.5.8-.5h.4c.2 0 .4.1.5.4l.8 1.8c.1.3.1.5-.1.7l-.6.7c-.2.2-.2.4 0 .7.6.9 1.4 1.7 2.4 2.1.3.2.5.1.7-.1l.7-.9c.2-.2.4-.3.7-.2l1.7.8c.3.2.4.3.4.6-.1.8-.5 1.4-1 1.8-.6.5-1.4.6-2.3.4-1.2-.3-2.7-1-4.1-2.4-1.1-1.1-2-2.3-2.2-3.5-.2-1 0-1.800.6-2.400Z" />
    </svg>
  );
}

function MailMark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.8 5.5h18.4v13H2.8ZM3.2 6l8.8 7 8.8-7M3.2 18l6.4-6.6M20.8 18l-6.4-6.6" />
    </svg>
  );
}

function Person({ person }: { person: CoordinatorPerson }) {
  const number = person.whatsappDisplay.replace(/[^+\d]/g, "");
  const [user, domain] = person.email.split("@");
  return (
    <li className="cp-person">
      {/* initials stay together when a long name wraps */}
      <h3 className="cp-name">{person.name.replace(/ (\w) (\w)$/, " $1\u00a0$2")}</h3>
      <div className="cp-line">
        <a className="cp-mark" href={person.whatsappHref} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${person.name}`}>
          <WhatsAppMark />
        </a>
        <a className="cp-value" href={`tel:${number}`} aria-label={`Call ${person.name} on ${person.whatsappDisplay}`}>
          {person.whatsappDisplay}
        </a>
      </div>
      <a className="cp-line cp-mail" href={`mailto:${person.email}`} aria-label={`Email ${person.name} at ${person.email}`}>
        <span className="cp-mark" aria-hidden="true"><MailMark /></span>
        <span className="cp-value">{user}<wbr />@{domain}</span>
      </a>
    </li>
  );
}

/** The Raven Tower on phones and portrait tablets (up to 900px). Wider screens use the painted stage. */
export default function ContactPhone({ asChapter }: { asChapter: boolean }) {
  const scene = useScene(asChapter);
  const Title = asChapter ? "h2" : "h1";
  const Heading = asChapter ? "h3" : "h2";

  return (
    <div className="cp mx" {...scene}>
      <div className="mx-env" aria-hidden="true">
        <span className="cp-pillar is-l" />
        <span className="cp-pillar is-r" />
        <span className="cp-top" />
        <span className="mx-cloud" style={at(ART, 590, 125, 520, 150)} />
        <span className="mx-moon" style={at(ART, 625, 82, 220, 220)} />
        <span className="cp-eye" style={at(ART, 180, 102, 34, 22)} />
        <Motes count={6} />
      </div>

      <div className="cp-title">
        <Title className="cp-heading mx-in"><SilverSweep>Contact</SilverSweep></Title>
        <Rule className="cp-title-rule mx-in" />
      </div>

      <div className="cp-banners">
        <span className="cp-red is-l mx-sway wc" aria-hidden="true"><Wave /></span>
        <span className="cp-red is-r mx-sway is-late wc" aria-hidden="true"><Wave /></span>
        {GROUPS.map((group, g) => (
          <section className="cp-banner mx-in" key={group.id} aria-label={group.words.join(" ")} style={{ "--d": `${0.15 + g * 0.18}s` } as React.CSSProperties}>
            <div className="cp-banner-top" aria-hidden="true"><span className={`cp-rod-light mx-sheen${g ? " is-late" : ""}`} /></div>
            <div className="cp-banner-mid">
              <span className="cp-edge is-l" aria-hidden="true" />
              <span className="cp-edge is-r" aria-hidden="true" />
              <span className="cp-motif is-l" aria-hidden="true" />
              <span className="cp-motif is-r" aria-hidden="true" />
              <span className="cp-corner is-l" aria-hidden="true" />
              <span className="cp-corner is-r" aria-hidden="true" />
              <span className="cp-drape is-l mx-sway wc" aria-hidden="true"><Wave /></span>
              <span className="cp-drape is-r mx-sway is-late wc" aria-hidden="true"><Wave /></span>
              <span className="cp-fold" aria-hidden="true" />
              <div className="cp-copy">
                <Heading className="cp-group">{group.words[0]} <br />{group.words[1]}</Heading>
                <Rule className="cp-rule" />
                <ul>
                  {group.people.map((person) => <Person person={person} key={person.email} />)}
                </ul>
              </div>
            </div>
            <div className="cp-banner-bottom" aria-hidden="true" />
          </section>
        ))}
      </div>

      <div className="cp-floor" aria-hidden="true">
        <span className="mx-deco cp-floor-art" />
        <Fire art={ART} x={88} y={146} size={30} />
        <Embers art={ART} x={88} y={90} count={4} />
        <span className="mx-deco mx-fog" style={at(ART, 480, 70, 820, 190)} />
        <span className="mx-deco mx-fog is-slow" style={at(ART, 300, 350, 800, 170)} />
      </div>
    </div>
  );
}
