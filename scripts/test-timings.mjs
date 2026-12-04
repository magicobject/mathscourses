#!/usr/bin/env node
// Summarises test-timings/history.jsonl (written by test/support/timing-reporter.ts): the last few runs, and the
// slowest spec files on average across all runs. `node scripts/test-timings.mjs [how many files]`.
import { readFileSync, existsSync } from 'node:fs';

const file = 'test-timings/history.jsonl';
if (!existsSync(file)) { console.log('No timings yet: run the tests first.'); process.exit(0); }
const runs = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const top = Number(process.argv[2] ?? 15);
const min = (ms) => `${(ms / 60000).toFixed(1)}m`;

console.log('Last runs:');
for (const r of runs.slice(-8)) console.log(`  ${r.at}  ${r.status.padEnd(8)} ${String(r.tests).padStart(5)} tests  ${min(r.wallMs).padStart(6)}  ${r.args || '(all)'}`);

const sum = new Map();
for (const r of runs) for (const f of r.files) {
  const s = sum.get(f.file) ?? { ms: 0, runs: 0, tests: 0 };
  s.ms += f.ms; s.runs += 1; s.tests = f.tests;
  sum.set(f.file, s);
}
console.log(`\nSlowest spec files (average summed test time per run, ${runs.length} runs):`);
for (const [f, s] of [...sum].sort((a, b) => b[1].ms / b[1].runs - a[1].ms / a[1].runs).slice(0, top)) {
  console.log(`  ${min(s.ms / s.runs).padStart(6)}  ${String(s.tests).padStart(4)} tests  ${f}`);
}
