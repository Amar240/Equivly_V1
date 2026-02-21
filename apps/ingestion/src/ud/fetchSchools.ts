import { createSession } from './session';
import * as cheerio from 'cheerio';

/**
 * Fetch schools per state.
 */
export async function fetchSchools(stateCode: string) {
  const client = createSession();

  // Start session first to get cookies
  await client.get('https://udapps.nss.udel.edu/transfercredit/');

  // Submit state to get schools
  const response = await client.post('https://udapps.nss.udel.edu/transfercredit/schools',
    new URLSearchParams({
      countryCode: 'USA',
      stateCode: stateCode
    }).toString(),
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Referer': 'https://udapps.nss.udel.edu/transfercredit/'
      }
    }
  );

  const $ = cheerio.load(response.data);
  const schools: { name: string; external_id: string }[] = [];

  $('select#institutionCode option').each((_, el) => {
    const value = $(el).attr('value');
    const text = $(el).text().trim();
    if (value && value !== '-1') {
      schools.push({ name: text, external_id: value });
    }
  });

  return schools;
}
