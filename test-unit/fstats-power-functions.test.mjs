// The Size and power functions topic page (src/pages/courses/further-statistics/power-functions.html): every answer
// key, wrong-answer value, faded blank and printed number is recomputed here, never read back from the page. Every
// binomial and Poisson probability comes from the engine (scripts/fstats-distributions.mjs); a power function that is a
// short formula is checked against the engine too, and its typed forms with the value-mode checker. The checks of
// docs/course-lessons.md that bite hardest on this page are made: no key printed before it is asked, no evaluated
// number in a ladder, every letter in the letters paragraph, hypotheses in every solution that sets a test, a
// critical-region edge at least 0.0005 from the level, one mark-scheme line per mark, keys away from a rounding boundary
// and with no trailing zero, and no context or data borrowed from another Further Statistics page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, NULL_PROBABILITY, TEST_A, TEST_B, powerOf, HIVE_TEST, HIVE_VALUES, COASTGUARD_NULL_MEAN, COASTGUARD_LARGEST_REJECTED, coastguardPower, HALF_POWER_MEAN } from '../src/book/fstats/figures/power-functions.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/power-functions.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/power-functions.mjs';
import { TOPICS } from '../src/book/fstats/topics.mjs';
import { binomialCdf, binomialPmf, poissonCdf } from '../scripts/fstats-distributions.mjs';
import { matches } from '../public/js/book-answer.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { barsOf, hatchedValuesOf, isClose } from '../test/support/fstats-figure-readings.mjs';

const root = join(import.meta.dirname, '..');
const pageFolder = join(root, 'src', 'pages', 'courses', 'further-statistics');
const page = readFileSync(join(pageFolder, 'power-functions.html'), 'utf8');

// ---- independent tools -----------------------------------------------------------------------------------------------
const dp = (value, places) => String(Number(value.toFixed(places)));
const near = (a, b, tolerance = 1e-9) => Math.abs(a - b) < tolerance;
const binomialUpper = (n, p, from) => 1 - binomialCdf(from - 1, n, p);
const poissonUpper = (lambda, from) => 1 - poissonCdf(from - 1, lambda);
/** The smallest c with P(X >= c) at most the level. */
const upperEdge = (tail, level = 0.05) => { for (let c = 0; c < 80; c += 1) if (tail(c) <= level) return c; return Number.NaN; };
/** The largest c with P(X <= c) at most the level. */
const lowerEdge = (cdf, level = 0.05) => { let c = -1; while (cdf(c + 1) <= level) c += 1; return c; };

// ---- the questions ------------------------------------------------------------------------------------------------
const questions = page.split(/(?=<div class="q[" ])/).slice(1).map((block) => {
  const opening = block.slice(0, block.indexOf('>') + 1);
  const answers = /data-answers="([^"]*)"/.exec(opening)?.[1];
  return {
    block,
    opening,
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)[1],
    keys: answers === undefined ? null : answers.split(';'),
    mode: /data-mode="([^"]*)"/.exec(opening)?.[1],
    wrongs: [...block.matchAll(/data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';')),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]),
    solution: /<div class="solution">([\s\S]*?)<\/div>/.exec(block)?.[1] ?? '',
  };
});
const typed = questions.filter((q) => q.keys !== null);

/** A power function typed as an expression in p, checked against the engine at several values of p. */
const binomialPowerAt = (n, region) => (p) => region.reduce((sum, x) => sum + binomialPmf(x, n, p), 0);
const archerPower = binomialPowerAt(6, [5, 6]);
const badmintonPower = binomialPowerAt(12, [10, 11, 12]);
const warmUpTail = binomialPowerAt(8, [0, 1]);
const bellPower = binomialPowerAt(7, [6, 7]);

