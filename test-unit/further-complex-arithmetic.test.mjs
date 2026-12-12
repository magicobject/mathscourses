// Checks for the Further Pure "Complex numbers" page (src/pages/courses/further-pure/complex-arithmetic.html) that a general
// test cannot make. Every typed answer is worked out again here, from the question's own numbers, with a small complex-number
// calculator written for this file (it shares nothing with the book's answer checker), and every list of wrong answers is
// checked against the checker so that no "wrong" answer is also a right one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { readComplexAnswer } from '../public/js/book-answer-complex.mjs';

const PAGE = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-pure', 'complex-arithmetic.html');
const SOURCE = readFileSync(PAGE, 'utf8');

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);

const QUESTIONS = SOURCE.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((block) => {
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  return {
    block,
    type: read('data-type'),
    mode: read('data-mode') ?? 'value',
    keys: (read('data-answers') ?? '').split(';').map((key) => key.trim()).filter(Boolean),
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/data-if="([^"]*)"/g)].flatMap((found) => decode(found[1]).split(';').map((x) => x.trim()).filter(Boolean)),
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
    ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
  };
});
const typed = QUESTIONS.filter((question) => question.type !== 'mc');

// ---- a complex-number calculator, independent of the book's code ----
const c = (re, im = 0) => ({ re, im });
const add = (a, b) => c(a.re + b.re, a.im + b.im);
const sub = (a, b) => c(a.re - b.re, a.im - b.im);
const mul = (a, b) => c(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const scale = (k, a) => c(k * a.re, k * a.im);
const conj = (a) => c(a.re, -a.im);
const div = (a, b) => { const size = b.re * b.re + b.im * b.im; return mul(a, scale(1 / size, conj(b))); };
const power = (a, n) => { let result = c(1); for (let step = 0; step < n; step += 1) result = mul(result, a); return result; };
const I = c(0, 1);
const near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));
const sameNumber = (a, b) => near(a.re, b.re) && near(a.im, b.im);

const find = (fragment) => {
  // The page writes the imaginary unit in prose as {m:i}; the fragments below spell it as a plain i.
  const hits = QUESTIONS.filter((question) => question.text.replaceAll('{m:i}', 'i').includes(fragment));
  assert.equal(hits.length, 1, `exactly one question contains ${fragment} (found ${hits.length})`);
  return hits[0];
};
/** The complex numbers one key of a complex question stands for (a list of roots has several). */
const valuesOf = (key) => {
  const read = readComplexAnswer(key);
  assert.ok(read.ok, `the key "${key}" is readable`);
  return read.values.map((value) => c(value.re, value.im));
};

