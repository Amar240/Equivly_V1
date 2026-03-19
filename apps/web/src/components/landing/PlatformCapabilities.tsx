"use client";

import { Search, Map, DollarSign, Target, Check, Layers } from "lucide-react";

export default function PlatformCapabilities() {
  const capabilities = [
    {
      icon: Search,
      title: "Course Equivalency Search",
      description: "Find approved equivalent courses at community colleges and other colleges for specific required courses",
      color: "bg-blue-100",
      textColor: "text-blue-600"
    },
    {
      icon: Layers,
      title: "Credit Transfer View",
      description: "See how your completed or planned courses apply toward your degree requirements",
      color: "bg-purple-100",
      textColor: "text-purple-600"
    },
    {
      icon: Map,
      title: "Degree Path Planner",
      description: "Build a clear semester by semester plan once you know which courses count",
      color: "bg-orange-100",
      textColor: "text-orange-600"
    },
    {
      icon: DollarSign,
      title: "Cost Comparison",
      description: "Compare course costs and identify ways to reduce tuition",
      color: "bg-green-100",
      textColor: "text-green-600"
    },
    {
      icon: Target,
      title: "Guided Steps",
      description: "Follow clear steps and confirm decisions with your advisor",
      color: "bg-pink-100",
      textColor: "text-pink-600"
    }
  ];

  return (
    <section className="py-24 px-4 bg-white">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-extrabold text-slate-800 mb-6">
                What You Can Do with <span className="text-primary">Equivly</span>
            </h2>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {capabilities.map((capability, index) => (
            <div key={index} className="bg-white rounded-[2rem] p-6 border-4 border-slate-100 shadow-[0_6px_0_0_rgba(241,245,249,1)] hover:-translate-y-1 hover:border-primary/20 hover:shadow-primary/10 transition-all duration-300 group">
              <div className={`w-14 h-14 ${capability.color} rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 duration-300`}>
                <capability.icon className={`w-7 h-7 ${capability.textColor}`} strokeWidth={3} />
              </div>
              <h3 className="text-xl font-black text-slate-800 mb-3 leading-tight">{capability.title}</h3>
              <p className="text-slate-500 font-bold text-sm leading-relaxed mb-4">{capability.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-50 text-slate-400 text-xs font-bold uppercase tracking-widest">
                <Check className="w-3 h-3" /> Built for clarity and confidence
            </div>
        </div>
      </div>
    </section>
  );
}