const CASES = [
  // warm-up and recap
  { q: 'B(10, 0.35)', keys: [dp(binomialUpper(10, 0.35, 6), 4)], wrongs: roundedWrongForms(binomialUpper(10, 0.35, 7)), places: 4, value: binomialUpper(10, 0.35, 6) },
  { q: '"Po"(5.5)', keys: [dp(poissonCdf(3, 5.5), 4)], wrongs: roundedWrongForms(poissonCdf(2, 5.5)), places: 4, value: poissonCdf(3, 5.5) },
  { q: 'B(8, p)', keys: ['(1-p)^8+8p(1-p)^7', '8p(1-p)^7+(1-p)^8'], wrongs: ['(1-p)^8+p(1-p)^7'], formula: warmUpTail },
  { q: 'lambda=6}', keys: [dp(poissonUpper(6, 12), 4)], wrongs: roundedWrongForms(poissonUpper(6, 13)), places: 4, value: poissonUpper(6, 12) },
  // lesson 1
  { q: 'A dentist', keys: [dp(binomialCdf(3, 24, 0.3), 4)], wrongs: roundedWrongForms(binomialCdf(2, 24, 0.3)), places: 4, value: binomialCdf(3, 24, 0.3) },
  { q: 'A climbing wall', keys: [dp(poissonUpper(2.8, 7), 4)], wrongs: roundedWrongForms(poissonUpper(2.8, 8)), places: 4, value: poissonUpper(2.8, 7) },
  { q: 'A cherry farm', keys: [dp(binomialUpper(25, 0.2, 9), 4)], wrongs: [...roundedWrongForms(binomialUpper(25, 0.2, 10)), ...roundedWrongForms(binomialUpper(25, 0.2, 8))], places: 4, value: binomialUpper(25, 0.2, 9) },
  // lesson 2
  { q: 'A bowls player', keys: ['6p^5(1-p)+p^6', '6p^5-5p^6', 'p^6+6p^5(1-p)'], wrongs: ['6p^5(1-p)', 'p^6'], formula: archerPower },
  { q: 'phone repair shop', keys: [dp(binomialUpper(20, 0.35, 7), 4)], wrongs: [...roundedWrongForms(binomialUpper(20, 0.15, 7)), ...roundedWrongForms(binomialCdf(6, 20, 0.35))], places: 4, value: binomialUpper(20, 0.35, 7) },
  { q: 'A lighthouse has 7 bulbs', keys: [dp(1 - 0.8 ** 7, 4)], wrongs: [...roundedWrongForms(1 - 0.95 ** 7), ...roundedWrongForms(0.8 ** 7)], places: 4, value: 1 - 0.8 ** 7 },
  // lesson 3
  { q: 'A tyre fitter', keys: [dp(0.9 ** 12, 4)], wrongs: [...roundedWrongForms(0.75 ** 12), ...roundedWrongForms(1 - 0.9 ** 12)], places: 4, value: 0.9 ** 12 },
  // lesson 4
  { q: 'Test F counts', keys: [dp(poissonUpper(13.5, 13), 4)], wrongs: [...roundedWrongForms(poissonUpper(13.5, 14)), ...roundedWrongForms(poissonUpper(4.5, 13))], places: 4, value: poissonUpper(13.5, 13) },
  { q: 'test E counts', keys: [dp(poissonUpper(4.5, 6), 4)], wrongs: [...roundedWrongForms(poissonUpper(4.5, 7)), ...roundedWrongForms(poissonCdf(5, 4.5))], places: 4, value: poissonUpper(4.5, 6) },
  // flip it
  { q: 'frac(lambda^3, 6))}. Its critical region', keys: ['4'], wrongs: ['3'] },
  { q: 'p=0.45}', keys: [dp(binomialCdf(1, 9, 0.45), 4)], wrongs: roundedWrongForms(binomialPmf(0, 9, 0.45)), places: 4, value: binomialCdf(1, 9, 0.45) },
  { q: 'A zip wire operator', keys: [dp(binomialUpper(15, 0.01, 2), 4)], wrongs: [...roundedWrongForms(binomialUpper(15, 0.01, 1)), ...roundedWrongForms(binomialUpper(15, 0.01, 3))], places: 4, value: binomialUpper(15, 0.01, 2) },
  // mixed review
  { q: 'sea-swimming club', keys: [dp(poissonCdf(5, 11), 4)], wrongs: [...roundedWrongForms(poissonCdf(4, 11)), ...roundedWrongForms(poissonCdf(6, 11))], places: 4, value: poissonCdf(5, 11) },
  { q: 'A bell foundry', keys: ['7p^6(1-p)+p^7', '7p^6-6p^7', 'p^7+7p^6(1-p)'], wrongs: ['7p^6(1-p)'], formula: bellPower },
  { q: 'planetarium', keys: [dp(poissonUpper(7, 8), 4)], wrongs: [...roundedWrongForms(poissonUpper(7, 7)), ...roundedWrongForms(poissonCdf(7, 7))], places: 4, value: poissonUpper(7, 8) },
  // exam style
  { q: '(a)</b> [2 marks] Find the critical region, as its smallest count', keys: ['9'], wrongs: ['8'] },
  { q: 'Write down the size of the test', keys: [dp(binomialUpper(15, 0.35, 9), 4)], wrongs: ['0.05'], places: 4, value: binomialUpper(15, 0.35, 9) },
  { q: 'nest is raided is 0.6', keys: [dp(binomialUpper(15, 0.6, 9), 4)], wrongs: [...roundedWrongForms(binomialUpper(15, 0.6, 8)), ...roundedWrongForms(binomialCdf(8, 15, 0.6))], places: 4, value: binomialUpper(15, 0.6, 9) },
  { q: 'true mean is 4.5 call-outs', keys: [dp(poissonUpper(4.5, 3), 4)], wrongs: [...roundedWrongForms(poissonUpper(4.5, 2)), ...roundedWrongForms(poissonCdf(2, 4.5))], places: 4, value: poissonUpper(4.5, 3) },
  { q: 'size of test K, as an exact fraction', keys: ['79/4096', String(79 / 4096)], wrongs: roundedWrongForms(66 / 4096, { fraction: '33/2048' }) },
  { q: 'power function of test K', keys: ['66p^10(1-p)^2+12p^11(1-p)+p^12', 'p^12+12p^11(1-p)+66p^10(1-p)^2'], wrongs: ['12p^11(1-p)+p^12'], formula: badmintonPower },
  { q: 'power of test K if', keys: [dp(badmintonPower(0.75), 4)], wrongs: [...roundedWrongForms(binomialUpper(12, 0.75, 11)), ...roundedWrongForms(1 - badmintonPower(0.75))], places: 4, value: badmintonPower(0.75) },
  { q: 'Find the size of the test. Type', keys: [dp(binomialUpper(10, 0.05, 2), 4)], wrongs: roundedWrongForms(binomialUpper(10, 0.05, 1)), places: 4, value: binomialUpper(10, 0.05, 2) },
  { q: '30% of the fuses', keys: [dp(binomialUpper(10, 0.3, 2), 4)], wrongs: roundedWrongForms(1 - 0.7 ** 10), places: 4, value: binomialUpper(10, 0.3, 2) },
];

