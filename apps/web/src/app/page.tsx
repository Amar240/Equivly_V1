import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import WhyEquivly from "@/components/landing/WhyEquivly";
import Benefits from "@/components/landing/Benefits";
import CredibilityMetrics from "@/components/landing/Metrics";
import Footer from "@/components/landing/Footer";

export default function Home() {
  return (
    <main className="min-h-screen pt-20">
      <Navbar />
      <Hero />
      <CredibilityMetrics />
      <Benefits />
      <WhyEquivly />
      <Footer />
    </main>
  );
}
