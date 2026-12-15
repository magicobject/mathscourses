// The lesson starters (docs/starters.md): the content passes its checks, there is one for every day of the year, a
// teacher can find plenty for every maths topic, and today's number and a chosen number are worked out correctly.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { loadStarters, checkStarter } from '../src/starters/load.mjs';
import { MATHS_TOPICS, THEMES } from '../src/starters/taxonomy.mjs';
import { dayOfYear, todaysNumber, parseStarterNumber, CALENDAR_DAYS, parseClass, suitsClass, nearestSuiting, todaysNumberFor } from '../public/js/starters.mjs';

const starters = await loadStarters();

test('there is a starter for every day of the year, numbered in calendar order, and any extras come after 365', () => {
  assert.ok(starters.length >= CALENDAR_DAYS);
  assert.equal(CALENDAR_DAYS, 365);
  starters.forEach((starter, i) => assert.equal(starter.number, i + 1));
});

test('every theme has starters, and every maths topic has at least ten', () => {
  for (const theme of Object.keys(THEMES)) assert.ok(starters.some((s) => s.theme === theme), `no starter on the theme ${theme}`);
  for (const topic of Object.keys(MATHS_TOPICS)) {
    const count = starters.filter((s) => s.topics.includes(topic)).length;
    assert.ok(count >= 10, `only ${count} starters practise ${topic}`);
  }
});

test('the validator refuses links, unknown tags, unknown topics and a story that is too long', () => {
  const good = structuredClone(starters[0]);
  assert.doesNotThrow(() => checkStarter(good, 'test'));
  assert.throws(() => checkStarter({ ...good, hook: 'See <a href="/x">this</a>' }, 'test'), /not allowed/);
  assert.throws(() => checkStarter({ ...good, notes: 'Read www.example.com' }, 'test'), /web addresses/);
  assert.throws(() => checkStarter({ ...good, topics: ['cooking'] }, 'test'), /unknown topic/);
  assert.throws(() => checkStarter({ ...good, story: [good.story[0], 'word '.repeat(300)] }, 'test'), /words/);
  assert.throws(() => checkStarter({ ...good, sources: [] }, 'test'), /source/);
  // Diagrams: drawing elements only, nothing that runs, loads or links out.
  const diagram = { kind: 'svg', viewBox: '0 0 100 50', title: 'A line', desc: 'One line.', body: '<line x1="0" y1="0" x2="10" y2="10" stroke="currentColor"/>' };
  assert.doesNotThrow(() => checkStarter({ ...good, figure: diagram }, 'test'));
  assert.throws(() => checkStarter({ ...good, figure: { ...diagram, body: '<script>alert(1)</script>' } }, 'test'), /not allowed/);
  assert.throws(() => checkStarter({ ...good, figure: { ...diagram, body: '<image href="x.png"/>' } }, 'test'), /not allowed/);
  assert.throws(() => checkStarter({ ...good, figure: { ...diagram, body: '<line onclick="x()"/>' } }, 'test'), /not allowed/);
  assert.throws(() => checkStarter({ ...good, figure: { ...diagram, body: '<use href="https://example.com/a.svg#x"/>' } }, 'test'), /inside the diagram|web addresses/);
  assert.throws(() => checkStarter({ ...good, figure: { ...diagram, body: '<rect fill="url(https://x)"/>' } }, 'test'), /outside|web addresses/);
  assert.throws(() => checkStarter({ ...good, figure: { ...diagram, viewBox: '0 0 x y' } }, 'test'), /viewBox/);
  assert.throws(() => checkStarter({ ...good, figure: { ...diagram, desc: '' } }, 'test'), /missing/);
  // Photos: a file in public/images/starters/ with a size, alt text, a credit and an open licence.
  const photo = { kind: 'photo', src: 'no-such-photo.jpg', width: 10, height: 10, alt: 'A thing', credit: 'Someone', licence: 'CC0' };
  assert.throws(() => checkStarter({ ...good, figure: photo }, 'test'), /missing/);
  assert.throws(() => checkStarter({ ...good, figure: { ...photo, src: '../secret.jpg' } }, 'test'), /file name/);
  assert.throws(() => checkStarter({ ...good, figure: { ...photo, licence: 'all rights reserved' } }, 'test'), /missing|licence/);
});

