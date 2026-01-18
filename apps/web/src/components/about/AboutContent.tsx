"use client";

import { Target, CheckCircle, Zap, GraduationCap, Lightbulb, Users, BookOpen, DollarSign, Clock, Shield, Search, ListChecks, Bot, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AboutContent() {
  const values = [
    {
      icon: Zap,
      title: "Transparency",
      description: "Clear communication and no hidden surprises.",
      color: "bg-purple-100",
      textColor: "text-purple-600"
    },
    {
      icon: GraduationCap,
      title: "Student-First",
      description: "Every decision prioritizes your success.",
      color: "bg-blue-100",
      textColor: "text-blue-600"
    },
    {
      icon: Lightbulb,
      title: "Innovation",
      description: "Smarter tools for smarter planning.",
      color: "bg-pink-100",
      textColor: "text-pink-600"
    },
    {
      icon: Users,
      title: "Community",
      description: "Students helping students succeed.",
      color: "bg-orange-100",
      textColor: "text-orange-600"
    }
  ];

  return (
    <div className="bg-white">
      {/* Our Story Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-primary/10 rounded-full px-4 py-2 mb-6 animate-pulse">
                <BookOpen className="w-4 h-4 text-primary" />
                <span className="text-sm text-primary font-bold uppercase tracking-wider">Our Story</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-black text-slate-800 mb-6">
                Built by Students, <span className="text-primary">For Students</span>
              </h2>
              <div className="space-y-6 text-lg text-slate-500 font-medium leading-relaxed">
                <p>
                  Equivly was born from firsthand experience navigating the confusing world of credit transfers. Our founders discovered that course equivalencies existed across institutions, but finding and understanding them was incredibly time-consuming.
                </p>
                <p>
                  After spending countless hours researching transfer options, articulation agreements, and cost comparisons, it became clear that students needed a better way to access this information.
                </p>
                <p>
                  Now, Equivly makes credit transfer planning accessible to every student, parent, and advisor. Our platform finds equivalencies, shows your options clearly, and guides you through the entire process step-by-step.
                </p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-[2.5rem] p-8 md:p-10 border-[3px] border-slate-100 relative shadow-xl transform rotate-2 hover:rotate-0 transition-transform duration-500">
               <div className="absolute top-0 left-0 w-full h-full bg-[url('/noise.png')] opacity-10 rounded-[2.5rem]" />
              <h3 className="text-xl font-black mb-6 text-center text-slate-700 uppercase tracking-widest">Why We Built This</h3>
              <div className="space-y-4">
                <div className="p-6 bg-white rounded-2xl shadow-sm border-b-4 border-slate-100">
                  <div className="flex items-center gap-4 mb-2">
                    <Search className="w-6 h-6 text-primary" strokeWidth={3} />
                    <span className="font-extrabold text-slate-700">The Research Problem</span>
                  </div>
                  <p className="text-sm text-slate-500 font-bold">Finding equivalent courses required jumping between dozens of confusing university websites.</p>
                </div>
                <div className="p-6 bg-white rounded-2xl shadow-sm border-b-4 border-slate-100">
                  <div className="flex items-center gap-4 mb-2">
                    <GraduationCap className="w-6 h-6 text-primary" strokeWidth={3} />
                    <span className="font-extrabold text-slate-700">The Planning Challenge</span>
                  </div>
                  <p className="text-sm text-slate-500 font-bold">Students had no central hub to track their degree progress across different schools.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Features */}
      <section className="py-20 px-4 bg-slate-50 border-y border-slate-200">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-extrabold text-slate-800 mb-6">
              Everything You Need in <span className="text-primary">One Place</span>
            </h2>
            <p className="text-xl text-slate-500 max-w-2xl mx-auto font-bold">
              From finding courses to transferring credits, we guide you through every step.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
             {[
                { title: "Course Search", desc: "Instant multi-course search", icon: Search, color: "bg-blue-500", light: "bg-blue-100", text: "text-blue-600" },
                { title: "Degree Planner", desc: "Upload PDFs & track progress", icon: GraduationCap, color: "bg-purple-500", light: "bg-purple-100", text: "text-purple-600" },
                { title: "Transfer Center", desc: "7-step guided wizard", icon: ListChecks, color: "bg-green-500", light: "bg-green-100", text: "text-green-600" },
                { title: "AI Advisor", desc: "Personalized recommendations", icon: Bot, color: "bg-pink-500", light: "bg-pink-100", text: "text-pink-600" },
                { title: "Savings Tracking", desc: "Real-time calculator", icon: DollarSign, color: "bg-orange-500", light: "bg-orange-100", text: "text-orange-600" },
                { title: "Checklists", desc: "Stay organized & on track", icon: ClipboardList, color: "bg-teal-500", light: "bg-teal-100", text: "text-teal-600" },
             ].map((feat, i) => (
                <div key={i} className="bg-white rounded-3xl p-6 border-b-8 border-slate-100 hover:-translate-y-1 transition-transform">
                    <div className={`w-14 h-14 ${feat.light} rounded-2xl flex items-center justify-center mb-4 ${feat.text}`}>
                        <feat.icon className="w-7 h-7" strokeWidth={3} />
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-700 mb-2">{feat.title}</h3>
                    <p className="text-slate-500 font-bold text-sm">{feat.desc}</p>
                </div>
             ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-extrabold text-slate-800 mb-6">
              Our <span className="text-primary">Values</span>
            </h2>
            <p className="text-xl text-slate-500 font-bold">
              Everything we do is guided by putting students first.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {values.map((value, index) => {
              const IconComponent = value.icon;
              return (
                <div key={index} className="bg-white rounded-3xl p-6 border-2 border-slate-100 text-center hover:border-primary/20 hover:bg-primary/5 transition-all">
                  <div className={`w-14 h-14 ${value.color} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                    <IconComponent className={`w-7 h-7 ${value.textColor}`} strokeWidth={3} />
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-700 mb-2">{value.title}</h3>
                  <p className="text-sm text-slate-500 font-bold leading-snug">{value.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
