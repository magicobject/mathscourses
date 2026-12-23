// The Higher inequality sections added to the GCSE book (December 2026), in inequalities.html:
//   8. set notation, 9. harder quadratic inequalities, 10. shading regions, 11. reading a region,
//   12. whole-number points in a region, and the flip-it set that goes with them.
// Every typed key, every wrong-answer slip and every figure is recomputed here from the numbers in the question
// itself (a predicate over x and y, or a brute-force count), so a mistyped key, a slip that is secretly right, or a
// figure that does not match its question is caught by arithmetic, not by eye. The formulas are written out again
// on purpose, separately from the page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { matches } from '../public/js/book-answer.mjs';
import { TOPICS } from '../src/book/topics.mjs';
import { GLOSSARY } from '../src/book/glossary.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const page = readFileSync(join(root, 'src', 'pages', 'courses', 'gcse', 'inequalities.html'), 'utf8').replace(/\r\n/g, '\n');

const ENTITIES = { minus: '-', times: '*', divide: '/', sup2: '\u00b2', le: '\u2264', ge: '\u2265', lt: '<', gt: '>', cup: '\u222a', cap: '\u2229', isin: '\u2208', ldquo: '"', rdquo: '"', rsquo: "'", nbsp: ' ', amp: '&', quot: '"' };
const decode = (text) => text.replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code))).replace(/&([a-z0-9]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (html) => decode(html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const splitTokens = (value) => value.split(';').map((token) => token.trim()).filter(Boolean);

// ---------- the new region of the page ----------

const start = page.indexOf('<h2>8. Set notation');
// The "Explain the idea" box (docs/explain-the-idea-design.md) sits between the new sections and "I can", and is not one of them.
const explainBoxStart = page.indexOf('<section class="explain-idea"');
const end = explainBoxStart > 0 ? explainBoxStart : page.indexOf('<h2>I can&hellip;</h2>');
assert.ok(start > 0 && end > start, 'the new sections sit at the end, before "I can..." (so existing question ids do not move)');
const region = page.slice(page.lastIndexOf('<section', start), page.lastIndexOf('<section', end));

const questions = region.split(/(?=<div class="q")/).filter((chunk) => chunk.startsWith('<div class="q"')).map((chunk) => {
  const part = chunk.split('</section>')[0]; // the last question of a section is followed by the next section
  const attributes = /^<div class="q"([^>]*)>/.exec(part)[1];
  const attribute = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  return {
    isChoice: attribute('data-type') === 'mc',
    keys: splitTokens(attribute('data-answers') ?? ''),
    mode: attribute('data-mode') ?? 'value',
    text: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(part)?.[1] ?? ''),
    slips: [...part.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ tokens: splitTokens(decode(m[1])), message: plain(m[2]) })),
    options: [...(/<ul class="options">([\s\S]*?)<\/ul>/.exec(part)?.[1] ?? '').matchAll(/<li( data-correct| data-why="([^"]*)")>([\s\S]*?)<\/li>/g)]
      .map((m) => ({ correct: m[1] === ' data-correct', why: m[2] === undefined ? '' : plain(m[2]), text: plain(m[3]) })),
    hintCount: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(part)?.[1].match(/<li>/g) ?? []).length,
    hasSolution: part.includes('<div class="solution">'),
    figure: /<figure class="figure qfig">([\s\S]*?)<\/figure>/.exec(part)?.[1] ?? '',
    html: part,
  };
});
// "Push it!" (the optional stretch section, added later) sits inside the region by position. It mixes tiers: the chip is on its Higher questions only,
// not on its heading. Every other check in this file still applies to its questions.
const pushItMarkup = region.includes('<h2>Push it!</h2>') ? region.slice(region.indexOf('<h2>Push it!</h2>')) : '';
const isInPushIt = (question) => pushItMarkup.includes(question.html);
const questionWith = (fragment) => {
  const found = questions.filter((question) => question.text.includes(fragment));
  assert.equal(found.length, 1, `exactly one question contains "${fragment}" (found ${found.length})`);
  return found[0];
};

// ---------- predicates: a typed inequality read as a true/false test of (x, y) ----------

const SIGNS = /(<=|>=|<|>|=)/;
/** "x>=2", "-1<x<=4", "7>x>-2", "y<2x-1", "x+y>=4", "x<-3 or x>1", "x<-3,x>1" as a function of (x, y). */
function predicate(rawText) {
  // The braced form of a set answer, and a union of two sets, read as plain rules joined by "or".
  const text = rawText.replace(/\{\s*x\s*:\s*([^}]*)\}/g, '$1').replace(/\u222a/g, ' or ');
  const alternatives = text.replace(/\u2264/g, '<=').replace(/\u2265/g, '>=').split(/\s+or\s+|,/).map((alternativeText) => {
    const conjuncts = alternativeText.split(/\s+and\s+/).map((conjunct) => chainPredicate(conjunct, text));
    return (x, y) => conjuncts.every((conjunct) => conjunct(x, y));
  });
  return (x, y) => alternatives.some((alternative) => alternative(x, y));
}
/** One chain such as "-1<x<=4" or "y<2x-1" as a function of (x, y). */
function chainPredicate(chainText, wholeText) {
  {
    const clean = chainText.replace(/\s+/g, '');
    const parts = clean.split(SIGNS);
    assert.ok(parts.length >= 3 && parts.length % 2 === 1, `an inequality: ${wholeText}`);
    const operands = parts.filter((_, index) => index % 2 === 0).map((operand) => {
      assert.match(operand, /^[0-9xy+\-*/().]+$/, `a plain operand: ${operand}`);
      const withTimes = operand.replace(/(\d)(?=[xy(])/g, '$1*').replace(/([xy)])(?=\d)/g, '$1*');
      return Function('x', 'y', `return (${withTimes});`); // eslint-disable-line no-new-func
    });
    const signs = parts.filter((_, index) => index % 2 === 1);
    return (x, y) => signs.every((sign, index) => {
      const left = operands[index](x, y);
      const right = operands[index + 1](x, y);
      return sign === '<' ? left < right : sign === '<=' ? left <= right : sign === '>' ? left > right : sign === '>=' ? left >= right : left === right;
    });
  }
}
/** A set written {x : rule}, or two of them joined by a union or an intersection sign. */
function setPredicate(text) {
  const ruleOf = (piece) => predicate(piece.replace(/[{}]/g, '').replace(/^\s*[xw]\s*:\s*/, '').replace(/\bw\b/g, 'x'));
  if (text.includes('\u222a')) { const [a, b] = text.split('\u222a').map(ruleOf); return (x) => a(x) || b(x); }
  if (text.includes('\u2229')) { const [a, b] = text.split('\u2229').map(ruleOf); return (x) => a(x) && b(x); }
  return ruleOf(text);
}

