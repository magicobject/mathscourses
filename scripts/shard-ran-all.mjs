#!/usr/bin/env node
// The CI gate's check that a shard ran every test it was given. scripts/shard-plan.mjs hands each machine a list of
// tests by name; a name Playwright does not recognise selects nothing and raises no error, so without this check a
// test could drop out of the gate unnoticed.
//
//   node scripts/shard-ran-all.mjs <count-file> [<timing-file>]
//
// <count-file> holds the number of tests the plan gave this shard; <timing-file> is the history the timing reporter
// writes (test-timings/history.jsonl), whose last line records how many different tests the run just made.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/** @returns {string | null} what is wrong, or null when the run made exactly the planned number of tests */
export function shortfallMessage(plannedTestCount, timingHistoryText) {
  const lastLine = timingHistoryText.trim().split('\n').at(-1);
  const testsRun = lastLine ? JSON.parse(lastLine).distinctTests : undefined;
  if (!Number.isInteger(plannedTestCount) || plannedTestCount < 1) return `the plan's test count is not a whole number above zero (${plannedTestCount}).`;
  if (!Number.isInteger(testsRun)) return 'the timing history does not say how many tests ran.';
  if (testsRun !== plannedTestCount) return `the plan gave this shard ${plannedTestCount} tests but ${testsRun} ran: a test list line did not match its test (scripts/shard-plan.mjs).`;
  return null;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [countPath, timingPath = 'test-timings/history.jsonl'] = process.argv.slice(2);
  const message = shortfallMessage(Number(readFileSync(countPath, 'utf8').trim()), readFileSync(timingPath, 'utf8'));
  if (message) { console.error(`shard-ran-all: ${message}`); process.exit(1); }
  console.log('shard-ran-all: every planned test ran.');
}
