/**
 * Single source of truth for:
 * - school name normalization
 * - course code normalization
 * Must match DB normalization logic.
 */

export function normalizeSchoolName(name: string): string {
    if (!name) return '';
    // Convert to lowercase and remove ALL whitespace to match DB safe backfill:
    // lower(regexp_replace(name, '\s+', '', 'g'))
    return name.replace(/\s+/g, '').toLowerCase();
}

export function normalizeCourseCode(code: string): string {
    if (!code) return '';
    // Example: 'MATH 241' -> 'MATH241'
    return code.replace(/\s+/g, '').toUpperCase();
}

export function normalizeCourseTitle(title: string): string {
    if (!title) return '';
    // Lowercase, trim, and replace multiple spaces with single space
    return title.trim().replace(/\s+/g, ' ').toLowerCase();
}