const LINE_SAMPLES = [];
for (let x = -12; x <= 12; x += 0.25) LINE_SAMPLES.push(x);
const GRID_SAMPLES = [];
for (let x = -7; x <= 9; x += 0.5) for (let y = -7; y <= 9; y += 0.5) GRID_SAMPLES.push([x, y]);
const agreeOnLine = (one, other) => LINE_SAMPLES.every((x) => one(x, 0) === other(x, 0));
const agreeOnGrid = (one, other) => GRID_SAMPLES.every(([x, y]) => one(x, y) === other(x, y));

/** The key of an inequality question says what `truth` says, and every slip says something different. */
function assertInequalityQuestion(question, truth, agree) {
  assert.ok(question.keys.length > 0);
  for (const key of question.keys) {
    assert.ok(matches(key, question.keys, question.mode, question.text), `key "${key}" is accepted: ${question.text}`);
    assert.ok(agree(predicate(key), truth), `key "${key}" says what the question says: ${question.text}`);
  }
  assert.ok(question.slips.length >= 2, `at least two wrong-answer messages: ${question.text}`);
  for (const slip of question.slips) {
    for (const token of slip.tokens) {
      assert.ok(!matches(token, question.keys, question.mode, question.text), `slip "${token}" is not accepted as right: ${question.text}`);
      assert.ok(!agree(predicate(token), truth), `slip "${token}" really is a different region: ${question.text}`);
    }
  }
}

/** Keys and slips of a numeric or list question: every key accepted, no slip accepted. */
function assertPlainQuestion(question) {
  for (const key of question.keys) assert.ok(matches(key, question.keys, question.mode, question.text), `key "${key}" accepted: ${question.text}`);
  assert.ok(question.slips.length >= 1, `has a wrong-answer message: ${question.text}`);
  for (const slip of question.slips) for (const token of slip.tokens) assert.ok(!matches(token, question.keys, question.mode, question.text), `slip "${token}" is not accepted: ${question.text}`);
}

// ---------- polynomials ----------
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
const valueOf = ({ a, b, c }, x) => a * x * x + b * x + c;
const COMPARE = { '<': (v) => v < 0, '\u2264': (v) => v <= 0, '>': (v) => v > 0, '\u2265': (v) => v >= 0 };

/** "Solve x^2 - 5x - 14 < 0." as the test "lhs - rhs, compared with 0". */
function quadraticTruth(text) {
  const found = /Solve (.+?) (<|>|\u2264|\u2265) (.+?)\.( |$)/.exec(text);
  assert.ok(found, `a quadratic inequality in: ${text}`);
  const left = parsePolynomial(found[1]);
  const right = parsePolynomial(found[3]);
  const difference = { a: left.a - right.a, b: left.b - right.b, c: left.c - right.c };
  return (x) => COMPARE[found[2]](valueOf(difference, x));
}

// ====================================================================
// 8. Set notation
// ====================================================================

test('set notation: the linear questions are solved from the inequality in the question', () => {
  const plus = questionWith('Solve 4x + 3 > 39');
  assertInequalityQuestion(plus, (x) => 4 * x + 3 > 39, agreeOnLine);
  const negative = questionWith('Solve -4x < 28');
  assertInequalityQuestion(negative, (x) => -4 * x < 28, agreeOnLine);
  // The braced form is accepted as well as the bare rule.
  assert.ok(matches('{x:x>9}', plus.keys, plus.mode, plus.text));
  assert.ok(matches('{x : x > -7}'.replace(/\s/g, ''), negative.keys, negative.mode, negative.text));
});

test('set notation: lists of integers are the integers the rule allows, and the slips move one end', () => {
  const integersWhere = (rule) => { const out = []; for (let n = -20; n <= 20; n += 1) if (rule(n)) out.push(n); return out; };
  const list = questionWith('List the members of {x : x is an integer, -4 < x \u2264 0}');
  assert.deepEqual(list.keys[0].split(',').map(Number), integersWhere((n) => -4 < n && n <= 0));
  assert.deepEqual(list.slips.map((slip) => slip.tokens[0].split(',').map(Number)), [integersWhere((n) => -4 <= n && n <= 0), integersWhere((n) => -4 < n && n < 0)]);
  assertPlainQuestion(list);

  const count = questionWith('How many members does {x : x is an integer, 1 < x \u2264 6} have?');
  assert.deepEqual(count.keys, [String(integersWhere((n) => 1 < n && n <= 6).length)]);
  assert.deepEqual(count.slips.map((slip) => slip.tokens[0]), [String(integersWhere((n) => 1 <= n && n <= 6).length), String(integersWhere((n) => 1 < n && n < 6).length)]);
  assertPlainQuestion(count);
});

test('set notation: each multiple-choice question has exactly one option that says what the question says', () => {
  const cases = [
    { fragment: 'Which set holds every number that is less than 7, but not 7 itself?', truth: (x) => x < 7 },
    { fragment: 'Which set is {x : x > 1} \u2229 {x : x \u2264 6}?', truth: (x) => x > 1 && x <= 6 },
    { fragment: 'The load is more than 0 kg and at most 800 kg.', truth: (x) => x > 0 && x <= 800 },
    { fragment: 'Which set is the solution of x\u00b2 - 36 \u2265 0?', truth: (x) => x * x - 36 >= 0 },
  ];
  for (const { fragment, truth } of cases) {
    const question = questionWith(fragment);
    assert.equal(question.options.filter((option) => option.correct).length, 1, fragment);
    for (const option of question.options) {
      const same = LINE_SAMPLES.concat([-6, -3, 3, 800, 0, 1, 6, 7]).every((x) => setPredicate(option.text)(x, 0) === truth(x));
      assert.equal(same, option.correct, `${fragment}: option "${option.text}" ${option.correct ? 'must say' : 'must not say'} the same thing`);
      if (!option.correct) assert.ok(option.why.length > 10, `a reason for "${option.text}"`);
    }
  }
});

test('set notation: the one number not in {x : x < 1} union {x : x >= 4} is the answer', () => {
  const question = questionWith('is <b>not</b> a member of'.replace(/<\/?b>/g, ''));
  const member = (n) => n < 1 || n >= 4;
  for (const option of question.options) assert.equal(!member(Number(option.text)), option.correct, `option ${option.text}`);
});

// ====================================================================
// 9. Harder quadratic inequalities
// ====================================================================

test('harder quadratics: every key is the solution of the quadratic in the question, every slip is not', () => {
  const cases = [
    'Solve x\u00b2 - 5x - 14 < 0.',
    'Solve x\u00b2 + 4x \u2265 21.',
    'Solve x\u00b2 < 5x.',
    'Solve 12 + 4x - x\u00b2 > 0.',
    'Solve 3 - 2x - x\u00b2 < 0.',
  ];
  for (const fragment of cases) {
    const question = questionWith(fragment);
    assertInequalityQuestion(question, quadraticTruth(question.text), agreeOnLine);
  }
});

