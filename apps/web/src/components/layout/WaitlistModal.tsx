"use client";

import { useWaitlist } from "@/context/WaitlistContext";
import WaitlistForm from "@/components/landing/WaitlistForm";
import { X } from "lucide-react";
import { useEffect } from "react";

export default function WaitlistModal() {
  const { isOpen, closeWaitlist } = useWaitlist();

  // Handle escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeWaitlist();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleEsc);
      // Prevent body scroll
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, closeWaitlist]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={closeWaitlist}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-3xl w-full max-w-lg p-8 shadow-2xl animate-in zoom-in-95 duration-200 border-2 border-slate-100">
        <button 
          onClick={closeWaitlist}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="text-center mb-8">
            <h2 className="text-3xl font-black text-slate-800 mb-3">Join the Waitlist</h2>
            <p className="text-slate-500 font-medium">
                Be the first to know when we launch.
            </p>
        </div>

        <WaitlistForm />
      </div>
    </div>
  );
}
