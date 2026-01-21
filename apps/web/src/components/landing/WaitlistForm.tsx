"use client";

import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2, Check, ChevronsUpDown } from "lucide-react";
import { submitWaitlist } from "@/app/actions";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { cn } from "@/lib/utils";
import schoolsData from "@/lib/top-schools.json";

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
      className={`h-12 w-full text-base font-extrabold shadow-lg rounded-2xl uppercase tracking-wider transition-all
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

interface WaitlistFormProps {
  defaultEmail?: string;
  className?: string; // Allow passing styles
}

export default function WaitlistForm({ defaultEmail, className }: WaitlistFormProps) {
  const [state, action] = useActionState(submitWaitlist, initialState);
  const [selectedRole, setSelectedRole] = useState<string>("");
  const [open, setOpen] = useState(false);
  const [schoolValue, setSchoolValue] = useState("");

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
    <form id="waitlist-form" action={action} className={`space-y-4 w-full ${className || ''}`}>
      <div className="space-y-2 text-left">
        <Label htmlFor="fullName" className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider">Full Name</Label>
        <Input
          id="fullName"
          name="fullName"
          type="text"
          placeholder="e.g. Alex Chen"
          className="h-12 rounded-2xl border-2 border-slate-200 bg-white px-4 text-base font-medium outline-none placeholder:text-slate-400 focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10 transition-all text-slate-700 w-full"
          required
        />
      </div>

      <div className="space-y-2 text-left">
        <Label htmlFor="email" className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider">Email Address</Label>
        <Input
          id="email"
          name="email"
          type="email"
          defaultValue={defaultEmail}
          placeholder="name@example.com"
          className="h-12 rounded-2xl border-2 border-slate-200 bg-white px-4 text-base font-medium outline-none placeholder:text-slate-400 focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10 transition-all text-slate-700 w-full"
          required
        />
      </div>

      <div className="space-y-2 text-left">
        <Label htmlFor="userType" className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider">I am a...</Label>
        <Select name="userType" onValueChange={setSelectedRole} required>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select your role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="College Student">College Student</SelectItem>
            <SelectItem value="High School Student">High School Student</SelectItem>
            <SelectItem value="Parent">Parent</SelectItem>
            <SelectItem value="Academic Advisor">Academic Advisor</SelectItem>
            <SelectItem value="Other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {selectedRole === "College Student" && (
        <div className="space-y-2 text-left animate-in fade-in slide-in-from-top-2 duration-300">
          <Label className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider">My School</Label>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={open}
                className="w-full h-12 justify-between rounded-2xl border-2 border-slate-200 bg-white px-4 text-base font-medium hover:bg-white text-slate-700"
              >
                {schoolValue
                  ? (schoolValue === "Other" ? "Other" : schoolsData.find((school) => school === schoolValue) || schoolValue)
                  : "Select your university..."}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 rounded-2xl border-2 border-slate-100 shadow-xl" align="start">
              <Command>
                <CommandInput placeholder="Search university..." className="h-11" />
                <CommandList>
                  <CommandEmpty className="py-2 px-2 text-center text-sm">
                    <p className="text-slate-500 mb-1">No school found.</p>
                    <button
                      className="text-primary font-bold hover:underline"
                      onClick={(e) => {
                        e.preventDefault();
                        setSchoolValue("Other");
                        setOpen(false);
                      }}
                    >
                      My school isn't listed
                    </button>
                  </CommandEmpty>
                  <CommandGroup>
                    {schoolsData.map((school) => (
                      <CommandItem
                        key={school}
                        value={school}
                        onSelect={(currentValue) => {
                          setSchoolValue(currentValue === schoolValue ? "" : currentValue);
                          setOpen(false);
                        }}
                        className="font-medium text-slate-700 cursor-pointer aria-selected:bg-slate-50 aria-selected:text-primary rounded-xl"
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            schoolValue === school ? "opacity-100" : "opacity-0"
                          )}
                        />
                        {school}
                      </CommandItem>
                    ))}
                    <CommandItem
                      value="Other"
                      keywords={["other", "not listed", "missing", "unknown", "none"]}
                      onSelect={() => {
                        setSchoolValue("Other");
                        setOpen(false);
                      }}
                      className="font-bold text-slate-600 cursor-pointer aria-selected:bg-slate-50 aria-selected:text-primary rounded-xl"
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          schoolValue === "Other" ? "opacity-100" : "opacity-0"
                        )}
                      />
                      My school isn't listed (Other)
                    </CommandItem>
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
          {/* Hidden input to submit the value */}
          <input type="hidden" name="school" value={schoolValue} />
        </div>
      )}

      {(selectedRole === "College Student" && schoolValue === "Other") && (
        <div className="space-y-2 text-left animate-in fade-in slide-in-from-top-2 duration-300">
          <Label htmlFor="otherSchool" className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider">Please specify school</Label>
          <Input
            id="otherSchool"
            name="otherSchool"
            placeholder="e.g. University of Example"
            className="h-12 rounded-2xl border-2 border-slate-200 bg-white px-4 text-base font-medium outline-none transition-all w-full focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
            required
          />
        </div>
      )}

      {selectedRole === "Other" && (
        <div className="space-y-2 text-left animate-in fade-in slide-in-from-top-2 duration-300">
          <Label htmlFor="otherUserType" className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider">Please specify</Label>
          <Input
            id="otherUserType"
            name="otherUserType"
            placeholder="e.g. Non-traditional Student"
            className="h-12 rounded-2xl border-2 border-slate-200 bg-white px-4 text-base font-medium outline-none transition-all w-full focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
            required
          />
        </div>
      )}

      <div className="pt-4">
        <SubmitButton />
      </div>
    </form>
  );
}
