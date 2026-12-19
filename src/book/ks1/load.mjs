// Loads the KS1 course's source (Years 1 and 2, ages 5 to 7). Nothing here is a hand-kept list: missions are the
// folders in missions/, and a mission is live when its folder has page.html, so a mission PR adds files and never edits
// a shared one (plan: docs/ks1-plan.md section 12; the same rule as KS2).
// Used by scripts/build-ks1.mjs and by test-unit/ks1.test.mjs.

import { readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const KS1_DIR = dirname(fileURLToPath(import.meta.url));

export const YEARS = [1, 2];

// Strand names are those of docs/ks1-syllabus.md. Icon and label are always shown together, never colour alone.
export const STRANDS = {
  npv: { name: 'Number and place value', short: 'Number', icon: '🔢' },
  as: { name: 'Addition and subtraction', short: 'Add and take away', icon: '➕' },
  md: { name: 'Multiplication and division', short: 'Times and divide', icon: '✖️' },
  fr: { name: 'Fractions', short: 'Fractions', icon: '🍕' },
  ms: { name: 'Measurement', short: 'Measure', icon: '📏' },
  gs: { name: 'Shape', short: 'Shape', icon: '🔺' },
  gp: { name: 'Position and direction', short: 'Position', icon: '🧭' },
  st: { name: 'Statistics', short: 'Charts', icon: '📊' },
};

export const KID_MAX = 60;

const ID = /^y[12]-[a-z0-9-]+$/;

export async function loadMissions() {
  const dir = join(KS1_DIR, 'missions');
  const missions = [];
  for (const id of readdirSync(dir).sort()) {
    const file = join(dir, id, 'mission.mjs');
    if (!existsSync(file)) throw new Error(`ks1: missions/${id} has no mission.mjs`);
    if (!ID.test(id)) throw new Error(`ks1: mission folder "${id}" must look like y1-some-name`);
    const { MISSION: mission } = await import(pathToFileURL(file).href);
    if (!mission || typeof mission.title !== 'string' || !mission.title) throw new Error(`ks1: ${id} needs a title`);
    if (mission.year !== Number(id[1])) throw new Error(`ks1: ${id} has year ${mission.year} but its id says ${id[1]}`);
    if (!STRANDS[mission.strand]) throw new Error(`ks1: ${id} has unknown strand "${mission.strand}"`);
    if (!Array.isArray(mission.needs)) throw new Error(`ks1: ${id} needs must be a list`);
    if (typeof mission.kid !== 'string' || mission.kid.length > KID_MAX) throw new Error(`ks1: ${id} kid must be a line of at most ${KID_MAX} characters`);
    const pageFile = join(dir, id, 'page.html');
    missions.push({
      id,
      ...mission,
      strandName: STRANDS[mission.strand].short,
      status: existsSync(pageFile) ? 'live' : 'planned',
      pageFile,
    });
  }
  return missions;
}
