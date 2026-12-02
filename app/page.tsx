import CinematicRealmExperience from "@/components/realm/CinematicRealmExperience";
import AscentSection from "@/components/scroll/AscentSection";
import SevenBannersSection from "@/components/banners/SevenBannersSection";
import ChapterSlot from "@/components/scroll/ChapterSlot";
import CollegeSection from "@/components/college/CollegeSection";
import ContactView from "@/components/contact/ContactView";
import { ALL_EVENTS } from "@/content/events";

export default function Home() {
  return (
    <main>
      <CinematicRealmExperience />
      <AscentSection />
      <SevenBannersSection />
      <ChapterSlot id="great-hall" />
      <CollegeSection />
      <ChapterSlot id="schedule" />
      <ChapterSlot id="throne-room" />
      <ContactView events={ALL_EVENTS} asChapter />
    </main>
  );
}
