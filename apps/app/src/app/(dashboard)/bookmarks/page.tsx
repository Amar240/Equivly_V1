import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import BookmarksClient from "./bookmarks-client";

export default async function BookmarksPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("target_school_id, current_school_id, home_state")
    .eq("id", user.id)
    .single();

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
    <BookmarksClient schoolName={schoolName} homeState={profile?.home_state || null} />
  );
}
