// The two Higher algebra gaps added to the GCSE book (December 2026):
//   - completing the square (quadratic-equations.html), and
//   - a line meeting a parabola or the circle x^2 + y^2 = r^2 (simultaneous-equations.html).
// Every typed key and every wrong-answer slip in the new sections is recomputed here from the equation in the
// question itself, so a mistyped key or a slip that is secretly right is caught by arithmetic, not by eye.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { matches } from '../public/js/book-answer.mjs';
import { TOPICS } from '../src/book/topics.mjs';
import { GLOSSARY } from '../src/book/glossary.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const readPage = (file) => readFileSync(join(root, 'src', 'pages', 'courses', 'gcse', file), 'utf8').replace(/\r\n/g, '\n');

const ENTITIES = { minus: '-', times: '*', sup2: '\u00b2', plusmn: '\u00b1', radic: '\u221a', divide: '/', ldquo: '"', rdquo: '"', hellip: '...', nbsp: ' ', amp: '&' };
const decode = (text) => text.replace(/&([a-z0-9]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (html) => decode(html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const splitTokens = (value) => value.split(';').map((token) => token.trim()).filter(Boolean);

/** The new Higher sections sit between Going further and the "I can" list. */
function newRegion(file, startHeading) {
  const html = readPage(file);
  const start = html.indexOf(`<h2>${startHeading}`);
  // The "Explain the idea" box (docs/explain-the-idea-design.md) sits between the new sections and "I can", and is not one of them.
  const explainBox = html.indexOf('<section class="explain-idea"', start);
  const end = explainBox > 0 ? explainBox : html.indexOf('<h2>I can');
  assert.ok(start > 0 && end > start, `${file}: new sections found`);
  return html.slice(html.lastIndexOf('<section', start), end);
}

/** Every question of a region: its text, keys, mode, slips and hint count. */
function questionsOf(region) {
  const parts = region.split(/(?=<div class="q")/).filter((part) => part.startsWith('<div class="q"'));
  return parts.map((part) => {
    const attributes = /^<div class="q"([^>]*)>/.exec(part)[1];
    const attribute = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
    const slips = [...part.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ tokens: splitTokens(decode(m[1])), message: plain(m[2]) }));
    return {
      isChoice: attribute('data-type') === 'mc',
      keys: splitTokens(attribute('data-answers') ?? ''),
      mode: attribute('data-mode') ?? 'value',
      text: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(part)?.[1] ?? ''),
      slips,
      hintCount: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(part)?.[1].match(/<li>/g) ?? []).length,
      hasSolution: part.includes('<div class="solution">'),
      html: part,
    };
  });
}

const quadraticRegion = newRegion('quadratic-equations.html', 'Completing the square');
const simultaneousRegion = newRegion('simultaneous-equations.html', 'A line and a parabola');
const quadraticQuestions = questionsOf(quadraticRegion);
const simultaneousQuestions = questionsOf(simultaneousRegion);
const typed = (questions) => questions.filter((question) => !question.isChoice);
const questionWith = (questions, fragment) => {
  const found = questions.filter((question) => question.text.includes(fragment));
  assert.equal(found.length, 1, `exactly one question contains "${fragment}" (found ${found.length})`);
  return found[0];
};

// ---------- small algebra helpers ----------

/** "2x^2 - 4x + 9" -> { a: 2, b: -4, c: 9 } (the x^2 may be written with the superscript two). */
function parsePolynomial(text) {
  const compact = text.replace(/\u00b2/g, '^2').replace(/\s+/g, '');
  const result = { a: 0, b: 0, c: 0 };
  for (const term of compact.match(/[+-]?[^+-]+/g)) {
    const sign = term.startsWith('-') ? -1 : 1;
    const body = term.replace(/^[+-]/, '');
    const coefficient = (digits) => sign * (digits === '' ? 1 : Number(digits));
    if (body.endsWith('x^2')) result.a += coefficient(body.slice(0, -3));
    else if (body.endsWith('x')) result.b += coefficient(body.slice(0, -1));
    else result.c += sign * Number(body);
  }
  return result;
}

/** Evaluates a typed form such as "2(x+2)^2-5" at x. Only digits, x, + - ( ) and ^ are allowed. */
function evaluateForm(form, x) {
  const clean = form.replace(/\u00b2/g, '^2').replace(/\s+/g, '');
  assert.match(clean, /^[0-9x+\-()^.]+$/, `a typed form: ${form}`);
  const multiplied = clean
    .replace(/(\d|\))(?=[x(])/g, '$1*')
    .replace(/(x)(?=[(\d])/g, '$1*')
    .replace(/\)(?=\d)/g, ')*')
    .replace(/\^/g, '**');
  return Function('x', `return (${multiplied});`)(x); // eslint-disable-line no-new-func
}
const SAMPLE_XS = [-3, -1.5, 0, 0.5, 2, 4.25];
const sameValueEverywhere = (form, other) => SAMPLE_XS.every((x) => Math.abs(evaluateForm(form, x) - other(x)) < 1e-9);
const polynomial = ({ a, b, c }) => (x) => a * x * x + b * x + c;

