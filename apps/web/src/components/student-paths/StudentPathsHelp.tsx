"use client";

import { Search, Map, Wallet, GraduationCap, MapPin } from "lucide-react";

const FEATURES = [
  {
    title: "Course Equivalencies",
    desc: "See which courses at community colleges and other colleges are approved equivalents for specific required courses.",
    icon: Search,
    color: "blue",
    bg: "bg-blue-100",
    text: "text-blue-600",
    border: "border-blue-200",
    span: "lg:col-span-2",
  },
  {
    title: "Credit Transfers",
    desc: "See how your completed or planned courses apply toward your degree requirements.",
    icon: Map,
    color: "purple",
    bg: "bg-purple-100",
    text: "text-purple-600",
    border: "border-purple-200",
    span: "lg:col-span-1",
  },
  {
    title: "Cost Comparison",
    desc: "Identify opportunities to save thousands on required courses.",
    icon: Wallet,
    color: "green",
    bg: "bg-green-100",
    text: "text-green-600",
    border: "border-green-200",
    span: "lg:col-span-1",
  },
  {
    title: "Degree Planning",
    desc: "Build a semester by semester graduation plan.",
    icon: GraduationCap,
    color: "orange",
    bg: "bg-orange-100",
    text: "text-orange-600",
    border: "border-orange-200",
    span: "lg:col-span-1",
  },
  {
    title: "Guided Steps",
    desc: "Follow clear steps and confirm decisions with your advisor.",
    icon: MapPin,
    color: "rose",
    bg: "bg-rose-100",
    text: "text-rose-600",
    border: "border-rose-200",
    span: "lg:col-span-1",
  }
];

export default function StudentPathsHelp() {
  return (
    <section className="py-24 px-4 bg-slate-50 border-b border-slate-100">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-600 px-4 py-1.5 rounded-full font-bold text-xs mb-6 uppercase tracking-widest border border-indigo-100">
            Platform Capabilities
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-slate-800 tracking-tight">
            How Equivly Helps
          </h2>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feat, i) => (
            <div 
              key={i} 
              className={`group bg-white rounded-[2rem] p-8 border-4 border-slate-100 shadow-xl shadow-slate-200/40 relative overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 hover:border-slate-200 ${feat.span}`}
            >
              <div className={`absolute -right-12 -top-12 w-40 h-40 rounded-full blur-[60px] ${feat.bg} opacity-50 group-hover:opacity-100 transition-opacity duration-500`} />
              
              <div className={`w-16 h-16 rounded-2xl ${feat.bg} flex items-center justify-center mb-8 border-4 border-white shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 relative z-10`}>
                <feat.icon className={`w-8 h-8 ${feat.text}`} strokeWidth={2.5} />
              </div>

              <div className="relative z-10">
                <h3 className="text-2xl font-black text-slate-800 mb-4 tracking-tight group-hover:text-primary transition-colors">
                  {feat.title}
                </h3>
                <p className="text-slate-500 font-medium leading-relaxed max-w-sm">
                  {feat.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
