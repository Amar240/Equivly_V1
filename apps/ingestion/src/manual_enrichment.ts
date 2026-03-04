/**
 * Manual enrichment CLI for schools the automated pipeline can't match.
 *
 * Usage:
 *   # List all unenriched schools
 *   npx ts-node -O '{"module":"commonjs"}' src/manual_enrichment.ts list
 *
 *   # Set IPEDS ID for a school and enrich it (auto-fills tuition, city, website, etc.)
 *   npx ts-node -O '{"module":"commonjs"}' src/manual_enrichment.ts enrich --name "Delaware Technical/CC" --ipeds 130612
 *
 *   # Re-enrich all schools that have an IPEDS ID but are missing data
 *   npx ts-node -O '{"module":"commonjs"}' src/manual_enrichment.ts retry
 */
import { supabase } from './supabase';
import { enrichSchoolWithScorecard } from './utils/scorecard';
import { logger } from './utils/logger';

async function listUnenriched() {
    const { data: schools, error } = await supabase
        .from('schools')
        .select('id, name, state, ipeds_unit_id, scorecard_updated_at')
        .or('scorecard_updated_at.is.null,ipeds_unit_id.eq.AI_RESOLUTION_FAILED')
        .order('state')
        .order('name');

    if (error) {
        logger.error('Failed to fetch schools:', error.message);
        process.exit(1);
    }

    if (schools.length === 0) {
        logger.info('All schools are enriched!');
        return;
    }

    logger.info(`\n${schools.length} unenriched schools:\n`);
    logger.info('  State | IPEDS      | Name');
    logger.info('  -----|------------|-----');
    for (const s of schools) {
        const ipeds = s.ipeds_unit_id?.padEnd(10) || '—'.padEnd(10);
        logger.info(`  ${s.state}   | ${ipeds} | ${s.name}`);
    }
    logger.info('');
}

async function enrichByIpeds(schoolName: string, ipedsId: string) {
    // Find the school
    const { data: schools, error } = await supabase
        .from('schools')
        .select('id, name, state')
        .ilike('name', `%${schoolName}%`);

    if (error) {
        logger.error('Failed to find school:', error.message);
        process.exit(1);
    }

    if (!schools || schools.length === 0) {
        logger.error(`No school found matching "${schoolName}"`);
        process.exit(1);
    }

    if (schools.length > 1) {
        logger.warn(`Multiple matches for "${schoolName}":`);
        for (const s of schools) {
            logger.warn(`  [${s.state}] ${s.name} (${s.id})`);
        }
        logger.warn('Be more specific with --name');
        process.exit(1);
    }

    const school = schools[0];
    logger.info(`Found: [${school.state}] ${school.name} (${school.id})`);

    // Set the IPEDS ID
    const { error: updateErr } = await supabase
        .from('schools')
        .update({ ipeds_unit_id: ipedsId, scorecard_updated_at: null })
        .eq('id', school.id);

    if (updateErr) {
        logger.error('Failed to set IPEDS ID:', updateErr.message);
        process.exit(1);
    }

    logger.info(`Set IPEDS ID to ${ipedsId} — enriching...`);

    // Now enrich — will use fetchScorecardById since we set the IPEDS ID
    await enrichSchoolWithScorecard(school.id, school.name, school.state);
    logger.info('Done!');
}

async function retryUnenriched() {
    // Find schools that have no scorecard data but DO have an IPEDS ID
    const { data: schools, error } = await supabase
        .from('schools')
        .select('id, name, state')
        .is('scorecard_updated_at', null)
        .not('ipeds_unit_id', 'is', null)
        .neq('ipeds_unit_id', 'AI_RESOLUTION_FAILED')
        .order('state')
        .order('name');

    if (error) {
        logger.error('Failed to fetch schools:', error.message);
        process.exit(1);
    }

    if (!schools || schools.length === 0) {
        logger.info('No schools to retry — all IPEDS-linked schools are enriched.');
        return;
    }

    logger.info(`Retrying enrichment for ${schools.length} schools with IPEDS IDs...`);

    let success = 0;
    let failed = 0;

    for (const school of schools) {
        try {
            await enrichSchoolWithScorecard(school.id, school.name, school.state);
            success++;
        } catch (err: any) {
            logger.error(`Failed: [${school.state}] ${school.name}: ${err.message}`);
            failed++;
        }
    }

    logger.info(`Done! Success: ${success} | Failed: ${failed}`);
}

// --- CLI ---
const args = process.argv.slice(2);
const command = args[0];

function getArg(flag: string): string | undefined {
    const idx = args.indexOf(flag);
    return idx !== -1 ? args[idx + 1] : undefined;
}

async function main() {
    switch (command) {
        case 'list':
            await listUnenriched();
            break;

        case 'enrich': {
            const name = getArg('--name');
            const ipeds = getArg('--ipeds');
            if (!name || !ipeds) {
                logger.error('Usage: enrich --name "School Name" --ipeds 123456');
                process.exit(1);
            }
            await enrichByIpeds(name, ipeds);
            break;
        }

        case 'retry':
            await retryUnenriched();
            break;

        default:
            console.log(`
Manual Enrichment CLI

Commands:
  list                                    List all unenriched schools
  enrich --name "Name" --ipeds 123456     Set IPEDS ID and enrich a school
  retry                                   Re-enrich all schools with IPEDS IDs but missing data
`);
    }
}

main().catch(console.error);
