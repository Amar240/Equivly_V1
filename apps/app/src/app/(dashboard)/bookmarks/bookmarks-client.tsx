"use client";

import { useState, useEffect, useTransition } from "react";
import { Card, CardContent, Button, Input } from "@repo/ui";
import {
  Bookmark,
  Trash2,
  CalendarDays,
  ArrowRight,
  DollarSign,
  Loader2,
  Mail,
  CheckCircle2,
  ExternalLink,
  MapPin,
  X,
  Send,
  Copy,
  Check,
  CalendarPlus,
} from "lucide-react";
import { cn } from "@repo/ui";
import { toast } from "sonner";
import { getUserBookmarks, toggleBookmark } from "@/app/actions/bookmarks";
import { getSemesters, addPlannedCourse } from "@/app/actions/planner";
import Link from "next/link";

interface BookmarkItem {
  id: string;
  created_at: string;
  equivalency: {
    id: string;
    group_id: string;
    review_year: number | null;
    equivalency_type: string | null;
    source_course: {
      id: string;
      course_code_raw: string;
      title: string | null;
      school: {
        id: string;
        name: string;
        city: string | null;
        state: string;
        website: string | null;
        cost_per_credit_in_state: number | null;
        cost_per_credit_out_of_state: number | null;
        latitude: number | null;
        longitude: number | null;
      };
    };
    target_course: {
      id: string;
      course_code_raw: string;
      title: string | null;
      school: {
        id: string;
        name: string;
        state: string;
        cost_per_credit_in_state: number | null;
        cost_per_credit_out_of_state: number | null;
      };
    };
  };
}

interface Props {
  schoolName: string | null;
  homeState: string | null;
  isSupported: boolean;
}

