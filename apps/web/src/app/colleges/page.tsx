import PageLayout from "@/components/layout/PageLayout";
import CollegesHero from "@/components/colleges/CollegesHero";
import AvailableColleges from "@/components/colleges/AvailableColleges";
import CollegeMap from "@/components/colleges/CollegeMap";
import RequestCollegeForm from "@/components/colleges/RequestCollegeForm";
import WhyItMatters from "@/components/colleges/WhyItMatters";
import CollegesCta from "@/components/colleges/CollegesCta";

export default function CollegesPage() {
  return (
    <PageLayout>
      <CollegesHero />
      <AvailableColleges />
      <CollegeMap />
      <RequestCollegeForm />
      <WhyItMatters />
      <CollegesCta />
    </PageLayout>
  );
}
