"use client";

import { useState, useEffect, useTransition } from "react";
import { Card, CardContent, Button, Input } from "@repo/ui";
import {
  Compass,
  CalendarDays,
  Bookmark,
  CheckSquare,
  Plus,
  Trash2,
  Check,
  X,
  ArrowRight,
  Loader2,
  MessageSquarePlus,
  Send,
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
  submitFeedback,
  type Note,
} from "@/app/actions/notes";

interface DashboardClientProps {
  firstName: string;
  useCase: string;
  schoolName: string | null;
  bookmarkCount: number;
  semesterCount: number;
  plannedCourseCount: number;
}

export default function DashboardClient({
  firstName,
  useCase,
  schoolName,
  bookmarkCount,
  semesterCount,
  plannedCourseCount,
}: DashboardClientProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoadingNotes, setIsLoadingNotes] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [newNoteTitle, setNewNoteTitle] = useState("");
  const [showAddNote, setShowAddNote] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackType, setFeedbackType] = useState("suggestion");
  const [feedbackMessage, setFeedbackMessage] = useState("");

  const greetingText =
    useCase === "TRANSFER"
      ? "Plan your transfer path"
      : useCase === "EXPLORE"
      ? "Explore your credit options"
      : "Find courses & save money";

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

  async function handleSubmitFeedback() {
    if (!feedbackMessage.trim()) return;
    startTransition(async () => {
      const result = await submitFeedback(feedbackType, feedbackMessage.trim());
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Thank you for your feedback!");
        setFeedbackMessage("");
        setShowFeedback(false);
      }
    });
  }

  const completedNotes = notes.filter((n) => n.is_completed).length;

  return (
    <div className="p-6 md:p-8 pt-8 md:pt-12 max-w-6xl mx-auto w-full space-y-6">
      {/* Header */}
      <div className="space-y-1 animate-fade-in-up">
        <h1 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900">
          Welcome back, {firstName} 👋
        </h1>
        <p className="text-base text-slate-500 font-medium">
          {greetingText}
          {schoolName && (
            <span className="text-primary"> at {schoolName}</span>
          )}
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Link href="/explore">
          <Card className="border-2 border-slate-100 hover:border-primary/30 rounded-2xl transition-all hover:shadow-md group cursor-pointer">
            <CardContent className="p-4">
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                <Compass className="w-5 h-5 text-primary" />
              </div>
              <p className="text-2xl font-black text-slate-800">Explorer</p>
              <p className="text-xs font-bold text-slate-400 mt-0.5">
                Find equivalencies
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
                Terms planned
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
                  className="w-6 h-6 rounded-md flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all shrink-0"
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

          {/* Feedback */}
          <Card className="border-2 border-slate-100 rounded-2xl">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-black text-slate-800 flex items-center gap-2">
                  <MessageSquarePlus className="w-5 h-5 text-primary" />
                  Feedback
                </h2>
              </div>
              {!showFeedback ? (
                <button
                  onClick={() => setShowFeedback(true)}
                  className="w-full flex items-center justify-center gap-2 p-3 rounded-xl border-2 border-dashed border-slate-200 text-sm font-bold text-slate-400 hover:border-primary/30 hover:text-primary hover:bg-primary/5 transition-all"
                >
                  <MessageSquarePlus className="w-4 h-4" />
                  Share your thoughts
                </button>
              ) : (
                <div className="space-y-3 animate-in fade-in duration-200">
                  <div className="flex gap-2">
                    {["suggestion", "bug", "feature"].map((type) => (
                      <button
                        key={type}
                        onClick={() => setFeedbackType(type)}
                        className={cn(
                          "px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all",
                          feedbackType === type
                            ? "bg-primary text-white"
                            : "bg-slate-50 text-slate-500 border border-slate-100 hover:border-slate-200"
                        )}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                  <textarea
                    placeholder="Tell us what's on your mind..."
                    value={feedbackMessage}
                    onChange={(e) => setFeedbackMessage(e.target.value)}
                    className="w-full h-20 rounded-xl border-2 border-slate-200 p-3 text-sm resize-none focus:border-primary/50 focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="flex-1 h-9 rounded-lg text-xs font-bold"
                      onClick={handleSubmitFeedback}
                      disabled={isPending || !feedbackMessage.trim()}
                    >
                      <Send className="w-3.5 h-3.5 mr-1" />
                      Send
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-9 rounded-lg text-xs font-bold text-slate-400"
                      onClick={() => setShowFeedback(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
