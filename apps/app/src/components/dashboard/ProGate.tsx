"use client";

import { Lock, Crown, ArrowRight } from "lucide-react";
import { cn } from "@repo/ui";
import { useRouter } from "next/navigation";

interface ProGateProps {
    children: React.ReactNode;
    isLocked?: boolean;
    title?: string;
    description?: string;
    className?: string;
}

export default function ProGate({
    children,
    isLocked = false,
    title = "Unlock with Equivly Pro",
    description = "Get full access to course details, AI planning tools, and savings reports.",
    className,
}: ProGateProps) {
    const router = useRouter();

    if (!isLocked) return <>{children}</>;

    return (
        <div className={cn("relative rounded-2xl overflow-hidden", className)}>
            {/* Blurred content */}
            <div className="filter blur-[6px] pointer-events-none select-none" aria-hidden="true">
                {children}
            </div>

            {/* Overlay */}
            <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center p-6">
                <div className="bg-white rounded-[2rem] border-4 border-slate-100 shadow-2xl p-8 max-w-sm w-full text-center animate-fade-in-up">
                    {/* Icon */}
                    <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
                        <Lock className="w-7 h-7 text-primary" strokeWidth={2.5} />
                    </div>

                    {/* Text */}
                    <h3 className="text-xl font-black text-slate-800 mb-2">{title}</h3>
                    <p className="text-sm font-bold text-slate-500 leading-relaxed mb-6">{description}</p>

                    {/* CTA */}
                    <button onClick={() => router.push("/settings")} className="w-full h-12 rounded-2xl text-base font-extrabold bg-primary text-white hover:bg-primary/90 shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 group">
                        <Crown className="w-4 h-4" />
                        Upgrade to Pro
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>

                    {/* Pricing hint */}
                    <p className="text-xs font-bold text-slate-400 mt-3">
                        Starting at <span className="text-primary">$7.99 / 2 weeks</span>
                    </p>
                </div>
            </div>
        </div>
    );
}
