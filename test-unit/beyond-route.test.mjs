// The route through the Beyond A-level course: the home page's "Start here" card and path, the route page
// (/courses/beyond/how-to-use.html), the time estimates (src/book/beyond/route.mjs) and the arithmetic of the two
// exam-hard illustrations on the route page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOPICS, PARTS } from '../src/book/beyond/topics.mjs';
import { PAPERS } from '../src/book/beyond/papers.mjs';
import {
  TOPIC_HOURS, ROUTES, HOURS_PER_WEEK, PRACTICE_PAPERS, hoursOfPart, hoursOfRoute, weeksOfRoute, formatHours,
  furtherPureNeedsOfStepTrack, renderPracticePapers, routeTokens,
} from '../src/book/beyond/route.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(root, path), 'utf8');
const homeSource = read('src/pages/courses/beyond/index.html');
const routeSource = read('src/pages/courses/beyond/how-to-use.html');
const tokens = routeTokens();

/** The page as the build renders its route tokens (the other shorthand is left alone). */
function withRouteTokens(source) {
  return source.replace(/\{(route-[a-z0-9-]+)\}/g, (whole, name) => {
    assert.ok(name in tokens, `${name} is not a route token`);
    return tokens[name]();
  });
}
const plainText = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&frac12;/g, '\u00bd').replace(/\s+/g, ' ');

test('every topic has an estimate in whole or half hours, and no estimate is for a topic that does not exist', () => {
  for (const topic of TOPICS) assert.ok(topic.id in TOPIC_HOURS, `${topic.id} has no hours`);
  for (const id of Object.keys(TOPIC_HOURS)) assert.ok(TOPICS.some((t) => t.id === id), `${id} is not a topic`);
  for (const [id, hours] of Object.entries(TOPIC_HOURS)) assert.ok(hours >= 1 && hours <= 3 && hours * 2 === Math.round(hours * 2), `${id}: ${hours} hours`);
});

test('the part, route and week totals are the ones the pages state', () => {
  assert.deepEqual([1, 2, 3, 4].map(hoursOfPart), [20, 7.5, 12, 26]);
  assert.equal(hoursOfRoute('tmua'), 39.5);
  assert.equal(hoursOfRoute('step'), 53.5);
  assert.equal(hoursOfRoute('both'), 65.5);
  assert.equal(hoursOfRoute('both'), hoursOfPart(1) + hoursOfPart(2) + hoursOfPart(3) + hoursOfPart(4));
  assert.equal(hoursOfRoute('tmua') + hoursOfRoute('step') - hoursOfRoute('both'), hoursOfPart(1) + hoursOfPart(2), 'the two single routes overlap in Parts 1 and 2 only');
  assert.equal(HOURS_PER_WEEK, 5);
  assert.deepEqual(['tmua', 'step', 'both'].map(weeksOfRoute), [8, 11, 14]);
  assert.equal(formatHours(7.5), '7&frac12;');
  assert.equal(formatHours(20), '20');
  assert.throws(() => formatHours(1.3));
});

test('each route uses the parts it names, and Parts 1 and 2 are in every route', () => {
  assert.deepEqual(ROUTES.tmua.parts, [1, 2, 3]);
  assert.deepEqual(ROUTES.step.parts, [1, 2, 4]);
  assert.deepEqual(ROUTES.both.parts, [1, 2, 3, 4]);
});

test('the route page states the same totals the data gives, in the table, in the routes and in the part lists', () => {
  const text = plainText(withRouteTokens(routeSource));
  assert.match(text, /The TMUA only Parts 1, 2 and 3 about 39\u00bd hours about 8 weeks/);
  assert.match(text, /STEP only Parts 1, 2 and 4 about 53\u00bd hours, after AS Further Pure about 11 weeks/);
  assert.match(text, /Both tests Parts 1, 2, 3 and 4 about 65\u00bd hours about 14 weeks/);
  assert.match(text, /Part 1: the habits \(about 20 hours\)/);
  assert.match(text, /Part 2: the fluency gym \(about 7\u00bd hours\)/);
  assert.match(text, /Part 3: the multiple-choice track \(about 12 hours\)/);
  assert.match(text, /Part 4: the long-question track \(about 26 hours\)/);
  const homeText = plainText(withRouteTokens(homeSource));
  assert.match(homeText, /The TMUA route is about 39\u00bd hours, the STEP route about 53\u00bd hours, and both about 65\u00bd hours/);
  for (const [part, hours] of [[1, '20'], [2, '7\u00bd'], [3, '12'], [4, '26']]) {
    assert.match(homeText, new RegExp(`Part ${part}: [a-z A-Z-]+ \\(about ${hours} hours\\)`), `the home page path states Part ${part}'s time`);
  }
  assert.ok(!/\bhours\b[^.]*\bguarantee/i.test(text));
  assert.match(text, /estimates/i, 'the page says the hours are estimates');
});