const questionsFor = (testCase) => typed.filter((q) => q.text.includes(testCase.q));
// the optional "Push it!" questions have their own table, in fstats-push-it.test.mjs: the table here is for the taught questions
const taught = typed.filter((q) => !isInPushIt(page, q.block));
test('every typed-answer question on the page has a recomputed case, and every case is on the page, in page order', () => {
  assert.equal(CASES.length, taught.length, `${taught.length} typed questions on the page`);
  for (const testCase of CASES) assert.equal(questionsFor(testCase).length, 1, `"${testCase.q.slice(0, 60)}" should match exactly one typed question`);
  assert.deepEqual(CASES.map((testCase) => questionsFor(testCase)[0]), taught, 'the cases are in page order');
});

for (const testCase of CASES) {
  test(`key, wrong answers and solution of: ${testCase.q.slice(0, 70)}`, () => {
    const question = questionsFor(testCase)[0];
    assert.deepEqual(question.keys, testCase.keys, 'the keys');
    assert.deepEqual(question.wrongs, testCase.wrongs, 'the wrong-answer values');
    if (testCase.places) assert.ok(Math.abs((Math.abs(testCase.value) * 10 ** testCase.places) % 1 - 0.5) > 0.1, `${testCase.value} is near a rounding boundary`);
    for (const key of question.keys) assert.ok(matches(key, question.keys, question.mode), `key ${key} is accepted`);
    for (const wrong of question.wrongs) {
      assert.ok(!matches(wrong, question.keys, question.mode), `wrong ${wrong} is not accepted as right`);
      assert.ok(matches(wrong, question.wrongs, question.mode), `wrong ${wrong} is caught by its message`);
    }
    if (question.markscheme.length > 0) assert.ok(question.markscheme.at(-1).includes(question.keys[0]), 'the last mark names the answer');
    if (testCase.formula) {
      // every accepted form is the engine's power function, and every slip is not
      for (const p of [0.15, 0.4, 0.75]) {
        const [first] = question.keys;
        const written = first.replace(/p\(/g, 'p*(').replace(/(\d)p/g, '$1*p').replace(/\)p/g, ')*p').replace(/(\d)\(/g, '$1*(').replace(/\^/g, '**').replace(/p/g, `(${p})`);
        assert.ok(near(Function(`return ${written}`)(), testCase.formula(p)), `${first} at p = ${p}`);
      }
      assert.ok(question.solution.includes(question.keys[0]) || question.solution.includes(question.keys[1]), 'the solution gives the key');
    } else {
      assert.ok(question.solution.includes(question.keys[0].replace(/^-/, '')), 'the solution gives the key');
    }
    assert.doesNotMatch(question.keys[0], /\.\d*0$/, `the key ${question.keys[0]} has a trailing zero`);
  });
}

test('the critical regions are right, and no edge probability is within 0.0005 of the level', () => {
  const upper = [
    ['florist, B(20, 0.1)', (c) => binomialUpper(20, 0.1, c), 5],
    ['kayak hire, Po(5)', (c) => poissonUpper(5, c), 10],
    ['cycle shop, Po(0.8)', (c) => poissonUpper(0.8, c), 3],
    ['climbing wall, Po(2.8)', (c) => poissonUpper(2.8, c), 7],
    ['beekeeper, B(5, 0.25)', (c) => binomialUpper(5, 0.25, c), 4],
    ['bowls, B(6, 0.4)', (c) => binomialUpper(6, 0.4, c), 5],
    ['repair shop, B(20, 0.15)', (c) => binomialUpper(20, 0.15, c), 7],
    ['cookery test A, B(10, 0.2)', (c) => binomialUpper(10, 0.2, c), 5],
    ['cookery test B, B(20, 0.2)', (c) => binomialUpper(20, 0.2, c), 8],
    ['observatory test E, Po(2.5)', (c) => poissonUpper(2.5, c), 6],
    ['observatory test F, Po(7.5)', (c) => poissonUpper(7.5, c), 13],
    ['nests, B(15, 0.35)', (c) => binomialUpper(15, 0.35, c), 9],
    ['cherry farm, B(25, 0.2)', (c) => binomialUpper(25, 0.2, c), 9],
    ['zip wire, B(15, 0.01)', (c) => binomialUpper(15, 0.01, c), 2],
    ['planetarium, Po(3.5)', (c) => poissonUpper(3.5, c), 8],
    ['badminton test K, B(12, 0.5)', (c) => binomialUpper(12, 0.5, c), 10],
  ];
  for (const [name, tail, edge] of upper) {
    assert.equal(upperEdge(tail), edge, name);
    assert.ok(0.05 - tail(edge) >= 0.0005 && tail(edge - 1) - 0.05 >= 0.0005, `${name}: an edge probability is within 0.0005 of the level`);
  }
  const lower = [
    ['vet line, Po(7)', (c) => poissonCdf(c, 7), 2],
    ['dentist, B(24, 0.3)', (c) => binomialCdf(c, 24, 0.3), 3],
    ['coastguard, Po(5)', (c) => poissonCdf(c, 5), 1],
    ['tyre fitter, B(12, 0.25)', (c) => binomialCdf(c, 12, 0.25), 0],
    ['glass test C, B(10, 0.3)', (c) => binomialCdf(c, 10, 0.3), 0],
    ['glass test D, B(15, 0.3)', (c) => binomialCdf(c, 15, 0.3), 1],
    ['flip, Po(6.8)', (c) => poissonCdf(c, 6.8), 2],
    ['flip, B(9, 0.45)', (c) => binomialCdf(c, 9, 0.45), 1],
    ['sea-swimming club, Po(11)', (c) => poissonCdf(c, 11), 5],
  ];
  for (const [name, cdf, edge] of lower) {
    assert.equal(lowerEdge(cdf), edge, name);
    assert.ok(0.05 - cdf(edge) >= 0.0005 && cdf(edge + 1) - 0.05 >= 0.0005, `${name}: an edge probability is within 0.0005 of the level`);
  }
  // the flip example of B(8, p) with H0 p = 0.04 and the bolts of B(10, p): regions given, sizes printed
  assert.ok(binomialUpper(8, 0.04, 2) <= 0.05);
});

test('the numbers printed in the lessons and worked examples are the recomputed ones', () => {
  const at4 = (value) => value.toFixed(4);
  // lesson 1
  assert.deepEqual([binomialUpper(20, 0.1, 5), binomialUpper(20, 0.1, 4), poissonCdf(2, 7), poissonCdf(3, 7), poissonUpper(5, 10)].map(at4), ['0.0432', '0.1330', '0.0296', '0.0818', '0.0318']);
  // lesson 2
  assert.deepEqual([binomialUpper(20, 0.2, 5), binomialUpper(20, 0.3, 5)].map(at4), ['0.3704', '0.7625']);
  const beekeeper = (p) => 5 * p ** 4 - 4 * p ** 5;
  for (const p of [0.25, 0.5, 0.6, 0.75]) assert.ok(near(beekeeper(p), binomialUpper(5, p, 4)), `the beekeeper's formula at ${p}`);
  assert.equal(beekeeper(0.25), 0.015625);
  assert.equal(binomialUpper(5, 0.25, 3).toFixed(4), '0.1035');
  const coastguard = (lambda) => Math.exp(-lambda) * (1 + lambda);
  for (const lambda of [1, 2, 3, 4, 5, 1.6, 1.7]) assert.ok(near(coastguard(lambda), poissonCdf(1, lambda)), `the coastguard's formula at ${lambda}`);
  assert.deepEqual([6 * Math.exp(-5), poissonCdf(2, 5)].map(at4), ['0.0404', '0.1247']);
  assert.ok(near(beekeeper(0.5), 0.1875) && near(5 * 0.5 ** 4, 0.3125));
  // lesson 3
  assert.deepEqual([1, 2, 3, 4, 5].map((lambda) => at4(coastguard(lambda))), ['0.7358', '0.4060', '0.1991', '0.0916', '0.0404']);
  assert.deepEqual([coastguard(1.6), coastguard(1.7)].map(at4), ['0.5249', '0.4932']);
  assert.ok(coastguard(1.6) >= 0.5 && coastguard(1.7) < 0.5);
  assert.equal(at4(beekeeper(0.75)), '0.6328');
  assert.deepEqual([beekeeper(0.6), beekeeper(0.7)].map((v) => v.toFixed(3)), ['0.337', '0.528']);
  assert.ok(beekeeper(0.6) < 0.5 && beekeeper(0.7) >= 0.5);
  // lesson 4
  assert.deepEqual([binomialUpper(10, 0.2, 5), binomialUpper(20, 0.2, 8)].map(at4), ['0.0328', '0.0321']);
  assert.deepEqual([0.35, 0.5].flatMap((p) => [binomialUpper(10, p, 5), binomialUpper(20, p, 8)]).map(at4), ['0.2485', '0.3990', '0.6230', '0.8684']);
  for (const p of [0.3, 0.35, 0.5, 0.7, 0.9]) assert.ok(binomialUpper(20, p, 8) > binomialUpper(10, p, 5), `test B is more powerful at ${p}`);
  assert.deepEqual([binomialCdf(0, 10, 0.3), binomialCdf(1, 15, 0.3), binomialCdf(0, 10, 0.1), binomialCdf(1, 15, 0.1)].map(at4), ['0.0282', '0.0353', '0.3487', '0.5490']);
  assert.deepEqual([binomialCdf(0, 10, 0.2), binomialCdf(1, 15, 0.2)].map(at4), ['0.1074', '0.1671']);
  assert.deepEqual([poissonUpper(2.5, 6), poissonUpper(7.5, 13)].map(at4), ['0.0420', '0.0427']);
  for (const lambda of [2.6, 3, 4, 6]) assert.ok(poissonUpper(3 * lambda, 13) > poissonUpper(lambda, 6), `test F is more powerful at ${lambda}`);
  // flip it
  assert.equal(at4(binomialUpper(8, 0.04, 2)), '0.0381');
  assert.equal(at4(poissonCdf(2, 6.8)), '0.0344');
  assert.ok(near(binomialUpper(7, 0.5, 6), 0.0625));
  // spot the mistake and the exam
  assert.equal((1 - 0.8 ** 6).toFixed(3), '0.738');
  assert.equal((1 - 0.5 ** 6).toFixed(3), '0.984');
  assert.deepEqual([binomialUpper(15, 0.35, 9), binomialUpper(15, 0.35, 8), poissonUpper(0.8, 3), poissonUpper(0.8, 2)].map(at4), ['0.0422', '0.1132', '0.0474', '0.1912']);
  assert.ok(near(binomialUpper(12, 0.5, 12), 1 / 4096) && binomialUpper(12, 0.75, 12).toFixed(4) === '0.0317');
  assert.ok(near(binomialUpper(12, 0.5, 10), 79 / 4096) && near(binomialPmf(10, 12, 0.5), 66 / 4096) && 0.0161 === Number((66 / 4096).toFixed(4)));
  // the cycle shop's power function 1 - e^(-lambda)(1 + lambda + lambda^2/2) is the engine's P(X >= 3)
  for (const lambda of [0.8, 2, 3.5, 4.5]) assert.ok(near(1 - Math.exp(-lambda) * (1 + lambda + lambda ** 2 / 2), poissonUpper(lambda, 3)), `the cycle shop's formula at ${lambda}`);
  assert.equal(at4(1 - Math.exp(-4.5) * (1 + 4.5 + 4.5 ** 2 / 2)), '0.8264');
});

test('the faded blanks are recomputed, and none has a trailing zero', () => {
  const blanks = [...page.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((m) => m[1]);
  const expected = ['9', dp(5 * 0.5 ** 4, 6), dp(binomialUpper(5, 0.5, 4), 6), dp(binomialUpper(5, 0.6, 4), 3), dp(binomialUpper(5, 0.7, 4), 3), '0.7', dp(binomialCdf(0, 10, 0.2), 4), dp(binomialCdf(1, 15, 0.2), 4), '6', dp(binomialUpper(7, 0.5, 6), 6)];
  assert.deepEqual(blanks, expected);
  for (const value of blanks) assert.doesNotMatch(value, /\.\d*0$/, `the blank ${value} has a trailing zero`);
});

test('every question that sets a test states its hypotheses in the solution, and every worked test names both', () => {
  let checked = 0;
  for (const q of typed) {
    if (!/\{m:H_0\}: \{m:(?:p|lambda)=/.test(q.text)) continue;
    assert.match(q.solution, /\{m:H_0\}: \{m:(?:p|lambda)=[^}]*\} and \{m:H_1\}: \{m:(?:p|lambda)[<>]/, `no hypotheses in the solution of: ${q.text.slice(0, 60)}`);
    checked += 1;
  }
  assert.ok(checked >= 8, `${checked} test questions checked`);
  const workedTests = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/div>/g)].map((m) => m[0]).filter((block) => /\{m:H_0\}: \{m:(?:p|lambda)=/.test(block));
  assert.ok(workedTests.length >= 7, `${workedTests.length} worked tests`);
  for (const block of workedTests) assert.match(block, /\{m:H_1\}: \{m:(?:p|lambda)[<>]/, 'a worked test states both hypotheses');
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\baccept(?:ed|s)? (?:H|the null)/i);
});

test('the exam questions: four questions, the part marks add up to the totals, one mark-scheme line per mark', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  const headings = [...page.matchAll(/<h3>Question \d \((\d+) marks\)<\/h3>/g)].map((m) => Number(m[1]));
  assert.deepEqual(headings, [6, 6, 7, 5]);
  const totals = [];
  let current = -1;
  for (const piece of page.split(/(?=<h3>Question \d)|(?=<div class="q[" ])/)) {
    if (piece.startsWith('<h3>Question')) { totals.push(0); current += 1; } else if (current >= 0) totals[current] += Number(/data-marks="(\d+)"/.exec(piece.slice(0, piece.indexOf('>') + 1))?.[1] ?? 0);
  }
  assert.deepEqual(totals, headings);
  for (const q of marked) assert.match(q.text, /\[\d marks?\]/);
  for (const q of marked) for (const line of q.markscheme) assert.match(line, /^<b>(M1|A1|B1)<\/b>/, line.slice(0, 40));
  const examText = page.slice(page.indexOf('<h2>Exam style</h2>'), page.indexOf('<h2>Why it works</h2>'));
  assert.doesNotMatch(examText, /florist|vet|kayak|dentist|climbing|beekeeper|coastguard|bowls|repair shop|tyre|cookery|glass|observatory/i, 'no exam question repeats an earlier context');
});

