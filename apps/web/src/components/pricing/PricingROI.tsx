"use client";

import { CheckCircle, DollarSign, TrendingUp, Check } from "lucide-react";

export default function PricingROI() {
  return (
    <section className="py-24 px-4 bg-slate-50 border-t-2 border-slate-100">
      <div className="container mx-auto max-w-5xl">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-green-100 text-green-700 text-xs font-black uppercase tracking-widest mb-6">
             <CheckCircle className="w-4 h-4" /> Trusted Investment
          </div>
          <h2 className="text-3xl md:text-5xl font-extrabold text-slate-800 mb-6">
            Pro Pays for Itself <span className="text-green-500">Instantly</span>
          </h2>
          <p className="text-xl text-slate-500 font-bold max-w-3xl mx-auto">
            One community college course saves ~$3,700. Pro costs as little as $5.83/month.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-16">
           {/* Card 1 */}
          <div className="bg-white rounded-[2rem] p-8 border-4 border-slate-100 shadow-[0_6px_0_0_rgba(241,245,249,1)] hover:-translate-y-1 transition-transform">
            <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center mb-6">
                <DollarSign className="w-7 h-7 text-blue-600" strokeWidth={3} />
            </div>
            <div className="text-4xl font-black text-blue-600 mb-2">$3,700</div>
            <p className="text-slate-500 font-bold text-sm">Average savings per course</p>
          </div>

           {/* Card 2 */}
          <div className="bg-white rounded-[2rem] p-8 border-4 border-slate-100 shadow-[0_6px_0_0_rgba(241,245,249,1)] hover:-translate-y-1 transition-transform relative overflow-hidden">
             <div className="absolute top-0 right-0 bg-green-500/10 p-2 rounded-bl-2xl">
                <TrendingUp className="w-6 h-6 text-green-600" />
             </div>
            <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center mb-6">
                <TrendingUp className="w-7 h-7 text-green-600" strokeWidth={3} />
            </div>
            <div className="text-4xl font-black text-green-600 mb-2">635x</div>
            <p className="text-slate-500 font-bold text-sm">Return on your Pro subscription</p>
          </div>

           {/* Card 3 */}
          <div className="bg-white rounded-[2rem] p-8 border-4 border-slate-100 shadow-[0_6px_0_0_rgba(241,245,249,1)] hover:-translate-y-1 transition-transform">
            <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center mb-6">
                <CheckCircle className="w-7 h-7 text-purple-600" strokeWidth={3} />
            </div>
            <div className="text-4xl font-black text-purple-600 mb-2">$15K+</div>
            <p className="text-slate-500 font-bold text-sm">Typical 4-year savings</p>
          </div>
        </div>

        {/* Quick Math Box */}
        <div className="bg-white rounded-[2rem] p-8 md:p-12 border-4 border-slate-100 shadow-xl max-w-3xl mx-auto">
            <h3 className="text-2xl font-black text-slate-800 mb-8 flex items-center gap-3">
                <span className="bg-slate-100 p-2 rounded-xl">🧮</span> Quick Math
            </h3>
            <div className="space-y-4 text-base md:text-lg font-bold">
                 <div className="flex justify-between items-center text-slate-500">
                    <span>University cost per course:</span>
                    <span className="text-slate-800">~$4,500</span>
                 </div>
                 <div className="flex justify-between items-center text-slate-500">
                    <span>Community college cost per course:</span>
                    <span className="text-slate-800">~$800</span>
                 </div>
                 <div className="flex justify-between items-center bg-green-50 p-4 rounded-xl text-green-700 border-2 border-green-100">
                     <span>Your savings per course:</span>
                     <span className="font-black text-xl">~$3,700</span>
                 </div>
                  <div className="flex justify-between items-center text-slate-500 pt-4">
                    <span>Equivly Pro (annual):</span>
                    <span className="text-slate-800">$69.99/year</span>
                 </div>
                 <div className="flex justify-between items-center bg-slate-800 text-white p-6 rounded-2xl shadow-lg transform scale-105">
                     <span className="uppercase tracking-widest text-xs md:text-sm font-black">Net savings (1 course):</span>
                     <span className="font-black text-2xl md:text-3xl text-green-400">$3,630+</span>
                 </div>
            </div>
        </div>

      </div>
    </section>
  );
}
