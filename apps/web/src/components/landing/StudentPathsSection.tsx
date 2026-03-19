"use client";

import { Building2, GraduationCap, Clock, DollarSign } from "lucide-react";

export default function StudentPathsSection() {
  const studentPaths = [
    {
      icon: DollarSign,
      title: "Save money on required courses",
      description: "Take courses at community colleges or other colleges that count toward your degree",
      color: "bg-green-100",
      textColor: "text-green-600"
    },
    {
      icon: Clock,
      title: "Avoid an extra semester",
      description: "Find approved courses that help you stay on track",
      color: "bg-orange-100",
      textColor: "text-orange-600"
    },
    {
      icon: GraduationCap,
      title: "Graduate faster",
      description: "Complete requirements earlier and reduce future course load",
      color: "bg-blue-100",
      textColor: "text-blue-600"
    },
    {
      icon: Building2,
      title: "Transfer between colleges",
      description: "Understand how your completed courses apply and what you still need",
      color: "bg-purple-100",
      textColor: "text-purple-600"
    }
  ];

  return (
    <section className="py-24 px-4 bg-slate-50 border-y border-slate-100">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-extrabold text-slate-800 mb-6">
                Use Cases
            </h2>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {studentPaths.map((path, index) => (
            <div key={index} className="bg-white rounded-[2rem] p-8 border-4 border-slate-100 shadow-[0_6px_0_0_rgba(241,245,249,1)] hover:-translate-y-1 hover:border-primary/20 hover:shadow-primary/10 transition-all duration-300 group flex flex-col items-start text-left">
              <div className={`w-14 h-14 ${path.color} rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 duration-300`}>
                <path.icon className={`w-7 h-7 ${path.textColor}`} strokeWidth={3} />
              </div>
              <h3 className="text-xl font-black text-slate-800 mb-3 leading-tight">{path.title}</h3>
              <p className="text-slate-500 font-bold text-sm leading-relaxed">{path.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
