"use client";

import { useWaitlist } from "@/context/WaitlistContext";
import WaitlistForm from "@/components/landing/WaitlistForm";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export default function WaitlistModal() {
  const { isOpen, closeWaitlist, prefilledEmail } = useWaitlist();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeWaitlist()}>
      <DialogContent className="sm:max-w-lg bg-white p-8 rounded-3xl border-2 border-slate-100 shadow-2xl">
        <DialogHeader className="text-center mb-8">
          <DialogTitle className="text-3xl font-black text-slate-800 mb-3">Join the Waitlist</DialogTitle>
          <DialogDescription className="text-slate-500 font-medium text-base">
            Be the first to know when we launch.
          </DialogDescription>
        </DialogHeader>
        <WaitlistForm defaultEmail={prefilledEmail} />
      </DialogContent>
    </Dialog>
  );
}
