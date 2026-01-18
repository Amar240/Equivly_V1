"use client";

import { TrendingUp, RefreshCw, ArrowUpCircle, Gift } from "lucide-react";

export default function EarningsPotential() {
  const benefits = [
    {
      icon: RefreshCw,
      title: "Recurring Commission",
      description: "Earn 20% every billing cycle as long as your referral stays subscribed",
      color: "bg-blue-500",
      lightColor: "bg-blue-100"
    },
    {
      icon: ArrowUpCircle,
      title: "Upgrade Earnings",
      description: "When your referrals upgrade, you still earn 20% on the new amount",
      color: "bg-green-500",
      lightColor: "bg-green-100"
    },
    {
      icon: Gift,
      title: "Customer Discount",
      description: "Your referrals get 10% off their first year, making it easier to convert",
      color: "bg-purple-500",
      lightColor: "bg-purple-100"
    },
    {
      icon: TrendingUp,
      title: "No Earning Cap",
      description: "The more you share, the more you make. No limits on your commissions",
      color: "bg-orange-500",
      lightColor: "bg-orange-100"
    },
  ];

  return (
    <section className="py-20 px-4 bg-white">
      <div className="container mx-auto max-w-5xl">
        <div className="text-center mb-12">
          <div className="inline-block bg-green-100 text-green-700 px-4 py-1.5 rounded-full font-bold text-sm mb-6 uppercase tracking-wider">
             Revenue Share
          </div>
          <h2 className="text-3xl md:text-5xl font-extrabold text-slate-800 mb-6">
            Your Earning <span className="text-primary">Potential</span>
          </h2>
          <p className="text-xl text-slate-500 max-w-2xl mx-auto font-medium">
            Earn recurring commission for as long as your referrals stay subscribed—not just on their first purchase.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <div 
                key={index}
                className="bg-slate-50 border-2 border-slate-100 rounded-3xl p-8 hover:border-primary/20 hover:bg-primary/5 transition-all group"
              >
                <div className="flex items-start gap-6">
                  <div className={`w-14 h-14 ${benefit.lightColor} rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                    <Icon className={`w-7 h-7 text-white drop-shadow-sm`} strokeWidth={3} />
                  </div>
                  <div className="space-y-2 flex-1 pt-1">
                    <h3 className="text-xl font-extrabold text-slate-700">{benefit.title}</h3>
                    <p className="text-slate-500 font-medium leading-relaxed">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-slate-800 rounded-3xl p-8 md:p-12 text-center text-white relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-[url('/noise.png')] opacity-10" />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16">
            <div className="space-y-2">
              <div className="text-5xl md:text-6xl font-black text-green-400">20%</div>
              <div className="text-lg font-bold text-slate-300">Recurring Commission</div>
            </div>
            <div className="hidden md:block w-px h-24 bg-slate-600"></div>
            <div className="space-y-2">
              <div className="text-5xl md:text-6xl font-black text-purple-400">10%</div>
              <div className="text-lg font-bold text-slate-300">Customer Discount</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
