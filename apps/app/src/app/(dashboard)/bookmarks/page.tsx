import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import BookmarksClient from "./bookmarks-client";

export default async function BookmarksPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("target_school_id, current_school_id, unmatched_target_school_name, unmatched_current_school_name, home_state")
    .eq("id", user.id)
    .single();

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
    schoolName = profile?.unmatched_target_school_name || profile?.unmatched_current_school_name || null;
  }

  return (
    <BookmarksClient 
      schoolName={schoolName} 
      homeState={profile?.home_state || null} 
      isSupported={isSupported} 
    />
  );
}
