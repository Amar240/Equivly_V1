"use client";

import PageLayout from "@/components/layout/PageLayout";
import PageHero from "@/components/layout/PageHero";
import EarningsPotential from "@/components/partners/EarningsPotential";
import WhyJoin from "@/components/partners/WhyJoin";
import { useWaitlist } from "@/context/WaitlistContext";

export default function PartnersPage() {
  const { openPartnerModal } = useWaitlist();

  return (
     <PageLayout>
      <PageHero 
        badge="Partner Program"
        badgeColor="primary"
        title={<>Help Students <span className="text-primary block md:inline">Succeed</span></>}
        description="Partner with Equivly to help students, parents, and advisors discover course equivalencies. Earn revenue while making a difference."
        actionLabel="Apply to Partner"
        onAction={openPartnerModal}
      />
      
      <EarningsPotential />
      <WhyJoin />
    </PageLayout>
  );
}