const closeTo = (a, b) => Math.abs(a - b) < 1e-9;
const roundTo = (value, places) => Number(value.toFixed(places));

const asKeyText = (value) => String(value);

// ---------- the ready-made checks ----------

/** A question whose key must be accepted for every listed form, and whose slips must be rejected as answers. */
function assertKeysAndSlips(question) {
  assert.ok(question.keys.length > 0 && question.hasSolution && question.hintCount >= 1, `has keys, hints and a solution: ${question.text}`);
  for (const key of question.keys) assert.ok(matches(key, question.keys, question.mode, question.text), `key "${key}" accepted: ${question.text}`);
  assert.ok(question.slips.length >= 1, `has at least one wrong-answer message: ${question.text}`);
  for (const slip of question.slips) {
    for (const token of slip.tokens) {
      assert.ok(!matches(token, question.keys, question.mode, question.text), `slip "${token}" must not be accepted as right: ${question.text}`);
      assert.ok(matches(token, slip.tokens, question.mode, question.text), `slip "${token}" is recognised by its own message: ${question.text}`);
    }
  }
}

// ---------- 1. completing the square ----------

const COMPLETE_THE_SQUARE_FORM_QUESTIONS = [
  'Write x\u00b2 + 4x + 1 in the form',
  'Write x\u00b2 + 10x + 7 in the form',
  'Write x\u00b2 - 6x + 4 in the form',
  'Write x\u00b2 - 12x + 40 in the form',
  'Write 2x\u00b2 + 8x + 3 in the form',
  'Write 3x\u00b2 - 18x + 10 in the form',
  'Write 2x\u00b2 - 4x + 9 in the form',
  'Write 5x\u00b2 + 20x + 4 in the form',
];

test('every "write in the form a(x + p)^2 + q" key is the same polynomial as the question, and in completed-square form', () => {
  for (const fragment of COMPLETE_THE_SQUARE_FORM_QUESTIONS) {
    const question = questionWith(quadraticQuestions, fragment);
    const original = parsePolynomial(/Write (.+?) in the form/.exec(question.text)[1]);
    // The key computed from the coefficients: a(x + p)^2 + q with p = b / 2a and q = c - a p^2.
    const p = original.b / (2 * original.a);
    const q = original.c - original.a * p * p;
    assert.ok(Number.isInteger(p) && Number.isInteger(q), `whole-number p and q for: ${question.text}`);
    const leading = original.a === 1 ? '' : String(original.a);
    const expected = `${leading}(x${p < 0 ? '-' : '+'}${Math.abs(p)})^2${q < 0 ? '-' : '+'}${Math.abs(q)}`;
    assert.ok(question.keys.includes(expected), `${question.text}: key list has ${expected} (has ${question.keys.join(' | ')})`);
    for (const key of question.keys) assert.ok(sameValueEverywhere(key, polynomial(original)), `key ${key} equals the question's polynomial`);
    // Every slip is a different polynomial: it is wrong, not just written differently.
    for (const slip of question.slips) for (const token of slip.tokens) assert.ok(!sameValueEverywhere(token, polynomial(original)), `slip ${token} is not equal to the question`);
    assertKeysAndSlips(question);
  }
});

test('the typed expanded form of a completed-square question is not accepted (the question is not just retyped)', () => {
  const question = questionWith(quadraticQuestions, 'Write x\u00b2 + 4x + 1 in the form');
  assert.equal(matches('x^2+4x+1', question.keys, question.mode, question.text), false);
  assert.equal(matches('(x+2)(x+2)-3', question.keys, question.mode, question.text), false);
  assert.equal(matches('(x+2)^2-3', question.keys, question.mode, question.text), true);
});

test('"find q" questions recompute q from the expansion', () => {
  const six = questionWith(quadraticQuestions, 'x\u00b2 + 6x + 13 = (x + 3)\u00b2 + q');
  // (x + 3)^2 = x^2 + 6x + 9, so q = 13 - 9.
  assert.deepEqual(six.keys, [asKeyText(13 - 9)]);
  assert.deepEqual(six.slips.flatMap((slip) => slip.tokens), [asKeyText(13 + 9), asKeyText(9 - 13)]);
  const four = questionWith(quadraticQuestions, '4x\u00b2 - 8x + 3 = 4(x - 1)\u00b2 + q');
  // 4(x - 1)^2 = 4x^2 - 8x + 4, so q = 3 - 4.
  assert.deepEqual(four.keys, [asKeyText(3 - 4)]);
  assert.deepEqual(four.slips.flatMap((slip) => slip.tokens), [asKeyText(4 - 3), asKeyText(3)]);
  for (const question of [six, four]) assertKeysAndSlips(question);
});

const EXACT_SOLUTION_QUESTIONS = [
  { fragment: 'Solve x\u00b2 + 10x + 20 = 0 by', slips: [[5, 5], [-5, 45]] },
  { fragment: 'Solve x\u00b2 - 6x - 1 = 0 by', slips: [[-3, 10], [3, 8]] },
  { fragment: 'Solve x\u00b2 - 2x - 5 = 0 by', slips: [[-1, 6], [1, 5]] },
  { fragment: 'Solve 2x\u00b2 + 8x - 6 = 0 by', slips: [[-2, 14], [2, 7]] },
];

