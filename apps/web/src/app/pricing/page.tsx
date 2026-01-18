"use client";

import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import PricingHero from "@/components/pricing/PricingHero";
import PricingPlans from "@/components/pricing/PricingPlans";
import ComparisonTable from "@/components/pricing/ComparisonTable";
import PageHero from "@/components/layout/PageHero";
import PricingFAQ from "@/components/pricing/PricingFAQ";
import PricingROI from "@/components/pricing/PricingROI";

export default function PricingPage() {
  return (
    <main className="min-h-screen pt-20">
      <Navbar />
            <PageHero 
              badge="Simple Pricing"
              badgeColor="green"
              title={<>Start Free. <span className="text-primary block md:inline">Unlock Everything With Pro.</span></>}
              description="Explore course equivalencies for free. Upgrade to Pro for complete savings tracking, comprehensive degree planning tools, and more!"
              actionLabel="Start Free"
            />
      <PricingPlans />
      <ComparisonTable />
      <PricingROI />
      <PricingFAQ />
      <Footer />
    </main>
  );
}
