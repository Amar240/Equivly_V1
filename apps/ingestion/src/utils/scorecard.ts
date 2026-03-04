import axios from 'axios';
import OpenAI from 'openai';
import { supabase } from '../supabase';
import { normalizeSchoolName } from './normalize';
import { logger } from './logger';
import { config } from '../config';

// ============ Enrichment Stats Tracker ============
interface EnrichmentIssue {
    school: string;
    state: string;
    issue: string;
    detail: string;
}

const enrichmentStats = {
    enriched: 0,
    skipped: 0,
    apiErrors: 0,
    aiFailures: 0,
    lowConfidence: [] as EnrichmentIssue[],
    nameConflicts: [] as EnrichmentIssue[],
    failures: [] as EnrichmentIssue[],
    enrichedSchools: [] as EnrichmentIssue[],
    aliases: [] as EnrichmentIssue[],
};

export function getEnrichmentStats() { return enrichmentStats; }
export function resetEnrichmentStats() {
    enrichmentStats.enriched = 0;
    enrichmentStats.skipped = 0;
    enrichmentStats.apiErrors = 0;
    enrichmentStats.aiFailures = 0;
    enrichmentStats.lowConfidence = [];
    enrichmentStats.nameConflicts = [];
    enrichmentStats.failures = [];
    enrichmentStats.enrichedSchools = [];
    enrichmentStats.aliases = [];
}

interface ScorecardData {
    tuition_in_state: number | null;
    tuition_out_of_state: number | null;
    latitude: number | null;
    longitude: number | null;
    ipeds_unit_id: string | null;
    scorecard_name: string | null;
    city: string | null;
    website: string | null;
    online_only: boolean | null;
    institution_level: number | null;
    student_size: number | null;
    admission_rate: number | null;
    locale: number | null;
    matchScore: number;
}

const SCORECARD_API_URL = 'https://api.data.gov/ed/collegescorecard/v1/schools';

// Reuse a single OpenAI client instance across all calls
const openai = config.openaiApiKey ? new OpenAI({ apiKey: config.openaiApiKey }) : null;

// Round-robin counter for API key rotation
let scorecardKeyIndex = 0;
function getNextScorecardKey(): string {
    const keys = config.collegeScorecardApiKeys;
    if (keys.length === 0) return '';
    const key = keys[scorecardKeyIndex % keys.length];
    scorecardKeyIndex++;
    return key;
}

/**
 * Fetches school data by IPEDS Unit ID — guaranteed correct match.
 */
async function fetchScorecardById(ipedsId: string): Promise<ScorecardData | null | 'ERROR'> {
    const maxRetries = 3;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            const response = await axios.get(SCORECARD_API_URL, {
                params: {
                    'api_key': getNextScorecardKey(),
                    'id': ipedsId,
                    'fields': 'id,school.name,school.city,school.school_url,school.online_only,school.institutional_characteristics.level,latest.student.size,latest.admissions.admission_rate.overall,school.locale,latest.cost.tuition.in_state,latest.cost.tuition.out_of_state,location.lat,location.lon',
                },
                timeout: 15000
            });

            const results = response.data?.results;
            if (!results || results.length === 0) return null;

            const r = results[0];
            return {
                tuition_in_state: r['latest.cost.tuition.in_state'] ?? null,
                tuition_out_of_state: r['latest.cost.tuition.out_of_state'] ?? null,
                latitude: r['location.lat'] ?? null,
                longitude: r['location.lon'] ?? null,
                ipeds_unit_id: r['id']?.toString() ?? null,
                scorecard_name: r['school.name'] ?? null,
                city: r['school.city'] ?? null,
                website: r['school.school_url'] ?? null,
                online_only: r['school.online_only'] === 1 ? true : r['school.online_only'] === 0 ? false : null,
                institution_level: r['school.institutional_characteristics.level'] ?? null,
                student_size: r['latest.student.size'] ?? null,
                admission_rate: r['latest.admissions.admission_rate.overall'] ?? null,
                locale: r['school.locale'] ?? null,
                matchScore: 200, // Perfect match by ID
            };
        } catch (err: any) {
            if (attempt < maxRetries) {
                await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000));
                continue;
            }
            return 'ERROR';
        }
    }
    return 'ERROR';
}