test('every "x = r +- root s" key satisfies the equation, and no slip does', () => {
  for (const { fragment, slips } of EXACT_SOLUTION_QUESTIONS) {
    const question = questionWith(quadraticQuestions, fragment);
    const { a, b, c } = parsePolynomial(/Solve (.+?) = 0/.exec(question.text)[1]);
    // Roots are -b/2a +- sqrt(b^2 - 4ac)/2a, so p = -b/2a and q = (b^2 - 4ac) / 4a^2, typed as r=p, s=q
    // (the page uses r and s here because p and q already name the numbers in (x + p)^2 + q).
    const p = -b / (2 * a);
    const q = (b * b - 4 * a * c) / (4 * a * a);
    assert.ok(Number.isInteger(p) && Number.isInteger(q) && q > 0, `whole p and q for: ${question.text}`);
    assert.ok(question.keys.includes(`r=${p},s=${q}`) && question.keys.includes(`${p},${q}`), `${question.text}: keys are r=${p},s=${q}`);
    assert.match(question.text, /x = r \u00b1 \u221as\. Type r then s\./);
    const f = polynomial({ a, b, c });
    for (const sign of [1, -1]) assert.ok(Math.abs(f(p + sign * Math.sqrt(q))) < 1e-9, `p +- root q solves ${question.text}`);
    const wrongPairs = question.slips.flatMap((slip) => slip.tokens).filter((token) => token.startsWith('r=')).map((token) => /r=(-?\d+),s=(-?\d+)/.exec(token).slice(1).map(Number));
    assert.deepEqual(wrongPairs, slips, `${question.text}: slips are the expected pairs`);
    for (const [slipP, slipQ] of slips) {
      assert.ok(!(slipP === p && slipQ === q), 'a slip differs from the key');
      assert.ok(Math.abs(f(slipP + Math.sqrt(slipQ))) > 1e-6, `slip (${slipP}, ${slipQ}) is not a solution of ${question.text}`);
    }
    // The labelled and the plain forms are accepted in either letter order and with spaces.
    for (const typedAnswer of [`r=${p}, s=${q}`, `s=${q}, r=${p}`, `${p}, ${q}`, `${p},${q}`]) assert.ok(matches(typedAnswer, question.keys, question.mode, question.text), `accepts ${typedAnswer}`);
    assert.equal(matches(`r=${q}, s=${p}`, question.keys, question.mode, question.text), false);
    assertKeysAndSlips(question);
  }
});

test('the decimal solutions of x^2 + 8x + 5 = 0 are recomputed to 2 decimal places', () => {
  const question = questionWith(quadraticQuestions, 'Solve x\u00b2 + 8x + 5 = 0 by completing the square. Give both answers');
  const { a, b, c } = { a: 1, b: 8, c: 5 };
  const roots = [(-b - Math.sqrt(b * b - 4 * a * c)) / (2 * a), (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a)].map((root) => roundTo(root, 2));
  assert.deepEqual(roots, [-7.32, -0.68]);
  assert.ok(question.keys.includes(`${roots[0]} and ${roots[1]}`) && question.keys.includes(`${roots[1]} or ${roots[0]}`));
  for (const typedAnswer of ['-7.32 and -0.68', '-0.68, -7.32', 'x = -0.68 or x = -7.32']) assert.ok(matches(typedAnswer, question.keys, question.mode, question.text), typedAnswer);
  for (const wrong of ['0.68 and 7.32', '-0.68', '-7.32', '-0.7 and -7.3', '-7.32 and 0.68', '-7.61 and -0.39']) assert.equal(matches(wrong, question.keys, question.mode, question.text), false, wrong);
  assertKeysAndSlips(question);
});

test('turning-point keys come from the vertex of the quadratic', () => {
  const cases = [
    ['The graph shows y = x\u00b2 - 4x + 7.', 'y = x\u00b2 - 4x + 7'],
    ['Find the turning point of y = x\u00b2 + 10x + 30.', 'y = x\u00b2 + 10x + 30'],
    ['Find the turning point of y = x\u00b2 - 6x + 2.', 'y = x\u00b2 - 6x + 2'],
    ['Find the turning point of y = 2x\u00b2 - 12x + 23.', 'y = 2x\u00b2 - 12x + 23'],
  ];
  for (const [fragment, equation] of cases) {
    const question = questionWith(quadraticQuestions, fragment);
    const polynomialOfQuestion = parsePolynomial(equation.replace('y = ', ''));
    const vertexX = -polynomialOfQuestion.b / (2 * polynomialOfQuestion.a);
    const vertexY = polynomial(polynomialOfQuestion)(vertexX);
    assert.ok(question.keys.includes(`${vertexX},${vertexY}`) && question.keys.includes(`(${vertexX},${vertexY})`), `${fragment}: key is ${vertexX},${vertexY}`);
    // The vertex really is the lowest point: the value at nearby x is higher.
    const f = polynomial(polynomialOfQuestion);
    assert.ok(f(vertexX - 0.5) > vertexY && f(vertexX + 0.5) > vertexY);
    for (const slip of question.slips) for (const token of slip.tokens) assert.notEqual(token.replace(/[()]/g, ''), `${vertexX},${vertexY}`);
    for (const typedAnswer of [`x=${vertexX}, y=${vertexY}`, `(${vertexX}, ${vertexY})`]) assert.ok(matches(typedAnswer, question.keys, question.mode, question.text), typedAnswer);
    assertKeysAndSlips(question);
  }
  const smallest = questionWith(quadraticQuestions, 'y = (x - 4)\u00b2 + 1. What is the smallest value');
  assert.deepEqual(smallest.keys, ['1']); // a squared bracket is at least 0, so y is at least 0 + q
  assertKeysAndSlips(smallest);
});

