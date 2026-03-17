"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@repo/ui";
import {
    LayoutDashboard,
    ArrowLeftRight,
    CalendarDays,
    Bookmark,
    Crown,
    Settings,
    LogOut,
    ChevronDown,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

const NAV_ITEMS = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/explore", label: "Explorer", icon: ArrowLeftRight },
    { href: "/planner", label: "Planner", icon: CalendarDays },
    { href: "/bookmarks", label: "Bookmarks", icon: Bookmark },
];

interface TopNavProps {
    userName?: string;
    userPlan?: "free" | "pro";
    userEmail?: string;
}

export default function TopNav({ userName = "Student", userPlan = "free", userEmail = "" }: TopNavProps) {
    const pathname = usePathname();
    const router = useRouter();
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close dropdown on outside click
    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Close dropdown on route change
    useEffect(() => {
        setDropdownOpen(false);
    }, [pathname]);

    async function handleSignOut() {
        const supabase = createClient();
        const { error } = await supabase.auth.signOut();
        if (error) {
            toast.error("Failed to sign out");
        } else {
            router.push("/login");
        }
    }

    return (
        <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-xl border-b-2 border-slate-100">
            <div className="max-w-7xl mx-auto flex items-center justify-between h-16 px-4 md:px-6">
                {/* Logo */}
                <Link href="/dashboard" className="shrink-0 group">
                    <Image
                        src="/logo.png"
                        alt="Equivly"
                        width={120}
                        height={32}
                        className="h-7 w-auto group-hover:opacity-80 transition-opacity"
                        priority
                    />
                </Link>

                {/* Center Nav — hidden on mobile (bottom tabs handle it) */}
                <nav className="hidden md:flex items-center gap-1 bg-slate-50/80 rounded-xl p-1 border border-slate-100">
                    {NAV_ITEMS.map((item) => {
                        const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all",
                                    isActive
                                        ? "bg-white text-primary shadow-sm border border-slate-100"
                                        : "text-slate-500 hover:text-slate-700 hover:bg-white/50"
                                )}
                            >
                                <Icon className="w-4 h-4" strokeWidth={isActive ? 2.5 : 2} />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* Right Side — Pro badge + User dropdown */}
                <div className="flex items-center gap-3">
                    {/* Pro Upgrade CTA (only for free users) */}
                    {userPlan === "free" && (
                        <button onClick={() => router.push("/settings?scroll=pricing")} className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/5 border border-primary/10 text-primary text-xs font-extrabold hover:bg-primary/10 transition-colors">
                            <Crown className="w-3.5 h-3.5" />
                            Upgrade
                        </button>
                    )}

                    {/* User Avatar + Dropdown */}
                    <div className="relative" ref={dropdownRef}>
                        <button
                            onClick={() => setDropdownOpen(!dropdownOpen)}
                            className={cn(
                                "flex items-center gap-2 px-2 py-1.5 rounded-xl transition-all",
                                dropdownOpen
                                    ? "bg-slate-100"
                                    : "hover:bg-slate-50"
                            )}
                        >
                            <div className="w-8 h-8 bg-gradient-to-br from-primary to-purple-400 rounded-lg flex items-center justify-center shadow-sm">
                                <span className="text-white font-black text-sm">{userName.charAt(0).toUpperCase()}</span>
                            </div>
                            <ChevronDown
                                className={cn(
                                    "w-3.5 h-3.5 text-slate-400 transition-transform hidden md:block",
                                    dropdownOpen && "rotate-180"
                                )}
                            />
                        </button>

                        {/* Dropdown Menu */}
                        {dropdownOpen && (
                            <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl border-2 border-slate-100 shadow-xl py-2 animate-fade-in-up z-50">
                                {/* User Info */}
                                <div className="px-4 py-3 border-b border-slate-50">
                                    <p className="text-sm font-bold text-slate-800 truncate">{userName}</p>
                                    {userEmail && (
                                        <p className="text-xs font-medium text-slate-400 truncate mt-0.5">
                                            {userEmail}
                                        </p>
                                    )}
                                    <p className={cn(
                                        "text-xs font-extrabold uppercase tracking-wider mt-1",
                                        userPlan === "pro" ? "text-primary" : "text-slate-400"
                                    )}>
                                        {userPlan === "pro" ? "Pro Plan" : "Free Plan"}
                                    </p>
                                </div>

                                {/* Menu Items */}
                                <div className="py-1">
                                    <Link
                                        href="/settings"
                                        className="flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors"
                                    >
                                        <Settings className="w-4 h-4 text-slate-400" />
                                        Settings
                                    </Link>

                                    {userPlan === "free" && (
                                        <button onClick={() => router.push("/settings?scroll=pricing")} className="flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-primary hover:bg-primary/5 transition-colors w-full text-left">
                                            <Crown className="w-4 h-4" />
                                            Upgrade to Pro
                                        </button>
                                    )}
                                </div>

                                <div className="border-t border-slate-50 pt-1">
                                    <button
                                        onClick={handleSignOut}
                                        className="flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-red-500 hover:bg-red-50 transition-colors w-full text-left"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        Sign Out
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}
