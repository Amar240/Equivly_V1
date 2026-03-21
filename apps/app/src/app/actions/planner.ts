"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

// --- Types ---

export interface Semester {
  id: string;
  label: string;
  term_type: string;
  year: number;
  sort_order: number;
  courses: PlannedCourse[];
}

export interface PlannedCourse {
  id: string;
  semester_id: string;
  course_id: string | null;
  custom_code: string | null;
  custom_title: string | null;
  credits: number;
  is_transfer: boolean;
  source_school_name: string | null;
  equivalency_id: string | null;
  has_equivalencies?: boolean;
  // Joined from courses table
  db_code?: string;
  db_title?: string;
  // Joined from course_equivalencies -> target_course
  target_db_code?: string;
}

// --- Semesters ---

export async function getSemesters(): Promise<{ data: Semester[]; error: string | null }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: [], error: "Unauthorized" };

  const { data: semesters, error: semError } = await supabase
    .from("user_semesters")
    .select("*")
    .eq("user_id", user.id)
    .order("sort_order", { ascending: true });

  if (semError) return { data: [], error: semError.message };
  if (!semesters || semesters.length === 0) return { data: [], error: null };

  // Get all planned courses for these semesters
  const semesterIds = semesters.map((s) => s.id);
  const { data: courses, error: courseError } = await supabase
    .from("user_planned_courses")
    .select(`
      *,
      course:courses(course_code_raw, title),
      equivalency:course_equivalencies(
        target_course:courses!course_equivalencies_target_course_id_fkey(course_code_raw)
      )
    `)
    .in("semester_id", semesterIds)
    .order("created_at", { ascending: true });

  if (courseError) return { data: [], error: courseError.message };

  // Group courses by semester
  const coursesBySemester: Record<string, PlannedCourse[]> = {};
  (courses || []).forEach((c: any) => {
    if (!coursesBySemester[c.semester_id]) coursesBySemester[c.semester_id] = [];
    coursesBySemester[c.semester_id].push({
      id: c.id,
      semester_id: c.semester_id,
      course_id: c.course_id,
      custom_code: c.custom_code,
      custom_title: c.custom_title,
      credits: c.credits,
      is_transfer: c.is_transfer,
      source_school_name: c.source_school_name,
      equivalency_id: c.equivalency_id,
      has_equivalencies: c.has_equivalencies,
      db_code: c.course?.course_code_raw,
      db_title: c.course?.title,
      target_db_code: c.equivalency?.target_course?.course_code_raw,
    });
  });

  const result: Semester[] = semesters.map((s) => ({
    id: s.id,
    label: s.label,
    term_type: s.term_type,
    year: s.year,
    sort_order: s.sort_order,
    courses: coursesBySemester[s.id] || [],
  }));

  return { data: result, error: null };
}

export async function addSemester(label: string, termType: string, year: number) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  // Get max sort_order
  const { data: existing } = await supabase
    .from("user_semesters")
    .select("sort_order")
    .eq("user_id", user.id)
    .order("sort_order", { ascending: false })
    .limit(1);

  const nextOrder = existing && existing.length > 0 ? existing[0].sort_order + 1 : 0;

  const { data, error } = await supabase
    .from("user_semesters")
    .insert({
      user_id: user.id,
      label,
      term_type: termType,
      year,
      sort_order: nextOrder,
    })
    .select()
    .single();

  if (error) return { error: error.message };
  revalidatePath("/planner");
  return { data };
}

export async function deleteSemester(semesterId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { error } = await supabase
    .from("user_semesters")
    .delete()
    .eq("id", semesterId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };
  revalidatePath("/planner");
  return { success: true };
}

// --- Planned Courses ---

export async function addPlannedCourse(
  semesterId: string,
  course: {
    course_id?: string | null;
    custom_code?: string;
    custom_title?: string;
    credits?: number;
    is_transfer?: boolean;
    source_school_name?: string;
    equivalency_id?: string | null;
  }
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  // Duplicate check: prevent adding the same course to the same semester twice
  if (course.equivalency_id) {
    const { data: existing } = await supabase
      .from("user_planned_courses")
      .select("id")
      .eq("semester_id", semesterId)
      .eq("equivalency_id", course.equivalency_id)
      .maybeSingle();
    if (existing) return { error: "This course is already planned for that semester." };
  } else if (course.custom_code) {
    const { data: existing } = await supabase
      .from("user_planned_courses")
      .select("id")
      .eq("semester_id", semesterId)
      .eq("custom_code", course.custom_code)
      .eq("is_transfer", false)
      .maybeSingle();
    if (existing) return { error: "This course is already planned for that semester." };
  }

  let hasEquivs = false;

  // Auto-detect if equivalency exists for this course code (flag only, do NOT auto mark as transfer)
  if (course.custom_code && !course.is_transfer) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("target_school_id, current_school_id, use_case")
      .eq("id", user.id)
      .single();

    const schoolIds = [profile?.target_school_id, profile?.current_school_id].filter(Boolean) as string[];

    if (schoolIds.length > 0) {
      const normalizedCode = course.custom_code.replace(/\s+/g, "").toUpperCase();

      const { data: matchingCourse } = await supabase
        .from("courses")
        .select("id")
        .in("school_id", schoolIds)
        .eq("course_code_normalized", normalizedCode)
        .limit(1)
        .maybeSingle();

      if (matchingCourse) {
        const { count } = await supabase
          .from("course_equivalencies")
          .select("id", { count: "exact", head: true })
          .or(`source_course_id.eq.${matchingCourse.id},target_course_id.eq.${matchingCourse.id}`);

        if (count && count > 0) hasEquivs = true;
      }
    }
  }

  const { data, error } = await supabase
    .from("user_planned_courses")
    .insert({
      user_id: user.id,
      semester_id: semesterId,
      course_id: course.course_id || null,
      custom_code: course.custom_code || null,
      custom_title: course.custom_title || null,
      credits: course.credits ?? 3,
      is_transfer: course.is_transfer ?? false,
      source_school_name: course.source_school_name || null,
      equivalency_id: course.equivalency_id || null,
      has_equivalencies: hasEquivs,
    })
    .select()
    .single();

  if (error) return { error: error.message };
  revalidatePath("/planner");
  return { data };
}

export async function removePlannedCourse(courseId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { error } = await supabase
    .from("user_planned_courses")
    .delete()
    .eq("id", courseId)
    .eq("user_id", user.id);
  if (error) return { error: error.message };
  revalidatePath("/planner");
  return { success: true };
}