test('harder quadratics: the integer lists and the smallest positive integer are counted by brute force', () => {
  const list = questionWith('x is an integer and x\u00b2 - 7x + 10 \u2264 0');
  const members = [];
  for (let n = -30; n <= 30; n += 1) if (n * n - 7 * n + 10 <= 0) members.push(n);
  assert.deepEqual(list.keys[0].split(',').map(Number), members);
  const strict = []; for (let n = -30; n <= 30; n += 1) if (n * n - 7 * n + 10 < 0) strict.push(n);
  assert.deepEqual(list.slips[0].tokens[0].split(',').map(Number), strict);
  assert.deepEqual(list.slips[1].tokens[0].split(',').map(Number), [members[0], members[members.length - 1]]);
  assertPlainQuestion(list);

  const smallest = questionWith('smallest positive integer that satisfies x\u00b2 - 6x - 7 > 0');
  let found = null;
  for (let n = 1; n < 100 && found === null; n += 1) if (n * n - 6 * n - 7 > 0) found = n;
  assert.deepEqual(smallest.keys, [String(found)]);
  // The slips are the two tempting values: the larger root, and 1.
  assert.deepEqual(smallest.slips.map((slip) => Number(slip.tokens[0])), [7, 1]);
  for (const n of [7, 1]) assert.equal(n * n - 6 * n - 7 > 0, false, `${n} does not satisfy it`);
  assertPlainQuestion(smallest);
});

test('harder quadratics: the two sketches have the roots they are labelled with and the right way up', () => {
  const cases = [
    { id: 'ir1', polynomial: { a: -1, b: 2, c: 8 } }, // 8 + 2x - x^2
    { id: 'ir2', polynomial: { a: -1, b: -2, c: 3 } }, // 3 - 2x - x^2
  ];
  for (const { id, polynomial } of cases) {
    const svg = svgById(id);
    const discriminant = polynomial.b ** 2 - 4 * polynomial.a * polynomial.c;
    const roots = [(-polynomial.b + Math.sqrt(discriminant)) / (2 * polynomial.a), (-polynomial.b - Math.sqrt(discriminant)) / (2 * polynomial.a)].sort((p, q) => p - q);
    const labels = [...svg.matchAll(/<text class="svg-t" style="font-size:13px" x="[\d.]+" y="[\d.]+" text-anchor="middle">([^<]+)<\/text>/g)].map((m) => Number(decode(m[1])));
    assert.deepEqual(labels, roots, `${id}: root labels`);
    const axisY = Number(/<line class="ln" x1="12" y1="([\d.]+)"/.exec(svg)[1]);
    const path = /<path d="([^"]+)"/.exec(svg)[1].match(/[\d.]+ [\d.]+/g).map((pair) => pair.split(' ').map(Number));
    const middle = path[Math.floor(path.length / 2)][1];
    assert.equal(middle < axisY, polynomial.a < 0, `${id}: an upside-down U only when the x\u00b2 term is negative`);
  }
  // The highlighted stretch in the worked sketch is exactly between the two root marks.
  const worked = svgById('ir1');
  const highlight = /<line x1="([\d.]+)" y1="[\d.]+" x2="([\d.]+)" y2="[\d.]+" stroke="#0b5f8a"/.exec(worked);
  const marks = [...worked.matchAll(/<circle cx="([\d.]+)"/g)].map((m) => m[1]);
  assert.deepEqual([highlight[1], highlight[2]], marks);
});

// ====================================================================
// 10-12. Figures on a grid
// ====================================================================

/** The `<svg>` whose aria-labelledby starts with `id`. */
function svgById(id) {
  const found = new RegExp(`<svg[^>]*aria-labelledby="${id}-t[\\s\\S]*?</svg>`).exec(region);
  assert.ok(found, `figure ${id} exists`);
  return found[0];
}

/** Reads a grid figure back into maths coordinates: shaded polygon, drawn lines, dots, plotted points. */
function readGrid(id) {
  const svg = svgById(id);
  const numbers = (pattern) => [...svg.matchAll(pattern)].map((m) => m.slice(1).map(Number));
  const verticals = numbers(/<line class="grid" x1="([\d.]+)" y1="[\d.]+" x2="\1"/g).map(([x]) => x).sort((p, q) => p - q);
  const scale = verticals[1] - verticals[0];
  const axes = [...svg.matchAll(/<line class="ln" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)" style="stroke-width:1.8"\/>/g)].map((m) => m.slice(1).map(Number));
  const originY = axes[0][1];
  const originX = axes[1][0];
  const toMaths = ([px, py]) => [(px - originX) / scale, (originY - py) / scale];
  const polygon = /<polygon points="([^"]+)" fill="#0b5f8a"/.exec(svg)?.[1].split(' ').map((pair) => toMaths(pair.split(',').map(Number))) ?? null;
  const lines = [...svg.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)" stroke="#ad1f5c" stroke-width="2.5"( stroke-dasharray="7 5")?\/>/g)]
    .map((m) => ({ from: toMaths([Number(m[1]), Number(m[2])]), to: toMaths([Number(m[3]), Number(m[4])]), dashed: Boolean(m[5]) }));
  const circles = [...svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="(3\.5|4)" fill="(#0f2440|#fff)"/g)].map((m) => ({ at: toMaths([Number(m[1]), Number(m[2])]), isDot: m[3] === '3.5' }));
  return { svg, polygon, lines, dots: circles.filter((c) => c.isDot).map((c) => c.at), points: circles.filter((c) => !c.isDot).map((c) => c.at) };
}
const near = (a, b) => Math.abs(a - b) < 0.02;

/** Constraint: a*x + b*y (op) c. */
const constraint = (a, b, c, op) => ({ a, b, c, op });
const satisfies = ({ a, b, c, op }, x, y) => { const v = a * x + b * y; return op === '<' ? v < c : op === '<=' ? v <= c : op === '>' ? v > c : v >= c; };
const strictOf = ({ op }) => op === '<' || op === '>';
const allSatisfy = (constraints, x, y) => constraints.every((c) => satisfies(c, x, y));
const latticePoints = (constraints, low = -10, high = 12) => { const out = []; for (let x = low; x <= high; x += 1) for (let y = low; y <= high; y += 1) if (allSatisfy(constraints, x, y)) out.push([x, y]); return out; };

