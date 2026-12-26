// The Big Ideas strand (/big-ideas/, docs/big-ideas-plan.md): its pages for the browser tests. DERIVED from the one list
// in src/pages/big-ideas/pages.mjs, never typed again here, so a new page needs no change to the tests' lists.
// The pages.mjs module is read by a child Node process, because Playwright's CommonJS transform must not load an ES
// module (see beyond-pages.ts).
import type { SitePage } from './pages';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

interface BigIdeasPageData {
  id: string;
  flatName?: string;
  courseTopics?: string[];
  title: string;
  description: string;
  navLabel: string;
  titleContains: string;
  headingPattern: string;
  path: string;
}

const pagesModuleUrl = pathToFileURL(join(__dirname, '../../src/pages/big-ideas/pages.mjs')).href;
const listed: { hub: BigIdeasPageData; doors: BigIdeasPageData; legends: BigIdeasPageData; trails: BigIdeasPageData[]; pages: BigIdeasPageData[]; folder: string } = JSON.parse(execFileSync(
  process.execPath,
  ['--input-type=module', '-e', `import * as strand from ${JSON.stringify(pagesModuleUrl)};
    const withPath = (page) => ({ ...page, path: strand.bigIdeasPath(page.id) });
    console.log(JSON.stringify({ folder: strand.BIG_IDEAS_FOLDER, hub: withPath(strand.BIG_IDEAS_HUB), doors: withPath(strand.BIG_IDEAS_DOORS), legends: withPath(strand.BIG_IDEAS_LEGENDS), trails: strand.BIG_IDEAS_TRAILS.map(withPath), pages: strand.BIG_IDEAS_PAGES.map(withPath) }));`],
  { encoding: 'utf8' },
));

export const BIG_IDEAS_FOLDER = listed.folder;
export const BIG_IDEAS_HUB_PATH = listed.hub.path;
/** The idea pages alone: not the hub, and not "Start from what you like". */
export const BIG_IDEAS_IDEA_DATA: BigIdeasPageData[] = listed.pages;
export const BIG_IDEAS_DOORS_PATH = listed.doors.path;
export const BIG_IDEAS_LEGENDS_PATH = listed.legends.path;
/** The interest trails: one interest followed through every course. */
export const BIG_IDEAS_TRAIL_DATA: BigIdeasPageData[] = listed.trails;
/** The pages of the strand as the site-wide tests' page list wants them: the hub first, then each page. */
export const BIG_IDEAS_DATA: BigIdeasPageData[] = [listed.hub, listed.doors, listed.legends, ...listed.trails, ...listed.pages];
export const BIG_IDEAS_PAGES: SitePage[] = BIG_IDEAS_DATA.map((page) => ({
  path: page.path,
  navLabel: page.navLabel,
  titleContains: page.titleContains,
  heading: new RegExp(page.headingPattern, 'i'),
}));
/** The hub: in the main menu (between Courses and Parents), so the site-wide page list holds it as a menu page. */
export const BIG_IDEAS_HUB_PAGE: SitePage = BIG_IDEAS_PAGES[0];

/** The addresses the pages had before the strand got its own folder: each redirects to the page's new address. */
export const BIG_IDEAS_OLD_ADDRESSES: { from: string; to: string }[] = [
  { from: '/big-ideas.html', to: BIG_IDEAS_HUB_PATH },
  ...listed.pages.flatMap((page) => (page.flatName ? [
    { from: `/${page.flatName}.html`, to: page.path },
    { from: `/${page.flatName}`, to: page.path },
  ] : [])),
];
