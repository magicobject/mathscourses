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

// ---------- "Push it!": the optional extra for anyone who finishes (the `push` field, docs/starters.md) ----------

const pushed = starters.filter((starter) => starter.push);
const pageOf = (starter) => readFileSync(new URL(`../public/starters/${starter.number}.html`, import.meta.url), 'utf8');

test('the starters named in the stretch list have a "Push it!"', () => {
  assert.equal(pushed.length, 220);
});

for (const starter of pushed) {
  test(`starter ${starter.number} (${starter.slug}): "Push it!" is marked as optional and its answer is folded away`, () => {
    const html = pageOf(starter);
    const section = html.split('<section class="st-panel st-push" aria-labelledby="st-push-h">')[1]?.split('</section>')[0];
    assert.ok(section, 'the page has the section');
    assert.ok(html.indexOf('st-push-h') > html.indexOf('st-task-h'), 'it comes after the main task');
    assert.match(section, /<h2 id="st-push-h">Push it!<\/h2>/);
    assert.match(section, /<span class="st-push-badge">Extra<\/span> [^<]*optional\./);
    assert.match(section, /<details class="st-answer">\s*<summary>Show the answer<\/summary>/);
    const words = `${starter.push.prompt} ${starter.push.answer}`;
    assert.doesNotMatch(words, /!|\b(just|simply|easy|easily|obviously|clearly)\b/i);
  });
}

test('a starter without a push has no such section, and the validator checks the text of one that has', () => {
  const plainStarter = starters.find((starter) => !starter.push);
  assert.doesNotMatch(pageOf(plainStarter), /st-push/);
  assert.doesNotThrow(() => checkStarter({ ...plainStarter, push: { prompt: 'Turn it round.', answer: '7' } }, 'test'));
  assert.throws(() => checkStarter({ ...plainStarter, push: { prompt: 'Turn it round.' } }, 'test'), /push\.answer/);
  assert.throws(() => checkStarter({ ...plainStarter, push: { prompt: '<a href="/x">x</a>', answer: '7' } }, 'test'), /not allowed/);
});

// The "Push it!" answers that need a search, worked out again here.

const wholeNumbers = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const answerSays = (slug, text) => assert.ok(starters.find((starter) => starter.slug === slug)?.push?.answer.includes(text), `${slug} says "${text}"`);

test('darts: the scores from 2 to 170 that three darts cannot finish', () => {
  const singles = wholeNumbers(1, 20);
  const doubles = [...singles.map((n) => 2 * n), 50];
  const anyDart = [0, 25, ...singles, ...doubles, ...singles.map((n) => 3 * n)];
  const finishes = new Set(anyDart.flatMap((first) => anyDart.flatMap((second) => doubles.map((last) => first + second + last))));
  assert.deepEqual(wholeNumbers(2, 170).filter((score) => !finishes.has(score)), [159, 162, 163, 165, 166, 168, 169]);
  answerSays('darts-board-and-the-170-finish', '168, 166, 165, 163, 162 and 159');
});

test('Collatz: the starting numbers that take 5, 6 and 7 steps', () => {
  const stepsToOne = (start) => {
    let steps = 0;
    for (let n = start; n !== 1; n = n % 2 ? 3 * n + 1 : n / 2) steps++;
    return steps;
  };
  assert.deepEqual([5, 6, 7].map((steps) => wholeNumbers(1, 2 ** 7).filter((n) => stepsToOne(n) === steps)), [[5, 32], [10, 64], [3, 20, 21, 128]]);
  answerSays('collatz-3n-plus-1', '7 steps: 3, 20, 21 and 128');
});

test('the bouncing ball: every table with sides up to 10 that gives 3 bounces', () => {
  const bounces = (width, height) => {
    let [x, y, stepX, stepY, count] = [0, 0, 1, 1, 0];
    for (;;) {
      x += stepX;
      y += stepY;
      const atSide = x === 0 || x === width;
      const atEnd = y === 0 || y === height;
      if (atSide && atEnd) return count;
      if (atSide) stepX = -stepX;
      if (atEnd) stepY = -stepY;
      if (atSide || atEnd) count++;
    }
  };
  const tables = wholeNumbers(1, 10).flatMap((a) => wholeNumbers(a, 10).filter((b) => bounces(a, b) === 3).map((b) => `${a} by ${b}`));
  assert.deepEqual(tables, ['1 by 4', '2 by 3', '2 by 8', '4 by 6', '6 by 9']);
  answerSays('celtic-knot-bouncing-ball', '1 by 4, 2 by 3, 2 by 8 and 6 by 9');
});

test('counting out: the circles that leave person 7', () => {
  const lastLeft = (size) => {
    const circle = wholeNumbers(1, size);
    while (circle.length > 1) {
      circle.push(circle.shift());
      circle.shift();
    }
    return circle[0];
  };
  assert.deepEqual(wholeNumbers(1, 50).filter((size) => lastLeft(size) === 7), [7, 11, 19, 35]);
  answerSays('josephus-counting-out', '7, 11, 19 and 35');
});