// [text that finds the question, the number its key must equal]
const COMPLEX_ANSWERS = [
  // lesson 1
  ['Write {m:sqrt(-49)} using i', c(0, 7)],
  ['Write {m:sqrt(-12)} in the form', c(0, Math.sqrt(12))],
  ['Simplify {m:i^15}', power(I, 15)],
  // lesson 2
  ['Work out {m:(3+4i)+(2+i)}', add(c(3, 4), c(2, 1))],
  ['Work out {m:(6+i)+(-2+5i)}', add(c(6, 1), c(-2, 5))],
  ['Work out {m:(5+2i)-(3+7i)}', sub(c(5, 2), c(3, 7))],
  ['Work out {m:(4-3i)-(1-8i)}', sub(c(4, -3), c(1, -8))],
  ['Work out {m:2z+w}', add(scale(2, c(2, 3)), c(1, -4))],
  ['Work out {m:z-3w}', sub(c(3, -1), scale(3, c(1, 2)))],
  // lesson 3
  ['Work out {m:(1+2i)(3+i)}', mul(c(1, 2), c(3, 1))],
  ['Work out {m:(2-i)(3+2i)}', mul(c(2, -1), c(3, 2))],
  ['Work out {m:(4-3i)(2-i)}', mul(c(4, -3), c(2, -1))],
  ['Work out {m:(3-2i)^2}', power(c(3, -2), 2)],
  ['Work out {m:i(2-5i)}', mul(I, c(2, -5))],
  ['Work out {m:(2+3i)(2-3i)}', mul(c(2, 3), c(2, -3))],
  ['Work out {m:(1+i)^3}', power(c(1, 1), 3)],
  // lesson 4
  ['{m:z=5-2i}. Write down', conj(c(5, -2))],
  ['{m:z=-3+7i}. Write down', conj(c(-3, 7))],
  ['{m:z=6i}. Write down', conj(c(0, 6))],
  ['{m:z=4}. Write down', conj(c(4))],
  ['{m:z=1+3i}. Work out {m:z-z^("*")}', sub(c(1, 3), conj(c(1, 3)))],
  ['{m:z=3+2i} and {m:w=1-i}. Work out {m:(zw)^("*")}', conj(mul(c(3, 2), c(1, -1)))],
  // lesson 5
  ['Work out {m:frac(4+2i, 1+i)}', div(c(4, 2), c(1, 1))],
  ['Work out {m:frac(5+5i, 2-i)}', div(c(5, 5), c(2, -1))],
  ['Work out {m:frac(1+3i, 1-i)}', div(c(1, 3), c(1, -1))],
  ['Write {m:frac(1, 3-i)} in the form', div(c(1), c(3, -1))],
  ['Work out {m:frac(2+i, 1-2i)}', div(c(2, 1), c(1, -2))],
  ['Work out {m:frac(i, 1+i)}', div(I, c(1, 1))],
  ['Work out {m:frac(3-i, i)}', div(c(3, -1), I)],
  // lesson 6: the key must satisfy the equation the question states
  ['Find the complex number {m:a+bi}', c(4, 2)],
  // mixed review
  ['Work out {m:(2-3i)(1+4i)}', mul(c(2, -3), c(1, 4))],
  ['Work out {m:frac(5-i, 2+i)}', div(c(5, -1), c(2, 1))],
  ['Work out {m:z^2+z^("*")}', add(power(c(2, 1), 2), conj(c(2, 1)))],
  ['Simplify {m:i^42}', power(I, 42)],
  ['Work out {m:frac(3+i, 1-i)}', div(c(3, 1), c(1, -1))],
  ['Work out {m:3(1+i)-2(4-i)}', sub(scale(3, c(1, 1)), scale(2, c(4, -1)))],
  ['{m:z=1-i}. Work out {m:z^3}', power(c(1, -1), 3)],
  // exam style
  ['Find {m:z^2}, giving your answer', power(c(1, Math.sqrt(3)), 2)],
  ['Write {m:frac(1, z)} in the form', div(c(1), c(1, Math.sqrt(3)))],
  ['Find {m:z_1*z_2}', mul(c(3, 2), c(1, -1))],
  ['Find {m:frac(z_1, z_2)}', div(c(3, 2), c(1, -1))],
  ['Work out {m:z^2-4z+13}', sub(add(power(c(2, 3), 2), c(13)), scale(4, c(2, 3)))],
  ['Work out {m:w^2-4w+13}', sub(add(power(c(2, -3), 2), c(13)), scale(4, c(2, -3)))],
  ['Hence find {m:frac(z, z^("*"))}', div(c(2, 2), conj(c(2, 2)))],
  // flip it: the number is found by undoing the operation the question states
  ['{m:frac(z, 2+i)=1-i}. Find z', mul(c(1, -1), c(2, 1))],
  ['{m:z(1+2i)=5}. Find z', div(c(5), c(1, 2))],
  // lesson 7: the figure puts z at -2 + 3i (read back in test/further-complex-arithmetic.spec.ts)
  ['The Argand diagram shows the complex number z.', c(-2, 3)],
  ['Write down {m:w^("*")}, the conjugate of w', conj(c(-3, -2))],
];

test('the typed answer of every complex question equals the number the question asks for', () => {
  for (const [fragment, expected] of COMPLEX_ANSWERS) {
    const question = find(fragment);
    assert.equal(question.mode, 'complex', fragment);
    assert.equal(question.keys.length, 1, `${fragment}: one key`);
    const [value, ...rest] = valuesOf(question.keys[0]);
    assert.equal(rest.length, 0, `${fragment}: one number`);
    assert.ok(sameNumber(value, expected), `${fragment}: key "${question.keys[0]}" is ${JSON.stringify(value)}, expected ${JSON.stringify(expected)}`);
  }
  assert.ok(COMPLEX_ANSWERS.length >= 45);
});

