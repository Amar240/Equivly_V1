import * as cheerio from 'cheerio';

export interface ParsedCourse {
    course_raw: string;
    title_raw: string;
}

export interface ParsedGroupEdge {
    sources: ParsedCourse[];
    targets: (ParsedCourse & { equivalency_type: string })[];
    review_year: number | null;
}

/**
 * Extract:
 * - source courses
 * - target courses
 * - equivalency type
 * - review year
 * Pure parsing. No DB logic here.
 * Groups N:N combinations in arrays.
 */
export function parseCourses(html: string): ParsedGroupEdge[] {
    const $ = cheerio.load(html);
    const edges: ParsedGroupEdge[] = [];

    $('table.js-dataTable-courses tbody tr').each((_, row) => {
        const tds = $(row).find('td');
        if (tds.length < 5) return;

        // Parse Year
        const yearText = $(tds[0]).find('div.add_seven').first().text().trim();
        const review_year = yearText ? parseInt(yearText, 10) : null;

        // Parse Sources
        const sources: ParsedCourse[] = [];
        const sourceDivs = $(tds[1]).find('div');
        const sourceTitleDivs = $(tds[2]).find('div');

        sourceDivs.each((i, div) => {
            const text = $(div).text().trim();
            if (text) {
                const titleText = $(sourceTitleDivs[i]).text().trim() || $(sourceTitleDivs[0]).text().trim();
                sources.push({ course_raw: text, title_raw: titleText });
            }
        });

        // Parse Targets
        const targets: (ParsedCourse & { equivalency_type: string })[] = [];
        const targetDivs = $(tds[3]).find('div');
        const targetTitleDivs = $(tds[4]).find('div');

        targetDivs.each((i, div) => {
            const text = $(div).text().trim();
            if (text) {
                const titleText = $(targetTitleDivs[i]).text().trim() || $(targetTitleDivs[0]).text().trim();
                const eqType = text.endsWith('DE') ? 'ELECTIVE' : 'DIRECT';
                targets.push({ course_raw: text, title_raw: titleText, equivalency_type: eqType });
            }
        });

        if (sources.length > 0 && targets.length > 0) {
            edges.push({
                sources,
                targets,
                review_year
            });
        }
    });

    return edges;
}
