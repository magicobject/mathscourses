// The Higher sections added to trigonometry.html (graphs of sin, cos and tan; trigonometry in 3D).
// Every answer key and every wrong-answer slip is recomputed here from the numbers in the question,
// with its own maths (brute-force root finding and 3D vectors), so a mistyped key or slip fails.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GLOSSARY } from '../src/book/glossary.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'src', 'pages', 'courses', 'gcse', 'trigonometry.html'), 'utf8');
const rulesHtml = readFileSync(join(root, 'src', 'pages', 'courses', 'gcse', 'sine-cosine-rules.html'), 'utf8');

// ---------- the page, split into questions ----------
const NEW_SECTIONS_START = html.indexOf('<h2>Graphs of sin x, cos x and tan x');
// The "Explain the idea" box (docs/explain-the-idea-design.md) sits between the new sections and "I can", and is not one of them.
const EXPLAIN_BOX_START = html.indexOf('<section class="explain-idea"');
const NEW_SECTIONS_END = EXPLAIN_BOX_START > 0 ? EXPLAIN_BOX_START : html.indexOf('<h2>I can&hellip;</h2>');
const ORIGINAL_QUESTION_COUNT = 73; // questions before the new sections: their numbered ids must never shift
const questionBlocks = (text) => {
  const openings = [...text.matchAll(/<div class="q"([^>]*)>/g)];
  return openings.map((opening, index) => ({ attributes: opening[1], markup: text.slice(opening.index, index + 1 < openings.length ? openings[index + 1].index : text.length) }));
};
const newQuestions = questionBlocks(html.slice(NEW_SECTIONS_START, NEW_SECTIONS_END));
// "Push it!" (the optional stretch section, added later) sits between the new sections and "I can". Its questions get every check below,
// but they are not counted as new-section questions, and its heading mixes tiers so it carries no Higher chip.
const PUSH_IT_START = html.includes('<h2>Push it!</h2>') ? html.indexOf('<h2>Push it!</h2>') : NEW_SECTIONS_END;
const findQuestion = (needle) => {
  const matches = newQuestions.filter((question) => question.markup.includes(`<p class="qtext">${needle}`) || question.markup.includes(`] ${needle}`));
  assert.equal(matches.length, 1, `exactly one new question starts "${needle}" (found ${matches.length})`);
  return matches[0];
};
const answerTokens = (question) => (/data-answers="([^"]*)"/.exec(question.attributes)?.[1] ?? '').split(';').filter(Boolean);
const uniqueSorted = (list) => [...new Set(list)].sort();
const slipTokens = (question) => new Set([...question.markup.matchAll(/<li data-if="([^"]*)"/g)].flatMap((slip) => slip[1].split(';')));

// ---------- independent maths ----------
const RAD = Math.PI / 180;
const sinD = (d) => Math.sin(d * RAD), cosD = (d) => Math.cos(d * RAD), tanD = (d) => Math.tan(d * RAD);
const asinD = (v) => Math.asin(v) / RAD, acosD = (v) => Math.acos(v) / RAD, atanD = (v) => Math.atan(v) / RAD;
const round = (value, places) => Number(value.toFixed(places));
const text = (value, places) => String(round(value, places));
const orPair = (a, b) => [`${a} or ${b}`, `${b} or ${a}`];
const radianForms = (radians) => [2, 3, 4].map((places) => text(radians, places));
// A slip worth 3 decimal places must also catch the same slip rounded to 2 decimal places.
const threeDecimalPlaceSlips = (value) => [value.toFixed(3), value.toFixed(4), value.toFixed(2)];

/** Every x in [0, 360] where fn(x) = k, found by scanning for a sign change and bisecting (jumps at asymptotes are skipped). */
function solveAll(fn, k) {
  const found = [];
  const step = 0.05;
  for (let x = 0; x < 360; x += step) {
    const left = fn(x) - k, right = fn(x + step) - k;
    if (Math.abs(left) > 1e3 || Math.abs(right) > 1e3 || left * right > 0) continue;
    let lo = x, hi = x + step;
    for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; ((fn(lo) - k) * (fn(mid) - k) <= 0) ? hi = mid : lo = mid; }
    const root = (lo + hi) / 2;
    if (!found.some((earlier) => Math.abs(earlier - root) < 1e-6)) found.push(root);
  }
  return found;
}