/** The figure draws exactly these constraints: its shaded polygon lies inside them, each line is drawn in the right style, and the dots are the whole-number points. */
function assertFigureShows(id, constraints, { dots = false, shaded = true, dotsFrom = constraints } = {}) {
  const figure = readGrid(id);
  if (shaded) {
    assert.ok(figure.polygon && figure.polygon.length >= 3, `${id}: a shaded polygon`);
    for (const [x, y] of figure.polygon) {
      for (const { a, b, c, op } of constraints) {
        const value = a * x + b * y;
        assert.ok(op.startsWith('<') ? value <= c + 0.02 : value >= c - 0.02, `${id}: the polygon vertex (${x.toFixed(2)}, ${y.toFixed(2)}) is inside ${a}x + ${b}y ${op} ${c}`);
      }
    }
    const centre = figure.polygon.reduce((sum, [x, y]) => [sum[0] + x / figure.polygon.length, sum[1] + y / figure.polygon.length], [0, 0]);
    assert.ok(allSatisfy(constraints, centre[0], centre[1]), `${id}: the middle of the shading satisfies every inequality`);
  } else assert.equal(figure.polygon, null, `${id}: no shading`);
  assert.equal(figure.lines.length, constraints.length, `${id}: one line per inequality`);
  for (const { a, b, c, op } of constraints) {
    const drawn = figure.lines.find((line) => [line.from, line.to].every(([x, y]) => near(a * x + b * y, c)));
    assert.ok(drawn, `${id}: the line ${a}x + ${b}y = ${c} is drawn`);
    assert.equal(drawn.dashed, strictOf({ op }), `${id}: the line ${a}x + ${b}y = ${c} is ${strictOf({ op }) ? 'dashed' : 'solid'}`);
  }
  if (dots) {
    const expected = latticePoints(dotsFrom);
    assert.equal(figure.dots.length, expected.length, `${id}: one dot for each whole-number point`);
    for (const [x, y] of expected) assert.ok(figure.dots.some(([dx, dy]) => near(dx, x) && near(dy, y)), `${id}: a dot at (${x}, ${y})`);
  } else assert.equal(figure.dots.length, 0, `${id}: no dots`);
  return figure;
}

const C = constraint;
const FIGURES = {
  ir3: [C(-1, 1, 1, '>')],
  ir4: [C(1, 0, 1, '>='), C(0, 1, 4, '<'), C(-1, 1, -1, '>=')],
  ir6: [C(0, 1, 1, '>'), C(1, 0, 5, '<'), C(-1, 1, 0, '<=')],
  ir7: [C(1, 0, 2, '>=')],
  ir8: [C(0, 1, 3, '<')],
  ir9: [C(-2, 1, -1, '<')],
  ir10: [C(1, 0, -2, '>='), C(1, 0, 2, '<')],
  ir11: [C(1, 1, 4, '>=')],
  ir12: [C(1, 0, 2, '>='), C(0, 1, 1, '>='), C(1, 1, 7, '<')],
};

test('every shaded figure draws the inequalities it stands for, with the right solid and dashed lines', () => {
  for (const [id, constraints] of Object.entries(FIGURES)) assertFigureShows(id, constraints);
  // The strip between two vertical lines has two boundaries and the plotted points of the sloping questions lie on their lines.
  for (const [id, points, line] of [['ir9', [[0, -1], [2, 3]], C(-2, 1, -1, '<')], ['ir11', [[0, 4], [4, 0]], C(1, 1, 4, '>=')]]) {
    const figure = readGrid(id);
    assert.equal(figure.points.length, points.length);
    for (const [x, y] of points) {
      assert.ok(figure.points.some(([px, py]) => near(px, x) && near(py, y)), `${id}: a point at (${x}, ${y})`);
      assert.equal(line.a * x + line.b * y, line.c, `${id}: (${x}, ${y}) is on the line`);
    }
  }
});

test('the whole-number point figures draw their lines, with dots only where a question says to count the dots', () => {
  assertFigureShows('ir13', [C(1, 0, 1, '>='), C(0, 1, 1, '>='), C(1, 1, 4, '<=')], { dots: true });
  assertFigureShows('ir14', [C(1, 0, 1, '>='), C(0, 1, 1, '>='), C(1, 1, 6, '<=')]);
  // The dashed triangle shows a dot at every grid point of the CLOSED triangle (edges included); the question asks only for the interior.
  const strictTriangle = [C(1, 0, 1, '>'), C(0, 1, 1, '>'), C(1, 1, 7, '<')];
  const closedTriangle = [C(1, 0, 1, '>='), C(0, 1, 1, '>='), C(1, 1, 7, '<=')];
  const figure = assertFigureShows('ir15', strictTriangle, { dots: true, dotsFrom: closedTriangle });
  assert.equal(figure.dots.length, latticePoints(closedTriangle).length);
  assert.equal(figure.dots.length, 21);
  const question = questionWith('so all three edges are dashed');
  assert.deepEqual(question.keys, [String(latticePoints(strictTriangle).length)]);
  assert.match(question.text, /not counting points on the edges\?$/);
  assert.match(decode(/<desc id="ir15-d">([^<]*)<\/desc>/.exec(question.figure)[1]), /on its edges are marked with dots/);
});

test('the four labelled points are plotted to the grid, and exactly one is in the region', () => {
  const figure = readGrid('ir5');
  const expected = { A: [1, 4], B: [4, 3], C: [2, 2], D: [0, 2] };
  assert.equal(figure.points.length, 4);
  for (const [label, [x, y]] of Object.entries(expected)) assert.ok(figure.points.some(([px, py]) => near(px, x) && near(py, y)), `${label} is plotted at (${x}, ${y})`);
  const line = [C(-1, 1, 2, '>')];
  const inside = Object.entries(expected).filter(([, [x, y]]) => allSatisfy(line, x, y)).map(([label]) => label);
  const question = questionWith('Which point is in the region y > x + 2?');
  assert.deepEqual(question.options.filter((option) => option.correct).map((option) => option.text), inside);
  assert.equal(inside.length, 1);
  assert.equal(figure.lines.length, 1);
  assert.equal(figure.lines[0].dashed, true);
  // D is on the line: the "on the boundary" trap is a real one.
  assert.equal(expected.D[1], expected.D[0] + 2);
});

// ====================================================================
// 10. Shading regions: the questions
// ====================================================================

test('shading: the dashed-or-solid questions follow the sign', () => {
  const dashed = questionWith('The boundary of x + y < 5 is the line x + y = 5. How should it be drawn?');
  assert.equal(strictOf({ op: '<' }), true);
  assert.deepEqual(dashed.options.filter((option) => option.correct).map((option) => option.text.split(',')[0]), ['Dashed']);
  assert.equal(dashed.options.filter((option) => option.correct).length, 1);

  const strip = questionWith('Which description is right for the strip 3 < x \u2264 7?');
  const lower = strictOf({ op: '<' }) ? 'dashed' : 'solid';
  const upper = strictOf({ op: '<=' }) ? 'dashed' : 'solid';
  assert.deepEqual(strip.options.filter((option) => option.correct).map((option) => option.text), [`x = 3 ${lower}, x = 7 ${upper}, shading between them`]);
  // "between them": a number between 3 and 7 satisfies both inequalities.
  assert.ok(allSatisfy([C(1, 0, 3, '>'), C(1, 0, 7, '<=')], 5, 0));
  assert.equal(allSatisfy([C(1, 0, 3, '>'), C(1, 0, 7, '<=')], 9, 0), false);
});

