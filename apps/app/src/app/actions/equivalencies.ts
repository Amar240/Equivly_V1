"use server";

import { createClient } from "@/lib/supabase/server";

// --- Types ---

/** A course at the user's school that has equivalencies */
export interface CourseMatch {
  course_id: string;
  course_code: string;
  title: string | null;
  equivalency_count: number;
}

/** A single equivalency row for a specific course */
export interface EquivalencyResult {
  equivalency_id: string;
  group_id: string;
  review_year: number | null;
  equivalency_type: string | null;
  source_course_id: string;
  source_code: string;
  source_title: string | null;
  /** Null for free-tier users — redacted server-side */
  source_school_id: string | null;
  /** Null for free-tier users — redacted server-side */
  source_school_name: string | null;
  source_school_city: string | null;
  source_school_state: string;
  /** Null for free-tier users — redacted server-side */
  source_school_website: string | null;
  /** Null for free-tier users — redacted server-side */
  source_school_latitude: number | null;
  /** Null for free-tier users — redacted server-side */
  source_school_longitude: number | null;
  source_cost_per_credit_in_state: number | null;
  source_cost_per_credit_out_of_state: number | null;
  source_institution_level: number | null;
  source_admission_rate: number | null;
  source_student_size: number | null;
  target_course_id: string;
  target_code: string;
  target_title: string | null;
  /** Null for free-tier users — redacted server-side */
  target_school_id: string | null;
  /** Null for free-tier users — redacted server-side */
  target_school_name: string | null;
  target_school_state: string;
  target_cost_per_credit_in_state: number | null;
  target_cost_per_credit_out_of_state: number | null;
  is_bookmarked: boolean;
  is_planned: boolean;
  /** True when this result has been redacted due to free-tier limits */
  is_locked: boolean;
}

export interface SearchFilters {
  states?: string[];
  schoolType?: "all" | "college" | "community_college";
  searchQuery?: string;
}

// ====================================================================
// STEP 1: Search for courses at the user's school
// ====================================================================

/**
 * Search for courses at a school matching a query.
 * Returns course list with count of equivalencies for each.
 * No paywall at this level.
 */
export async function searchSchoolCourses(
  schoolId: string,
  courseQuery: string = "",
  mode: "replacement" | "transfer" = "replacement"
): Promise<{ data: CourseMatch[]; error: string | null }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: [], error: "Unauthorized" };

  // Find courses at the school matching the query
  let courseFilter = supabase
    .from("courses")
    .select("id, course_code_raw, title")
    .eq("school_id", schoolId)
    .order("course_code_raw", { ascending: true })
    .limit(50);

  if (courseQuery.trim()) {
    const q = `%${courseQuery.trim()}%`;
    const normalizedQ = `%${courseQuery.trim().replace(/\s+/g, "")}%`;
    courseFilter = courseFilter.or(`course_code_raw.ilike.${q},title.ilike.${q},course_code_normalized.ilike.${normalizedQ}`);
  }

  const { data: courses, error: courseError } = await courseFilter;

  if (courseError) return { data: [], error: courseError.message };
  if (!courses || courses.length === 0) return { data: [], error: null };

  // For each course, count the number of equivalencies
  // In "replacement" mode, these courses are the TARGET (user searches for UD courses, equivalencies have them as target)
  // In "transfer" mode, these courses are the SOURCE (user searches for their courses, equivalencies have them as source)
  const fkColumn = mode === "replacement" ? "target_course_id" : "source_course_id";

  const courseIds = courses.map((c) => c.id);

  const { data: eqCounts, error: countError } = await supabase
    .from("course_equivalencies")
    .select("id, target_course_id, source_course_id")
    .in(fkColumn, courseIds);

  if (countError) return { data: [], error: countError.message };

  // Count per course
  const countMap = new Map<string, number>();
  for (const eq of eqCounts || []) {
    const key = mode === "replacement" ? eq.target_course_id : eq.source_course_id;
    countMap.set(key, (countMap.get(key) || 0) + 1);
  }

  // Only return courses that actually have equivalencies
  const results: CourseMatch[] = courses
    .map((c) => ({
      course_id: c.id,
      course_code: c.course_code_raw,
      title: c.title,
      equivalency_count: countMap.get(c.id) || 0,
    }))
    .filter((c) => c.equivalency_count > 0)
    .sort((a, b) => b.equivalency_count - a.equivalency_count);

  return { data: results, error: null };
}

