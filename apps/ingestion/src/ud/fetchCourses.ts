import { createSession } from './session';

/**
 * Fetch raw HTML for institutionCode courses equivalencies.
 */
export async function fetchCourses(stateCode: string, institutionCode: string) {
  const client = createSession();

  // 1. Initialize session cookie jar
  await client.get('https://udapps.nss.udel.edu/transfercredit/');

  // 2. Set State explicitly to link the session context
  await client.post('https://udapps.nss.udel.edu/transfercredit/schools',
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

  // 3. To reach the courses page we need to post to /courses with our valid session context
  const response = await client.post(
    'https://udapps.nss.udel.edu/transfercredit/courses',
    new URLSearchParams({
      institutionCode: institutionCode,
      submitAction: 'submit'
    }).toString(),
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Referer': 'https://udapps.nss.udel.edu/transfercredit/schools'
      }
    }
  );

  return response.data; // Raw HTML to be parsed by parseCourses
}
