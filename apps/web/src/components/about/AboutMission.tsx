"use client";

import { Building2, Compass } from "lucide-react";

export default function AboutMission() {
  return (
    <section className="py-24 md:py-32 px-4 bg-slate-900 relative overflow-hidden">
      {/* Pristine pure dark background, strictly controlled contrast so it doesn't clash */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-slate-800/50 rounded-full blur-[100px] pointer-events-none -translate-y-1/2 translate-x-1/3" />
      
      <div className="container mx-auto max-w-5xl relative z-10">
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center shadow-inner">
                <Building2 className="w-6 h-6 text-slate-300" strokeWidth={2.5} />
              </div>
              <h2 className="text-xl font-black text-slate-400 uppercase tracking-widest">
                What We Are Building
              </h2>
            </div>
            <p className="text-3xl md:text-5xl font-black text-white leading-tight mb-8">
              A system where college students can clearly understand:
            </p>
            <ul className="space-y-4 mb-8 pl-4 border-l-2 border-slate-700">
              {["What courses count", "Where they can take them", "How they fit into their degree path"].map((item, i) => (
                <li key={i} className="flex items-center gap-4 text-xl md:text-2xl font-bold text-slate-400">
                  <div className="w-2 h-2 rounded-full bg-slate-500" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="bg-slate-800/80 border border-slate-700/50 p-6 rounded-2xl">
              <p className="text-lg md:text-xl font-bold text-slate-300 leading-relaxed">
                As more colleges are added, more students gain access to clearer, more reliable information.
              </p>
            </div>
          </div>

          <div className="relative flex flex-col justify-center">
            <div className="absolute -left-12 -top-12 w-64 h-64 border-[40px] border-slate-800/30 rounded-full blur-xl pointer-events-none" />
            <div className="bg-slate-800 border-2 border-slate-700 p-10 md:p-12 rounded-[3rem] shadow-2xl relative z-10 transform hover:scale-[1.02] transition-transform duration-500">
              <div className="flex items-center gap-4 mb-8">
                <Compass className="w-8 h-8 text-white" strokeWidth={2.5} />
                <h2 className="text-2xl font-black text-white uppercase tracking-widest">
                  Our Mission
                </h2>
              </div>
              <p className="text-2xl md:text-3xl font-medium text-slate-300 leading-relaxed">
                Help college students <strong className="text-white font-black">save money</strong> on required courses, <strong className="text-white font-black">avoid wasted time</strong> and credits, and <strong className="text-white font-black">stay on track</strong> to graduate.
              </p>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