test('no key is printed as data before it is asked, in a Key idea, the prose, an earlier worked example, the page facts or any other question of its set', () => {
  const strip = (html) => html
    .replace(/<div class="solution">[\s\S]*?<\/div>/g, ' ').replace(/<details class="check-line">[\s\S]*?<\/details>/g, ' ')
    .replace(/<ul class="wrong">[\s\S]*?<\/ul>/g, ' ').replace(/<ul class="markscheme">[\s\S]*?<\/ul>/g, ' ');
  const numberToken = (key) => new RegExp(`(?<![\\d.])${key.replace(/[.^/()-]/g, '\\$&')}(?![\\d]|\\.\\d)`);
  const sets = page.split(/(?=<section)/);
  for (const q of typed) {
    const key = q.keys[0].replace(/^-/, '');
    if (!/^[\d.]+$/.test(key)) continue;
    const at = page.indexOf(q.block);
    const earlier = strip(page.slice(0, at)).replace(/<[^>]+>/g, ' ');
    const otherQuestionsInSet = (sets.find((s) => s.includes(q.block)) ?? '').split(/(?=<div class="q[" ])/).slice(1).filter((b) => b !== q.block);
    const sameSet = strip(otherQuestionsInSet.map((b) => b.split(/\r?\n    <\/div>\r?\n/)[0]).join(' ')).replace(/<[^>]+>/g, ' ');
    const hits = [];
    if (numberToken(key).test(sameSet)) hits.push('another question of its set');
    const significant = key.replace(/^0*\.?0*/, '').replace('.', '').length >= 2;
    if (significant && numberToken(key).test(earlier)) hits.push('earlier text');
    if (significant && numberToken(key).test(JSON.stringify(TOPIC_EXTRAS.facts))) hits.push('the page facts');
    assert.deepEqual(hits, [], `${key} is printed in ${hits.join(' and ')} for "${q.text.slice(0, 55)}"`);
  }
});

