"use client";

import { useState, useEffect, useTransition } from "react";
import { Button } from "@repo/ui";
import { Crown, Check, Loader2, X } from "lucide-react";
import { cn } from "@repo/ui";
import { toast } from "sonner";
import { PRICING_TIERS } from "@/lib/pricing";
import { createCheckoutSession } from "@/app/actions/stripe";

export function PricingModal({ isSupported = true }: { isSupported?: boolean }) {
  const [isVisible, setIsVisible] = useState(false);
  const [selectedTier, setSelectedTier] = useState<(typeof PRICING_TIERS)[number]["id"]>("semester");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    // Only show once per login session
    const hasShown = sessionStorage.getItem("pricing_modal_shown");
    if (!hasShown) {
      setIsVisible(true);
    }
  }, []);

  const handleClose = () => {
    sessionStorage.setItem("pricing_modal_shown", "true");
    setIsVisible(false);
  };

  const handleUpgrade = () => {
    sessionStorage.setItem("pricing_modal_shown", "true");
    startTransition(async () => {
      // The Stripe action requires the tier ID string, but typescript infers PRICING_TIERS type.
      await createCheckoutSession(selectedTier as any);
    });
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 p-4 sm:p-6 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl max-h-[90vh] sm:max-h-[85vh] bg-white rounded-[2rem] sm:rounded-[2.5rem] shadow-2xl overflow-y-auto border-4 border-slate-100 flex flex-col md:flex-row animate-in zoom-in-95 duration-300">

        {/* Left Side: Value Prop */}
        <div className="bg-gradient-to-br from-primary/5 to-primary/10 p-6 sm:p-8 md:p-12 md:w-5/12 flex flex-col justify-center border-b-2 md:border-b-0 md:border-r-2 border-slate-100 shrink-0">
          <div className="w-12 h-12 md:w-16 md:h-16 bg-white rounded-2xl md:rounded-3xl flex items-center justify-center mb-5 md:mb-8 shadow-sm">
            <Crown className="w-6 h-6 md:w-8 md:h-8 text-primary" />
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-800 mb-3 md:mb-4 leading-tight">
            Unlock Full Access
          </h2>
          <p className="text-sm md:text-base font-bold text-slate-500 mb-6 md:mb-10 leading-relaxed">
            Get instant access to transfer data, automated planning, and guaranteed accuracy.
          </p>
          <ul className="space-y-3 sm:space-y-4 md:space-y-5">
            {[
              "View exact credit transfers",
              "Unlimited school saves"
            ].map((feature, i) => (
              <li key={i} className="flex items-start gap-3 md:gap-4">
                <div className="w-5 h-5 md:w-6 md:h-6 rounded-full bg-green-100 flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3 h-3 md:w-3.5 md:h-3.5 text-green-600 border-[2.5px] md:border-[3px] border-green-600 rounded-full p-[1px]" strokeWidth={5} />
                </div>
                <span className="text-slate-700 font-bold text-sm md:text-base">{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Side: Options */}
        <div className="p-6 sm:p-8 md:p-12 md:w-7/12 flex flex-col">
          <div className="flex justify-between items-center mb-6 md:mb-10 shrink-0">
            <h3 className="text-xs md:text-sm font-black text-slate-400 uppercase tracking-widest">
              Choose your plan
            </h3>
            <button
              onClick={handleClose}
              className="text-slate-400 hover:text-slate-600 transition-colors w-8 h-8 md:w-10 md:h-10 flex items-center justify-center bg-slate-50 hover:bg-slate-100 rounded-full shrink-0 ml-4"
            >
              <X className="w-4 h-4 md:w-5 md:h-5" />
            </button>
          </div>

          <div className="space-y-3 md:space-y-4 mb-6 md:mb-10 flex-1">
            {PRICING_TIERS.map((tier) => (
              <button
                key={tier.id}
                onClick={() => setSelectedTier(tier.id)}
                className={cn(
                  "relative w-full rounded-[1.25rem] md:rounded-[1.5rem] border-2 p-4 md:p-5 text-left transition-all flex items-center justify-between",
                  selectedTier === tier.id
                    ? "border-primary bg-primary/5 shadow-md shadow-primary/10 scale-[1.02]"
                    : "border-slate-200 bg-white hover:border-slate-300"
                )}
              >
                <div>
                  <div className="flex items-center gap-2 md:gap-3 mb-1">
                    <p className="text-sm md:text-base font-black text-slate-800 tracking-tight">{tier.label}</p>
                    {tier.badge && (
                      <span className="px-2 md:px-3 py-0.5 md:py-1 rounded-md md:rounded-lg bg-primary/10 text-primary text-[10px] md:text-xs font-black uppercase tracking-wide">
                        {tier.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-xl md:text-2xl font-black text-primary flex items-baseline">
                    {tier.price}
                    <span className="text-xs md:text-sm font-bold text-slate-400 ml-1">{tier.period}</span>
                  </p>
                </div>

                <div className={cn(
                  "w-5 h-5 md:w-6 md:h-6 rounded-full border-[2.5px] md:border-[3px] flex items-center justify-center shrink-0 transition-colors shadow-sm ml-2",
                  selectedTier === tier.id ? "border-primary bg-primary" : "border-slate-300"
                )}>
                  {selectedTier === tier.id && <Check className="w-3 h-3 md:w-3.5 md:h-3.5 text-white" strokeWidth={5} />}
                </div>
              </button>
            ))}
          </div>

          <div className="space-y-3 md:space-y-4 mt-auto shrink-0">
            <Button
              onClick={handleUpgrade}
              disabled={isPending || !isSupported}
              className="w-full h-14 md:h-16 rounded-xl md:rounded-2xl font-extrabold text-lg md:text-xl shadow-xl shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-1 transition-all text-white bg-primary hover:bg-primary/90 flex items-center justify-center group disabled:opacity-50 disabled:hover:translate-y-0 disabled:shadow-none"
            >
              {isPending ? (
                <Loader2 className="w-5 h-5 md:w-6 md:h-6 animate-spin mr-2 md:mr-3" />
              ) : (
                <Crown className="w-5 h-5 md:w-6 md:h-6 mr-2 md:mr-3 group-hover:scale-110 transition-transform" />
              )}
              {isSupported ? "Unlock Pro Access" : "Unavailable for your school"}
            </Button>
            {!isSupported && (
              <p className="text-center text-xs md:text-sm text-amber-600 font-bold mt-2">
                Your school is not yet supported for transfer equivalencies.
              </p>
            )}
            <button
              onClick={handleClose}
              className="w-full h-10 md:h-12 rounded-lg md:rounded-xl font-bold text-sm md:text-base text-slate-400 hover:text-slate-700 transition-colors mt-2"
            >
              Continue with Free
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
