"use client";

import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { submitWaitlist } from "@/app/actions";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button 
      size="lg" 
      className="h-16 px-10 text-xl w-full sm:w-auto rounded-2xl shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all hover:-translate-y-1 disabled:opacity-50"
      disabled={pending}
    >
      {pending ? "Joining..." : "Join Waitlist"}
    </Button>
  );
}

export default function WaitlistForm() {
    const [state, formAction] = useActionState(submitWaitlist, {
        success: false,
        message: "",
    });

    useEffect(() => {
        if (state.message) {
            if (state.success) {
                toast.success(state.message);
            } else if (state.message !== "Please fix the errors below.") {
                toast.error(state.message);
            }
        }
    }, [state]);

    return (
        <form action={formAction} className="flex flex-col sm:flex-row gap-2 relative">
             <div className="w-full relative">
                <Input 
                    id="waitlist-input"
                    name="email"
                    placeholder="Enter your email address..." 
                    className={cn(
                        "h-16 text-xl border-2 focus-visible:ring-4 focus-visible:ring-primary/10 hover:border-primary/50 transition-colors rounded-2xl bg-slate-50 placeholder:text-slate-400 font-bold text-slate-700 px-6 shadow-inner",
                        state.errors?.email ? "border-red-500 bg-red-50" : "border-slate-200"
                    )}
                />
                {state.errors?.email && (
                    <p className="absolute -bottom-6 left-2 text-xs font-bold text-red-500">{state.errors.email[0]}</p>
                )}
            </div>
            <SubmitButton />
        </form>
    );
}
