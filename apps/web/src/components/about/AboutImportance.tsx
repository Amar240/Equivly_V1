"use client";

import { Wallet, Clock, TrendingUp } from "lucide-react";

const OPPORTUNITIES = [
  {
    title: "Reduce the cost of required courses",
    icon: Wallet,
    color: "green",
    bg: "bg-green-100",
    text: "text-green-600",
  },
  {
    title: "Take courses in more flexible formats",
    icon: Clock,
    color: "purple",
    bg: "bg-purple-100",
    text: "text-purple-600",
  },
  {
    title: "Stay on track or get ahead",
    icon: TrendingUp,
    color: "orange",
    bg: "bg-orange-100",
    text: "text-orange-600",
  }
];

export default function AboutImportance() {
  return (
    <section className="py-24 md:py-32 px-4 bg-white relative overflow-hidden">
      <div className="container mx-auto max-w-5xl">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-black text-slate-800 mb-8 leading-tight">
            What Makes This Important
          </h2>
          <p className="text-xl md:text-2xl text-slate-500 font-bold max-w-3xl mx-auto leading-relaxed">
            Many required courses can be taken at community colleges or other colleges and still count toward your degree if they are approved equivalents.
          </p>
        </div>

        <div className="bg-slate-50 rounded-[3rem] p-8 md:p-12 border-4 border-slate-100 mb-12">
          <p className="text-base md:text-lg font-black text-slate-400 uppercase tracking-[0.2em] mb-10 text-center">
            This creates opportunities to:
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {OPPORTUNITIES.map((opp, i) => (
              <div 
                key={i} 
                className="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/50 border-2 border-slate-100 flex flex-col items-center text-center transition-transform hover:-translate-y-2 group"
              >
                <div className={`w-16 h-16 rounded-2xl ${opp.bg} flex items-center justify-center mb-6 shadow-sm border border-white group-hover:scale-110 transition-transform`}>
                  <opp.icon className={`w-8 h-8 ${opp.text}`} strokeWidth={2.5} />
                </div>
                <h3 className="text-xl font-black text-slate-800 leading-tight group-hover:text-primary transition-colors">
                  {opp.title}
                </h3>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center">
           <div className="inline-flex items-center gap-3 bg-red-50 text-red-600 px-6 py-3 rounded-full font-bold text-lg md:text-xl border-2 border-red-100 shadow-sm">
             But most students do not clearly see these options.
           </div>
        </div>
      </div>
    </section>
  );
}
