// The "Push it!" section that ends a Beyond A-level topic page (decision, 23 Dec 2026): one to three optional stretch questions.
//
// Each topic's own test (test-unit/beyond-<topic>.test.mjs) checks the taught page, with tables and counts written for
// that page. Those tests read the page through withoutPushIt, so their tables and counts stay exactly as they were; their
// house rules (banned words, no external link, no arrows) still read the whole page. The stretch questions are checked
// together, in test-unit/beyond-push-it.test.mjs, which works every answer out again. The reading and comparing tools
// are the Further Pure book's (test-unit/support/further-push-it.mjs), so the two books are held to one standard.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pushItSectionOf, withoutPushIt as pageWithoutPushIt, plainText as wordsOf } from './further-push-it.mjs';

export { withoutPushIt, plainText, number, numbers, typedAs, integrate, range, gcd, fraction, fractionSum, fractionProduct, fractionValue } from './further-push-it.mjs';

const PAGES = join(import.meta.dirname, '..', '..', 'src', 'pages', 'courses', 'beyond');
const HEADING = '<h2>Push it!</h2>';
const readPage = (id) => readFileSync(join(PAGES, `${id}.html`), 'utf8');

/** The ids of the Beyond A-level pages that have a "Push it!" section. */
export const pushItPages = () => readdirSync(PAGES).filter((name) => name.endsWith('.html')).map((name) => name.replace(/[.]html$/, '')).filter((id) => readPage(id).includes(HEADING));

/** The section's source, and its questions in page order. */
export const pushItSection = (id) => pushItSectionOf(readPage(id), id);

/** The words of every question the taught page asks (the page without its "Push it!" section). */
export const taughtQuestionTexts = (id) => [...pageWithoutPushIt(readPage(id)).matchAll(/<p class="qtext">([\s\S]*?)<\/p>/g)].map((found) => wordsOf(found[1]));
