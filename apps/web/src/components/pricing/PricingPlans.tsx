"use client";

import { useWaitlist } from "@/context/WaitlistContext";
import { Button } from "@/components/ui/button";
import { Check, Star, Users } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function PricingPlans() {
  const { openWaitlist } = useWaitlist();

  const freeFeatures = [
    "Unlimited Course Searches",
    "View Potential Savings",
    "Upload & Save Courses",
    "Plan Semesters"
  ];

  const proFeatures = [
    "View Transferable Credits",
    "Track Academic Progress",
    "Step-by-Step Credit Transfer Guide",
    "Credit Verification",
    "AI Academic Advisor (24/7)",
    "AI Strategy Planning",
    "Downloadable Savings Report",
    "Shareable Degree Plan"
  ];

  return (
    <section className="py-20 px-4 bg-white">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-extrabold text-slate-800 mb-4">Choose Your Plan</h2>
          <p className="text-xl text-slate-500 font-bold">Start free and upgrade when you're ready.</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Free Plan */}
          <div className="bg-white rounded-[2.5rem] p-8 md:p-10 border-4 border-slate-100 shadow-xl hover:-translate-y-1 transition-transform">
            <h3 className="text-2xl font-black text-slate-800 mb-2">FREE</h3>
            <p className="text-slate-500 font-bold mb-8">Get started at no cost</p>
            
            <div className="mb-8 text-center bg-slate-50 rounded-2xl p-6 border-2 border-slate-100">
              <span className="text-6xl font-black text-slate-800">$0</span>
              <span className="text-xl font-bold text-slate-400">/mo</span>
              <p className="text-slate-400 font-bold uppercase tracking-wider text-sm mt-2">forever</p>
            </div>
            
            <ul className="space-y-4 mb-10">
              {freeFeatures.map((feature, i) => (
                <li key={i} className="flex items-start gap-4">
                  <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4 text-slate-400" strokeWidth={4} />
                  </div>
                  <span className="text-slate-600 font-bold text-sm leading-tight pt-1">{feature}</span>
                </li>
              ))}
            </ul>
            
            <Button 
                variant="outline"
                className="w-full h-14 rounded-2xl text-lg font-extrabold border-2 border-slate-200 text-slate-500 hover:text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                onClick={() => openWaitlist()}
            >
              Get Started
            </Button>
          </div>

          {/* Pro Plan */}
          <div className="bg-white rounded-[2.5rem] p-8 md:p-10 border-4 border-primary shadow-[0_20px_50px_-12px_rgba(var(--primary-rgb),0.2)] relative overflow-hidden transform hover:-translate-y-1 transition-transform">
             <div className="absolute top-0 inset-x-0 h-2 bg-primary" />
             
            <h3 className="text-2xl font-black text-primary mb-2">EQUIVLY PRO</h3>
            <p className="text-slate-500 font-bold mb-8">Full access to all features</p>

            <Tabs defaultValue="semester" className="mb-8">
              <TabsList className="grid w-full grid-cols-3 bg-slate-100 p-1 rounded-xl h-12">
                <TabsTrigger value="monthly" className="rounded-lg font-bold data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">Monthly</TabsTrigger>
                <TabsTrigger value="semester" className="rounded-lg font-bold data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">Semester</TabsTrigger>
                <TabsTrigger value="annual" className="rounded-lg font-bold data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">Annual</TabsTrigger>
              </TabsList>
              
              <div className="mt-8 bg-primary/5 rounded-2xl p-6 border-2 border-primary/10 text-center">
                <TabsContent value="monthly" className="mt-0">
                  <div className="mb-2">
                    <span className="text-6xl font-black text-primary">$9.99</span>
                    <p className="text-primary/60 font-bold text-lg">per month</p>
                  </div>
                </TabsContent>
                
                <TabsContent value="semester" className="mt-0">
                  <div className="inline-flex items-center gap-1.5 bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-black mb-4 uppercase tracking-wider">
                    <Star className="w-3 h-3 fill-current" /> Save 33%
                  </div>
                  <div>
                    <span className="text-6xl font-black text-primary">$29.99</span>
                    <p className="text-primary/60 font-bold text-lg">for 4 months</p>
                  </div>
                  <p className="text-sm font-bold text-slate-400 mt-2">Effective: $7.50/mo</p>
                </TabsContent>
                
                <TabsContent value="annual" className="mt-0">
                  <div className="inline-flex items-center gap-1.5 bg-purple-100 text-purple-600 px-3 py-1 rounded-full text-xs font-black mb-4 uppercase tracking-wider">
                    <Users className="w-3 h-3 fill-current" /> Save 55%
                  </div>
                  <div>
                    <span className="text-6xl font-black text-primary">$69.99</span>
                    <p className="text-primary/60 font-bold text-lg">per year</p>
                  </div>
                  <p className="text-sm font-bold text-slate-400 mt-2">Effective: $5.83/mo</p>
                </TabsContent>
              </div>
            </Tabs>

            <Button 
                className="w-full h-14 rounded-2xl text-lg font-extrabold shadow-lg shadow-primary/25 hover:shadow-primary/40 uppercase mb-8"
                onClick={() => openWaitlist()}
            >
              Unlock Pro Access
            </Button>
            
            <div className="border-t-2 border-slate-100 pt-8">
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Everything in Free, plus:</p>
              <ul className="space-y-3">
                {proFeatures.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 text-primary" strokeWidth={4} />
                    </div>
                    <span className="text-slate-700 font-bold text-sm leading-tight">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