test('no key equals a number printed in its own question, and no two questions share a key or a text', () => {
  for (const q of typed) {
    const key = q.keys[0].replace(/^-/, '');
    if (!/^[\d.]+$/.test(key)) continue;
    const given = q.text.replace(/<[^>]+>/g, ' ');
    assert.ok(!new RegExp(`(?<![\\d.])${key.replace('.', '\\.')}(?![\\d]|\\.\\d)`).test(given), `${key} is printed in: ${given.slice(0, 60)}`);
  }
  const texts = questions.map((q) => q.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  assert.equal(new Set(texts).size, texts.length, 'two questions have the same text');
  const firstKeys = typed.map((q) => q.keys[0]).filter((key) => key.replace(/^-?0*\.?0*/, '').replace('.', '').length >= 3);
  assert.equal(new Set(firstKeys).size, firstKeys.length, `a key is used twice: ${firstKeys.filter((key, i) => firstKeys.indexOf(key) !== i)}`);
});

test('no question reuses a worked or faded example\'s context, here or on any other Further Statistics page, and this page borrows no other page\'s context', () => {
  const questionText = questions.map((q) => q.text.replace(/<[^>]+>/g, ' ')).join(' | ');
  const ownExamples = [/florist|roses/i, /vet/i, /kayak/i, /beekeeper|hives?\b/i, /coastguard/i, /cookery/i, /glass-blower|vases?\b/i];
  for (const context of ownExamples) assert.doesNotMatch(questionText, context, String(context));
  const others = readdirSync(pageFolder).filter((name) => name.endsWith('.html') && name !== 'power-functions.html').map((name) => [name, readFileSync(join(pageFolder, name), 'utf8').replace(/<[^>]+>/g, ' ')]);
  const ownContexts = [/florist/i, /out-of-hours/i, /kayak/i, /beekeeper/i, /coastguard/i, /dentist/i, /climbing wall/i, /bowls player/i, /phone repair/i, /tyre fitter/i, /cookery school/i, /glass-blower/i, /observatory/i, /nature reserve/i, /lifeboat/i, /badminton player/i, /fuses/i];
  for (const context of ownContexts) {
    for (const [name, text] of others) assert.doesNotMatch(text, context, `${String(context)} is also on ${name}`);
  }
  // the data of the type-errors-power and hypothesis-poisson tests are not reused: no B(n, p) or Po(lambda) of theirs
  for (const name of ['type-errors-power.html', 'hypothesis-poisson.html']) {
    const other = readFileSync(join(pageFolder, name), 'utf8');
    const theirModels = new Set([...other.matchAll(/\{m:X sim (B\([^)]*\)|"Po"\([^)]*\))\}/g)].map((m) => m[1]));
    const questionModels = [...questionText.matchAll(/X sim (B\([^)]*\)|"Po"\([^)]*\))/g)].map((m) => m[1]);
    for (const model of questionModels) assert.ok(!theirModels.has(model), `${model} is also on ${name}`);
  }
});

