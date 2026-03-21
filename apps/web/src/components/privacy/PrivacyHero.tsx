"use client";

import { ShieldCheck } from "lucide-react";

export default function PrivacyHero() {
  return (
    <section className="relative py-28 px-4 bg-white border-b border-slate-100 overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-purple-50/50 rounded-full blur-[100px] -z-10 -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute top-1/2 right-0 w-[500px] h-[500px] bg-blue-50/40 rounded-full blur-[100px] -z-10 translate-x-1/3 -translate-y-1/2" />

      <div className="container mx-auto max-w-4xl text-center relative z-10">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-white border-2 border-slate-200/60 rounded-full px-4 py-1.5 mb-8 shadow-sm backdrop-blur-sm">
          <ShieldCheck className="w-4 h-4 text-primary" strokeWidth={3} />
          <span className="text-sm font-extrabold text-slate-600 tracking-wide uppercase">
            Your Privacy Matters
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-slate-800 mb-6 tracking-tight leading-[1.1]">
          Privacy{" "}
          <span className="text-primary relative inline-block">
            Policy
            <span className="absolute -bottom-2 lg:-bottom-3 left-0 w-full h-3 lg:h-5 bg-yellow-300/40 -z-10 rounded-full transform -rotate-1" />
          </span>
        </h1>

        <p className="text-lg md:text-xl text-slate-500 font-bold max-w-3xl mx-auto leading-relaxed">
          We built Equivly to help students succeed — not to profit from your
          data. Here is exactly what we collect, why we collect it, and how we
          protect it.
        </p>

        <p className="mt-6 text-sm font-bold text-slate-400 uppercase tracking-widest">
          Last updated: March 19, 2026
        </p>
      </div>
    </section>
  );
}
