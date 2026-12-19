// The KS1 book's source data: every mission folder is valid and the prerequisite graph builds.
// Plain Node tests, no browser (docs/ks1-plan.md section 12). The map is checked against docs/ks1-syllabus.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadMissions, KID_MAX, STRANDS, YEARS } from '../src/book/ks1/load.mjs';
import { buildGraph } from '../scripts/book-lib.mjs';

const missions = await loadMissions();

test('the syllabus is mapped: 28 missions in Year 1 and 38 in Year 2', () => {
  assert.equal(missions.filter((mission) => mission.year === 1).length, 28);
  assert.equal(missions.filter((mission) => mission.year === 2).length, 38);
  assert.deepEqual(YEARS, [1, 2]);
});

test('every mission in docs/ks1-syllabus.md has a folder, and no folder is missing from it', () => {
  const syllabus = readFileSync(new URL('../docs/ks1-syllabus.md', import.meta.url), 'utf8');
  const ids = syllabus.split('\n').filter((line) => /^\| y[12]-/.test(line) && line.split('|').length === 7).map((line) => line.split('|')[1].trim());
  assert.deepEqual([...ids].sort(), missions.map((mission) => mission.id).sort());
});

test('the prerequisite graph builds: no unknown mission, no cycle', () => {
  assert.equal(buildGraph(missions).size, missions.length);
});

test('a mission never needs a later year', () => {
  const year = new Map(missions.map((mission) => [mission.id, mission.year]));
  for (const mission of missions) for (const need of mission.needs) assert.ok(year.get(need) <= mission.year, `${mission.id} needs ${need}`);
});

test('every mission says what it covers, uses a known strand and has a short hub line', () => {
  for (const mission of missions) {
    assert.ok(mission.covers.length > 10, `${mission.id} covers`);
    assert.ok(STRANDS[mission.strand], `${mission.id} strand`);
    assert.ok(mission.kid.length >= 10 && mission.kid.length <= KID_MAX, `${mission.id} kid`);
    assert.notEqual(mission.kid, mission.covers, `${mission.id} kid repeats covers`);
  }
});
