// The two counters' logic and the once-a-day job (spec AC32, AC63, AC68, AC80 to AC83, AC86, AC89), and the shape of
// the Durable Object classes. The counters are tested through their logic classes against an in-memory store.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadWorker, loadFakes } from './support/worker-loader.mjs';

const { QuotaLogic, utcDayOf } = await loadWorker('quota-logic');
const { RatingCountsLogic, parsePositiveWholeNumber } = await loadWorker('rating-logic');
const { runDailyRatingJob } = await loadWorker('scheduled');
const { DIGEST_SUBJECT } = await loadWorker('digest');
const { makeFakes, MemoryKv, TEST_SETTINGS, TEST_PAGE_PATH, TEST_START_MS } = await loadFakes();

const DAY_MS = 86_400_000;

test('FeedbackQuota stores one key with exactly five values (AC32)', () => {
  const kv = new MemoryKv();
  const quota = new QuotaLogic(kv);
  assert.equal(quota.admit(TEST_START_MS), 'admitted');
  assert.deepEqual([...kv.entries.keys()], ['quota']);
  assert.deepEqual(Object.keys(kv.get('quota')).sort(), ['capAlertSent', 'dayCount', 'hourCount', 'hourStart', 'utcDay']);
});

test('FeedbackQuota: the hour cap, the day cap and the once-a-day alert (AC30, AC31)', () => {
  const quota = new QuotaLogic(new MemoryKv());
  for (let note = 0; note < 60; note++) assert.equal(quota.admit(TEST_START_MS), 'admitted');
  assert.equal(quota.admit(TEST_START_MS), 'capReachedAlertDue');
  assert.equal(quota.admit(TEST_START_MS), 'capReached');
  assert.equal(quota.admit(TEST_START_MS + 3600_000), 'admitted', 'the next hour opens');
  assert.equal(quota.admit(TEST_START_MS + DAY_MS), 'admitted', 'the next day opens and its alert is available again');
  for (let note = 0; note < 59; note++) quota.admit(TEST_START_MS + DAY_MS);
  assert.equal(quota.admit(TEST_START_MS + DAY_MS), 'capReachedAlertDue');
});

test('FeedbackQuota: damaged stored data is replaced, not trusted', () => {
  const kv = new MemoryKv();
  kv.put('quota', { utcDay: 5, dayCount: 'many' });
  assert.equal(new QuotaLogic(kv).admit(TEST_START_MS), 'admitted');
  assert.equal(kv.get('quota').dayCount, 1);
});

function ratingStore(cap = 2000) {
  const kv = new MemoryKv();
  return { kv, logic: new RatingCountsLogic(kv, cap) };
}

test('RatingCounts stores exactly two kinds of record and nothing else (AC63)', () => {
  const { kv, logic } = ratingStore();
  logic.recordRating(TEST_PAGE_PATH, 'happy', '2026-12-03');
  logic.recordRating(TEST_PAGE_PATH, 'not-sure', '2026-12-03');
  logic.recordRating('/courses/ks2/y3-addition.html', 'unhappy', '2026-12-04');
  const keys = [...kv.entries.keys()];
  assert.ok(keys.every((key) => /^count:\d{4}-\d{2}-\d{2}:\/|^cap:\d{4}-\d{2}-\d{2}$/.test(key)), keys.join());
  for (const [key, value] of kv.entries) {
    const fields = Object.keys(value).sort();
    if (key.startsWith('count:')) assert.deepEqual(fields, ['happyCount', 'notSureCount', 'pagePath', 'unhappyCount', 'utcDay']);
    else assert.deepEqual(fields, ['capAlertSent', 'dayTotal', 'utcDay']);
  }
  assert.deepEqual(kv.get(`count:2026-12-03:${TEST_PAGE_PATH}`), { utcDay: '2026-12-03', pagePath: TEST_PAGE_PATH, happyCount: 1, notSureCount: 1, unhappyCount: 0 });
});

test('RatingCounts: the cap is checked and added in the same call, with one alert a day (AC80)', () => {
  const { logic } = ratingStore(3);
  const results = Array.from({ length: 6 }, () => logic.recordRating(TEST_PAGE_PATH, 'happy', '2026-12-03'));
  assert.deepEqual(results, ['counted', 'counted', 'counted', 'capReachedAlertDue', 'capReached', 'capReached']);
  assert.equal(logic.recordRating(TEST_PAGE_PATH, 'happy', '2026-12-04'), 'counted', 'a new UTC day');
});

