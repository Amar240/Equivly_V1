"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useWaitlist } from "@/context/WaitlistContext";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { openWaitlist } = useWaitlist();

  return (
    <nav className="fixed top-4 left-0 right-0 z-50 flex justify-center px-4">
      <div className="bg-white/90 backdrop-blur-xl border-[3px] border-slate-100 rounded-[2rem] shadow-xl shadow-slate-200/50 w-full max-w-5xl h-[4.5rem] flex items-center justify-between px-6 transition-all duration-300 hover:shadow-2xl hover:scale-[1.002]">
        
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 transition-transform hover:scale-105 active:scale-95">
          <div className="relative w-28 h-8">
            <Image 
              src="/logo.png" 
              alt="Equivly" 
              fill
              className="object-contain object-left"
              priority
            />
          </div>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1">
          {[
            { name: "How it Works", href: "/how-it-works" },
            { name: "Use Cases", href: "/use-cases" },
            { name: "Pricing", href: "/pricing" },
            { name: "About", href: "/about" }
          ].map((item) => (
             <Link 
                key={item.name}
                href={item.href} 
                className="px-4 py-2 rounded-xl text-sm font-extrabold text-slate-500 hover:text-primary hover:bg-slate-50 transition-all uppercase tracking-wide"
             >
                {item.name}
            </Link>
          ))}
          
          <div className="flex items-center gap-3 ml-4 pl-4 border-l-2 border-slate-100">
            <Link 
                href="/partners" 
                className="px-5 py-2.5 rounded-xl text-sm font-extrabold text-slate-400 hover:text-primary hover:bg-primary/5 transition-all uppercase tracking-wide"
            >
              Partners
            </Link>
            <Button 
              className="rounded-xl px-6 font-extrabold text-xs tracking-wider h-10 shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all uppercase"
              onClick={() => openWaitlist()}
            >
              JOIN WAITLIST
            </Button>
          </div>
        </div>

        {/* Mobile Menu Button */}
        <button 
          className="md:hidden p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-colors relative z-50"
          onClick={() => setIsOpen(!isOpen)}
        >
          <span className="sr-only">Open menu</span>
          {isOpen ? (
             <X className="w-6 h-6" strokeWidth={3} />
          ) : (
             <Menu className="w-6 h-6" strokeWidth={3} />
          )}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {isOpen && (
        <div className="absolute top-20 left-4 right-4 bg-white rounded-3xl p-6 shadow-2xl border-4 border-slate-100 flex flex-col gap-4 animate-in fade-in slide-in-from-top-4 md:hidden z-40">
           {[
            { name: "How it Works", href: "/how-it-works" },
            { name: "Use Cases", href: "/use-cases" },
            { name: "Pricing", href: "/pricing" },
            { name: "About", href: "/about" }
          ].map((item) => (
              <Link 
                key={item.name}
                href={item.href} 
                className="px-4 py-3 rounded-2xl text-lg font-extrabold text-slate-500 hover:text-primary hover:bg-slate-50 transition-all uppercase tracking-wide text-center"
                onClick={() => setIsOpen(false)}
              >
                {item.name}
            </Link>
          ))}
          <hr className="border-slate-100" />
          <Link 
                href="/partners" 
                className="px-4 py-3 rounded-2xl text-lg font-extrabold text-slate-500 hover:text-primary hover:bg-slate-50 transition-all uppercase tracking-wide text-center"
                onClick={() => setIsOpen(false)}
            >
              Partners
          </Link>
          <Button 
              size="lg"
              className="w-full rounded-2xl text-base font-extrabold shadow-lg uppercase"
              onClick={() => {
                setIsOpen(false);
                openWaitlist();
              }}
            >
              JOIN WAITLIST
            </Button>
        </div>
      )}
    </nav>
  );
}
