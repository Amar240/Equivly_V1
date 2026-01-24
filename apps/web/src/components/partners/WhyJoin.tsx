"use client";

import { DollarSign, Heart, BarChart3, Zap } from "lucide-react";

export default function WhyJoin() {
  const benefits = [
    {
      icon: DollarSign,
      title: "Recurring Revenue",
      description: "Build a predictable income stream that grows over time.",
      color: "bg-green-500",
      lightColor: "bg-green-100"
    },
    {
      icon: Heart,
      title: "Help Real Students",
      description: "Make a genuine impact by helping students save time and money.",
      color: "bg-red-500",
      lightColor: "bg-red-100"
    },
    {
      icon: BarChart3,
      title: "Simple Tracking",
      description: "Real-time dashboard to track clicks, signups, and earnings.",
      color: "bg-blue-500",
      lightColor: "bg-blue-100"
    },
    {
      icon: Zap,
      title: "No Upfront Work",
      description: "We provide all the assets and templates you need to succeed.",
      color: "bg-yellow-500",
      lightColor: "bg-yellow-100"
    },
  ];

  return (
    <section className="py-20 px-4 bg-slate-50">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-extrabold text-slate-800 mb-6">
            Why Join the <span className="text-primary">Affiliate Program?</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <div
                key={index}
                className="bg-white rounded-[2.5rem] p-8 text-center border-b-8 border-slate-100 hover:-translate-y-2 transition-transform duration-300"
              >
                <div className={`w-16 h-16 ${benefit.lightColor} rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner`}>
                  <Icon className={`w-8 h-8 ${benefit.color.replace('bg-', 'text-')}`} strokeWidth={3} />
                </div>
                <h3 className="text-xl font-extrabold text-slate-700 mb-3">{benefit.title}</h3>
                <p className="text-slate-500 font-medium leading-relaxed text-sm">
                  {benefit.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
