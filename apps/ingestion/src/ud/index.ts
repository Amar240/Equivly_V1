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
import { logger } from '../utils/logger';

async function main() {
    logger.info(`Starting ingestion for ${config.sourceName}`);

    // 1. Ensure canonical target university (UD) exists
    const targetSchoolId = await upsertSchool('University of Delaware', 'DE');
    logger.info(`Canonical Target School ID ensured: ${targetSchoolId}`);

    // 2. Get all states
    const states = await fetchStates();
    logger.info(`Found ${states.length} states to process.`);

    // 3. Process states (Sequentially to avoid getting rate limited finding schools)
    // Inside states, we will use a concurrency pool for processing schools.

    let totalProcessed = 0;

    for (const state of states) {
        if (state !== 'DE') continue; // Limiting to top 3 for dev test, remove later

        logger.info(`Fetching schools for state: ${state}`);
        const schools = await fetchSchools(state);
        logger.info(`Found ${schools.length} schools in ${state}`);

        // Concurrency limit processor (e.g 5 parallel execution paths)
        const limit = pLimit(config.concurrency);
        const tasks = schools.map(school =>
            limit(() => processSchool(state, school.name, school.external_id, targetSchoolId))
        );

        const results = await Promise.all(tasks);

        const stateTotal = results.reduce((acc, current) => acc + current.processedGroups, 0);
        totalProcessed += stateTotal;
        logger.info(`Finished processing State ${state}. Processed ${stateTotal} requirement groups.`);
    }

    logger.info(`Ingestion Complete! Total groups processed: ${totalProcessed}`);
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
