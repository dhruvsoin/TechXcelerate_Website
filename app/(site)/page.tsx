import CinematicRealmExperience from "@/components/realm/CinematicRealmExperience";
import AscentSection from "@/components/scroll/AscentSection";
import ChapterSlot from "@/components/scroll/ChapterSlot";

export default function Home() {
  return (
    <main>
      <CinematicRealmExperience />
      <AscentSection />
      <ChapterSlot id="banners" />
      <ChapterSlot id="great-hall" />
      <ChapterSlot id="courtyard" />
      <ChapterSlot id="schedule" />
      <ChapterSlot id="throne-room" />
      <ChapterSlot id="raven-tower" />
    </main>
  );
}
