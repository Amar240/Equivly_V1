"use client";

import { Button } from "@repo/ui";

import Link from "next/link";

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
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-slate-800 mb-8 tracking-tight">
          {title}
        </h1>
        <p className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto font-bold leading-relaxed mb-10">
          {description}
        </p>
        {onAction ? (
          <Button
            className="h-12 sm:h-14 px-6 sm:px-8 text-base sm:text-lg rounded-xl sm:rounded-2xl font-extrabold uppercase shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-1 transition-all"
            onClick={onAction}
          >
            {actionLabel}
          </Button>
        ) : (
          <Link
            href={`${process.env.NEXT_PUBLIC_APP_URL}/register`}
            className="inline-flex items-center justify-center h-12 sm:h-14 px-6 sm:px-8 text-base sm:text-lg rounded-xl sm:rounded-2xl font-extrabold uppercase shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-1 transition-all bg-primary text-primary-foreground border-b-4 border-b-primary/60 hover:bg-primary/90 active:border-b-0"
          >
            {actionLabel}
          </Link>
        )}
      </div>
    </section>
  );
}
