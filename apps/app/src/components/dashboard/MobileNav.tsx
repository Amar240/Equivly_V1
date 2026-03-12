"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@repo/ui";
import {
    LayoutDashboard,
    ArrowLeftRight,
    CalendarDays,
    Bookmark,
    Settings,
} from "lucide-react";

const NAV_ITEMS = [
    { href: "/dashboard", label: "Home", icon: LayoutDashboard },
    { href: "/explore", label: "Explore", icon: ArrowLeftRight },
    { href: "/planner", label: "Planner", icon: CalendarDays },
    { href: "/bookmarks", label: "Saved", icon: Bookmark },
    { href: "/settings", label: "Settings", icon: Settings },
];

export default function MobileNav() {
    const pathname = usePathname();

    return (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-t-2 border-slate-100 safe-area-inset">
            <div className="flex items-center justify-around h-16 px-2">
                {NAV_ITEMS.map((item) => {
                    const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all min-w-[56px]",
                                isActive
                                    ? "text-primary"
                                    : "text-slate-400 active:text-slate-600"
                            )}
                        >
                            <Icon
                                className={cn(
                                    "w-5 h-5 transition-transform",
                                    isActive && "scale-110"
                                )}
                                strokeWidth={isActive ? 2.5 : 2}
                            />
                            <span className={cn(
                                "text-[10px] tracking-wide",
                                isActive ? "font-extrabold" : "font-bold"
                            )}>
                                {item.label}
                            </span>
                            {isActive && (
                                <span className="absolute -top-0.5 w-8 h-1 bg-primary rounded-full block" />
                            )}
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
