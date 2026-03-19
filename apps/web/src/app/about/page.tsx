import PageLayout from "@/components/layout/PageLayout";
import AboutHero from "@/components/about/AboutHero";
import AboutWhyExists from "@/components/about/AboutWhyExists";
import AboutImportance from "@/components/about/AboutImportance";
import AboutApproach from "@/components/about/AboutApproach";
import AboutMission from "@/components/about/AboutMission";
import AboutCta from "@/components/about/AboutCta";

export default function AboutPage() {
  return (
    <PageLayout>
      <AboutHero />
      <AboutWhyExists />
      <AboutImportance />
      <AboutApproach />
      <AboutMission />
      <AboutCta />
    </PageLayout>
  );
}