export default function BookmarksClient({ schoolName, homeState, isSupported }: Props) {
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [selectedForEmail, setSelectedForEmail] = useState<Set<string>>(new Set());
  const [showEmailComposer, setShowEmailComposer] = useState(false);
  const [advisorEmail, setAdvisorEmail] = useState("");
  const [semesterLabel, setSemesterLabel] = useState("");
  const [verifiedCourses, setVerifiedCourses] = useState<Set<string>>(new Set());
  const [copiedEmail, setCopiedEmail] = useState(false);

  // --- Add to Planner ---
  const [plannerBmId, setPlannerBmId] = useState<string | null>(null);
  const [plannerSemesters, setPlannerSemesters] = useState<{ id: string; label: string }[]>([]);
  const [plannerLoading, setPlannerLoading] = useState(false);

  async function openPlannerPicker(eqId: string) {
    setPlannerBmId((prev) => (prev === eqId ? null : eqId));
    if (plannerSemesters.length === 0) {
      setPlannerLoading(true);
      const result = await getSemesters();
      setPlannerSemesters((result.data || []).map((s) => ({ id: s.id, label: s.label })));
      setPlannerLoading(false);
    }
  }

  async function handleAddToPlanner(semesterId: string, b: BookmarkItem) {
    const source = b.equivalency.source_course;
    const result = await addPlannedCourse(semesterId, {
      custom_code: source.course_code_raw,
      custom_title: source.title || undefined,
      is_transfer: true,
      source_school_name: source.school.name,
      equivalency_id: b.equivalency.id,
    });
    if (result.error) toast.error(result.error);
    else {
      toast.success("Added to planner!");
      setPlannerBmId(null);
    }
  }

  useEffect(() => {
    loadBookmarks();
  }, []);

  async function loadBookmarks() {
    setIsLoading(true);
    const result = await getUserBookmarks();
    if (result.error) {
      toast.error(result.error);
    } else {
      setBookmarks(result.data as BookmarkItem[]);
    }
    setIsLoading(false);
  }

  async function handleRemoveBookmark(equivalencyId: string) {
    startTransition(async () => {
      const result = await toggleBookmark(equivalencyId);
      if (result.error) {
        toast.error(result.error);
      } else {
        setBookmarks((prev) =>
          prev.filter((b) => b.equivalency.id !== equivalencyId)
        );
        setSelectedForEmail((prev) => {
          const next = new Set(prev);
          next.delete(equivalencyId);
          return next;
        });
        toast.success("Bookmark removed");
      }
    });
  }

  function toggleEmailSelection(equivalencyId: string) {
    setSelectedForEmail((prev) => {
      const next = new Set(prev);
      if (next.has(equivalencyId)) {
        next.delete(equivalencyId);
      } else {
        next.add(equivalencyId);
      }
      return next;
    });
  }

  function toggleVerified(equivalencyId: string) {
    setVerifiedCourses((prev) => {
      const next = new Set(prev);
      if (next.has(equivalencyId)) {
        next.delete(equivalencyId);
      } else {
        next.add(equivalencyId);
      }
      return next;
    });
  }

  // Generate email template
  const selectedBookmarks = bookmarks.filter((b) =>
    selectedForEmail.has(b.equivalency.id)
  );

  const allVerified = selectedBookmarks.length > 0 &&
    selectedBookmarks.every((b) => verifiedCourses.has(b.equivalency.id));

  const emailBody = generateEmailTemplate(selectedBookmarks, semesterLabel, schoolName);

  function handleCopyEmail() {
    navigator.clipboard.writeText(emailBody);
    setCopiedEmail(true);
    toast.success("Email template copied!");
    setTimeout(() => setCopiedEmail(false), 2000);
  }

  function handleSendEmail() {
    const subject = encodeURIComponent(
      `Course Transfer Approval Request – ${semesterLabel || "Upcoming Semester"}`
    );
    const body = encodeURIComponent(emailBody);
    window.open(`mailto:${advisorEmail}?subject=${subject}&body=${body}`);
  }

  // Stats
  const totalSavings = bookmarks.reduce((acc, b) => {
    const target = b.equivalency.target_course.school;
    const source = b.equivalency.source_course.school;

    // Use out-of-state tuition if the school is not in the student's home state
    const targetCost = homeState && target.state !== homeState && target.cost_per_credit_out_of_state != null 
      ? target.cost_per_credit_out_of_state 
      : target.cost_per_credit_in_state;
      
    const sourceCost = homeState && source.state !== homeState && source.cost_per_credit_out_of_state != null 
      ? source.cost_per_credit_out_of_state 
      : source.cost_per_credit_in_state;

    if (targetCost && sourceCost) return acc + Math.round(Math.max((Number(targetCost) - Number(sourceCost)) * 3, 0) * 100) / 100;
    return acc;
  }, 0);

  return (
    <div className="p-6 md:p-8 pt-8 md:pt-12 max-w-6xl mx-auto w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 animate-fade-in-up">
        <div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900">
            Saved Courses
          </h1>
          <p className="text-base text-slate-500 font-medium mt-1">
            {bookmarks.length} saved · ${totalSavings.toLocaleString()} potential savings
          </p>
        </div>
        {bookmarks.length > 0 && (
          <Button
            onClick={() => {
              if (selectedForEmail.size === 0) {
                toast.error("Select courses first");
                return;
              }
              setShowEmailComposer(true);
            }}
            className="rounded-xl font-bold shrink-0"
            variant={selectedForEmail.size > 0 ? "default" : "outline"}
          >
            <Mail className="w-4 h-4 mr-2" />
            Email Advisor ({selectedForEmail.size})
          </Button>
        )}
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      )}

      {/* Empty State */}
      {!isLoading && bookmarks.length === 0 && (
        !isSupported ? (
          <Card className="border-2 border-slate-100 rounded-2xl overflow-hidden shadow-sm">
            <CardContent className="p-8 md:p-12 text-center space-y-6">
              <div className="w-20 h-20 mx-auto bg-amber-50 rounded-3xl flex items-center justify-center">
                <Bookmark className="w-10 h-10 text-amber-500" />
              </div>
              <div className="space-y-3">
                <h2 className="text-2xl font-black text-slate-800">Bookmarks Unavailable</h2>
                <p className="text-base text-slate-500 max-w-lg mx-auto font-medium leading-relaxed">
                  Since we don't have course equivalency data for <strong className="text-slate-700 font-black">{schoolName || "your school"}</strong> yet, you won't be able to bookmark equivalent courses here. We're working hard to add more universities soon!
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-2 border-slate-100 rounded-2xl">
            <CardContent className="p-12 text-center">
              <Bookmark className="w-12 h-12 text-slate-200 mx-auto mb-4" />
              <p className="text-lg font-bold text-slate-400">No saved courses yet</p>
              <p className="text-sm text-slate-400 mt-1">
                Explore equivalencies and bookmark courses you&apos;re interested in.
              </p>
            </CardContent>
          </Card>
        )
      )}

      {/* Bookmark Cards */}
      {!isLoading && (
        <div className="space-y-3">
          {bookmarks.map((b) => {
            const eq = b.equivalency;
            const source = eq.source_course;
            const target = eq.target_course;

            const targetCost = homeState && target.school.state !== homeState && target.school.cost_per_credit_out_of_state != null 
              ? target.school.cost_per_credit_out_of_state 
              : target.school.cost_per_credit_in_state;
              
            const sourceCost = homeState && source.school.state !== homeState && source.school.cost_per_credit_out_of_state != null 
              ? source.school.cost_per_credit_out_of_state 
              : source.school.cost_per_credit_in_state;

            const savings =
              targetCost && sourceCost
                ? Math.round(Math.max((Number(targetCost) - Number(sourceCost)) * 3, 0) * 100) / 100
                : null;
            const isSelected = selectedForEmail.has(eq.id);

            return (
              <Card
                key={b.id}
                onClick={() => toggleEmailSelection(eq.id)}
                className={cn(
                  "border-2 rounded-2xl transition-all cursor-pointer",
                  isSelected
                    ? "border-primary/30 bg-primary/5"
                    : "border-slate-100 hover:border-slate-200 hover:shadow-md"
                )}
              >
                <CardContent className="p-5">
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    {/* Checkbox */}
                    <div
                      className={cn(
                        "w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all",
                        isSelected
                          ? "border-primary bg-primary text-white"
                          : "border-slate-200 hover:border-primary/50"
                      )}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                    </div>

                    {/* Source */}
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                        Take at
                      </span>
                      <p className="font-black text-slate-800">
                        {source.course_code_raw}: {source.title || "Course"}
                      </p>
                      <p className="text-sm font-bold text-slate-500">
                        {source.school.name}
                      </p>
                      {source.school.city && (
                        <div className="flex items-center gap-1 mt-1 text-xs font-bold text-slate-400">
                          <MapPin className="w-3 h-3" />
                          {source.school.city}, {source.school.state}
                        </div>
                      )}
                    </div>

                    {/* Arrow */}
                    <div className="flex items-center justify-center shrink-0">
                      <div className="w-8 h-8 bg-primary/5 rounded-lg flex items-center justify-center border border-primary/10">
                        <ArrowRight className="w-4 h-4 text-primary" />
                      </div>
                    </div>

                    {/* Target */}
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-black text-primary uppercase tracking-wider">
                        Equivalent to
                      </span>
                      <p className="font-black text-slate-800">
                        {target.course_code_raw}: {target.title || "Course"}
                      </p>
                      <p className="text-sm font-bold text-slate-500">
                        {target.school.name}
                      </p>
                    </div>

                    {/* Savings + Actions */}
                    <div className="flex flex-row md:flex-col items-center md:items-end gap-3 md:gap-2 shrink-0">
                      {savings !== null && savings > 0 && (
                        <div className="bg-green-50 border border-green-100 rounded-xl px-3 py-2 text-center">
                          <p className="text-lg font-black text-green-600">${savings?.toLocaleString()}</p>
                          <p className="text-[10px] font-bold text-green-500 uppercase">savings</p>
                        </div>
                      )}
                      <div className="flex gap-2">
                        {source.school.website && (
                          <a
                            href={source.school.website.startsWith("http") ? source.school.website : `https://${source.school.website}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="w-8 h-8 rounded-lg flex items-center justify-center bg-white border-2 border-slate-100 text-slate-400 hover:border-primary/30 hover:text-primary transition-all"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <div className="relative">
                          <button
                            onClick={(e) => { e.stopPropagation(); openPlannerPicker(eq.id); }}
                            title="Add to Planner"
                            className={cn(
                              "w-8 h-8 rounded-lg flex items-center justify-center border-2 transition-all",
                              plannerBmId === eq.id
                                ? "bg-primary/10 border-primary/30 text-primary"
                                : "bg-white border-slate-100 text-slate-400 hover:border-primary/30 hover:text-primary"
                            )}
                          >
                            <CalendarPlus className="w-3.5 h-3.5" />
                          </button>
                          {plannerBmId === eq.id && (
                            <div onClick={(e) => e.stopPropagation()} className="absolute right-0 top-full mt-1 z-20 bg-white border-2 border-slate-100 rounded-xl shadow-lg p-1.5 min-w-[160px]">
                              {plannerLoading ? (
                                <div className="flex items-center justify-center p-3">
                                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                                </div>
                              ) : plannerSemesters.length === 0 ? (
                                <p className="text-xs font-bold text-slate-400 p-2 text-center">
                                  No terms yet.{" "}
                                  <Link href="/planner" className="text-primary hover:underline">
                                    Add one
                                  </Link>
                                </p>
                              ) : (
                                plannerSemesters.map((sem) => (
                                  <button
                                    key={sem.id}
                                    onClick={(e) => { e.stopPropagation(); handleAddToPlanner(sem.id, b); }}
                                    className="w-full text-left px-3 py-2 text-sm font-bold text-slate-600 hover:bg-primary/5 hover:text-primary rounded-lg transition-colors"
                                  >
                                    {sem.label}
                                  </button>
                                ))
                              )}
                            </div>
                          )}
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleRemoveBookmark(eq.id); }}
                          disabled={isPending}
                          className="w-8 h-8 rounded-lg flex items-center justify-center bg-white border-2 border-slate-100 text-slate-400 hover:border-red-200 hover:text-red-500 hover:bg-red-50 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Advisor Email Composer Modal */}
      {showEmailComposer && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl border-2 border-slate-100 rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b-2 border-slate-50">
              <h2 className="text-xl font-black text-slate-800">
                Email Your Advisor
              </h2>
              <button
                onClick={() => setShowEmailComposer(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <CardContent className="p-5 space-y-5">
              {/* Step 1: Verify courses are offered */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-xs font-black">
                    1
                  </span>
                  <h3 className="font-bold text-slate-700">Verify courses are offered</h3>
                </div>
                <p className="text-sm text-slate-500 ml-8">
                  Check each school&apos;s website to confirm these courses are available for your target semester.
                </p>
                <div className="ml-8 space-y-2">
                  <Input
                    placeholder="Target semester (e.g. Fall 2025)"
                    value={semesterLabel}
                    onChange={(e) => setSemesterLabel(e.target.value)}
                    className="h-10 rounded-xl text-sm"
                  />
                  {selectedBookmarks.map((b) => (
                    <div
                      key={b.id}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-xl border-2 transition-all cursor-pointer",
                        verifiedCourses.has(b.equivalency.id)
                          ? "border-green-200 bg-green-50"
                          : "border-slate-100 hover:border-amber-200"
                      )}
                      onClick={() => toggleVerified(b.equivalency.id)}
                    >
                      <div
                        className={cn(
                          "w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0",
                          verifiedCourses.has(b.equivalency.id)
                            ? "border-green-500 bg-green-500 text-white"
                            : "border-slate-200"
                        )}
                      >
                        {verifiedCourses.has(b.equivalency.id) && (
                          <Check className="w-3 h-3" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-700 truncate">
                          {b.equivalency.source_course.course_code_raw} at{" "}
                          {b.equivalency.source_course.school.name}
                        </p>
                        <p className="text-xs text-slate-400 truncate">
                          → {b.equivalency.target_course.course_code_raw}:{" "}
                          {b.equivalency.target_course.title}
                        </p>
                      </div>
                      {b.equivalency.source_course.school.website && (
                        <a
                          href={
                            b.equivalency.source_course.school.website.startsWith("http")
                              ? b.equivalency.source_course.school.website
                              : `https://${b.equivalency.source_course.school.website}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-xs font-bold text-primary hover:text-primary/80 flex items-center gap-1 shrink-0"
                        >
                          <ExternalLink className="w-3 h-3" />
                          Check
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Step 2: Compose email */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center text-xs font-black",
                      allVerified
                        ? "bg-primary text-white"
                        : "bg-slate-200 text-slate-400"
                    )}
                  >
                    2
                  </span>
                  <h3 className={cn("font-bold", allVerified ? "text-slate-700" : "text-slate-400")}>
                    Send to your advisor
                  </h3>
                </div>
                {allVerified && (
                  <div className="ml-8 space-y-3 animate-in fade-in duration-200">
                    <Input
                      type="email"
                      placeholder="Advisor's email"
                      value={advisorEmail}
                      onChange={(e) => setAdvisorEmail(e.target.value)}
                      className="h-10 rounded-xl text-sm"
                    />
                    <div className="bg-slate-50 rounded-xl p-4 border-2 border-slate-100">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                        Email Preview
                      </p>
                      <pre className="text-sm text-slate-600 whitespace-pre-wrap font-sans leading-relaxed">
                        {emailBody}
                      </pre>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={handleSendEmail}
                        disabled={!advisorEmail}
                        className="flex-1 h-10 rounded-xl font-bold text-sm"
                      >
                        <Send className="w-4 h-4 mr-2" />
                        Open in Email Client
                      </Button>
                      <Button
                        variant="outline"
                        onClick={handleCopyEmail}
                        className="h-10 rounded-xl font-bold text-sm"
                      >
                        {copiedEmail ? (
                          <Check className="w-4 h-4 text-green-500" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                )}
                {!allVerified && (
                  <p className="text-sm text-slate-400 ml-8">
                    Verify all courses above before sending.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

// --- Email Template Generator ---

function generateEmailTemplate(
  bookmarks: BookmarkItem[],
  semester: string,
  schoolName: string | null
): string {
  const courseList = bookmarks
    .map((b) => {
      const source = b.equivalency.source_course;
      const target = b.equivalency.target_course;
      return `  • ${source.course_code_raw} (${source.title || "Course"}) at ${source.school.name}\n    → Equivalent to: ${target.course_code_raw} (${target.title || "Course"}) at ${target.school.name}`;
    })
    .join("\n\n");

  return `Dear Advisor,

I am writing to request approval to take the following course(s) at external institution(s) for ${semester || "the upcoming semester"}. I have verified that each course is being offered and have confirmed the transfer equivalency through ${schoolName || "our university"}'s transfer database.

Courses I would like to take:

${courseList}

I have confirmed that:
✓ Each course is being offered at the external institution for ${semester || "the upcoming term"}
✓ Each course has an approved equivalency at ${schoolName || "our university"}

Could you please review and approve these courses for transfer credit? Please let me know if you need any additional information or documentation.

Thank you for your time.

Best regards`;
}