// ====================================================================
// STEP 2: Get equivalencies for a specific course (paginated)
// ====================================================================

/**
 * Get paginated equivalencies for a specific course.
 * In "replacement" mode: the course is the TARGET, returns source schools.
 * In "transfer" mode: the course is the SOURCE, returns target schools.
 */
export async function getCourseEquivalencies(
  courseId: string,
  mode: "replacement" | "transfer" = "replacement",
  filters: SearchFilters = {},
  page: number = 1,
  pageSize: number = 20,
  homeState: string | null = null
): Promise<{
  data: EquivalencyResult[];
  total: number;
  error: string | null;
}> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: [], total: 0, error: "Unauthorized" };

  // Check user plan — free users get limited, redacted results
  const { data: profile } = await supabase
    .from("profiles")
    .select("plan")
    .eq("id", user.id)
    .single();
  const isPro = profile?.plan === "pro";
  const FREE_LIMIT = 3;

  // Get bookmarks
  const { data: bookmarks } = await supabase
    .from("user_bookmarks")
    .select("equivalency_id")
    .eq("user_id", user.id);
  const bookmarkedIds = new Set(bookmarks?.map((b) => b.equivalency_id) || []);

  // Get planned equivalency IDs
  const { data: planned } = await supabase
    .from("user_planned_courses")
    .select("equivalency_id")
    .eq("user_id", user.id)
    .not("equivalency_id", "is", null);
  const plannedIds = new Set(planned?.map((p) => p.equivalency_id) || []);

  const fkColumn = mode === "replacement" ? "target_course_id" : "source_course_id";

  const { data, error } = await supabase
    .from("course_equivalencies")
    .select(`
      id,
      group_id,
      review_year,
      equivalency_type,
      source_course:courses!course_equivalencies_source_course_id_fkey (
        id, course_code_raw, title, school_id,
        school:schools!courses_school_id_fkey (
          id, name, city, state, website, latitude, longitude,
          cost_per_credit_in_state, cost_per_credit_out_of_state,
          institution_level, admission_rate, student_size
        )
      ),
      target_course:courses!course_equivalencies_target_course_id_fkey (
        id, course_code_raw, title, school_id,
        school:schools!courses_school_id_fkey (
          id, name, state,
          cost_per_credit_in_state, cost_per_credit_out_of_state
        )
      )
    `)
    .eq(fkColumn, courseId)
    .limit(1000);

  if (error) {
    console.error("Equivalency fetch error:", error);
    return { data: [], total: 0, error: error.message };
  }

  if (!data) return { data: [], total: 0, error: null };

  // Post-process: apply state/type and search filters on the "other" school
  const filteredData = data.filter((eq: any) => {
    const source = eq.source_course;
    const target = eq.target_course;
    if (!source?.school || !target?.school) return false;

    // Filter on the school that ISN'T the user's
    const filterSchool = mode === "replacement" ? source.school : target.school;

    if (filters.states && filters.states.length > 0) {
      if (!filters.states.includes(filterSchool.state || "")) return false;
    }

    if (filters.schoolType && filters.schoolType !== "all") {
      const level = filterSchool.institution_level;
      if (filters.schoolType === "community_college" && level !== 2) return false;
      if (filters.schoolType === "college" && level !== 1) return false;
    }

    if (isPro && filters.searchQuery && filters.searchQuery.trim() !== "") {
      const q = filters.searchQuery.trim().toLowerCase();
      if (!filterSchool.name || !filterSchool.name.toLowerCase().includes(q)) {
        return false;
      }
    }

    return true;
  });

  const totalFiltered = filteredData.length;

  const results: EquivalencyResult[] = filteredData
    .map((eq: any) => mapEquivalency(eq, bookmarkedIds, plannedIds))
    .sort((a, b) => {
      // Sort: in-state schools first, then by savings descending, no-data last
      const aInState = homeState ? (a.source_school_state === homeState ? 1 : 0) : 0;
      const bInState = homeState ? (b.source_school_state === homeState ? 1 : 0) : 0;
      if (aInState !== bInState) return bInState - aInState;

      // Compute savings (use -1 for "no data" so they sink to bottom)
      const aSourceCost = aInState
        ? a.source_cost_per_credit_in_state
        : (a.source_cost_per_credit_out_of_state || a.source_cost_per_credit_in_state);
      const bSourceCost = bInState
        ? b.source_cost_per_credit_in_state
        : (b.source_cost_per_credit_out_of_state || b.source_cost_per_credit_in_state);
        
      const aTargetInState = homeState ? (a.target_school_state === homeState) : false;
      const bTargetInState = homeState ? (b.target_school_state === homeState) : false;
      
      const aTargetCost = aTargetInState
        ? a.target_cost_per_credit_in_state
        : (a.target_cost_per_credit_out_of_state || a.target_cost_per_credit_in_state);
      const bTargetCost = bTargetInState
        ? b.target_cost_per_credit_in_state
        : (b.target_cost_per_credit_out_of_state || b.target_cost_per_credit_in_state);

      const aSavings = aSourceCost && aTargetCost ? Math.max(aTargetCost - aSourceCost, 0) : -1;
      const bSavings = bSourceCost && bTargetCost ? Math.max(bTargetCost - bSourceCost, 0) : -1;
      return bSavings - aSavings;
    });

  // Apply pagination in memory
  const fromIndex = (page - 1) * pageSize;
  const paginatedResults = results.slice(fromIndex, fromIndex + pageSize);

  const gatedResults = isPro
    ? paginatedResults
    : paginatedResults.slice(0, FREE_LIMIT).map((r) => ({
        ...r,
        source_school_id: null,
        source_school_name: null,
        source_school_city: null,
        source_school_website: null,
        source_school_latitude: null,
        source_school_longitude: null,
        target_school_id: null,
        target_school_name: null,
        is_locked: true,
      }));

  return { data: gatedResults, total: totalFiltered, error: null };
}

