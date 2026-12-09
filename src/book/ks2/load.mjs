// Loads the KS2 course's source. Nothing here is a hand-kept list: missions are the folders in missions/, a mission is
// live when its folder has page.html, and glossary terms are the files in glossary/. A mission PR therefore adds
// files and never edits a shared one (the lesson from the A-level course's merge conflicts, 30 Nov 2026).
// Used by scripts/build-ks2.mjs and by test-unit/ks2.test.mjs.

import { readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadGlossaryFolder, graphForLivePrereqs, loadMore } from '../../../scripts/book-build-lib.mjs';

export const KS2_DIR = dirname(fileURLToPath(import.meta.url));

export const YEARS = [3, 4, 5, 6];

// On since every live mission has a panel: a live mission with no more.mjs or no {know-more} marker fails the build.
export const ENFORCE_KNOW_MORE = true;

// Colours are in public/css/ks2.css; contrast ratios are recorded in docs/ks2-design.md.
export const STRANDS = {
  npv: { name: 'Number and place value', short: 'Number', icon: '🔢' },
  as: { name: 'Addition and subtraction', short: 'Add and take away', icon: '➕' },
  md: { name: 'Multiplication and division', short: 'Times and divide', icon: '✖️' },
  fr: { name: 'Fractions, decimals and percentages', short: 'Fractions', icon: '🍕' },
  ms: { name: 'Measurement', short: 'Measure', icon: '📏' },
  gs: { name: 'Shape', short: 'Shape', icon: '🔺' },
  gp: { name: 'Position and direction', short: 'Position', icon: '🧭' },
  st: { name: 'Statistics', short: 'Charts', icon: '📊' },
  rp: { name: 'Ratio and proportion', short: 'Ratio', icon: '⚖️' },
  al: { name: 'Algebra', short: 'Algebra', icon: '🔤' },
  mix: { name: 'Mixed practice', short: 'Mixed', icon: '🎯' },
};

// The hub card's child-friendly line ("Learn to ..."); `covers` stays the curriculum wording for grown-ups.
export const KID_MAX = 60;

const ID = /^y[3-6]-[a-z0-9-]+$/;

export async function loadMissions() {
  const dir = join(KS2_DIR, 'missions');
  const missions = [];
  for (const id of readdirSync(dir).sort()) {
    const file = join(dir, id, 'mission.mjs');
    if (!existsSync(file)) throw new Error(`ks2: missions/${id} has no mission.mjs`);
    if (!ID.test(id)) throw new Error(`ks2: mission folder "${id}" must look like y3-some-name`);
    const { MISSION: m } = await import(pathToFileURL(file).href);
    if (!m || typeof m.title !== 'string' || !m.title) throw new Error(`ks2: ${id} needs a title`);
    if (m.year !== Number(id[1])) throw new Error(`ks2: ${id} has year ${m.year} but its id says ${id[1]}`);
    if (!STRANDS[m.strand]) throw new Error(`ks2: ${id} has unknown strand "${m.strand}"`);
    if (!Array.isArray(m.needs)) throw new Error(`ks2: ${id} needs must be a list`);
    if (m.kid !== undefined && (typeof m.kid !== 'string' || m.kid.length > KID_MAX)) throw new Error(`ks2: ${id} kid must be a line of at most ${KID_MAX} characters`);
    const pageFile = join(dir, id, 'page.html');
    const more = await loadMore(join(dir, id), id);
    missions.push({
      id,
      ...m,
      words: m.words ?? [],
      strandName: STRANDS[m.strand].short,
      status: existsSync(pageFile) ? 'live' : 'planned',
      pageFile,
      more,
      flip: m.flip ?? m.covers,
    });
  }
  return missions;
}

export const loadGlossary = () => loadGlossaryFolder(join(KS2_DIR, 'glossary'), 'ks2', 'npv');

// The prerequisite rule is shared with KS3 (scripts/book-build-lib.mjs); re-exported so KS2 callers keep their import.
export { graphForLivePrereqs };
