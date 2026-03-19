"use client";

import { useState, useTransition, useEffect } from "react";
import {
  Button,
  Input,
  Label,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@repo/ui";
import { toast } from "sonner";
import { updateOnboardingProfile } from "@/app/onboarding/actions";
import { SchoolSearch, type SchoolValue, EMPTY_SCHOOL } from "@/components/shared/school-search";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@repo/ui";

// --- Constants ---
const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "DC", "FL", "GA",
  "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
  "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
  "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
];

// --- Main Form ---

export function OnboardingForm() {
  const [step, setStep] = useState(1);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const [formData, setFormData] = useState({
    full_name: "",
    home_state: "",
    current_college: { ...EMPTY_SCHOOL } as SchoolValue,
    major: "",
    graduation_date: "",
  });

  const updateField = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleNext = async () => {
    if (step === 1) {
      if (!formData.full_name.trim() || formData.full_name.trim().length < 2) {
        toast.error("Please enter your name");
        return;
      }
      if (!formData.home_state) {
        toast.error("Please select your home state");
        return;
      }
      startTransition(async () => {
        const result = await updateOnboardingProfile(1, {
          full_name: formData.full_name.trim(),
          home_state: formData.home_state,
        });
        if (result?.error) {
          toast.error(typeof result.error === "string" ? result.error : "Something went wrong");
          return;
        }
        setStep(2);
      });
      return;
    }

    if (step === 2) {
      if (!formData.current_college.name) {
        toast.error("Please select your university");
        return;
      }
      const [gradYear, gradMonth] = (formData.graduation_date || "").split("-");
      if (!gradYear || !gradMonth || gradYear.startsWith("-") || gradMonth.startsWith("-")) {
        toast.error("Please select your expected graduation month and year");
        return;
      }
      startTransition(async () => {
        const cleanDate = formData.graduation_date
          ? `${formData.graduation_date}-01`
          : null;

        const result = await updateOnboardingProfile(2, {
          graduation_date: cleanDate,
          major: formData.major || null,
          current_school_id: formData.current_college.id,
          unmatched_current_school_name: formData.current_college.id
            ? null
            : formData.current_college.name,
          target_school_id: formData.current_college.id,
          unmatched_target_school_name: formData.current_college.id
            ? null
            : formData.current_college.name,
        });
        if (result?.error) {
          toast.error(typeof result.error === "string" ? result.error : "Something went wrong");
          return;
        }
        router.push("/dashboard");
      });
    }
  };

  return (
    <Card className="w-full shadow-xl border-4 border-slate-100 rounded-[2.5rem] overflow-hidden">
      <CardHeader>
        <div className="flex justify-between items-center mb-4">
          <div className="flex space-x-2">
            {[1, 2].map((i) => (
              <div
                key={i}
                className={cn(
                  "h-2 w-8 rounded-full transition-colors",
                  step >= i ? "bg-primary" : "bg-slate-200"
                )}
              />
            ))}
          </div>
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Step {step} of 2
          </span>
        </div>
        <CardTitle className="text-2xl">
          {step === 1 && "Let's get started"}
          {step === 2 && "Tell us about your studies"}
        </CardTitle>
        <CardDescription>
          {step === 1 && "Just the basics to get your account set up."}
          {step === 2 && "This helps us show you relevant equivalencies."}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6 min-h-[300px]">
        {/* STEP 1: NAME + STATE */}
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="space-y-2">
              <Label className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider">
                Full Name
              </Label>
              <Input
                placeholder="Jane Doe"
                value={formData.full_name}
                onChange={(e) => updateField("full_name", e.target.value)}
                autoFocus
                className="h-14 px-5 text-xl rounded-2xl border-2 border-slate-200 bg-white font-medium focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10 transition-all placeholder:text-slate-300"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider">
                Home State
              </Label>
              <Select
                value={formData.home_state}
                onValueChange={(v) => updateField("home_state", v)}
              >
                <SelectTrigger className="h-14 rounded-2xl border-2 border-slate-200 bg-white px-4 text-lg font-medium outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary/50 text-slate-700">
                  <SelectValue placeholder="Select your state" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="INTL">International Student</SelectItem>
                  {US_STATES.map((state) => (
                    <SelectItem key={state} value={state}>{state}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground ml-1">
                Used to calculate in-state tuition savings.
              </p>
            </div>
          </div>
        )}

        {/* STEP 2: UNIVERSITY + MAJOR + GRAD DATE */}
        {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <SchoolSearch
              label="Your University"
              placeholder="Where do you currently go?"
              value={formData.current_college}
              onSelect={(s) => updateField("current_college", s)}
            />

            <div className="space-y-2">
              <Label className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider">
                Major (Optional)
              </Label>
              <Input
                placeholder="e.g. Computer Science"
                value={formData.major}
                onChange={(e) => updateField("major", e.target.value)}
                className="h-14 rounded-2xl border-2 border-slate-200 bg-white px-4 text-lg font-medium outline-none placeholder:text-slate-400 focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10 transition-all text-slate-700"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider">
                Expected Graduation
              </Label>
              <div className="grid grid-cols-2 gap-3">
                <Select
                  value={formData.graduation_date ? formData.graduation_date.split("-")[1] : ""}
                  onValueChange={(month) => {
                    const year = formData.graduation_date ? formData.graduation_date.split("-")[0] : "";
                    if (year) updateField("graduation_date", `${year}-${month}`);
                    else updateField("graduation_date", `-${month}`);
                  }}
                >
                  <SelectTrigger className="h-14 rounded-2xl border-2 border-slate-200 bg-white px-4 text-base font-medium outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary/50 text-slate-700">
                    <SelectValue placeholder="Month" />
                  </SelectTrigger>
                  <SelectContent>
                    {[
                      ["01", "January"], ["02", "February"], ["03", "March"],
                      ["04", "April"], ["05", "May"], ["06", "June"],
                      ["07", "July"], ["08", "August"], ["09", "September"],
                      ["10", "October"], ["11", "November"], ["12", "December"],
                    ].map(([val, label]) => (
                      <SelectItem key={val} value={val}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={formData.graduation_date ? formData.graduation_date.split("-")[0] : ""}
                  onValueChange={(year) => {
                    const month = formData.graduation_date ? formData.graduation_date.split("-")[1] : "";
                    if (month) updateField("graduation_date", `${year}-${month}`);
                    else updateField("graduation_date", `${year}-`);
                  }}
                >
                  <SelectTrigger className="h-14 rounded-2xl border-2 border-slate-200 bg-white px-4 text-base font-medium outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary/50 text-slate-700">
                    <SelectValue placeholder="Year" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 9 }, (_, i) => String(new Date().getFullYear() + i)).map((year) => (
                      <SelectItem key={year} value={year}>{year}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex gap-3">
        {step > 1 && (
          <Button
            variant="outline"
            className="h-14 rounded-2xl text-lg font-extrabold border-2 border-slate-200 hover:bg-slate-50 transition-all"
            onClick={() => setStep((s) => s - 1)}
            disabled={isPending}
          >
            Back
          </Button>
        )}
        <Button
          className="flex-1 h-14 rounded-2xl text-lg font-extrabold uppercase tracking-wider transition-all bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-1 active:translate-y-0 disabled:opacity-70 disabled:hover:translate-y-0"
          onClick={handleNext}
          disabled={isPending}
        >
          {isPending && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
          {step === 2 ? "Get Started" : "Continue"}
        </Button>
      </CardFooter>
    </Card>
  );
}
