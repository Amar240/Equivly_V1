"use client";

import { GraduationCap, ExternalLink } from "lucide-react";
import Link from "next/link";

const COLLEGES = [
  {
    name: "University of Delaware",
    state: "Delaware",
    stateCode: "DE",
    type: "Public Research University",
    color: "bg-blue-100",
    textColor: "text-blue-700",
    borderColor: "border-blue-200"
  }
];

export default function AvailableColleges() {
  return (
    <section id="browse" className="py-24 px-4 bg-white">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 mb-4">
            Available Colleges
          </h2>
          <p className="text-lg text-slate-500 font-bold max-w-2xl mx-auto">
            Browse colleges currently available on Equivly
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {COLLEGES.map((college, i) => (
            <div
              key={i}
              className={`bg-white rounded-[2rem] p-8 border-4 ${college.borderColor} shadow-sm hover:-translate-y-1 hover:shadow-md transition-all group`}
            >
              <div className={`w-14 h-14 ${college.color} rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110`}>
                <GraduationCap className={`w-7 h-7 ${college.textColor}`} strokeWidth={3} />
              </div>
              <div className={`inline-block text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full ${college.color} ${college.textColor} mb-4`}>
                {college.stateCode} · {college.type}
              </div>
              <h3 className="text-xl font-black text-slate-800 leading-tight">{college.name}</h3>
            </div>
          ))}

          {/* Coming Soon placeholder */}
          <div className="bg-slate-50 rounded-[2rem] p-8 border-4 border-dashed border-slate-200 flex flex-col items-center justify-center text-center min-h-[200px] gap-3">
            <div className="text-4xl">🏫</div>
            <p className="font-bold text-slate-400">More colleges coming soon</p>
            <a href="#request" className="text-primary font-extrabold text-sm hover:underline underline-offset-4">
              Request yours →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
