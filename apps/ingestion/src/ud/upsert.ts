import { supabase } from '../supabase';
import { normalizeSchoolName, normalizeCourseCode, normalizeCourseTitle } from '../utils/normalize';
import { ParsedGroupEdge, ParsedCourse } from './parseCourses';
import * as crypto from 'crypto';

/**
 * Isolated DB Operations for UD Matrix Ingestion
 */
export async function upsertSchool(name: string, stateCode: string) {
    const normalized = normalizeSchoolName(name);

    // 1. Check if an alias maps this name to an existing canonical school
    // This allows an admin to map "Penn State" -> "Pennsylvania State University"
    const { data: aliasData, error: aliasError } = await supabase
        .from('school_aliases')
        .select('school_id')
        .eq('normalized_alias', normalized)
        .maybeSingle();

    if (aliasData && aliasData.school_id) {
        return aliasData.school_id;
    }

    // 2. Otherwise we upsert the school natively
    const { data, error } = await supabase
        .from('schools')
        .upsert({
            name,
            name_normalized: normalized,
            state: stateCode,
            is_active: true
        }, {
            onConflict: 'state, name_normalized',
            ignoreDuplicates: false
        })
        .select('id')
        .single();

    if (error) throw error;
    return data.id;
}

export async function upsertSchoolSource(schoolId: string, schoolName: string, externalId: string, sourceName: string) {
    const { error } = await supabase
        .from('school_sources')
        .upsert({
            school_id: schoolId,
            school_name: schoolName,
            source: sourceName,
            external_id: externalId
        }, {
            onConflict: 'source, external_id'
        });

    if (error) throw error;
}

export async function upsertCourse(schoolId: string, schoolName: string, courseRaw: string, titleRaw: string) {
    const normalizedCode = normalizeCourseCode(courseRaw);
    const normalizedTitle = normalizeCourseTitle(titleRaw);

    const { data, error } = await supabase
        .from('courses')
        .upsert({
            school_id: schoolId,
            school_name: schoolName,
            course_code_raw: courseRaw,
            course_code_normalized: normalizedCode,
            title: titleRaw,
            title_normalized: normalizedTitle
        }, {
            onConflict: 'school_id, course_code_normalized'
        })
        .select('id')
        .single();

    if (error) throw error;
    return data.id;
}

export async function upsertCoursesBatch(courses: any[]) {
    if (courses.length === 0) return [];

    const results: any[] = [];
    // Chunking to avoid massive request payloads
    for (let i = 0; i < courses.length; i += 1000) {
        const chunk = courses.slice(i, i + 1000);
        const { data, error } = await supabase
            .from('courses')
            .upsert(chunk, {
                onConflict: 'school_id, course_code_normalized',
                ignoreDuplicates: false
            })
            .select('id, course_code_normalized, school_id');

        if (error) throw error;
        if (data) results.push(...data);
    }
    return results;
}

export async function insertEquivalencyGroup(
    sourceIds: string[],
    targetIdsWithTypes: { id: string, type: string }[],
    targetSchoolId: string,
    sourceName: string,
    reviewYear: number | null
) {
    // Generate a distinct grouping identifier for this combination block instance
    // The DB default is gen_random_uuid, but we should generate it here so we insert it matching across all rows!
    const groupId = crypto.randomUUID();

    const insertPayloads: any[] = [];

    // Create edges mapping every combination between the source side and target side
    // but explicitly bound them by the shared `group_id` UUID!
    sourceIds.forEach(sourceId => {
        targetIdsWithTypes.forEach(target => {
            insertPayloads.push({
                source_course_id: sourceId,
                target_course_id: target.id,
                target_school_id: targetSchoolId,
                review_year: reviewYear,
                equivalency_type: target.type,
                source: sourceName,
                group_id: groupId
            });
        });
    });

    const { error } = await supabase
        .from('course_equivalencies')
        .upsert(insertPayloads, {
            onConflict: 'source_course_id, target_course_id, group_id',
            ignoreDuplicates: true
        });

    if (error) throw error;
}

export async function insertEquivalenciesBatch(payloads: any[]) {
    if (payloads.length === 0) return;

    for (let i = 0; i < payloads.length; i += 1000) {
        const chunk = payloads.slice(i, i + 1000);
        const { error } = await supabase
            .from('course_equivalencies')
            .upsert(chunk, {
                onConflict: 'source_course_id, target_course_id, group_id',
                ignoreDuplicates: true
            });

        if (error) throw error;
    }
}
