import { createSession } from './session';
import * as cheerio from 'cheerio';

/**
 * Fetch state list from UD transfer matrix.
 */
export async function fetchStates() {
  const client = createSession();
  const response = await client.get('https://udapps.nss.udel.edu/transfercredit/');

  const $ = cheerio.load(response.data);
  const states: string[] = [];

  $('select#stateCode option').each((_, el) => {
    const value = $(el).attr('value');
    if (value && value !== '-1') {
      states.push(value);
    }
  });

  return states;
}