// --- Shared mapper ---

function mapEquivalency(eq: any, bookmarkedIds: Set<string>, plannedIds: Set<string>): EquivalencyResult {
  const source = eq.source_course;
  const target = eq.target_course;

  return {
    equivalency_id: eq.id,
    group_id: eq.group_id,
    review_year: eq.review_year,
    equivalency_type: eq.equivalency_type,
    source_course_id: source.id,
    source_code: source.course_code_raw,
    source_title: source.title,
    source_school_id: source.school.id,
    source_school_name: source.school.name,
    source_school_city: source.school.city,
    source_school_state: source.school.state,
    source_school_website: source.school.website,
    source_school_latitude: source.school.latitude,
    source_school_longitude: source.school.longitude,
    source_cost_per_credit_in_state: source.school.cost_per_credit_in_state ? Number(source.school.cost_per_credit_in_state) : null,
    source_cost_per_credit_out_of_state: source.school.cost_per_credit_out_of_state ? Number(source.school.cost_per_credit_out_of_state) : null,
    source_institution_level: source.school.institution_level,
    source_admission_rate: source.school.admission_rate ? Number(source.school.admission_rate) : null,
    source_student_size: source.school.student_size,
    target_course_id: target.id,
    target_code: target.course_code_raw,
    target_title: target.title,
    target_school_id: target.school.id,
    target_school_name: target.school.name,
    target_school_state: target.school.state,
    target_cost_per_credit_in_state: target.school.cost_per_credit_in_state ? Number(target.school.cost_per_credit_in_state) : null,
    target_cost_per_credit_out_of_state: target.school.cost_per_credit_out_of_state ? Number(target.school.cost_per_credit_out_of_state) : null,
    is_bookmarked: bookmarkedIds.has(eq.id),
    is_planned: plannedIds.has(eq.id),
    is_locked: false,
  };
}
