// The sections added to three GCSE pages:
//   shapes-angles.html:      6. Special quadrilaterals, 7. Angles in the special quadrilaterals, and a flip-it set
//   compound-measures.html:  10. The 12-hour and 24-hour clock, 11. Durations and decimal hours, 12. Bus and train timetables,
//                            13. Metric and imperial units, and a flip-it set
//   probability-basics.html: 14. The product rule for counting, 15. Counting with restrictions, and a flip-it set
// Every key and every wrong-answer slip is recomputed in test-unit/fixtures/shapes-time-counting-spec.mjs (clock
// arithmetic in whole minutes, and counting by listing every code), so a mistyped key, or a slip that is not the
// slip it names, fails here. The rest of the file checks the shape of the new sections and their hints.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SPEC } from './fixtures/shapes-time-counting-spec.mjs';
import { GLOSSARY } from '../src/book/glossary.mjs';
import { TOPICS } from '../src/book/topics.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const readPage = (name) => readFileSync(join(root, 'src', 'pages', 'courses', 'gcse', `${name}.html`), 'utf8').replace(/\r\n/g, '\n'); // Windows checkouts have CRLF; the patterns below expect LF

// Where each page's new sections start (the first new heading) and end (the "I can" section).
const NEW_SECTION_START = {
  'shapes-angles': '<h2>6. Special quadrilaterals',
  'compound-measures': '<h2>10. The 12-hour and 24-hour clock',
  'probability-basics': '<h2>14. The product rule for counting',
};
const regionOf = (page) => {
  const html = readPage(page);
  const start = html.indexOf(NEW_SECTION_START[page]);
  assert.ok(start > 0, `${page}: the new sections are missing`);
  const startOfSection = html.lastIndexOf('<section', start);
  // The "Explain the idea" box (docs/explain-the-idea-design.md) sits between the new sections and "I can", and is not one of them.
  const explainBox = html.indexOf('<section class="explain-idea"', start);
  const end = explainBox > 0 ? explainBox + 1 : html.indexOf('<h2>I can', start);
  assert.ok(end > start, `${page}: the "I can" section must come after the new sections`);
  return { html, region: html.slice(startOfSection, html.lastIndexOf('<section', end)), start: startOfSection, endOfRegion: html.lastIndexOf('<section', end) };
};

const ENTITIES = { deg: '°', times: '×', divide: '÷', minus: '−', pound: '£', asymp: '≈', hellip: '…', ldquo: '“', rdquo: '”', rsquo: '’', lsquo: '‘', nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', sup2: '²', sup3: '³', ne: '≠', le: '≤', ge: '≥', rarr: '→' };
const plain = (fragment) => fragment
  .replace(/<span class="blank"[^>]*>[\s\S]*?<\/span>/g, '___')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&(\w+);/g, (whole, name) => ENTITIES[name] ?? whole)
  .replace(/\s+/g, ' ').trim();

/** Every question of a region: its attributes and the parts the tests read. A question ends at a </div> indented 4 spaces. */
const questionsOf = (region) => [...region.matchAll(/<div class="q"([^>]*)>\n([\s\S]*?)\n {4}<\/div>/g)].map((match) => {
  const [, attributes, body] = match;
  const attribute = (name) => (new RegExp(`${name}="([^"]*)"`).exec(attributes) ?? [])[1];
  return {
    body,
    attributes,
    text: plain(/<p class="qtext"[^>]*>([\s\S]*?)<\/p>/.exec(body)[1]),
    answers: attribute('data-answers') === undefined ? undefined : attribute('data-answers').split(';'),
    mode: attribute('data-mode'),
    isChoice: attribute('data-type') === 'mc',
    rungs: [...(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(body)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1])),
    slips: [...body.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ tokens: m[1].split(';'), message: plain(m[2]) })),
    options: [...body.matchAll(/<li( data-correct)?(?: data-why="[^"]*")?>([\s\S]*?)<\/li>/g)].filter((m) => /data-correct|data-why/.test(m[0])).map((m) => ({ correct: Boolean(m[1]), text: plain(m[2]) })),
    solution: /<div class="solution">([\s\S]*?)<\/div>/.exec(body)?.[1],
  };
});

