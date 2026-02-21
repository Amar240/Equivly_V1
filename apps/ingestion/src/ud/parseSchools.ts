import * as cheerio from 'cheerio';
import { normalizeSchoolName } from '../utils/normalize';

export interface ParsedSchool {
    name: string;
    external_id: string; // institutionCode
}

/**
 * Extract:
 * - school name
 * - institutionCode
 */
export function parseSchools(html: string): ParsedSchool[] {
    const $ = cheerio.load(html);
    const schools: ParsedSchool[] = [];

    $('select#institutionCode option').each((_, el) => {
        const value = $(el).attr('value');
        const text = $(el).text().trim();
        if (value && value !== '-1') {
            schools.push({
                name: text,
                external_id: value
            });
        }
    });

    return schools;
}