test('the answers that are found from an equation satisfy the equation', () => {
  const only = (fragment) => valuesOf(find(fragment).keys[0]);
  // (x + yi)(2 - i) = 4 + 3i
  assert.ok(sameNumber(mul(only('{m:z(2-i)=4+3i}')[0], c(2, -1)), c(4, 3)));
  // z + 3z* = 8 - 6i
  const z = only('{m:z+3z^("*")=8-6i}')[0];
  assert.ok(sameNumber(add(z, scale(3, conj(z))), c(8, -6)));
  // 3z - z* = 4 + 8i
  const y = only('{m:3z-z^("*")=4+8i}')[0];
  assert.ok(sameNumber(sub(scale(3, y), conj(y)), c(4, 8)));
  // the worked example z + 2z* = 9 - 2i has z = 3 + 2i
  assert.ok(sameNumber(add(c(3, 2), scale(2, conj(c(3, 2)))), c(9, -2)));
  // pairs of roots: each root satisfies both facts, and there are two different ones
  const pair = (fragment, sumOfPair, productOfPair, differenceOfPair) => {
    const roots = valuesOf(find(fragment).keys[0]);
    assert.equal(roots.length, 2, fragment);
    assert.ok(!sameNumber(roots[0], roots[1]), `${fragment}: the two roots differ`);
    for (const root of roots) {
      assert.ok(sameNumber(mul(root, conj(root)), c(productOfPair)), `${fragment}: z z* for ${JSON.stringify(root)}`);
      if (sumOfPair !== null) assert.ok(sameNumber(add(root, conj(root)), c(sumOfPair)), `${fragment}: z + z*`);
      if (differenceOfPair !== null) assert.ok(sameNumber(sub(root, conj(root)), differenceOfPair), `${fragment}: z - z*`);
    }
  };
  pair('{m:z+z^("*")=8} and {m:z*z^("*")=25}', 8, 25, null);
  pair('{m:z-z^("*")=6i} and {m:z*z^("*")=10}', null, 10, c(0, 6));
});

test('the typed answer of every real-number question equals the number the question asks for', () => {
  const number = (fragment) => { const question = find(fragment); assert.equal(question.mode, 'value', fragment); return question.keys.map((key) => Function(`return (${key});`)()); };
  const every = (fragment, expected) => { for (const key of number(fragment)) assert.ok(near(key, expected), `${fragment}: key ${key}, expected ${expected}`); };
  every('Write down {m:"Im"~z}', c(6, -9).im);
  every('Write down {m:"Re"~z}', c(-8, 2).re);
  every('Work out {m:z*z^("*")}', mul(c(2, 5), conj(c(2, 5))).re);
  every('Find x. Type only', 5 - 2);
  every('Find y. Type only', 3 + 1);
  every('Find the real part of {m:(1+2i)^2}', power(c(1, 2), 2).re);
  every('Find the imaginary part of {m:frac(3+2i, 1-i)}', div(c(3, 2), c(1, -1)).im);
  every('Find {m:z*z^("*")}', mul(c(1, Math.sqrt(3)), conj(c(1, Math.sqrt(3)))).re);
  every('Find {m:"Im"~(z_1^2)}', power(c(3, 2), 2).im);
  every('has discriminant', (-4) ** 2 - 4 * 1 * 13);
  every('Work out the discriminant', (-2) ** 2 - 4 * 1 * 5);
  every('How many real solutions does {m:x^2=-4}', 0);
  // "(3 + ai)(1 - 2i) is real": the imaginary part is zero for the key
  const [a] = number('{m:(3+ai)(1-2i)} is real');
  assert.ok(near(mul(c(3, a), c(1, -2)).im, 0));
  // "(2 + bi)/(1 + i) is purely imaginary": the real part is zero for the key
  const [b] = number('is purely imaginary');
  assert.ok(near(div(c(2, b), c(1, 1)).re, 0));
});

test('the algebra and surd questions in the warm-up and recap have the right keys', () => {
  const key = (fragment) => find(fragment).keys;
  const asFunction = (text) => Function('x', `return ${text.replace(/sqrt(\d+)/g, 'sqrt($1)').replace(/(\d|\))(?=[a-z(])/g, '$1*').replace(/sqrt/g, 'Math.sqrt').replace(/\^/g, '**')};`);
  for (const k of key('Expand and simplify {m:(x+3)(x-3)}')) assert.ok([-2, 0.5, 3, 7].every((x) => near(asFunction(k)(x), (x + 3) * (x - 3))), k);
  for (const k of key('Expand and simplify {m:(2x-1)(x+4)}')) assert.ok([-2, 0.5, 3, 7].every((x) => near(asFunction(k)(x), (2 * x - 1) * (x + 4))), k);
  for (const k of key('Write {m:sqrt(50)}')) assert.ok(near(asFunction(k)(0), Math.sqrt(50)), k);
  for (const k of key('Rationalise the denominator')) assert.ok(near(asFunction(k)(0), 1 / (1 + Math.SQRT2)), k);
});

test('every accepted answer is accepted by the checker, in the mode the question names', () => {
  assert.ok(typed.length >= 55, `the page has ${typed.length} typed questions`);
  const rejected = [];
  for (const question of typed) for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(`[${question.mode}] ${key}`);
  assert.deepEqual(rejected, []);
});