test('RatingCounts: reading a period returns only those days, and the purge keeps newer rows and today (AC86)', () => {
  const { kv, logic } = ratingStore();
  for (const day of ['2026-10-01', '2026-10-31', '2026-11-01', '2026-11-02', '2026-12-03']) logic.recordRating(TEST_PAGE_PATH, 'happy', day);
  assert.deepEqual(logic.readPeriod('2026-11-01', '2026-11-02').map((row) => row.utcDay), ['2026-11-01', '2026-11-02']);
  assert.deepEqual(logic.readPeriod('2026-12-03', '2026-12-03').length, 1);
  logic.purgeBefore('2026-11-02');
  assert.deepEqual([...kv.entries.keys()].sort(), [
    `cap:2026-11-02`, `cap:2026-12-03`, `count:2026-11-02:${TEST_PAGE_PATH}`, `count:2026-12-03:${TEST_PAGE_PATH}`,
  ]);
});

test('RatingCounts will not start without a positive whole-number daily cap (AC89)', () => {
  for (const bad of [undefined, '', '0', '-1', 'abc', 1.5, 0, NaN, '1e3', '12 ']) {
    if (bad === '12 ') continue; // surrounding space is trimmed, so this one is valid
    assert.throws(() => new RatingCountsLogic(new MemoryKv(), bad), undefined, String(bad));
  }
  assert.equal(parsePositiveWholeNumber('12 '), 12);
  assert.equal(parsePositiveWholeNumber(2000), 2000);
});

// ---------- the once-a-day job ----------

function jobFakes() {
  const fakes = makeFakes();
  fakes.clock.nowMs = Date.UTC(2026, 11, 3, 7, 0, 0);
  return fakes;
}
async function rate(fakes, path, rating, utcDay) {
  await fakes.dependencies.ratings.recordRating(path, rating, utcDay);
}

test('the daily job sends one digest of yesterday and deletes counts older than 31 days (AC68, AC86)', async () => {
  const fakes = jobFakes();
  await rate(fakes, TEST_PAGE_PATH, 'unhappy', '2026-12-02');
  await rate(fakes, TEST_PAGE_PATH, 'happy', '2026-12-03'); // today: not in yesterday's digest
  await rate(fakes, TEST_PAGE_PATH, 'happy', '2026-11-01'); // 32 days ago: purged
  await rate(fakes, TEST_PAGE_PATH, 'happy', '2026-11-02'); // 31 days ago: kept
  await runDailyRatingJob(TEST_SETTINGS, fakes.dependencies);
  assert.equal(fakes.sent.length, 1);
  assert.equal(fakes.sent[0].subject, DIGEST_SUBJECT);
  assert.equal(fakes.sent[0].from, 'feedback@mathscourses.uk');
  assert.ok(fakes.sent[0].text.includes('Happy 0, Not sure 0, Unhappy 1'));
  assert.deepEqual(fakes.logs.at(-1), { outcome: 'digest-sent', status: 200, errorCode: 'none' });
  const days = [...fakes.ratingKv.entries.keys()].filter((key) => key.startsWith('count:')).map((key) => key.slice(6, 16)).sort();
  assert.deepEqual(days, ['2026-11-02', '2026-12-02', '2026-12-03']);
});

test('the daily job sends nothing when there were no ratings (AC68)', async () => {
  const fakes = jobFakes();
  await runDailyRatingJob(TEST_SETTINGS, fakes.dependencies);
  assert.equal(fakes.sent.length, 0);
  assert.deepEqual(fakes.logs.at(-1), { outcome: 'digest-skipped', status: 200, errorCode: 'none' });
});

// Changed 7 Dec 2026 (security review note): the clean-up runs whatever the switches say, so counts never outlive the
// 31 days the privacy page promises. The digest still needs both switches.
test('the daily job sends a digest only when both switches are "true", but always deletes old counts (AC83)', async () => {
  for (const settings of [
    { ...TEST_SETTINGS, feedbackEnabled: undefined }, { ...TEST_SETTINGS, feedbackEnabled: 'false' },
    { ...TEST_SETTINGS, ratingEnabled: undefined }, { ...TEST_SETTINGS, ratingEnabled: 'false' },
  ]) {
    const fakes = jobFakes();
    await rate(fakes, TEST_PAGE_PATH, 'unhappy', '2026-12-02');
    await rate(fakes, TEST_PAGE_PATH, 'unhappy', '2026-01-01');
    await runDailyRatingJob(settings, fakes.dependencies);
    assert.equal(fakes.sent.length, 0);
    const days = [...fakes.ratingKv.entries.keys()].filter((key) => key.startsWith('count:')).map((key) => key.slice(6, 16));
    assert.ok(days.includes('2026-12-02'), 'a recent count is kept');
    assert.ok(!days.includes('2026-01-01'), 'a count older than 31 days is deleted even while paused');
    assert.deepEqual(fakes.logs, [{ outcome: 'paused', status: 200, errorCode: 'kill-switch' }]);
  }
});

