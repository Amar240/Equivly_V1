"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

/**
 * Toggle bookmark on an equivalency. Inserts if not bookmarked, deletes if already bookmarked.
 */
export async function toggleBookmark(equivalencyId: string): Promise<{ bookmarked: boolean; error: string | null }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { bookmarked: false, error: "Unauthorized" };

  // Check if already bookmarked
  const { data: existing } = await supabase
    .from("user_bookmarks")
    .select("id")
    .eq("user_id", user.id)
    .eq("equivalency_id", equivalencyId)
    .single();

  if (existing) {
    // Remove bookmark
    const { error } = await supabase
      .from("user_bookmarks")
      .delete()
      .eq("id", existing.id);

    if (error) return { bookmarked: true, error: error.message };
    revalidatePath("/bookmarks");
    return { bookmarked: false, error: null };
  } else {
    // Add bookmark
    const { error } = await supabase
      .from("user_bookmarks")
      .insert({ user_id: user.id, equivalency_id: equivalencyId });

    if (error) return { bookmarked: false, error: error.message };
    revalidatePath("/bookmarks");
    return { bookmarked: true, error: null };
  }
}

/**
 * Get all bookmarks for the current user with full equivalency + course + school data.
 */
export async function getUserBookmarks() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: [], error: "Unauthorized" };

  const { data, error } = await supabase
    .from("user_bookmarks")
    .select(`
      id,
      created_at,
      equivalency:course_equivalencies!equivalency_id (
        id,
        group_id,
        review_year,
        equivalency_type,
        source_course:courses!course_equivalencies_source_course_id_fkey (
          id, course_code_raw, title,
          school:schools!courses_school_id_fkey (
            id, name, city, state, website,
            cost_per_credit_in_state, cost_per_credit_out_of_state,
            latitude, longitude
          )
        ),
        target_course:courses!course_equivalencies_target_course_id_fkey (
          id, course_code_raw, title,
          school:schools!courses_school_id_fkey (
            id, name, state,
            cost_per_credit_in_state, cost_per_credit_out_of_state
          )
        )
      )
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Get bookmarks error:", error);
    return { data: [], error: error.message };
  }

  return { data: data || [], error: null };
}
