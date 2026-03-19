"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function CollegesCta() {
  return (
    <section className="py-24 px-4 bg-primary relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-black/10 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/3" />

      <div className="container mx-auto max-w-3xl text-center relative z-10">
        <h2 className="text-3xl md:text-4xl font-black text-white mb-6 leading-tight">
          Ready to plan your degree path?
        </h2>
        <p className="text-lg text-white/80 font-bold mb-10 max-w-xl mx-auto">
          Know what counts before you enroll.
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link
            href={`${process.env.NEXT_PUBLIC_APP_URL}/register`}
            className="inline-flex justify-center items-center gap-3 h-14 px-8 bg-white text-primary text-base rounded-2xl font-black uppercase tracking-wider transition-all shadow-xl hover:-translate-y-1 active:scale-95 group"
          >
            Create Account
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" strokeWidth={3} />
          </Link>
          <a
            href="#browse"
            className="inline-flex justify-center items-center gap-3 h-14 px-8 bg-white/10 border-4 border-white/20 hover:bg-white/20 text-white text-base rounded-2xl font-black uppercase tracking-wider transition-all shadow-xl hover:-translate-y-1 active:scale-95"
          >
            Browse Colleges
          </a>
        </div>
      </div>
    </section>
  );
}
