"use client";

import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";

export default function PageLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen pt-20">
      <Navbar />
      {children}
      <Footer />
    </main>
  );
}
