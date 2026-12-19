// The other books the Beyond A-level course's topics may need: "al:<id>" (A-level Pure), "fp:<id>" (Further Pure) and
// "me:<id>" (A-level Mechanics). A need is linked only when that book's page is live. Further Pure and Mechanics have no
// status field, so there a page is live when its file exists. Used by scripts/build-beyond.mjs and its tests.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { TOPICS as ALEVEL_TOPICS } from '../alevel/topics.mjs';
import { TOPICS as MECH_TOPICS } from '../mech/topics.mjs';
import { TOPICS as FURTHER_TOPICS } from '../further/topics.mjs';

const coursePages = join(dirname(fileURLToPath(import.meta.url)), '../../pages/courses');
const hasPageIn = (folder) => (id) => existsSync(join(coursePages, folder, `${id}.html`));

export const BEYOND_EXTERNAL_BOOKS = {
  al: { topics: ALEVEL_TOPICS, isLive: (id) => ALEVEL_TOPICS.find((t) => t.id === id)?.status === 'live', hrefBase: '../a-level/', label: 'A-level' },
  fp: { topics: FURTHER_TOPICS, isLive: hasPageIn('further-pure'), hrefBase: '../further-pure/', label: 'Further Pure' },
  me: { topics: MECH_TOPICS, isLive: hasPageIn('a-level-mechanics'), hrefBase: '../a-level-mechanics/', label: 'A-level Mechanics' },
};

/** How a cross-book prerequisite names its book in the "This page builds on" note, by prefix. */
export const BEYOND_EXTERNAL_BOOK_NAMES = { al: 'A-level Pure', fp: 'Further Pure', me: 'A-level Mechanics' };
