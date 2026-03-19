"use client";

import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";

export default function AboutCta() {
  return (
    <section className="py-24 px-4 bg-white relative overflow-hidden text-center border-t border-slate-100">
      <div className="container mx-auto max-w-4xl relative z-10">
        <h2 className="text-4xl md:text-5xl font-black text-slate-800 mb-12 leading-tight">
          Start making smarter decisions about your courses.
        </h2>

        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link
            href={`${process.env.NEXT_PUBLIC_APP_URL}/register`}
            className="inline-flex justify-center items-center gap-3 h-16 px-10 bg-primary hover:bg-primary/90 text-white text-xl rounded-2xl font-black uppercase tracking-wider transition-all shadow-xl shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-1 active:scale-95 group"
          >
            Sign Up
            <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" strokeWidth={3} />
          </Link>
          <Link
            href="/colleges"
            className="inline-flex justify-center items-center gap-3 h-16 px-10 bg-white border-4 border-slate-100 hover:border-slate-200 text-slate-600 hover:text-slate-800 text-xl rounded-2xl font-black uppercase tracking-wider transition-all shadow-xl shadow-slate-200/30 hover:-translate-y-1 active:scale-95 group"
          >
            <Search className="w-5 h-5 text-slate-400 group-hover:-rotate-12 transition-transform" strokeWidth={3} />
            Browse Colleges
          </Link>
        </div>
      </div>
    </section>
  );
}