test('the route page and the home page name each part, and each topic is reachable from one of them', () => {
  const route = withRouteTokens(routeSource);
  const home = homeSource; // the part lists on the home page are {part-N-list}, which list every topic of the part
  for (const part of Object.keys(PARTS)) {
    assert.ok(route.includes(PARTS[part].name), `the route page names "${PARTS[part].name}"`);
    assert.ok(home.includes(`id="part-${part}"`) && home.includes(`{part-${part}-list}`), `the home page lists Part ${part}`);
    assert.ok(route.includes(`id="part-${part}"`), `the route page has a part-${part} anchor for its steps`);
  }
  for (const topic of TOPICS) {
    assert.ok(route.includes(`href="${topic.id}.html"`), `${topic.id} is linked from the route page`);
  }
  assert.ok(routeSource.includes('href="index.html"') && homeSource.includes('href="how-to-use.html"'), 'the two pages link to each other');
});

test('the route page and the home page say plainly that STEP needs AS Further Pure first, and link to Further Pure', () => {
  for (const source of [homeSource, routeSource]) {
    assert.match(source, /STEP needs AS Further Pure first/);
    assert.match(source, /href="\.\.\/further-pure\/"/);
  }
  const needed = furtherPureNeedsOfStepTrack();
  assert.ok(needed.length >= 5);
  const rendered = tokens['route-further-pure-needs']();
  for (const id of needed) assert.ok(rendered.includes(`../further-pure/${id}.html`), `${id} is linked`);
});

test('the home page has a Start here card linking to the route page, the four parts as a path, and keeps its old anchors', () => {
  assert.match(homeSource, /<b>Start here\.<\/b>[^]*?href="how-to-use\.html"/);
  assert.match(homeSource, /<ol class="route-path">[^]*Part 1[^]*Part 2[^]*Part 3[^]*Part 4[^]*<\/ol>/);
  for (const anchor of ['part-1', 'part-2', 'part-3', 'part-4', 'pyramid']) assert.ok(homeSource.includes(`id="${anchor}"`));
  assert.ok(homeSource.indexOf('id="start-here"') < homeSource.indexOf('id="part-1"'), 'Start here comes before Part 1');
});

test('the route page has a section on why the examples are small and the exam is hard, with the four moves and two illustrations', () => {
  assert.match(routeSource, /<h2 id="why-small">Why the examples here are small and the exam is hard<\/h2>/);
  for (const move of ['Try small cases first, then the general case', 'The same idea with an extra parameter', 'The same idea in disguise, with the first line given as a hint', 'Stay calm when the first attempt fails']) {
    assert.ok(routeSource.includes(move), move);
  }
  assert.equal((routeSource.match(/<h4>Illustration \d/g) ?? []).length, 2);
  for (const heading of ['Warm-up', 'Lessons', 'Check your knowledge', 'Flip it', 'Spot the mistake', 'Exam style', 'help ladder', 'progress ticks mean', 'answer keys']) {
    assert.match(routeSource, new RegExp(heading, 'i'), heading);
  }
  assert.match(routeSource, /does <b>not<\/b> replace real past papers/);
  assert.match(routeSource, /nothing is sent anywhere/);
});

test('the route page and the home page keep the course rules: general headings, no banned words, no arrows, no outside links', () => {
  for (const [name, source] of [['route', routeSource], ['home', homeSource]]) {
    const headings = [...source.matchAll(/<h[1-6][^>]*>([^<]*)</g)].map((m) => m[1]).join(' | ');
    assert.doesNotMatch(headings.replace(/The STEP toolkit/g, ''), /\b(STEP|TMUA|MAT|Oxford|Cambridge|Imperial|Warwick|Durham|LSE)\b/, `${name}: headings name a test or university`);
    const text = plainText(withRouteTokens(source)).replace(/\{m:[^}]*\}/g, ' ');
    assert.doesNotMatch(text, /\b(just|simply|easy|easily|obviously|clearly)\b/i, `${name}: banned word`);
    assert.doesNotMatch(source, /[\u21d2\u21d4\u2192\u2194]/, `${name}: arrow symbols are not used on pages`);
    assert.doesNotMatch(source, /href="https?:/, `${name}: no external links`);
    assert.doesNotMatch(text, /\b(top|bottom) of the fraction/i);
    const levels = [...source.matchAll(/<h([1-6])/g)].map((m) => Number(m[1]));
    levels.forEach((level, i) => { if (i > 0) assert.ok(level <= levels[i - 1] + 1, `${name}: heading level jumps to h${level}`); });
  }
});

