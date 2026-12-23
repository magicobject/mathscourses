// The "Push it!" sections of the two statistics books, A-level Statistics and Further Statistics (decision, 23 Dec 2026:
// a topic's optional stretch section). The pattern is the Further Pure one (support/further-push-it.mjs):
//
// Each topic's own test (stats-<topic>.test.mjs, fstats-<topic>.test.mjs) keeps its table of the taught questions, and
// leaves the stretch questions out of that table with isInPushIt. Its house rules (words, letters, notation, what a
// clue may print) still read the whole page, the stretch questions included. The maths of the stretch questions is in
// stats-push-it.test.mjs and fstats-push-it.test.mjs: a table that works every answer and every slip out again, with
// the tools in this file, and never from the page's own working.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matches, questionOptions } from '../../public/js/book-answer.mjs';
import { courseFolder, pushItPages, pushItSection, plainText, realValue, integrate, gcd } from './further-push-it.mjs';

// ---------- distributions, written here from their definitions ----------
export const sum = (list) => list.reduce((total, value) => total + value, 0);
export const mean = (list) => sum(list) / list.length;
/** The variance of a list, with divisor n (or n - 1 when asked). */
export const variance = (list, divisor = list.length) => sum(list.map((value) => (value - mean(list)) ** 2)) / divisor;
export function choose(n, r) {
  if (r < 0 || r > n) return 0;
  let ways = 1;
  for (let i = 1; i <= r; i += 1) ways = (ways * (n - r + i)) / i;
  return Math.round(ways);
}
export const binomialPmf = (x, n, p) => choose(n, x) * p ** x * (1 - p) ** (n - x);
export const binomialCdf = (x, n, p) => { let total = 0; for (let i = 0; i <= x; i += 1) total += binomialPmf(i, n, p); return total; };
export const poissonPmf = (x, lambda) => { let term = Math.exp(-lambda); for (let i = 1; i <= x; i += 1) term *= lambda / i; return term; };
export const poissonCdf = (x, lambda) => { let total = 0; for (let i = 0; i <= x; i += 1) total += poissonPmf(i, lambda); return total; };
const normalDensity = (z) => Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);
/** P(Z <= z), by Simpson's rule on the density from 0. */
export const normalCdf = (z) => (Math.abs(z) > 12 ? (z > 0 ? 1 : 0) : 0.5 + integrate(normalDensity, 0, z, 4000));
/** A root of f between two ends where f changes sign. */
export function rootBetween(f, from, to) {
  let [low, high] = [from, to];
  assert.ok(f(low) * f(high) <= 0, 'a change of sign');
  for (let i = 0; i < 200; i += 1) { const middle = (low + high) / 2; if (f(low) * f(middle) <= 0) high = middle; else low = middle; }
  return (low + high) / 2;
}
/** The z with P(Z <= z) = p. */
export const normalInverse = (p) => rootBetween((z) => normalCdf(z) - p, -10, 10);
/** P(chi-squared with nu degrees of freedom <= x): nu = 1 and 2 from their formulae, then two degrees at a time. */
export function chiSquaredCdf(x, nu) {
  if (x <= 0) return 0;
  let degrees = nu % 2 === 1 ? 1 : 2;
  let total = degrees === 1 ? 2 * normalCdf(Math.sqrt(x)) - 1 : 1 - Math.exp(-x / 2);
  // the density of chi-squared with nu + 2 degrees, times 2: F(nu + 2) = F(nu) - 2 f(nu + 2)
  let step = degrees === 1 ? Math.sqrt((2 * x) / Math.PI) * Math.exp(-x / 2) : x * Math.exp(-x / 2) / 2;
  while (degrees < nu) { total -= step; degrees += 2; step *= x / degrees; }
  return total;
}
/** The x with P(chi-squared <= x) = p. */
export const chiSquaredInverse = (p, nu) => rootBetween((x) => chiSquaredCdf(x, nu) - p, 1e-9, 400);
/** The statistic X^2 of a table of observed counts against the expected counts of "no association". */
export function contingencyStatistic(rows) {
  const total = sum(rows.flat());
  const rowTotals = rows.map(sum);
  const columnTotals = rows[0].map((_, c) => sum(rows.map((row) => row[c])));
  return sum(rows.flatMap((row, r) => row.map((observed, c) => { const expected = (rowTotals[r] * columnTotals[c]) / total; return (observed - expected) ** 2 / expected; })));
}
export const fitStatistic = (observed, expected) => sum(observed.map((count, i) => (count - expected[i]) ** 2 / expected[i]));
/** Every order of a list. */
export function permutations(list) {
  if (list.length <= 1) return [list];
  return list.flatMap((item, i) => permutations([...list.slice(0, i), ...list.slice(i + 1)]).map((rest) => [item, ...rest]));
}
/** The product moment correlation coefficient of two lists. */
export function correlation(xs, ys) {
  const [mx, my] = [mean(xs), mean(ys)];
  const sxy = sum(xs.map((x, i) => (x - mx) * (ys[i] - my)));
  return sxy / Math.sqrt(sum(xs.map((x) => (x - mx) ** 2)) * sum(ys.map((y) => (y - my) ** 2)));
}
export const round = (value, places) => Number(value.toFixed(places));

