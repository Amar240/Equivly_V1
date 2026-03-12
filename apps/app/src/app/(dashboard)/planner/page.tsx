import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import PlannerClient from "./planner-client";

export default async function PlannerPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("academic_system, target_school_id, current_school_id")
    .eq("id", user.id)
    .single();

  // Get target school name for display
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

  return (
    <PlannerClient
      academicSystem={(profile?.academic_system as "semester" | "quarter") || "semester"}
      schoolName={schoolName}
      schoolId={schoolId || null}
    />
  );
}
