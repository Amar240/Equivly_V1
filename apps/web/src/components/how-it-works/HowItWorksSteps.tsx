"use client";

import { Search, Map, CheckCircle, GraduationCap } from "lucide-react";

const STEPS = [
  {
    num: "01",
    title: "Find What Counts",
    desc1: "See which courses at community colleges and other colleges are approved equivalents for your required courses.",
    desc2: "Understand how completed and planned courses apply to your degree.",
    icon: Search,
    bg: "bg-blue-100",
    text: "text-blue-600",
    cardBg: "bg-blue-50",
    cardBorder: "border-blue-200",
    shadow: "shadow-blue-100",
    subBg: "bg-blue-100/50",
    subText: "text-blue-800",
  },
  {
    num: "02",
    title: "See How Courses Apply",
    desc1: "Understand how your courses fulfill specific requirements.",
    desc2: "Know what counts before making decisions.",
    icon: Map,
    bg: "bg-purple-100",
    text: "text-purple-600",
    cardBg: "bg-purple-50",
    cardBorder: "border-purple-200",
    shadow: "shadow-purple-100",
    subBg: "bg-purple-100/50",
    subText: "text-purple-800",
  },
  {
    num: "03",
    title: "Plan Your Degree Path",
    desc1: "Organize your courses semester by semester.",
    desc2: "See completed and remaining requirements. Know what to take next.",
    icon: GraduationCap,
    bg: "bg-orange-100",
    text: "text-orange-600",
    cardBg: "bg-orange-50",
    cardBorder: "border-orange-200",
    shadow: "shadow-orange-100",
    subBg: "bg-orange-100/50",
    subText: "text-orange-800",
  },
  {
    num: "04",
    title: "Make Decisions With Confidence",
    desc1: "Use clear information to confirm your plan before enrolling.",
    desc2: "Review everything with your advisor.",
    icon: CheckCircle,
    bg: "bg-green-100",
    text: "text-green-600",
    cardBg: "bg-green-50",
    cardBorder: "border-green-200",
    shadow: "shadow-green-100",
    subBg: "bg-green-100/50",
    subText: "text-green-800",
  }
];

export default function HowItWorksSteps() {
  return (
    <section className="py-32 px-4 bg-slate-50 relative overflow-hidden border-b border-slate-200">
      <div className="container mx-auto max-w-5xl relative">
        
        <div className="hidden lg:block absolute top-0 bottom-0 left-1/2 -translate-x-[2px] w-1 bg-slate-200 rounded-full" />

        <div className="space-y-16 lg:space-y-0 relative z-10">
          {STEPS.map((step, i) => {
            const isEven = i % 2 !== 0;
            return (
              <div key={i} className={`flex flex-col lg:flex-row items-center ${isEven ? 'lg:flex-row-reverse' : ''} lg:mb-32 last:mb-0`}>
                
                <div className={`w-full lg:w-1/2 flex justify-center ${isEven ? 'lg:justify-start lg:pl-16' : 'lg:justify-end lg:pr-16'} relative mb-10 lg:mb-0`}>
                  
                  <div className={`hidden lg:flex absolute top-1/2 -translate-y-1/2 ${isEven ? '-left-6' : '-right-6'} w-12 h-12 rounded-full border-4 border-slate-50 bg-white shadow-md items-center justify-center z-20 transition-transform hover:scale-110`}>
                    <span className={`font-black text-lg ${step.text}`}>{step.num}</span>
                  </div>

                  <div className={`w-full max-w-[320px] aspect-square rounded-[3rem] ${step.cardBg} border-4 ${step.cardBorder} shadow-[0_8px_0_0] ${step.shadow} flex flex-col items-center justify-center p-8 text-center transition-transform hover:-translate-y-2 group`}>
                     <div className={`w-24 h-24 rounded-3xl bg-white flex items-center justify-center mb-6 shadow-sm border-4 ${step.cardBorder} transition-transform duration-500 group-hover:scale-110`}>
                        <step.icon className={`w-12 h-12 ${step.text}`} strokeWidth={2.5} />
                     </div>
                     <span className={`text-[10px] font-black uppercase tracking-[0.2em] px-4 py-1.5 rounded-full bg-white ${step.text} border-2 ${step.cardBorder}`}>
                        Phase {step.num}
                     </span>
                  </div>
                </div>

                <div className={`w-full lg:w-1/2 flex flex-col ${isEven ? 'lg:items-end lg:text-right lg:pr-16' : 'lg:items-start lg:text-left lg:pl-16'} text-center px-4 lg:px-0`}>
                  <h2 className="text-3xl lg:text-4xl xl:text-5xl font-black text-slate-800 mb-6 leading-tight">
                    {step.title}
                  </h2>
                  <div className={`space-y-4 text-lg lg:text-xl font-bold w-full max-w-md ${isEven ? 'mx-auto lg:mr-0' : 'mx-auto lg:ml-0'}`}>
                    <p className={`leading-relaxed ${step.cardBg} p-6 rounded-3xl border-2 ${step.cardBorder} text-slate-700 shadow-[0_4px_0_0] ${step.shadow}`}>
                      {step.desc1}
                    </p>
                    <p className={`leading-relaxed px-6 py-4 border-l-4 ${isEven ? 'border-r-4 border-l-0 lg:text-right' : 'lg:text-left'} ${step.cardBorder} ${step.subText} ${step.subBg} rounded-2xl`}>
                      {step.desc2}
                    </p>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
