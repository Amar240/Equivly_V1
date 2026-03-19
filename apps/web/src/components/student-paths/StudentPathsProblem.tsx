"use client";

import { AlertCircle, CheckCircle2, ArrowRight } from "lucide-react";

export default function StudentPathsProblem() {
  return (
    <section className="py-24 px-4 bg-white border-b border-slate-100 overflow-hidden relative">
      <div className="absolute top-0 left-0 w-[800px] h-[800px] bg-rose-50/50 rounded-full blur-[120px] pointer-events-none -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[100px] pointer-events-none translate-x-1/3 translate-y-1/3" />
      
      <div className="container mx-auto max-w-6xl relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">
          
          {/* Text Content */}
          <div className="w-full lg:w-1/2">
            <span className="inline-block px-4 py-1.5 rounded-full bg-rose-50 text-rose-600 font-bold text-xs uppercase tracking-widest mb-6 border border-rose-100">
              The Reality
            </span>
            <h2 className="text-4xl md:text-5xl font-black text-slate-800 mb-8 leading-tight">
              Save Money and <span className="text-primary">Stay on Track</span>
            </h2>
            
            <div className="space-y-6 text-lg md:text-xl text-slate-500 font-medium leading-relaxed">
              <p>
                You are enrolled at a college and want to avoid wasted tuition, reduce extra semesters, and graduate on time.
              </p>
              <div className="p-6 rounded-3xl bg-slate-50 border-2 border-slate-100 relative shadow-sm">
                <div className="absolute -left-1 top-6 w-1 h-12 bg-rose-400 rounded-full" />
                <p>
                  Finding which courses count often means <strong className="text-slate-800 font-extrabold">searching multiple websites</strong>, reading outdated documents, and contacting advising offices.
                </p>
              </div>
              <div className="p-6 rounded-3xl bg-primary/5 border-2 border-primary/10 relative shadow-sm">
                <div className="absolute -left-1 top-6 w-1 h-12 bg-primary rounded-full" />
                <div className="text-slate-700 font-bold flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center shrink-0 border border-primary/20 mt-0.5">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                  </div>
                  <span>Equivly helps you make informed decisions before enrolling.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Isometric Visual Graphic */}
          <div className="w-full lg:w-1/2 relative h-[400px] lg:h-[500px]">
             <div className="absolute inset-0 flex items-center justify-center">
                
                {/* Floating Card 1: The Problem */}
                <div className="absolute z-10 w-72 bg-white rounded-3xl p-6 shadow-xl shadow-slate-200/50 border-2 border-slate-100 transform -translate-x-12 lg:-translate-x-24 -translate-y-16 lg:-translate-y-24 -rotate-6 transition-transform hover:-translate-y-20 hover:-rotate-3 duration-500">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center border border-red-100">
                      <AlertCircle className="w-6 h-6 text-red-500" strokeWidth={2.5} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Required Course</p>
                      <p className="font-black text-slate-800 text-lg">MATH 241</p>
                    </div>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full mb-2 overflow-hidden">
                     <div className="h-full bg-red-400 w-1/3 rounded-full" />
                  </div>
                  <p className="text-sm font-bold text-red-500">Equivalency Not Found</p>
                </div>

                {/* Arrow connecting */}
                <div className="absolute z-20 bg-white rounded-full p-3 border-4 border-slate-50 shadow-lg transform translate-x-8 -translate-y-4 text-slate-300">
                  <ArrowRight className="w-6 h-6" strokeWidth={3} />
                </div>

                {/* Floating Card 2: The Solution */}
                <div className="absolute z-30 w-80 bg-white rounded-3xl p-6 shadow-2xl shadow-primary/10 border-[3px] border-primary/20 transform translate-x-16 lg:translate-x-24 translate-y-16 lg:translate-y-16 rotate-3 transition-transform hover:translate-y-12 hover:rotate-6 duration-500">
                  <div className="absolute -top-3 -right-3">
                    <span className="relative flex h-6 w-6">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-6 w-6 bg-green-500 border-2 border-white"></span>
                    </span>
                  </div>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center border border-green-100">
                      <CheckCircle2 className="w-6 h-6 text-green-600" strokeWidth={2.5} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Approved Match</p>
                      <p className="font-black text-slate-800 text-lg">MAT 281</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <span className="text-sm font-bold text-slate-500">Delaware Tech</span>
                    <span className="text-sm font-black text-green-600">Saves $1,200</span>
                  </div>
                </div>

             </div>
          </div>

        </div>
      </div>
    </section>
  );
}
