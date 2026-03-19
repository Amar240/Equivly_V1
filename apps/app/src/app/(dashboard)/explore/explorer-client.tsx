"use client";

import { useState, useTransition, useEffect, useCallback, useRef } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Card, CardContent, Button, Input, Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@repo/ui";
import {
  Search,
  SlidersHorizontal,
  ArrowRight,

  Bookmark,
  BookmarkCheck,
  MapPin,
  DollarSign,
  ExternalLink,
  Lock,
  Loader2,

  GraduationCap,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Hash,
  CalendarPlus,
  CalendarCheck,
  Check,
  ChevronsUpDown,
  BookOpen,
} from "lucide-react";
import { cn } from "@repo/ui";
import {
  searchSchoolCourses,
  getCourseEquivalencies,
  type CourseMatch,
  type EquivalencyResult,
  type SearchFilters,
} from "@/app/actions/equivalencies";
import { toggleBookmark } from "@/app/actions/bookmarks";
import { getSemesters, addPlannedCourse } from "@/app/actions/planner";
import { toast } from "sonner";
import Link from "next/link";

const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "ID", "IL", "IN", "IA",
  "KS", "KY", "LA", "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT",
  "VA", "WA", "WV", "WI", "WY",
];

interface ExplorerClientProps {
  useCase: string;
  targetSchoolId: string | null;
  targetSchoolName: string | null;
  targetIsSupported: boolean;
  currentSchoolId: string | null;
  currentSchoolName: string | null;
  currentIsSupported: boolean;
  homeState: string | null;
  userPlan: "free" | "pro";
  initialQuery?: string;
}

const PAGE_SIZE = 20;
const FREE_LIMIT = 3;

