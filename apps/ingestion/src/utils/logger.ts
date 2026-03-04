import * as fs from 'fs';
import * as path from 'path';

const LOG_FILE = path.join(__dirname, '../../ingestion.log');

// Clear log file on each run
fs.writeFileSync(LOG_FILE, '');

function write(level: string, msg: string, err?: any) {
    const line = `[${new Date().toISOString()}] [${level}] ${msg}`;

    // Write to console
    if (level === 'ERROR') console.error(line, err || '');
    else if (level === 'WARN') console.warn(line);
    else console.log(line);

    // Append to file
    fs.appendFileSync(LOG_FILE, line + (err ? ` ${err}` : '') + '\n');
}

/**
 * Logger — writes to console AND ingestion.log
 */
export const logger = {
    info: (msg: string) => write('INFO', msg),
    warn: (msg: string) => write('WARN', msg),
    error: (msg: string, err?: any) => write('ERROR', msg, err),
};
