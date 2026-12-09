// The KS3 book's live unit pages, DERIVED and never listed by hand (docs/ks3-plan.md section 8): a unit is live when
// src/book/ks3/units/<id>/page.html exists, the same rule scripts/build-ks3.mjs uses, so a unit's PR needs no edit here.
// Used by test/ks3-fast.spec.ts (the fast tier, `npm run test:ks3:fast`); test/ks3-book.spec.ts keeps its own copy of
// the same two lines because it is the full tier and should not depend on the fast one.
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const UNITS_FOLDER = join(__dirname, '../../src/book/ks3/units');

export const KS3_YEARS = [7, 8, 9] as const;
export type Ks3Year = (typeof KS3_YEARS)[number];

/** Every live unit id, sorted, so the same unit is chosen on every machine. */
export const KS3_LIVE_UNIT_IDS: string[] = readdirSync(UNITS_FOLDER)
  .filter((unitId) => existsSync(join(UNITS_FOLDER, unitId, 'page.html')))
  .sort();

// If the unit folders ever failed to load, every check built on this list would quietly run on nothing. (The count itself
// is pinned to the syllabus in test-unit/ks3.test.mjs.)
if (KS3_LIVE_UNIT_IDS.length === 0) throw new Error('ks3-pages: no live KS3 units found');

export const ks3UnitPath = (unitId: string): string => `/courses/ks3/${unitId}.html`;

export const ks3UnitIdsOfYear = (year: Ks3Year): string[] => KS3_LIVE_UNIT_IDS.filter((unitId) => unitId.startsWith(`y${year}-`));

/** One page per year: the first live unit of that year. The fast tier opens these in a browser; the full tier opens them all. */
export const KS3_SMOKE_UNIT_IDS: Record<Ks3Year, string> = {
  7: pickSmokeUnit(7),
  8: pickSmokeUnit(8),
  9: pickSmokeUnit(9),
};

function pickSmokeUnit(year: Ks3Year): string {
  const [firstUnitId] = ks3UnitIdsOfYear(year);
  if (firstUnitId === undefined) throw new Error(`ks3-pages: no live Year ${year} unit to smoke-test`);
  return firstUnitId;
}

export const KS3_HUB_PATH = '/courses/ks3/';

/** The built page for a unit, relative to the repository root, for the structure lints that read files instead of opening a browser. */
export const ks3BuiltUnitFile = (unitId: string): string => join(__dirname, '../../public/courses/ks3', `${unitId}.html`);
