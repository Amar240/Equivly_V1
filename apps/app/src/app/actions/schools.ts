"use server";

import { createClient } from "@/lib/supabase/server";

export type SchoolSearchResult = {
    id: string;
    name: string;
    state: string;
    city: string | null;
    system: string | null;
    is_supported: boolean;
    match_type: "exact_alias" | "prefix" | "contains";
};

export async function searchSchools(query: string): Promise<SchoolSearchResult[]> {
    if (!query || query.length < 2) return [];

    const supabase = await createClient();
    const normalizedQuery = query.trim().toLowerCase().replace(/[.,]/g, "");

    // We search for matches in schools (name) and school_aliases (alias)
    // We use a CTE or complex query to rank them.
    // Since Supabase/PostgREST might be limited for complex ranking raw SQL is often better,
    // but let's try to use RPC or a composed query if possible.
    // For ranking:
    // 1. Exact alias match (via school_aliases) or Exact name match (normalized)
    // 2. Prefix match (name or alias)
    // 3. Contains match (name or alias)

    // Actually, for simplicity and performance, a raw RPC is best, but we might not have it.
    // We will perform two queries or a joined query.

    // Let's use a raw query via rpc if we had one, but we don't.
    // We will fetch significantly more results and rank in JS for now if the dataset is small (schools ~5k is fine).
    // BUT schools can be large.

    // Let's try to do it with standard builders.

    // We perform two parallel queries to avoid specific PostgREST limitations with OR across joined tables.
    // Query 1: Match schools by name
    const nameQuery = supabase
        .from("schools")
        .select(`
            id,
            name,
            state,
            city,
            system,
            is_supported,
            school_aliases!school_id (
                alias,
                normalized_alias
            )
        `)
        .eq("is_active", true)
        .ilike("name", `%${query}%`)
        .limit(50);

    // Query 2: Match schools by alias
    // We select the alias and join the parent school
    const aliasQuery = supabase
        .from("school_aliases")
        .select(`
            school:schools!school_id (
                id,
                name,
                state,
                city,
                system,
                is_supported,
                is_active
            ),
            alias,
            normalized_alias
        `)
        .ilike("alias", `%${query}%`)
        .limit(50);

    const [nameRes, aliasRes] = await Promise.all([nameQuery, aliasQuery]);

    if (nameRes.error) console.error("Name search error:", nameRes.error);
    if (aliasRes.error) console.error("Alias search error:", aliasRes.error);

    // Merge results
    const schoolMap = new Map<string, any>();

    // Process Name Matches
    if (nameRes.data) {
        nameRes.data.forEach((s: any) => {
            schoolMap.set(s.id, s);
        });
    }

    // Process Alias Matches
    if (aliasRes.data) {
        aliasRes.data.forEach((a: any) => {
            const school = a.school;
            // Only add if active and not already added (or merge aliases if needed, but simple add is fine)
            if (school && school.is_active) {
                if (!schoolMap.has(school.id)) {
                    // We need to shape this like the first query for consistent downstream processing
                    // The first query structure has nested school_aliases. 
                    // This query result 'a' is just one alias. 
                    // ideally we'd want ALL aliases for ranking, but for now let's just use the school data.
                    // To be safe for ranking, we can default aliases to empty or Include THIS match.
                    schoolMap.set(school.id, {
                        ...school,
                        school_aliases: [{ alias: a.alias, normalized_alias: a.normalized_alias }]
                    });
                } else {
                    // If already exists, we might want to push this specific matched alias to the list if not there
                    // so the ranker sees it.
                    const existing = schoolMap.get(school.id);
                    // simple check
                    if (existing.school_aliases) {
                        existing.school_aliases.push({ alias: a.alias, normalized_alias: a.normalized_alias });
                    }
                }
            }
        });
    }

    const schools = Array.from(schoolMap.values());

    if (!schools) return [];

    // Post-processing for ranking
    const results = schools.map((school: any) => {
        const normalizedName = school.name.trim().toLowerCase().replace(/[.,]/g, "");
        let bestRank = 4; // 1=exact, 2=prefix, 3=contains, 4=none
        let matchType: "exact_alias" | "prefix" | "contains" = "contains";

        // Check Name
        if (normalizedName === normalizedQuery) {
            bestRank = 1;
            matchType = "exact_alias"; // Treat exact name as exact alias for simplicity
        } else if (normalizedName.startsWith(normalizedQuery)) {
            if (bestRank > 2) { bestRank = 2; matchType = "prefix"; }
        } else if (normalizedName.includes(normalizedQuery)) {
            if (bestRank > 3) { bestRank = 3; matchType = "contains"; }
        }

        // Check Aliases
        if (school.school_aliases) {
            for (const aliasObj of school.school_aliases) {
                const normAlias = aliasObj.normalized_alias;
                if (normAlias === normalizedQuery) {
                    if (bestRank > 1) { bestRank = 1; matchType = "exact_alias"; }
                } else if (normAlias.startsWith(normalizedQuery)) {
                    if (bestRank > 2) { bestRank = 2; matchType = "prefix"; }
                } else if (normAlias.includes(normalizedQuery)) {
                    if (bestRank > 3) { bestRank = 3; matchType = "contains"; }
                }
            }
        }

        return {
            id: school.id,
            name: school.name,
            state: school.state,
            city: school.city,
            system: school.system,
            is_supported: school.is_supported,
            match_type: matchType,
            rank: bestRank
        };
    })
        .filter((r: any) => r.rank < 4)
        .sort((a: any, b: any) => {
            // Sort by rank ascending
            if (a.rank !== b.rank) return a.rank - b.rank;
            // Then alphabetical
            return a.name.localeCompare(b.name);
        })
        .slice(0, 15) // Top 15
        .map(({ rank, ...rest }: any) => rest);

    return results;
}