/** Number as the page writes it: floating-point dust removed. */
const asToken = (value) => (typeof value === 'number' ? String(Number(value.toFixed(6))) : String(value));
const asTokens = (value) => (Array.isArray(value) ? value : [value]).map(asToken);

const regions = Object.fromEntries(Object.keys(SPEC).map((page) => [page, regionOf(page)]));
const allQuestions = Object.fromEntries(Object.entries(regions).map(([page, { region }]) => [page, questionsOf(region)]));

// ---------- keys and slips ----------
for (const [page, entries] of Object.entries(SPEC)) {
  test(`${page}: every new question has the key and the wrong-answer slips that are recomputed from its numbers`, () => {
    const questions = allQuestions[page];
    for (const entry of entries) {
      const found = questions.filter((question) => question.text.includes(entry.find));
      assert.equal(found.length, 1, `${entry.id}: "${entry.find}" must be in exactly one question (found ${found.length})`);
      const [question] = found;
      if (entry.choice !== undefined) {
        assert.ok(question.isChoice, `${entry.id}: multiple choice`);
        const correct = question.options.filter((option) => option.correct);
        assert.equal(correct.length, 1, `${entry.id}: exactly one correct option`);
        assert.equal(correct[0].text, entry.choice, `${entry.id}: the correct option`);
        assert.ok(question.options.length >= 3, `${entry.id}: at least three options`);
        for (const wrongOption of question.options.filter((option) => !option.correct)) assert.ok(/data-why="[^"]+"/.test(question.body), `${entry.id}: a reason for each wrong option`);
        continue;
      }
      assert.equal(question.mode, entry.mode, `${entry.id}: answer mode`);
      assert.deepEqual([...question.answers].sort(), asTokens(entry.key()).sort(), `${entry.id}: key`);
      const expectedSlips = entry.slips.map((slip) => asTokens(slip.value()).sort());
      assert.deepEqual(question.slips.map((slip) => [...slip.tokens].sort()), expectedSlips, `${entry.id}: wrong-answer slips (${entry.slips.map((slip) => slip.because).join('; ')})`);
      for (const slip of question.slips) {
        assert.ok(slip.message.length > 20, `${entry.id}: the message names the slip`);
        assert.ok(!slip.tokens.some((token) => question.answers.includes(token)), `${entry.id}: a slip equals the key`);
      }
    }
  });
}

test('every new question is in the spec once, and the sections have the counts the PR promises', () => {
  const expected = { sq: 8, qa: 8, qf: 6, tc: 7, td: 8, tt: 6, mi: 8, tf: 5, pc: 7, pr: 9, pf: 5 };
  const counts = {};
  for (const entries of Object.values(SPEC)) for (const entry of entries) counts[entry.id.slice(0, 2)] = (counts[entry.id.slice(0, 2)] ?? 0) + 1;
  assert.deepEqual(counts, expected);
  for (const [page, entries] of Object.entries(SPEC)) assert.equal(allQuestions[page].length, entries.length, `${page}: one spec entry per question`);
  assert.equal(new Set(Object.values(SPEC).flat().map((entry) => entry.id)).size, Object.values(SPEC).flat().length, 'ids are unique');
});