// ---------- the page keeps its shape ----------
test('new sections are appended: the original questions keep their numbers, and there is one flip section', () => {
  const before = html.slice(0, NEW_SECTIONS_START);
  assert.equal(questionBlocks(before).length, ORIGINAL_QUESTION_COUNT);
  assert.equal(questionBlocks(html.slice(NEW_SECTIONS_START, PUSH_IT_START)).length, 35);
  assert.equal((html.match(/class="flip-section"/g) ?? []).length, 1);
  assert.ok(NEW_SECTIONS_START > 0 && NEW_SECTIONS_END > NEW_SECTIONS_START);
});

test('every new section heading carries the Higher chip, and the headings do not skip a level', () => {
  const newMarkup = html.slice(NEW_SECTIONS_START - 40, NEW_SECTIONS_END);
  for (const heading of newMarkup.matchAll(/<h2>([^<]*(?:<span[^>]*>[^<]*<\/span>)?[^<]*)<\/h2>/g)) {
    if (heading[1] !== 'Push it!') assert.match(heading[1], /chip-higher/, `Higher chip missing in "${heading[1]}"`);
  }
  assert.ok(!/<h4/.test(newMarkup));
});

test('every new question has a hint ladder of two or more rungs and a worked solution, and says numerator, never top or bottom', () => {
  for (const question of newQuestions) {
    const label = question.markup.slice(0, 90);
    assert.ok((question.markup.match(/<ol class="ladder">(.*?)<\/ol>/s)?.[1].match(/<li>/g) ?? []).length >= 2, `ladder: ${label}`);
    assert.ok(question.markup.includes('<div class="solution">'), `solution: ${label}`);
    assert.ok(/data-answers="/.test(question.attributes) || /data-type="mc"/.test(question.attributes), `key: ${label}`);
    assert.ok(!/\bjust\b/i.test(question.markup.replace(/<div class="solution">[\s\S]*$/, '')), `"just" in ${label}`);
    assert.ok(!/\b(top|bottom) (number|of the fraction)|top and bottom/i.test(question.markup), `top/bottom in ${label}`);
    if (!/data-type="mc"/.test(question.attributes)) {
      assert.ok(/<ul class="wrong">/.test(question.markup), `wrong-answer messages: ${label}`);
    }
  }
});

test('question figures do not give the answer away in their title or description', () => {
  const answers = [...html.slice(NEW_SECTIONS_START).matchAll(/<div class="q"[^>]*data-answers="([^"]*)"[^>]*>(.*?)<\/div>/gs)];
  for (const question of newQuestions) {
    for (const figure of question.markup.matchAll(/<title[^>]*>([^<]*)<\/title><desc[^>]*>([^<]*)<\/desc>/g)) {
      const words = `${figure[1]} ${figure[2]}`;
      for (const token of answerTokens(question).flatMap((t) => t.split(' or '))) {
        if (/^-?\d+(\.\d+)?$/.test(token) && Number(token) > 20) {
          assert.ok(!new RegExp(`\\b${token}\\b`).test(words), `figure text contains the answer ${token}`);
        }
      }
    }
  }
  assert.ok(answers.length > 0);
});

test('the forward reference in sine-cosine-rules points at the new 3D section, which exists', () => {
  assert.ok(!rulesHtml.includes('Solids and 3D problems come later'));
  assert.ok(rulesHtml.includes('trigonometry.html#s-trigonometry-in-3d-higher'));
  assert.ok(html.includes('<h2>Trigonometry in 3D'));
  assert.ok(html.includes('pythagoras.html#s-4-the-longest-line-inside-a-cuboid-highe'));
});

test('the glossary has period, asymptote and the angle between a line and a plane, all Higher', () => {
  for (const id of ['period', 'asymptote', 'line-plane-angle']) {
    const entry = GLOSSARY.find((term) => term.id === id);
    assert.ok(entry, id);
    assert.equal(entry.level, 'H', id);
    assert.ok(entry.def && entry.example, id);
  }
  assert.ok(GLOSSARY.filter((term) => term.id === 'asymptote').length === 1);
});

// ---------- keys and slips: shapes of the graphs ----------
test('shape questions: least value, periods, asymptotes and symmetry are recomputed', () => {
  const xs = Array.from({ length: 3601 }, (_, i) => i / 10);
  const leastCos = Math.min(...xs.map(cosD));
  const q1 = findQuestion('Write down the least value of y = cos x');
  assert.deepEqual(answerTokens(q1), [text(leastCos, 3)]);
  assert.deepEqual([...slipTokens(q1)].sort(), ['0', text(Math.max(...xs.map(cosD)), 3)].sort());

  const smallestPeriod = (fn) => { for (let p = 1; p <= 720; p++) if (xs.slice(0, 200).every((x) => Math.abs(fn(x + p) - fn(x)) < 1e-9)) return p; };
  assert.equal(smallestPeriod(sinD), 360);
  assert.equal(smallestPeriod(tanD), 180);
  const sinPeriod = findQuestion('The sine graph repeats the same wave');
  assert.deepEqual(answerTokens(sinPeriod), [String(smallestPeriod(sinD))]);
  assert.deepEqual([...slipTokens(sinPeriod)].sort(), ['180', '90']);
  assert.ok(Math.abs(sinD(25 + 180) - sinD(25)) > 0.5, '180 is not a period of sin, so it is a slip');
  const tanPeriod = findQuestion('How many degrees long is one full repeat of y = tan x');
  assert.deepEqual(answerTokens(tanPeriod), [String(smallestPeriod(tanD))]);
  assert.deepEqual([...slipTokens(tanPeriod)].sort(), ['360', '90']);
  assert.ok(Math.abs(tanD(25 + 90) - tanD(25)) > 0.5, '90 is not a period of tan');

  // Asymptotes: tan blows up at 90 and 270 and is zero at 0, 180 and 360.
  const blowsUp = (x) => Math.abs(tanD(x - 1e-4)) > 1e3 || Math.abs(tanD(x + 1e-4)) > 1e3;
  assert.ok(blowsUp(90) && blowsUp(270));
  for (const x of [0, 180, 360]) assert.ok(Math.abs(tanD(x)) < 1e-9 && !blowsUp(x));
  // The next asymptote after 360, with the graph carried on past 360.
  const nextAsymptote = findQuestion('y = tan x has asymptotes at x = 90&deg; and x = 270&deg;');
  const firstAfter360 = Array.from({ length: 180 }, (_, i) => 361 + i).find(blowsUp);
  assert.equal(firstAfter360, 450);
  assert.deepEqual(answerTokens(nextAsymptote), [String(firstAfter360)]);
  assert.deepEqual([...slipTokens(nextAsymptote)].sort(), ['360', '540']);
  assert.ok(!blowsUp(360) && !blowsUp(540), '360 and 540 are crossings of the x-axis, not asymptotes');
  const asymptoteChoice = findQuestion('Which of these is the x-value of an asymptote of y = tan x?');
  const options = [...asymptoteChoice.markup.matchAll(/<li data-(correct|why="[^"]*")>([^<]*)<\/li>/g)].map((o) => ({ degrees: parseInt(o[2], 10), correct: o[1] === 'correct' }));
  for (const option of options) assert.equal(option.correct, blowsUp(option.degrees), `option ${option.degrees}`);

  // Symmetry readings: the key is the other angle in 0 to 360 with the same sine (or cosine).
  const sin160 = findQuestion('sin 20&deg; = 0.342 to 3 decimal places');
  assert.equal(round(sinD(20), 3), 0.342);
  const otherSin = solveAll(sinD, sinD(20)).filter((x) => Math.abs(x - 20) > 1e-6).map((x) => text(x, 0));
  assert.deepEqual(answerTokens(sin160), otherSin);
  assert.deepEqual(otherSin, ['160']);
  assert.deepEqual([...slipTokens(sin160)].sort(), ['200', '340']);
  for (const slip of slipTokens(sin160)) assert.ok(sinD(Number(slip)) < 0, `sin ${slip} is negative, so it is not the same sine`);
  const cos310 = findQuestion('cos 50&deg; = 0.643 to 3 decimal places');
  assert.equal(round(cosD(50), 3), 0.643);
  const otherCos = solveAll(cosD, cosD(50)).filter((x) => Math.abs(x - 50) > 1e-6).map((x) => text(x, 0));
  assert.deepEqual(answerTokens(cos310), otherCos);
  assert.deepEqual(otherCos, ['310']);
  assert.deepEqual([...slipTokens(cos310)].sort(), ['130', '230']);
  for (const slip of slipTokens(cos310)) assert.ok(cosD(Number(slip)) < 0, `cos ${slip} is negative, so it is not the same cosine`);

  // Crossings of the x-axis by cos in the open range (0, 360).
  let crossings = 0;
  for (let i = 0; i < xs.length - 1; i++) if (cosD(xs[i]) * cosD(xs[i + 1]) < 0) crossings++;
  const crossingQuestion = findQuestion('How many times does the graph of y = cos x cross the x-axis');
  assert.equal(crossings, 2);
  assert.ok(answerTokens(crossingQuestion).includes(String(crossings)));
  assert.deepEqual([...slipTokens(crossingQuestion)].sort(), ['1', '3']);

  // Lowest point of the plotted cosine graph.
  const lowest = xs.reduce((best, x) => (cosD(x) < cosD(best) ? x : best));
  const lowestPoint = findQuestion('The graph shows y = cos x. The point P is the lowest point');
  assert.deepEqual(answerTokens(lowestPoint), [String(lowest)]);
  assert.deepEqual([...slipTokens(lowestPoint)].sort(), ['270', '90']);
  assert.ok(Math.abs(cosD(270)) < 1e-9 && Math.abs(cosD(90)) < 1e-9);
});

// ---------- keys and slips: solving from the graphs ----------
function checkSolveQuestion({ needle, fn, k, places, slips, radianOf }) {
  const question = findQuestion(needle);
  const solutions = solveAll(fn, k).map((x) => text(x, places));
  assert.ok(solutions.length >= 1, needle);
  const tokens = answerTokens(question);
  if (solutions.length === 2) assert.deepEqual(tokens, orPair(solutions[0], solutions[1]), `${needle} key`);
  else assert.deepEqual(tokens, solutions, `${needle} key`);
  const expectedSlips = new Set(slips.flat());
  if (radianOf !== undefined) radianForms(radianOf).forEach((form) => expectedSlips.add(form));
  assert.deepEqual([...slipTokens(question)].sort(), [...expectedSlips].sort(), `${needle} slips`);
  for (const slip of slipTokens(question)) assert.ok(!tokens.includes(slip), `${needle}: slip ${slip} is also a right answer`);
  return solutions.map(Number);
}

test('solving questions: every key is every solution in 0 to 360, and every slip is the slip it says', () => {
  // sin x = 0.8
  let [first, second] = solveAll(sinD, 0.8);
  assert.ok(Math.abs(first + second - 180) < 1e-6);
  checkSolveQuestion({ needle: 'Solve sin x = 0.8 for', fn: sinD, k: 0.8, places: 1, slips: [[text(first, 1)], orPair(text(first, 1), text(360 - first, 1)), orPair(text(first, 1), text(180 + first, 1))], radianOf: Math.asin(0.8) });
  // cos x = 0.15
  [first, second] = solveAll(cosD, 0.15);
  assert.ok(Math.abs(first + second - 360) < 1e-6);
  checkSolveQuestion({ needle: 'Solve cos x = 0.15 for', fn: cosD, k: 0.15, places: 1, slips: [[text(first, 1)], orPair(text(first, 1), text(180 - first, 1)), orPair(text(first, 1), text(180 + first, 1))], radianOf: Math.acos(0.15) });
  assert.ok(cosD(180 - first) < 0 && cosD(180 + first) < 0, 'the two slips are below the axis');
  // tan x = 5
  [first, second] = solveAll(tanD, 5);
  assert.ok(Math.abs(second - first - 180) < 1e-6);
  checkSolveQuestion({ needle: 'Solve tan x = 5 for', fn: tanD, k: 5, places: 1, slips: [[text(first, 1)], orPair(text(first, 1), text(180 - first, 1))], radianOf: Math.atan(5) });
  assert.ok(tanD(180 - first) < 0, 'the mirrored slip is on a curve below the axis');
  // sin x = -0.35
  const sinNegative = solveAll(sinD, -0.35);
  const acute = asinD(0.35);
  assert.ok(Math.abs(sinNegative[0] - (180 + acute)) < 1e-6 && Math.abs(sinNegative[1] - (360 - acute)) < 1e-6);
  checkSolveQuestion({ needle: 'Solve sin x = &minus;0.35 for', fn: sinD, k: -0.35, places: 1, slips: [[text(-acute, 1)], orPair(text(acute, 1), text(180 - acute, 1)), [text(sinNegative[0], 1), text(sinNegative[1], 1)]], radianOf: Math.asin(-0.35) });
  // cos x = -0.5
  checkSolveQuestion({ needle: 'Solve cos x = &minus;0.5 for', fn: cosD, k: -0.5, places: 0, slips: [['120'], orPair('60', '300'), orPair('120', '60')], radianOf: Math.acos(-0.5) });
  // tan x = -1
  checkSolveQuestion({ needle: 'Solve tan x = &minus;1 for', fn: tanD, k: -1, places: 0, slips: [['-45'], ['135', '315'], orPair('45', '225')], radianOf: Math.atan(-1) });
  // 3 sin x = 2
  const exam = checkSolveQuestion({ needle: 'Solve 3 sin x = 2 for', fn: (x) => 3 * sinD(x), k: 2, places: 1, slips: [[text(asinD(2 / 3), 1)], orPair(text(asinD(2 / 3), 1), text(360 - asinD(2 / 3), 1))], radianOf: Math.asin(2 / 3) });
  assert.deepEqual(exam, [41.8, 138.2]);
});

test('figure questions: the second crossing is found from the symmetry of the graph', () => {
  const [pSin, qSin] = solveAll(sinD, 0.6);
  const sinQuestion = findQuestion('The graph shows y = sin x and the line y = 0.6.');
  assert.ok(sinQuestion.markup.includes(`P is at x = ${text(pSin, 1)}&deg;`));
  assert.deepEqual(answerTokens(sinQuestion), [text(qSin, 1)]);
  assert.deepEqual([...slipTokens(sinQuestion)].sort(), [text(360 - pSin, 1), text(180 + pSin, 1), text(pSin, 1)].sort());
  assert.ok(solveAll(sinD, 0.6).length === 2 && sinD(180 + pSin) < 0, '180 + P is below the axis, so it is not on the line y = 0.6');

  const [pTan, qTan] = solveAll(tanD, 2);
  const tanQuestion = findQuestion('The graph shows y = tan x and the line y = 2.');
  assert.ok(tanQuestion.markup.includes(`P is at x = ${text(pTan, 1)}&deg;`));
  assert.deepEqual(answerTokens(tanQuestion), [text(qTan, 1)]);
  assert.deepEqual([...slipTokens(tanQuestion)].sort(), [text(180 - pTan, 1), text(360 - pTan, 1), text(pTan, 1)].sort());
  assert.ok(tanD(360 - pTan) < 0, '360 - P is on a curve below the axis');
});

test('solution counts: sin x = 1.5 has none, tan x = 100 has two', () => {
  assert.equal(solveAll(sinD, 1.5).length, 0);
  const none = findQuestion('How many solutions does sin x = 1.5 have');
  assert.deepEqual(answerTokens(none), [String(solveAll(sinD, 1.5).length), 'none']);
  assert.deepEqual([...slipTokens(none)].sort(), ['1', '2']);
  const two = findQuestion('How many solutions does tan x = 100 have');
  assert.deepEqual(answerTokens(two), [String(solveAll(tanD, 100).length), 'two']);
  assert.deepEqual([...slipTokens(two)].sort(), ['0', '1']);
});

test('spot the mistake on sin x = 0.3: the first solution is right and there is a second', () => {
  const question = findQuestion('<b>Dev says:</b>');
  const [first, second] = solveAll(sinD, 0.3);
  assert.ok(question.markup.includes(`sin<sup>&minus;1</sup>(0.3) = ${text(first, 1)}&deg;`));
  assert.ok(question.markup.includes(`${text(second, 1)}&deg;`));
  assert.ok(Math.abs(sinD(30) - 0.5) < 1e-12, 'sin 30 is 0.5, not 0.3');
  assert.ok(Math.abs(Math.asin(0.3) - 0.3) < 0.01, 'radian mode would give about 0.3');
  assert.equal(question.markup.match(/data-correct/g).length, 1);
});

// ---------- keys and slips: 3D ----------
const norm = (v) => Math.hypot(...v);
const minus = (a, b) => a.map((value, i) => value - b[i]);
/** Angle in degrees between a line (vector) and the horizontal plane z = 0. */
const angleWithBase = (v) => asinD(Math.abs(v[2]) / norm(v));
const angleBetween = (u, v) => acosD((u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (norm(u) * norm(v)));

function cuboidQuestion({ needle, ab, bc, height, slips, radians }) {
  const question = findQuestion(needle);
  const A = [0, 0, 0], G = [ab, bc, height];
  const key = angleWithBase(minus(G, A));
  assert.deepEqual(answerTokens(question), [text(key, 1)], `${needle} key`);
  const expected = new Set(slips.map((value) => text(value, 1)));
  radianForms(radians).forEach((form) => expected.add(form));
  assert.deepEqual([...slipTokens(question)].sort(), [...expected].sort(), `${needle} slips`);
  return key;
}

test('cuboid questions: the angle between AG and the base, from 3D vectors', () => {
  const ac = (ab, bc) => Math.hypot(ab, bc);
  cuboidQuestion({ needle: 'ABCDEFGH is a cuboid. AB = 12 cm, BC = 5 cm and CG = 6 cm.', ab: 12, bc: 5, height: 6, slips: [atanD(6 / 12), atanD(6 / 5), atanD(13 / 6)], radians: Math.atan(6 / ac(12, 5)) });
  cuboidQuestion({ needle: 'ABCDEFGH is a cuboid. AB = 9 cm, BC = 12 cm and CG = 8 cm.', ab: 9, bc: 12, height: 8, slips: [atanD(8 / 9), atanD(8 / 12), atanD(15 / 8)], radians: Math.atan(8 / ac(9, 12)) });
  cuboidQuestion({ needle: 'ABCDEFGH is a cuboid. AB = 4 cm, BC = 3 cm and CG = 12 cm.', ab: 4, bc: 3, height: 12, slips: [atanD(12 / 4), atanD(12 / 3), atanD(5 / 12)], radians: Math.atan(12 / 5) });
  const cube = cuboidQuestion({ needle: 'ABCDEFGH is a cube with side 6 cm.', ab: 6, bc: 6, height: 6, slips: [45, atanD(Math.SQRT2)], radians: Math.atan(1 / Math.SQRT2) });
  assert.ok(Math.abs(cube - 35.2644) < 1e-3);
  cuboidQuestion({ needle: 'A straight pole is placed in a rectangular box', ab: 4.8, bc: 2, height: 2.2, slips: [atanD(2.2 / 4.8), atanD(2.2 / 2)], radians: Math.atan(2.2 / 5.2) });
  assert.ok(Math.abs(Math.hypot(4.8, 2) - 5.2) < 1e-9, 'the floor diagonal is 5.2 m');
});

test('cuboid height from the angle: CG = 12 tan 30, with its slips (including a radian-mode answer)', () => {
  const question = findQuestion('ABCDEFGH is a cuboid. The line AG makes an angle of 30&deg;');
  const height = 12 * tanD(30);
  assert.ok(Math.abs(angleWithBase([6, 6 * Math.sqrt(3), height]) - atanD(height / 12)) < 1e-9);
  assert.ok(Math.abs(atanD(height / 12) - 30) < 1e-9, 'a height of 12 tan 30 gives the 30 degree angle');
  assert.deepEqual(answerTokens(question), [text(height, 1)]);
  const expected = [12 / tanD(30), 12 * sinD(30), 12 / cosD(30)].map((v) => text(v, 1));
  expected.push(text(12 * Math.tan(30), 1), text(12 * Math.tan(30), 0), (12 * Math.tan(30)).toFixed(2)); // radian mode: tan(30 rad) is negative
  expected.push(text(12 * cosD(30), 1)); // cos used for the opposite side
  assert.ok(12 * Math.tan(30) < 0);
  assert.deepEqual([...slipTokens(question)].sort(), expected.sort());
});

test('which-triangle choice: ACG is the right-angled triangle that holds the angle with the base', () => {
  const question = findQuestion('ABCDEFGH is a cuboid. Which right-angled triangle');
  const A = [0, 0, 0], C = [3, 4, 0], G = [3, 4, 12], B = [3, 0, 0], E = [0, 0, 12];
  const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  assert.equal(dot(minus(A, C), minus(G, C)), 0, 'ACG has a right angle at C');
  assert.ok(Math.abs(angleBetween(minus(G, A), minus(C, A)) - angleWithBase(minus(G, A))) < 1e-9, 'the angle at A in ACG is the angle with the base');
  assert.notEqual(round(angleBetween(minus(G, A), minus(B, A)), 3), round(angleWithBase(minus(G, A)), 3), 'ABG would measure a different angle');
  assert.notEqual(round(angleBetween(minus(G, A), minus(E, A)), 3), round(angleWithBase(minus(G, A)), 3), 'AEG would measure a different angle');
  const correct = [...question.markup.matchAll(/<li data-correct>([^<]*)<\/li>/g)].map((m) => m[1]);
  assert.deepEqual(correct, ['Triangle ACG']);
});

test('Kai spot-the-mistake: AB is not the shadow of AG, the diagonal AC is', () => {
  const question = findQuestion('<b>Kai says:</b>');
  assert.equal(question.markup.match(/data-correct/g).length, 1);
  assert.ok(/<li data-correct>AB is an edge of the base, but the shadow of AG on the base is the diagonal AC\.<\/li>/.test(question.markup));
});

// Square or rectangular pyramid VABCD, apex V above the centre of the base.
function pyramidPoints(length, width, height) {
  const A = [-length / 2, -width / 2, 0], B = [length / 2, -width / 2, 0];
  return { A, B, C: [length / 2, width / 2, 0], D: [-length / 2, width / 2, 0], V: [0, 0, height], mid: (p, q) => p.map((v, i) => (v + q[i]) / 2) };
}

test('pyramid questions: angles with the base from 3D vectors, and every slip', () => {
  // square base 8, height 10
  let p = pyramidPoints(8, 8, 10);
  let question = findQuestion('A pyramid VABCD has a square base of side 8 cm.');
  assert.deepEqual(answerTokens(question), [text(angleWithBase(minus(p.V, p.A)), 1)]);
  assert.deepEqual([...slipTokens(question)].sort(), uniqueSorted([atanD(10 / 8), atanD(10 / 4), atanD(10 / Math.hypot(8, 8))].map((v) => text(v, 1)).concat(radianForms(Math.atan(10 / (Math.hypot(8, 8) / 2))))));
  // rectangle 24 by 10, height 12
  p = pyramidPoints(24, 10, 12);
  question = findQuestion('A pyramid VABCD has a rectangular base that is 24 cm by 10 cm.');
  assert.deepEqual(answerTokens(question), [text(angleWithBase(minus(p.V, p.A)), 1)]);
  assert.deepEqual([...slipTokens(question)].sort(), uniqueSorted([atanD(12 / 24), atanD(12 / 10), atanD(12 / 26)].map((v) => text(v, 1)).concat(radianForms(Math.atan(12 / 13)))));
  // height from the angle: base 6, edge VA at 55 degrees
  question = findQuestion('A pyramid VABCD has a square base of side 6 cm. The apex V is vertically above the centre M of the base. The edge VA makes');
  const halfDiagonal = Math.hypot(6, 6) / 2;
  const height = halfDiagonal * tanD(55);
  p = pyramidPoints(6, 6, height);
  assert.ok(Math.abs(angleWithBase(minus(p.V, p.A)) - 55) < 1e-9, 'that height gives the 55 degree angle');
  assert.deepEqual(answerTokens(question), [text(height, 1)]);
  assert.deepEqual([...slipTokens(question)].sort(), uniqueSorted([3 * tanD(55), Math.hypot(6, 6) * tanD(55), halfDiagonal / tanD(55)].map((v) => text(v, 1)).concat([text(halfDiagonal * Math.tan(55), 1), text(halfDiagonal * Math.tan(55), 0), (halfDiagonal * Math.tan(55)).toFixed(2)])));
  assert.ok(halfDiagonal * Math.tan(55) < 0, 'tan(55 radians) is negative, so radian mode gives a negative height');
  // slant: VN to the midpoint of AB, base 12, height 7
  p = pyramidPoints(12, 12, 7);
  question = findQuestion('A pyramid VABCD has a square base of side 12 cm.');
  assert.deepEqual(answerTokens(question), [text(angleWithBase(minus(p.V, p.mid(p.A, p.B))), 1)]);
  assert.deepEqual([...slipTokens(question)].sort(), uniqueSorted([atanD(7 / 12), atanD(7 / (Math.hypot(12, 12) / 2))].map((v) => text(v, 1)).concat(radianForms(Math.atan(7 / 6)))));
  // the angle at the apex, base 14, height 9
  p = pyramidPoints(14, 14, 9);
  question = findQuestion('A pyramid VABCD has a square base of side 14 cm. The apex V is 9 cm vertically above the centre M of the base. Find the angle AVB');
  const apex = angleBetween(minus(p.A, p.V), minus(p.B, p.V));
  assert.deepEqual(answerTokens(question), [text(apex, 1)]);
  const halfApex = asinD(7 / norm(minus(p.V, p.A)));
  assert.ok(Math.abs(2 * halfApex - apex) < 1e-9);
  assert.ok(Math.abs(norm(minus(p.V, p.A)) ** 2 - 179) < 1e-9, 'VA squared is 98 + 81 = 179');
  assert.deepEqual([...slipTokens(question)].sort(), uniqueSorted([text(halfApex, 1), text(angleBetween(minus(p.V, p.A), minus(p.B, p.A)), 1), text(asinD(7 / Math.hypot(7, 9)), 1), text(2 * asinD(7 / Math.hypot(7, 9)), 1), ...radianForms(apex * RAD)]));
  // sloping edges of 17, base 16: the height is not given, so rebuild it from the edge length
  const rebuiltHeight = Math.sqrt(17 ** 2 - Math.hypot(16, 16) ** 2 / 4);
  p = pyramidPoints(16, 16, rebuiltHeight);
  assert.ok(Math.abs(norm(minus(p.V, p.A)) - 17) < 1e-9);
  question = findQuestion('A pyramid VABCD has a square base of side 16 cm. The apex V is vertically above the centre M of the base. Each sloping edge is 17 cm long.');
  assert.deepEqual(answerTokens(question), [text(angleWithBase(minus(p.V, p.A)), 1)]);
  const am = Math.hypot(16, 16) / 2;
  assert.deepEqual([...slipTokens(question)].sort(), uniqueSorted([acosD(8 / 17), asinD(am / 17), acosD(16 / 17)].map((v) => text(v, 1)).concat(radianForms(Math.acos(am / 17)))));
});

test('worked and faded 3D examples quote the right numbers', () => {
  // worked cuboid 8 by 6 by 5
  assert.ok(html.includes(`= ${atanD(0.5).toFixed(2)}&hellip;&deg;, which is ${text(atanD(0.5), 1)}&deg;`));
  // faded cuboid 15 by 8 by 6: AC = 17
  assert.equal(Math.hypot(15, 8), 17);
  assert.ok(html.includes(`${atanD(6 / 17).toFixed(2)}&hellip;&deg;, which is ${text(atanD(6 / 17), 1)}&deg;`));
  // worked pyramid, base 10, height 12
  assert.ok(html.includes(`x = ${atanD(12 / (Math.hypot(10, 10) / 2)).toFixed(2)}&hellip;&deg;, which is ${text(atanD(12 / (Math.hypot(10, 10) / 2)), 1)}&deg;`));
  // faded pyramid 8 by 6 by 13: AC = 10, AM = 5
  assert.equal(Math.hypot(8, 6), 10);
  assert.ok(html.includes(`${atanD(13 / 5).toFixed(2)}&hellip;&deg;, which is ${atanD(13 / 5).toFixed(1)}&deg;`));
  // worked graph example: 180 - 35 = 145 and the cos 70 faded example
  assert.equal(round(sinD(35), 3), 0.574);
  assert.equal(round(sinD(145), 3), 0.574);
  assert.ok(html.includes('sin 35&deg; = 0.574 to 3 decimal places') && html.includes('So sin 145&deg; = 0.574 as well.'));
  assert.equal(round(cosD(70), 3), 0.342);
  assert.equal(round(cosD(290), 3), 0.342);
  // faded: cos x = 0.3
  const [a, b] = solveAll(cosD, 0.3);
  assert.equal(text(a, 1), '72.5');
  assert.equal(text(b, 1), '287.5');
  // worked sin x = -0.5
  assert.deepEqual(solveAll(sinD, -0.5).map((x) => round(x, 1)), [210, 330]);
  assert.deepEqual(solveAll(sinD, 0.5).map((x) => round(x, 1)), [30, 150]);
  // glossary example
  assert.ok(Math.abs(sinD(30) - sinD(390)) < 1e-9);
});

test('the symmetry questions ask for an angle, so the value they give is never the key', () => {
  for (const needle of ['sin 20&deg; = 0.342 to 3 decimal places', 'cos 50&deg; = 0.643 to 3 decimal places']) {
    const question = findQuestion(needle);
    const given = /= (0\.\d+) to 3 decimal places/.exec(question.markup)[1];
    assert.ok(!answerTokens(question).includes(given), `${needle}: the key is not the value given`);
    assert.ok(answerTokens(question).every((token) => /^\d+$/.test(token) && Number(token) > 90 && Number(token) < 360), `${needle}: the key is an angle`);
  }
});

test('no slip message hands over the method', () => {
  const banned = [/minus the first/i, /multiplying[^.]*by tan/i, /by tan[^.]*multiplying/i, /add a period/i];
  for (const question of newQuestions) {
    for (const message of question.markup.matchAll(/<li data-(?:if|why)="[^"]*">([^<]*)<\/li>/g)) {
      for (const pattern of banned) assert.ok(!pattern.test(message[1]), `${pattern}: ${message[1]}`);
    }
  }
});