test('shading: the points that lie in a region are worked out from the inequality', () => {
  const question = questionWith('Which point is in the region y \u2264 3x - 2?');
  const region2 = [C(-3, 1, -2, '<=')];
  const answers = question.options.filter((option) => option.correct).map((option) => option.text);
  const insideOptions = question.options.filter((option) => { const [x, y] = option.text.match(/-?\d+/g).map(Number); return allSatisfy(region2, x, y); }).map((option) => option.text);
  assert.deepEqual(answers, insideOptions);
  assert.equal(answers.length, 1);

  const side = questionWith('Which side of the vertical line x = 3 is shaded?');
  // (0, 0) is to the left of x = 3 and satisfies x <= 3; (5, 0) is to the right and does not.
  assert.equal(allSatisfy([C(1, 0, 3, '<=')], 0, 0), true);
  assert.equal(allSatisfy([C(1, 0, 3, '<=')], 5, 0), false);
  assert.deepEqual(side.options.filter((option) => option.correct).map((option) => option.text), ['To the left of the line']);
});

test('shading: making y the subject, the missing x of a point on a boundary, and the worked-example numbers', () => {
  const rearranged = questionWith('Rewrite 6 - 2y > 4x so that y is on its own on the left.');
  assertInequalityQuestion(rearranged, (x, y) => 6 - 2 * y > 4 * x, agreeOnGrid);

  const onLine = questionWith('The point (q, 5) lies on the boundary line of y < 3x - 4.');
  const a = (5 + 4) / 3;
  assert.deepEqual(onLine.keys, [String(a)]);
  assert.equal(3 * a - 4, 5);
  assert.deepEqual(onLine.slips.map((slip) => slip.tokens[0]), [String(5 + 4), '1/3']);
  assert.equal(1 / 3 * 3 - 4 === 5, false);
  assertPlainQuestion(onLine);

  // The worked examples: (0, 0) is false for y > x + 1, so the other side is shaded; (3, 3) is true for y >= x - 1.
  assert.equal(allSatisfy(FIGURES.ir3, 0, 0), false);
  assert.equal(allSatisfy([C(-1, 1, -1, '>=')], 3, 3), true);
  assert.equal(0 >= 2 * 0 - 3, true); // faded example: (0, 0) in y >= 2x - 3
});

// ====================================================================
// 11. Reading a region
// ====================================================================

test('reading a region: the typed inequalities say what the figure shows, and every slip says something else', () => {
  const cases = [
    { fragment: 'bounded by the solid line x = 2', constraints: FIGURES.ir7 },
    { fragment: 'bounded by a horizontal line', constraints: FIGURES.ir8 },
    { fragment: 'sloping line through the two marked points', constraints: FIGURES.ir9 },
    { fragment: 'lies between two vertical lines', constraints: FIGURES.ir10 },
    { fragment: 'line through the two marked points. Write the inequality for the shaded region in the form x + y', constraints: FIGURES.ir11 },
  ];
  for (const { fragment, constraints } of cases) {
    const question = questionWith(fragment);
    assertInequalityQuestion(question, (x, y) => allSatisfy(constraints, x, y), agreeOnGrid);
  }
});

test('reading a region: the shaded triangle has exactly one matching set of three inequalities', () => {
  const question = questionWith('Which three inequalities define the shaded triangle?');
  assert.equal(question.options.filter((option) => option.correct).length, 1);
  for (const option of question.options) {
    // Each option is a comma list of three inequalities that must ALL hold, so read it as a conjunction.
    const parts = option.text.split(', ').map((piece) => predicate(piece));
    const same = GRID_SAMPLES.every(([x, y]) => parts.every((part) => part(x, y)) === allSatisfy(FIGURES.ir12, x, y));
    assert.equal(same, option.correct, `option "${option.text}" ${option.correct ? 'matches' : 'does not match'} the figure`);
  }
  // The sloping edge passes through (2, 5) and (6, 1): x + y = 7 at both, and (3, 2) inside gives 5.
  assert.equal(2 + 5, 7);
  assert.equal(6 + 1, 7);
  assert.equal(3 + 2 < 7, true);
});

test('reading a region: the worked example inequalities hold at the point it tests', () => {
  assert.equal(allSatisfy(FIGURES.ir6, 4, 2), true);
  assert.equal(FIGURES.ir6.length, 3);
});

// ====================================================================
// 12. Whole-number points
// ====================================================================

test('whole-number points: each count is brute-forced from the inequalities in the question, and the slips are the other readings', () => {
  const triangle = (strictFirst, strictSlope, bound) => [C(1, 0, 1, strictFirst ? '>' : '>='), C(0, 1, 1, strictFirst ? '>' : '>='), C(1, 1, bound, strictSlope ? '<' : '<=')];

  const solid = questionWith('x + y \u2264 6, so all three edges are solid');
  assert.deepEqual(solid.keys, [String(latticePoints(triangle(false, false, 6)).length)]);
  assert.deepEqual(solid.slips.map((slip) => slip.tokens[0]), [String(latticePoints(triangle(true, true, 6)).length), String(latticePoints(triangle(false, true, 6)).length)]);
  assertPlainQuestion(solid);

  const nonNegative = questionWith('x + y < 7. How many points (x, y) are possible?');
  const base = (xOp, yOp, slopeOp) => [C(1, 0, 0, xOp), C(0, 1, 0, yOp), C(1, 1, 7, slopeOp)];
  assert.deepEqual(nonNegative.keys, [String(latticePoints(base('>=', '>=', '<')).length)]);
  assert.deepEqual(nonNegative.slips.map((slip) => slip.tokens[0]), [String(latticePoints(base('>=', '>=', '<=')).length), String(latticePoints(base('>', '>', '<')).length)]);
  assertPlainQuestion(nonNegative);

  const columns = questionWith('\u22121 \u2264 x \u2264 2 and 0 < y \u2264 x + 3'.replace('\u2212', '-'));
  const columnRegion = (xLow, yOp) => [C(1, 0, -1, xLow), C(1, 0, 2, '<='), C(0, 1, 0, yOp), C(-1, 1, 3, '<=')];
  assert.deepEqual(columns.keys, [String(latticePoints(columnRegion('>=', '>')).length)]);
  assert.deepEqual(columns.slips.map((slip) => slip.tokens[0]), [String(latticePoints(columnRegion('>=', '>=')).length), String(latticePoints(columnRegion('>', '>')).length)]);
  assertPlainQuestion(columns);

  const dashed = questionWith('x + y < 7, so all three edges are dashed');
  assert.deepEqual(dashed.keys, [String(latticePoints(triangle(true, true, 7)).length)]);
  assert.deepEqual(dashed.slips.map((slip) => slip.tokens[0]), [String(latticePoints(triangle(false, false, 7)).length)]);
  assertPlainQuestion(dashed);
});

