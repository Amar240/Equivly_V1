"use client";

import { useWaitlist } from "@/context/WaitlistContext";
import { Handshake } from "lucide-react";
import PartnerForm from "@/components/partners/PartnerForm";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export default function PartnerModal() {
  const { isPartnerOpen, closePartnerModal } = useWaitlist();

  return (
    <Dialog open={isPartnerOpen} onOpenChange={(open) => !open && closePartnerModal()}>
      <DialogContent className="sm:max-w-lg w-full bg-white p-0 rounded-[2.5rem] overflow-hidden border-none shadow-2xl">
        {/* Header */}
        <DialogHeader className="relative p-8 pb-0 text-center">
             <div className="w-16 h-16 bg-blue-100 rounded-3xl mx-auto flex items-center justify-center mb-6 shadow-sm transform -rotate-3">
                <Handshake className="w-8 h-8 text-blue-600" strokeWidth={3} />
            </div>
            
            <DialogTitle className="text-3xl font-black text-slate-800 mb-2 tracking-tight text-center">
                Become a Partner
            </DialogTitle>
            <DialogDescription className="text-slate-500 font-bold text-lg leading-relaxed text-center">
                Join our mission to make education transparent.
            </DialogDescription>
        </DialogHeader>

        {/* Scrollable Content Area */}
        <div className="p-8 max-h-[60vh] overflow-y-auto custom-scrollbar">
            <PartnerForm />
        </div>
        
        {/* Footer decoration */}
        <div className="h-2 bg-gradient-to-r from-blue-400 via-primary to-green-400" />
      </DialogContent>
    </Dialog>
  );
}
