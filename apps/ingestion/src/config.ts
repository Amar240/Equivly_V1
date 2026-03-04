import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

/**
 * Concurrency value
 * Source name string (ud_transfer_matrix)
 * Timeouts
 * Retry limits
 * College Scorecard config
 */
export const config = {
    concurrency: 10,
    stateConcurrency: 2,
    sourceName: 'ud_transfer_matrix',
    timeoutMs: 10000,
    retryLimits: 3,
    collegeScorecardApiKeys: (process.env.COLLEGE_SCORECARD_API_KEYS || '').split(',').map(k => k.trim()).filter(Boolean),
    scorecardCreditsPerYear: 30,
    openaiApiKey: process.env.OPENAI_API_KEY || '',
    openaiModel: 'gpt-4o-mini',
};
