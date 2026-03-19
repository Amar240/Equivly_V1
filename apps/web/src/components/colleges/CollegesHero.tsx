"use client";

import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";

export default function CollegesHero() {
  return (
    <section className="relative py-28 px-4 overflow-hidden bg-slate-50 border-b border-slate-200">
      {/* Decorative blobs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] -z-10" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-50 rounded-full blur-[80px] -z-10" />

      <div className="container mx-auto max-w-4xl text-center relative z-10">
        {/* Pill */}
        <div className="inline-flex items-center gap-2 bg-white border-2 border-slate-200/60 rounded-full px-4 py-1.5 mb-8 shadow-sm backdrop-blur-sm animate-fade-in-up">
          <div className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
          </div>
          <span className="text-sm font-extrabold text-slate-600 tracking-wide uppercase">Growing College by College</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-black text-slate-800 mb-6 tracking-tight leading-tight">
          Colleges on <span className="text-primary">Equivly</span>
        </h1>

        <p className="text-xl md:text-2xl text-slate-500 font-bold max-w-2xl mx-auto leading-relaxed mb-12">
          Browse available colleges or request yours to start planning your degree path
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <a
            href="#browse"
            className="inline-flex justify-center items-center gap-3 h-14 px-8 bg-primary text-white text-base rounded-2xl font-black uppercase tracking-wider transition-all shadow-xl shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-1 active:scale-95"
          >
            Browse Colleges
            <ArrowRight className="w-5 h-5" strokeWidth={3} />
          </a>

          <a
            href="#request"
            className="inline-flex justify-center items-center gap-3 h-14 px-8 bg-white border-4 border-slate-100 hover:border-slate-200 text-slate-600 hover:text-slate-800 text-base rounded-2xl font-black uppercase tracking-wider transition-all shadow-xl shadow-slate-200/30 hover:-translate-y-1 active:scale-95"
          >
            <Mail className="w-5 h-5" strokeWidth={3} />
            Request a College
          </a>
        </div>
      </div>
    </section>
  );
}