test('every ladder says what to compute and with what, and prints no evaluated number', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((m) => m[1]);
  assert.equal(ladders.length, questions.length, 'every question has a ladder');
  assert.ok(questions.length >= 30);
  for (const ladder of ladders) {
    assert.doesNotMatch(ladder, /=\s*-?[\d.]+\s*\}/, `a ladder prints a result: ${ladder.slice(0, 90)}`);
    assert.doesNotMatch(ladder.replace(/<[^>]+>/g, ' '), /\d\.\d{2,}/, `a ladder prints a value: ${ladder.slice(0, 90)}`);
  }
});

test('every letter in the mathematics is in the letters paragraph, which opens with a number example', () => {
  const mathOf = [...page.matchAll(/\{md?:([^}]*)\}/g)].map((m) => m[1]);
  const words = /sqrt|frac|sim|lambda|nCr|"[^"]*"|\bP\b/g;
  const allowed = 'XxnpcHkeB';
  for (const maths of mathOf) {
    const letters = maths.replace(/"[^"]*"/g, '').replace(words, ' ').match(/(?<![A-Za-z])[A-Za-z](?![A-Za-z])/g) ?? [];
    for (const letter of letters) assert.ok(allowed.includes(letter), `{m:${maths}} uses the letter ${letter}`);
  }
  const lettersParagraph = /<p><b>The letters on this page\.<\/b>[\s\S]*?<\/p>/.exec(page)[0];
  for (const introduced of ['{m:H_0}', '{m:H_1}', '{m:X}', '{m:x}', '{m:n}', '{m:p}', '{m:lambda}', '{m:c}', '{m:k}', '{m:e}']) assert.ok(lettersParagraph.includes(introduced), `${introduced} is in the letters paragraph`);
  assert.ok(lettersParagraph.indexOf('For example') < lettersParagraph.indexOf('{m:H_0}'), 'a number example comes before the letters');
});

