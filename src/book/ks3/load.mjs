// Loads the KS3 course's source. Nothing here is a hand-kept list: units are the folders in units/, a unit is live
// when its folder has page.html, and glossary terms are the files in glossary/. A unit PR therefore adds files and
// never edits a shared one (the lesson from the A-level course's merge conflicts, 30 Nov 2026).
// Used by scripts/build-ks3.mjs and by test-unit/ks3.test.mjs. Plan: docs/ks3-plan.md; unit list: docs/ks3-syllabus.md.

import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadGlossaryFolder, graphForLivePrereqs, loadMore } from '../../../scripts/book-build-lib.mjs';
import { buildGraph } from '../../../scripts/book-lib.mjs';
import { loadMissions } from '../ks2/load.mjs';

export const KS3_DIR = dirname(fileURLToPath(import.meta.url));

export const YEARS = [7, 8, 9];

// On since every unit has a panel (3 Dec 2026, docs/extension-plan.md): a live unit with no more.mjs, or no {know-more} marker, fails the build.
export const ENFORCE_KNOW_MORE = true;

// Same letters as the GCSE course. Colours are per year (public/css/ks3.css); a strand is shown by its words, never by colour.
export const STRANDS = {
  n: { name: 'Number', short: 'Number' },
  a: { name: 'Algebra', short: 'Algebra' },
  r: { name: 'Ratio, proportion and rates of change', short: 'Ratio' },
  g: { name: 'Geometry and measures', short: 'Geometry' },
  p: { name: 'Probability', short: 'Probability' },
  s: { name: 'Statistics', short: 'Statistics' },
};

// The hub card's short line; `covers` stays the curriculum wording.
export const BLURB_MAX = 70;

const ID = /^y[789]-[a-z0-9-]+$/;

/** The unit ids in the order docs/ks3-syllabus.md lists them (the teaching order inside each year). */
export function syllabusOrder() {
  const text = readFileSync(join(KS3_DIR, '..', '..', '..', 'docs', 'ks3-syllabus.md'), 'utf8');
  return [...text.matchAll(/^\| (y[789]-[a-z0-9-]+) \|/gm)].map((m) => m[1]);
}

export const TERMS = ['Autumn term', 'Spring term', 'Summer term'];

/** One year's unit ids (in teaching order) cut into runs of near-equal length, the longer ones first: 32 units give 11, 11 and 10. */
export function splitIntoTerms(ids, termCount = TERMS.length) {
  const base = Math.floor(ids.length / termCount);
  const longerRuns = ids.length % termCount;
  let start = 0;
  return Array.from({ length: termCount }, (_, term) => {
    const size = base + (term < longerRuns ? 1 : 0);
    const run = ids.slice(start, start + size);
    start += size;
    return run;
  });
}

export async function loadUnits() {
  const dir = join(KS3_DIR, 'units');
  const units = [];
  for (const id of readdirSync(dir).sort()) {
    const file = join(dir, id, 'unit.mjs');
    if (!existsSync(file)) throw new Error(`ks3: units/${id} has no unit.mjs`);
    if (!ID.test(id)) throw new Error(`ks3: unit folder "${id}" must look like y7-some-name`);
    const { UNIT: u } = await import(pathToFileURL(file).href);
    if (!u || typeof u.title !== 'string' || !u.title) throw new Error(`ks3: ${id} needs a title`);
    if (u.year !== Number(id[1])) throw new Error(`ks3: ${id} has year ${u.year} but its id says ${id[1]}`);
    if (!STRANDS[u.strand]) throw new Error(`ks3: ${id} has unknown strand "${u.strand}"`);
    if (!Array.isArray(u.needs)) throw new Error(`ks3: ${id} needs must be a list`);
    if (typeof u.blurb !== 'string' || u.blurb.length > BLURB_MAX) throw new Error(`ks3: ${id} blurb must be a line of at most ${BLURB_MAX} characters`);
    const pageFile = join(dir, id, 'page.html');
    const more = await loadMore(join(dir, id), id);
    // Teacher lesson plans, for the units that have them so far (docs/ks3-lesson-plans-plan.md).
    const lessonsFile = join(dir, id, 'lessons.mjs');
    const lessons = existsSync(lessonsFile) ? (await import(pathToFileURL(lessonsFile).href)).LESSONS : undefined;
    if (existsSync(lessonsFile) && !(Array.isArray(lessons) && lessons.length)) throw new Error(`ks3: ${id} lessons.mjs must export LESSONS as a list`);
    units.push({
      id,
      ...u,
      preview: u.preview === true,
      leadsTo: u.leadsTo ?? [],
      words: u.words ?? [],
      strandName: STRANDS[u.strand].short,
      status: existsSync(pageFile) ? 'live' : 'planned',
      pageFile,
      more,
      lessons,
      flip: u.flip ?? u.covers,
    });
  }
  // The place of each unit in its year, from the syllabus order ("Unit 15 of 32").
  const order = syllabusOrder();
  for (const u of units) {
    const sameYear = order.filter((id) => id[1] === String(u.year));
    u.number = sameYear.indexOf(u.id) + 1;
    u.yearCount = sameYear.length;
  }
  return units;
}

export const loadGlossary = () => loadGlossaryFolder(join(KS3_DIR, 'glossary'), 'ks3', 'n');

/**
 * The prerequisite graph. A unit's `needs` may name KS3 units or KS2 missions: each KS2 mission a unit needs becomes a
 * node of its own (year 0, no needs, linking into the KS2 course) so layers, "unlocks" and the "Before you start" box work.
 * Throws on an unknown id, a cycle, or a unit that needs a unit in a later year.
 */
export async function buildUnitGraph(units) {
  const ks2 = new Map((await loadMissions()).map((m) => [m.id, m]));
  const unitIds = new Set(units.map((u) => u.id));
  const yearOf = new Map(units.map((u) => [u.id, u.year]));
  const ks2Used = new Set();
  for (const u of units) {
    for (const need of u.needs) {
      if (unitIds.has(need)) {
        if (yearOf.get(need) > u.year) throw new Error(`ks3: ${u.id} (Year ${u.year}) needs ${need} from a later year`);
      } else if (ks2.has(need)) {
        ks2Used.add(need);
      } else {
        throw new Error(`ks3: ${u.id} needs unknown unit or KS2 mission "${need}"`);
      }
    }
  }
  const stubs = [...ks2Used].sort().map((id) => ({
    id, title: ks2.get(id).title, strand: 'ks2', strandName: 'Key Stage 2', year: 0, needs: [], words: [], status: ks2.get(id).status, href: `../ks2/${id}.html`,
  }));
  return buildGraph([...stubs, ...units]);
}

export { graphForLivePrereqs };