/**
 * Fetches school data from the College Scorecard API.
 * Uses school name + state to find the best match.
 * Returns null if no match is found, 'ERROR' on API failure (timeout, etc.).
 */
export async function fetchScorecardData(schoolName: string, stateCode: string): Promise<ScorecardData | null | 'ERROR'> {
    const maxRetries = 3;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            const response = await axios.get(SCORECARD_API_URL, {
                params: {
                    'api_key': getNextScorecardKey(),
                    'school.search': schoolName,
                    'school.state': stateCode,
                    'fields': 'id,school.name,school.city,school.school_url,school.online_only,school.institutional_characteristics.level,latest.student.size,latest.admissions.admission_rate.overall,school.locale,latest.cost.tuition.in_state,latest.cost.tuition.out_of_state,location.lat,location.lon',
                    'per_page': 20
                },
                timeout: 15000
            });

            const results = response.data?.results;
            if (!results || results.length === 0) {
                return null;
            }

            // Expand common abbreviations for better matching
            const ABBREVIATIONS: Record<string, string> = {
                'cc': 'community college',
                'univ': 'university',
                'coll': 'college',
                'inst': 'institute',
                'tech': 'technology',
                'cmty': 'community',
                'comm': 'community',
                'natl': 'national',
                'intl': 'international',
                'polytechn': 'polytechnic',
                'sj': 'south jersey',
            };

            const STOP_WORDS = new Set(['of', 'the', 'and', 'at', 'in', 'for', 'a', 'an']);

            function expandName(name: string): string {
                return name.toLowerCase().trim().split(/[\s\-\/]+/).map(w => ABBREVIATIONS[w] || w).join(' ');
            }

            function getContentWords(expanded: string): string[] {
                return expanded.split(/\s+/).filter(w => w.length > 1 && !STOP_WORDS.has(w));
            }

            // Check if a word matches (exact or prefix for truncated names)
            function wordMatches(searchWord: string, targetWords: string[]): boolean {
                return targetWords.some(tw =>
                    tw === searchWord ||
                    (searchWord.length >= 3 && tw.startsWith(searchWord)) ||
                    (searchWord.length >= 3 && searchWord.startsWith(tw))
                );
            }

            const expandedSearch = expandName(schoolName);
            const searchContentWords = getContentWords(expandedSearch);

            const scored = results.map((r: any) => {
                const resultName = (r['school.name'] || '').toLowerCase().trim();
                const expandedResult = expandName(resultName);
                const resultContentWords = getContentWords(expandedResult);

                // Exact match (after expansion) = highest priority
                if (expandedResult === expandedSearch) {
                    return { result: r, score: 200 };
                }

                // Percentage of search words found in result (primary signal)
                let matchedSearch = 0;
                for (const word of searchContentWords) {
                    if (wordMatches(word, resultContentWords)) matchedSearch++;
                }
                const forwardRatio = searchContentWords.length > 0
                    ? matchedSearch / searchContentWords.length : 0;

                // Percentage of result words found in search (secondary signal)
                let matchedResult = 0;
                for (const word of resultContentWords) {
                    if (wordMatches(word, searchContentWords)) matchedResult++;
                }
                const reverseRatio = resultContentWords.length > 0
                    ? matchedResult / resultContentWords.length : 0;

                // Combined score: 70% forward match + 30% reverse match
                let score = Math.round((forwardRatio * 70 + reverseRatio * 30) * 100) / 100;

                // Bonus if 100% of search words matched
                if (forwardRatio === 1) score += 15;

                return { result: r, score };
            });

            scored.sort((a: any, b: any) => b.score - a.score);
            const bestMatch = scored[0];



            return {
                tuition_in_state: bestMatch.result['latest.cost.tuition.in_state'] ?? null,
                tuition_out_of_state: bestMatch.result['latest.cost.tuition.out_of_state'] ?? null,
                latitude: bestMatch.result['location.lat'] ?? null,
                longitude: bestMatch.result['location.lon'] ?? null,
                ipeds_unit_id: bestMatch.result['id']?.toString() ?? null,
                scorecard_name: bestMatch.result['school.name'] ?? null,
                city: bestMatch.result['school.city'] ?? null,
                website: bestMatch.result['school.school_url'] ?? null,
                online_only: bestMatch.result['school.online_only'] === 1 ? true : bestMatch.result['school.online_only'] === 0 ? false : null,
                institution_level: bestMatch.result['school.institutional_characteristics.level'] ?? null,
                student_size: bestMatch.result['latest.student.size'] ?? null,
                admission_rate: bestMatch.result['latest.admissions.admission_rate.overall'] ?? null,
                locale: bestMatch.result['school.locale'] ?? null,
                matchScore: bestMatch.score
            };
        } catch (err: any) {
            if (attempt < maxRetries) {
                const delay = Math.pow(2, attempt) * 1000; // 2s, 4s, 8s
                logger.warn(`[Scorecard] Attempt ${attempt}/${maxRetries} failed for "${schoolName}" — retrying in ${delay / 1000}s`);
                await new Promise(r => setTimeout(r, delay));
            } else {
                logger.error(`[Scorecard] API request failed for "${schoolName}" (${stateCode}) after ${maxRetries} attempts:`, err.message);
                return 'ERROR';
            }
        }
    }
    return 'ERROR';
}

