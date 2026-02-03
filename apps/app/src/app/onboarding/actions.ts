"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

// Validation Schemas
const basicsSchema = z.object({
  first_name: z.string().min(2, "Name must be at least 2 characters"),
  home_state: z.string().length(2, "State must be 2 characters").regex(/^[A-Z]{2}$/, "Invalid state code"),
});

const studentContextSchema = z.object({
  student_type: z.enum(["HIGH_SCHOOL", "COLLEGE"]),
  // HS fields
  graduation_date: z.string().optional(), // YYYY-MM-01
  target_college: z.string().optional(), // ID or raw string (handled in logic)
  // College fields
  current_college: z.string().optional(), // ID or raw string
  major: z.string().optional(),
});

const intentSchema = z.object({
  intents: z.array(z.string()).min(1, "Please select at least one goal"),
});

export async function updateOnboardingProfile(step: number, data: any) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  let parsed: any;
  let updates: any = { onboarding_step: step, updated_at: new Date().toISOString() };

  try {
    if (step === 1) {
      parsed = basicsSchema.parse(data);
      updates = { ...updates, ...parsed };
    } else if (step === 2) {
      // Custom validation logic for school IDs vs Unmatched names
      // We expect data to contain school IDs if they are valid UUIDs, or raw names if not
      // actually, the UI should send:
      // current_school_id (uuid | null)
      // unmatched_current_school_name (text | null)
      // etc.
      // But the schema above is loose. Let's refine the updates manually.

      const { student_type, graduation_date, major, current_school_id, unmatched_current_school_name, target_school_id, unmatched_target_school_name } = data;

      updates.student_type = student_type;
      updates.graduation_date = graduation_date;

      if (student_type === "COLLEGE") {
        updates.current_school_id = current_school_id || null;
        updates.unmatched_current_school_name = unmatched_current_school_name || null;
        updates.major = major;
      }

      // Target school applies to both (HS target, or College target if transferring?)
      // Requirement: "If High School: Target College. Optional."
      // "If College: ... (implied no target? or maybe transfer target?)"
      // Let's assume target is mostly for HS or College looking to transfer.
      updates.target_school_id = target_school_id || null;
      updates.unmatched_target_school_name = unmatched_target_school_name || null;

    } else if (step === 3) {
      parsed = intentSchema.parse(data);
      updates = {
        ...updates,
        intents: parsed.intents,
        onboarding_completed: true,
        onboarding_completed_at: new Date().toISOString()
      };
    }
  } catch (e: any) {
    return { error: e.flatten ? e.flatten().fieldErrors : e.message };
  }

  // Use upsert to ensure profile exists even if trigger failed
  const { error } = await supabase
    .from("profiles")
    .upsert({
      id: user.id,
      ...updates,
      updated_at: new Date().toISOString()
    })
    .select()
    .single();

  if (error) {
    console.error("Update profile error:", error);
    return { error: error.message };
  }

  revalidatePath("/", "layout");

  if (step === 3) {
    return { success: true, completed: true };
  }

  return { success: true };
}
