"use client";

import PageLayout from "@/components/layout/PageLayout";
import PageHero from "@/components/layout/PageHero";
import HowItWorksContent from "@/components/how-it-works/HowItWorksContent";

export default function HowItWorksPage() {
  return (
    <PageLayout>
      <PageHero 
        badge="Simple Process"
        badgeColor="blue"
        title={<>How <span className="text-primary block md:inline">Equivly</span> Works</>}
        description="We've simplified the complex transfer process into three easy steps. No more guessing games."
        actionLabel="Start Your Journey"
      />
      <HowItWorksContent />
    </PageLayout>
  );
}
