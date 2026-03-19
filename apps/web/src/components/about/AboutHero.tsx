"use client";

import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";

export default function AboutHero() {
  return (
    <section className="relative py-28 px-4 bg-white border-b border-slate-100 overflow-hidden">
      <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-purple-50/50 rounded-full blur-[100px] -z-10 -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute top-1/2 right-0 w-[500px] h-[500px] bg-orange-50/40 rounded-full blur-[100px] -z-10 translate-x-1/3 -translate-y-1/2" />

      <div className="container mx-auto max-w-4xl text-center relative z-10">
        <div className="inline-flex items-center gap-2 bg-white border-2 border-slate-200/60 rounded-full px-4 py-1.5 mb-8 shadow-sm backdrop-blur-sm animate-fade-in-up">
          <div className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
          </div>
          <span className="text-sm font-extrabold text-slate-600 tracking-wide uppercase">Built for College Students</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-black text-slate-800 mb-6 tracking-tight leading-[1.1]">
          Why <span className="text-primary relative inline-block">Equivly<span className="absolute -bottom-2 lg:-bottom-3 left-0 w-full h-3 lg:h-5 bg-yellow-300/40 -z-10 rounded-full transform -rotate-1"></span></span> Exists
        </h1>

        <p className="text-xl md:text-2xl text-slate-500 font-bold max-w-3xl mx-auto leading-relaxed mb-12">
          Equivly exists to help college students understand which courses count, find approved course equivalents, and make smarter decisions so they can save money and stay on track to graduate.
        </p>

        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
          <Link
            href={`${process.env.NEXT_PUBLIC_APP_URL}/register`}
            className="inline-flex justify-center items-center gap-3 h-14 px-8 w-full sm:w-auto bg-primary text-white text-base rounded-2xl font-black uppercase tracking-wider transition-all shadow-xl shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-1 active:scale-95 group"
          >
            Sign Up
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" strokeWidth={3} />
          </Link>

          <Link
            href="/colleges"
            className="inline-flex justify-center items-center gap-3 h-14 px-8 w-full sm:w-auto bg-white border-4 border-slate-100 hover:border-slate-200 text-slate-600 hover:text-slate-800 text-base rounded-2xl font-black uppercase tracking-wider transition-all shadow-lg hover:-translate-y-1 active:scale-95 group"
          >
            <Search className="w-5 h-5 text-slate-400 group-hover:-rotate-12 transition-transform" strokeWidth={3} />
            Browse Colleges
          </Link>
        </div>
      </div>
    </section>
  );
}
