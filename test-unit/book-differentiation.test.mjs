// The Differentiation topic page (International GCSE only). Every key is recomputed here by a different route from the page's:
// a gradient is the limit of shrinking chords, a turning point is found by searching for where that gradient changes sign,
// and a typed derivative is compared with chords of the question's own curve at several points.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { matches } from '../public/js/book-answer.mjs';
import { EXTENSIONS } from '../src/book/extensions.mjs';
import { GLOSSARY } from '../src/book/glossary.mjs';
import { TOPICS } from '../src/book/topics.mjs';

const html = readFileSync(new URL('../src/pages/courses/gcse/differentiation.html', import.meta.url), 'utf8');
const questions = html.split(/(?=<div class="q")/).slice(1).map((markup) => markup.slice(0, markup.indexOf('</div>', markup.indexOf('<div class="solution">')) + 6));
const POWERS = { '&sup2;': '^2', '&sup3;': '^3' };
const plain = (markup) => markup.replace(/<sup>([^<]*)<\/sup>/g, '^$1').replace(/&sup[23];/g, (entity) => POWERS[entity]).replace(/\{frac:([^}]*)\}/g, '$1').replace(/<[^>]+>/g, '')
  .replace(/&minus;/g, '-').replace(/&times;/g, '*').replace(/&divide;/g, '/').replace(/&pound;/g, '#').replace(/&[lr][ds]quo;/g, "'").replace(/\s+/g, ' ');
const stemOf = (question) => plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(question)[1]);
const keysOf = (question) => (/^<div class="q" data-answers="([^"]*)"/.exec(question)?.[1] ?? '').split(';').filter(Boolean);
const modeOf = (question) => /data-mode="(\w+)"/.exec(question)?.[1];
const wrongValuesOf = (question) => [...question.matchAll(/<li data-if="([^"]*)"/g)].flatMap(([, values]) => values.split(';'));
const findQuestion = (needle) => {
  const found = questions.filter((question) => stemOf(question).includes(needle));
  assert.equal(found.length, 1, `exactly one question contains "${needle}" (found ${found.length})`);
  return found[0];
};

// ---------- the mathematics, done independently ----------
const STEP = 1e-4;
const gradientAt = (curve, x) => (curve(x + STEP) - curve(x - STEP)) / (2 * STEP);
const secondGradientAt = (curve, x) => (curve(x + STEP) - 2 * curve(x) + curve(x - STEP)) / STEP ** 2;
/** Every x between -30 and 40 where fn changes sign, by stepping along and then halving the interval. */
function solutionsOf(fn, from = -30.0137, to = 40) {
  const found = [];
  for (let left = from; left < to; left += 0.05) {
    let [low, high] = [left, left + 0.05];
    if (!(Math.sign(fn(low)) !== Math.sign(fn(high)))) continue;
    for (let i = 0; i < 50; i += 1) { const middle = (low + high) / 2; if (Math.sign(fn(middle)) === Math.sign(fn(low))) low = middle; else high = middle; }
    if (Math.abs(fn(low)) < 1) found.push(low); // not a jump through infinity
  }
  return found;
}
const turningPointsOf = (curve) => solutionsOf((x) => gradientAt(curve, x));
const pointsWithGradient = (curve, gradient) => solutionsOf((x) => gradientAt(curve, x) - gradient);
const numbersIn = (key) => key.replace(/[()]/g, '').split(/,| or /).map((part) => { const [n, d = 1] = part.split('/').map(Number); return n / d; });
const near = (actual, expected, message) => {
  assert.equal(actual.length, expected.length, `${message}: ${actual} against ${expected}`);
  actual.forEach((value, index) => assert.ok(Math.abs(value - expected[index]) < 0.001, `${message}: ${actual} against ${expected}`));
};
const ascending = (list) => [...list].sort((a, b) => a - b);