export default function ExplorerClient({
  useCase,
  targetSchoolId,
  targetSchoolName,
  targetIsSupported,
  currentSchoolId,
  currentSchoolName,
  currentIsSupported,
  homeState,
  userPlan,
  initialQuery = "",
}: ExplorerClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // --- State ---
  const [mode, setMode] = useState<"replacement" | "transfer">(
    useCase === "TRANSFER" ? "transfer" : "replacement"
  );
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);

  // Level 1: course list
  const [courses, setCourses] = useState<CourseMatch[]>([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);

  // Level 2: equivalencies for a selected course
  const [selectedCourse, setSelectedCourse] = useState<CourseMatch | null>(null);
  const [equivalencies, setEquivalencies] = useState<EquivalencyResult[]>([]);
  const [totalEquivalencies, setTotalEquivalencies] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoadingEquivalencies, setIsLoadingEquivalencies] = useState(false);

  // Filters (apply at level 2)
  const [showFilters, setShowFilters] = useState(false);
  const [selectedState, setSelectedState] = useState<string>("all");
  const [schoolType, setSchoolType] = useState<"all" | "college" | "community_college">("all");
  const [schoolSearch, setSchoolSearch] = useState("");
  const [debouncedSchoolSearch, setDebouncedSchoolSearch] = useState("");

  // Debounce school search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSchoolSearch(schoolSearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [schoolSearch]);

  const [isPending, startTransition] = useTransition();
  const isInitialMount = useRef(true);

  // --- Add to Planner ---
  const [plannerEqId, setPlannerEqId] = useState<string | null>(null);
  const [plannerSemesters, setPlannerSemesters] = useState<{ id: string; label: string }[]>([]);
  const [plannerLoading, setPlannerLoading] = useState(false);

  async function openPlannerPicker(eqId: string) {
    setPlannerEqId((prev) => (prev === eqId ? null : eqId));
    if (plannerSemesters.length === 0) {
      setPlannerLoading(true);
      const result = await getSemesters();
      setPlannerSemesters((result.data || []).map((s) => ({ id: s.id, label: s.label })));
      setPlannerLoading(false);
    }
  }

  async function handleAddToPlanner(semesterId: string, eq: EquivalencyResult) {
    const result = await addPlannedCourse(semesterId, {
      custom_code: eq.source_code,
      custom_title: eq.source_title || undefined,
      is_transfer: true,
      source_school_name: eq.source_school_name ?? undefined,
      equivalency_id: eq.equivalency_id,
    });
    if (result.error) toast.error(result.error);
    else {
      toast.success("Added to planner!");
      setPlannerEqId(null);
      // Mark as planned in local state
      setEquivalencies((prev) =>
        prev.map((r) =>
          r.equivalency_id === eq.equivalency_id ? { ...r, is_planned: true } : r
        )
      );
    }
  }

  const schoolId = mode === "replacement" ? targetSchoolId : currentSchoolId;
  const schoolName = mode === "replacement" ? targetSchoolName : currentSchoolName;
  const isSupported = mode === "replacement" ? targetIsSupported : currentIsSupported;

  // --- Debounce ---
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // --- Sync debouncedQuery to ?q= URL param so back navigation restores search context ---
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    const currentQ = params.get("q") ?? "";
    if (debouncedQuery.trim() === currentQ) return;
    if (debouncedQuery.trim()) {
      params.set("q", debouncedQuery.trim());
    } else {
      params.delete("q");
    }
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [debouncedQuery]); // eslint-disable-line react-hooks/exhaustive-deps

  // --- Level 1: Fetch courses only when there's a query ---
  const fetchCourses = useCallback(async () => {
    if (!schoolId) return;
    if (!debouncedQuery.trim()) {
      setCourses([]);
      setIsLoadingCourses(false);
      return;
    }
    setIsLoadingCourses(true);
    const result = await searchSchoolCourses(schoolId, debouncedQuery, mode);
    if (result.error) {
      toast.error(result.error);
    } else {
      setCourses(result.data);
    }
    setIsLoadingCourses(false);
  }, [schoolId, debouncedQuery, mode]);

  useEffect(() => {
    // On initial mount, preserve the ?course= param so browser back navigation restores the selection
    if (isInitialMount.current) {
      isInitialMount.current = false;
      fetchCourses();
      return;
    }
    // Reset to level 1 when query or mode changes
    setSelectedCourse(null);
    setEquivalencies([]);
    setCurrentPage(1);
    // Clear course param from URL without pushing a history entry
    const params = new URLSearchParams(searchParams.toString());
    if (params.has("course")) {
      params.delete("course");
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    }
    fetchCourses();
  }, [fetchCourses]);

  const hasQuery = debouncedQuery.trim().length > 0;

  // --- Level 2: Fetch equivalencies ---
  const fetchEquivalencies = useCallback(async (page: number) => {
    if (!selectedCourse) return;
    setIsLoadingEquivalencies(true);

    const filters: SearchFilters = {
      states: selectedState !== "all" ? [selectedState] : undefined,
      schoolType,
      searchQuery: debouncedSchoolSearch,
    };

    const result = await getCourseEquivalencies(
      selectedCourse.course_id,
      mode,
      filters,
      page,
      PAGE_SIZE,
      homeState
    );

    if (result.error) {
      toast.error(result.error);
    } else {
      setEquivalencies(result.data);
      setTotalEquivalencies(result.total);
    }
    setIsLoadingEquivalencies(false);
  }, [selectedCourse, mode, selectedState, schoolType, debouncedSchoolSearch]);

  useEffect(() => {
    if (selectedCourse) {
      setCurrentPage(1);
      fetchEquivalencies(1);
    }
  }, [selectedCourse, fetchEquivalencies]);

  // Refetch when page changes
  useEffect(() => {
    if (selectedCourse && currentPage > 0) {
      fetchEquivalencies(currentPage);
    }
  }, [currentPage]);

  // Sync selectedCourse with URL — handles browser back/forward
  useEffect(() => {
    const courseId = searchParams.get("course");
    if (!courseId && selectedCourse) {
      setSelectedCourse(null);
      setEquivalencies([]);
      setCurrentPage(1);
    } else if (courseId && courses.length > 0 && selectedCourse?.course_id !== courseId) {
      const match = courses.find((c) => c.course_id === courseId);
      if (match) setSelectedCourse(match);
    }
  }, [searchParams, courses]);

  // --- Handlers ---
  function handleSelectCourse(course: CourseMatch) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("course", course.course_id);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
    setShowFilters(false);
    setSelectedState("all");
    setSchoolType("all");
    setSchoolSearch("");
  }

  function handleBack() {
    router.back();
    // State reset is handled by the searchParams useEffect above
  }

  const handleBookmark = async (equivalencyId: string) => {
    if (userPlan === "free") {
      toast.error("Upgrade to Pro to save courses");
      return;
    }
    startTransition(async () => {
      const result = await toggleBookmark(equivalencyId);
      if (result.error) {
        toast.error(result.error);
      } else {
        setEquivalencies((prev) =>
          prev.map((r) =>
            r.equivalency_id === equivalencyId
              ? { ...r, is_bookmarked: result.bookmarked }
              : r
          )
        );
        toast.success(result.bookmarked ? "Course saved!" : "Bookmark removed");
      }
    });
  };

  const toggleState = (state: string) => {
    // Deprecated for single select
  };

  const totalPages = Math.ceil(totalEquivalencies / PAGE_SIZE);
  const visibleEquivalencies = equivalencies;
  const hiddenCount = userPlan === "free" ? Math.max(totalEquivalencies - FREE_LIMIT, 0) : 0;

  return (
    <div className="p-6 md:p-8 pt-8 md:pt-12 max-w-6xl mx-auto w-full space-y-6">
      {/* Header */}
      <div className="space-y-2 animate-fade-in-up">
        <h1 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900">
          Transfer Explorer
        </h1>
        <p className="text-base text-slate-500 font-medium">
          {mode === "replacement" ? (
            <>
              <span className="md:hidden">
                Find approved course equivalents for {schoolName || "your university"}.
              </span>
              <span className="hidden md:inline">
                Search {schoolName || "your university"}'s courses to find approved equivalents at community colleges and other colleges.
              </span>
            </>
          ) : (
            `Search your courses at ${schoolName || "your school"} to see where they transfer.`
          )}
        </p>
      </div>

      {/* Mode Toggle */}
      {/*       
      {(useCase === "SAVE_MONEY" || useCase === "TRANSFER") && (
        <div className="flex gap-2 bg-slate-50/80 p-1 rounded-xl border border-slate-100 w-fit">
          <button
            onClick={() => setMode("replacement")}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all",
              mode === "replacement"
                ? "bg-white text-primary shadow-sm border border-slate-100"
                : "text-slate-500 hover:text-slate-700"
            )}
          >
            <ArrowLeftRight className="w-4 h-4" />
            Find Replacements
          </button>
          <button
            onClick={() => setMode("transfer")}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all",
              mode === "transfer"
                ? "bg-white text-primary shadow-sm border border-slate-100"
                : "text-slate-500 hover:text-slate-700"
            )}
          >
            <GraduationCap className="w-4 h-4" />
            Where Credits Transfer
          </button>
        </div>
      )} */}

      {/* Unsupported School Empty State */}
      {!isSupported && (
        <Card className="border-2 border-slate-100 rounded-2xl overflow-hidden mt-6 shadow-sm">
          <CardContent className="p-8 md:p-12 text-center space-y-6">
            <div className="w-20 h-20 mx-auto bg-amber-50 rounded-3xl flex items-center justify-center">
              <BookOpen className="w-10 h-10 text-amber-500" />
            </div>
            <div className="space-y-3">
              <h2 className="text-2xl font-black text-slate-800">Transfer Explorer Unavailable</h2>
              <p className="text-base text-slate-500 max-w-lg mx-auto font-medium leading-relaxed">
                Oops! We don't have course equivalency data for <strong className="text-slate-700 font-black">{schoolName || "your school"}</strong> yet so we can't search for matches. We're working hard to add more universities soon!
                <br /><br />
                In the meantime, you can manually map out your degree using our Course Planner.
              </p>
            </div>
            <div className="pt-4 flex justify-center">
              <Link href="/planner">
                <Button className="h-12 px-8 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5">
                  Go to Course Planner
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ============================================ */}
      {/* LEVEL 1: Course Search */}
      {/* ============================================ */}
      {!selectedCourse && isSupported && (
        <>
          {/* Search Bar */}
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input
                placeholder={`Search ${schoolName || "your school"}'s courses (e.g. MATH 101, ENGL 101)...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-12 pl-12 rounded-xl border-2 border-slate-200 bg-white text-base font-medium focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10 transition-all"
              />
            </div>
          </div>

          {/* Default Landing State */}
          {!hasQuery && !isLoadingCourses && (
            <Card className="border-2 border-slate-100 rounded-2xl overflow-hidden">
              <CardContent className="p-8 md:p-12 text-center space-y-5">
                <div className="w-20 h-20 mx-auto bg-gradient-to-br from-primary/10 to-purple-100 rounded-3xl flex items-center justify-center">
                  <Search className="w-9 h-9 text-primary" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-black text-slate-800">
                    {mode === "replacement" ? (
                      <>
                        <span className="md:hidden">Find approved course equivalents</span>
                        <span className="hidden md:inline">Find approved course alternatives</span>
                      </>
                    ) : (
                      "See where your credits go"
                    )}
                  </h2>
                  <p className="text-base font-medium text-slate-500 max-w-md mx-auto">
                     {mode === "replacement" ? (
                      <>
                        <span className="md:hidden">See where you can take your courses at community colleges and other colleges</span>
                        <span className="hidden md:inline">Search {schoolName || "your school"}'s courses to see where you can take them at community colleges and other colleges at a lower cost</span>
                      </>
                    ) : (
                      `Search for courses you've taken to discover which schools will accept them as transfer credit`
                    )}
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2 pt-2">
                  {["MATH", "ENGL", "PSYC", "BIOL", "HIST"].map((term) => (
                    <button
                      key={term}
                      onClick={() => setSearchQuery(term)}
                      className="px-4 py-2 rounded-xl bg-white border-2 border-slate-100 text-sm font-bold text-slate-500 hover:border-primary/30 hover:text-primary transition-all"
                    >
                      {term}
                    </button>
                  ))}
                </div>
                <p className="text-xs font-bold text-slate-400 pt-1">Try one of these popular subjects to get started</p>
              </CardContent>
            </Card>
          )}

          {/* Results Summary */}
          {hasQuery && (
            <div>
              <p className="text-sm font-bold text-slate-400">
                {isLoadingCourses ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" /> Searching...
                  </span>
                ) : (
                  <>
                    <span className="text-slate-700">{courses.length}</span>{" "}
                    {courses.length === 1 ? "course" : "courses"} with transfer equivalencies
                  </>
                )}
              </p>
            </div>
          )}

          {/* No Results */}
          {hasQuery && !isLoadingCourses && courses.length === 0 && (
            <Card className="border-2 border-slate-100 rounded-2xl">
              <CardContent className="p-12 text-center">
                <Search className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                <p className="text-lg font-bold text-slate-400">No courses found</p>
                <p className="text-sm text-slate-400 mt-1">
                  Try a different search term.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Course Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {courses.map((course) => (
              <button
                key={course.course_id}
                onClick={() => handleSelectCourse(course)}
                className="group relative text-left bg-white rounded-2xl border-2 border-slate-100 hover:border-primary/30 p-5 transition-all hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-0.5"
              >
                {/* Accent strip */}
                <div className="absolute left-0 top-4 bottom-4 w-1 rounded-full bg-gradient-to-b from-primary to-purple-400 opacity-0 group-hover:opacity-100 transition-opacity" />

                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-lg font-black text-slate-800 group-hover:text-primary transition-colors">
                      {course.course_code}
                    </p>
                    <p className="text-sm font-medium text-slate-500 mt-0.5 line-clamp-2">
                      {course.title || "Course"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-primary/10 to-purple-50 text-primary">
                      <span className="text-base font-black">{course.equivalency_count}</span>
                      <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">
                        {course.equivalency_count === 1 ? "school" : "schools"}
                      </span>
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-primary transition-colors" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      {/* ============================================ */}
      {/* LEVEL 2: Equivalencies for a Selected Course */}
      {/* ============================================ */}
      {selectedCourse && (
        <>
          {/* Back + Course Header */}
          <div className="space-y-3">
            <button
              onClick={handleBack}
              className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-primary transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Back to courses
            </button>

            <Card className="border-2 border-primary/20 bg-primary/5 rounded-2xl">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center shrink-0">
                  <Hash className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-black text-slate-800 text-lg">
                    {selectedCourse.course_code}
                  </p>
                  <p className="text-sm font-bold text-slate-500">
                    {selectedCourse.title || "Course"} · {totalEquivalencies} equivalencies
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Search + Filters */}
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <Input
                placeholder={userPlan === "free" ? "Upgrade to search schools" : "Search by school name..."}
                value={schoolSearch}
                onChange={(e) => {
                  if (userPlan === "free") return;
                  setSchoolSearch(e.target.value);
                }}
                disabled={userPlan === "free"}
                className={cn(
                  "h-10 pl-9 rounded-xl border-2 font-medium transition-all",
                  userPlan === "free"
                    ? "border-slate-100 bg-slate-50 text-slate-400 cursor-not-allowed"
                    : "border-slate-200 bg-white focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
                )}
              />
              {userPlan === "free" && (
                <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 pointer-events-none" />
              )}
            </div>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                "h-10 px-4 rounded-xl border-2 font-bold transition-all",
                showFilters
                  ? "border-primary/50 text-primary bg-primary/5"
                  : "border-slate-200 text-slate-500 hover:border-slate-300"
              )}
            >
              <SlidersHorizontal className="w-4 h-4 mr-2" />
              Filters
              {selectedState !== "all" && (
                <span className="ml-2 w-2 h-2 rounded-full bg-primary" />
              )}
            </Button>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <Card className="border-2 border-slate-100 rounded-2xl animate-in fade-in duration-200">
              <CardContent className="p-4 flex flex-col md:flex-row gap-6">
                <div className="space-y-2 shrink-0">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-wider">
                    School Type
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { value: "all", label: "All" },
                      { value: "college", label: "4-Year College" },
                      { value: "community_college", label: "Community College" },
                    ].map((type) => (
                      <button
                        key={type.value}
                        onClick={() => { setSchoolType(type.value as any); setCurrentPage(1); }}
                        className={cn(
                          "px-3 py-1.5 rounded-lg text-sm font-bold transition-all",
                          schoolType === type.value
                            ? "bg-primary text-white"
                            : "bg-white border-2 border-slate-100 text-slate-500 hover:border-slate-200"
                        )}
                      >
                        {type.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 flex-1 max-w-[200px] relative md:pt-0">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-wider">
                      State
                    </label>
                  </div>
                  <Select
                    value={selectedState}
                    onValueChange={(v) => { setSelectedState(v); setCurrentPage(1); }}
                  >
                    <SelectTrigger className={cn(
                      "w-full h-[36px] px-3 rounded-lg border-2 bg-white text-sm font-bold outline-none focus:ring-4 focus:ring-primary/10 transition-all text-left",
                      selectedState === "all"
                        ? "border-slate-100 text-slate-500 hover:border-slate-200"
                        : "border-primary/30 text-primary bg-primary/5"
                    )}>
                      <SelectValue placeholder="All States" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[300px]">
                      <SelectItem value="all" className="font-bold text-primary">All States</SelectItem>
                      {US_STATES.map((state) => (
                        <SelectItem key={state} value={state} className="font-medium text-slate-700">
                          {state}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Loading */}
          {isLoadingEquivalencies && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          )}

          {/* Equivalency Cards */}
          {!isLoadingEquivalencies && (
            <div className="space-y-3">
              {visibleEquivalencies.map((eq) => {
                // Use out-of-state tuition for source school if it's not in the student's home state
                const sourceInState = homeState && eq.source_school_state === homeState;
                const sourceCost = sourceInState
                  ? eq.source_cost_per_credit_in_state
                  : (eq.source_cost_per_credit_out_of_state || eq.source_cost_per_credit_in_state);
                const targetInState = homeState && eq.target_school_state === homeState;
                const targetCost = targetInState
                  ? eq.target_cost_per_credit_in_state
                  : (eq.target_cost_per_credit_out_of_state || eq.target_cost_per_credit_in_state);

                const savings = targetCost && sourceCost
                  ? Math.round(Math.max((targetCost - sourceCost) * 3, 0) * 100) / 100
                  : null;

                return (
                  <div
                    key={eq.equivalency_id}
                    className="group bg-white rounded-2xl border-2 border-slate-100 hover:border-slate-200 hover:shadow-lg hover:shadow-slate-100/80 transition-all"
                  >
                    <div className="p-5">
                      <div className="flex flex-col md:flex-row md:items-start gap-4">
                        {/* Left: Course + School Info */}
                        <div className="flex-1 min-w-0 space-y-3">
                          {/* Course Name */}
                          <div>
                            <p className="text-lg font-black text-slate-800 leading-tight">
                              {mode === "replacement" ? eq.source_code : eq.target_code}
                            </p>
                            <p className="text-sm font-medium text-slate-500 mt-0.5">
                              {(mode === "replacement" ? eq.source_title : eq.target_title) || "Course"}
                            </p>
                          </div>

                          {/* School */}
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                              <GraduationCap className="w-4 h-4 text-slate-400" />
                            </div>
                            <div className="min-w-0">
                              {(() => {
                                const schoolId = mode === "replacement" ? eq.source_school_id : eq.target_school_id;
                                const schoolName = mode === "replacement" ? eq.source_school_name : eq.target_school_name;
                                if (schoolId && schoolName) {
                                  return (
                                    <Link
                                      href={`/school/${schoolId}`}
                                      onClick={(e) => e.stopPropagation()}
                                      className="text-sm font-bold text-primary hover:text-primary/80 hover:underline transition-colors truncate block"
                                    >
                                      {schoolName}
                                    </Link>
                                  );
                                }
                                return (
                                  <span className="inline-flex items-center gap-1 text-sm font-bold text-slate-400 blur-sm select-none">
                                    <Lock className="w-3 h-3 shrink-0" />
                                    Pro only
                                  </span>
                                );
                              })()}
                              {eq.source_school_state && mode === "replacement" && (
                                <p className="text-xs font-medium text-slate-400 flex items-center gap-1">
                                  <MapPin className="w-3 h-3 shrink-0" />
                                  {eq.source_school_city ? `${eq.source_school_city}, ` : ""}{eq.source_school_state}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Metadata pills */}
                          <div className="flex flex-wrap gap-1.5">
                            {eq.source_institution_level && mode === "replacement" && (
                              <span className={cn(
                                "inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold",
                                eq.source_institution_level === 2
                                  ? "bg-blue-50 text-blue-600"
                                  : "bg-violet-50 text-violet-600"
                              )}>
                                {eq.source_institution_level === 2 ? "Community College" : "4-Year University"}
                              </span>
                            )}
                            {eq.source_cost_per_credit_in_state && mode === "replacement" && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 text-[11px] font-bold text-slate-500">
                                <DollarSign className="w-3 h-3" />
                                {eq.source_cost_per_credit_in_state}/credit
                              </span>
                            )}
                            {eq.review_year && (
                              <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-50 text-[11px] font-bold text-slate-400">
                                Reviewed {eq.review_year}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Right: Savings + Actions */}
                        <div className="flex flex-row md:flex-col items-center md:items-end gap-3 shrink-0">
                          {savings !== null && savings > 0 ? (
                            <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100 rounded-2xl px-4 py-3 text-center min-w-[90px]">
                              <p className="text-xl font-black text-green-600">${savings.toLocaleString()}</p>
                              <p className="text-[10px] font-bold text-green-500/70 uppercase tracking-wider">savings</p>
                            </div>
                          ) : (
                            <div className="bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 text-center min-w-[90px]">
                              <p className="text-sm font-black text-slate-300">—</p>
                              <p className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">savings</p>
                            </div>
                          )}

                          <div className="flex gap-2">
                            {eq.source_school_website && mode === "replacement" && (
                              <a
                                href={eq.source_school_website.startsWith("http") ? eq.source_school_website : `https://${eq.source_school_website}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-9 h-9 rounded-xl flex items-center justify-center bg-white border-2 border-slate-100 text-slate-400 hover:border-primary/30 hover:text-primary transition-all"
                                title="Visit school website"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            )}
                            <button
                              onClick={() => handleBookmark(eq.equivalency_id)}
                              disabled={isPending}
                              title={userPlan === "free" ? "Upgrade to Pro" : eq.is_bookmarked ? "Remove bookmark" : "Bookmark this course"}
                              className={cn(
                                "w-9 h-9 rounded-xl flex items-center justify-center transition-all",
                                eq.is_bookmarked
                                  ? "bg-primary/10 border-2 border-primary/30 text-primary"
                                  : userPlan === "free"
                                    ? "bg-slate-50 border-2 border-slate-100 text-slate-400 cursor-not-allowed"
                                    : "bg-white border-2 border-slate-100 text-slate-400 hover:border-primary/30 hover:text-primary"
                              )}
                            >
                              {eq.is_bookmarked ? (
                                <BookmarkCheck className="w-4 h-4" strokeWidth={2.5} />
                              ) : (
                                <Bookmark className="w-4 h-4" strokeWidth={2} />
                              )}
                            </button>
                            {/* Add to Planner */}
                            <div className="relative">
                              <button
                                onClick={() => {
                                  if (userPlan === "free") {
                                    toast.error("Upgrade to Pro to add courses to your planner");
                                    return;
                                  }
                                  if (eq.is_planned) {
                                    toast.info("Already in your planner");
                                    return;
                                  }
                                  openPlannerPicker(eq.equivalency_id);
                                }}
                                title={
                                  userPlan === "free"
                                    ? "Upgrade to Pro"
                                    : eq.is_planned
                                      ? "Already in your planner"
                                      : "Add to Planner"
                                }
                                className={cn(
                                  "w-9 h-9 rounded-xl flex items-center justify-center transition-all",
                                  userPlan === "free"
                                    ? "bg-slate-50 border-2 border-slate-100 text-slate-400 cursor-not-allowed"
                                    : eq.is_planned
                                      ? "bg-primary/10 border-2 border-primary/30 text-primary cursor-default"
                                      : plannerEqId === eq.equivalency_id
                                        ? "bg-primary/10 border-2 border-primary/30 text-primary"
                                        : "bg-white border-2 border-slate-100 text-slate-400 hover:border-primary/30 hover:text-primary"
                                )}
                              >
                                {eq.is_planned
                                  ? <CalendarCheck className="w-4 h-4" />
                                  : <CalendarPlus className="w-4 h-4" />}
                              </button>
                              {plannerEqId === eq.equivalency_id && (
                                <div className="absolute right-0 top-full mt-1 z-20 bg-white border-2 border-slate-100 rounded-xl shadow-lg p-1.5 min-w-[160px]">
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
                                        onClick={() => handleAddToPlanner(sem.id, eq)}
                                        className="w-full text-left px-3 py-2 text-sm font-bold text-slate-600 hover:bg-primary/5 hover:text-primary rounded-lg transition-colors"
                                      >
                                        {sem.label}
                                      </button>
                                    ))
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Pro Upsell */}
              {hiddenCount > 0 && (
                <Card className="border-2 border-primary/20 rounded-2xl bg-gradient-to-r from-primary/5 via-accent to-primary/5 overflow-hidden">
                  <CardContent className="p-6 md:p-8 flex flex-col md:flex-row items-center gap-6">
                    <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center shrink-0">
                      <Lock className="w-7 h-7 text-primary" />
                    </div>
                    <div className="flex-1 text-center md:text-left">
                      <h3 className="text-lg font-black text-slate-800 mb-1">
                        {totalEquivalencies - FREE_LIMIT}+ more schools available
                      </h3>
                      <p className="text-sm font-bold text-slate-500">
                        Upgrade to Pro to see all schools, full details, and save courses to your planner.
                      </p>
                    </div>
                    <Button onClick={() => router.push("/settings")} className="h-11 rounded-xl px-6 font-extrabold text-sm shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all shrink-0">
                      Upgrade to Pro
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Empty State */}
              {equivalencies.length === 0 && !isLoadingEquivalencies && (
                <Card className="border-2 border-slate-100 rounded-2xl">
                  <CardContent className="p-12 text-center">
                    <Search className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                    <p className="text-lg font-bold text-slate-400">No equivalencies found</p>
                    <p className="text-sm text-slate-400 mt-1">
                      Try adjusting your filters.
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Pagination */}
              {userPlan === "pro" && totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 pt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="h-9 rounded-xl font-bold"
                  >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    Previous
                  </Button>
                  <span className="text-sm font-bold text-slate-500">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="h-9 rounded-xl font-bold"
                  >
                    Next
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
