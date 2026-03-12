"use client";

import { useState, useEffect, useTransition } from "react";
import { Card, CardContent, Button, Input } from "@repo/ui";
import {
  Plus,
  Trash2,
  GraduationCap,
  ArrowLeftRight,
  Loader2,
  BookOpen,
  X,
  ChevronDown,
} from "lucide-react";
import { cn } from "@repo/ui";
import { toast } from "sonner";
import Link from "next/link";
import {
  getSemesters,
  addSemester,
  deleteSemester,
  addPlannedCourse,
  removePlannedCourse,
  updateAcademicSystem,
  type Semester,
} from "@/app/actions/planner";

const SEMESTER_TERMS = [
  { value: "fall", label: "Fall" },
  { value: "spring", label: "Spring" },
  { value: "summer", label: "Summer" },
  { value: "winter", label: "Winter" },
];

const QUARTER_TERMS = [
  { value: "fall", label: "Fall" },
  { value: "winter", label: "Winter" },
  { value: "spring", label: "Spring" },
  { value: "summer", label: "Summer" },
];

interface PlannerClientProps {
  academicSystem: "semester" | "quarter";
  schoolName: string | null;
  schoolId: string | null;
}

export default function PlannerClient({
  academicSystem: initialSystem,
  schoolName,
  schoolId,
}: PlannerClientProps) {
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [academicSystem, setAcademicSystem] = useState(initialSystem);
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [showAddTerm, setShowAddTerm] = useState(false);
  const [newTermType, setNewTermType] = useState("fall");
  const [newTermYear, setNewTermYear] = useState(new Date().getFullYear());
  const [addingCourseToSemester, setAddingCourseToSemester] = useState<string | null>(null);
  const [newCourseCode, setNewCourseCode] = useState("");
  const [newCourseTitle, setNewCourseTitle] = useState("");
  const [newCourseCredits, setNewCourseCredits] = useState("3");

  const termLabel = academicSystem === "quarter" ? "Quarter" : "Semester";
  const terms = academicSystem === "quarter" ? QUARTER_TERMS : SEMESTER_TERMS;

  useEffect(() => {
    loadSemesters();
  }, []);

  async function loadSemesters() {
    setIsLoading(true);
    const result = await getSemesters();
    if (result.error) {
      toast.error(result.error);
    } else {
      setSemesters(result.data);
    }
    setIsLoading(false);
  }

  async function handleSystemChange(system: "semester" | "quarter") {
    setAcademicSystem(system);
    startTransition(async () => {
      const result = await updateAcademicSystem(system);
      if (result.error) toast.error(result.error);
    });
  }

  async function handleAddTerm() {
    const termInfo = terms.find((t) => t.value === newTermType);
    const label = `${termInfo?.label || newTermType} ${newTermYear}`;
    startTransition(async () => {
      const result = await addSemester(label, newTermType, newTermYear);
      if (result.error) {
        toast.error(result.error);
      } else {
        setShowAddTerm(false);
        await loadSemesters();
        toast.success(`${label} added`);
      }
    });
  }

  async function handleDeleteTerm(id: string, label: string) {
    startTransition(async () => {
      const result = await deleteSemester(id);
      if (result.error) {
        toast.error(result.error);
      } else {
        setSemesters((prev) => prev.filter((s) => s.id !== id));
        toast.success(`${label} removed`);
      }
    });
  }

  async function handleAddCourse(semesterId: string) {
    if (!newCourseCode.trim() && !newCourseTitle.trim()) {
      toast.error("Enter a course code or title");
      return;
    }

    startTransition(async () => {
      const result = await addPlannedCourse(semesterId, {
        custom_code: newCourseCode.trim() || undefined,
        custom_title: newCourseTitle.trim() || undefined,
        credits: parseInt(newCourseCredits) || 3,
      });
      if (result.error) {
        toast.error(result.error);
      } else {
        setAddingCourseToSemester(null);
        resetCourseForm();
        await loadSemesters();
        toast.success("Course added");
      }
    });
  }

  async function handleRemoveCourse(courseId: string) {
    startTransition(async () => {
      const result = await removePlannedCourse(courseId);
      if (result.error) {
        toast.error(result.error);
      } else {
        setSemesters((prev) =>
          prev.map((s) => ({
            ...s,
            courses: s.courses.filter((c) => c.id !== courseId),
          }))
        );
      }
    });
  }

  function resetCourseForm() {
    setNewCourseCode("");
    setNewCourseTitle("");
    setNewCourseCredits("3");
  }

  // Stats
  const totalCredits = semesters.reduce(
    (acc, s) => acc + s.courses.reduce((a, c) => a + c.credits, 0),
    0
  );
  const transferCredits = semesters.reduce(
    (acc, s) => acc + s.courses.filter((c) => c.is_transfer).reduce((a, c) => a + c.credits, 0),
    0
  );
  const totalCourses = semesters.reduce((a, s) => a + s.courses.length, 0);

  return (
    <div className="p-6 md:p-8 pt-8 md:pt-12 max-w-6xl mx-auto w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 animate-fade-in-up">
        <div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900">
            Course Planner
          </h1>
          <p className="text-base text-slate-500 font-medium mt-1">
            {schoolName
              ? `Plan your path at ${schoolName}`
              : "Organize your courses semester by semester."}
          </p>
        </div>

        {/* Academic System Toggle */}
        <div className="flex gap-2 bg-slate-50/80 p-1 rounded-xl border border-slate-100 w-fit shrink-0">
          <button
            onClick={() => handleSystemChange("semester")}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-bold transition-all",
              academicSystem === "semester"
                ? "bg-white text-primary shadow-sm border border-slate-100"
                : "text-slate-500 hover:text-slate-700"
            )}
          >
            Semesters
          </button>
          <button
            onClick={() => handleSystemChange("quarter")}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-bold transition-all",
              academicSystem === "quarter"
                ? "bg-white text-primary shadow-sm border border-slate-100"
                : "text-slate-500 hover:text-slate-700"
            )}
          >
            Quarters
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white border-2 border-slate-100 rounded-2xl p-4 text-center">
          <p className="text-2xl font-black text-slate-800">{totalCredits}</p>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">
            Total Credits
          </p>
        </div>
        <div className="bg-white border-2 border-slate-100 rounded-2xl p-4 text-center">
          <p className="text-2xl font-black text-primary">{transferCredits}</p>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">
            Transfer Credits
          </p>
        </div>
        <div className="bg-white border-2 border-slate-100 rounded-2xl p-4 text-center">
          <p className="text-2xl font-black text-slate-800">{totalCourses}</p>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">
            Courses
          </p>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs font-bold">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-white border-2 border-slate-200" />
          <span className="text-slate-500">University Course</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-primary/10 border-2 border-primary/30" />
          <span className="text-primary">Transfer Course</span>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      )}

      {/* Terms Grid */}
      {!isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {semesters.map((sem) => {
            const semCredits = sem.courses.reduce((a, c) => a + c.credits, 0);
            return (
              <Card key={sem.id} className="border-2 border-slate-100 rounded-2xl overflow-hidden">
                {/* Term Header */}
                <div className="flex items-center justify-between p-4 border-b-2 border-slate-50 bg-white">
                  <div>
                    <h3 className="font-black text-slate-800">{sem.label}</h3>
                    <p className="text-xs font-bold text-slate-400 mt-0.5">
                      {sem.courses.length} courses · {semCredits} credits
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteTerm(sem.id, sem.label)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all"
                    disabled={isPending}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <CardContent className="p-3 space-y-2 min-h-[80px]">
                  {/* Course Cards */}
                  {sem.courses.map((course) => {
                    const code = course.db_code || course.custom_code || "—";
                    const title = course.db_title || course.custom_title || "Untitled";

                    return (
                      <div
                        key={course.id}
                        className={cn(
                          "flex items-center gap-3 p-3 rounded-xl border-2 transition-all group",
                          course.is_transfer
                            ? "bg-primary/5 border-primary/15 hover:border-primary/30"
                            : "bg-white border-slate-100 hover:border-slate-200"
                        )}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-slate-800 truncate">
                            {code}
                          </p>
                          <p className="text-xs font-medium text-slate-500 truncate">
                            {title}
                          </p>
                          {course.is_transfer && course.source_school_name && (
                            <p className="text-[10px] font-bold text-primary mt-0.5 flex items-center gap-1">
                              <ArrowLeftRight className="w-3 h-3" />
                              {course.source_school_name}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span className="text-xs font-black text-slate-400">
                            {course.credits}cr
                          </span>
                          {!course.is_transfer && course.has_equivalencies && (
                            <Link
                              href={`/explore?q=${encodeURIComponent(course.custom_code || course.db_code || "")}`}
                              className="text-[10px] font-black text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-md uppercase border border-amber-200 hover:bg-amber-100 transition-colors"
                              onClick={(e) => e.stopPropagation()}
                            >
                              Equiv. Avail.
                            </Link>
                          )}
                        </div>
                        <button
                          onClick={() => handleRemoveCourse(course.id)}
                          className="w-6 h-6 rounded-md flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all shrink-0"
                          disabled={isPending}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}

                  {/* Add Course Form */}
                  {addingCourseToSemester === sem.id ? (
                    <div className="space-y-2 p-3 rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 animate-in fade-in duration-200">
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          placeholder="Code (e.g. CS 101)"
                          value={newCourseCode}
                          onChange={(e) => setNewCourseCode(e.target.value)}
                          className="h-9 rounded-lg text-sm"
                        />
                        <Input
                          placeholder="Credits"
                          type="number"
                          min="1"
                          max="12"
                          value={newCourseCredits}
                          onChange={(e) => setNewCourseCredits(e.target.value)}
                          className="h-9 rounded-lg text-sm"
                        />
                      </div>
                      <Input
                        placeholder="Title (e.g. Intro to Computer Science)"
                        value={newCourseTitle}
                        onChange={(e) => setNewCourseTitle(e.target.value)}
                        className="h-9 rounded-lg text-sm"
                      />

                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="flex-1 h-8 rounded-lg text-xs font-bold"
                          onClick={() => handleAddCourse(sem.id)}
                          disabled={isPending}
                        >
                          {isPending ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            "Add"
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 rounded-lg text-xs font-bold text-slate-400"
                          onClick={() => {
                            setAddingCourseToSemester(null);
                            resetCourseForm();
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        resetCourseForm();
                        setAddingCourseToSemester(sem.id);
                      }}
                      className="w-full flex items-center justify-center gap-2 p-2.5 rounded-xl border-2 border-dashed border-slate-200 text-xs font-bold text-slate-400 hover:border-primary/30 hover:text-primary hover:bg-primary/5 transition-all"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Course
                    </button>
                  )}
                </CardContent>
              </Card>
            );
          })}

          {/* Add Term Card */}
          {semesters.length > 0 && !showAddTerm ? (
            <button
              onClick={() => setShowAddTerm(true)}
              className="flex flex-col items-center justify-center gap-3 p-8 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400 hover:border-primary/30 hover:text-primary hover:bg-primary/5 transition-all min-h-[200px]"
            >
              <Plus className="w-6 h-6" />
              <span className="font-bold">Add {termLabel}</span>
            </button>
          ) : showAddTerm ? (
            <Card className="border-2 border-primary/20 rounded-2xl bg-primary/5">
              <CardContent className="p-5 space-y-4">
                <h3 className="font-black text-slate-800">
                  New {termLabel}
                </h3>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    {terms.map((term) => (
                      <button
                        key={term.value}
                        onClick={() => setNewTermType(term.value)}
                        className={cn(
                          "px-3 py-2 rounded-lg text-sm font-bold transition-all",
                          newTermType === term.value
                            ? "bg-primary text-white"
                            : "bg-white border-2 border-slate-100 text-slate-500 hover:border-slate-200"
                        )}
                      >
                        {term.label}
                      </button>
                    ))}
                  </div>
                  <Input
                    type="number"
                    placeholder="Year"
                    value={newTermYear}
                    onChange={(e) => setNewTermYear(parseInt(e.target.value) || new Date().getFullYear())}
                    className="h-10 rounded-lg text-sm"
                  />
                  <div className="flex gap-2">
                    <Button
                      className="flex-1 h-10 rounded-lg font-bold text-sm"
                      onClick={handleAddTerm}
                      disabled={isPending}
                    >
                      {isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        `Add ${termLabel}`
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      className="h-10 rounded-lg font-bold text-sm text-slate-400"
                      onClick={() => setShowAddTerm(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : null}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && semesters.length === 0 && !showAddTerm && (
        <Card className="border-2 border-slate-100 rounded-2xl">
          <CardContent className="p-12 text-center">
            <BookOpen className="w-12 h-12 text-slate-200 mx-auto mb-4" />
            <p className="text-lg font-bold text-slate-400">No terms yet</p>
            <p className="text-sm text-slate-400 mt-1 mb-4">
              Add your first {termLabel.toLowerCase()} to start planning.
            </p>
            <Button
              onClick={() => setShowAddTerm(true)}
              className="rounded-xl font-bold"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add {termLabel}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
