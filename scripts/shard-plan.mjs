#!/usr/bin/env node
// Splits the browser tests between the CI gate's machines by how long they take, not by how many there are.
// Playwright's own `--shard=3/12` gives every machine the same number of tests, and the tests are far from equal (an
// axe check of a Further Pure page takes ten seconds, a footer check under one): on 17 Dec 2026 one twelfth ran for
// 3 minutes and another for 26, and a PR waits for the slowest.
//
// With TEST_SELECTION set (the gate's choice of applications, from scripts/affected-apps.mjs) only those tests are shared out.
// As a command: `node scripts/shard-plan.mjs <list-file> <shard> <shards> [<count-file>]` prints that shard's tests, in
// the form `playwright test --test-list=<file>` reads, and writes how many tests that is to <count-file>, so the gate
// can check afterwards that exactly that many ran (scripts/shard-ran-all.mjs). <list-file> is the report of `playwright test [filters] --list --reporter=json`.
// Every machine works the plan out for itself from the same list and the same weights, so the plan must be exactly
// repeatable: no randomness, and every tie broken by name.
//
// The weights are test/support/shard-weights.json (the average time of one test in each spec file, in milliseconds),
// written by scripts/shard-weights.mjs from the timings the gate records. A spec that is not in the file yet gets the
// middle weight, so a new spec needs no entry.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { readSpecTextFromDisk, testsFor } from './site-apps.mjs';

/**
 * The tests in Playwright's JSON listing, one entry per test-list line. A line names the project, the file the test is
 * written in, any describe blocks and the title: `[chromium] › book.spec.ts › a describe › a test title`.
 *   - Two tests can share a line exactly (the same title twice in one file, from a loop); a test list cannot tell them
 *     apart, so they are one entry that counts for both.
 *   - A few tests are written in a file in test/support/ that several specs share. Playwright matches a line against
 *     the file the test is written in, and only loads a spec that some line names, so such an entry also records the
 *     specs it comes from (`specFilesToLoad`), and testListFor adds a line for each.
 * The timings are kept by the file a test is written in too, so that file is also the key for its weight.
 * @param {{ suites: object[] }} listing the report of `playwright test --list --reporter=json`
 * Each entry also carries what scripts/affected-apps.mjs chooses tests by: `titlePath` (the describe blocks and the
 * title, joined) and `tags`.
 * @returns {{ line: string, writtenInFile: string, specFilesToLoad: string[], testCount: number, titlePath: string, tags: string[] }[]}
 */
export function parseListedTests(listing) {
  const entryByLine = new Map();
  const visit = (suite, specFile, describeTitles) => {
    for (const spec of suite.specs ?? []) for (const test of spec.tests) {
      const writtenInFile = spec.file.replace(/\\/g, '/');
      const line = [`[${test.projectName}]`, writtenInFile, ...describeTitles, spec.title].join(' › ');
      const entry = entryByLine.get(line) ?? { line, writtenInFile, specFilesToLoad: [], testCount: 0, titlePath: [...describeTitles, spec.title].join(' › '), tags: [] };
      for (const tag of spec.tags ?? []) {
        const withAt = tag.startsWith('@') ? tag : `@${tag}`;
        if (!entry.tags.includes(withAt)) entry.tags.push(withAt);
      }
      entry.testCount += 1;
      if (specFile !== writtenInFile && !entry.specFilesToLoad.includes(specFile)) entry.specFilesToLoad.push(specFile);
      entryByLine.set(line, entry);
    }
    for (const describe of suite.suites ?? []) visit(describe, specFile, [...describeTitles, describe.title]);
  };
  for (const fileSuite of listing.suites ?? []) visit(fileSuite, fileSuite.file.replace(/\\/g, '/'), []);
  return [...entryByLine.values()];
}

/** A test-list line that selects no test (no test has this title) but makes Playwright load the spec it names. */
const loadOnlyLineFor = (specFile) => `${specFile} › (no test has this title: the line only makes Playwright load this spec)`;

