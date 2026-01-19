"use client";

import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2, Check } from "lucide-react";
import { submitPartnerApplication, State } from "@/app/actions";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const initialState: State = {
  success: false,
  message: "",
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button 
      type="submit" 
      disabled={pending}
      className={cn(
        "w-full h-14 rounded-2xl text-lg font-extrabold uppercase tracking-wider transition-all",
        "bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-1 active:translate-y-0 disabled:opacity-70 disabled:hover:translate-y-0"
      )}
    >
      {pending ? (
        <>
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Submitting...
        </>
      ) : (
        "Apply to Partner"
      )}
    </Button>
  );
}

export default function PartnerForm({ className }: { className?: string }) {
  const [state, action] = useActionState(submitPartnerApplication, initialState);
  const [otherSelected, setOtherSelected] = useState(false);

  useEffect(() => {
    if (state.message) {
      if (state.success) {
        toast.success("Welcome aboard!", {
          description: state.message,
          duration: 5000,
        });
      } else {
        toast.error("Something went wrong", {
          description: state.message,
        });
      }
    }
  }, [state]);

  if (state.success) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center animate-in fade-in zoom-in duration-500">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <Check className="w-10 h-10 text-green-600" strokeWidth={4} />
        </div>
        <h3 className="text-2xl font-black text-slate-800 mb-2">Application Received!</h3>
        <p className="text-slate-500 font-bold max-w-xs mx-auto">
          Thanks for your interest in partnering with us. We'll review your application and be in touch soon!
        </p>
      </div>
    );
  }

  return (
    <form action={action} className={cn("space-y-4 w-full text-left", className)}>
        {/* Full Name */}
        <div className="space-y-2">
            <Label htmlFor="fullName" className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider">Full Name</Label>
            <Input 
                id="fullName"
                name="fullName"
                type="text" 
                placeholder="e.g. Jordan Lee" 
                className="h-12 rounded-2xl border-2 border-slate-200 bg-white px-4 text-base font-medium outline-none placeholder:text-slate-400 focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10 transition-all text-slate-700 w-full"
                required
            />
            {state?.errors?.fullName && (
                <p className="text-red-500 text-sm font-bold ml-1">{state.errors.fullName[0]}</p>
            )}
        </div>

        {/* Email */}
        <div className="space-y-2">
            <Label htmlFor="email" className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider">Email Address</Label>
            <Input 
                id="email"
                name="email"
                type="email" 
                placeholder="name@example.com" 
                className="h-12 rounded-2xl border-2 border-slate-200 bg-white px-4 text-base font-medium outline-none placeholder:text-slate-400 focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10 transition-all text-slate-700 w-full"
                required
            />
            {state?.errors?.email && (
                <p className="text-red-500 text-sm font-bold ml-1">{state.errors.email[0]}</p>
            )}
        </div>

        {/* Partner Roles (Multi-select via Checkboxes for simplicity) */}
        <div className="space-y-3">
            <Label className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider">I am a... (Select all that apply)</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                    "College Student",
                    "High School Student",
                    "Content Creator",
                    "Campus Org",
                    "Other"
                ].map((role) => (
                    <label key={role} className="flex items-center space-x-3 p-3 rounded-xl border-2 border-slate-100 hover:border-slate-200 hover:bg-slate-50 cursor-pointer transition-all has-[:checked]:border-primary/50 has-[:checked]:bg-primary/5">
                        <input 
                            type="checkbox" 
                            name="partnerRoles" 
                            value={role} 
                            onChange={(e) => {
                                if (role === "Other") {
                                    setOtherSelected(e.target.checked);
                                }
                            }}
                            className="w-5 h-5 rounded-md border-2 border-slate-300 text-primary focus:ring-primary/20"
                        />
                        <span className="font-bold text-slate-600 text-sm">{role}</span>
                    </label>
                ))}
            </div>
             {state?.errors?.partnerRoles && (
                <p className="text-red-500 text-sm font-bold ml-1">{state.errors.partnerRoles[0]}</p>
            )}

            {otherSelected && (
                <div className="pt-2 animate-in fade-in slide-in-from-top-2 duration-300">
                    <Label htmlFor="otherPartnerRole" className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider">Please specify</Label>
                    <Input 
                        id="otherPartnerRole"
                        name="otherPartnerRole"
                        placeholder="e.g. Education Consultant"
                        className="h-12 rounded-2xl border-2 border-slate-200 bg-white px-4 text-base font-medium outline-none transition-all w-full focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
                        required
                    />
                </div>
            )}
        </div>

        {/* Social Handles */}
        <div className="space-y-2 pt-2">
             <Label className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider">Social Handles (Optional)</Label>
             <div className="grid grid-cols-1 gap-3">
                <Input 
                    name="instagramHandle" 
                    placeholder="Instagram (e.g. @equivly)" 
                    className="h-12 rounded-xl border-2 border-slate-100 px-4 font-medium placeholder:text-slate-400 focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
                />
                <Input 
                    name="tiktokHandle" 
                    placeholder="TikTok" 
                    className="h-12 rounded-xl border-2 border-slate-100 px-4 font-medium placeholder:text-slate-400 focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
                />
                <Input 
                    name="linkedinHandle" 
                    placeholder="LinkedIn" 
                    className="h-12 rounded-xl border-2 border-slate-100 px-4 font-medium placeholder:text-slate-400 focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
                />
             </div>
        </div>

        <div className="pt-4">
            <SubmitButton />
        </div>
    </form>
  );
}
