import { fetchCourses } from './fetchCourses';
import { parseCourses } from './parseCourses';
import { upsertSchool, upsertSchoolSource, upsertCoursesBatch, insertEquivalenciesBatch } from './upsert';
import { enrichSchoolWithScorecard } from '../utils/scorecard';
import { normalizeCourseCode, normalizeCourseTitle } from '../utils/normalize';
import { logger } from '../utils/logger';
import { config } from '../config';
import * as crypto from 'crypto';

/**
 * Orchestrates:
 * - fetch courses
 * - parse
 * - upsert everything
 * Returns stats.
 */
export async function processSchool(stateCode: string, schoolName: string, institutionCode: string, targetSchoolId: string) {
    const maxRetries = 3;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {

            // 1. Fetch HTML
            const html = await fetchCourses(stateCode, institutionCode);

            // 2. Parse groups
            const groups = parseCourses(html);

            if (groups.length === 0) {
                return { processedGroups: 0, errors: 0 };
            }

            // 3. Upsert Source School
            const schoolId = await upsertSchool(schoolName, stateCode);
            await upsertSchoolSource(schoolId, schoolName, institutionCode, config.sourceName);

            // 3b. Enrich with College Scorecard data (in parallel with course processing)
            const enrichmentPromise = enrichSchoolWithScorecard(schoolId, schoolName, stateCode);

            // 4. Batch Process All Courses
            const sourceCoursesMap = new Map<string, any>();
            const targetCoursesMap = new Map<string, any>();

            for (const group of groups) {
                for (const src of group.sources) {
                    const normCode = normalizeCourseCode(src.course_raw);
                    if (!sourceCoursesMap.has(normCode)) {
                        sourceCoursesMap.set(normCode, {
                            school_id: schoolId,
                            school_name: schoolName,
                            course_code_raw: src.course_raw,
                            course_code_normalized: normCode,
                            title: src.title_raw,
                            title_normalized: normalizeCourseTitle(src.title_raw)
                        });
                    }
                }

                for (const tgt of group.targets) {
                    const normCode = normalizeCourseCode(tgt.course_raw);
                    if (!targetCoursesMap.has(normCode)) {
                        targetCoursesMap.set(normCode, {
                            school_id: targetSchoolId,
                            school_name: 'University of Delaware',
                            course_code_raw: tgt.course_raw,
                            course_code_normalized: normCode,
                            title: tgt.title_raw,
                            title_normalized: normalizeCourseTitle(tgt.title_raw)
                        });
                    }
                }
            }

            // Push massive batch into DB
            const upsertedSources = await upsertCoursesBatch(Array.from(sourceCoursesMap.values()));
            const upsertedTargets = await upsertCoursesBatch(Array.from(targetCoursesMap.values()));

            // Resolve returned canonical UUIDs directly back against local normalized mappings
            const sourceIdResolver = new Map<string, string>();
            upsertedSources.forEach(s => sourceIdResolver.set(s.course_code_normalized, s.id));

            const targetIdResolver = new Map<string, string>();
            upsertedTargets.forEach(t => targetIdResolver.set(t.course_code_normalized, t.id));

            // 5. Construct equivalency groups rapidly in-memory
            const equivalencyPayloads: any[] = [];
            let processedGroups = 0;
            let errors = 0;

            for (const group of groups) {
                let hasMissingIds = false;

                const sourceIds = group.sources.map(s => {
                    const id = sourceIdResolver.get(normalizeCourseCode(s.course_raw));
                    if (!id) hasMissingIds = true;
                    return id;
                });

                const targetTargets = group.targets.map(t => {
                    const id = targetIdResolver.get(normalizeCourseCode(t.course_raw));
                    if (!id) hasMissingIds = true;
                    return { id, type: t.equivalency_type };
                });

                if (hasMissingIds) {
                    errors++;
                    continue; // Can't confidently build relation
                }

                // Create deterministic group UUID hash to maintain idempotency natively in Postgres
                const sortedSources = group.sources.map(s => normalizeCourseCode(s.course_raw)).sort().join('|');
                const sortedTargets = group.targets.map(t => normalizeCourseCode(t.course_raw)).sort().join('|');
                const hash = crypto.createHash('md5').update(`${schoolId}:${sortedSources}:${sortedTargets}`).digest('hex');
                const groupId = `${hash.substring(0, 8)}-${hash.substring(8, 12)}-${hash.substring(12, 16)}-${hash.substring(16, 20)}-${hash.substring(20, 32)}`;

                sourceIds.forEach(sourceId => {
                    targetTargets.forEach(target => {
                        if (sourceId && target.id) {
                            equivalencyPayloads.push({
                                source_course_id: sourceId,
                                target_course_id: target.id,
                                target_school_id: targetSchoolId,
                                review_year: group.review_year,
                                equivalency_type: target.type,
                                source: config.sourceName,
                                group_id: groupId
                            });
                        }
                    });
                });

                processedGroups++;
            }

            // Condense relation mappings into chunked chunks inside Postgres bulk blocks
            if (equivalencyPayloads.length > 0) {
                await insertEquivalenciesBatch(equivalencyPayloads);
            }

            // Wait for scorecard enrichment to finish
            await enrichmentPromise;


            return { processedGroups, errors };

        } catch (err: any) {
            const isDeadlock = err?.code === '40P01';
            const isServerError = err?.response?.status === 500;

            if ((isDeadlock || isServerError) && attempt < maxRetries) {
                const delay = Math.pow(2, attempt) * 1000;
                logger.warn(`[${institutionCode}] ${isDeadlock ? 'Deadlock' : 'Server error'} on attempt ${attempt}/${maxRetries} — retrying in ${delay / 1000}s`);
                await new Promise(r => setTimeout(r, delay));
                continue;
            }

            logger.error(`[${institutionCode}] Fatal error processing school`, err);
            return { processedGroups: 0, errors: 1 };
        }
    }

    return { processedGroups: 0, errors: 1 };
}