/**
 * Uses OpenAI (gpt-4o-mini) to resolve an abbreviated/unclear school name
 * to its full official name for Scorecard lookup.
 * Returns the resolved name or null if it can't figure it out.
 */
async function resolveSchoolNameWithAI(schoolName: string, stateCode: string): Promise<string | null> {
    if (!openai) {
        logger.warn('[Scorecard] No OpenAI API key configured, skipping name resolution');
        return null;
    }

    try {

        const response = await openai.chat.completions.create({
            model: config.openaiModel,
            messages: [
                {
                    role: 'system',
                    content: 'You are a U.S. college name resolver. Given an abbreviated or informal college/university name, return ONLY the full official name as it would appear in the U.S. Department of Education\'s College Scorecard database. Return ONLY the name, nothing else — no quotes, no explanation, no punctuation at the end. If you are not highly confident in the exact official Scorecard name, return "UNKNOWN".'
                },
                {
                    role: 'user',
                    content: `Abbreviated name: "${schoolName}"\nState: ${stateCode}\n\nFull official name:`
                }
            ],
            max_tokens: 100,
            temperature: 0,
        });

        const resolved = response.choices[0]?.message?.content?.trim();

        if (!resolved || resolved.length === 0) {
            logger.warn(`[Scorecard/AI] Empty response for "${schoolName}"`);
            return null;
        }

        // Model admitted uncertainty
        if (resolved.toUpperCase() === 'UNKNOWN') {
            logger.warn(`[Scorecard/AI] Model uncertain about "${schoolName}", returned UNKNOWN`);
            return null;
        }

        // Sanity check — if it just returned the same name, it's not helpful
        if (resolved.toLowerCase() === schoolName.toLowerCase()) {
            logger.warn(`[Scorecard/AI] Returned same name for "${schoolName}", no resolution`);
            return null;
        }


        return resolved;
    } catch (err: any) {
        logger.error(`[Scorecard/AI] Failed to resolve "${schoolName}":`, err.message);
        return null;
    }
}

/**
 * Adds an alias mapping so future ingestion runs
 * can skip the AI call for this school name.
 */
async function addSchoolAlias(schoolId: string, originalName: string): Promise<void> {
    try {
        const normalizedAlias = normalizeSchoolName(originalName);

        const { error } = await supabase
            .from('school_aliases')
            .upsert({
                school_id: schoolId,
                alias: originalName,
                normalized_alias: normalizedAlias
            }, {
                onConflict: 'school_id, normalized_alias'
            });

        if (error) {
            logger.warn(`[Scorecard] Failed to add alias "${originalName}" for school ${schoolId}: ${error.message}`);
        } else {
            enrichmentStats.aliases.push({ school: originalName, state: '', issue: 'ALIAS', detail: `"${originalName}" → school ${schoolId}` });
        }
    } catch (err: any) {
        // Silently log alias errors
    }
}

/**
 * Marks a school as having failed AI resolution so we don't retry on future runs.
 * Uses scorecard_updated_at = epoch (1970) as a sentinel value with ipeds_unit_id = 'AI_FAILED'.
 */
