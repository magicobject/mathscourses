// Clarity review, GCSE batch 10 (functions-graphs.html, findings FG-1 to FG-20): no question re-asks a
// worked or faded example, a lesson caption or a prerequisite's example, every changed key is recomputed
// here, and the lesson shows numbers before letters where the review asked for it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('../src/pages/courses/gcse/functions-graphs.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const questions = page.split('<div class="q"').slice(1).map((chunk) => `<div class="q"${chunk}`);
const qtextOf = (q) => (/<p class="qtext">([\s\S]*?)<\/p>/.exec(q) ?? ['', ''])[1];

/** The one question whose text contains the phrase. */
function question(phrase) {
  const found = questions.filter((q) => qtextOf(q).includes(phrase));
  assert.equal(found.length, 1, `exactly one question contains "${phrase}"`);
  return found[0];
}
// Answers are separated by ';', but an entity such as &sup2; ends in ';' too.
const splitAnswers = (list) => list.split(/(?<!&[a-z0-9#]+);/);
const answers = (q) => splitAnswers(/data-answers="([^"]*)"/.exec(q)[1]);
const correctOption = (q) => /<li data-correct>([\s\S]*?)<\/li>/.exec(q)[1];
const sorted = (values) => [...values].sort((a, b) => a - b);

/** Integer x from -20 to 20 where x^2 + bx + c equals the target: the graph-reading answers. */
const solve = (b, c, target) => [...Array(41).keys()].map((i) => i - 20).filter((x) => x * x + b * x + c === target);

test('FG-1: the section 5 questions read a new curve, y = x^2 + 4x - 5 (not x^2 - 2x - 8, a quadratic-equations example)', () => {
  const cases = [
    ['= 0.', [-5, 1]],
    ['= &minus;5.', [-4, 0]],
    ['= &minus;9.', [-2]],
    ['= 7.', [-6, 2]],
  ];
  for (const [ending, roots] of cases) {
    assert.deepEqual(sorted(solve(4, -5, Number(ending.replace('&minus;', '-').replace(/[=. ]/g, '')))), roots);
    const q = question(`solve x&sup2; + 4x &minus; 5 ${ending}`);
    const typed = roots.map((r) => String(r)).join(' or ');
    assert.ok(answers(q).includes(typed), `${ending} accepts ${typed}`);
    assert.match(q, /y = x&sup2; \+ 4x &minus; 5/);
  }
  assert.deepEqual(solve(4, -5, -10), []);
  assert.deepEqual(answers(question('How many solutions does x&sup2; + 4x &minus; 5 = &minus;10 have?')), ['0']);
  assert.equal(questions.filter((q) => /solve x&sup2; &minus; (4x \+ 3|2x &minus; 8) = /.test(qtextOf(q))).length, 0);
});

test('FG-2: x^2 - 6x + 5 (a prerequisite worked example) is gone from the page', () => {
  assert.doesNotMatch(page, /6x \+ 5/);
  assert.match(page, /For y = x&sup2; &minus; 8x \+ 7, find the roots/);
  const roots = question('The graph shows y = x&sup2; + 2x &minus; 3. Read off the roots');
  assert.deepEqual(sorted(solve(2, -3, 0)), [-3, 1]);
  assert.ok(answers(roots).includes('-3 or 1'));
  assert.deepEqual(answers(question('The same graph shows y = x&sup2; + 2x &minus; 3')), ['-1']);
  const expand = question('lowest point at (&minus;2, &minus;1)');
  assert.doesNotMatch(qtextOf(expand), /passes through/);
  assert.equal(answers(expand)[0], 'x^2+4x+3');
  const symmetry = question('passes through (0, 7) and (4, 7)');
  assert.deepEqual(answers(symmetry), ['-4']);
  assert.equal(16 - 4 * 4 + 7, 7);
  assert.doesNotMatch(symmetry, /&minus;b &divide; 2/);
  const reflect = question('The graph of y = x&sup2; &minus; 8x + 7 is reflected in the y-axis');
  assert.equal(answers(reflect)[0], 'x^2+8x+7');
});

test('FG-3: the backwards questions use their own points', () => {
  assert.deepEqual(answers(question('passes through the point (2, 25)')), ['5']);
  assert.equal(5 ** 2, 25);
  assert.deepEqual(answers(question('passes through (5, 4). Find a.')), ['20']);
});

test('FG-4, FG-5: the transformation questions start from a new graph', () => {
  const lowest = { 'y = g(x) + 5': [-3, 9], 'y = g(x &minus; 3)': [0, 4], 'y = g(&minus;x)': [3, 4], 'y = &minus;g(x)': [-3, -4] };
  for (const [curve, [x, y]] of Object.entries(lowest)) {
    const q = question(`point of ${curve}.`);
    assert.match(qtextOf(q), /lowest point at \(&minus;3, 4\)/);
    assert.ok(answers(q).includes(`(${x}, ${y})`), `${curve} gives (${x}, ${y})`);
  }
  assert.match(correctOption(question('y = f(x &minus; 5) compares')), /^5 units to the right$/);
  const roots = question('Find the roots of y = f(x &minus; 2)');
  assert.ok(answers(roots).includes('3 or 5'));
  const moved = question('The solid curve is a copy moved 2 squares sideways');
  assert.equal(correctOption(moved), 'y = f(x &minus; 2)');
});

test('FG-6: the table of values is not the answer key', () => {
  const q = question('A table of values is made for y = x&sup2; &minus; 3x + 1');
  assert.deepEqual(answers(q), [String((-2) ** 2 - 3 * -2 + 1)]);
  const points = question('Which of these points is on the graph of y = x&sup2; &minus; 3x + 1?');
  assert.equal(correctOption(points), '(4, 5)');
  for (const [x, y] of [[3, 0], [-1, 3], [0, -1]]) assert.notEqual(x * x - 3 * x + 1, y);
});

test('FG-7, FG-8: the expand-the-roots questions are not a prerequisite or the worked example backwards', () => {
  assert.equal(answers(question('crosses the x-axis at 3 and 8'))[0], 'x^2-11x+24');
  const graph = question('The marked points are on the x-axis and y-axis');
  assert.equal(answers(graph)[0], 'x^2-4x-5');
  assert.deepEqual(sorted(solve(-4, -5, 0)), [-1, 5]);
});

test('FG-9, FG-10, FG-11: numbers come before letters in the lesson', () => {
  assert.match(page, /At x = 1, f\(x \+ 1\) is f\(2\) = &minus;1\./);
  assert.match(page, /At x = &minus;2, f\(&minus;x\) is f\(2\) = &minus;1/);
  assert.match(page, /Try the input 3\. g\(3\) = 9, then f\(9\) = 19, so fg\(3\) = 19\./);
  assert.match(page, /Multiplying by any number a keeps the same roots, because a &times; 0 = 0\./);
  assert.match(page, /This is the one that starts with a plain x&sup2;\./);
});

test('FG-13, FG-14: smaller repeats have numbers of their own', () => {
  assert.equal(answers(question('f(x) = 3x + 4 and g(x) = x&sup2;. Write fg(x)'))[0], '3x^2+4');
  assert.equal(correctOption(question('f(x) = x + 3 and g(x) = 2x. Which statement')), 'fg(x) = 2x + 3 and gf(x) = 2x + 6');
  assert.ok(answers(question('Find the values of x for which g(x) = 60')).includes('8 or -8'));
  assert.deepEqual(answers(question('f(x) = x&sup2; + 2. Work out f(&minus;4)')), ['18']);
  assert.match(qtextOf(question('Show that the graphs of y = x&sup2; &minus; 4x + 3 and y = x + 3 meet')), /x = 0 and x = 5/);
  assert.deepEqual(solve(-5, 0, 0), [0, 5]);
  const ball = question('h = 40t &minus; 5t&sup2;');
  assert.deepEqual(answers(ball), [String(40 * 4 - 5 * 4 ** 2)]);
});

test('FG-15, FG-16, FG-17, FG-18, FG-19, FG-20: wording', () => {
  assert.doesNotMatch(page, /&minus;b &divide; 2/);
  assert.doesNotMatch(question('f(x) = 3x + 4. Find f'), /Let y = 3x \+ 4/);
  assert.match(page, /For y = 0\.5<sup>x<\/sup>, each step right halves y: 1, 0\.5, 0\.25\./);
  assert.match(page, /The graph of y = x&sup3; is an S-shape\./);
  assert.match(page, /solving f\(x\) = c means finding where the line y = c meets the curve/);
  assert.doesNotMatch(page, /Prices are typical/);
});
