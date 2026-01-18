import AppShowcase from "@/components/landing/AppShowcase";
import PlatformCapabilities from "@/components/landing/PlatformCapabilities";
import UseCasesSection from "@/components/landing/UseCasesSection";
import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import WhyEquivly from "@/components/landing/WhyEquivly";
import Benefits from "@/components/landing/Benefits";
import Footer from "@/components/landing/Footer";

export default function Home() {
  return (
    <main className="min-h-screen pt-20">
      <Navbar />
      <Hero />
      <PlatformCapabilities />
      <AppShowcase />
      <UseCasesSection />
      <Benefits />
      <WhyEquivly />
      <Footer />
    </main>
  );
}
