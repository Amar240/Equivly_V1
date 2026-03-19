"use client";

import { Info, GraduationCap } from "lucide-react";

export default function WhyItMatters() {
  return (
    <section className="py-24 px-4 bg-slate-50 border-y border-slate-100">
      <div className="container mx-auto max-w-4xl text-center">
        <div className="inline-flex items-center justify-center p-3 bg-blue-100 rounded-2xl mb-8">
          <Info className="w-8 h-8 text-blue-600" strokeWidth={3} />
        </div>
        <h2 className="text-3xl md:text-4xl font-black text-slate-800 mb-6 leading-tight">
          Why This Matters
        </h2>
        <div className="text-xl text-slate-600 font-bold leading-relaxed max-w-3xl mx-auto space-y-6">
          <p>
            Course equivalents and requirements vary by college.
          </p>
          <p className="bg-white p-8 rounded-2xl border-2 border-slate-100 text-slate-700 font-bold italic">
            Equivly builds each college individually so you can clearly see what counts toward your degree path.
          </p>
        </div>
      </div>
    </section>
  );
}
