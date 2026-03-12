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
    .select("use_case, current_school_id, target_school_id, home_state, plan")
    .eq("id", user.id)
    .single();

  // Determine which school to query based on use_case
  const targetSchoolId = profile?.target_school_id || profile?.current_school_id || null;
  const currentSchoolId = profile?.current_school_id || null;

  // Get school names for display
  let targetSchoolName: string | null = null;
  let currentSchoolName: string | null = null;

  if (targetSchoolId) {
    const { data } = await supabase
      .from("schools")
      .select("name")
      .eq("id", targetSchoolId)
      .single();
    targetSchoolName = data?.name || null;
  }

  if (currentSchoolId && currentSchoolId !== targetSchoolId) {
    const { data } = await supabase
      .from("schools")
      .select("name")
      .eq("id", currentSchoolId)
      .single();
    currentSchoolName = data?.name || null;
  }

  const userPlan = (profile?.plan === "pro" ? "pro" : "free") as "free" | "pro";

  return (
    <ExplorerClient
      useCase={profile?.use_case || "SAVE_MONEY"}
      targetSchoolId={targetSchoolId}
      targetSchoolName={targetSchoolName}
      currentSchoolId={currentSchoolId}
      currentSchoolName={currentSchoolName}
      homeState={profile?.home_state || null}
      userPlan={userPlan}
      initialQuery={q || ""}
    />
  );
}

