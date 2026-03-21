"use client";

import { GraduationCap, MapPin, Building2, School } from "lucide-react";

const COLLEGES = [
  {
    name: "University of Delaware",
    state: "Delaware",
    stateCode: "DE",
    type: "Public Research University",
    bannerGradient: "from-blue-500 to-cyan-400",
    iconColor: "text-blue-600",
  }
];

export default function AvailableColleges() {
  return (
    <section id="browse" className="py-24 px-4 bg-slate-50">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-black text-slate-800 mb-6 tracking-tight">
            Available Colleges
          </h2>
          <p className="text-lg md:text-xl text-slate-500 font-bold max-w-2xl mx-auto">
            Browse colleges currently available on Equivly
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {COLLEGES.map((college, i) => (
            <div
              key={i}
              className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col group hover:-translate-y-1.5 hover:shadow-xl hover:border-slate-300 transition-all duration-300"
            >
              {/* Colorful Top Banner */}
              <div className={`h-24 bg-gradient-to-r ${college.bannerGradient} relative w-full`}>
                 <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
              
              <div className="px-8 pb-8 pt-0 relative flex-1 flex flex-col">
                {/* Floating Icon Avatar */}
                <div className="w-16 h-16 bg-white rounded-2xl shadow-md border-4 border-white flex items-center justify-center -mt-8 mb-5 relative z-10 group-hover:scale-105 transition-transform duration-300">
                  <GraduationCap className={`w-8 h-8 ${college.iconColor}`} strokeWidth={2.5} />
                </div>

                <h3 className="text-xl md:text-2xl font-black text-slate-800 mb-6 leading-tight group-hover:text-blue-600 transition-colors">
                  {college.name}
                </h3>
                
                <div className="mt-auto space-y-3">
                  <div className="flex items-center gap-3 text-sm font-bold text-slate-500">
                    <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" strokeWidth={2.5} />
                    {college.state} ({college.stateCode})
                  </div>
                  <div className="flex items-center gap-3 text-sm font-bold text-slate-500">
                    <School className="w-4 h-4 text-slate-400 flex-shrink-0" strokeWidth={2.5} />
                    {college.type}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Coming Soon placeholder */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col relative group">
            <div className="absolute inset-0 border-2 border-dashed border-slate-300 bg-slate-50 opacity-50 m-2 rounded-[1.5rem] pointer-events-none" />
            
            <div className="h-24 bg-slate-100 relative w-full border-b border-slate-200" />
            
            <div className="px-8 pb-8 pt-0 relative flex-1 flex flex-col">
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border-2 border-slate-100 flex items-center justify-center -mt-8 mb-5 relative z-10">
                <Building2 className="w-8 h-8 text-slate-400" strokeWidth={2.5} />
              </div>

              <div className="flex-1 flex flex-col justify-center mb-6">
                <h3 className="text-xl font-black text-slate-400 leading-tight mb-2">
                  More colleges coming soon
                </h3>
              </div>
              
              <div className="mt-auto">
                <a href="#request" className="inline-flex items-center justify-center w-full py-3 px-4 bg-white border-2 border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 hover:border-slate-300 hover:text-slate-800 transition-all text-sm">
                  Request a College
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