const NUMBER_KEYS = [
  ['passes through (1, 4) and (5, 16)', () => [(16 - 4) / (5 - 1)]],
  ['Find y when x = -3', () => [(-3) ** 2 - 2 * -3]],
  ['Solve x^2 - 5x - 14 = 0', () => solutionsOf((x) => x * x - 5 * x - 14)],
  ['from x = 6 to x = 6.1', () => [(6.1 ** 2 - 6 ** 2) / 0.1]],
  ['Find the gradient of the curve y = x^2 at x = 7', () => [gradientAt((x) => x * x, 7)]],
  ['on y = x^2 the gradient is -9', () => pointsWithGradient((x) => x * x, -9)],
  ['two marked points on the tangent', () => [gradientAt((x) => 6 - (x * x) / 2, 2)]],
  ['y = 8x - 3. Find', () => [gradientAt((x) => 8 * x - 3, 4)]],
  ['y = kx^3, where k', () => [21 / gradientAt((x) => x ** 3, 1)]],
  ['y = x^2 + 5x - 8 at x = 3', () => [gradientAt((x) => x * x + 5 * x - 8, 3)]],
  ['y = 2x^3 - x at the point (-1, -1)', () => [gradientAt((x) => 2 * x ** 3 - x, -1)]],
  ['y = 4x^2 - 10x passes through the origin', () => [gradientAt((x) => 4 * x * x - 10 * x, 0)]],
  ['y = x^2 - 8x + 3 the gradient is 6', () => pointsWithGradient((x) => x * x - 8 * x + 3, 6)],
  ['y = 3x^2 + 2x - 6 where the gradient is -10', () => { const curve = (x) => 3 * x * x + 2 * x - 6; const [x] = pointsWithGradient(curve, -10); return [x, curve(x)]; }],
  ['y = x^3 - 9x has gradient 18', () => pointsWithGradient((x) => x ** 3 - 9 * x, 18)],
  ['y = x^2 + kx has gradient 3 at x = 4', () => solutionsOf((k) => gradientAt((x) => x * x + k * x, 4) - 3)],
  ['turning point of y = x^2 + 14x + 20', () => { const curve = (x) => x * x + 14 * x + 20; const [x] = turningPointsOf(curve); return [x, curve(x)]; }],
  ['greatest value of y on the curve y = 11 + 6x - x^2', () => { const curve = (x) => 11 + 6 * x - x * x; return [curve(turningPointsOf(curve)[0])]; }],
  ['two turning points of y = x^3 - 3x^2 - 9x', () => turningPointsOf((x) => x ** 3 - 3 * x * x - 9 * x)],
  ['coordinates of its maximum point', () => { const curve = (x) => x ** 3 - 3 * x * x - 9 * x; const x = turningPointsOf(curve).find((candidate) => secondGradientAt(curve, candidate) < 0); return [x, curve(x)]; }],
  ['y = x^2 + kx + 3 has its turning point at x = 6', () => solutionsOf((k) => gradientAt((x) => x * x + k * x + 3, 6))],
  ['y = 2/x^3 at x = 2', () => [gradientAt((x) => 2 / x ** 3, 2)]],
  ['y = x + 16/x has a turning point', () => turningPointsOf((x) => x + 16 / x).filter((x) => x > 0.1)],
  ['y = k/x has gradient -2 at x = 5', () => solutionsOf((k) => gradientAt((x) => k / x, 5) + 2, -30, 60)],
  ['s = 4t^2 + 7t', () => [gradientAt((t) => 4 * t * t + 7 * t, 3)]],
  ['v = 3t^2 - 8t', () => [gradientAt((t) => 3 * t * t - 8 * t, 5)]],
  ['s = t^3 - 12t^2 + 2', () => turningPointsOf((t) => t ** 3 - 12 * t * t + 2).filter((t) => t > 0.1)],
  ['s = 30t - 5t^2', () => { const height = (t) => 30 * t - 5 * t * t; return [height(turningPointsOf(height)[0])]; }],
  ['P = 120x - 4x^2', () => turningPointsOf((x) => 120 * x - 4 * x * x)],
  ['s = kt^2 + 3t', () => solutionsOf((k) => gradientAt((t) => k * t * t + 3 * t, 2) - 23)],
  ['y = kx^2 - 5x has gradient 19', () => solutionsOf((k) => gradientAt((x) => k * x * x - 5 * x, 2) - 19)],
  ['y = x^3 + kx + 1 has a turning point at x = 5', () => solutionsOf((k) => gradientAt((x) => x ** 3 + k * x + 1, 5), -100)],
  ['curve y = x^2 + 3x the gradient is 15', () => { const curve = (x) => x * x + 3 * x; return [curve(pointsWithGradient(curve, 15)[0])]; }],
  ['turning point of y = x^4 - 32x', () => { const curve = (x) => x ** 4 - 32 * x; const [x] = turningPointsOf(curve); return [x, curve(x)]; }],
  ['crosses the x-axis at E', () => { const curve = (x) => 4 + 3 * x - x * x; return [gradientAt(curve, solutionsOf(curve)[1])]; }],
  ['parallel to the line y = 7x + 1', () => pointsWithGradient((x) => 2 * x * x - 5 * x, 7)],
  ['y = 12/x - x at x = 2', () => [gradientAt((x) => 12 / x - x, 2)]],
  ['s = 2t^3 - 15t^2', () => solutionsOf((t) => secondGradientAt((u) => 2 * u ** 3 - 15 * u * u, t))],
  ['y = 5x^3 - 2x^2 + 6', () => [gradientAt((x) => 5 * x ** 3 - 2 * x * x + 6, -1)]],
  ['y = x^3 + 3x^2 has gradient 24', () => pointsWithGradient((x) => x ** 3 + 3 * x * x, 24)],
  ['M is its minimum point', () => { const curve = (x) => 2 * x ** 3 - 54 * x; const x = turningPointsOf(curve).find((candidate) => secondGradientAt(curve, candidate) > 0); return [x, curve(x)]; }],
  ['s = t^3 - 12t^2 + 36t', () => { const s = (t) => t ** 3 - 12 * t * t + 36 * t; return [secondGradientAt(s, turningPointsOf(s)[0])]; }],
  ['greatest volume of the box', () => { const volume = (x) => x * (18 - 2 * x) ** 2; return [volume(turningPointsOf(volume).find((x) => x < 8.9))]; }],
  ['A spaceship flies', () => solutionsOf((x) => x * x + 2 * x * (3 - x) - 5).filter((x) => x < 3)],
];
test('every number key is what the question asks for', () => {
  for (const [needle, expected] of NUMBER_KEYS) near(ascending(numbersIn(keysOf(findQuestion(needle))[0])), ascending(expected()), needle);
});

