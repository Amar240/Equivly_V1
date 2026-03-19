"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function StudentPathsCta() {
  return (
    <section className="py-24 px-4 bg-primary relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-black/10 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/3" />

      <div className="container mx-auto max-w-4xl text-center relative z-10">
        <h2 className="text-3xl md:text-5xl font-black text-white mb-8 leading-tight">
          Ready to put your plan in motion?
        </h2>
        
        <p className="text-lg md:text-xl text-primary-foreground/90 font-medium leading-relaxed max-w-2xl mx-auto mb-12">
          Make decisions with confidence and know exactly what counts before you enroll.
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link
            href={`${process.env.NEXT_PUBLIC_APP_URL}/register`}
            className="inline-flex justify-center items-center gap-3 h-16 px-10 bg-white text-primary text-xl rounded-2xl font-black uppercase tracking-wider transition-all shadow-xl hover:-translate-y-1 active:scale-95 group"
          >
            Create Account
            <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" strokeWidth={3} />
          </Link>
          <Link
            href="/colleges"
            className="inline-flex justify-center items-center gap-3 h-16 px-10 bg-primary-foreground/10 border-4 border-primary-foreground/20 hover:bg-primary-foreground/20 text-white text-xl rounded-2xl font-black uppercase tracking-wider transition-all shadow-xl hover:-translate-y-1 active:scale-95 group"
          >
            Browse Colleges
          </Link>
        </div>
      </div>
    </section>
  );
}
