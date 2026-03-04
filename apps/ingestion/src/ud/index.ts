/**
 * Entry point for UD.
 * Gets all states.
 * Gets all schools.
 * Runs parallel processSchool.
 */
import { config } from '../config';
import { fetchStates } from './fetchStates';
import { fetchSchools } from './fetchSchools';
import { processSchool } from './processSchool';
import { upsertSchool } from './upsert';
import { enrichSchoolWithScorecard, getEnrichmentStats } from '../utils/scorecard';
import { logger } from '../utils/logger';

async function main() {
    const startTime = Date.now();
    logger.info(`Starting ingestion for ${config.sourceName}`);

    // 1. Ensure canonical target university (UD) exists
    const targetSchoolId = await upsertSchool('University of Delaware', 'DE');

    // Enrich canonical target university (UD)
    await enrichSchoolWithScorecard(targetSchoolId, 'University of Delaware', 'DE');

    // 2. Get all states
    const states = await fetchStates();

    logger.info(`Found ${states.length} states to process.`);

    // 3. Process states in parallel batches
    // Each state uses its own concurrency pool for schools within it.
    let totalProcessed = 0;

    const stateLimit = pLimit(config.stateConcurrency);
    const stateTasks = states.map(state =>
        stateLimit(async () => {
            const schools = await fetchSchools(state);

            const schoolLimit = pLimit(config.concurrency);
            const tasks = schools.map(school =>
                schoolLimit(() => processSchool(state, school.name, school.external_id, targetSchoolId))
            );

            const results = await Promise.all(tasks);

            const stateTotal = results.reduce((acc, current) => acc + current.processedGroups, 0);
            totalProcessed += stateTotal;
            logger.info(`Finished processing State ${state}. Processed ${stateTotal} requirement groups.`);
        })
    );

    await Promise.all(stateTasks);

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    const minutes = (parseFloat(elapsed) / 60).toFixed(1);
    logger.info(`Ingestion Complete! Total groups processed: ${totalProcessed} | Duration: ${elapsed}s (${minutes}m)`);

    // ============ Enrichment Summary Report ============
    const stats = getEnrichmentStats();
    logger.info('\n========================================');
    logger.info('   ENRICHMENT SUMMARY REPORT');
    logger.info('========================================');
    logger.info(`   Enriched:        ${stats.enriched}`);
    logger.info(`   Skipped:          ${stats.skipped}`);
    logger.info(`   API Errors:       ${stats.apiErrors}`);
    logger.info(`   AI Failures:      ${stats.aiFailures}`);
    logger.info(`   Low Confidence:   ${stats.lowConfidence.length}`);
    logger.info(`   Name Conflicts:   ${stats.nameConflicts.length}`);

    if (stats.lowConfidence.length > 0) {
        logger.info('\n--- LOW CONFIDENCE MATCHES (review these!) ---');
        for (const item of stats.lowConfidence) {
            logger.info(`   [${item.state}] ${item.detail}`);
        }
    }

    if (stats.nameConflicts.length > 0) {
        logger.info('\n--- NAME CONFLICTS ---');
        for (const item of stats.nameConflicts) {
            logger.info(`   [${item.state}] ${item.detail}`);
        }
    }

    if (stats.failures.length > 0) {
        logger.info('\n--- FAILURES ---');
        for (const item of stats.failures) {
            logger.info(`   [${item.state}] ${item.school}: ${item.detail}`);
        }
    }

    if (stats.enrichedSchools.length > 0) {
        logger.info('\n--- ALL ENRICHMENTS ---');
        for (const item of stats.enrichedSchools) {
            logger.info(`   [${item.state}] ${item.detail}`);
        }
    }

    if (stats.aliases.length > 0) {
        logger.info('\n--- ALIASES ADDED ---');
        for (const item of stats.aliases) {
            logger.info(`   ${item.detail}`);
        }
    }

    logger.info('========================================\n');
}

// Simple concurrency limiter helper
function pLimit(concurrency: number) {
    let activeCount = 0;
    const queue: Array<() => void> = [];

    const next = () => {
        activeCount--;
        if (queue.length > 0) {
            queue.shift()!();
        }
    };

    return (fn: () => Promise<any>) => new Promise<any>((resolve, reject) => {
        const run = () => {
            activeCount++;
            fn().then(
                val => { resolve(val); next(); },
                err => { reject(err); next(); }
            );
        };

        if (activeCount < concurrency) {
            run();
        } else {
            queue.push(run);
        }
    });
}

main().catch(console.error);
