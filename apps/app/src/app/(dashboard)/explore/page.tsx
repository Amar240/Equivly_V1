import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import ExplorerClient from "./explorer-client";

export default async function ExplorePage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("use_case, current_school_id, target_school_id, unmatched_current_school_name, unmatched_target_school_name, home_state, plan")
    .eq("id", user.id)
    .single();

  // Determine which school to query based on use_case
  const targetSchoolId = profile?.target_school_id || profile?.current_school_id || null;
  const currentSchoolId = profile?.current_school_id || null;

  // Get school names for display
  let targetSchoolName: string | null = null;
  let currentSchoolName: string | null = null;
  let targetIsSupported = false;
  let currentIsSupported = false;

  if (targetSchoolId) {
    const { data } = await supabase
      .from("schools")
      .select("name, is_supported")
      .eq("id", targetSchoolId)
      .single();
    targetSchoolName = data?.name || null;
    targetIsSupported = data?.is_supported ?? false;
  } else {
    targetSchoolName = profile?.unmatched_target_school_name || profile?.unmatched_current_school_name || null;
  }

  if (currentSchoolId && currentSchoolId !== targetSchoolId) {
    const { data } = await supabase
      .from("schools")
      .select("name, is_supported")
      .eq("id", currentSchoolId)
      .single();
    currentSchoolName = data?.name || null;
    currentIsSupported = data?.is_supported ?? false;
  } else if (!currentSchoolId) {
    currentSchoolName = profile?.unmatched_current_school_name || null;
  } else {
    currentIsSupported = targetIsSupported;
  }

  const userPlan = (profile?.plan === "pro" ? "pro" : "free") as "free" | "pro";

  return (
    <ExplorerClient
      useCase={profile?.use_case || "SAVE_MONEY"}
      targetSchoolId={targetSchoolId}
      targetSchoolName={targetSchoolName}
      targetIsSupported={targetIsSupported}
      currentSchoolId={currentSchoolId}
      currentSchoolName={currentSchoolName}
      currentIsSupported={currentIsSupported}
      homeState={profile?.home_state || null}
      userPlan={userPlan}
      initialQuery={q || ""}
    />
  );
}

