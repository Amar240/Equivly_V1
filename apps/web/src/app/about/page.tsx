"use client";

import PageLayout from "@/components/layout/PageLayout";
import PageHero from "@/components/layout/PageHero";
import AboutContent from "@/components/about/AboutContent";

export default function AboutPage() {
  return (
    <PageLayout>
      <PageHero 
        badge="Our Mission"
        badgeColor="purple"
        title={<>Empowering <span className="text-primary block md:inline">Student Success</span></>}
        description="We believe higher education should be transparent, accessible, and affordable for everyone."
        actionLabel="Join the Movement"
      />
      <AboutContent />
    </PageLayout>
  );
}
