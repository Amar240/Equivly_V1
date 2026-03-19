"use client";

import { Info } from "lucide-react";

export default function WhyEquivalencyMatters() {
  return (
    <section className="py-24 px-4 bg-white">
      <div className="container mx-auto max-w-4xl text-center">
        <div className="inline-flex items-center justify-center p-3 bg-blue-100 rounded-2xl mb-8">
            <Info className="w-8 h-8 text-blue-600" strokeWidth={3} />
        </div>
        <h2 className="text-3xl md:text-5xl font-black text-slate-800 mb-8 leading-tight">
          You do not have to take every required course at your college
        </h2>
        <div className="text-xl md:text-2xl text-slate-600 font-medium leading-relaxed max-w-3xl mx-auto space-y-6">
            <p>
                Many required courses can be taken at community colleges or other colleges and still count toward your degree path if they are approved equivalents.
            </p>
            <p className="font-bold text-slate-800 bg-slate-50 p-6 rounded-2xl border-2 border-slate-100 italic">
                That means you can complete the same requirement in a way that is more flexible and lower cost.
            </p>
        </div>
      </div>
    </section>
  );
}
