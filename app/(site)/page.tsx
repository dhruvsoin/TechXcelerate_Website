import CinematicRealmExperience from "@/components/realm/CinematicRealmExperience";
import AboutScene from "@/components/about/AboutScene";
import SevenBannersSection from "@/components/banners/SevenBannersSection";
import PauseOffscreen from "@/components/scroll/PauseOffscreen";
import StackedChapters from "@/components/scroll/StackedChapters";
import CollegeSection from "@/components/college/CollegeSection";
import ScheduleView from "@/components/schedule/ScheduleView";
import ContactView from "@/components/contact/ContactView";
import { ALL_EVENTS } from "@/content/events";

export default function Home() {
  return (
    <main id="main-content" tabIndex={-1} className="home-flow">
      <CinematicRealmExperience />
      <AboutScene asChapter />
      <SevenBannersSection />
      <CollegeSection />
      <ScheduleView events={ALL_EVENTS} asChapter />
      <ContactView asChapter />
      <PauseOffscreen />
      <StackedChapters />
    </main>
  );
}
