import RealityProblemSolution from "@/components/landing/RealityProblemSolution";
import PlatformCapabilities from "@/components/landing/PlatformCapabilities";
import StudentPathsSection from "@/components/landing/StudentPathsSection";
import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import WhyEquivalencyMatters from "@/components/landing/WhyEquivalencyMatters";
import Benefits from "@/components/landing/Benefits";
import WhyStudentsUseEquivly from "@/components/landing/WhyStudentsUseEquivly";
import CtaSection from "@/components/landing/CtaSection";
import Footer from "@/components/landing/Footer";

export default function Home() {
  return (
    <main className="min-h-screen">
      <Navbar />
      <Hero />
      <RealityProblemSolution />
      <PlatformCapabilities />
      <WhyEquivalencyMatters />
      <Benefits />
      <WhyStudentsUseEquivly />
      <StudentPathsSection />
      <CtaSection />
      <Footer />
    </main>
  );
}
