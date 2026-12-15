// The other books the Further Statistics course's topics may need: "st:<id>" (A-level Statistics), "fp:<id>" (Further
// Pure) and "al:<id>" (A-level Pure). A need is linked only when that book's page is live. Statistics and Further Pure
// have no status field, so there a page is live when its file exists. Used by scripts/build-fstats.mjs and its tests.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { TOPICS as ALEVEL_TOPICS } from '../alevel/topics.mjs';
import { TOPICS as STATS_TOPICS } from '../stats/topics.mjs';
import { TOPICS as FURTHER_TOPICS } from '../further/topics.mjs';

const coursePages = join(dirname(fileURLToPath(import.meta.url)), '../../pages/courses');
const hasPageIn = (folder) => (id) => existsSync(join(coursePages, folder, `${id}.html`));

export const FSTATS_EXTERNAL_BOOKS = {
  st: { topics: STATS_TOPICS, isLive: hasPageIn('a-level-statistics'), hrefBase: '../a-level-statistics/', label: 'A-level Statistics' },
  fp: { topics: FURTHER_TOPICS, isLive: hasPageIn('further-pure'), hrefBase: '../further-pure/', label: 'Further Pure' },
  al: { topics: ALEVEL_TOPICS, isLive: (id) => ALEVEL_TOPICS.find((t) => t.id === id)?.status === 'live', hrefBase: '../a-level/', label: 'A-level' },
};

/** How a cross-book prerequisite names its book in the "This page builds on" note, by prefix. */
export const FSTATS_EXTERNAL_BOOK_NAMES = { st: 'A-level Statistics', fp: 'Further Pure', al: 'A-level Pure' };
