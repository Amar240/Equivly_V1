"use client";

import { DollarSign, Clock, Zap, ArrowRightLeft } from "lucide-react";

const SCENARIOS = [
  {
    title: "Save money on required courses",
    desc: "Take courses at community colleges or other colleges that count toward your degree.",
    icon: DollarSign,
    theme: "green"
  },
  {
    title: "Avoid an extra semester",
    desc: "Find approved courses that help you stay on track.",
    icon: Clock,
    theme: "rose"
  },
  {
    title: "Graduate faster",
    desc: "Complete requirements earlier and reduce future course load.",
    icon: Zap,
    theme: "yellow"
  },
  {
    title: "Transfer between colleges",
    desc: "Understand how your courses apply and what you still need.",
    icon: ArrowRightLeft,
    theme: "blue"
  }
];

export default function StudentPathsScenarios() {
  return (
    <section className="py-24 px-4 bg-white">
      <div className="container mx-auto max-w-5xl">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-black text-slate-800 mb-6 tracking-tight">
            Common Scenarios
          </h2>
          <p className="text-lg md:text-xl text-slate-500 font-bold max-w-2xl mx-auto">
            Actionable strategies used by students to optimize their degree path.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {SCENARIOS.map((scenario, i) => (
            <div 
              key={i} 
              className="group bg-slate-50 rounded-[2.5rem] p-10 border-[3px] border-slate-100 hover:border-slate-200 transition-all duration-300 hover:bg-white hover:shadow-2xl hover:shadow-slate-200/50 hover:-translate-y-2 flex flex-col h-full"
            >
              <div className="w-16 h-16 rounded-2xl bg-white border-2 border-slate-100 shadow-sm flex items-center justify-center mb-8 shrink-0 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3">
                <scenario.icon className="w-8 h-8 text-slate-700 group-hover:text-primary transition-colors" strokeWidth={2.5} />
              </div>
              
              <div className="flex-1">
                <h3 className="text-2xl lg:text-3xl font-black text-slate-800 mb-4 leading-tight group-hover:text-primary transition-colors">
                  {scenario.title}
                </h3>
                <p className="text-lg text-slate-500 font-medium leading-relaxed">
                  {scenario.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
