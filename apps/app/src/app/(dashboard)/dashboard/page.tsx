import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import DashboardClient from "./dashboard-client";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, use_case, target_school_id, current_school_id, academic_system")
    .eq("id", user.id)
    .single();

  // School name
  const schoolId = profile?.target_school_id || profile?.current_school_id;
  let schoolName: string | null = null;
  if (schoolId) {
    const { data } = await supabase
      .from("schools")
      .select("name")
      .eq("id", schoolId)
      .single();
    schoolName = data?.name || null;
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

  const displayName = profile?.full_name?.split(" ")[0] || "Student";

  return (
    <DashboardClient
      firstName={displayName}
      useCase={profile?.use_case || "SAVE_MONEY"}
      schoolName={schoolName}
      bookmarkCount={bookmarkCount || 0}
      semesterCount={semesterCount || 0}
      plannedCourseCount={plannedCourseCount || 0}
    />
  );
}