test('the run-it-backwards keys expand and match', () => {
  const expand = questionWith(quadraticQuestions, 'Expand and simplify (x + 3)\u00b2 - 8');
  assert.ok(expand.keys.includes(`x^2+${2 * 3}x+${3 * 3 - 8}`));
  assertKeysAndSlips(expand);
  const build = questionWith(quadraticQuestions, 'A parabola has its turning point at (4, -3)');
  // (x - 4)^2 - 3 = x^2 - 8x + 13
  assert.ok(build.keys.includes(`y=x^2-8x+${16 - 3}`) && build.keys.includes('x^2-8x+13'));
  for (const key of build.keys) assert.ok(sameValueEverywhere(key.replace('y=', ''), (x) => (x - 4) ** 2 - 3));
  for (const slip of build.slips) for (const token of slip.tokens) assert.ok(!sameValueEverywhere(token.replace('y=', ''), (x) => (x - 4) ** 2 - 3));
  assertKeysAndSlips(build);
  const coefficient = questionWith(quadraticQuestions, 'The turning point of y = x\u00b2 + bx + 7 is (-3, -2). Find b.');
  // y = (x + 3)^2 - 2 = x^2 + 6x + 7: b = 2 * 3, and the constant 9 - 2 = 7 matches.
  assert.deepEqual(coefficient.keys, [asKeyText(2 * 3)]);
  assert.equal(3 * 3 + -2, 7);
  assertKeysAndSlips(coefficient);
});

test('the recap questions in the quadratics section are right', () => {
  const expand = questionWith(quadraticQuestions, 'Expand and simplify (x + 8)\u00b2. Type');
  assert.ok(expand.keys.includes(`x^2+${2 * 8}x+${8 * 8}`));
  assertKeysAndSlips(expand);
  const solve = questionWith(quadraticQuestions, 'Solve x\u00b2 = 196');
  assert.equal(14 * 14, 196);
  assert.ok(solve.keys.includes('-14 and 14'));
  assert.deepEqual(solve.slips[1].tokens.slice(0, 1), [String(196 / 2)]); // halving where the square root belongs
  assertKeysAndSlips(solve);
});

// ---------- 2. a line meeting a parabola or a circle ----------

/** "y = 4x" or "y = 7 - x" -> { m, k } for y = m x + k. */
function parseLine(text) {
  const { b: m, c: k } = parsePolynomial(text.replace(/^y\s*=\s*/, '').replace(/\u00b2/g, '^2').replace(/(\d)\s*x/g, '$1x'));
  return { m, k };
}

/** The crossing points of y = A x^2 + B x + C (a parabola) with y = m x + k, sorted by x. */
function parabolaMeetsLine({ a, b, c }, { m, k }) {
  const A = a;
  const B = b - m;
  const C = c - k;
  const discriminant = B * B - 4 * A * C;
  assert.ok(discriminant >= 0);
  const xs = discriminant === 0 ? [-B / (2 * A)] : [(-B - Math.sqrt(discriminant)) / (2 * A), (-B + Math.sqrt(discriminant)) / (2 * A)];
  return xs.map((x) => ({ x, y: m * x + k })).sort((p1, p2) => p1.x - p2.x);
}

/** The crossing points of x^2 + y^2 = r^2 with y = m x + k, sorted by x. */
function circleMeetsLine(radiusSquared, { m, k }) {
  const A = 1 + m * m;
  const B = 2 * m * k;
  const C = k * k - radiusSquared;
  const discriminant = B * B - 4 * A * C;
  if (discriminant < 0) return [];
  const xs = discriminant === 0 ? [-B / (2 * A)] : [(-B - Math.sqrt(discriminant)) / (2 * A), (-B + Math.sqrt(discriminant)) / (2 * A)];
  return xs.map((x) => ({ x, y: m * x + k })).sort((p1, p2) => p1.x - p2.x);
}

const pairText = ({ x, y }) => `${x},${y}`;