test('the daily job catches every failure, sends nothing and logs one fixed line (AC82)', async () => {
  for (const [label, arrange] of [
    ['store', (fakes) => { fakes.behaviour.ratingsThrow = true; }],
    ['page list', (fakes) => { fakes.behaviour.pageListFails = true; }],
    ['sender', (fakes) => { fakes.behaviour.sendFails = true; }],
    ['clock', (fakes) => { fakes.dependencies.now = () => { throw new Error('clock MARKER'); }; }],
  ]) {
    const fakes = jobFakes();
    await rate(fakes, TEST_PAGE_PATH, 'unhappy', '2026-12-02');
    arrange(fakes);
    await assert.doesNotReject(runDailyRatingJob(TEST_SETTINGS, fakes.dependencies), label);
    assert.equal(fakes.sent.length, 0, label);
    assert.ok(fakes.logs.length >= 1, label);
    for (const line of fakes.logs) assert.deepEqual(Object.keys(line).sort(), ['errorCode', 'outcome', 'status'], label);
    assert.ok(!JSON.stringify(fakes.logs).includes('MARKER'), label);
    assert.ok(!JSON.stringify(fakes.logs).includes('/courses'), label);
  }
});

test('a failed purge is logged and does not stop the digest (AC86)', async () => {
  const fakes = jobFakes();
  await rate(fakes, TEST_PAGE_PATH, 'unhappy', '2026-12-02');
  fakes.dependencies.ratings.purgeBefore = () => Promise.reject(new Error('purge broke'));
  await runDailyRatingJob(TEST_SETTINGS, fakes.dependencies);
  assert.equal(fakes.sent.length, 1);
  assert.deepEqual(fakes.logs, [
    { outcome: 'error', status: 500, errorCode: 'store-unavailable' },
    { outcome: 'digest-sent', status: 200, errorCode: 'none' },
  ]);
});

test('an orphan path never reaches the digest (AC82)', async () => {
  const fakes = jobFakes();
  await rate(fakes, '/courses/gcse/orphan-marker.html', 'unhappy', '2026-12-02');
  // The counter only counts listed paths, so write the orphan row directly, as if the page was removed since.
  fakes.ratingKv.put('count:2026-12-02:/courses/gcse/orphan-marker.html', { utcDay: '2026-12-02', pagePath: '/courses/gcse/orphan-marker.html', happyCount: 0, notSureCount: 0, unhappyCount: 4 });
  await runDailyRatingJob(TEST_SETTINGS, fakes.dependencies);
  assert.ok(fakes.sent[0].text.includes('4 ratings on pages no longer listed'));
  assert.ok(!fakes.sent[0].text.includes('orphan-marker'));
});

test('utcDayOf gives the UTC date', () => {
  assert.equal(utcDayOf(Date.UTC(2026, 11, 3, 23, 59, 59)), '2026-12-03');
  assert.equal(utcDayOf(Date.UTC(2026, 11, 4, 0, 0, 0)), '2026-12-04');
});

// ---------- the Durable Object classes ----------

const durableObjectSource = readFileSync(new URL('../worker/durable-objects.ts', import.meta.url), 'utf8');

function classBody(name) {
  const start = durableObjectSource.indexOf(`export class ${name}`);
  assert.ok(start >= 0, `${name} exists`);
  const next = durableObjectSource.indexOf('\nexport class ', start + 10);
  return durableObjectSource.slice(start, next < 0 ? undefined : next);
}
const publicMethodsOf = (body) =>
  [...body.matchAll(/^  (?!private |constructor)(?:async )?([a-zA-Z]+)\(/gm)].map((match) => match[1]);

test('neither Durable Object has a fetch handler, and each exposes only its allowed methods (AC81)', () => {
  assert.ok(!/\bfetch\s*\(/.test(durableObjectSource), 'no fetch handler');
  assert.ok(!/\balarm\s*\(/.test(durableObjectSource));
  assert.deepEqual(publicMethodsOf(classBody('RatingCounts')).sort(), ['purgeBefore', 'readPeriod', 'recordRating']);
  assert.deepEqual(publicMethodsOf(classBody('FeedbackQuota')), ['admit']);
});

test('the Durable Objects catch everything and log only the fixed line (AC40)', () => {
  assert.ok(!/console\.(?!log\(JSON\.stringify\(\{ outcome: 'error', status: 500, errorCode: 'store-unavailable' \}\)\))/.test(durableObjectSource));
  assert.ok(!/catch\s*\(\s*\w+/.test(durableObjectSource), 'no caught error value is ever bound, so none can be logged');
  assert.ok(!/throw new Error\(`/.test(durableObjectSource), 'no thrown message is built from data');
});