// ---------- what a typed answer is compared with ----------
const same = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
const reads = (check) => { try { return check(); } catch { return false; } };
const decimal = (typed) => { if (!/^-?\d+(\.\d+)?$/.test(typed.trim())) throw new Error('not a decimal'); return Number(typed); };
/** The value rounded to a number of decimal places, typed as a decimal. */
export const toPlaces = (value, places) => ({ shown: value.toFixed(places), holds: (typed) => reads(() => same(decimal(typed), Number(value.toFixed(places)))) });
/** The value rounded to a number of significant figures, typed as a decimal. */
export const toFigures = (value, figures) => ({ shown: String(Number(value.toPrecision(figures))), holds: (typed) => reads(() => same(decimal(typed), Number(value.toPrecision(figures)))) });
/** An exact value: a whole number, an exact decimal or a fraction. */
export const exactly = (value) => ({ shown: String(value), holds: (typed) => reads(() => same(realValue(typed), value)) });
const fractionParts = (typed) => { const found = /^(-?\d+)\/(\d+)$/.exec(typed.trim()); if (!found) throw new Error('not a fraction'); return [Number(found[1]), Number(found[2])]; };
/** A fraction with that value, in its lowest terms. */
export const lowestTerms = (value) => ({ shown: `${value} as a fraction in lowest terms`, holds: (typed) => reads(() => { const [n, d] = fractionParts(typed); return same(n / d, value) && gcd(n, d) === 1; }) });
/** A fraction with that value that can still be simplified. */
export const notSimplified = (value) => ({ shown: `${value} as a fraction not in lowest terms`, holds: (typed) => reads(() => { const [n, d] = fractionParts(typed); return same(n / d, value) && gcd(n, d) > 1; }) });
/** A list of whole numbers or decimals in the order given, with commas between them. */
export const listOf = (values) => ({ shown: values.join(', '), holds: (typed) => reads(() => { const got = typed.split(',').map((part) => decimal(part)); return got.length === values.length && got.every((value, i) => same(value, values[i])); }) });
/** Two values, the smaller first, each rounded to a number of decimal places, with "and" between them. */
export const pairToPlaces = (values, places) => ({
  shown: values.map((value) => value.toFixed(places)).join(' and '),
  holds: (typed) => reads(() => { const got = typed.split(' and ').map((part) => decimal(part)); return got.length === 2 && got.every((value, i) => same(value, Number(values[i].toFixed(places)))); }),
});
/** Any one of several recomputed values (the calculator's route and the table's route, say). */
export const anyOf = (...choices) => ({ shown: choices.map((choice) => choice.shown).join(' or '), holds: (typed) => choices.some((choice) => choice.holds(typed)) });
/** Anything else: the test's own reading of the typed text. */
export const typedAs = (shown, holds) => ({ shown, holds: (typed) => reads(() => holds(typed)) });