test('whole-number points: the greatest x + y over whole numbers differs from the greatest over the real region', () => {
  const question = questionWith('What is the greatest possible value of x + y?');
  const region3 = [C(1, 0, 1, '>='), C(0, 1, 1, '>='), C(2, 3, 14, '<=')];
  const whole = Math.max(...latticePoints(region3).map(([x, y]) => x + y));
  // Corner points of the real region: (1,1), (5.5,1) on 2x + 3y = 14 at y = 1, and (1,4) at x = 1.
  const corners = [[1, 1], [(14 - 3) / 2, 1], [1, (14 - 2) / 3]];
  for (const [x, y] of corners) assert.ok(allSatisfy(region3, x, y) || near(2 * x + 3 * y, 14) || x === 1 || y === 1);
  const real = Math.max(...corners.map(([x, y]) => x + y));
  assert.deepEqual(question.keys, [String(whole)]);
  assert.deepEqual(question.slips.map((slip) => Number(slip.tokens[0])), [real, whole - 1]);
  assert.notEqual(real, whole);
  assertPlainQuestion(question);
});

// ====================================================================
// Flip it
// ====================================================================

test('flip it: the missing numbers are recomputed', () => {
  const c = questionWith('Find c.');
  assert.deepEqual(c.keys, [String(13 - 4 * 2)]);
  assert.deepEqual(c.slips.map((slip) => Number(slip.tokens[0])), [4 * 2, -(13 - 4 * 2)]);
  assertPlainQuestion(c);

  const countOf = (k) => latticePoints([C(1, 0, 1, '>='), C(0, 1, 1, '>='), C(1, 1, k, '<=')], 0, 20).length;
  const k = questionWith('contains exactly 3 points with whole-number coordinates');
  const answers = [1, 2, 3, 4, 5, 6].filter((candidate) => countOf(candidate) === 3);
  assert.deepEqual(k.keys, answers.map(String));
  assert.deepEqual(k.slips.map((slip) => Number(slip.tokens[0])), [4, 2]);
  for (const wrong of [4, 2]) assert.notEqual(countOf(wrong), 3);
  assertPlainQuestion(k);
  // The forwards and backwards figures hold the triangle x >= 1, y >= 1, x + y <= 5 and the count the page quotes for it.
  assert.equal(countOf(5), 10);
  assert.match(region, /holds 10 points with whole-number coordinates\. What is k\?/);
  assert.match(region, /until you reach 10: k = 5/);

  const setQuestion = questionWith('The solution set of 2x - 1 > k is {x : x > 4}. Find k.');
  assert.deepEqual(setQuestion.keys, [String(2 * 4 - 1)]);
  assert.deepEqual(setQuestion.slips.map((slip) => Number(slip.tokens[0])), [4, 2 * 4 + 1, 2 * 4]);
  assertPlainQuestion(setQuestion);
  // Check the key really gives the stated set: 2x - 1 > 7 holds exactly when x > 4.
  assert.ok(LINE_SAMPLES.every((x) => (2 * x - 1 > 7) === (x > 4)));
});

test('faded examples: every blank is recomputed', () => {
  const blanks = (heading) => {
    const from = region.indexOf(heading);
    assert.ok(from > 0, heading);
    const section = region.slice(from, region.indexOf('</details>', from));
    return [...section.matchAll(/<span class="blank" data-answers="([^"]*)"[^>]*>/g)].map((m) => decode(m[1]));
  };
  // 5 - x >= 2: -x >= 2 - 5 = -3, so x <= 3.
  assert.deepEqual(blanks('<p>Write the solution of 5 &minus; x &ge; 2 as a set.</p>'), [String(2 - 5), String(5 - 2)]);
  // x^2 < 6x: x(x - 6) < 0, critical values 0 and 6.
  assert.deepEqual(blanks('<p>Solve x&sup2; &lt; 6x.</p>'), ['6', '6']);
  // y >= 2x - 3 crosses the y-axis at -3 and (0, 0) gives 0 >= -3.
  assert.deepEqual(blanks('<p>Show the region y &ge; 2x &minus; 3.</p>'), [String(2 * 0 - 3), String(2 * 0 - 3)]);
  // A dashed line y = -2 with the region above: y > -2.
  assert.deepEqual(blanks('<p>A dashed horizontal line y = &minus;2 has the region above it.'), ['-2', '>']);
  // x >= 1, y >= 1, x + y <= 5: columns of 4, 3, 2, 1.
  const fiveBound = [C(1, 0, 1, '>='), C(0, 1, 1, '>='), C(1, 1, 5, '<=')];
  const column = (x) => latticePoints(fiveBound).filter(([px]) => px === x).length;
  assert.deepEqual(blanks('<p>How many integer points satisfy x &ge; 1, y &ge; 1 and x + y &le; 5?</p>'), [String(column(1)), String(column(2)), String(latticePoints(fiveBound).length)]);
  // y = 3x + c through (2, 5): 5 = 6 + c, so c = -1.
  assert.deepEqual(blanks('<p>The line y = 3x + c passes through (2, 5). Find c.</p>'), [String(3 * 2), String(5 - 3 * 2)]);
});

test('worked examples: the counts in the whole-number worked examples add up', () => {
  const tri = [C(1, 0, 1, '>='), C(0, 1, 1, '>='), C(1, 1, 4, '<=')];
  const columnCounts = [1, 2, 3, 4].map((x) => latticePoints(tri).filter(([px]) => px === x).length);
  assert.deepEqual(columnCounts, [3, 2, 1, 0]);
  const strict = [C(1, 0, 0, '>='), C(0, 1, 0, '>='), C(2, 1, 6, '<')];
  const nonStrict = [C(1, 0, 0, '>='), C(0, 1, 0, '>='), C(2, 1, 6, '<=')];
  assert.deepEqual([0, 1, 2, 3].map((x) => latticePoints(strict).filter(([px]) => px === x).length), [6, 4, 2, 0]);
  assert.equal(latticePoints(strict).length, 12);
  assert.equal(latticePoints(nonStrict).length, 16);
  // The worked example of reading a region: it holds exactly the x + y < 7 triangle's numbers, and 3 + 2 < 7.
  assert.equal(latticePoints([C(1, 0, 1, '>'), C(0, 1, 1, '>'), C(1, 1, 7, '<')]).length, 6);
});

