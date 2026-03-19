"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateOnboardingProfile(step: number, data: any) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  let updates: any = { onboarding_step: step, updated_at: new Date().toISOString() };

  if (step === 1) {
    // Name + State — partial save, onboarding not yet complete
    updates.full_name = data.full_name || null;
    updates.home_state = data.home_state || null;
  } else if (step === 2) {
    // School + Major + Grad Date — final step, mark complete
    updates.student_type = "COLLEGE";
    updates.use_case = "SAVE_MONEY";
    updates.graduation_date = data.graduation_date || null;
    updates.major = data.major || null;
    updates.current_school_id = data.current_school_id || null;
    updates.unmatched_current_school_name = data.unmatched_current_school_name || null;
    updates.target_school_id = data.target_school_id || null;
    updates.unmatched_target_school_name = data.unmatched_target_school_name || null;
    updates.onboarding_completed = true;
    updates.onboarding_completed_at = new Date().toISOString();
  }

  const { error } = await supabase
    .from("profiles")
    .upsert({ id: user.id, ...updates })
    .select()
    .single();

  if (error) {
    console.error("Update profile error:", error);
    return { error: error.message };
  }

  revalidatePath("/", "layout");

  return { success: true, completed: step === 2 };
}
