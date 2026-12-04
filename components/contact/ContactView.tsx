"use client";

import { useEffect, useRef } from "react";

interface CoordinatorPerson {
  name: string;
  whatsappDisplay: string;
  whatsappHref: string;
  email: string;
}

const STUDENT_COORDINATORS: readonly CoordinatorPerson[] = [
  {
    name: "DHRUV SOIN",
    whatsappDisplay: "+91 95608 55503",
    whatsappHref: "https://wa.me/919560855503",
    email: "24dtsa22@kristujayanti.com",
  },
  {
    name: "EMY ELIZABETH OOMMEN",
    whatsappDisplay: "+91 94970 52528",
    whatsappHref: "https://wa.me/919497052528",
    email: "24bcya47@kristujayanti.com",
  },
];

const FACULTY_COORDINATORS: readonly CoordinatorPerson[] = [
  {
    name: "DR SHIVA PRASAD M S",
    whatsappDisplay: "+91 81057 67212",
    whatsappHref: "https://wa.me/918105767212",
    email: "shiva.pms@kristujayanti.com",
  },
  {
    name: "MS RITIKA M VYAS",
    whatsappDisplay: "+91 96327 02981",
    whatsappHref: "https://wa.me/919632702981",
    email: "ritika.s@kristujayanti.com",
  },
];

// Measured from the 1672×941 contact artwork's usable cloth interiors.
const CONTACT_ARTWORK = {
  width: 1672,
  height: 941,
  studentCenterX: 514,
  facultyCenterX: 1160,
  bannerCenterY: 477,
  bannerWidth: 400,
  bannerHeight: 430,
} as const;

interface ContactViewProps {
  asChapter?: boolean;
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20 11.6a8 8 0 0 1-11.8 7L4 20l1.4-4A8 8 0 1 1 20 11.6Z" />
      <path d="M9 8.2c.2-.5.5-.5.8-.5h.4c.2 0 .4.1.5.4l.7 1.6c.1.3.1.5-.1.7l-.5.6c-.2.2-.2.4 0 .7.5.8 1.2 1.5 2.1 1.9.3.1.5.1.7-.1l.7-.8c.2-.2.4-.3.7-.2l1.5.7c.3.1.4.3.4.5-.1.7-.4 1.3-.9 1.7-.5.4-1.2.6-2 .4-1.1-.3-2.4-.9-3.7-2.1-1-.9-1.8-2.1-2-3.1-.2-.9 0-1.7.7-2.4Z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="1.5" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

function CoordinatorGroup({
  title,
  people,
}: {
  title: string;
  people: readonly CoordinatorPerson[];
}) {
  return (
    <section className="contact-roster" aria-label={title}>
      <h2 className="contact-roster-title">{title}</h2>
      <div className="contact-roster-rule" aria-hidden="true"><span /></div>
      <div className="contact-people">
        {people.map((person) => (
          <article className="contact-person" key={person.email}>
            <h3 className="contact-person-name">{person.name}</h3>
            <a
              className="contact-link"
              href={person.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`WhatsApp ${person.name} at ${person.whatsappDisplay}`}
            >
              <span className="contact-link-icon"><WhatsAppIcon /></span>
              <span>{person.whatsappDisplay}</span>
            </a>
            <a
              className="contact-link contact-email"
              href={`mailto:${person.email}`}
              aria-label={`Email ${person.name} at ${person.email}`}
            >
              <span className="contact-link-icon"><MailIcon /></span>
              <span>{person.email}</span>
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function ContactView({ asChapter = false }: ContactViewProps) {
  const stageRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const page = stageRef.current;
    const stage = page?.querySelector<HTMLElement>(".contact-stage");
    if (!page || !stage) return;

    const updateBannerGeometry = () => {
      const { width, height } = stage.getBoundingClientRect();
      if (!width || !height) return;

      // Match CSS background-size: cover and centered background positioning.
      const scale = Math.max(width / CONTACT_ARTWORK.width, height / CONTACT_ARTWORK.height);
      const offsetX = (width - CONTACT_ARTWORK.width * scale) / 2;
      const offsetY = (height - CONTACT_ARTWORK.height * scale) / 2;

      stage.style.setProperty("--contact-student-center-x", `${offsetX + CONTACT_ARTWORK.studentCenterX * scale}px`);
      stage.style.setProperty("--contact-faculty-center-x", `${offsetX + CONTACT_ARTWORK.facultyCenterX * scale}px`);
      stage.style.setProperty("--contact-banner-center-y", `${offsetY + CONTACT_ARTWORK.bannerCenterY * scale}px`);
      stage.style.setProperty("--contact-banner-width", `${CONTACT_ARTWORK.bannerWidth * scale}px`);
      stage.style.setProperty("--contact-banner-height", `${CONTACT_ARTWORK.bannerHeight * scale}px`);
    };

    updateBannerGeometry();
    const resizeObserver = new ResizeObserver(updateBannerGeometry);
    resizeObserver.observe(stage);

    const observer = new IntersectionObserver(([entry]) => {
      page.dataset.visible = String(entry.isIntersecting);
    }, { threshold: 0.02 });
    observer.observe(page);

    return () => {
      resizeObserver.disconnect();
      observer.disconnect();
    };
  }, [asChapter]);

  return (
    <section
      ref={stageRef}
      id={asChapter ? "raven-tower" : undefined}
      data-chapter={asChapter ? "raven-tower" : undefined}
      data-visible="true"
      aria-labelledby="contact-title"
      className={`contact-page${asChapter ? " contact-page-chapter" : ""}`}
    >
      <div className="contact-stage">
        <div className="contact-scene-shade" aria-hidden="true" />
        <div className="contact-moon-haze" aria-hidden="true" />
        <div className="contact-fog contact-fog-back" aria-hidden="true" />
        <div className="contact-fog contact-fog-low" aria-hidden="true" />
        <div className="contact-ash" aria-hidden="true">
          {Array.from({ length: 14 }, (_, index) => <i key={index} />)}
        </div>
        <svg className="contact-raven contact-raven-one" viewBox="0 0 52 24" aria-hidden="true">
          <path d="M2 17c8-8 13-8 24 0 11-8 16-8 24 0-8-3-15-2-24 3C17 15 10 14 2 17Z" />
          <path d="M24 16c-3-4-6-7-10-9m14 9c3-4 6-7 10-9" />
        </svg>
        <svg className="contact-raven contact-raven-two" viewBox="0 0 52 24" aria-hidden="true">
          <path d="M2 17c8-8 13-8 24 0 11-8 16-8 24 0-8-3-15-2-24 3C17 15 10 14 2 17Z" />
          <path d="M24 16c-3-4-6-7-10-9m14 9c3-4 6-7 10-9" />
        </svg>

        <header className="contact-title-wrap">
          <h1 className="contact-title" id="contact-title">CONTACT</h1>
        </header>

        <div className="contact-desktop-rosters">
          <CoordinatorGroup title="Student Coordinators" people={STUDENT_COORDINATORS} />
          <CoordinatorGroup title="Faculty Coordinators" people={FACULTY_COORDINATORS} />
        </div>
      </div>

      <div className="contact-mobile-rosters">
        <CoordinatorGroup title="Student Coordinators" people={STUDENT_COORDINATORS} />
        <CoordinatorGroup title="Faculty Coordinators" people={FACULTY_COORDINATORS} />
      </div>
    </section>
  );
}