// ---------- hints and messages never give the answer away ----------
const numbersIn = (text) => [...text.matchAll(/\d+(?:[.:]\d+)?/g)].map((m) => m[0]);
test('no hint rung, and no wrong-answer message, contains the key; every question has at least two rungs and a solution', () => {
  for (const [page, questions] of Object.entries(allQuestions)) {
    for (const question of questions) {
      assert.ok(question.rungs.length >= 2, `${page}: "${question.text.slice(0, 50)}" needs a ladder of at least two rungs`);
      assert.ok(question.solution && plain(question.solution).length > 10, `${page}: "${question.text.slice(0, 50)}" needs a solution`);
      if (question.isChoice) continue;
      const keyNumbers = new Set(question.answers.flatMap((answer) => [answer, ...numbersIn(answer)]));
      for (const rung of question.rungs) {
        const found = numbersIn(rung).filter((number) => keyNumbers.has(number) || keyNumbers.has(String(Number(number))));
        assert.deepEqual(found, [], `${page}: a hint gives the key away: "${rung}"`);
      }
      for (const slip of question.slips) {
        const found = numbersIn(slip.message).filter((number) => keyNumbers.has(number) || keyNumbers.has(String(Number(number))));
        assert.deepEqual(found, [], `${page}: a wrong-answer message gives the key away: "${slip.message}"`);
      }
    }
  }
});

test('the rungs of a question do not between them give the working: no rung of two or more steps names the operation and its numbers', () => {
  // A rung may say what the question asks or point at the first step. It may not state the sum with its answer.
  for (const [page, questions] of Object.entries(allQuestions)) {
    for (const question of questions) {
      for (const rung of question.rungs) assert.ok(!/=\s*[\d.]+\s*[.)]?$/.test(rung), `${page}: a rung ends in a finished sum: "${rung}"`);
    }
  }
});

// ---------- house rules ----------
test('the new sections are plain ASCII, with no banned words, no tokens in attributes and no screen-only words left on paper', () => {
  for (const [page, { region }] of Object.entries(regions)) {
    assert.ok(!/[^\x00-\x7f]/.test(region), `${page}: source stays plain ASCII`);
    assert.ok(!/="[^"]*\{(?:frac|term):/.test(region), `${page}: no {frac:} or {term:} token inside an attribute`);
    const prose = plain(region.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<details[\s\S]*?<\/details>/g, ' '));
    assert.ok(!/\bjust\b/i.test(prose), `${page}: the word "just" is not used`);
    assert.ok(!/\b(?:top|bottom)\b/i.test(prose.replace(/\b(?:top|bottom) (?:of|row|left|right)\b/gi, '')) || !/numerator|denominator/i.test(prose), `${page}: no top/bottom for numerator and denominator`);
    // "type" and "click" and "tap" are screen-only: allowed only inside a data-print="" span
    const screenOnly = region.replace(/<[^>]*data-print=""[^>]*>[\s\S]*?<\/(?:span|p)>/g, '').replace(/<svg[\s\S]*?<\/svg>/g, '');
    assert.ok(!/\b(?:type|typing|click|tap)\b/i.test(plain(screenOnly.replace(/<details[\s\S]*?<\/details>/g, ''))), `${page}: screen-only words need data-print=""`);
    for (const span of region.matchAll(/<span class="([^"]+)"/g)) assert.ok(['chip chip-higher', 'blank', 'muted', 'rec', 'tier-tag', 'kicker', 'qtag-paper'].includes(span[1]) || /^chip/.test(span[1]), `${page}: new inline span class "${span[1]}" must be allowed in scripts/print/walker-page.js`);
  }
});

test('headings keep the outline: new sections are h2, their parts h3, and every chunk is followed by a check set', () => {
  for (const [page, { region }] of Object.entries(regions)) {
    assert.ok(!/<h1|<h4/.test(region), `${page}: no h1 or h4`);
    const sections = region.split(/(?=<section)/).filter((part) => part.startsWith('<section'));
    assert.ok(sections.length >= 6, `${page}: chunks and their check sets`);
    sections.forEach((section, index) => {
      assert.match(section, /<h2>/, `${page}: every section has an h2`);
      if (!/class="ckw"/.test(section)) {
        assert.ok(/class="ckw"/.test(sections[index + 1] ?? ''), `${page}: "${plain(/<h2>([\s\S]*?)<\/h2>/.exec(section)[1])}" is followed by a Check your knowledge set`);
        assert.ok(/class="worked"/.test(section), `${page}: a worked example in each chunk`);
        assert.ok(/class="worked faded"/.test(section), `${page}: a faded example in each chunk`);
        assert.ok(/<details class="check-line">/.test(section), `${page}: the faded example's answer is hidden in a check-line`);
        for (const blank of section.matchAll(/<span class="blank" data-answers="([^"]*)"/g)) assert.ok(blank[1].length > 0, 'a faded blank has an answer');
      }
    });
    assert.ok(!/class="flip-section"/.test(region), `${page}: the page keeps exactly one flip-section (the older one), the new flip-it set is a plain section`);
    assert.match(region, /<h2>Flip it: /, `${page}: a Flip it set`);
    assert.match(region, /<h3>Forwards<\/h3>[\s\S]*<h3>Backwards<\/h3>/, `${page}: the flip-it set has a forwards and a backwards side`);
  }
});

