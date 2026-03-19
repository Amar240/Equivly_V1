"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export interface ProfileData {
  full_name: string | null;
  home_state: string | null;
  major: string | null;
  use_case: string | null;
  plan: string | null;
  current_school_id: string | null;
  current_school_name: string | null;
  target_school_id: string | null;
  target_school_name: string | null;
  unmatched_current_school_name?: string | null;
  unmatched_target_school_name?: string | null;
  email: string;
  is_supported: boolean;
  current_school_is_supported?: boolean;
}

export async function getProfile(): Promise<{ data: ProfileData | null; error: string | null }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Unauthorized" };

  const { data: profile, error } = await supabase
    .from("profiles")
    .select(`
      full_name, home_state, major,
      use_case, plan, email,
      current_school_id, target_school_id,
      unmatched_current_school_name, unmatched_target_school_name
    `)
    .eq("id", user.id)
    .single();

  if (error) return { data: null, error: error.message };
  if (!profile) return { data: null, error: "Profile not found" };

  // Resolve school names & support status
  let currentSchoolName: string | null = null;
  let targetSchoolName: string | null = null;
  let currentSchoolIsSupported = false;
  let targetSchoolIsSupported = false;

  if (profile.current_school_id) {
    const { data } = await supabase
      .from("schools")
      .select("name, is_supported")
      .eq("id", profile.current_school_id)
      .single();
    currentSchoolName = data?.name || null;
    currentSchoolIsSupported = data?.is_supported ?? false;
  }

  if (profile.target_school_id && profile.target_school_id !== profile.current_school_id) {
    const { data } = await supabase
      .from("schools")
      .select("name, is_supported")
      .eq("id", profile.target_school_id)
      .single();
    targetSchoolName = data?.name || null;
    targetSchoolIsSupported = data?.is_supported ?? false;
  } else if (profile.target_school_id === profile.current_school_id) {
    targetSchoolIsSupported = currentSchoolIsSupported;
  }

  const primarySchoolId = profile.target_school_id || profile.current_school_id;
  let isSupported = false;
  if (primarySchoolId) {
    isSupported = primarySchoolId === profile.target_school_id ? targetSchoolIsSupported : currentSchoolIsSupported;
  }

  return {
    data: {
      full_name: profile.full_name,
      home_state: profile.home_state,
      major: profile.major,
      use_case: profile.use_case,
      plan: profile.plan,
      current_school_id: profile.current_school_id,
      current_school_name: currentSchoolName || profile.unmatched_current_school_name || null,
      target_school_id: profile.target_school_id,
      target_school_name: targetSchoolName || profile.unmatched_target_school_name || null,
      unmatched_current_school_name: profile.unmatched_current_school_name,
      unmatched_target_school_name: profile.unmatched_target_school_name,
      // Use profiles.email first, fall back to auth email
      email: profile.email || user.email || "",
      is_supported: isSupported,
      current_school_is_supported: currentSchoolIsSupported,
    },
    error: null,
  };
}

export async function updateProfile(updates: {
  full_name?: string;
  home_state?: string;
  major?: string;
  use_case?: string;
  current_school_id?: string | null;
  target_school_id?: string | null;
  unmatched_current_school_name?: string | null;
  unmatched_target_school_name?: string | null;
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
