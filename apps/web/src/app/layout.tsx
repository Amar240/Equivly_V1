import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import { WaitlistProvider } from "@/context/WaitlistContext";
import WaitlistModal from "@/components/layout/WaitlistModal";

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Equivly",
  description: "Transfer community college credits to your university.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" style={{scrollBehavior: 'smooth'}}>
      <body
        className={`${nunito.variable} antialiased`}
      >
        <WaitlistProvider>
          {children}
          <WaitlistModal />
          <Toaster position="bottom-center" richColors />
        </WaitlistProvider>
      </body>
    </html>
  );
}
