"use client";

import { ArrowRight } from "lucide-react";

export default function AboutApproach() {
  return (
    <section className="py-24 md:py-32 px-4 bg-primary relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 w-[800px] h-[800px] bg-white/10 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2 pointer-events-none" />

      <div className="container mx-auto max-w-6xl relative z-10 text-center">
        <h2 className="text-4xl md:text-5xl font-black text-white mb-8 leading-tight">
          How Equivly Approaches This
        </h2>
        
        <p className="text-xl md:text-2xl text-primary-foreground/90 font-bold max-w-4xl mx-auto leading-relaxed mb-16">
          Equivly focuses on <span className="text-white bg-white/20 px-2 py-0.5 rounded-md">clarity and structure</span>. 
          Instead of forcing students to piece together information, everything is organized so you can:
        </p>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-4 items-stretch justify-center">
          
          <div className="flex-1 bg-white/10 backdrop-blur-md border px-6 border-white/20 rounded-[2.5rem] p-10 transform transition-transform hover:-translate-y-2">
            <div className="w-16 h-16 bg-white text-primary rounded-full flex items-center justify-center font-black text-2xl mb-8 mx-auto shadow-lg">1</div>
            <p className="text-xl md:text-2xl font-bold text-white leading-tight">See which courses are approved equivalents</p>
          </div>

          <div className="hidden lg:flex items-center text-white/50">
            <ArrowRight className="w-12 h-12" strokeWidth={2.5} />
          </div>

          <div className="flex-1 bg-white/10 backdrop-blur-md border px-6 border-white/20 rounded-[2.5rem] p-10 transform transition-transform hover:-translate-y-2">
            <div className="w-16 h-16 bg-white text-primary rounded-full flex items-center justify-center font-black text-2xl mb-8 mx-auto shadow-lg">2</div>
            <p className="text-xl md:text-2xl font-bold text-white leading-tight">Understand how those courses apply</p>
          </div>

          <div className="hidden lg:flex items-center text-white/50">
            <ArrowRight className="w-12 h-12" strokeWidth={2.5} />
          </div>

          <div className="flex-1 bg-white/10 backdrop-blur-md border px-6 border-white/20 rounded-[2.5rem] p-10 transform transition-transform hover:-translate-y-2">
            <div className="w-16 h-16 bg-white text-primary rounded-full flex items-center justify-center font-black text-2xl mb-8 mx-auto shadow-lg">3</div>
            <p className="text-xl md:text-2xl font-bold text-white leading-tight">Make decisions with confidence before enrolling</p>
          </div>

        </div>
      </div>
    </section>
  );
}