/** Asserts a pair key is a genuine solution, accepted in plain and labelled forms, and that each slip pair is not the key. */
function assertPairQuestion(question, expectedPoint, fitsBoth) {
  assert.ok(Number.isInteger(expectedPoint.x) && Number.isInteger(expectedPoint.y), `whole-number point for: ${question.text}`);
  assert.ok(question.keys.includes(pairText(expectedPoint)) && question.keys.includes(`x=${expectedPoint.x},y=${expectedPoint.y}`), `${question.text}: key is ${pairText(expectedPoint)} in plain and labelled form`);
  assert.ok(fitsBoth(expectedPoint), `${pairText(expectedPoint)} fits both equations`);
  for (const typedAnswer of [`x=${expectedPoint.x}, y=${expectedPoint.y}`, `y=${expectedPoint.y}, x=${expectedPoint.x}`, `${expectedPoint.x}, ${expectedPoint.y}`, `(${expectedPoint.x},${expectedPoint.y})`]) {
    assert.ok(matches(typedAnswer, question.keys, question.mode, question.text), `accepts ${typedAnswer}`);
  }
  assert.equal(matches(`${expectedPoint.y},${expectedPoint.x}`, question.keys, question.mode, question.text), expectedPoint.x === expectedPoint.y, 'swapping x and y is wrong unless they are equal');
  for (const slip of question.slips) for (const token of slip.tokens) {
    const [slipX, slipY] = token.replace(/[a-z=()]/g, '').split(',').map(Number);
    assert.ok(!(slipX === expectedPoint.x && slipY === expectedPoint.y), `slip ${token} differs from the key`);
  }
  assertKeysAndSlips(question);
}

test('line and parabola: every key is the correct crossing, found from the two equations in the question', () => {
  const cases = [
    { fragment: 'y = x\u00b2 + 3 and the line y = 4x meet at two points. Find the point with the larger x', curve: 'x^2+3', line: 'y = 4x', pick: 'larger' },
    { fragment: 'y = x\u00b2 + 2 and the line y = 3x + 6 meet at two points. Find the point with the smaller x', curve: 'x^2+2', line: 'y = 3x + 6', pick: 'smaller' },
    { fragment: 'Solve x + y = 6 and y = x\u00b2', curve: 'x^2', line: 'y = 6 - x', pick: 'positive' },
    { fragment: 'The graph shows the curve y = x\u00b2 - 3 and the dashed line y = x - 1', curve: 'x^2-3', line: 'y = x - 1', pick: 'larger' },
  ];
  for (const { fragment, curve, line, pick } of cases) {
    const question = questionWith(simultaneousQuestions, fragment);
    const points = parabolaMeetsLine(parsePolynomial(curve), parseLine(line));
    assert.equal(points.length, 2);
    const chosen = pick === 'smaller' ? points[0] : pick === 'larger' ? points[1] : points.find((point) => point.x > 0);
    const curveFunction = polynomial(parsePolynomial(curve));
    assertPairQuestion(question, chosen, ({ x, y }) => closeTo(curveFunction(x), y) && closeTo(parseLine(line).m * x + parseLine(line).k, y));
  }
});

test('line and parabola: the lists of x-values are the roots of the substituted quadratic', () => {
  const both = questionWith(simultaneousQuestions, 'y = x\u00b2 + 3 and the line y = 4x meet. Put');
  const points = parabolaMeetsLine(parsePolynomial('x^2+3'), parseLine('y = 4x'));
  assert.deepEqual(points.map((point) => point.x), [1, 3]);
  for (const typedAnswer of ['1 or 3', '3 or 1', '1, 3', 'x = 1 or x = 3']) assert.ok(matches(typedAnswer, both.keys, both.mode, both.text), typedAnswer);
  for (const wrong of ['-1 or -3', '1', '3', '1 or 4', '1 or 3 or 5']) assert.equal(matches(wrong, both.keys, both.mode, both.text), false, wrong);
  assertKeysAndSlips(both);
});

test('the tangent question: y = x^2 and y = 2x - 1 meet at exactly one point', () => {
  const points = parabolaMeetsLine(parsePolynomial('x^2'), parseLine('y = 2x - 1'));
  assert.deepEqual(points.map(pairText), ['1,1']);
  const question = questionWith(simultaneousQuestions, 'y = x\u00b2 and the line y = 2x - 1 have in common');
  assert.equal(question.isChoice, true);
  assert.equal((question.html.match(/data-correct/g) ?? []).length, 1);
  assert.match(question.html, /<li data-correct>One:/);
});

test('line and circle: every key is a crossing of the circle and the line in the question', () => {
  const cases = [
    { fragment: 'Solve x\u00b2 + y\u00b2 = 8 and y = x.', radiusSquared: 8, line: 'y = x', pick: 'positive' },
    { fragment: 'Solve x\u00b2 + y\u00b2 = 5 and y = x + 1.', radiusSquared: 5, line: 'y = x + 1', pick: 'positive' },
    { fragment: 'Solve x\u00b2 + y\u00b2 = 20 and y = 2x.', radiusSquared: 20, line: 'y = 2x', pick: 'positive' },
    { fragment: 'The graph shows the circle x\u00b2 + y\u00b2 = 25 and the dashed line y = x - 1', radiusSquared: 25, line: 'y = x - 1', pick: 'positive' },
  ];
  for (const { fragment, radiusSquared, line, pick } of cases) {
    const question = questionWith(simultaneousQuestions, fragment);
    const points = circleMeetsLine(radiusSquared, parseLine(line));
    assert.equal(points.length, 2);
    const chosen = points.find((point) => point.x > 0);
    assert.equal(pick, 'positive');
    const { m, k } = parseLine(line);
    assertPairQuestion(question, chosen, ({ x, y }) => closeTo(x * x + y * y, radiusSquared) && closeTo(m * x + k, y));
  }
});

