import PageLayout from "@/components/layout/PageLayout";
import HowItWorksHero from "@/components/how-it-works/HowItWorksHero";
import HowItWorksSteps from "@/components/how-it-works/HowItWorksSteps";
import HowItWorksCta from "@/components/how-it-works/HowItWorksCta";

export default function HowItWorksPage() {
  return (
    <PageLayout>
      <HowItWorksHero />
      <HowItWorksSteps />
      <HowItWorksCta />
    </PageLayout>
  );
}
