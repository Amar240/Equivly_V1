"use client";

import { Check } from "lucide-react";

export default function WhyStudentsUseEquivly() {
  const reasons = [
    "Avoid wasted courses",
    "Save thousands on required courses",
    "Reduce extra semesters",
    "Plan your degree path with clarity",
    "Stay organized from start to graduation"
  ];

  return (
    <section className="py-24 px-4 bg-white">
      <div className="container mx-auto max-w-4xl bg-primary/5 rounded-[3rem] p-10 md:p-16 border-4 border-primary/10 text-center">
        <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 mb-10">
          Why Students Use Equivly
        </h2>
        
        <div className="flex flex-col gap-4 max-w-xl mx-auto text-left">
          {reasons.map((reason, i) => (
            <div key={i} className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-100 hover:border-primary/20 transition-colors">
              <div className="bg-green-100 p-1.5 rounded-full shrink-0">
                <Check className="w-5 h-5 text-green-600" strokeWidth={4} />
              </div>
              <span className="text-lg font-bold text-slate-700">{reason}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
