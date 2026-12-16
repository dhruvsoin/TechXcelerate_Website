import { publicMetadata } from "@/content/metadata";
import CollegeSection from "@/components/college/CollegeSection";
import { site } from "@/content/site";

export const metadata = publicMetadata("/college", {
  title: `${site.organiser.university} | TechXcelerate 2027`,
  description: `Discover ${site.organiser.university}, host institution of ${site.name} 2027 (${site.dates}) organized by the ${site.organiser.department}, ${site.organiser.school}.`,
  socialDescription: `${site.organiser.school} & ${site.organiser.department} — Host Academy of TechXcelerate 2027.`,
});

export default function CollegePage() {
  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-[#0b0f17] text-ivory">
      <CollegeSection standalone />
    </main>
  );
}
