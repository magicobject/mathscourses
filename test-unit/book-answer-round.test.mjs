// The answer-checker round of 11 Dec 2026 (docs/backlog.md section 3): a leading zero, a unit that is not needed,
// algebra written another way in value mode, completed-square questions that must show a squared bracket,
// and a typed unit that differs from the unit the question asks for.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { matches, parseNumber, feedbackFor, unitMismatch } from '../public/js/book-answer.mjs';

// ---------- 1. a leading zero on a whole number ----------
// Decision: a zero followed by another digit ("05", "005", "05.0", "-05") is not how a number is written, so it is not read as a number.
// "0", "0.5", "0.05", ".5" and "5.0" are ordinary numbers and stay accepted.
test('a leading zero on a whole number is not read as that number', () => {
  const rAndAlpha = ['R=5, alpha=0.927'];
  assert.ok(matches('R=5, alpha=0.927', rAndAlpha, 'value'));
  assert.ok(!matches('R=05, alpha=0.927', rAndAlpha, 'value'));
  for (const typed of ['05', '005', '-05', '05.0', '05 cm']) assert.ok(!matches(typed, ['5'], 'value'), typed);
  assert.equal(parseNumber('05'), null);
  assert.equal(parseNumber('05.5'), null);
});

test('zero, decimals below one and a trailing zero are still numbers', () => {
  assert.ok(matches('0.5', ['0.5'], 'value'));
  assert.ok(matches('.5', ['0.5'], 'value'));
  assert.ok(matches('0.05', ['0.05'], 'value'));
  assert.ok(matches('0', ['0'], 'value'));
  assert.ok(matches('-0.5', ['-0.5'], 'value'));
  assert.ok(matches('5.0', ['5'], 'value'));
  assert.ok(matches('5.50', ['5.5'], 'value'));
  assert.ok(matches('10', ['10'], 'value'));
  assert.ok(matches('100', ['100'], 'value'));
});

// ---------- 2. a unit that is not needed ----------
const TIME_QUESTION = 'A quantity is modelled by P=150 e^(-0.2t). Find the time t when P=50, to 3 significant figures. Type only the number.';

test('an invented unit is still rejected where the question has no unit of that kind', () => {
  assert.ok(matches('5.49', ['5.49'], 'value', TIME_QUESTION));
  assert.ok(!matches('5.49 hours', ['5.49'], 'value', TIME_QUESTION));
  assert.ok(!matches('5.49 days', ['5.49'], 'value', TIME_QUESTION));
});

test('and it is told the number is right and no unit is needed', () => {
  for (const typed of ['5.49 hours', '5.49 s', '5.49 days']) {
    assert.match(feedbackFor(typed, ['5.49'], TIME_QUESTION), /The number is right\. You do not need a unit here\./, typed);
  }
  assert.doesNotMatch(feedbackFor('5.5 hours', ['5.49'], TIME_QUESTION) ?? '', /do not need a unit/); // the number is not right
});

test('a unit of the wrong kind where the question does use units still says to check the unit', () => {
  const speed = 'A car travels 120 km in 2 hours. Find its speed in km/h.';
  assert.match(feedbackFor('60 m', ['60'], speed), /Check the unit/);
  assert.doesNotMatch(feedbackFor('60 m', ['60'], speed), /do not need a unit/);
});

// ---------- 3. value mode and algebra written another way ----------
test('value mode accepts algebra that is the same written another way', () => {
  assert.ok(matches('(1-x)^2', ['(x-1)^2'], 'value'));
  assert.ok(matches('(x-1)^2', ['(1-x)^2'], 'value'));
  assert.ok(matches('2+x', ['x+2'], 'value'));
  assert.ok(matches('n*3+1', ['3n+1'], 'value'));
  assert.ok(matches('-x+4', ['4-x'], 'value'));
});

test('value mode still rejects different algebra and unfinished forms', () => {
  assert.ok(!matches('(x+1)^2', ['(x-1)^2'], 'value'));
  assert.ok(!matches('2(x+1)', ['2x+2'], 'value')); // more bracketed than the key
  assert.ok(!matches('x^2+7x-2x-14', ['x^2+5x-14'], 'value')); // not collected
  assert.ok(!matches('3x+1', ['3x+2'], 'value'));
});

