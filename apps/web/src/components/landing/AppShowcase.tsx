"use client";

import { Search, School, DollarSign, ArrowRight, Check, MapPin } from "lucide-react";

export default function AppShowcase() {
  return (
    <section className="py-24 px-4 bg-slate-50 overflow-hidden">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-16">
            <div className="inline-block bg-primary/10 text-primary px-4 py-1.5 rounded-full font-black text-xs mb-6 uppercase tracking-widest">
                See How It Works 
            </div>
            <h2 className="text-3xl md:text-5xl font-extrabold text-slate-800 mb-6">
                Direct <span className="text-primary">Savings</span>
            </h2>
            <p className="text-xl text-slate-500 font-bold max-w-2xl mx-auto">
                Example: Finding an equivalent course for PSYCH101 at Penn State
            </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-2 items-center max-w-5xl mx-auto">
            
            {/* 1. The Search (Input) - Spans 2 cols */}
            <div className="lg:col-span-2 relative group">
                 {/* Decorative backend blob */}
                <div className="absolute inset-0 bg-blue-600/10 rounded-[2rem] rotate-[-3deg] scale-95 group-hover:rotate-[-5deg] transition-transform duration-500" />
                
                <div className="bg-white rounded-[1.5rem] p-6 border-4 border-slate-100 shadow-xl relative z-10 flex flex-col gap-6">
                    <div className="flex items-center gap-3 border-b-2 border-slate-100 pb-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
                            <Search className="w-5 h-5 text-blue-600" strokeWidth={3} />
                        </div>
                        <div>
                            <h3 className="font-extrabold text-slate-800">1. Search Course</h3>
                            <p className="text-xs font-bold text-slate-400 uppercase">Select origin</p>
                        </div>
                    </div>

                    <div className="space-y-3">
                         {/* Input 1: University */}
                        <div className="bg-slate-50 border-2 border-slate-200 rounded-xl p-3 flex items-center gap-3">
                            <School className="w-5 h-5 text-slate-400" />
                            <div>
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Current University</div>
                                <div className="font-bold text-slate-700">Pennsylvania State University</div>
                            </div>
                        </div>
                        
                        {/* Input 2: Course */}
                         <div className="bg-slate-50 border-2 border-slate-200 rounded-xl p-3 flex items-center gap-3">
                            <Search className="w-5 h-5 text-slate-400" />
                            <div>
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Course Code</div>
                                <div className="font-bold text-slate-700">PSYCH101</div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-blue-600 text-white rounded-xl py-3 text-center font-bold text-sm shadow-lg shadow-blue-600/20">
                        Find Equivalencies
                    </div>
                </div>
            </div>

            {/* Desktop Arrow */}
            <div className="hidden lg:flex justify-center text-slate-300">
                <ArrowRight className="w-10 h-10 animate-pulse" strokeWidth={4} />
            </div>

             {/* Mobile Arrow */}
             <div className="lg:hidden flex justify-center text-slate-300 -my-4 z-20 relative">
                 <div className="bg-slate-50 p-2 rounded-full border-4 border-white">
                    <ArrowRight className="w-8 h-8 rotate-90" strokeWidth={4} />
                 </div>
            </div>

            {/* 2. The Results (Output) - Spans 2 cols */}
            <div className="lg:col-span-2 relative group">
                <div className="absolute inset-0 bg-green-500/10 rounded-[2rem] rotate-[3deg] scale-95 group-hover:rotate-[5deg] transition-transform duration-500" />
                
                <div className="bg-white rounded-[1.5rem] p-6 border-4 border-slate-100 shadow-xl relative z-10 flex flex-col gap-6">
                     <div className="flex items-center gap-3 border-b-2 border-slate-100 pb-4">
                        <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center shrink-0">
                            <DollarSign className="w-5 h-5 text-green-600" strokeWidth={3} />
                        </div>
                        <div>
                            <h3 className="font-extrabold text-slate-800">2. Compare & Save</h3>
                            <p className="text-xs font-bold text-slate-400 uppercase">2 Matches Found</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {/* Winner Card */}
                        <div className="bg-white border-2 border-green-500/20 rounded-xl p-4 shadow-[0_8px_16px_-6px_rgba(34,197,94,0.15)] relative overflow-hidden">
                            <div className="absolute top-0 right-0 bg-green-500 text-white text-[9px] font-black px-2 py-0.5 rounded-bl-lg uppercase tracking-wide">
                                Best Value
                            </div>
                            
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <div className="font-black text-slate-800 text-sm">CC of Allegheny County</div>
                                    <div className="text-[10px] font-bold text-slate-400 uppercase">Intro to Psychology</div>
                                </div>
                                <div className="text-right">
                                    <span className="block font-black text-lg text-green-600">$540</span>
                                </div>
                            </div>

                            <div className="bg-green-50 rounded-lg p-2.5 flex items-center justify-between">
                                <span className="text-[10px] font-bold text-green-700 uppercase tracking-tight">vs Penn State ($4,500)</span>
                                <span className="text-xs font-black text-green-700">Save $3,960</span>
                            </div>
                        </div>
                        
                        {/* Runner Up */}
                        <div className="bg-slate-50 border-2 border-slate-100 rounded-xl p-4 opacity-75 grayscale-[0.5]">
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <div className="font-bold text-slate-700 text-sm">Harrisburg Area CC</div>
                                    <div className="text-[10px] font-bold text-slate-400 uppercase">General Psychology</div>
                                </div>
                                <div className="text-right">
                                    <span className="block font-black text-lg text-slate-600">$620</span>
                                </div>
                            </div>
                             <div className="flex items-center justify-between px-1">
                                <span className="text-[10px] font-bold text-slate-400 uppercase">vs Penn State ($4,500)</span>
                                <span className="text-xs font-bold text-slate-500">Save $3,880</span>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

        </div>
      </div>
    </section>
  );
}
