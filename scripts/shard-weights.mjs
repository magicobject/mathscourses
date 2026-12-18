#!/usr/bin/env node
// Rewrites test/support/shard-weights.json, which scripts/shard-plan.mjs uses to share the browser tests out evenly
// between the CI gate's machines: the average time of one test in each spec file, in milliseconds.
//
//   node scripts/shard-weights.mjs <timing-file-or-folder>...
//
// Each argument is a history.jsonl written by test/support/timing-reporter.ts, or a folder to search for them. The gate
// uploads one per machine (the artifacts named test-timings-1 to test-timings-12), so after a full run on GitHub:
//
//   gh run download <run id> --pattern "test-timings-*" --dir test-timings/ci
//   node scripts/shard-weights.mjs test-timings/ci
//
// Only the last line of each file is read (its latest run). Do this when the gate's machines drift apart again, or
// after adding a large slow spec; a spec with no weight is given the middle weight until then.
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * @param {{ files: { file: string, ms: number, tests: number }[] }[]} timingRuns one per machine (or one whole run)
 * @returns {Record<string, number>} whole milliseconds per test, keyed by the spec's path relative to test/, in name order
 */
export function msPerTestFrom(timingRuns) {
  const totalBySpecFile = new Map();
  for (const run of timingRuns) for (const { file, ms, tests } of run.files) {
    const specFile = file.replace(/\\/g, '/').replace(/^test\//, '');
    const total = totalBySpecFile.get(specFile) ?? { ms: 0, tests: 0 };
    total.ms += ms;
    total.tests += tests;
    totalBySpecFile.set(specFile, total);
  }
  return Object.fromEntries([...totalBySpecFile].filter(([, total]) => total.tests > 0).sort(([a], [b]) => (a < b ? -1 : 1)).map(([specFile, total]) => [specFile, Math.round(total.ms / total.tests)]));
}

const historyFilesIn = (path) => (statSync(path).isDirectory() ? readdirSync(path).flatMap((name) => historyFilesIn(join(path, name))) : path.endsWith('.jsonl') ? [path] : []);

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const historyFiles = process.argv.slice(2).flatMap(historyFilesIn);
  if (historyFiles.length === 0) { console.error('usage: node scripts/shard-weights.mjs <timing-file-or-folder>...'); process.exit(2); }
  const timingRuns = historyFiles.map((path) => JSON.parse(readFileSync(path, 'utf8').trim().split('\n').at(-1)));
  const msPerTest = msPerTestFrom(timingRuns);
  writeFileSync(new URL('../test/support/shard-weights.json', import.meta.url), `${JSON.stringify({ msPerTest }, null, 1)}\n`);
  console.log(`shard-weights: ${Object.keys(msPerTest).length} spec files from ${historyFiles.length} timing file(s).`);
}
