"use client";

import { useState, useTransition, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button, Input, Label, Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, RadioGroup, RadioGroupItem, Checkbox, Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, Popover, PopoverContent, PopoverTrigger } from "@repo/ui";
import { toast } from "sonner";
import { updateOnboardingProfile } from "@/app/onboarding/actions";
import { searchSchools, type SchoolSearchResult } from "@/app/actions/schools";
import { Loader2, Check, ChevronsUpDown, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@repo/ui";


// --- Constants ---
const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
  "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
  "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
  "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY"
];

const INTENTS = [
  "Save money on credits",
  "Graduate faster",
  "Plan summer or winter courses",
  "Understand transfer rules",
  "Just exploring"
];

// --- Schemas ---
const step1Schema = z.object({
  first_name: z.string().min(2, "Name is required"),
  home_state: z.string().length(2, "Please select a state"),
});

const step2Schema = z.object({
  student_type: z.enum(["HIGH_SCHOOL", "COLLEGE"]),
  // These are validated conditionally in the submit handler or refined schema
  graduation_date: z.string().min(1, "Graduation date is required"), // YYYY-MM
  // School fields are managed via state mainly due to complex search logic, 
  // but we can bind them here if we want strict form handling. 
  // For simplicity, we'll validate manually before next step.
});

const step3Schema = z.object({
  intents: z.array(z.string()).min(1, "Please select at least one goal"),
});

// --- Components ---

