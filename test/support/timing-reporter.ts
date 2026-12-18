// Appends one line per Playwright run to test-timings/history.jsonl (not committed): when, which tests were asked for,
// how many ran, total wall time, and the summed test time per spec file, slowest first. The owner asked for this on
// 30 Nov 2026 so the slow parts of the suite can be found and sped up later. Read it with
// `node scripts/test-timings.mjs`.
import type { FullResult, Reporter, TestCase, TestResult } from '@playwright/test/reporter';
import { appendFileSync, mkdirSync } from 'node:fs';
import { join, relative } from 'node:path';

export default class TimingReporter implements Reporter {
  private started = Date.now();
  private perFile = new Map<string, { ms: number; tests: number; failed: number }>();
  /** Every test that ran, counted once however many times it was retried. */
  private idsOfTestsRun = new Set<string>();

  onTestEnd(test: TestCase, result: TestResult) {
    const file = relative(process.cwd(), test.location.file).replace(/\\/g, '/');
    this.idsOfTestsRun.add(test.id);
    const row = this.perFile.get(file) ?? { ms: 0, tests: 0, failed: 0 };
    row.ms += result.duration;
    row.tests += 1;
    if (result.status !== 'passed' && result.status !== 'skipped') row.failed += 1;
    this.perFile.set(file, row);
  }

  onEnd(result: FullResult) {
    const files = [...this.perFile.entries()].sort((a, b) => b[1].ms - a[1].ms).map(([file, r]) => ({ file, ...r }));
    const line = {
      at: new Date(this.started).toISOString(),
      args: process.argv.slice(2).join(' '),
      status: result.status,
      wallMs: Date.now() - this.started,
      tests: files.reduce((n, f) => n + f.tests, 0),
      // `tests` counts a retried test once per attempt; this counts it once. The CI gate checks it against its plan
      // for the shard (scripts/shard-ran-all.mjs).
      distinctTests: this.idsOfTestsRun.size,
      files,
    };
    const dir = join(process.cwd(), 'test-timings');
    mkdirSync(dir, { recursive: true });
    appendFileSync(join(dir, 'history.jsonl'), `${JSON.stringify(line)}\n`);
  }
}