/** A typed question: the fragment that finds it, its recomputed answer, and the slips, each [what is typed, what the slip gives]. */
export const typed = (find, key, slips) => ({ find, key, slips });
/** A multiple-choice question: the fragment that finds it, a fragment of the option proved right, and the proof (it throws when the maths disagrees). */
export const choice = (find, right, prove) => ({ find, right, prove });
export const near = (actual, expected, tolerance = 1e-9, what = '') => assert.ok(Math.abs(actual - expected) <= tolerance * Math.max(1, Math.abs(expected)), `${what} ${actual} should be ${expected}`);

// ---------- a book's pages against its table ----------
/**
 * Registers the tests of one book. `table` has an entry for each page: a function that returns the page's questions,
 * worked out again. `total` is the number of stretch questions in the book, and `single` names the pages with one.
 */
export function checkPushItBook({ course, book, table, total, single = [] }) {
  const folder = courseFolder(course);
  const pages = pushItPages(folder);
  const sectionOf = (id) => pushItSection(id, folder);

  test(`every ${book} "Push it!" section is in the table, and every entry names a page`, () => {
    assert.deepEqual(Object.keys(table).sort(), [...pages].sort());
    assert.equal(sum(pages.map((id) => sectionOf(id).questions.length)), total, `the book has ${total} "Push it!" questions`);
  });

  for (const id of pages) {
    const entriesFor = table[id];
    if (!entriesFor) continue;
    test(`${id}: every "Push it!" answer is the recomputed one, every wrong answer is its named slip, and the checker agrees`, () => {
      const { questions } = sectionOf(id);
      const entries = entriesFor();
      assert.equal(questions.length, single.includes(id) ? 1 : 2, 'the number of questions');
      assert.equal(entries.length, questions.length, 'every question has an entry');
      const covered = new Set();
      for (const entry of entries) {
        const found = questions.filter((question) => question.qtextSource.includes(entry.find) || question.plain.includes(entry.find));
        assert.equal(found.length, 1, `"${entry.find}" names one question (found ${found.length})`);
        const [question] = found;
        assert.ok(!covered.has(question), `"${entry.find}" is checked once`);
        covered.add(question);
        if (entry.prove) {
          assert.ok(question.isMultipleChoice, `${entry.find}: a multiple-choice question`);
          assert.equal(question.options.length, 3, `${entry.find}: three options`);
          assert.deepEqual(question.options.map((option) => option.isCorrect), [true, false, false], `${entry.find}: one right option, written first`);
          assert.ok(question.options[0].text.includes(entry.right), `${entry.find}: the right option is "${question.options[0].text}", and the maths says "${entry.right}"`);
          assert.equal(question.options.filter((option) => option.text.includes(entry.right)).length, 1, `${entry.find}: only one option says "${entry.right}"`);
          entry.prove(question);
          continue;
        }
        assert.ok(!question.isMultipleChoice && question.answers.length > 0, `${entry.find}: a typed question`);
        assert.ok(['value', 'exact'].includes(question.mode), `${entry.find}: the mode ${question.mode}`);
        const accepts = (text, list) => Boolean(matches(text, list, question.mode, '', questionOptions(question.dataset)));
        for (const key of question.answers) {
          assert.ok(entry.key.holds(key), `${entry.find}: the key "${key}" is not the recomputed answer (${entry.key.shown})`);
          assert.ok(accepts(key, question.answers), `${entry.find}: the key "${key}" is accepted by the checker`);
        }
        const claimed = new Set();
        for (const [text, slip] of entry.slips) {
          const wrong = question.wrongs.filter((candidate) => accepts(text, candidate.values));
          assert.equal(wrong.length, 1, `${entry.find}: one wrong-answer entry accepts the slip "${text}" (found ${wrong.length})`);
          assert.ok(!claimed.has(wrong[0]), `${entry.find}: one slip for the entry "${wrong[0].values.join(' | ')}"`);
          claimed.add(wrong[0]);
          for (const value of wrong[0].values) {
            assert.ok(slip.holds(value), `${entry.find}: "${value}" is not what its slip gives (${slip.shown})`);
            assert.ok(!entry.key.holds(value), `${entry.find}: the wrong answer "${value}" has the value of the key`);
            assert.ok(!accepts(value, question.answers), `${entry.find}: the wrong answer "${value}" is accepted as right`);
          }
        }
        assert.equal(claimed.size, question.wrongs.length, `${entry.find}: every wrong-answer entry has a recomputed slip`);
      }
    });
  }

  test(`every ${book} "Push it!" question has clues, messages and a worked solution, and nothing gives the answer away`, () => {
    for (const id of pages) {
      for (const question of sectionOf(id).questions) {
        const name = `${id}: ${question.plain.slice(0, 50)}`;
        assert.equal(question.hints.length, 2, `${name}: two clues`);
        assert.ok(plainText(question.solutionSource).length > 150, `${name}: a worked solution`);
        assert.ok(question.plain.length > 30, `${name}: a question`);
        if (question.isMultipleChoice) {
          for (const option of question.options.filter((candidate) => !candidate.isCorrect)) {
            assert.ok(option.why.length > 40, `${name}: a reason for "${option.text}"`);
            assert.doesNotMatch(option.why, /\{m:|[_^{}\\]|sqrt\(|frac\(|<[a-z]/, `${name}: the reason is plain words (it is shown as it is written)`);
          }
          // the solution ends by saying which option is right, in the option's own words
          assert.ok(plainText(question.solutionSource).toLowerCase().includes(question.options[0].text.replace(/[.]$/, '').toLowerCase()), `${name}: the solution names the right option`);
          continue;
        }
        assert.ok(question.wrongs.length >= 2, `${name}: at least two wrong answers with a message`);
        for (const wrong of question.wrongs) assert.ok(wrong.text.length >= 30, `${name}: a message for ${wrong.values[0]}`);
        // a clue or message never holds a key (a key of one to three characters is too short to tell)
        const squeeze = (text) => text.replace(/\s+/g, '');
        for (const text of [...question.hints, ...question.wrongs.map((wrong) => wrong.text)]) {
          for (const key of question.answers.filter((answer) => squeeze(answer).length >= 4)) assert.ok(!squeeze(text).includes(squeeze(key)), `${name}: a clue or message holds the key "${key}"`);
        }
        const wrongValues = question.wrongs.flatMap((wrong) => wrong.values);
        assert.equal(new Set(wrongValues).size, wrongValues.length, `${name}: no wrong value is listed twice`);
        // the question says how to write the answer
        assert.match(question.plain, /decimal places|significant figures|exact|whole number|simplest form|Type the number only|Type them in order|Type the two numbers/, `${name}: the question says how to write the answer`);
      }
    }
  });

  test(`the ${book} "Push it!" sections follow the house style`, () => {
    const keys = [];
    for (const id of pages) {
      const { section, questions } = sectionOf(id);
      const words = plainText(section.replace('<h2>Push it!</h2>', ''));
      assert.match(section, /^<section class="ckw">\s*<div class="wrap narrow">\s*<h2>Push it!<\/h2>/, `${id}: the build marks this section`);
      assert.doesNotMatch(section, /push-it|data-push/, `${id}: the mark is the build's job`);
      assert.doesNotMatch(words.replace(/\d ?!/g, ''), /!(?!=)/, `${id}: no exclamation marks`);
      assert.doesNotMatch(words, /\b(just|simply|easy|easily|obviously|clearly|trivial|of course)\b/i, `${id}: no banned words`);
      assert.doesNotMatch(section, /[^\x00-\x7f]/, `${id}: plain ASCII source`); // eslint-disable-line no-control-regex
      assert.doesNotMatch(section, /<a /, `${id}: no links`);
      const texts = questions.map((question) => question.plain);
      assert.equal(new Set(texts).size, texts.length, `${id}: different questions`);
      // the two questions of a page never share an answer
      const pageKeys = questions.flatMap((question) => question.answers);
      assert.equal(new Set(pageKeys).size, pageKeys.length, `${id}: no two questions share a key`);
      keys.push(...pageKeys);
    }
    assert.ok(keys.length >= pages.length, 'the typed questions have keys');
  });
}
