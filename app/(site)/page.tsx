import CinematicRealmExperience from "@/components/realm/CinematicRealmExperience";
import AboutScene from "@/components/about/AboutScene";
import SevenBannersSection from "@/components/banners/SevenBannersSection";
import ChapterSlot from "@/components/scroll/ChapterSlot";
import CollegeSection from "@/components/college/CollegeSection";
import ScheduleView from "@/components/schedule/ScheduleView";
import ContactView from "@/components/contact/ContactView";
import { ALL_EVENTS } from "@/content/events";

export default function Home() {
  return (
    <main>
      <CinematicRealmExperience />
      <AboutScene asChapter />
      <SevenBannersSection />
      <CollegeSection />
      <ScheduleView events={ALL_EVENTS} asChapter />
      <ChapterSlot id="throne-room" />
      <ContactView events={ALL_EVENTS} asChapter />
    </main>
  );
}
