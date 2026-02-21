import { createSession } from './session';
import * as cheerio from 'cheerio';

/**
 * Fetch state list.
 */
export async function fetchStates() {
  console.log("-> [fetchStates] Init session...");
  const client = createSession();

  console.log("-> [fetchStates] Sending GET to UD server...");
  const response = await client.get('https://udapps.nss.udel.edu/transfercredit/');

  console.log("-> [fetchStates] Response received. Loading Cheerio...");
  const $ = cheerio.load(response.data);
  const states: string[] = [];

  $('select#stateCode option').each((_, el) => {
    const value = $(el).attr('value');
    if (value && value !== '-1') {
      states.push(value);
    }
  });

  console.log(`-> [fetchStates] Returning ${states.length} states.`);
  return states;
}