test('line and circle: the x-values of x^2 + y^2 = 41 and y = 9 - x, and the substituted quadratic of y = x - 1', () => {
  const xs = questionWith(simultaneousQuestions, 'y = 9 - x meet at two points. Find both values of x');
  assert.match(xs.text, /x\u00b2 \+ y\u00b2 = 41/);
  const points = circleMeetsLine(41, parseLine('y = 9 - x'));
  assert.deepEqual(points.map((point) => point.x), [4, 5]);
  for (const typedAnswer of ['4 or 5', '5 and 4', '4,5']) assert.ok(matches(typedAnswer, xs.keys, xs.mode, xs.text), typedAnswer);
  for (const wrong of ['-4 or -5', '4', '5', '2 or 5', '3 or 4']) assert.equal(matches(wrong, xs.keys, xs.mode, xs.text), false, wrong);
  assertKeysAndSlips(xs);

  // x^2 + (x - 1)^2 = 25  ->  2x^2 + bx + c = 0 with b = -2 (from -2x) and c = 1 - 25.
  const substituted = questionWith(simultaneousQuestions, 'gives 2x\u00b2 + bx + c = 0');
  const b = -2 * 1;
  const c = 1 * 1 - 25;
  assert.ok(substituted.keys.includes(`b=${b},c=${c}`) && substituted.keys.includes(`${b},${c}`));
  assert.deepEqual(substituted.slips.map((slip) => slip.tokens[0]), [`b=${-b},c=${c}`, `b=${b},c=${c + 25}`, `b=${b},c=${c - 2}`, `b=${0},c=${c - 2}`]);
  // The fourth slip writes (x - 1)^2 as x^2 - 1 (each term squared, the sign kept): x^2 + x^2 - 1 - 25 has no x term and a constant of -26.
  assert.equal(c - 2, -1 - 25);
  assertKeysAndSlips(substituted);
  // Dividing 2x^2 - 2x - 24 = 0 by 2 and factorising gives the x-values 4 and -3: the same crossings the graph question reads off.
  const graphPoints = circleMeetsLine(25, parseLine('y = x - 1'));
  assert.deepEqual(graphPoints.map((point) => point.x), [-3, 4]);
});

test('line and circle: radius, y-coordinate and no-crossing questions', () => {
  const radius = questionWith(simultaneousQuestions, 'x\u00b2 + y\u00b2 = 49 has its centre at the origin');
  assert.deepEqual(radius.keys, [String(Math.sqrt(49))]);
  assert.deepEqual(radius.slips.flatMap((slip) => slip.tokens), ['49', String(49 / 2)]);
  assertKeysAndSlips(radius);

  const yCoordinate = questionWith(simultaneousQuestions, 'y = x - 2 meets the circle x\u00b2 + y\u00b2 = 100 where x = -6');
  const yValue = -6 - 2;
  assert.deepEqual(yCoordinate.keys, [String(yValue)]);
  assert.equal(36 + yValue * yValue, 100); // the point (-6, -8) is on the circle
  assert.deepEqual(yCoordinate.slips.flatMap((slip) => slip.tokens), ['-6', String(-6 + 2)]);
  assertKeysAndSlips(yCoordinate);

  // y = 6 against x^2 + y^2 = 25: x^2 would be 25 - 36 < 0, so the line misses the circle.
  const miss = questionWith(simultaneousQuestions, 'the line y = 6 have in common');
  assert.equal(circleMeetsLine(25, { m: 0, k: 6 }).length, 0);
  assert.match(miss.html, /<li data-correct>None:/);
  assert.equal((miss.html.match(/data-correct/g) ?? []).length, 1);
});

test('run it backwards: the missing numbers are recomputed', () => {
  // y = 2x + 1 meets y = x^2 + c where x = 2: y = 5 on the line, so c = 5 - 4.
  const c = questionWith(simultaneousQuestions, 'y = 2x + 1 meets the curve y = x\u00b2 + c where x = 2');
  assert.deepEqual(c.keys, [String(2 * 2 + 1 - 2 ** 2)]);
  assert.deepEqual(c.slips.flatMap((slip) => slip.tokens), [String(2 * 2 + 1), String(2 * 2 + 1 - 2)]);
  assertKeysAndSlips(c);
  // The line and the curve then really do meet at x = 2.
  assert.ok(parabolaMeetsLine({ a: 1, b: 0, c: 1 }, { m: 2, k: 1 }).some((point) => point.x === 2));

  // (8, 15) on x^2 + y^2 = r^2: r^2 = 289, r = 17; the point is also on y = 3x - 9.
  const r = questionWith(simultaneousQuestions, 'at the point (8, 15). Find r');
  assert.deepEqual(r.keys, [String(Math.sqrt(8 * 8 + 15 * 15))]);
  assert.equal(r.keys[0], '17');
  assert.equal(3 * 8 - 9, 15);
  assert.deepEqual(r.slips.flatMap((slip) => slip.tokens), [String(8 * 8 + 15 * 15), String(8 + 15)]);
  assertKeysAndSlips(r);

  // y = x^2 meets y = mx + c at x = 1 and x = 4: the points (1, 1) and (4, 16) give m + c = 1 and 4m + c = 16,
  // so m = 5 and c = -4 (the sum and minus the product of 1 and 4).
  const line = questionWith(simultaneousQuestions, 'meets the curve y = x\u00b2 where x = 1 and where x = 4');
  const sum = 1 + 4;
  const product = 1 * 4;
  assert.ok(line.keys.includes(`m=${sum},c=${-product}`) && line.keys.includes(`${sum},${-product}`));
  for (const x of [1, 4]) assert.equal(x * x, sum * x - product);
  assert.deepEqual(line.slips.map((slip) => slip.tokens[0]), [`m=${-sum},c=${product}`, `m=${sum},c=${product}`]);
  assertKeysAndSlips(line);
});