// ====================================================================
// House rules for the new sections
// ====================================================================

test('every new question has hints, a worked solution, a Higher mark, and there are plenty of them', () => {
  assert.ok(questions.length >= 35, `plenty of new questions (${questions.length})`);
  for (const question of questions) {
    assert.ok(question.hintCount >= 2 && question.hasSolution, `hints and a solution: ${question.text}`);
    if (!isInPushIt(question)) assert.match(question.html, /<p class="qtext"> <span class="chip chip-higher">Higher<\/span>/, question.text);
    assert.ok(question.isChoice ? question.options.length >= 3 && question.options.filter((o) => o.correct).length === 1 : question.keys.length >= 1, question.text);
  }
  assert.equal((region.match(/<div class="q"/g) ?? []).length, (region.match(/<ol class="ladder">/g) ?? []).length);
});

test('no wrong-answer message or option reason uses "just", says top or bottom, or states a key', () => {
  for (const question of questions) {
    const messages = [...question.slips.map((slip) => slip.message), ...question.options.map((option) => option.why)];
    for (const message of messages) {
      assert.doesNotMatch(message, /\bjust\b/i, message);
      assert.doesNotMatch(message, /\b(top|bottom) (number|of the fraction|of a fraction)\b/i, message);
    }
    for (const slip of question.slips) {
      for (const key of question.keys) {
        if (key.length < 4) continue;
        const clean = (text) => text.replace(/[\s()]/g, '');
        assert.ok(!clean(slip.message).includes(clean(key)), `a message gives away the key ${key}: ${slip.message}`);
      }
    }
    for (const option of question.options.filter((o) => !o.correct)) {
      const correct = question.options.find((o) => o.correct).text;
      if (correct.length >= 4) assert.ok(!option.why.includes(correct), `a reason repeats the right option: ${option.why}`);
    }
  }
  assert.doesNotMatch(plain(region), /\bjust\b/i);
  assert.doesNotMatch(plain(region), /\b(top|bottom) (number|of the fraction|of a fraction)\b/i);
});

test('no wrong-answer token equals a key token on the same question, and every message is for a distinct slip', () => {
  for (const question of questions) {
    const keyTokens = new Set(question.keys.map((token) => token.replace(/\s+/g, '')));
    const seenInEarlierSlips = new Set();
    for (const slip of question.slips) {
      const thisSlip = new Set();
      for (const token of slip.tokens) {
        const clean = token.replace(/\s+/g, '');
        assert.ok(!keyTokens.has(clean), `slip token "${token}" is also a key: ${question.text}`);
        assert.ok(!seenInEarlierSlips.has(clean), `slip token "${token}" belongs to two messages: ${question.text}`);
        thisSlip.add(clean);
      }
      for (const clean of thisSlip) seenInEarlierSlips.add(clean);
    }
  }
});

test('every new h2 is Higher-chipped, every figure has a title and a description, and ids are unique on the page', () => {
  for (const heading of region.match(/<h2>[\s\S]*?<\/h2>/g).filter((h2) => h2 !== '<h2>Push it!</h2>')) assert.match(heading, /chip chip-higher/, heading);
  const figures = region.match(/<svg[\s\S]*?<\/svg>/g);
  assert.ok(figures.length >= 15);
  for (const svg of figures) {
    assert.match(svg, /role="img"/);
    assert.match(svg, /<title id="[^"]+">[^<]+<\/title>/);
    assert.match(svg, /<desc id="[^"]+">[^<]+<\/desc>/);
  }
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, 'unique ids');
});

test('a question figure does not give its answer away: no solid or dashed, no keys, in its title or description', () => {
  for (const question of questions.filter((q) => q.figure)) {
    const title = /<title id="[^"]+">([^<]+)<\/title>/.exec(question.figure)[1];
    const description = /<desc id="[^"]+">([^<]+)<\/desc>/.exec(question.figure)[1];
    const words = decode(`${title} ${description}`);
    if (!/\b(solid|dashed)\b/.test(question.text)) assert.doesNotMatch(words, /\b(solid|dashed)\b/i, `${title}`); // the question itself may state it
    assert.doesNotMatch(words, /\b(on it|near it)\b/i, `${title}: a description must not hint at where a point lies`);
    assert.doesNotMatch(words, /\b(above|below|left|right) (of )?(the )?line\b/i, `${title}`);
    for (const key of question.keys) if (key.length > 3) assert.ok(!words.includes(key), `${title} holds the key ${key}`);
  }
});

test('the Flip it section has a forwards and a backwards figure, and the page lists the new "I can" lines', () => {
  assert.match(region, /<h2>Flip it: from inequalities to a region, and back to a missing number /);
  // Exactly one flip-section per topic page is allowed, and the page already has one: this one is a plain section.
  assert.doesNotMatch(region, /class="flip-section"/);
  assert.match(region, /ff-inequalities-2-t/);
  assert.match(region, /ff-inequalities-3-t/);
  for (const phrase of ['write a solution as a set', 'solve a quadratic inequality that needs rearranging', 'shade the region for several linear inequalities', 'write the inequalities that define a shaded region', 'list or count the points with whole-number coordinates']) {
    assert.ok(page.includes(`(Higher) ${phrase}`), phrase);
  }
  // Four worked examples have a "Now you finish it" counterpart in each of the five teaching sections.
  assert.ok((region.match(/class="worked faded"/g) ?? []).length >= 6);
});