/** A typed expression in x or h as a function: "3x^2+8x-6". */
const functionOf = (expression) => {
  const letter = expression.includes('h') ? 'h' : 'x';
  const code = expression.replace(/\^(-?\d+)/g, '**($1)').replace(/(\d)(?=[xh(])/g, '$1*').replace(/(^|[^\w)*])-(?=[xh\d])/g, '$1-1*');
  return new Function(letter, `return ${code}`);
};
const EXPRESSION_KEYS = [
  ['Expand and simplify (x + 4)(x - 1)', (x) => (x + 4) * (x - 1)],
  ['single power of x', (x) => 1 / x ** 3],
  ['y = x^6. Find', (x) => gradientAt((u) => u ** 6, x)],
  ['y = 3x^5. Find', (x) => gradientAt((u) => 3 * u ** 5, x)],
  ['y = x^3 + 4x^2 - 6x. Find', (x) => gradientAt((u) => u ** 3 + 4 * u * u - 6 * u, x)],
  ['y = 1/2x^4 + 10. Find', (x) => gradientAt((u) => u ** 4 / 2 + 10, x)],
  ['y = (2x - 1)(x + 3). Find', (x) => gradientAt((u) => (2 * u - 1) * (u + 3), x)],
  ['y = x(x^2 - 15). Find', (x) => gradientAt((u) => u * (u * u - 15), x)],
  ['y = x^-4. Find', (x) => gradientAt((u) => u ** -4, x)],
  ['y = 3/x. Find', (x) => gradientAt((u) => 3 / u, x)],
  ['y = x^3 + 7/x. Find', (x) => gradientAt((u) => (u ** 3 + 7) / u, x)],
  ['y = 7x^2 - x^3. Find', (x) => gradientAt((u) => 7 * u * u - u ** 3, x)],
  ['has its minimum point at (2, -9)', (x) => (x - 2) ** 2 - 9],
  ['equation of the tangent to y = x^2 - 4x + 7', (x) => { const curve = (u) => u * u - 4 * u + 7; return curve(3) + gradientAt(curve, 3) * (x - 3); }],
  ['from x = 1 to x = 1 + h', (h) => ((1 + h) ** 3 - 1) / h],
];
test('every algebra key, in each form it accepts, is the right expression', () => {
  for (const [needle, expected] of EXPRESSION_KEYS) {
    for (const key of keysOf(findQuestion(needle))) {
      const typed = functionOf(key.replace(/^dy\/dx=/, ''));
      for (const value of [0.7, 1.3, 2.1]) assert.ok(Math.abs(typed(value) - expected(value)) < 1e-4, `${needle}: ${key} at ${value} is ${typed(value)}, not ${expected(value)}`);
    }
  }
});