/** The text of a test-list file for these entries: their lines, then a load-only line for every spec they need loaded. */
export function testListFor(entries) {
  const specFilesToLoad = [...new Set(entries.flatMap((entry) => entry.specFilesToLoad))].sort();
  return [...entries.map((entry) => entry.line), ...specFilesToLoad.map(loadOnlyLineFor)].map((line) => `${line}\n`).join('');
}

/** The middle value of the known weights, for a spec with no weight yet. */
export function middleWeightOf(msPerTestBySpecFile) {
  const sorted = Object.values(msPerTestBySpecFile).sort((a, b) => a - b);
  return sorted.length ? sorted[Math.floor(sorted.length / 2)] : 1000;
}

/**
 * Deals the tests out, slowest first, each to the shard with the least time so far.
 * @param {ReturnType<typeof parseListedTests>} listedTests
 * @param {Record<string, number>} msPerTestBySpecFile keyed by the file's path relative to test/ (`book.spec.ts`)
 * @param {number} shardCount
 * @returns {{ entries: ReturnType<typeof parseListedTests>, testCount: number, estimatedMs: number }[]} one per shard, in order
 */
export function planShards(listedTests, msPerTestBySpecFile, shardCount) {
  const middleWeight = middleWeightOf(msPerTestBySpecFile);
  const weighted = listedTests
    .map((entry) => ({ entry, ms: (msPerTestBySpecFile[entry.writtenInFile] ?? middleWeight) * entry.testCount }))
    .sort((a, b) => b.ms - a.ms || (a.entry.line < b.entry.line ? -1 : a.entry.line > b.entry.line ? 1 : 0));
  const shards = Array.from({ length: shardCount }, () => ({ entries: [], testCount: 0, estimatedMs: 0 }));
  for (const { entry, ms } of weighted) {
    let lightest = shards[0];
    for (const shard of shards) if (shard.estimatedMs < lightest.estimatedMs) lightest = shard;
    lightest.entries.push(entry);
    lightest.testCount += entry.testCount;
    lightest.estimatedMs += ms;
  }
  return shards;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [listPath, shardArg, shardCountArg, countPath] = process.argv.slice(2);
  const shardNumber = Number(shardArg);
  const shardCount = Number(shardCountArg);
  if (!listPath || !Number.isInteger(shardNumber) || !Number.isInteger(shardCount) || shardNumber < 1 || shardNumber > shardCount) {
    console.error('usage: node scripts/shard-plan.mjs <list-file> <shard> <shards> [<file to write the number of tests to>]');
    process.exit(2);
  }
  const everyListedTest = parseListedTests(JSON.parse(readFileSync(listPath, 'utf8')));
  if (everyListedTest.length === 0) {
    // No tests at all means the list could not be made (a spec that fails to load, say): stop, do not pass an empty shard.
    console.error(`shard-plan: no tests found in ${listPath}.`);
    process.exit(1);
  }
  // TEST_SELECTION is the gate's choice of applications (the `selection=` line of scripts/affected-apps.mjs), when it
  // made one: every machine keeps the same tests from the same list, then shares them out.
  let listedTests = everyListedTest;
  if (process.env.TEST_SELECTION) {
    listedTests = testsFor(everyListedTest, JSON.parse(process.env.TEST_SELECTION), readSpecTextFromDisk);
  }
  const weights = JSON.parse(readFileSync(new URL('../test/support/shard-weights.json', import.meta.url), 'utf8'));
  const shards = planShards(listedTests, weights.msPerTest, shardCount);
  const minutes = (ms) => (ms / 60000).toFixed(1);
  const totalTestCount = shards.reduce((sum, shard) => sum + shard.testCount, 0);
  console.error(`shard-plan: ${totalTestCount} tests; this shard has ${shards[shardNumber - 1].testCount}; summed test time per shard, in minutes: ${shards.map((s) => minutes(s.estimatedMs)).join(', ')}`);
  if (countPath) writeFileSync(countPath, `${shards[shardNumber - 1].testCount}\n`);
  process.stdout.write(testListFor(shards[shardNumber - 1].entries));
}