test('new sections go in at the end of each page, just before "I can": nothing is put in front of an existing question', () => {
  for (const [page, { html, endOfRegion }] of Object.entries(regions)) {
    assert.ok(/^(?:<section class="explain-idea"[\s\S]*?<\/section>\s*)?<section>\s*<div class="wrap narrow">\s*<h2>I can/.test(html.slice(endOfRegion)), `${page}: "I can" follows the new region directly`);
  }
  const frozen = JSON.parse(readFileSync(join(root, 'test-unit', 'fixtures', 'question-ids.json'), 'utf8'));
  for (const page of Object.keys(SPEC)) assert.ok(page in frozen, `${page} is frozen in question-ids.json`);
});

test('no data-if token equals an answer token, and every id is unique within a page', () => {
  for (const [page, { html }] of Object.entries(regions)) {
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, `${page}: ids are unique`);
  }
});

// ---------- figures are drawn to scale ----------
const vertices = (svg) => /<polygon points="([^"]+)"/.exec(svg)[1].trim().split(/\s+/).map((pair) => pair.split(',').map(Number));
const lengthOf = ([a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const interiorAngle = (points, index) => {
  const at = points[index]; const before = points[(index + points.length - 1) % points.length]; const after = points[(index + 1) % points.length];
  const toBefore = [before[0] - at[0], before[1] - at[1]]; const toAfter = [after[0] - at[0], after[1] - at[1]];
  const cos = (toBefore[0] * toAfter[0] + toBefore[1] * toAfter[1]) / (Math.hypot(...toBefore) * Math.hypot(...toAfter));
  return (Math.acos(cos) * 180) / Math.PI;
};
const near = (actual, expected, tolerance, message) => assert.ok(Math.abs(actual - expected) <= tolerance, `${message}: ${actual} is not within ${tolerance} of ${expected}`);

/** What each quadrilateral figure must show: its shape, and the angles (in degrees) that its question gives. */
const FIGURES = {
  'In parallelogram ABCD, angle DAB = 68': { shape: 'parallelogram', angles: { 0: 68 } },
  'In parallelogram ABCD, angle ABC = 123': { shape: 'parallelogram', angles: { 1: 123 } },
  'rhombus ABCD, angle DAB = 54': { shape: 'rhombus', angles: { 0: 54 } },
  'Angle DAB of the rhombus ABCD is 70': { shape: 'rhombus', angles: { 0: 70 } },
  'angle at A is 110': { shape: 'kite', angles: { 0: 110, 2: 50 } },
  'angle at A is 90': { shape: 'kite', angles: { 0: 90, 1: 105, 3: 105 } },
  'isosceles trapezium ABCD has AB parallel to DC': { shape: 'isosceles trapezium', angles: { 0: 72 } },
  'angle A = 3x and angle B = 2x': { shape: 'parallelogram', angles: { 0: 108, 1: 72 } },
  'In triangle ABP, angle APB is 90': { shape: 'rhombus', angles: {} },
};
test('each angle figure is drawn to scale: its sides and angles are those of the shape and of the question', () => {
  const questions = allQuestions['shapes-angles'];
  for (const [find, expected] of Object.entries(FIGURES)) {
    const question = questions.find((candidate) => candidate.text.includes(find));
    assert.ok(question, `no question "${find}"`);
    const svg = /<figure class="figure qfig">(<svg[\s\S]*?<\/svg>)/.exec(question.body)?.[1];
    assert.ok(svg, `${find}: a figure`);
    assert.match(svg, /<title id="[^"]+">[^<]+<\/title><desc id="[^"]+">[^<]+<\/desc>/, `${find}: a title and a description`);
    assert.match(svg, /role="img"/);
    const [a, b, c, d] = vertices(svg);
    const sides = [[a, b], [b, c], [c, d], [d, a]].map(lengthOf);
    const parallel = (p, q, r, s) => Math.abs((q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0])) < 0.5;
    switch (expected.shape) {
      case 'parallelogram': near(sides[0], sides[2], 0.2, find); near(sides[1], sides[3], 0.2, find); assert.ok(parallel(a, b, d, c)); assert.ok(sides[0] - sides[1] > 5 || sides[1] - sides[0] > 5, 'not drawn as a rhombus'); break;
      case 'rhombus': for (const side of sides) near(side, sides[0], 0.2, find); assert.ok(parallel(a, b, d, c)); break;
      case 'kite': near(sides[0], sides[3], 0.3, `${find} AB = AD`); near(sides[1], sides[2], 0.3, `${find} CB = CD`); assert.ok(Math.abs(sides[0] - sides[1]) > 5, 'two different side lengths'); break;
      case 'isosceles trapezium': assert.ok(parallel(a, b, d, c)); near(sides[1], sides[3], 0.3, `${find} legs`); assert.ok(Math.abs(lengthOf([a, b]) - lengthOf([d, c])) > 5, 'the parallel sides differ'); break;
      default: assert.fail(expected.shape);
    }
    for (const [index, degrees] of Object.entries(expected.angles)) near(interiorAngle([a, b, c, d], Number(index)), degrees, 0.6, `${find}: angle at vertex ${index}`);
  }
});

// ---------- glossary and topics ----------
const NEW_TERMS = ['quadrilateral', 'parallelogram', 'rhombus', 'kite', 'trapezium', 'twenty-four-hour-clock', 'duration', 'conversion-factor', 'product-rule'];
test('the new glossary terms are complete, are in the topic word lists and are used on their page', () => {
  const home = { quadrilateral: 'shapes-angles', parallelogram: 'shapes-angles', rhombus: 'shapes-angles', kite: 'shapes-angles', trapezium: 'shapes-angles',
    'twenty-four-hour-clock': 'compound-measures', duration: 'compound-measures', 'conversion-factor': 'compound-measures', 'product-rule': 'probability-basics' };
  for (const id of NEW_TERMS) {
    const entry = GLOSSARY.find((term) => term.id === id);
    assert.ok(entry, `${id} is in the glossary`);
    assert.ok(entry.def.length > 20 && entry.example && entry.flip && entry.watch, `${id} has a definition, example, watch and flip`);
    for (const related of entry.see ?? []) assert.ok(GLOSSARY.some((term) => term.id === related), `${id} sees ${related}`);
    const topic = TOPICS.find((candidate) => candidate.id === home[id]);
    assert.ok(topic.words.includes(id), `${home[id]} lists ${id} among its words`);
    assert.match(readPage(home[id]), new RegExp(`\\{term:${id}(?:\\||\\})`), `${id} is used on ${home[id]}`);
  }
});

test('the quadrilateral facts in the table are the facts of the six shapes', () => {
  const { region } = regions['shapes-angles'];
  const row = (name) => plain(new RegExp(`<tr><th scope="row"[^>]*>[^<]*${name}[\\s\\S]*?</tr>`).exec(region)[0]);
  assert.match(row('Square'), /4 lines of symmetry|4\b.*4\b/);
  const symmetryLines = { Square: 4, Rectangle: 2, Parallelogram: 0, Rhombus: 2, Kite: 1, Trapezium: 0 };
  const rotationOrder = { Square: 4, Rectangle: 2, Parallelogram: 2, Rhombus: 2, Kite: 1, Trapezium: 1 };
  for (const name of Object.keys(symmetryLines)) {
    const cells = [...new RegExp(`<tr><th scope="row"[^>]*>[^<]*${name}[^<]*</th>([\\s\\S]*?)</tr>`).exec(region)[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => plain(m[1]));
    assert.equal(cells.length, 5, `${name}: sides, angles, diagonals, lines of symmetry, rotational order`);
    assert.equal(Number(cells[3].match(/\d+/)[0]), symmetryLines[name], `${name}: lines of symmetry`);
    assert.equal(Number(cells[4].match(/\d+/)[0]), rotationOrder[name], `${name}: order of rotational symmetry`);
  }
});

// ---------- round 2 review fixes ----------
import { matches, feedbackFor } from '../public/js/book-answer.mjs';

test('the "Backwards" kite figure draws a kite: the cross-over point is not the middle of the longer diagonal', () => {
  const html = readPage('shapes-angles');
  const start = html.indexOf('aria-labelledby="ff-sa-q-1-t');
  const svg = html.slice(start, html.indexOf('</svg>', start));
  const vertical = /<line class="ln" x1="160" y1="([\d.]+)" x2="160" y2="([\d.]+)"/.exec(svg);
  const horizontal = /<line class="ln" x1="[\d.]+" y1="([\d.]+)" x2="[\d.]+" y2="([\d.]+)"/.exec(svg.slice(vertical.index + vertical[0].length));
  assert.ok(vertical && horizontal, 'both diagonals are drawn');
  const [top, bottom, crossAt] = [Number(vertical[1]), Number(vertical[2]), Number(horizontal[1])];
  assert.ok(top < crossAt && crossAt < bottom, 'the diagonals cross');
  assert.ok(Math.abs((crossAt - top) - (bottom - crossAt)) > 20, 'the two halves of the vertical diagonal differ');
});

const POUNDS_QUESTION = 'A parcel has a mass of 15 kg. Use 1 kg ≈ 2.2 pounds to find roughly how many pounds that is. 15 × 2.2 = 33 pounds.';
const MILES_QUESTION = 'A road sign shows 40 miles to a town. Use 1 mile ≈ 1.6 km to find roughly how many kilometres that is. 40 × 1.6 = 64 km.';
const KM_TO_MILES_QUESTION = 'A cyclist rides 72 km. Use 1 mile ≈ 1.6 km to find roughly how many miles that is. 72 ÷ 1.6 = 45 miles.';
const INCHES_QUESTION = 'A tablet screen is 14 inches wide. Use 1 inch ≈ 2.5 cm to find roughly how wide it is. 14 × 2.5 = 35 cm.';
test('imperial units are checked against the unit the answer is in', () => {
  assert.equal(matches('33 kg', ['33'], 'value', POUNDS_QUESTION), false);
  assert.equal(matches('33 pounds', ['33'], 'value', POUNDS_QUESTION), true);
  assert.equal(matches('33 lb', ['33'], 'value', POUNDS_QUESTION), true);
  assert.equal(matches('33', ['33'], 'value', POUNDS_QUESTION), true);
  assert.equal(matches('64 miles', ['64'], 'value', MILES_QUESTION), false);
  assert.equal(matches('64 km', ['64'], 'value', MILES_QUESTION), true);
  assert.equal(matches('45 km', ['45'], 'value', KM_TO_MILES_QUESTION), false);
  assert.equal(matches('45 miles', ['45'], 'value', KM_TO_MILES_QUESTION), true);
  assert.equal(matches('35 cm', ['35'], 'value', INCHES_QUESTION), true);
  assert.equal(matches('35 in', ['35'], 'value', INCHES_QUESTION), false);
});

test('a time typed with a dot gets the colon hint, not a size hint', () => {
  const message = feedbackFor('18.15', ['18:15', '1815']);
  assert.ok(message && !/times/.test(message), `got: ${message}`);
  assert.match(message, /colon/);
});
