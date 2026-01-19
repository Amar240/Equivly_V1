"use client";

import { Button } from "@/components/ui/button";
import { useWaitlist } from "@/context/WaitlistContext";

interface PageHeroProps {
  badge: string;
  badgeColor?: "blue" | "purple" | "primary" | "green";
  title: React.ReactNode;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function PageHero({ 
  badge, 
  badgeColor = "blue", 
  title, 
  description, 
  actionLabel = "Start Your Journey",
  onAction
}: PageHeroProps) {
  const { openWaitlist } = useWaitlist();
  
  const handleAction = () => {
    if (onAction) {
        onAction();
    } else {
        openWaitlist();
    }
  };

  // Map simple color names to tailwind classes
  const colorMap = {
    blue: "bg-blue-100 text-blue-600",
    purple: "bg-purple-100 text-purple-600",
    primary: "bg-primary/10 text-primary",
    green: "bg-green-100 text-green-700",
  };

  return (
    <section className="py-24 px-4 bg-slate-50 border-b border-slate-200">
        <div className="container mx-auto max-w-4xl text-center">
             <div className={`inline-block px-6 py-2 rounded-full font-black text-sm mb-6 uppercase tracking-widest animate-in fade-in zoom-in duration-500 ${colorMap[badgeColor]}`}>
                {badge}
            </div>
            <h1 className="text-5xl md:text-7xl font-black text-slate-800 mb-8 tracking-tight">
                {title}
            </h1>
            <p className="text-xl md:text-2xl text-slate-500 max-w-2xl mx-auto font-bold leading-relaxed mb-10">
                {description}
            </p>
             <Button 
                className="h-14 px-8 text-lg rounded-2xl font-extrabold uppercase shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-1 transition-all"
                onClick={handleAction}
            >
                {actionLabel}
            </Button>
        </div>
      </section>
  );
}