test('the recap questions in the simultaneous section are right', () => {
  const roots = questionWith(simultaneousQuestions, 'Solve x\u00b2 - 5x + 4 = 0');
  assert.ok(roots.keys.includes('1 and 4'));
  assert.equal(1 - 5 + 4, 0);
  assert.equal(16 - 20 + 4, 0);
  assertKeysAndSlips(roots);
  const expand = questionWith(simultaneousQuestions, 'Expand and simplify (x + 1)\u00b2');
  assert.ok(expand.keys.includes('x^2+2x+1'));
  assertKeysAndSlips(expand);
});

// ---------- 3. house rules for the new sections ----------

const NEW_SECTIONS = [['quadratic-equations.html', quadraticRegion, quadraticQuestions], ['simultaneous-equations.html', simultaneousRegion, simultaneousQuestions]];

test('no wrong-answer message or option reason in the new sections uses the word "just"', () => {
  for (const [file, , questions] of NEW_SECTIONS) {
    for (const question of questions) {
      const messages = [...question.slips.map((slip) => slip.message), ...[...question.html.matchAll(/data-why="([^"]*)"/g)].map((m) => m[1])];
      for (const message of messages) assert.doesNotMatch(message, /\bjust\b/i, `${file}: ${message}`);
    }
  }
});

test('a wrong-answer message never states a key, and a multiple-choice reason never gives the right option away', () => {
  for (const [file, , questions] of NEW_SECTIONS) {
    for (const question of questions) {
      for (const slip of question.slips) {
        for (const key of question.keys) {
          if (key.length < 4) continue; // "1" or "x=2" inside prose is a coincidence of the numbers in the question
          const clean = (text) => text.replace(/[\s()]/g, '');
          assert.ok(!clean(slip.message).includes(clean(key)), `${file}: message gives away the key ${key}: ${slip.message}`);
        }
      }
      if (question.isChoice) {
        const correct = /<li data-correct>([\s\S]*?)<\/li>/.exec(question.html)[1];
        for (const why of [...question.html.matchAll(/data-why="([^"]*)"/g)].map((m) => decode(m[1]))) {
          assert.ok(!plain(why).includes(plain(correct)), `${file}: a reason repeats the right option: ${why}`);
          assert.doesNotMatch(why, /\b(is|the) (right|correct)( answer| option)?\b/i, `${file}: ${why}`);
        }
      }
    }
  }
});

test('every new question has hints and a worked solution, and the new text never says top or bottom of a fraction', () => {
  for (const [file, region, questions] of NEW_SECTIONS) {
    assert.ok(questions.length >= 20, `${file}: plenty of new questions (${questions.length})`);
    for (const question of questions) assert.ok(question.hintCount >= 1 && question.hasSolution, `${file}: ${question.text}`);
    assert.doesNotMatch(plain(region), /\b(top|bottom) (number|of the fraction|of a fraction)\b/i);
    assert.equal((region.match(/<div class="q"/g) ?? []).length, (region.match(/<ol class="ladder">/g) ?? []).length, `${file}: a hint ladder on every question`);
  }
});

test('every new h2 is Higher-chipped, every figure has a title and a description, and ids are unique on the page', () => {
  for (const file of ['quadratic-equations.html', 'simultaneous-equations.html']) {
    const region = NEW_SECTIONS.find(([name]) => name === file)[1];
    // "Push it!" (the optional stretch section, added later) sits inside the region by position. It mixes tiers, so the chip is on its Higher questions, not on its heading.
    for (const heading of region.match(/<h2>[\s\S]*?<\/h2>/g).filter((h2) => h2 !== '<h2>Push it!</h2>')) assert.match(heading, /chip chip-higher/, `${file}: ${heading}`);
    for (const svg of region.match(/<svg[\s\S]*?<\/svg>/g)) {
      assert.match(svg, /role="img"/);
      assert.match(svg, /<title id="[^"]+">[^<]+<\/title>/);
      assert.match(svg, /<desc id="[^"]+">[^<]+<\/desc>/);
    }
    const page = readPage(file);
    const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, `${file}: unique ids`);
  }
});