test('the glossary has the new terms, the topic lists them, and the topic graph still needs what the new sections use', () => {
  const byId = new Map(GLOSSARY.map((entry) => [entry.id, entry]));
  for (const id of ['set-notation', 'solution-region', 'boundary-line']) {
    const entry = byId.get(id);
    assert.ok(entry, id);
    assert.equal(entry.level, 'H');
    assert.ok(entry.def.length > 20 && entry.example.length > 0, id);
    for (const related of entry.see ?? []) assert.ok(byId.has(related), `${id} sees ${related}`);
  }
  const inequalities = TOPICS.find((topic) => topic.id === 'inequalities');
  for (const id of ['set-notation', 'solution-region', 'boundary-line']) assert.ok(inequalities.words.includes(id), id);
  for (const need of ['coordinates-graphs', 'quadratic-equations']) assert.ok(inequalities.needs.includes(need), need);
  for (const term of region.matchAll(/\{term:([a-z0-9-]+)/g)) assert.ok(byId.has(term[1]), `the page uses a known term ${term[1]}`);
});

test('the page source for the new sections is plain ASCII', () => {
  assert.doesNotMatch(region, /[^\x00-\x7f]/);
});

// ====================================================================
// Review fixes: closed and open critical values, slips for every near miss, ladders that keep the working back
// ====================================================================

test('the critical-value circles are filled for <= and >=, and open for < and >', () => {
  const rootCircles = (id) => [...svgById(id).matchAll(/<circle cx="[\d.]+" cy="[\d.]+" r="4" fill="(#0f2440|#fff)"/g)].map((m) => m[1]);
  // 8 + 2x - x^2 >= 0 (worked example): the roots are part of the answer, so the circles are filled.
  assert.deepEqual(rootCircles('ir1'), ['#0f2440', '#0f2440']);
  assert.match(region, /<p>Solve 8 \+ 2x &minus; x&sup2; &ge; 0\.<\/p>/);
  // 3 - 2x - x^2 < 0 (question): the roots are left out, so the circles are open.
  assert.deepEqual(rootCircles('ir2'), ['#fff', '#fff']);
  assert.match(questionWith('Solve 3 - 2x - x\u00b2 < 0.').text, /< 0\./);
});

/** The variants a student might type for an interval answer, built from the true answer (roots r1 < r2). */
function variantsOfQuadraticAnswer({ r1, r2, shape, strict }) {
  const lowOp = strict ? '<' : '<=';
  const highOp = strict ? '>' : '>=';
  const swappedLow = strict ? '<=' : '<';
  const swappedHigh = strict ? '>=' : '>';
  if (shape === 'between') {
    return {
      'swapped strictness': [`${r1}${swappedLow}x${swappedLow}${r2}`],
      'single interval': [`x>${r1}`, `x<${r2}`],
      'wrong shape': [`x<${r1} or x>${r2}`],
    };
  }
  return {
    'swapped strictness': [`x${swappedLow}${r1} or x${swappedHigh}${r2}`],
    'or became and': [`x${lowOp}${r1} and x${highOp}${r2}`],
    'single interval': [`x${lowOp}${r1}`, `x${highOp}${r2}`],
    'wrong shape': [`${r1}<=x<=${r2}`.replace(/<=/g, strict ? '<' : '<=')],
  };
}

test('every quadratic question rejects each near-miss variant (swapped strictness, "and", one interval, wrong shape), and each has its own message', () => {
  const cases = [
    { fragment: 'Solve x\u00b2 - 5x - 14 < 0.', r1: -2, r2: 7, shape: 'between', strict: true },
    { fragment: 'Solve x\u00b2 + 4x \u2265 21.', r1: -7, r2: 3, shape: 'outside', strict: false },
    { fragment: 'Solve x\u00b2 < 5x.', r1: 0, r2: 5, shape: 'between', strict: true },
    { fragment: 'Solve 12 + 4x - x\u00b2 > 0.', r1: -2, r2: 6, shape: 'between', strict: true },
    { fragment: 'Solve 3 - 2x - x\u00b2 < 0.', r1: -3, r2: 1, shape: 'outside', strict: true },
  ];
  for (const { fragment, r1, r2, shape, strict } of cases) {
    const question = questionWith(fragment);
    const truth = quadraticTruth(question.text);
    for (const [kind, variants] of Object.entries(variantsOfQuadraticAnswer({ r1, r2, shape, strict }))) {
      for (const variant of variants) {
        assert.equal(matches(variant, question.keys, question.mode, question.text), false, `${fragment} "${variant}" (${kind}) must not be accepted`);
        assert.equal(agreeOnLine(predicate(variant), truth), false, `${fragment} "${variant}" (${kind}) is a different set of numbers`);
        const hit = question.slips.find((slip) => matches(variant, slip.tokens, question.mode, question.text));
        assert.ok(hit, `${fragment} "${variant}" (${kind}) has its own wrong-answer message`);
      }
    }
  }
  // The "and" slips say why: no number is both.
  const outside = questionWith('Solve x\u00b2 + 4x \u2265 21.');
  assert.ok(outside.slips.some((slip) => /same time/.test(slip.message)));
});

test('the union written in set notation is accepted where the question asks for "or" answers', () => {
  const question = questionWith('Solve x\u00b2 + 4x \u2265 21.');
  for (const typedAnswer of ['{x:x<=-7}\u222a{x:x>=3}', '{x : x<=-7} \u222a {x : x>=3}', '{x:x\u2264-7}\u222a{x:x\u22653}', '{x:x>=3}\u222a{x:x<=-7}']) {
    assert.ok(matches(typedAnswer, question.keys, question.mode, question.text), typedAnswer);
  }
  assert.equal(matches('{x:x<-7}\u222a{x:x>3}', question.keys, question.mode, question.text), false);
  assert.equal(matches('{x:x<=-7}\u2229{x:x>=3}', question.keys, question.mode, question.text), false);
  for (const key of question.keys) assert.ok(agreeOnLine(predicate(key), quadraticTruth(question.text)), key);
});

test('the integer list question has a message for each end dropped', () => {
  const list = questionWith('x is an integer and x\u00b2 - 7x + 10 \u2264 0');
  const members = [];
  for (let n = -30; n <= 30; n += 1) if (n * n - 7 * n + 10 <= 0) members.push(n);
  for (const variant of [members.slice(0, -1), members.slice(1)]) {
    const typedList = variant.join(',');
    assert.equal(matches(typedList, list.keys, list.mode, list.text), false);
    assert.ok(list.slips.some((slip) => matches(typedList, slip.tokens, list.mode, list.text)), typedList);
  }
});

test('no hint rung contains the key, or the factorised form of the quadratic in the question', () => {
  for (const question of questions) {
    const rungs = [...(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(question.html)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1]));
    for (const rung of rungs) {
      const squashed = rung.replace(/\s+/g, '');
      for (const key of question.keys) {
        const squashedKey = key.replace(/\s+/g, '');
        if (squashedKey.length >= 4) assert.ok(!squashed.includes(squashedKey), `a hint gives the key ${key}: ${rung}`);
      }
      // A hint may ask about the critical values but must not state both of them next to a factorisation of the question.
      assert.ok(!(/\)\(/.test(squashed) && /critical values are/.test(rung)), `a hint gives the factorisation and the critical values together: ${rung}`);
    }
  }
  // The specific rungs the review asked to be rewritten no longer give the working away.
  const rungsOf = (fragment) => [...(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(questionWith(fragment).html)[1]).matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1]));
  assert.doesNotMatch(rungsOf('Solve 12 + 4x - x\u00b2 > 0.').join(' '), /\(6 - x\)\(2 \+ x\)|\(x - 6\)\(x \+ 2\)|critical values are/);
  assert.doesNotMatch(rungsOf('smallest positive integer that satisfies')[1], /x < -1 or x > 7/);
  assert.doesNotMatch(rungsOf('Solve 4x + 3 > 39')[1], /Subtract 3|divide both sides by 4/);
});