test('the practice-paper list is read from the papers registry, renders nothing when empty, and a list when it is not', () => {
  assert.deepEqual(PRACTICE_PAPERS.map((p) => p.href), PAPERS.map((p) => `papers/${p.id}.html`), 'one entry per paper in src/book/beyond/papers.mjs, in its order');
  for (const [i, entry] of PRACTICE_PAPERS.entries()) {
    assert.equal(entry.title, PAPERS[i].title);
    assert.equal(entry.hinted, PAPERS[i].kind === 'guided');
  }
  assert.equal(renderPracticePapers([]), '');
  assert.ok(routeSource.includes('{route-papers}'), 'the route page has the place for the papers');
  assert.equal(tokens['route-papers'](), renderPracticePapers());
  for (const p of PAPERS) assert.ok(tokens['route-papers']().includes(`<a href="papers/${p.id}.html">`), `the route page links ${p.id}`);
  const html = renderPracticePapers([{ title: 'Sample paper 1', href: 'paper-1.html', note: 'With hints.', hinted: true, audience: 'tmua', needs: [{ title: 'A topic', href: 'a-topic.html' }] }]);
  assert.match(html, /<h2 id="practice-papers">Practice papers<\/h2>/);
  assert.match(html, /<a href="paper-1\.html">Sample paper 1<\/a>/);
  assert.match(html, /Finish first: 1 topic</);
});

// ---------- the arithmetic of the two illustrations on the route page ----------

test('illustration 1: the small-case sums, differences, the cubic rule, the telescoping identity and the answer 3080', () => {
  const term = (k) => k * (k + 1);
  const sum = (n) => { let total = 0; for (let k = 1; k <= n; k += 1) total += term(k); return total; };
  assert.deepEqual([1, 2, 3, 4].map(sum), [2, 8, 20, 40]);
  const first = [2, 3, 4].map((i) => sum(i) - sum(i - 1));
  assert.deepEqual(first, [6, 12, 20]);
  const second = [first[1] - first[0], first[2] - first[1]];
  assert.deepEqual(second, [6, 8]);
  assert.equal(second[1] - second[0], 2, 'the third difference is 2');
  const rule = (n) => (n * (n + 1) * (n + 2)) / 3;
  for (let n = 1; n <= 60; n += 1) assert.equal(sum(n), rule(n), `rule at n=${n}`);
  assert.equal(rule(5), 70);
  assert.equal(sum(4) + 5 * 6, 70);
  for (let n = 1; n <= 60; n += 1) assert.equal(3 * term(n), n * (n + 1) * (n + 2) - (n - 1) * n * (n + 1), `telescoping identity at n=${n}`);
  assert.equal(rule(20), 3080);
  assert.equal(sum(20), 3080);
  assert.equal(20 * 21 * 22 / 3, 3080);
  assert.equal(12 * 13, 156, 'the small-cases example');
});

test('illustration 2: one over x plus one over y is at least 4, and the least value of the sum of squares is 25 over 2 at x = y = 1 over 2', () => {
  // Exact rational arithmetic with BigInt fractions: x = a/1000, y = (1000 - a)/1000 for a = 1 to 999.
  const f = (a) => {
    const x = a / 1000;
    const y = (1000 - a) / 1000;
    return { x, y, recipSum: 1 / x + 1 / y, value: (x + 1 / x) ** 2 + (y + 1 / y) ** 2, xy: x * y };
  };
  let least = Infinity;
  let leastAt = 0;
  for (let a = 1; a <= 999; a += 1) {
    const { recipSum, value, xy } = f(a);
    assert.ok(recipSum >= 4 - 1e-12, `part (a) at a=${a}`);
    assert.ok(Math.abs(recipSum - 1 / xy) < 1e-9, '1/x + 1/y = 1/(xy) when x + y = 1');
    assert.ok(xy <= 0.25 + 1e-12);
    assert.ok(value >= 12.5 - 1e-9, `part (b) bound at a=${a}`);
    if (value < least) { least = value; leastAt = a; }
  }
  assert.equal(leastAt, 500);
  assert.ok(Math.abs(least - 12.5) < 1e-9);
  // Exactly, in quarters and halves: 2 * (1/2 + 2)^2 = 2 * (5/2)^2 = 2 * 25/4 = 25/2.
  assert.equal(2 * (5 * 5), 50);
  assert.equal(50 / 4, 12.5);
  // The pieces of the proof: 1/2 + 8 + 4 = 25/2, and the expansion (x + 1/x)^2 + (y + 1/y)^2 = (x^2 + y^2) + (1/x^2 + 1/y^2) + 4.
  assert.equal(0.5 + 8 + 4, 12.5);
  for (let a = 1; a <= 999; a += 1) {
    const { x, y, value } = f(a);
    assert.ok(Math.abs(value - ((x * x + y * y) + (1 / (x * x) + 1 / (y * y)) + 4)) < 1e-8, `expansion at a=${a}`);
    assert.ok(x * x + y * y >= 0.5 - 1e-12);
    assert.ok(1 / (x * x) + 1 / (y * y) >= 8 - 1e-9);
  }
  // The page example: x + 1/x - 2 = (x - 1)^2 / x, least value 2 at x = 1.
  for (let x = 0.01; x < 20; x += 0.01) assert.ok(Math.abs(x + 1 / x - 2 - ((x - 1) ** 2) / x) < 1e-9);
});
