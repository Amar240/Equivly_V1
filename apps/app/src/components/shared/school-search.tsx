"use client";

import { useState, useEffect } from "react";
import {
  Button,
  Label,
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
import { searchSchools, type SchoolSearchResult } from "@/app/actions/schools";
import { requestSchoolSupport } from "@/app/actions/demand";
import { Loader2, Check, ChevronsUpDown, AlertTriangle, Bell } from "lucide-react";
import { cn } from "@repo/ui";

export interface SchoolValue {
  id: string | null;
  name: string | null;
  is_supported: boolean;
}

export const EMPTY_SCHOOL: SchoolValue = { id: null, name: null, is_supported: false };

export function SchoolSearch({
  label,
  value,
  onSelect,
  placeholder = "Search for a school...",
}: {
  label: string;
  value: SchoolValue;
  onSelect: (school: SchoolValue) => void;
  placeholder?: string;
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

      {showUnsupportedWarning && (
        <div className="flex items-start gap-3 p-3 rounded-xl bg-amber-50 border-2 border-amber-100">
          <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-bold text-amber-700">
              We don't have transfer data for this school yet.
            </p>
            <p className="text-xs text-amber-600 mt-1">
              You can still continue, but equivalency features won't be available until we add it.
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
                Notify me when it's available
              </button>
            ) : (
              <p className="text-xs font-bold text-green-600 mt-2 flex items-center gap-1.5">
                <Check className="w-3 h-3" />
                You're on the waitlist!
              </p>
            )}
          </div>
        </div>
      )}

      {value.name && value.is_supported && (
        <p className="text-xs font-bold text-green-600 flex items-center gap-1.5 ml-1">
          <Check className="w-3.5 h-3.5" />
          This school is supported!
        </p>
      )}
    </div>
  );
}
