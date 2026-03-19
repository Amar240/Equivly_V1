"use client";

import { useState, useTransition } from "react";
import { MessageSquarePlus, Send, X } from "lucide-react";
import { Button } from "@repo/ui";
import { cn } from "@repo/ui";
import { submitFeedback } from "@/app/actions/notes";
import { toast } from "sonner";

export default function FeedbackButton() {
  const [open, setOpen] = useState(false);
  const [feedbackType, setFeedbackType] = useState("suggestion");
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [device, setDevice] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleClose() {
    setOpen(false);
    setFeedbackMessage("");
    setDevice("");
    setFeedbackType("suggestion");
  }

  function handleSubmit() {
    if (!feedbackMessage.trim()) return;
    if (feedbackType === "bug" && !device.trim()) {
      toast.error("Please specify your device/browser.");
      return;
    }

    const finalMessage = feedbackType === "bug"
      ? `[Device: ${device.trim()}]\n\n${feedbackMessage.trim()}`
      : feedbackMessage.trim();

    startTransition(async () => {
      const result = await submitFeedback(feedbackType, finalMessage);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Thank you for your feedback!");
        handleClose();
      }
    });
  }

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-18 md:bottom-6 right-4 md:right-6 z-50 flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-full shadow-lg hover:shadow-xl hover:bg-primary/90 transition-all font-bold text-sm"
      >
        <MessageSquarePlus className="w-4 h-4" />
        Feedback
      </button>

      {/* Popover panel */}
      {open && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={handleClose}
          />

          {/* Panel */}
          <div className="fixed bottom-36 md:bottom-20 right-4 md:right-6 z-50 w-[calc(100vw-2rem)] max-w-80 bg-white rounded-2xl shadow-2xl border-2 border-slate-100 p-5 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-200">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-slate-800 flex items-center gap-2">
                <MessageSquarePlus className="w-4 h-4 text-primary" />
                Share Feedback
              </h3>
              <button
                onClick={handleClose}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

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

            {feedbackType === "bug" && (
              <input
                type="text"
                placeholder="What device/browser are you on?"
                value={device}
                onChange={(e) => setDevice(e.target.value)}
                className="w-full h-10 rounded-xl border-2 border-slate-200 px-3 text-sm focus:border-primary/50 focus:ring-4 focus:ring-primary/10 transition-all outline-none"
              />
            )}

            <textarea
              placeholder="Tell us what's on your mind..."
              value={feedbackMessage}
              onChange={(e) => setFeedbackMessage(e.target.value)}
              className="w-full h-24 rounded-xl border-2 border-slate-200 p-3 text-sm resize-none focus:border-primary/50 focus:ring-4 focus:ring-primary/10 transition-all outline-none"
            />

            <div className="flex gap-2">
              <Button
                size="sm"
                className="flex-1 h-9 rounded-lg text-xs font-bold"
                onClick={handleSubmit}
                disabled={isPending || !feedbackMessage.trim() || (feedbackType === "bug" && !device.trim())}
              >
                <Send className="w-3.5 h-3.5 mr-1.5" />
                Send
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-9 rounded-lg text-xs font-bold text-slate-400"
                onClick={handleClose}
              >
                Cancel
              </Button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