test('every typed question is recomputed above, once', () => {
  const typed = questions.filter((question) => keysOf(question).length > 0);
  assert.equal(typed.length, NUMBER_KEYS.length + EXPRESSION_KEYS.length);
});

test('the checker accepts every key, with "dy/dx =" where the question asks for it, and refuses every wrong value', () => {
  for (const question of questions.filter((candidate) => keysOf(candidate).length > 0)) {
    const accepts = (typed) => matches(typed, keysOf(question), modeOf(question), stemOf(question));
    for (const key of keysOf(question)) assert.ok(accepts(key), `${stemOf(question)}: refuses ${key}`);
    for (const wrong of wrongValuesOf(question)) assert.ok(!accepts(wrong), `${stemOf(question)}: accepts the wrong value ${wrong}`);
    if (/Find dy\/dx\.$/.test(stemOf(question))) assert.ok(matches(`dy/dx = ${keysOf(question)[0]}`, keysOf(question), modeOf(question), ''), `${stemOf(question)}: refuses dy/dx =`);
  }
});

test('the choice questions have one right answer each, and the ones with a calculation are right', () => {
  const choices = questions.filter((question) => question.includes('data-type="mc"'));
  assert.equal(choices.length, 11);
  const right = (needle) => plain(/<li data-correct>([\s\S]*?)<\/li>/.exec(findQuestion(needle))[1]);
  for (const question of choices) assert.equal((question.match(/data-correct/g) ?? []).length, 1, stemOf(question));
  assert.equal(right('Which curve has dy/dx = 6x'), 'y = 3x^2 + 4');
  assert.equal(right('Which curve has no turning points'), 'y = x^3 + x');
  assert.equal(turningPointsOf((x) => x ** 3 + x).length, 0);
  assert.match(right('y = 5 + 12x - 3x^2 has one turning point'), /^A maximum/);
  assert.ok(secondGradientAt((x) => 5 + 12 * x - 3 * x * x, 2) < 0);
  assert.ok(secondGradientAt((x) => x ** 3 - 48 * x, 4) > 0 && Math.abs(gradientAt((x) => x ** 3 - 48 * x, 4)) < 1e-6);
});