async function markAIResolutionFailed(schoolId: string, schoolName: string): Promise<void> {
    try {
        const { error } = await supabase
            .from('schools')
            .update({
                scorecard_updated_at: new Date().toISOString(),
                ipeds_unit_id: 'AI_RESOLUTION_FAILED'
            })
            .eq('id', schoolId);

        if (error) {
            logger.warn(`[Scorecard] Failed to mark AI failure for school ${schoolId}: ${error.message}`);
        } else {
            logger.info(`[Scorecard] Marked "${schoolName}" as AI resolution failed`);
        }
    } catch (err: any) {
        logger.warn(`[Scorecard] Error marking AI failure: ${err.message}`);
    }
}

/**
 * Enriches a school row with College Scorecard data.
 * Skips if already enriched within the past year.
 * Skips AI resolution if it previously failed (ipeds_unit_id = 'AI_RESOLUTION_FAILED').
 * Falls back to OpenAI for name resolution if Scorecard can't find the school.
 * Non-fatal — logs warnings on failure but does not throw.
 */
export async function enrichSchoolWithScorecard(schoolId: string, schoolName: string, stateCode: string): Promise<void> {
    try {
        // Check if already enriched
        const { data: existing, error: fetchErr } = await supabase
            .from('schools')
            .select('scorecard_updated_at, ipeds_unit_id, city, online_only')
            .eq('id', schoolId)
            .single();

        if (fetchErr) {
            logger.warn(`[Scorecard] Could not check existing data for school ${schoolId}: ${fetchErr.message}`);
            return;
        }

        // Skip if AI resolution previously failed
        if (existing?.ipeds_unit_id === 'AI_RESOLUTION_FAILED') {
            enrichmentStats.skipped++;
            return;
        }

        if (existing?.scorecard_updated_at && existing?.city && existing?.online_only !== null) {
            const enrichedAt = new Date(existing.scorecard_updated_at);
            const oneYearAgo = new Date();
            oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

            if (enrichedAt > oneYearAgo) {
                enrichmentStats.skipped++;
                return;
            }
        }

        // 1. If we already have an IPEDS ID, fetch by ID (guaranteed correct)
        let result: ScorecardData | null | 'ERROR' = null;
        let data: ScorecardData | null = null;
        let resolvedViaAI = false;
        let hadApiError = false;

        if (existing?.ipeds_unit_id && existing.ipeds_unit_id !== 'AI_RESOLUTION_FAILED') {
            result = await fetchScorecardById(existing.ipeds_unit_id);
            if (result && result !== 'ERROR') {
                data = result;
            } else if (result === 'ERROR') {
                hadApiError = true;
            }
        }

        // 2. Fallback: search by name if no IPEDS ID or IPEDS lookup failed
        if (!data && !hadApiError) {
            result = await fetchScorecardData(schoolName, stateCode);
            data = result === 'ERROR' ? null : result;
            hadApiError = result === 'ERROR';
        }

        // 3. Fallback: use AI to resolve the name — ONLY if Scorecard returned empty (not on API errors)
        if (!data && !hadApiError) {
            logger.warn(`[Scorecard] No Scorecard results for "${schoolName}" — trying AI resolution`);

            const resolvedName = await resolveSchoolNameWithAI(schoolName, stateCode);
            if (resolvedName) {
                const retryResult = await fetchScorecardData(resolvedName, stateCode);
                if (retryResult && retryResult !== 'ERROR') {
                    data = retryResult;
                    resolvedViaAI = true;
                } else if (retryResult === 'ERROR') {
                    hadApiError = true;
                    logger.warn(`[Scorecard] AI resolved "${schoolName}" → "${resolvedName}" but Scorecard API errored`);
                } else {
                    logger.warn(`[Scorecard] AI resolved "${schoolName}" → "${resolvedName}" but Scorecard still returned no results`);
                }
            }
        } else if (hadApiError && !data) {
            logger.warn(`[Scorecard] Scorecard API errored for "${schoolName}" — will retry next run`);
        }

        if (!data) {
            if (!hadApiError) {
                enrichmentStats.aiFailures++;
                enrichmentStats.failures.push({ school: schoolName, state: stateCode, issue: 'AI_FAILED', detail: 'No Scorecard data found after all attempts' });
                logger.warn(`[Scorecard] Could not enrich "${schoolName}" — no data found after all attempts`);
                await markAIResolutionFailed(schoolId, schoolName);
            } else {
                enrichmentStats.apiErrors++;
                enrichmentStats.failures.push({ school: schoolName, state: stateCode, issue: 'API_ERROR', detail: 'Scorecard API errors, will retry next run' });
                logger.warn(`[Scorecard] Could not enrich "${schoolName}" — API errors, will retry next run`);
            }
            return;
        }

        // Compute per-credit costs
        const costPerCreditIn = data.tuition_in_state != null
            ? parseFloat((data.tuition_in_state / config.scorecardCreditsPerYear).toFixed(2))
            : null;
        const costPerCreditOut = data.tuition_out_of_state != null
            ? parseFloat((data.tuition_out_of_state / config.scorecardCreditsPerYear).toFixed(2))
            : null;

        // Build update payload
        const updatePayload: Record<string, any> = {
            tuition_in_state: data.tuition_in_state,
            tuition_out_of_state: data.tuition_out_of_state,
            cost_per_credit_in_state: costPerCreditIn,
            cost_per_credit_out_of_state: costPerCreditOut,
            latitude: data.latitude,
            longitude: data.longitude,
            ipeds_unit_id: data.ipeds_unit_id,
            online_only: data.online_only,
            institution_level: data.institution_level,
            student_size: data.student_size,
            admission_rate: data.admission_rate,
            locale: data.locale,
            scorecard_updated_at: new Date().toISOString()
        };

        // Add city and website if available
        if (data.city) {
            updatePayload.city = data.city;
        }
        if (data.website) {
            updatePayload.website = data.website;
        }
        // Skip entire enrichment if low-confidence match — wrong data is worse than no data
        if (data.matchScore < 40) {
            enrichmentStats.lowConfidence.push({ school: schoolName, state: stateCode, issue: 'LOW_CONFIDENCE', detail: `Score ${data.matchScore}: "${schoolName}" → "${data.scorecard_name}"` });
            logger.warn(`[Scorecard] Low-confidence match (score: ${data.matchScore}) for "${schoolName}" → "${data.scorecard_name}" — skipping enrichment`);
            return;
        }

        // Use the Scorecard name as source of truth
        if (data.scorecard_name) {
            updatePayload.name = data.scorecard_name;
            updatePayload.name_normalized = normalizeSchoolName(data.scorecard_name);
        }

        // Update the school row
        const { error: updateErr } = await supabase
            .from('schools')
            .update(updatePayload)
            .eq('id', schoolId);

        if (updateErr) {
            // If the name update caused a unique constraint violation, retry without name fields
            if (updateErr.message.includes('schools_state_name_norm_unique')) {
                enrichmentStats.nameConflicts.push({ school: schoolName, state: stateCode, issue: 'NAME_CONFLICT', detail: `"${data.scorecard_name}" already exists in ${stateCode}` });
                logger.warn(`[Scorecard] Name "${data.scorecard_name}" already exists in ${stateCode} — updating without rename`);
                delete updatePayload.name;
                delete updatePayload.name_normalized;

                const { error: retryErr } = await supabase
                    .from('schools')
                    .update(updatePayload)
                    .eq('id', schoolId);

                if (retryErr) {
                    logger.warn(`[Scorecard] Retry also failed for school ${schoolId}: ${retryErr.message}`);
                    return;
                }
            } else {
                logger.warn(`[Scorecard] Failed to update school ${schoolId}: ${updateErr.message}`);
                return;
            }
        }

        enrichmentStats.enriched++;
        enrichmentStats.enrichedSchools.push({ school: schoolName, state: stateCode, issue: 'ENRICHED', detail: `"${schoolName}" → "${data.scorecard_name}" (${data.city}) [score: ${data.matchScore}]` });

        // 3. If the original name differs from the scorecard name, add it as an alias
        if (data.scorecard_name && data.scorecard_name.toLowerCase() !== schoolName.toLowerCase()) {
            await addSchoolAlias(schoolId, schoolName);
        }

        // Also add alias if AI resolved the name
        if (resolvedViaAI) {
            await addSchoolAlias(schoolId, schoolName);
        }
    } catch (err: any) {
        logger.warn(`[Scorecard] Enrichment failed for "${schoolName}": ${err.message}`);
    }
}
