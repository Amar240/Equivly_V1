"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { submitWaitlist } from "@/app/actions";
import { toast } from "sonner";
import { useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

// Initial state matching the action's State type
const initialState = {
  success: false,
  message: "",
};

function SubmitButton() {
  const { pending } = useFormStatus();
  
  return (
    <Button 
      type="submit" 
      disabled={pending}
      className={`h-12 px-8 text-base font-extrabold shadow-lg rounded-2xl uppercase tracking-wider transition-all
        ${pending ? 'opacity-80 cursor-not-allowed' : 'hover:scale-105 active:scale-95 shadow-primary/25 hover:shadow-primary/40'}
      `}
    >
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          JOINING...
        </>
      ) : (
        "JOIN WAITLIST"
      )}
    </Button>
  );
}

export default function WaitlistForm() {
    const [state, action] = useActionState(submitWaitlist, initialState);
    
    useEffect(() => {
        if (state?.success) {
            toast.success("Welcome aboard! 🚀", {
                description: state.message || "You've been added to the waitlist.",
            });
            const form = document.getElementById("waitlist-form") as HTMLFormElement;
            if (form) form.reset();
        } else if (state?.message && !state.success) {
            toast.error("Something went wrong", {
                description: state.message,
            });
        }
    }, [state]);

    return (
        <form id="waitlist-form" action={action} className="flex flex-col md:flex-row gap-4 w-full max-w-lg mx-auto md:mx-0">
             <div className="flex-1 relative">
                <Input 
                  id="waitlist-input"
                  name="email"
                  type="email" 
                  placeholder="Enter your email" 
                  className="h-12 rounded-2xl border-2 border-slate-200 bg-white px-4 text-lg outline-none placeholder:text-slate-400 focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10 transition-all font-bold text-slate-700 w-full"
                  required
                />
            </div>
            <SubmitButton />
        </form>
    );
}