test('today’s starter is the day of a 365-day year, so dated starters keep their date in leap years', () => {
  assert.equal(dayOfYear(new Date(2026, 0, 1)), 1);
  assert.equal(dayOfYear(new Date(2026, 11, 31)), 365);
  assert.equal(dayOfYear(new Date(2028, 11, 31)), 365);
  assert.equal(dayOfYear(new Date(2028, 1, 29)), 59); // 29 February repeats 28 February
  assert.equal(dayOfYear(new Date(2028, 2, 14)), 73); // Pi Day, leap year or not
  assert.equal(dayOfYear(new Date(2026, 2, 14)), 73);
  assert.equal(dayOfYear(new Date(2026, 2, 29, 23, 30)), 88); // the clocks going forward does not shift the day
  assert.equal(todaysNumber(new Date(2026, 11, 13), 365), 347);
  assert.equal(todaysNumber(new Date(2028, 11, 31), 365), 365);
  assert.equal(todaysNumber(new Date(2026, 0, 5), 3), 2);
});

test('a chosen starter number must be a whole number in range', () => {
  assert.equal(parseStarterNumber('42', 365), 42);
  assert.equal(parseStarterNumber(' 7 ', 365), 7);
  for (const bad of ['0', '366', '-3', '4.5', 'abc', '', null, '1e2']) assert.equal(parseStarterNumber(bad, 365), null, String(bad));
});

test('the build writes a page for every starter, and the Teachers page and sitemap point to the starters', () => {
  const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  for (const starter of starters) assert.ok(existsSync(new URL(`../public/starters/${starter.number}.html`, import.meta.url)), `no page for ${starter.number}`);
  assert.ok(read('public/teachers.html').includes('href="starters/"'));
  assert.ok(read('public/sitemap.xml').includes('<loc>https://mathscourses.uk/starters/</loc>'));
});

test('starters with a natural date are on it: Pi Day (14 March) is starter 73, Lovelace’s birthday (10 December) is 344', () => {
  assert.match(starters[73 - 1].slug, /pi/);
  assert.match(starters[dayOfYear(new Date(2026, 11, 10)) - 1].slug, /^lovelace-/);
});

test('extra starters after 365 never become today\'s starter, so dated starters keep their dates', () => {
  assert.equal(todaysNumber(new Date(2026, 11, 31), 385), 365);
  assert.equal(todaysNumber(new Date(2026, 0, 1), 385), 1);
  assert.equal(todaysNumber(new Date(2026, 2, 14), 385), 73);
});

test('the class picker: a starter suits its own stage and older classes; anything unknown means any class', () => {
  assert.equal(parseClass('ks3'), 'ks3');
  assert.equal(parseClass('gcse'), 'gcse');
  for (const bad of [null, '', 'ks2', 'KS3', '<x>', 42, 'alevel']) assert.equal(parseClass(bad), '');
  assert.equal(suitsClass('ks3', ''), true);
  assert.equal(suitsClass('ks3', 'gcse'), true);
  assert.equal(suitsClass('gcse', 'ks3'), false);
  assert.equal(suitsClass('gcse', 'gcse'), true);
  assert.equal(suitsClass('nonsense', 'gcse'), false);
});

test('Previous, Next, Random and Today skip to the nearest starter that suits the class, wrapping round', () => {
  const levels = 'kgkgg';
  assert.equal(nearestSuiting(levels, 1, 1, 'ks3'), 3);
  assert.equal(nearestSuiting(levels, 3, 1, 'ks3'), 1);
  assert.equal(nearestSuiting(levels, 1, -1, 'ks3'), 3);
  assert.equal(nearestSuiting(levels, 2, 0, 'ks3'), 3);
  assert.equal(nearestSuiting(levels, 2, 0, 'gcse'), 2);
  assert.equal(nearestSuiting(levels, 4, 1, ''), 5);
  assert.equal(nearestSuiting('ggg', 2, 1, 'ks3'), 2);
});

test('with a class chosen, today\'s starter stays within the 365 calendar starters, wrapping to the start of the year', () => {
  const levels = 'k' + 'g'.repeat(364) + 'kkk';
  assert.equal(todaysNumberFor(new Date(2026, 11, 31), levels, 'ks3'), 1);
  assert.equal(todaysNumberFor(new Date(2026, 0, 1), levels, 'ks3'), 1);
  assert.equal(todaysNumberFor(new Date(2026, 11, 31), levels, 'gcse'), 365);
  assert.equal(todaysNumberFor(new Date(2026, 5, 1), levels, ''), 152);
});
