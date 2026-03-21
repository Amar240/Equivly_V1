"use client";

import Link from "next/link";
import { Button } from "@repo/ui";

export default function PricingHero() {

  return (
    <section className="pt-24 pb-20 px-4 bg-slate-50 border-b border-slate-200">
      <div className="container mx-auto max-w-4xl text-center">
        <div className="inline-block bg-white border border-slate-200 shadow-sm rounded-full px-4 py-1.5 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-slate-600 uppercase tracking-wider">Simple Pricing</span>
          </div>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-slate-800 mb-6 tracking-tight">
          Start Free. <span className="text-primary block md:inline">Unlock Everything.</span>
        </h1>

        <p className="text-lg sm:text-xl text-slate-500 max-w-2xl mx-auto font-bold mb-10 leading-relaxed">
          Explore course equivalencies for free. Upgrade to Pro for complete savings tracking, AI academic advisor, and comprehensive degree planning tools.
        </p>

        <Link
          href={`${process.env.NEXT_PUBLIC_APP_URL}/register`}
          className="inline-flex items-center justify-center h-12 sm:h-14 px-6 sm:px-8 text-base sm:text-lg rounded-xl sm:rounded-2xl font-extrabold uppercase shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-1 transition-all bg-primary text-primary-foreground hover:bg-primary/90"
        >
          Start Free
        </Link>
      </div>
    </section>
  );
}
