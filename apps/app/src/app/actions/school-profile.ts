"use server";

import { createClient } from "@/lib/supabase/server";

export interface SchoolProfile {
  id: string;
  name: string;
  city: string | null;
  state: string;
  website: string | null;
  latitude: number | null;
  longitude: number | null;
  cost_per_credit_in_state: number | null;
  cost_per_credit_out_of_state: number | null;
  tuition_in_state: number | null;
  tuition_out_of_state: number | null;
  institution_level: number | null;
  admission_rate: number | null;
  student_size: number | null;
  online_only: boolean | null;
  is_supported: boolean;
}

export interface SchoolEquivalency {
  equivalency_id: string;
  source_code: string;
  source_title: string | null;
  target_code: string;
  target_title: string | null;
  target_school_name: string;
}

export async function getSchoolProfile(
  schoolId: string
): Promise<{ school: SchoolProfile | null; error: string | null }> {
  const supabase = await createClient();

  // Fetch school
  const { data: school, error: schoolError } = await supabase
    .from("schools")
    .select(`
      id, name, city, state, website, latitude, longitude,
      cost_per_credit_in_state, cost_per_credit_out_of_state,
      tuition_in_state, tuition_out_of_state,
      institution_level, admission_rate, student_size,
      online_only, is_supported
    `)
    .eq("id", schoolId)
    .single();

  if (schoolError || !school) {
    return { school: null, error: schoolError?.message || "School not found" };
  }

  return {
    school: {
      ...school,
      cost_per_credit_in_state: school.cost_per_credit_in_state ? Number(school.cost_per_credit_in_state) : null,
      cost_per_credit_out_of_state: school.cost_per_credit_out_of_state ? Number(school.cost_per_credit_out_of_state) : null,
      admission_rate: school.admission_rate ? Number(school.admission_rate) : null,
    },
    error: null,
  };
}

export async function searchSchoolEquivalencies(
  schoolId: string,
  query: string
): Promise<{ data: SchoolEquivalency[]; error: string | null }> {
  const supabase = await createClient();

  // Find source course IDs matching query for this school
  const { data: matchingCourses, error: coursesError } = await supabase
    .from("courses")
    .select("id")
    .eq("school_id", schoolId)
    .or(`course_code_raw.ilike.%${query}%,title.ilike.%${query}%`)
    .limit(100);

  if (coursesError || !matchingCourses?.length) {
    return { data: [], error: coursesError?.message || null };
  }

  const courseIds = matchingCourses.map((c: any) => c.id);

  const { data: eqs, error } = await supabase
    .from("course_equivalencies")
    .select(`
      id,
      source_course:courses!course_equivalencies_source_course_id_fkey!inner (
        course_code_raw, title, school_id
      ),
      target_course:courses!course_equivalencies_target_course_id_fkey (
        course_code_raw, title,
        school:schools!courses_school_id_fkey (name)
      )
    `)
    .in("source_course_id", courseIds)
    .limit(50);

  if (error) {
    return { data: [], error: error.message };
  }

  const equivalencies: SchoolEquivalency[] = (eqs || [])
    .filter((eq: any) => eq.source_course && eq.target_course?.school)
    .map((eq: any) => ({
      equivalency_id: eq.id,
      source_code: eq.source_course.course_code_raw,
      source_title: eq.source_course.title,
      target_code: eq.target_course.course_code_raw,
      target_title: eq.target_course.title,
      target_school_name: eq.target_course.school.name,
    }));

  return { data: equivalencies, error: null };
}

export async function getSchoolEquivalenciesPaginated(
  schoolId: string,
  page: number = 1,
  pageSize: number = 20
): Promise<{ data: SchoolEquivalency[]; total: number; error: string | null }> {
  const supabase = await createClient();

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data: eqs, error, count } = await supabase
    .from("course_equivalencies")
    .select(`
      id,
      source_course:courses!course_equivalencies_source_course_id_fkey!inner (
        course_code_raw, title, school_id
      ),
      target_course:courses!course_equivalencies_target_course_id_fkey (
        course_code_raw, title,
        school:schools!courses_school_id_fkey (name)
      )
    `, { count: "exact" })
    .eq("source_course.school_id", schoolId)
    .range(from, to)
    .order("created_at", { ascending: false });

  if (error) {
    return { data: [], total: 0, error: error.message };
  }

  const equivalencies: SchoolEquivalency[] = (eqs || [])
    .filter((eq: any) => eq.source_course && eq.target_course?.school)
    .map((eq: any) => ({
      equivalency_id: eq.id,
      source_code: eq.source_course.course_code_raw,
      source_title: eq.source_course.title,
      target_code: eq.target_course.course_code_raw,
      target_title: eq.target_course.title,
      target_school_name: eq.target_course.school.name,
    }));

  return { data: equivalencies, total: count || 0, error: null };
}