test('the board line, the roadmap and the sections follow the sheet, the board tags are the syllabus\'s, and the page makes no claim about an exam', () => {
  const topic = TOPICS.find((candidate) => candidate.id === 'power-functions');
  assert.deepEqual(topic.boards, ['edexcel-fs1']);
  const syllabus = readFileSync(join(root, 'docs', 'further-statistics-syllabus.md'), 'utf8');
  assert.match(syllabus, /`power-functions`[^\n]*\| edexcel-fs1 \| Edexcel FS1 8\.1 \|/, 'the syllabus lists Edexcel FS1 only');
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^Edexcel Further Statistics 1 only/);
  assert.match(page, /This page is for Edexcel Further Statistics 1 only\. AQA, OCR A and OCR MEI do not list size and power functions, so students of those boards can skip it\./);
  const lessons = [...page.matchAll(/<h2>(\d)\. ([\s\S]*?)<\/h2>/g)].map((m) => `${m[1]}. ${m[2]}`);
  assert.deepEqual(lessons, [
    '1. Size: the probability of a Type I error',
    '2. Power as a function of the true parameter',
    '3. Drawing and reading a power function',
    '4. Comparing two tests',
  ]);
  for (const heading of ['Where this is used at university', 'Spot the mistake', 'Exam style', 'Why it works', 'Common traps']) assert.ok(page.includes(`<h2>${heading}</h2>`), heading);
  assert.equal([...page.matchAll(/<h2>Flip it: from a power function&rsquo;s formula back to the critical region<\/h2>/g)].length, 1);
  assert.equal([...page.matchAll(/<h2>Check your knowledge: /g)].length, 6, 'a check set for each lesson, the flip it and the mixed review');
  assert.equal([...page.matchAll(/<b>Enough of /g)].length, 1, 'one "Enough of" box, for the formulas with p or lambda left as a letter');
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\b(examiners?|mark schemes? will|often asked|likely to be asked|always asked|appears? on the paper)\b/i);
  for (const slip of [/<b>Ana says:<\/b>/, /<b>Ben says:<\/b>/, /<b>Cal says:<\/b>/]) assert.match(page, slip);
});

