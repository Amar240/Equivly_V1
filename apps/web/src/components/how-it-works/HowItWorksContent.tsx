"use client";

import { Search, Calculator, GraduationCap, Check } from "lucide-react";
import FAQSection from "@/components/common/FAQSection";

export default function HowItWorksContent() {

  const steps = [
    {
      title: "Search Your Courses",
      description: "Enter your current courses to see exactly what transfers. Filter by state, distance, and cost instantly.",
      icon: Search,
      color: "bg-blue-500",
      lightColor: "bg-blue-100",
       details: [
        "Database of 1000+ institutions",
        "Filter by tuition cost & location",
        "Instant equivalency matching"
      ]
    },
    {
      title: "See Your Savings",
      description: "Compare tuition costs between community colleges and your university. Find the best deal for the same credit.",
      icon: Calculator,
      color: "bg-green-500",
      lightColor: "bg-green-100",
      details: [
        "Real-time tuition calculator",
        "Compare cost per credit hour",
        "Identify hidden fees"
      ]
    },
    {
      title: "Transfer & Graduate",
      description: "Follow our step-by-step guide to enroll, complete the course, and send your transcript back to your university.",
      icon: GraduationCap,
      color: "bg-purple-500",
      lightColor: "bg-purple-100",
      details: [
        "Enrollment guidance",
        "Transcript transfer wizard",
        "Credit verification tracking"
      ]
    }
  ];

  const faqs = [
    { q: "Do these credits really transfer?", a: "Yes. We only show equivalencies that are officially recognized by institutions. However, you should always verify with your advisor." },
    { q: "How much does Equivly cost?", a: "Equivly is currently free during our beta period. We will introduce premium features later." },
    { q: "Can I use this for any university?", a: "We support a growing number of US institutions. If yours isn't listed, you can request it." },
  ];

  return (
    <div className="bg-white">
        
      {/* Detailed Steps */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-5xl">
            <div className="space-y-24">
                {steps.map((step, i) => (
                    <div key={i} className={`flex flex-col ${i % 2 === 1 ? 'md:flex-row-reverse' : 'md:flex-row'} items-center gap-8 md:gap-16`}>
                        <div className="flex-1">
                            <div className={`w-20 h-20 ${step.lightColor} rounded-3xl flex items-center justify-center mb-6 shadow-inner`}>
                                <step.icon className={`w-10 h-10 ${step.color.replace('bg-', 'text-')}`} strokeWidth={3} />
                            </div>
                            <div className="inline-block px-4 py-1.5 rounded-full bg-slate-100 text-slate-500 font-bold text-sm mb-4 uppercase tracking-wider">Step {i + 1}</div>
                            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 mb-4">{step.title}</h2>
                            <p className="text-lg text-slate-500 font-medium leading-relaxed mb-6">{step.description}</p>
                            <ul className="space-y-3">
                                {step.details.map((detail, d) => (
                                    <li key={d} className="flex items-center gap-3 text-slate-600 font-bold">
                                        <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center">
                                            <Check className="w-3 h-3 text-slate-400" strokeWidth={4} />
                                        </div>
                                        {detail}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="flex-1 w-full relative group">
                            <div className={`absolute inset-0 ${step.color} opacity-20 rounded-[2.5rem] rotate-3 scale-95 group-hover:rotate-6 transition-transform duration-500`} />
                            <div className="bg-slate-50 border-4 border-slate-100 rounded-[2rem] p-8 aspect-square flex items-center justify-center relative z-10 shadow-xl text-center">
                                <span className="text-slate-300 font-black text-2xl uppercase opacity-50">App Screenshot / Visual</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </section>

      {/* Comparison */}
      <section className="py-20 px-4 bg-slate-50 border-y border-slate-200">
        <div className="container mx-auto max-w-4xl text-center">
             <h2 className="text-3xl md:text-5xl font-extrabold text-slate-800 mb-12">
                Why Use <span className="text-primary">Equivly?</span>
            </h2>

            <div className="bg-white rounded-[2rem] border-4 border-slate-100 overflow-hidden shadow-xl">
                <div className="grid grid-cols-3 bg-slate-50 p-6 border-b-4 border-slate-100 font-black text-slate-400 uppercase tracking-widest text-sm">
                    <div className="text-left">Feature</div>
                    <div>Traditional Way</div>
                    <div className="text-primary">Equivly</div>
                </div>
                
                {[
                    { feature: "Research Time", trad: "Hours / Days", equiv: "Seconds" },
                    { feature: "Cost Comparison", trad: "Hidden", equiv: "Transparent" },
                    { feature: "Accuracy", trad: "Guesswork", equiv: "Verified Data" },
                    { feature: "Support", trad: "Wait for Advisor", equiv: "24/7 AI Guidance" },
                ].map((row, i) => (
                    <div key={i} className="grid grid-cols-3 p-6 border-b border-slate-100 hover:bg-blue-50/50 transition-colors items-center">
                        <div className="text-left font-bold text-slate-700">{row.feature}</div>
                        <div className="text-slate-400 font-medium relative">
                             <span className="relative z-10">{row.trad}</span>
                             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-0.5 bg-slate-200 rotate-[-5deg]" />
                        </div>
                        <div className="text-primary font-black text-lg">{row.equiv}</div>
                    </div>
                ))}
            </div>
        </div>
      </section>

      {/* FAQ */}
      <FAQSection faqs={faqs} />
    </div>
  );
}