test('no wrong answer with its own message is also a right answer, and every message has a written answer to match', () => {
  const clashes = [];
  let withMessages = 0;
  for (const question of typed) {
    if (question.wrongs.length > 0) withMessages += 1;
    for (const wrong of question.wrongs) if (matches(wrong, question.keys, question.mode)) clashes.push(`[${question.mode}] "${wrong}" is a right answer for ${question.keys.join(' ; ')}`);
  }
  assert.deepEqual(clashes, []);
  assert.ok(withMessages >= typed.length - 3, `${withMessages} of ${typed.length} typed questions have wrong-answer messages`);
});

test('every wrong-answer message of a complex question is readable as a complex answer', () => {
  const unreadable = [];
  for (const question of typed.filter((q) => q.mode === 'complex')) {
    for (const wrong of question.wrongs) if (!readComplexAnswer(wrong).ok) unreadable.push(wrong);
  }
  assert.deepEqual(unreadable, []);
});

test('every question has hints and a worked solution, and every multiple-choice question has one right option and a reason for each other option', () => {
  const problems = [];
  for (const question of QUESTIONS) {
    const name = question.text.replace(/<[^>]+>/g, '').slice(0, 50);
    if (question.ladderSteps < 2) problems.push(`${name}: fewer than two hints`);
    if (!/<div class="solution">/.test(question.block)) problems.push(`${name}: no solution`);
    if (question.type === 'mc') {
      const options = question.block.match(/<li data-correct>/g) ?? [];
      const reasons = question.block.match(/<li data-why="[^"]+">/g) ?? [];
      if (options.length !== 1) problems.push(`${name}: ${options.length} right options`);
      if (reasons.length < 2) problems.push(`${name}: fewer than two reasons`);
    }
  }
  assert.deepEqual(problems, []);
});

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 60, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 8);
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from the answer back to the number', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  const examQuestions = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0].match(/<div class="q"/g) ?? [];
  assert.ok(examQuestions.length >= 10, `${examQuestions.length} exam-style parts`);
  assert.ok((SOURCE.match(/<ul class="markscheme">/g) ?? []).length >= 10);
  assert.ok((SOURCE.match(/<div class="q" data-answers="[^"]*" data-mode="complex"/g) ?? []).length >= 40, 'most questions are in complex mode');
});

test('every numbered lesson has a Key idea, a worked example and a "Now you finish it" example, and they run 1, 2, 3 ...', () => {
  const numbers = [...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]);
  assert.deepEqual(numbers, ['1', '2', '3', '4', '5', '6', '7']);
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const heading = /<h2>(\d+\.\s[\s\S]*?)<\/h2>/.exec(chunk)?.[1];
    if (!heading) continue;
    assert.match(chunk, /class="key"/, `${heading}: Key idea`);
    assert.match(chunk, /class="worked"/, `${heading}: worked example`);
    assert.match(chunk, /class="worked faded"/, `${heading}: faded example`);
  }
});

test('the page says which exam boards need it and what to do about calculators, and links nowhere outside the site', () => {
  assert.match(SOURCE, /Which exam boards need this\?<\/b> Every board: AQA, Edexcel, OCR A and OCR MEI/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script/);
});

test('the first Key box links the A-level topics the page builds on, and each exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]), ['../a-level/quadratics.html', '../a-level/indices-surds.html']);
});

test('a How to type box comes before the first complex question, and every "Type it like" example is kept on one line', () => {
  const howToType = SOURCE.indexOf('How to type a complex number');
  const firstComplexQuestion = SOURCE.indexOf('data-mode="complex"');
  assert.ok(howToType > 0 && howToType < firstComplexQuestion, 'the box sits before the first complex question');
  for (const rule of ['2i/3', '(2/3)i', '2sqrt(3)i', 'sqrt(']) assert.ok(SOURCE.slice(howToType, firstComplexQuestion).includes(rule), rule);
  assert.doesNotMatch(SOURCE, /Type it like (?!<span class="typed">)/);
});

test('an answer with a fraction or a root in it shows an example of the same shape', () => {
  for (const question of QUESTIONS.filter((q) => q.mode === 'complex')) {
    const example = /Type it like <span class="typed">([^<]*)<\/span>/.exec(question.text)?.[1];
    if (!example) continue;
    const key = question.keys[0];
    if (key.includes('/')) assert.ok(example.includes('/'), `${key}: example ${example} shows a fraction`);
    if (key.includes('sqrt')) assert.ok(example.includes('sqrt'), `${key}: example ${example} shows a root`);
  }
});

test('the "How to type a complex number" box is a bulleted list of short rules', () => {
  const box = /<div class="key" id="how-to-type">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  const items = box.match(/<li>/g) ?? [];
  assert.ok(items.length >= 5 && items.length <= 8, `${items.length} bullets`);
  assert.match(box, /<ul>[\s\S]*<\/ul>/);
  assert.ok(box.replace(/<[^>]+>/g, '').length < 800, 'a short box');
});
