"use client";

import { DollarSign, Laptop, Clock, Calendar, Battery, GraduationCap, FastForward } from "lucide-react";

export default function Benefits() {
  const benefits = [
    { title: "Save thousands on required courses", icon: DollarSign, color: "bg-green-100", textColor: "text-green-600" },
    { title: "Take courses fully online", icon: Laptop, color: "bg-blue-100", textColor: "text-blue-600" },
    { title: "Complete coursework on your own schedule", icon: Clock, color: "bg-orange-100", textColor: "text-orange-600" },
    { title: "Avoid fixed class times and lectures", icon: Calendar, color: "bg-purple-100", textColor: "text-purple-600" },
    { title: "Choose options with lighter workload", icon: Battery, color: "bg-pink-100", textColor: "text-pink-600" },
    { title: "Take courses that may not impact your GPA", icon: GraduationCap, color: "bg-teal-100", textColor: "text-teal-600" },
    { title: "Finish requirements earlier and stay on track", icon: FastForward, color: "bg-indigo-100", textColor: "text-indigo-600" }
  ];

  return (
    <section className="py-24 px-4 bg-slate-50 border-y border-slate-100">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-extrabold text-slate-800 mb-6">
            What This <span className="text-primary">Unlocks</span> For You
          </h2>
        </div>

        <div className="flex flex-wrap justify-center gap-4 max-w-5xl mx-auto">
          {benefits.map((benefit, i) => (
            <div key={i} className="flex items-center gap-4 bg-white px-6 py-4 rounded-full border-2 border-slate-100 shadow-sm hover:-translate-y-1 hover:border-primary/20 hover:shadow-md transition-all cursor-default">
                <div className={`p-2 rounded-full ${benefit.color}`}>
                    <benefit.icon className={`w-5 h-5 ${benefit.textColor}`} strokeWidth={3} />
                </div>
                <span className="font-bold text-slate-700">{benefit.title}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
