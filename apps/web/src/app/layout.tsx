import "@/app/globals.css";
import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import Navbar from "@/components/landing/Navbar";
import { WaitlistProvider } from "@/context/WaitlistContext";
import WaitlistModal from "@/components/layout/WaitlistModal";
import PartnerModal from "@/components/layout/PartnerModal";
import { Toaster } from "sonner";

const nunito = Nunito({ 
  subsets: ["latin"],
  variable: "--font-nunito",
  display: 'swap',
});

export const metadata: Metadata = {
  title: "Equivly | Transfer Credits & Save Thousands",
  description: "Stop wasting time and money. Find community college courses that transfer to your university. Plan your semester, save thousands, and graduate faster.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${nunito.variable}`}>
      <body className={nunito.className}>
        <WaitlistProvider>
          <Navbar />
          <main className="min-h-screen pt-20">
            {children}
          </main>
          <WaitlistModal />
          <PartnerModal />
          <Toaster position="bottom-center" toastOptions={{
             className: "rounded-2xl border-2 border-slate-100 shadow-xl font-bold text-slate-700",
          }} />
        </WaitlistProvider>
      </body>
    </html>
  );
}
