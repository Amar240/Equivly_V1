"use client";

import { Info, AlertTriangle, CheckCircle } from "lucide-react";

export default function RealityProblemSolution() {
  return (
    <section className="py-24 px-4 bg-slate-50 border-y border-slate-100">
      <div className="container mx-auto max-w-6xl">
        <div className="grid lg:grid-cols-3 gap-8 relative">
          
          {/* Connecting Line (Desktop) */}
          <div className="hidden lg:block absolute top-[4.5rem] left-[15%] right-[15%] h-1 bg-gradient-to-r from-blue-200 via-orange-200 to-green-200 rounded-full" />

          {/* Reality */}
          <div className="relative bg-white rounded-[2rem] p-8 border-4 border-slate-100 shadow-sm hover:-translate-y-1 transition-transform z-10 flex flex-col h-full">
            <div className="w-16 h-16 rounded-2xl bg-blue-100 flex items-center justify-center mb-6 shadow-sm border-4 border-white">
              <Info className="w-8 h-8 text-blue-600" strokeWidth={3} />
            </div>
            <div className="inline-block bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest mb-4 self-start">The Reality</div>
            <h3 className="text-xl font-black text-slate-800 mb-3">Most college students do not realize this</h3>
            <p className="text-slate-500 font-bold leading-relaxed">
              You can stay fully enrolled at your college and still take certain required courses at community colleges or other colleges, often online and self paced, as long as they are approved equivalents.
            </p>
          </div>

          {/* Problem */}
          <div className="relative bg-white rounded-[2rem] p-8 border-4 border-slate-100 shadow-sm hover:-translate-y-1 transition-transform z-10 flex flex-col h-full mt-4 lg:mt-0">
            <div className="w-16 h-16 rounded-2xl bg-orange-100 flex items-center justify-center mb-6 shadow-sm border-4 border-white">
              <AlertTriangle className="w-8 h-8 text-orange-600" strokeWidth={3} />
            </div>
            <div className="inline-block bg-orange-50 text-orange-600 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest mb-4 self-start">The Problem</div>
            <p className="text-slate-500 font-bold leading-relaxed mb-4">
              Finding those course equivalents and understanding how they apply to your degree path is confusing and time consuming. Students spend hours searching multiple college websites, reading outdated documents, and contacting advisors just to confirm one course.
            </p>
            <div className="mt-auto bg-red-50 rounded-xl p-4 border border-red-100">
              <p className="text-red-700 text-sm font-bold leading-tight">One wrong decision can cost thousands or delay graduation.</p>
            </div>
          </div>

          {/* Solution */}
          <div className="relative bg-white rounded-[2rem] p-8 border-4 border-slate-100 shadow-sm hover:-translate-y-1 transition-transform z-10 flex flex-col h-full mt-4 lg:mt-0 lg:-translate-y-4 shadow-primary/5">
            <div className="w-16 h-16 rounded-2xl bg-green-100 flex items-center justify-center mb-6 shadow-sm border-4 border-white">
              <CheckCircle className="w-8 h-8 text-green-600" strokeWidth={3} />
            </div>
            <div className="inline-block bg-green-50 text-green-600 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest mb-4 self-start">The Solution</div>
            <p className="text-slate-500 font-bold leading-relaxed">
              Equivly shows you which courses are approved equivalents and exactly how they apply to your degree path before you enroll.
            </p>
          </div>

        </div>
      </div>
    </section>
  );
}
