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
  RadioGroup,
  RadioGroupItem,
  Checkbox,
  Command,
  CommandEmpty,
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
import { searchSchools, type SchoolSearchResult } from "@/app/actions/schools";
import { requestSchoolSupport } from "@/app/actions/demand";
import { Loader2, Check, ChevronsUpDown, AlertTriangle, Bell } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@repo/ui";
import * as z from "zod";

// --- Constants ---
const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
  "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
  "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
  "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
];

const INTENTS = [
  "Save money on credits",
  "Graduate faster",
  "Plan summer or winter courses",
  "Understand transfer rules",
  "Just exploring",
];

// --- Schemas ---
const step1Schema = z.object({
  full_name: z.string().min(2, "Name is required"),
  home_state: z.string().length(2, "Please select a state"),
});

// --- School Value Type ---
interface SchoolValue {
  id: string | null;
  name: string | null;
  is_supported: boolean;
}

const EMPTY_SCHOOL: SchoolValue = { id: null, name: null, is_supported: false };

// --- SchoolSearch Component ---
function SchoolSearch({
  label,
  value,
  onSelect,
  placeholder = "Search for a school...",
  requireSupported = false,
}: {
  label: string;
  value: SchoolValue;
  onSelect: (school: SchoolValue) => void;
  placeholder?: string;
  requireSupported?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SchoolSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [waitlistPending, setWaitlistPending] = useState(false);
  const [waitlistDone, setWaitlistDone] = useState(false);

  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      const data = await searchSchools(query);
      setResults(data);
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  // Reset waitlist state when school changes
  useEffect(() => {
    setWaitlistDone(false);
  }, [value.id, value.name]);

  const handleSelect = (school: SchoolSearchResult) => {
    onSelect({ id: school.id, name: school.name, is_supported: school.is_supported });
    setOpen(false);
    setQuery("");
  };

  const handleJoinWaitlist = async () => {
    if (!value.name) return;
    setWaitlistPending(true);
    const result = await requestSchoolSupport(value.id, value.name);
    setWaitlistPending(false);
    if (result.success) {
      setWaitlistDone(true);
      toast.success("You're on the waitlist! We'll notify you when we add this school.");
    } else {
      toast.error("Something went wrong. Please try again.");
    }
  };

  const showUnsupportedWarning = value.name && !value.is_supported;

  return (
    <div className="space-y-3">
      <Label className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider">{label}</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between h-14 rounded-2xl border-2 border-slate-200 bg-white px-4 text-lg font-medium outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary/50 text-slate-700 text-left"
          >
            {value.name ? (
              <span className="truncate">{value.name}</span>
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[350px] p-0" align="start">
          <Command>
            <CommandInput
              placeholder="Search by name..."
              value={query}
              onValueChange={(v) => {
                setQuery(v);
                if (v === "") setResults([]);
              }}
            />
            <CommandList>
              {loading && (
                <div className="p-4 text-sm text-center text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin inline mr-2" />
                  Searching...
                </div>
              )}

              {!loading && results.length === 0 && query.length >= 2 && (
                <div className="p-2">
                  <p className="text-sm text-muted-foreground p-2">No results found.</p>
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-primary"
                    onClick={() => {
                      onSelect({ id: null, name: query, is_supported: false });
                      setOpen(false);
                    }}
                  >
                    Use &quot;{query}&quot;
                  </Button>
                </div>
              )}

              <CommandGroup>
                {results.map((school) => (
                  <CommandItem
                    key={school.id}
                    value={school.name}
                    onSelect={() => handleSelect(school)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value.id === school.id ? "opacity-100" : "opacity-0"
                      )}
                    />
                    <div className="flex flex-col flex-1">
                      <div className="flex items-center gap-2">
                        <span>{school.name}</span>
                        {school.is_supported && (
                          <span className="text-[10px] font-black text-green-600 bg-green-50 px-1.5 py-0.5 rounded-md uppercase">
                            Supported
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {school.city}, {school.state}
                      </span>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {/* Unsupported School Warning */}
      {showUnsupportedWarning && (
        <div className="flex items-start gap-3 p-3 rounded-xl bg-amber-50 border-2 border-amber-100">
          <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-bold text-amber-700">
              We don&apos;t have transfer data for this school yet.
            </p>
            <p className="text-xs text-amber-600 mt-1">
              You can still continue, but equivalency features won&apos;t be available until we add it.
            </p>
            {!waitlistDone ? (
              <button
                onClick={handleJoinWaitlist}
                disabled={waitlistPending}
                className="flex items-center gap-1.5 mt-2 text-xs font-extrabold text-primary hover:text-primary/80 transition-colors disabled:opacity-50"
              >
                {waitlistPending ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Bell className="w-3 h-3" />
                )}
                Notify me when it&apos;s available
              </button>
            ) : (
              <p className="text-xs font-bold text-green-600 mt-2 flex items-center gap-1.5">
                <Check className="w-3 h-3" />
                You&apos;re on the waitlist!
              </p>
            )}
          </div>
        </div>
      )}

      {/* Supported confirmation */}
      {value.name && value.is_supported && (
        <p className="text-xs font-bold text-green-600 flex items-center gap-1.5 ml-1">
          <Check className="w-3.5 h-3.5" />
          This school is supported — full equivalency data available.
        </p>
      )}
    </div>
  );
}

// --- Main Form ---

export function OnboardingForm() {
  const [step, setStep] = useState(1);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  // Unified State
  const [formData, setFormData] = useState({
    full_name: "",
    home_state: "",
    student_type: "COLLEGE" as "HIGH_SCHOOL" | "COLLEGE",
    use_case: null as "SAVE_MONEY" | "TRANSFER" | "EXPLORE" | null,
    current_college: { ...EMPTY_SCHOOL } as SchoolValue,
    target_college: { ...EMPTY_SCHOOL } as SchoolValue,
    major: "",
    graduation_date: "",
    intents: [] as string[],
  });

  const updateField = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Auto-set use_case for high school
  useEffect(() => {
    if (formData.student_type === "HIGH_SCHOOL") {
      updateField("use_case", "EXPLORE");
    } else if (formData.use_case === "EXPLORE") {
      updateField("use_case", null);
    }
  }, [formData.student_type]);

  const handleNext = async () => {
    // Validate Step 1
    if (step === 1) {
      const res = step1Schema.safeParse(formData);
      if (!res.success) {
        toast.error(res.error.errors[0].message);
        return;
      }
    }

    // Validate Step 2
    if (step === 2) {
      const [gradYear, gradMonth] = (formData.graduation_date || "").split("-");
      if (!gradYear || !gradMonth || gradYear.startsWith("-") || gradMonth.startsWith("-")) {
        toast.error("Please select your expected graduation month and year");
        return;
      }
      if (formData.student_type === "COLLEGE") {
        if (!formData.use_case) {
          toast.error("Please select what you'd like to do");
          return;
        }
        if (formData.use_case === "SAVE_MONEY") {
          if (!formData.current_college.name) {
            toast.error("Please select your university");
            return;
          }
        }
        if (formData.use_case === "TRANSFER") {
          if (!formData.current_college.name) {
            toast.error("Please select your current school");
            return;
          }
          if (!formData.target_college.name) {
            toast.error("Please select your target university");
            return;
          }
        }
      }
    }

    // Validate Step 3
    if (step === 3) {
      if (formData.intents.length === 0) {
        toast.error("Please select at least one goal");
        return;
      }
    }

    // Submit Step Data
    startTransition(async () => {
      let payload: any = { ...formData };

      if (step === 2) {
        const cleanDate = formData.graduation_date
          ? `${formData.graduation_date}-01`
          : null;

        // For SAVE_MONEY, current school IS the target
        const targetSchool =
          formData.use_case === "SAVE_MONEY"
            ? formData.current_college
            : formData.target_college;

        payload = {
          ...formData,
          graduation_date: cleanDate,
          current_school_id: formData.current_college.id,
          unmatched_current_school_name: formData.current_college.id
            ? null
            : formData.current_college.name,
          target_school_id: targetSchool.id,
          unmatched_target_school_name: targetSchool.id
            ? null
            : targetSchool.name,
          use_case: formData.use_case,
        };
      }

      if (step === 3) {
        payload = {
          ...formData,
          intents: formData.intents,
        };
      }

      const result = await updateOnboardingProfile(step, payload);

      if (result?.error) {
        toast.error(
          typeof result.error === "string"
            ? result.error
            : "Something went wrong"
        );
        return;
      }

      if (step < 3) {
        setStep((s) => s + 1);
      } else {
        router.push("/dashboard");
      }
    });
  };

  return (
    <Card className="w-full shadow-xl border-4 border-slate-100 rounded-[2.5rem] overflow-hidden">
      <CardHeader>
        <div className="flex justify-between items-center mb-4">
          {/* Progress Indicator */}
          <div className="flex space-x-2">
            {[1, 2, 3].map((i) => (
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
            Step {step} of 3
          </span>
        </div>
        <CardTitle className="text-2xl">
          {step === 1 && "Start your journey"}
          {step === 2 && "Tell us about your studies"}
          {step === 3 && "What are your goals?"}
        </CardTitle>
        <CardDescription>
          {step === 1 && "Let's get the absolute basics down."}
          {step === 2 && "This helps us show you relevant equivalencies."}
          {step === 3 && "We'll personalize your experience based on this."}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6 min-h-[300px]">
        {/* STEP 1: BASICS */}
        {step === 1 && (
          <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="space-y-3">
              <Label
                htmlFor="full_name"
                className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider"
              >
                Full Name
              </Label>
              <Input
                id="full_name"
                placeholder="Jane Doe"
                value={formData.full_name}
                onChange={(e) => updateField("full_name", e.target.value)}
                autoFocus
                className="h-14 px-5 text-xl rounded-2xl border-2 border-slate-200 bg-white font-medium focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10 transition-all placeholder:text-slate-300"
              />
            </div>
            <div className="space-y-3">
              <Label
                htmlFor="home_state"
                className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider"
              >
                Home State
              </Label>
              <Select
                value={formData.home_state}
                onValueChange={(v) => updateField("home_state", v)}
              >
                <SelectTrigger className="h-14 rounded-2xl border-2 border-slate-200 bg-white px-4 text-lg font-medium outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary/50 text-slate-700">
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent>
                  {US_STATES.map((state) => (
                    <SelectItem key={state} value={state}>
                      {state}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Used to calculate in-state tuition savings.
              </p>
            </div>
          </div>
        )}

        {/* STEP 2: STUDENT CONTEXT */}
        {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            {/* Student Type */}
            <RadioGroup
              value={formData.student_type}
              onValueChange={(v) => {
                updateField("student_type", v);
                // Reset school fields when switching type
                updateField("current_college", { ...EMPTY_SCHOOL });
                updateField("target_college", { ...EMPTY_SCHOOL });
              }}
              className="grid grid-cols-2 gap-4"
            >
              <div>
                <RadioGroupItem
                  value="COLLEGE"
                  id="col"
                  className="peer sr-only"
                />
                <Label
                  htmlFor="col"
                  className="flex flex-col items-center justify-between rounded-2xl border-2 border-slate-100 bg-white p-6 hover:bg-slate-50 hover:border-slate-200 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 peer-data-[state=checked]:text-primary cursor-pointer transition-all h-full"
                >
                  <span className="text-4xl mb-3">🏫</span>
                  <span className="font-bold text-lg">College</span>
                </Label>
              </div>
              <div>
                <RadioGroupItem
                  value="HIGH_SCHOOL"
                  id="hs"
                  className="peer sr-only"
                />
                <Label
                  htmlFor="hs"
                  className="flex flex-col items-center justify-between rounded-2xl border-2 border-slate-100 bg-white p-6 hover:bg-slate-50 hover:border-slate-200 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 peer-data-[state=checked]:text-primary cursor-pointer transition-all h-full"
                >
                  <span className="text-4xl mb-3">🎓</span>
                  <span className="font-bold text-lg">High School</span>
                </Label>
              </div>
            </RadioGroup>

            {/* College Use-Case Sub-Question */}
            {formData.student_type === "COLLEGE" && (
              <div className="space-y-3 animate-in fade-in duration-200">
                <Label className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider">
                  What would you like to do?
                </Label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      updateField("use_case", "SAVE_MONEY");
                      updateField("target_college", { ...EMPTY_SCHOOL });
                    }}
                    className={cn(
                      "flex flex-col items-center text-center gap-2 p-5 rounded-2xl border-2 transition-all cursor-pointer",
                      formData.use_case === "SAVE_MONEY"
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50 text-slate-600"
                    )}
                  >
                    <span className="text-3xl">💰</span>
                    <span className="font-bold text-sm leading-tight">
                      Take classes elsewhere
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium leading-tight">
                      Save money and transfer credits back
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updateField("use_case", "TRANSFER");
                      updateField("current_college", { ...EMPTY_SCHOOL });
                      updateField("target_college", { ...EMPTY_SCHOOL });
                    }}
                    className={cn(
                      "flex flex-col items-center text-center gap-2 p-5 rounded-2xl border-2 transition-all cursor-pointer",
                      formData.use_case === "TRANSFER"
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50 text-slate-600"
                    )}
                  >
                    <span className="text-3xl">🔄</span>
                    <span className="font-bold text-sm leading-tight">
                      Transfer to a new school
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium leading-tight">
                      See which credits will be accepted
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* Dynamic Fields Based on Use Case */}
            <div className="space-y-4">
              {/* SAVE_MONEY: single school = your university */}
              {formData.student_type === "COLLEGE" &&
                formData.use_case === "SAVE_MONEY" && (
                  <div className="animate-in fade-in duration-200">
                    <SchoolSearch
                      label="Your University"
                      placeholder="Where do you currently go?"
                      value={formData.current_college}
                      onSelect={(s) => updateField("current_college", s)}
                      requireSupported
                    />
                  </div>
                )}

              {/* TRANSFER: current + target */}
              {formData.student_type === "COLLEGE" &&
                formData.use_case === "TRANSFER" && (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    <SchoolSearch
                      label="Current School"
                      placeholder="Where you go now"
                      value={formData.current_college}
                      onSelect={(s) => updateField("current_college", s)}
                    />
                    <SchoolSearch
                      label="Target University"
                      placeholder="Where you want to transfer"
                      value={formData.target_college}
                      onSelect={(s) => updateField("target_college", s)}
                      requireSupported
                    />
                  </div>
                )}

              {/* COLLEGE: Major */}
              {formData.student_type === "COLLEGE" && formData.use_case && (
                <div className="space-y-2 animate-in fade-in duration-200">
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
              )}

              {/* HIGH SCHOOL: optional target */}
              {formData.student_type === "HIGH_SCHOOL" && (
                <SchoolSearch
                  label="Target College (Optional)"
                  placeholder="Where do you want to go?"
                  value={formData.target_college}
                  onSelect={(s) => updateField("target_college", s)}
                />
              )}

              {/* Graduation Date — always shown */}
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
          </div>
        )}

        {/* STEP 3: INTENT */}
        {step === 3 && (
          <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
            <Label className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider">
              What are you here to do? (Select all that apply)
            </Label>
            <div className="grid gap-3">
              {INTENTS.map((intent) => {
                const isSelected = formData.intents.includes(intent);
                return (
                  <div
                    key={intent}
                    className={cn(
                      "flex items-center space-x-3 p-4 rounded-2xl border-2 cursor-pointer transition-all bg-white",
                      isSelected
                        ? "border-primary bg-primary/5 shadow-sm"
                        : "border-slate-100 hover:border-slate-200 hover:bg-slate-50"
                    )}
                    onClick={() => {
                      if (isSelected) {
                        updateField(
                          "intents",
                          formData.intents.filter((i) => i !== intent)
                        );
                      } else {
                        updateField("intents", [
                          ...formData.intents,
                          intent,
                        ]);
                      }
                    }}
                  >
                    <Checkbox
                      id={intent}
                      checked={isSelected}
                      onCheckedChange={() => { }}
                      className="pointer-events-none"
                    />
                    <label
                      htmlFor={intent}
                      className="text-sm font-bold text-slate-600 leading-none cursor-pointer flex-1 pointer-events-none"
                    >
                      {intent}
                    </label>
                  </div>
                );
              })}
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
          {step === 3 ? "Complete Setup" : "Continue"}
        </Button>
      </CardFooter>
    </Card>
  );
}
