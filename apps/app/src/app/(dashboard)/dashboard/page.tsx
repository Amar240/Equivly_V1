import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import DashboardClient from "./dashboard-client";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, use_case, target_school_id, current_school_id, unmatched_target_school_name, unmatched_current_school_name, home_state, plan")
    .eq("id", user.id)
    .single();

  // School name & supported status
  const schoolId = profile?.target_school_id || profile?.current_school_id;
  let schoolName: string | null = null;
  let isSupported = false;

  if (schoolId) {
    const { data } = await supabase
      .from("schools")
      .select("name, is_supported")
      .eq("id", schoolId)
      .single();
    schoolName = data?.name || null;
    isSupported = data?.is_supported ?? false;
  } else {
    // Unsupported custom school fallback
    schoolName = profile?.unmatched_target_school_name || profile?.unmatched_current_school_name || null;
    isSupported = false;
  }

  // Stats
  const { count: bookmarkCount } = await supabase
    .from("user_bookmarks")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  const { count: semesterCount } = await supabase
    .from("user_semesters")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  const { count: plannedCourseCount } = await supabase
    .from("user_planned_courses")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  // Potential savings from bookmarks
  const userPlan = (profile?.plan === "pro" ? "pro" : "free") as "free" | "pro";
  const homeState = profile?.home_state || null;
  let potentialSavings = 0;

  if (userPlan === "pro") {
    const { data: bookmarks } = await supabase
      .from("user_bookmarks")
      .select(`
        equivalency:course_equivalencies!equivalency_id (
          source_course:courses!course_equivalencies_source_course_id_fkey (
            school:schools!courses_school_id_fkey ( state, cost_per_credit_in_state, cost_per_credit_out_of_state )
          ),
          target_course:courses!course_equivalencies_target_course_id_fkey (
            school:schools!courses_school_id_fkey ( state, cost_per_credit_in_state, cost_per_credit_out_of_state )
          )
        )
      `)
      .eq("user_id", user.id);

    if (bookmarks) {
      potentialSavings = bookmarks.reduce((acc: number, b: any) => {
        const target = b.equivalency?.target_course?.school;
        const source = b.equivalency?.source_course?.school;
        if (!target || !source) return acc;
        const targetCost = homeState && target.state !== homeState && target.cost_per_credit_out_of_state != null
          ? target.cost_per_credit_out_of_state
          : target.cost_per_credit_in_state;
        const sourceCost = homeState && source.state !== homeState && source.cost_per_credit_out_of_state != null
          ? source.cost_per_credit_out_of_state
          : source.cost_per_credit_in_state;
        if (targetCost && sourceCost) return acc + Math.round(Math.max((Number(targetCost) - Number(sourceCost)) * 3, 0) * 100) / 100;
        return acc;
      }, 0);
    }
  }

  const displayName = profile?.full_name?.split(" ")[0] || "Student";

  return (
    <DashboardClient
      firstName={displayName}
      useCase={profile?.use_case || "SAVE_MONEY"}
      schoolName={schoolName}
      bookmarkCount={bookmarkCount || 0}
      semesterCount={semesterCount || 0}
      plannedCourseCount={plannedCourseCount || 0}
      potentialSavings={potentialSavings}
      userPlan={userPlan}
      isSupported={isSupported}
    />
  );
}
