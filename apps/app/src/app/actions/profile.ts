"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export interface ProfileData {
  full_name: string | null;
  home_state: string | null;
  major: string | null;
  use_case: string | null;
  academic_system: string | null;
  plan: string | null;
  current_school_id: string | null;
  current_school_name: string | null;
  target_school_id: string | null;
  target_school_name: string | null;
  email: string;
}

export async function getProfile(): Promise<{ data: ProfileData | null; error: string | null }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Unauthorized" };

  const { data: profile, error } = await supabase
    .from("profiles")
    .select(`
      full_name, home_state, major,
      use_case, academic_system, plan, email,
      current_school_id, target_school_id
    `)
    .eq("id", user.id)
    .single();

  if (error) return { data: null, error: error.message };
  if (!profile) return { data: null, error: "Profile not found" };

  // Resolve school names
  let currentSchoolName: string | null = null;
  let targetSchoolName: string | null = null;

  if (profile.current_school_id) {
    const { data } = await supabase
      .from("schools")
      .select("name")
      .eq("id", profile.current_school_id)
      .single();
    currentSchoolName = data?.name || null;
  }

  if (profile.target_school_id && profile.target_school_id !== profile.current_school_id) {
    const { data } = await supabase
      .from("schools")
      .select("name")
      .eq("id", profile.target_school_id)
      .single();
    targetSchoolName = data?.name || null;
  }

  return {
    data: {
      full_name: profile.full_name,
      home_state: profile.home_state,
      major: profile.major,
      use_case: profile.use_case,
      academic_system: profile.academic_system,
      plan: profile.plan,
      current_school_id: profile.current_school_id,
      current_school_name: currentSchoolName,
      target_school_id: profile.target_school_id,
      target_school_name: targetSchoolName,
      // Use profiles.email first, fall back to auth email
      email: profile.email || user.email || "",
    },
    error: null,
  };
}

export async function updateProfile(updates: {
  full_name?: string;
  home_state?: string;
  major?: string;
  use_case?: string;
  academic_system?: string;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", user.id);

  if (error) return { error: error.message };
  revalidatePath("/settings");
  revalidatePath("/dashboard");
  return { success: true };
}