test('value mode leaves vectors and complex numbers (keys with i or j) in the order written', () => {
  assert.ok(!matches('4j+3i', ['3i+4j'], 'value'));
  assert.ok(!matches('-2i+3', ['3-2i'], 'value'));
});

test('value mode never reads a name or a word as algebra', () => {
  assert.ok(!matches('BA', ['AB'], 'value')); // a line, not a product
  assert.ok(!matches('ba', ['ab'], 'value'));
  assert.ok(!matches('no', ['yes'], 'value'));
  assert.ok(!matches('-2 or 5', ['-5 or 2'], 'value'));
});

// ---------- 4. completed-square questions ----------
const PAGES = join(import.meta.dirname, '..', 'src', 'pages', 'courses');
const sourcePages = (folder) => readdirSync(folder).flatMap((name) => { const path = join(folder, name); return statSync(path).isDirectory() ? sourcePages(path) : path.endsWith('.html') ? [path] : []; });

test('every question whose answer is a completed square asks for a squared bracket', () => {
  const COMPLETED_SQUARE = /^[-\d.]*\(?[a-z]?\)?\(x[+-][\d./]+\)(?:\^2|&sup2;)[+-][\d./]+(?:;|$)/;
  const unmarked = [];
  let found = 0;
  for (const page of sourcePages(PAGES)) {
    const html = readFileSync(page, 'utf8');
    for (const part of html.split(/(?=<div class="q")/).filter((chunk) => chunk.startsWith('<div class="q"'))) {
      const attributes = /^<div class="q"([^>]*)>/.exec(part)[1];
      const firstAnswer = /data-answers="([^"]*)"/.exec(attributes)?.[1] ?? '';
      if (!COMPLETED_SQUARE.test(firstAnswer)) continue;
      found += 1;
      if (!/data-form="squared-bracket"/.test(attributes)) unmarked.push(`${page.replace(PAGES, '')}: ${firstAnswer}`);
    }
  }
  assert.ok(found >= 17, `found ${found} completed-square questions`);
  assert.deepEqual(unmarked, []);
});

// ---------- 5. the unit the question asks for ----------
test('a typed unit that differs from the unit the question asks for is rejected', () => {
  const change = 'Change 2.5 hours into minutes.';
  assert.ok(!matches('150 hours', ['150'], 'value', change));
  assert.ok(!matches('150 h', ['150'], 'value', change));
  assert.ok(!matches('150 days', ['150'], 'value', change));
  assert.ok(matches('150', ['150'], 'value', change));
  assert.ok(matches('150 minutes', ['150'], 'value', change));
  assert.ok(matches('150 mins', ['150'], 'value', change));
  assert.ok(matches('150 min', ['150'], 'value', change));
  assert.equal(unitMismatch('150 hours', change), true);
  assert.match(feedbackFor('150 hours', ['150'], change), /Check the unit/);
});

test('the unit asked for may be introduced with in, into or to', () => {
  assert.ok(!matches('3000 km', ['3000'], 'value', 'Convert 3 km to metres.'));
  assert.ok(matches('3000 m', ['3000'], 'value', 'Convert 3 km to metres.'));
  assert.ok(matches('2.5 hours', ['2.5'], 'value', 'Change 150 minutes into hours.'));
  assert.ok(!matches('2.5 minutes', ['2.5'], 'value', 'Change 150 minutes into hours.'));
  assert.ok(!matches('5000 kg', ['5000'], 'value', 'Write 5 kg in grams.'));
  assert.ok(matches('5000 g', ['5000'], 'value', 'Write 5 kg in grams.'));
});

test('"in pounds" is money, not a unit of mass that the answer must use', () => {
  assert.ok(matches('11 months', ['11'], 'value', 'The balances (in pounds) are 455.30 for months 1 to 11. So the answer is 11 months.'));
});

test('a unit only mentioned in the question is still fine where it is not the one asked for', () => {
  assert.ok(matches('3 hours', ['3'], 'value', 'Round 2.5 hours to the nearest hour.'));
  assert.ok(matches('4 hours', ['4'], 'value', 'A job takes 2 hours in the morning and the same again later. How many hours in all?'));
  assert.ok(matches('7 m', ['7'], 'value', 'Express the area in terms of m: a rectangle is 3 m by 2 m.'));
});
