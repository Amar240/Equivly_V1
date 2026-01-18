"use client";

import { Building2, GraduationCap, Globe, BookOpen, Plane, RefreshCw, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function UseCasesSection() {
  const useCases = [
    {
      icon: Building2,
      title: "Community College to University",
      description: "Planning to transfer from a community college to a four-year university? See exactly how your credits will apply.",
      color: "bg-blue-100",
      textColor: "text-blue-600"
    },
    {
      icon: GraduationCap,
      title: "University to University Transfer",
      description: "Transferring between universities? Find out which credits will count and plan your path forward.",
      color: "bg-purple-100",
      textColor: "text-purple-600"
    },
    {
      icon: RefreshCw,
      title: "Take Courses Elsewhere",
      description: "Currently enrolled but want to take a course at another institution? Find approved equivalencies.",
      color: "bg-green-100",
      textColor: "text-green-600"
    },
    {
      icon: BookOpen,
      title: "High School Credit Planning",
      description: "Taking AP exams, IB exams, or dual enrollment courses? See how your credits apply at universities.",
      color: "bg-pink-100",
      textColor: "text-pink-600"
    },
    {
      icon: Plane,
      title: "Exchange Program / Study Abroad",
      description: "Taking courses at a foreign university? Verify which credits transfer back to your home university.",
      color: "bg-orange-100",
      textColor: "text-orange-600"
    },
    {
      icon: Globe,
      title: "International Student Transfers",
      description: "Transferring credits from outside the United States? Navigate the credit evaluation process.",
      color: "bg-teal-100",
      textColor: "text-teal-600"
    }
  ];

  return (
    <section className="py-24 px-4 bg-slate-50 border-y border-slate-100">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-16">
            <div className="inline-block bg-primary/10 text-primary px-4 py-1.5 rounded-full font-black text-xs mb-6 uppercase tracking-widest">
                For Every Scenario
            </div>
            <h2 className="text-3xl md:text-5xl font-extrabold text-slate-800 mb-6">
                Find Your <span className="text-primary">Use Case</span>
            </h2>
            <p className="text-xl text-slate-500 font-bold max-w-3xl mx-auto">
                Whether you are transferring from community college, studying abroad, or looking to save money with summer courses, Equivly guides you through the process.
            </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {useCases.map((useCase, index) => (
            <div key={index} className="bg-white rounded-[2rem] p-8 border-4 border-slate-100 shadow-[0_6px_0_0_rgba(241,245,249,1)] hover:-translate-y-1 hover:border-primary/20 hover:shadow-primary/10 transition-all duration-300 group flex flex-col items-start text-left">
              <div className={`w-14 h-14 ${useCase.color} rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 duration-300`}>
                <useCase.icon className={`w-7 h-7 ${useCase.textColor}`} strokeWidth={3} />
              </div>
              <h3 className="text-xl font-black text-slate-800 mb-3 leading-tight">{useCase.title}</h3>
              <p className="text-slate-500 font-bold text-sm leading-relaxed">{useCase.description}</p>
            </div>
          ))}
        </div>

        <div className="text-center">
            <Link href="/use-cases">
                <Button variant="outline" className="h-14 px-8 rounded-2xl border-2 font-extrabold text-slate-600 hover:text-primary hover:border-primary hover:bg-primary/5 text-lg group">
                    View All Use Cases
                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
            </Link>
        </div>

      </div>
    </section>
  );
}