test('the figure is drawn from its own numbers: two power curves, solid and dashed, for the two tests of lesson 4', () => {
  const svg = FIGURES['power-functions-two-tests']();
  assert.match(svg, /data-figure="densityCurve" data-curves="2"/);
  assert.equal(NULL_PROBABILITY, 0.2);
  assert.deepEqual([TEST_A, TEST_B], [{ trials: 10, smallestRejected: 5 }, { trials: 20, smallestRejected: 8 }]);
  for (const p of [0.2, 0.35, 0.5]) {
    assert.ok(near(powerOf(TEST_A)(p), binomialUpper(10, p, 5)) && near(powerOf(TEST_B)(p), binomialUpper(20, p, 8)));
  }
  const text = `${/<title[^>]*>([\s\S]*?)<\/title>/.exec(svg)[1]} ${/<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1]}`;
  assert.doesNotMatch(text, /\d\.\d/, 'the figure description prints no decimal');
  assert.equal([...page.matchAll(/\{fig:/g)].length, 6);
  assert.ok(page.indexOf('{fig:power-functions-two-tests}') > page.indexOf('<h2>4. Comparing') && page.indexOf('{fig:power-functions-two-tests}') < page.indexOf('<h2>Flip it'));
});

test('lesson 3 draws a rising and a falling power function, from the two tests of lesson 2', () => {
  assert.deepEqual([HIVE_TEST, HIVE_VALUES], [{ trials: 5, smallestRejected: 4 }, [0.25, 0.5, 0.75, 1]]);
  for (const p of [0, 0.25, 0.4, 0.75, 1]) assert.ok(near(powerOf(HIVE_TEST)(p), 5 * p ** 4 - 4 * p ** 5), `the page's formula at ${p}`);
  const rising = FIGURES['power-functions-rising']();
  assert.deepEqual([...rising.matchAll(/data-point-x="([^"]*)"/g)].map((m) => Number(m[1])), HIVE_VALUES);
  assert.deepEqual([...rising.matchAll(/data-point-y="([^"]*)"/g)].map((m) => Number(m[1]).toFixed(4)), ['0.0156', '0.1875', '0.6328', '1.0000'], 'the heights the page gives');
  assert.ok(COASTGUARD_NULL_MEAN === 5 && COASTGUARD_LARGEST_REJECTED === 1);
  for (const mean of [0.5, 1, 3, 5]) assert.ok(near(coastguardPower(mean), Math.exp(-mean) * (1 + mean)));
  assert.ok(near(coastguardPower(HALF_POWER_MEAN), 0.5) && HALF_POWER_MEAN > 1.6 && HALF_POWER_MEAN < 1.7, 'between the two means the page tries');
  const falling = FIGURES['power-functions-falling']();
  assert.match(falling, /data-reading-x="1\.6\d*" data-reading-y="0\.5"/);
  assert.match(falling, /data-band="x" data-from="0" data-to="1\.6/);
  for (const svg of [rising, falling]) assert.doesNotMatch(/<title[^>]*>([\s\S]*?)<\/title>[\s\S]*?<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg).slice(1).join(' '), /\d\.\d/, 'the words give no value');
  const placed = ['rising', 'falling'].map((name) => page.indexOf(`{fig:power-functions-${name}}`));
  assert.ok(placed[0] > page.indexOf('<h2>3. Drawing') && placed[0] < placed[1] && placed[1] < page.indexOf('<h2>Check your knowledge: drawing'));
});

test('the wording: never called a book, no banned word, plain ASCII with LF line endings', () => {
  const text = page.replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(text, /\bbook\b/i);
  assert.doesNotMatch(text, /\b(top|bottom)\b/i);
  assert.doesNotMatch(page, /\b(just|simply|easy|easily|obviously|clearly)\b/i);
  assert.doesNotMatch(text, /\b(next topic|next page|next lesson of the course|the following topic|later topic|previous topic)\b/i);
  for (const [name, source] of Object.entries({ topic: JSON.stringify(TOPIC_EXTRAS), glossary: JSON.stringify(GLOSSARY_ENTRIES) })) {
    assert.doesNotMatch(source, /\b(just|simply|easy|obviously|clearly)\b/i, name);
    assert.doesNotMatch(source, /\bbook\b/i, name);
  }
  for (const file of ['src/pages/courses/further-statistics/power-functions.html', 'src/book/fstats/topics/power-functions.mjs', 'src/book/fstats/glossary/power-functions.mjs', 'src/book/fstats/figures/power-functions.mjs', 'test-unit/fstats-power-functions.test.mjs', 'test/fstats-power-functions.spec.ts']) {
    const source = readFileSync(join(root, file), 'utf8');
    assert.doesNotMatch(source, /[^\x00-\x7f]/, `${file} is plain ASCII`);
    assert.doesNotMatch(source, /\r/, `${file} has LF line endings`);
  }
});

test('the university paragraph is 40 to 80 words, hedged, names no institution and has no link, and covers the sheet\'s fields', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College|Oxford|Cambridge/);
  assert.match(section, /\b(often|many|can|may)\b/);
  for (const field of [/theory of statistical inference/i, /most powerful/i, /experiment/i, /clinical trial/i]) assert.match(section, field);
  assert.doesNotMatch(section, /\b(every|all|always|never)\b/i, 'hedged: no universal claim');
});

test('the needs, the back links and the pages linked are the graph\'s, and every linked page is live', () => {
  const topic = TOPICS.find((candidate) => candidate.id === 'power-functions');
  assert.deepEqual(topic.needs, ['type-errors-power']);
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn), topic.needs);
  assert.equal(TOPICS.filter((candidate) => candidate.needs.includes('power-functions')).length, 0, 'no page builds on this one yet, so it names none');
  const linked = [...page.matchAll(/href="([a-z-]+)\.html/g)].map((m) => m[1]).filter((id) => id !== 'index');
  assert.deepEqual(linked, ['poisson', 'hypothesis-poisson', 'type-errors-power']);
  assert.match(page, /<a href="\.\.\/a-level-statistics\/binomial\.html">The binomial distribution<\/a>/, 'the binomial formula is taught on the A-level page');
  for (const id of linked) assert.ok(readdirSync(pageFolder).includes(`${id}.html`), `${id} is live`);
  assert.doesNotMatch(page, /\{term:(?!size-of-a-test\||power-function\||type-i-error\||actual-significance-level\||power-of-a-test\|)/);
});

test('the glossary terms are the sheet\'s, used on the page, and the borrowed terms are linked, not redefined', () => {
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), TOPIC_EXTRAS.words);
  assert.deepEqual(TOPIC_EXTRAS.words, ['size-of-a-test', 'power-function']);
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is linked on the page`);
  for (const entry of GLOSSARY_ENTRIES) {
    assert.ok(entry.def && entry.example && entry.watch && entry.flip, `${entry.id} is complete`);
    assert.equal(entry.strand, 'fs-testing');
  }
  for (const id of ['type-i-error', 'power-of-a-test', 'actual-significance-level']) {
    assert.ok(!GLOSSARY_ENTRIES.some((entry) => entry.id === id), `${id} is not defined again`);
    assert.ok(page.includes(`{term:${id}|`));
  }
  assert.ok(near(2 * 0.5 ** 7, 1 / 64), 'the size in the glossary example');
});

test('no question or option uses a {term:...}', () => {
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
});

test('the power at 0.65, 0.75 and 0.85 of the check question, and the beekeeper\'s power, come from the engine', () => {
  const sixTrials = (p) => binomialUpper(6, p, 5);
  assert.ok(sixTrials(0.65) < 0.6 && sixTrials(0.75) < 0.6 && sixTrials(0.85) >= 0.6);
  assert.deepEqual([sixTrials(0.75), sixTrials(0.85)].map((v) => v.toFixed(6)), ['0.533936', '0.776484']);
});

test('the three rose charts share one scale: equal probabilities are drawn at equal heights', () => {
  const readingsOf = (svg) => {
    const [tallest] = [...svg.matchAll(/<rect [^>]*data-p="([^"]*)"[^>]* height="([^"]*)"/g)].map((match) => [Number(match[1]), Number(match[2])]).sort((a, b) => b[0] - a[0]);
    return { heightOfOne: tallest[1] / tallest[0], marks: [...svg.matchAll(/ data-tick-y="([^"]*)"/g)].map((match) => match[1]) };
  };
  const [first, ...others] = [1, 2, 3].map((tenths) => readingsOf(FIGURES[`power-functions-roses-${tenths}`]()));
  assert.ok(first.marks.length > 0);
  for (const other of others) {
    assert.deepEqual(other.marks, first.marks);
    assert.ok(Math.abs(other.heightOfOne / first.heightOfOne - 1) < 1e-3);
  }
});

test('the rose test: the same critical region under three true probabilities', () => {
  [0.1, 0.2, 0.3].forEach((probability, i) => {
    const svg = FIGURES[`power-functions-roses-${i + 1}`]();
    const hatched = hatchedValuesOf(svg);
    assert.equal(hatched[0], 5);
    const inRegion = barsOf(svg).filter(([x]) => x >= 5).reduce((sum, [, height]) => sum + height, 0);
    assert.ok(isClose(inRegion, binomialUpper(20, probability, 5), 1e-4), `at ${probability}: ${inRegion}`);
  });
});
