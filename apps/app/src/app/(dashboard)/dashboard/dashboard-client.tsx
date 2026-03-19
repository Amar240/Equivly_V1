"use client";

import { useState, useEffect, useTransition } from "react";
import { Card, CardContent, Button, Input } from "@repo/ui";
import {
  DollarSign,
  CalendarDays,
  Bookmark,
  CheckSquare,
  Plus,
  Trash2,
  Check,
  X,
  ArrowRight,
  Loader2,
  Sparkles,
  BookOpen,
} from "lucide-react";
import { cn } from "@repo/ui";
import Link from "next/link";
import { toast } from "sonner";
import {
  getNotes,
  addNote,
  toggleNote,
  deleteNote,
  type Note,
} from "@/app/actions/notes";
import { PricingModal } from "@/components/dashboard/pricing-modal";

interface DashboardClientProps {
  firstName: string;
  useCase: string;
  schoolName: string | null;
  bookmarkCount: number;
  semesterCount: number;
  plannedCourseCount: number;
  potentialSavings: number;
  userPlan: "free" | "pro";
  isSupported: boolean;
}

export default function DashboardClient({
  firstName,
  useCase,
  schoolName,
  bookmarkCount,
  semesterCount,
  plannedCourseCount,
  potentialSavings,
  userPlan,
  isSupported,
}: DashboardClientProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoadingNotes, setIsLoadingNotes] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [newNoteTitle, setNewNoteTitle] = useState("");
  const [showAddNote, setShowAddNote] = useState(false);

  const greetingText =
    useCase === "TRANSFER"
      ? "Plan your transfer path"
      : useCase === "EXPLORE"
        ? "Explore your credit options"
        : "Save money on your courses";

  useEffect(() => {
    loadNotes();
  }, []);

  async function loadNotes() {
    setIsLoadingNotes(true);
    const result = await getNotes();
    if (!result.error) setNotes(result.data);
    setIsLoadingNotes(false);
  }

  async function handleAddNote() {
    if (!newNoteTitle.trim()) return;
    startTransition(async () => {
      const result = await addNote(newNoteTitle.trim());
      if (result.error) {
        toast.error(result.error);
      } else {
        setNewNoteTitle("");
        setShowAddNote(false);
        await loadNotes();
      }
    });
  }

  async function handleToggleNote(id: string, completed: boolean) {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_completed: completed } : n))
    );
    startTransition(async () => {
      const result = await toggleNote(id, completed);
      if (result.error) toast.error(result.error);
    });
  }

  async function handleDeleteNote(id: string) {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    startTransition(async () => {
      const result = await deleteNote(id);
      if (result.error) toast.error(result.error);
    });
  }

  const completedNotes = notes.filter((n) => n.is_completed).length;

  return (
    <div className="p-6 md:p-8 pt-8 md:pt-12 max-w-6xl mx-auto w-full space-y-6">
      {userPlan === "free" && <PricingModal isSupported={isSupported} />}
      
      {/* Header */}
      <div className="space-y-1 animate-fade-in-up">
        <h1 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900">
          Welcome back, {firstName} 👋
        </h1>
        <p className="text-base text-slate-500 font-medium flex flex-col md:block">
          <span>{greetingText}</span>
          {schoolName && (
            <span className="text-primary mt-0.5 md:mt-0">
              <span className="hidden md:inline"> </span>at {schoolName}
            </span>
          )}
        </p>
      </div>

      {!isSupported && schoolName && (
        <div className="flex bg-amber-50 border-2 border-amber-200 p-4 rounded-xl items-start gap-4 animate-fade-in-up">
          <div className="bg-amber-100 p-2 rounded-lg shrink-0">
            <Sparkles className="w-5 h-5 text-amber-600" />
          </div>
          <div className="space-y-1">
            <h3 className="text-amber-900 font-bold">Transfer data is on its way!</h3>
            <p className="text-sm text-amber-700/90 font-medium">
              We don't have course equivalencies for {schoolName} yet, so a few features like the Explorer are temporarily locked. You can still map out your degree manually using the Course Planner!
            </p>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Link href={userPlan === "pro" ? "/bookmarks" : "/settings?scroll=pricing"}>
          <Card className="border-2 border-slate-100 hover:border-primary/30 rounded-2xl transition-all hover:shadow-md group cursor-pointer">
            <CardContent className="p-4">
              <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center mb-3 group-hover:bg-green-100 transition-colors">
                <DollarSign className="w-5 h-5 text-green-600" />
              </div>
              {!isSupported ? (
                <p className="text-lg font-black text-slate-400">Unavailable</p>
              ) : userPlan === "pro" ? (
                <p className="text-2xl font-black text-slate-800">
                  {potentialSavings > 0 ? `$${potentialSavings.toLocaleString()}` : "$$$"}
                </p>
              ) : (
                <p className="text-lg font-black text-slate-400">Upgrade to find out!</p>
              )}
              <p className="text-xs font-bold text-slate-400 mt-0.5">
                {!isSupported ? "School not supported" : "Potential savings"}
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/planner">
          <Card className="border-2 border-slate-100 hover:border-primary/30 rounded-2xl transition-all hover:shadow-md group cursor-pointer">
            <CardContent className="p-4">
              <div className="w-10 h-10 bg-violet-50 rounded-xl flex items-center justify-center mb-3 group-hover:bg-violet-100 transition-colors">
                <CalendarDays className="w-5 h-5 text-violet-500" />
              </div>
              <p className="text-2xl font-black text-slate-800">{plannedCourseCount}</p>
              <p className="text-xs font-bold text-slate-400 mt-0.5">
                Planned courses
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/bookmarks">
          <Card className="border-2 border-slate-100 hover:border-primary/30 rounded-2xl transition-all hover:shadow-md group cursor-pointer">
            <CardContent className="p-4">
              <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center mb-3 group-hover:bg-orange-100 transition-colors">
                <Bookmark className="w-5 h-5 text-orange-500" />
              </div>
              <p className="text-2xl font-black text-slate-800">{bookmarkCount}</p>
              <p className="text-xs font-bold text-slate-400 mt-0.5">
                Saved courses
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/planner">
          <Card className="border-2 border-slate-100 hover:border-primary/30 rounded-2xl transition-all hover:shadow-md group cursor-pointer">
            <CardContent className="p-4">
              <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center mb-3 group-hover:bg-green-100 transition-colors">
                <BookOpen className="w-5 h-5 text-green-500" />
              </div>
              <p className="text-2xl font-black text-slate-800">{semesterCount}</p>
              <p className="text-xs font-bold text-slate-400 mt-0.5">
                Semesters planned
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Notes / Checklist */}
        <Card className="border-2 border-slate-100 rounded-2xl">
          <div className="flex items-center justify-between p-5 border-b-2 border-slate-50">
            <div className="flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-primary" />
              <h2 className="font-black text-slate-800">My Checklist</h2>
              {notes.length > 0 && (
                <span className="text-xs font-bold text-slate-400">
                  {completedNotes}/{notes.length}
                </span>
              )}
            </div>
            <button
              onClick={() => setShowAddNote(!showAddNote)}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-primary hover:bg-primary/10 transition-all"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <CardContent className="p-4 space-y-2 min-h-[120px]">
            {/* Add Note Form */}
            {showAddNote && (
              <div className="flex gap-2 animate-in fade-in duration-150">
                <Input
                  placeholder="Add a task..."
                  value={newNoteTitle}
                  onChange={(e) => setNewNoteTitle(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddNote()}
                  className="h-9 rounded-lg text-sm flex-1"
                  autoFocus
                />
                <Button
                  size="sm"
                  className="h-9 rounded-lg text-xs font-bold px-3"
                  onClick={handleAddNote}
                  disabled={isPending}
                >
                  Add
                </Button>
              </div>
            )}

            {/* Notes List */}
            {isLoadingNotes && (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="w-5 h-5 animate-spin text-slate-300" />
              </div>
            )}

            {!isLoadingNotes && notes.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-6">
                No tasks yet. Add one to track your progress.
              </p>
            )}

            {notes.map((note) => (
              <div
                key={note.id}
                className={cn(
                  "flex items-center gap-3 p-2.5 rounded-xl transition-all group",
                  note.is_completed ? "opacity-60" : ""
                )}
              >
                <button
                  onClick={() => handleToggleNote(note.id, !note.is_completed)}
                  className={cn(
                    "w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all",
                    note.is_completed
                      ? "border-green-500 bg-green-500 text-white"
                      : "border-slate-200 hover:border-primary/50"
                  )}
                >
                  {note.is_completed && <Check className="w-3 h-3" />}
                </button>
                <span
                  className={cn(
                    "text-sm font-medium flex-1",
                    note.is_completed
                      ? "line-through text-slate-400"
                      : "text-slate-700"
                  )}
                >
                  {note.title}
                </span>
                <button
                  onClick={() => handleDeleteNote(note.id)}
                  className="w-6 h-6 rounded-md flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 opacity-100 md:opacity-0 group-hover:opacity-100 transition-all shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="space-y-4">
          {/* Quick Action Cards */}
          <Card className="border-2 border-slate-100 rounded-2xl">
            <CardContent className="p-5 space-y-3">
              <h2 className="font-black text-slate-800 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                Quick Actions
              </h2>
              <Link href="/explore">
                <div className="flex items-center justify-between p-3 rounded-xl border-2 border-slate-100 hover:border-primary/30 hover:bg-primary/5 transition-all cursor-pointer group">
                  <span className="text-sm font-bold text-slate-600 group-hover:text-primary transition-colors">
                    Search for equivalent courses
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-primary transition-colors" />
                </div>
              </Link>
              <Link href="/planner">
                <div className="flex items-center justify-between p-3 rounded-xl border-2 border-slate-100 hover:border-primary/30 hover:bg-primary/5 transition-all cursor-pointer group mt-2">
                  <span className="text-sm font-bold text-slate-600 group-hover:text-primary transition-colors">
                    Plan your next semester
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-primary transition-colors" />
                </div>
              </Link>
              <Link href="/bookmarks">
                <div className="flex items-center justify-between p-3 rounded-xl border-2 border-slate-100 hover:border-primary/30 hover:bg-primary/5 transition-all cursor-pointer group mt-2">
                  <span className="text-sm font-bold text-slate-600 group-hover:text-primary transition-colors">
                    Email advisor about saved courses
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-primary transition-colors" />
                </div>
              </Link>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