test('a question figure does not give its answer away in its description', () => {
  const answers = { 'sm-lq2-d': ['(2, 1)', '(-1, -2)', '2, 1'], 'sm-lq4-d': ['(4, 3)', '(-3, -4)', '4, 3'], 'qe-ctsq1-d': ['(2, 3)', 'lowest point at'] };
  const pages = readPage('simultaneous-equations.html') + readPage('quadratic-equations.html');
  for (const [id, forbidden] of Object.entries(answers)) {
    const description = new RegExp(`<desc id="${id}">([^<]*)</desc>`).exec(pages)?.[1] ?? '';
    assert.ok(description.length > 20, `${id} has a description`);
    for (const text of forbidden) assert.ok(!description.includes(text.replace(/-/g, '\u2212')) && !description.includes(text), `${id}: description holds ${text}`);
  }
});

test('the new Higher parts are listed in each page\'s "I can" checklist', () => {
  assert.match(readPage('quadratic-equations.html'), /\(Higher\) complete the square/);
  assert.match(readPage('simultaneous-equations.html'), /\(Higher\) solve a line and a parabola/);
});

// ---------- 4. the topic graph and the glossary ----------

test('simultaneous equations keeps its Foundation route (the Higher parts link to quadratic equations instead), and the graph has no cycle', () => {
  const byId = new Map(TOPICS.map((topic) => [topic.id, topic]));
  // Coordinates and straight-line graphs added as a prerequisite (owner decision, 14 Dec 2026): the page draws and reads lines.
  assert.deepEqual(byId.get('simultaneous-equations').needs, ['solving-equations', 'coordinates-graphs']);
  assert.match(readPage('simultaneous-equations.html'), /Before you start:<\/b> this part uses <a href="quadratic-equations.html">/);
  for (const topic of TOPICS) for (const need of topic.needs) assert.ok(byId.has(need), `${topic.id} needs a known topic ${need}`);
  // A topic that needs another cannot be needed by it, directly or through others.
  const reaches = (from, target, seen = new Set()) => from.needs.some((id) => id === target || (!seen.has(id) && seen.add(id) && reaches(byId.get(id), target, seen)));
  for (const topic of TOPICS) assert.equal(reaches(topic, topic.id), false, `${topic.id} is not its own prerequisite`);
  assert.equal(reaches(byId.get('quadratic-equations'), 'simultaneous-equations'), false);
});

test('the glossary has completing the square and turning point, and both pages list them or use them', () => {
  for (const id of ['completing-the-square', 'turning-point', 'parabola']) assert.ok(GLOSSARY.some((entry) => entry.id === id), id);
  const quadratic = TOPICS.find((topic) => topic.id === 'quadratic-equations');
  assert.ok(quadratic.words.includes('completing-the-square') && quadratic.words.includes('turning-point'));
  assert.match(readPage('quadratic-equations.html'), /\{term:completing-the-square\}/);
  assert.match(readPage('quadratic-equations.html'), /\{term:turning-point\}/);
});

const SQUARED = String.fromCharCode(178);

test('the "something has been left out" slips are the right form with the correction missing, and their messages name the right constants', () => {
  const cases = [
    [`Write 5x${SQUARED} + 20x + 4 in the form`, { a: 5, p: 2, wrongQ: -20 }],
    [`Write 2x${SQUARED} + 8x + 3 in the form`, { a: 2, p: 2, wrongQ: -8 }],
    [`Write 3x${SQUARED} - 18x + 10 in the form`, { a: 3, p: -3, wrongQ: -27 }],
    [`Write 2x${SQUARED} - 4x + 9 in the form`, { a: 2, p: -1, wrongQ: -2 }],
  ];
  for (const [fragment, { a, p, wrongQ }] of cases) {
    const question = questionWith(quadraticQuestions, fragment);
    const original = parsePolynomial(/Write (.+?) in the form/.exec(question.text)[1]);
    const typedSlip = `${a}(x${p < 0 ? '-' : '+'}${Math.abs(p)})^2${wrongQ}`;
    const slip = question.slips.find((candidate) => candidate.tokens.includes(typedSlip));
    assert.ok(slip, `${fragment}: slip ${typedSlip}`);
    // Expanded, the slip has the right x^2 and x terms but the constant a p^2 + wrongQ, which is not the constant needed.
    const slipConstant = a * p * p + wrongQ;
    assert.notEqual(slipConstant, original.c);
    assert.match(slip.message, /Something has been left out/);
    // Where the message quotes the slip's own constant it must be right (here 0); otherwise it names the constant needed.
    if (slip.message.includes('Its constant is')) assert.ok(slip.message.includes(`Its constant is ${slipConstant}, not ${original.c}`), slip.message);
    else assert.ok(slip.message.includes(`the ${original.c} you need`), slip.message);
  }
});

test('the x + y = 6, y = x^2 slip (3, 9) fits y = x^2 but not the line x + y = 6', () => {
  const question = questionWith(simultaneousQuestions, `Solve x + y = 6 and y = x${SQUARED}`);
  assert.ok(question.slips.some((slip) => slip.tokens.includes('3,9')));
  assert.equal(3 * 3, 9);
  assert.notEqual(3 + 9, 6);
});
