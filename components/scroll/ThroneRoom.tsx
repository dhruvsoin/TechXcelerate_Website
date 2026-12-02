import Link from "next/link";
import ChapterSlot from "@/components/scroll/ChapterSlot";
import { site } from "@/content/site";

/** Chapter VII: the way in to the registration, accommodation and query forms. */
export default function ThroneRoom() {
  return (
    <ChapterSlot id="throne-room">
      <div className="text-center">
        <p className="label text-xs opacity-60">Chapter VII</p>
        <h2 id="throne-room-title" className="mt-3 font-display text-4xl sm:text-5xl">
          The Throne Room
        </h2>
        <p className="mt-3 font-serif text-lg italic opacity-60">Register, ask for a stay, or send us a question.</p>
        <div className="realm-card-actions justify-center">
          <Link href={site.hero.register.href} className="realm-btn-gold">
            Register for an event
          </Link>
          <Link href="/accommodation" className="realm-btn-line">
            Request accommodation
          </Link>
          <Link href="/query" className="realm-btn-line">
            Ask a question
          </Link>
        </div>
      </div>
    </ChapterSlot>
  );
}