function SchoolSearch({
  label,
  value,
  onSelect,
  placeholder = "Search for a school..."
}: {
  label: string,
  value: { id: string | null, name: string | null },
  onSelect: (school: { id: string | null, name: string, is_supported: boolean }) => void,
  placeholder?: string
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SchoolSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [fallbackMode, setFallbackMode] = useState(false);
  const [fallbackName, setFallbackName] = useState("");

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

  const handleSelect = (school: SchoolSearchResult) => {
    onSelect({ id: school.id, name: school.name, is_supported: school.is_supported });
    setOpen(false);
    setQuery("");
  };

  const handleLegacySelect = () => {
    // Legacy/Fallback input
    if (fallbackName.trim().length > 2) {
      onSelect({ id: null, name: fallbackName, is_supported: false });
      setOpen(false);
    }
  };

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
                setFallbackName(v);
                if (v === "") setResults([]);
              }}
            />
            <CommandList>
              {loading && <div className="p-4 text-sm text-center text-muted-foreground">Searching...</div>}

              {!loading && results.length === 0 && query.length >= 2 && (
                <div className="p-2">
                  <p className="text-sm text-muted-foreground p-2">No results found.</p>
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-primary"
                    onClick={() => {
                      // Switch to fallback input mode actually handled by just typing?
                      // "My school isn't listed"
                      onSelect({ id: null, name: query, is_supported: false });
                      setOpen(false);
                    }}
                  >
                    Use "{query}"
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
                    <div className="flex flex-col">
                      <span>{school.name}</span>
                      <span className="text-xs text-muted-foreground">{school.city}, {school.state}</span>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {value.name && !value.id && (
        <p className="text-xs text-amber-600 bg-amber-50 p-2 rounded border border-amber-100">
          We don’t support this school yet, but we’ll notify you when it’s available.
        </p>
      )}
      {value.name && value.id && (
        // Check supported status if we had it, but value doesn't store is_supported.
        // For now trusting the id presence means it's in DB.
        // Logic: All DB schools are selectable. If is_supported=false (from search result), show warning.
        // We'd need to pass `is_supported` out or store it.
        null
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
    first_name: "",
    home_state: "",
    student_type: "HIGH_SCHOOL" as "HIGH_SCHOOL" | "COLLEGE",
    current_college: { id: null as string | null, name: null as string | null },
    target_college: { id: null as string | null, name: null as string | null },
    major: "",
    graduation_date: "", // YYYY-MM
    intents: [] as string[]
  });

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNext = async () => {
    let errorMsg = null;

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
      if (!formData.graduation_date) {
        toast.error("Please enter your expected graduation date");
        return;
      }
      if (formData.student_type === "COLLEGE") {
        if (!formData.current_college.name) {
          toast.error("Please select your current college");
          return;
        }
      }
    }

    // Submit Step Data
    startTransition(async () => {
      let payload: any = { ...formData };

      // Flatten school objects for server action
      if (step === 2) {
        // Ensure date is YYYY-MM-01
        const cleanDate = formData.graduation_date ? `${formData.graduation_date}-01` : null;

        payload = {
          ...formData,
          graduation_date: cleanDate,
          current_school_id: formData.current_college.id,
          unmatched_current_school_name: formData.current_college.id ? null : formData.current_college.name,
          target_school_id: formData.target_college.id,
          unmatched_target_school_name: formData.target_college.id ? null : formData.target_college.name,
        }
      }

      const result = await updateOnboardingProfile(step, payload);

      if (result?.error) {
        toast.error(typeof result.error === 'string' ? result.error : "Something went wrong");
        return;
      }

      if (step < 3) {
        setStep(s => s + 1);
      } else {
        router.push("/dashboard"); // Or wherever the MVP page is
      }
    });
  };

  return (
    <Card className="w-full shadow-xl border-4 border-slate-100 rounded-[2.5rem] overflow-hidden">
      <CardHeader>
        <div className="flex justify-between items-center mb-4">
          {/* Progress Indicator */}
          <div className="flex space-x-2">
            {[1, 2, 3].map(i => (
              <div key={i} className={cn("h-2 w-8 rounded-full transition-colors", step >= i ? "bg-primary" : "bg-slate-200")} />
            ))}
          </div>
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Step {step} of 3</span>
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
              <Label htmlFor="first_name" className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider">First Name</Label>
              <Input
                id="first_name"
                placeholder="Jane"
                value={formData.first_name}
                onChange={(e) => updateField("first_name", e.target.value)}
                autoFocus
                className="h-14 rounded-2xl border-2 border-slate-200 bg-white px-4 text-lg font-medium outline-none placeholder:text-slate-400 focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10 transition-all text-slate-700"
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="home_state" className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider">Home State</Label>
              <Select value={formData.home_state} onValueChange={(v) => updateField("home_state", v)}>
                <SelectTrigger className="h-14 rounded-2xl border-2 border-slate-200 bg-white px-4 text-lg font-medium outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary/50 text-slate-700">
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent>
                  {US_STATES.map(state => (
                    <SelectItem key={state} value={state}>{state}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">Used to calculate in-state tuition savings.</p>
            </div>
          </div>
        )}

        {/* STEP 2: STUDENT CONTEXT */}
        {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <RadioGroup
              value={formData.student_type}
              onValueChange={(v) => updateField("student_type", v)}
              className="grid grid-cols-2 gap-4"
            >
              <div>
                <RadioGroupItem value="HIGH_SCHOOL" id="hs" className="peer sr-only" />
                <Label
                  htmlFor="hs"
                  className="flex flex-col items-center justify-between rounded-2xl border-2 border-slate-100 bg-white p-6 hover:bg-slate-50 hover:border-slate-200 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 peer-data-[state=checked]:text-primary cursor-pointer transition-all h-full"
                >
                  <span className="text-4xl mb-3">🎓</span>
                  <span className="font-bold text-lg">High School</span>
                </Label>
              </div>
              <div>
                <RadioGroupItem value="COLLEGE" id="col" className="peer sr-only" />
                <Label
                  htmlFor="col"
                  className="flex flex-col items-center justify-between rounded-2xl border-2 border-slate-100 bg-white p-6 hover:bg-slate-50 hover:border-slate-200 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 peer-data-[state=checked]:text-primary cursor-pointer transition-all h-full"
                >
                  <span className="text-4xl mb-3">🏫</span>
                  <span className="font-bold text-lg">College</span>
                </Label>
              </div>
            </RadioGroup>

            <div className="space-y-4">
              {formData.student_type === "COLLEGE" && (
                <>
                  <SchoolSearch
                    label="Current College"
                    value={formData.current_college}
                    onSelect={(s) => updateField("current_college", s)}
                  />
                  <div className="space-y-2">
                    <Label>Major (Optional)</Label>
                    <Input
                      placeholder="e.g. Computer Science"
                      value={formData.major}
                      onChange={(e) => updateField("major", e.target.value)}
                      className="h-14 rounded-2xl border-2 border-slate-200 bg-white px-4 text-lg font-medium outline-none placeholder:text-slate-400 focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10 transition-all text-slate-700"
                    />
                  </div>
                </>
              )}

              <div className="space-y-2">
                <Label>Expected Graduation</Label>
                <Input
                  type="month"
                  value={formData.graduation_date}
                  onChange={(e) => updateField("graduation_date", e.target.value)}
                  className="h-14 rounded-2xl border-2 border-slate-200 bg-white px-4 text-lg font-medium outline-none placeholder:text-slate-400 focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10 transition-all text-slate-700"
                />
              </div>

              {formData.student_type === "HIGH_SCHOOL" && (
                <SchoolSearch
                  label="Target College (Optional)"
                  placeholder="Where do you want to go?"
                  value={formData.target_college}
                  onSelect={(s) => updateField("target_college", s)}
                />
              )}
            </div>
          </div>
        )}

        {/* STEP 3: INTENT */}
        {step === 3 && (
          <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
            <Label className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider">What are you here to do? (Select all that apply)</Label>
            <div className="grid gap-3">
              {INTENTS.map((intent) => {
                const isSelected = formData.intents.includes(intent);
                return (
                  <div
                    key={intent}
                    className={cn(
                      "flex items-center space-x-3 p-4 rounded-2xl border-2 cursor-pointer transition-all bg-white",
                      isSelected ? "border-primary bg-primary/5 shadow-sm" : "border-slate-100 hover:border-slate-200 hover:bg-slate-50"
                    )}
                    onClick={() => {
                      if (isSelected) {
                        updateField("intents", formData.intents.filter(i => i !== intent));
                      } else {
                        updateField("intents", [...formData.intents, intent]);
                      }
                    }}
                  >
                    <Checkbox id={intent} checked={isSelected} onCheckedChange={() => { }} className="pointer-events-none" />
                    <label
                      htmlFor={intent}
                      className="text-sm font-bold text-slate-600 leading-none cursor-pointer flex-1 pointer-events-none"
                    >
                      {intent}
                    </label>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter>
        <Button
          className="w-full h-14 rounded-2xl text-lg font-extrabold uppercase tracking-wider transition-all bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-1 active:translate-y-0 disabled:opacity-70 disabled:hover:translate-y-0"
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
