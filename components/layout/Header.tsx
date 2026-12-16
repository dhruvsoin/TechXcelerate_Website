"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { chapters, navLinks, site } from "@/content/site";
import { useScroll } from "@/components/scroll/SmoothScroll";
import "./header-phone.css";

/** Which chapter a standalone page belongs to. */
function routeChapter(pathname: string): string {
  if (pathname === "/about") return "ascent";
  if (pathname === "/schedule") return "schedule";
  if (pathname === "/contact") return "raven-tower";
  if (pathname === "/college") return "courtyard";
  if (pathname.startsWith("/events")) return "realm-map";
  if (pathname.startsWith("/register")) return "register";
  return "";
}

/** The chapter of the home page that is on screen right now: the nearest one above the middle line. */
function chapterInView(): string {
  const middle = window.innerHeight * 0.5;
  if (window.scrollY < middle) return "valley";
  // the hero and the map share one long pinned scene, so past the first screen the map is the default
  let current = "realm-map";
  let nearest = -Infinity;
  for (const { id } of chapters) {
    if (id === "valley") continue;
    const box = document.getElementById(id)?.getBoundingClientRect();
    if (box && box.top <= middle && box.bottom > middle && box.top >= nearest) {
      current = id;
      nearest = box.top;
    }
  }
  return current;
}

/** FR-01 — minimal transparent navigation that sits inside the landscape. */
export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { scrollTo, hold } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const dismiss = useCallback(() => {
    setOpen(false);
    btnRef.current?.focus({ preventScroll: true });
  }, []);

  // Phone menu: hold the page, move focus in and keep it in, close on Escape or when the screen widens.
  useEffect(() => {
    if (!open) return;
    hold(true);
    document.documentElement.dataset.menu = "open";
    const panel = panelRef.current;
    const focusFirst = requestAnimationFrame(() => panel?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true }));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
      if (e.key !== "Tab" || !panel) return;
      const stops = [btnRef.current!, ...panel.querySelectorAll<HTMLElement>("a")];
      const i = stops.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? i - 1 : i + 1;
      e.preventDefault();
      stops[(next + stops.length) % stops.length].focus();
    };
    const wide = window.matchMedia("(min-width: 1024px)");
    const onWide = () => wide.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      cancelAnimationFrame(focusFirst);
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
      hold(false);
      delete document.documentElement.dataset.menu;
    };
  }, [open, hold, dismiss]);

  const toggle = () => {
    if (!open) setActive(pathname === "/" ? chapterInView() : routeChapter(pathname));
    setOpen(!open);
  };

  const go = (targetId: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (open) {
      setOpen(false);
      hold(false); // release before travelling, or the smooth scroll is ignored
    }
    if (pathname === "/") {
      scrollTo(`#${targetId}`);
    } else if (targetId === "valley") {
      router.push("/");
    } else if (targetId === "ascent") {
      router.push("/about");
    } else if (targetId === "schedule") {
      router.push("/schedule");
    } else if (targetId === "raven-tower") {
      router.push("/contact");
    } else {
      router.push(`/#${targetId}`);
    }
  };

  return (
    <header className={`site-nav ${scrolled ? "site-nav-scrolled" : ""}${open ? " site-nav-open" : ""}`}>
      <div className="site-nav-bar flex h-20 items-center justify-between px-6 sm:px-10 lg:px-[5.5vw]">
        <Link href="/" onClick={go("valley")} aria-label={site.name} className="site-nav-home flex items-center">
          <Logo />
          {/* Reuse the hero artwork so the header and hero share the same image request. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/hero/wordmark.webp" alt="" className="nav-wordmark" width={2320} height={542} draggable={false} />
        </Link>

        <nav aria-label="Main" className="max-lg:hidden">
          <ul className="flex items-center gap-[clamp(1.5rem,2.6vw,3rem)]">
            {navLinks.map((c) => (
              <li key={c.id}>
                <a href={`#${c.id}`} onClick={go(c.id)} className="nav-link">
                  {c.menu}
                </a>
              </li>
            ))}
            <li>
              <a href={site.hero.register.href} className="nav-link nav-link-gold">
                {site.hero.register.label}
              </a>
            </li>
          </ul>
        </nav>

        <button
          ref={btnRef}
          type="button"
          className="nav-shield lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={toggle}
        >
          <svg viewBox="0 0 44 50" aria-hidden="true">
            <path className="nav-shield-plate" d="M2 2h40v33L22 48 2 35Z" />
            <path className="nav-shield-inner" d="M5.5 5.5h33v27.6L22 44 5.5 33.1Z" />
            <g className="nav-shield-bars">
              <path d="M12.5 15h19" />
              <path d="M12.5 22h19" />
              <path d="M12.5 29h19" />
            </g>
          </svg>
        </button>
      </div>

      {/* tapping the dark around the board closes the menu */}
      <div
        ref={panelRef}
        id="mobile-menu"
        className={`nav-menu lg:hidden${open ? " is-open" : ""}`}
        inert={!open}
        data-lenis-prevent
        onClick={(e) => e.target === e.currentTarget && dismiss()}
      >
        <nav className="nav-board" aria-label="Menu">
          <ul>
            {navLinks.map((c) => (
              <li key={c.id}>
                <a href={`#${c.id}`} onClick={go(c.id)} aria-current={active === c.id ? "location" : undefined}>
                  <span className="nav-board-num" aria-hidden="true">{c.numeral}</span>
                  {c.menu}
                </a>
              </li>
            ))}
            <li>
              <a href={site.hero.register.href} onClick={() => setOpen(false)} aria-current={active === "register" ? "page" : undefined} className="is-register">
                <span className="nav-board-num" aria-hidden="true">✦</span>
                {site.hero.register.label}
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

/** Placeholder monogram until the vector logo arrives (PRD §10). */
function Logo() {
  return (
    <svg viewBox="0 0 40 40" className="size-10" aria-hidden="true">
      <defs>
        <linearGradient id="nav-logo-copper" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#e2b383" />
          <stop offset="0.48" stopColor="#bc824d" />
          <stop offset="1" stopColor="#9a6039" />
        </linearGradient>
      </defs>
      <rect x="7" y="7" width="26" height="26" transform="rotate(45 20 20)" fill="none" stroke="url(#nav-logo-copper)" strokeWidth="1.1" />
      <rect x="10.5" y="10.5" width="19" height="19" transform="rotate(45 20 20)" fill="none" stroke="url(#nav-logo-copper)" strokeOpacity="0.55" strokeWidth="0.8" />
      <text x="20" y="24.4" textAnchor="middle" fontSize="11" fill="url(#nav-logo-copper)" style={{ fontFamily: "var(--font-cinzel)", fontWeight: 600, letterSpacing: "0.04em" }}>
        TX
      </text>
    </svg>
  );
}