test('the blanks of the faded examples hold the right numbers', () => {
  const blanks = [...html.matchAll(/<div class="worked faded">[\s\S]*?<\/details>/g)].map(([example]) => [...example.matchAll(/class="blank" data-answers="([^"]*)"/g)].map(([, value]) => Number(value)));
  const quadratic = (x) => 1 + 8 * x - 2 * x * x;
  const flipped = (x) => x * x + 6 * x + 10;
  assert.deepEqual(blanks, [[-4, 2 * -4], [2 * 4, 4 - 1, 6 * 2, 0], [2, 2 * 4 + 3 * 2 - 4], [2, quadratic(2)], [-8, -2, -2], [29, 24], [6, 10]]);
  assert.ok(Math.abs(gradientAt(quadratic, 2)) < 1e-6 && Math.abs(gradientAt(flipped, -3)) < 1e-6 && flipped(-3) === 1);
  assert.ok(Math.abs(gradientAt((x) => 8 / x, 2) + 2) < 1e-6);
  assert.ok(Math.abs(gradientAt((t) => 2 * t ** 3 + 5 * t, 2) - 29) < 1e-6 && Math.abs(secondGradientAt((t) => 2 * t ** 3 + 5 * t, 2) - 24) < 1e-4);
});

// ---------- what the page says about the exam boards ----------
const headings = [...html.matchAll(/<h2>([\s\S]*?)<\/h2>/g)].map(([, heading]) => plain(heading));
const isEdexcelOnlyMaths = (question) => /\/x|x\^-|metres|seconds|velocity|profit|volume/.test(stemOf(question));

test('the page opens by telling students in England to skip it, and never says IGCSE', () => {
  const hero = html.slice(0, html.indexOf('class="crumbs"'));
  assert.match(hero, /<b>Taking GCSE Maths in England\? Skip this page\.<\/b> English GCSE Maths does not include differentiation\./);
  assert.doesNotMatch(html, /IGCSE/i);
});

test('negative powers, motion and practical problems are marked Edexcel only, and nothing else is', () => {
  assert.deepEqual(headings.filter((heading) => /Edexcel/.test(heading)), ['5. Edexcel only: negative powers of x', '6. Edexcel only: motion and greatest values']);
  for (const question of questions.filter((candidate) => !stemOf(candidate).includes('single power of x'))) {
    assert.equal(question.includes('<span class="qtag">Edexcel only</span>'), isEdexcelOnlyMaths(question), stemOf(question));
  }
});

test('a curve for both boards has at most three terms, as Cambridge sets', () => {
  for (const question of questions.filter((candidate) => !isEdexcelOnlyMaths(candidate))) {
    for (const [, curve] of stemOf(question).matchAll(/y = ([-+ \dx^k/]+)/g)) assert.ok(curve.trim().split(/ [-+] /).length <= 3, `${stemOf(question)}: ${curve}`);
  }
});

test('the page says the rules must be learned, and never that one is given', () => {
  assert.match(plain(html), /rules for differentiating are not on the Edexcel formulae sheet or in the Cambridge list of formulas, so learn them/);
  assert.doesNotMatch(plain(html), /(?:is|are) given (?:in|on) (?:the|your)/i);
});

// ---------- structure and registration ----------
test('the page has six numbered sections, each followed by a check, and every required part', () => {
  assert.deepEqual(headings.filter((heading) => /^\d/.test(heading)).map((heading) => heading[0]), ['1', '2', '3', '4', '5', '6']);
  assert.equal(headings.filter((heading) => /^Check your knowledge/.test(heading)).length, 8);
  for (const part of ['Flip it: run it backwards', 'Spot the mistake', 'Exam style', 'Why it works', 'Common traps', 'Going further', 'Push it!', 'Explain the idea']) assert.ok(headings.includes(part), part);
  assert.equal(questions.length, 71);
  for (const question of questions) {
    assert.ok((/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(question)?.[1].match(/<li>/g) ?? []).length >= 2, `${stemOf(question)}: two hints`);
    if (!/data-type=/.test(question)) assert.ok(wrongValuesOf(question).length > 0, `${stemOf(question)}: a message for a slip`);
  }
});

test('the marks of each exam question add up', () => {
  const marked = questions.filter((question) => question.includes('data-marks='));
  assert.equal(marked.length, 6);
  for (const question of marked) {
    const marks = Number(/data-marks="(\d+)"/.exec(question)[1]);
    assert.ok(stemOf(question).startsWith(`[${marks} marks]`));
    assert.equal((question.match(/<li><b>[MAC]1<\/b>/g) ?? []).length, marks, stemOf(question));
  }
});

test('the topic is registered, and each topic it stands on says why it leads here', () => {
  const topic = TOPICS.find((candidate) => candidate.id === 'differentiation');
  assert.equal(topic.internationalOnly, true);
  assert.deepEqual(topic.needs, ['rates-of-change', 'quadratic-equations', 'functions-graphs', 'indices']);
  for (const need of topic.needs) assert.ok(EXTENSIONS[need].next.differentiation, need);
  for (const id of topic.words) assert.ok(GLOSSARY.some((entry) => entry.id === id), id);
});
