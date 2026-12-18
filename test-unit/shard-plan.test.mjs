// scripts/shard-plan.mjs shares the browser tests between the CI gate's machines by how long they take, and
// scripts/shard-ran-all.mjs checks afterwards that a machine ran all it was given. A mistake in either could drop
// tests from the gate without a failure, so both are pinned here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { middleWeightOf, parseListedTests, planShards, testListFor } from '../scripts/shard-plan.mjs';
import { msPerTestFrom } from '../scripts/shard-weights.mjs';
import { shortfallMessage } from '../scripts/shard-ran-all.mjs';

const chromiumTest = { projectName: 'chromium' };
/** A small listing in the shape of `playwright test --list --reporter=json`. */
const listing = {
  suites: [
    {
      title: 'book.spec.ts', file: 'book.spec.ts',
      specs: [{ title: 'the footer is there', file: 'book.spec.ts', tests: [chromiumTest] }],
      suites: [{
        title: 'the glossary', file: 'book.spec.ts',
        specs: [
          { title: 'opens', file: 'book.spec.ts', tests: [chromiumTest] },
          { title: 'a looped title', file: 'book.spec.ts', tests: [chromiumTest] },
          { title: 'a looped title', file: 'book.spec.ts', tests: [chromiumTest] },
        ],
      }],
    },
    { title: 'alevel-mixed-one.spec.ts', file: 'alevel-mixed-one.spec.ts', specs: [{ title: 'one.html: built', file: 'support/mixed-page.ts', tests: [chromiumTest] }] },
    { title: 'ks3-fast.spec.ts', file: 'ks3-fast.spec.ts', specs: [{ title: 'fast tier', file: 'ks3-fast.spec.ts', tests: [{ projectName: 'ks3' }] }] },
  ],
};

test('a listing becomes one test-list line per test: project, file, describe blocks, title', () => {
  const lines = parseListedTests(listing).map((entry) => entry.line);
  assert.deepEqual(lines, [
    '[chromium] › book.spec.ts › the footer is there',
    '[chromium] › book.spec.ts › the glossary › opens',
    '[chromium] › book.spec.ts › the glossary › a looped title',
    '[chromium] › support/mixed-page.ts › one.html: built',
    '[ks3] › ks3-fast.spec.ts › fast tier',
  ]);
});

test('two tests with exactly the same line are one entry that counts for both', () => {
  const looped = parseListedTests(listing).find((entry) => entry.line.endsWith('a looped title'));
  assert.equal(looped.testCount, 2);
});

test('a test written in a shared support file is listed under that file, and its spec gets a line that only loads it', () => {
  const shared = parseListedTests(listing).find((entry) => entry.writtenInFile === 'support/mixed-page.ts');
  assert.deepEqual(shared.specFilesToLoad, ['alevel-mixed-one.spec.ts']);
  const testListLines = testListFor([shared]).trim().split('\n');
  assert.equal(testListLines.length, 2);
  assert.equal(testListLines[0], '[chromium] › support/mixed-page.ts › one.html: built');
  assert.match(testListLines[1], /^alevel-mixed-one\.spec\.ts › \(no test has this title/);
});

test('every test is in exactly one shard, whatever the number of shards', () => {
  const listedTests = parseListedTests(listing);
  for (const shardCount of [1, 2, 3, 12]) {
    const shards = planShards(listedTests, { 'book.spec.ts': 500 }, shardCount);
    assert.equal(shards.length, shardCount);
    assert.deepEqual(shards.flatMap((shard) => shard.entries.map((entry) => entry.line)).sort(), listedTests.map((entry) => entry.line).sort());
    assert.equal(shards.reduce((sum, shard) => sum + shard.testCount, 0), 6);
  }
});

test('the shares are even by time, not by number of tests', () => {
  const slowAndQuick = [
    ...Array.from({ length: 2 }, (_, index) => ({ line: `slow ${index}`, writtenInFile: 'slow.spec.ts', specFilesToLoad: [], testCount: 1 })),
    ...Array.from({ length: 20 }, (_, index) => ({ line: `quick ${String(index).padStart(2, '0')}`, writtenInFile: 'quick.spec.ts', specFilesToLoad: [], testCount: 1 })),
  ];
  const shards = planShards(slowAndQuick, { 'slow.spec.ts': 10_000, 'quick.spec.ts': 1000 }, 2);
  assert.deepEqual(shards.map((shard) => shard.estimatedMs), [20_000, 20_000]);
  assert.deepEqual(shards.map((shard) => shard.testCount), [11, 11]);
  // Split by count instead (eleven each, in order), one shard would have both slow tests: 29 s against 11 s.
});

test('the plan is the same every time and does not depend on the order of the listing: every machine works it out alone', () => {
  const listedTests = parseListedTests(listing);
  const weights = { 'book.spec.ts': 500, 'ks3-fast.spec.ts': 500 };
  const plan = (tests) => planShards(tests, weights, 3).map((shard) => shard.entries.map((entry) => entry.line));
  assert.deepEqual(plan([...listedTests].reverse()), plan(listedTests));
});

test('a file with no weight yet gets the middle weight', () => {
  assert.equal(middleWeightOf({ a: 100, b: 900, c: 300 }), 300);
  const shards = planShards([{ line: 'new', writtenInFile: 'new.spec.ts', specFilesToLoad: [], testCount: 2 }], { a: 100, b: 900, c: 300 }, 1);
  assert.equal(shards[0].estimatedMs, 600);
});

test('the weights are the average time of one test in each file, summed over the machines of a run', () => {
  const weights = msPerTestFrom([
    { files: [{ file: 'test/book.spec.ts', ms: 3000, tests: 2 }, { file: 'test\\support\\mixed-page.ts', ms: 500, tests: 1 }] },
    { files: [{ file: 'test/book.spec.ts', ms: 1000, tests: 2 }] },
  ]);
  assert.deepEqual(weights, { 'book.spec.ts': 1000, 'support/mixed-page.ts': 500 });
});

test('the committed weights name only files that exist, as whole positive numbers of milliseconds', () => {
  const { msPerTest } = JSON.parse(readFileSync(join(import.meta.dirname, '..', 'test', 'support', 'shard-weights.json'), 'utf8'));
  const testFolder = join(import.meta.dirname, '..', 'test');
  const known = new Set([...readdirSync(testFolder), ...readdirSync(join(testFolder, 'support')).map((name) => `support/${name}`)]);
  assert.ok(Object.keys(msPerTest).length > 100);
  for (const [file, ms] of Object.entries(msPerTest)) {
    assert.ok(Number.isInteger(ms) && ms > 0, `${file}: ${ms}`);
    assert.ok(known.has(file), `${file} is in shard-weights.json but not in test/: run scripts/shard-weights.mjs again, or delete the line`);
  }
});

test('a shard that ran fewer or more tests than it was given fails the check; retries do not count twice', () => {
  const history = (distinctTests) => `${JSON.stringify({ tests: 99, distinctTests: 1 })}\n${JSON.stringify({ tests: 700, distinctTests })}\n`;
  assert.equal(shortfallMessage(670, history(670)), null);
  assert.match(shortfallMessage(670, history(664)), /670 tests but 664 ran/);
  assert.match(shortfallMessage(670, history(671)), /670 tests but 671 ran/);
  assert.match(shortfallMessage(670, `${JSON.stringify({ tests: 670 })}\n`), /does not say how many/);
  assert.match(shortfallMessage(Number.NaN, history(670)), /not a whole number/);
});
