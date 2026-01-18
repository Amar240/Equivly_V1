"use client";

import PageLayout from "@/components/layout/PageLayout";
import PageHero from "@/components/layout/PageHero";
import UseCasesContent from "@/components/use-cases/UseCasesContent";

export default function UseCasesPage() {
  return (
    <PageLayout>
      <PageHero 
        badge="For Everyone"
        badgeColor="blue"
        title={<>Your Path, <span className="text-primary block md:inline">Your Way</span></>}
        description="Whether you're transferring from community college, optimizing your degree, or planning ahead with AP credits, Equivly has you covered."
        actionLabel="Find Your Scenario"
      />
      <div className="pt-20">
        <UseCasesContent />
      </div>
    </PageLayout>
  );
}
