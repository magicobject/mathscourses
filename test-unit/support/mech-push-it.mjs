// The "Push it!" sections of the two Mechanics books (decision, 23 Dec 2026: a topic's optional stretch section).
//
// Each topic's own test (test-unit/mech-<topic>.test.mjs, test-unit/fmech-<topic>.test.mjs) checks the taught page with
// tables and counts written for that page, and reads it through withoutPushIt so those stay as they were. Its wording,
// letter and unit rules still read the whole page, the stretch questions included.
//
// The stretch questions are checked together, one file per book (mech-push-it.test.mjs, fmech-push-it.test.mjs). Each
// has a table that works every answer and every slip out again, and hands it to checkPushItBook here, which compares
// the page with it:
//   every key has the recomputed value, written to the accuracy the question asks for, and is accepted by the checker;
//   every wrong-answer entry is claimed by a slip worked out in the table, has that slip's value, and is not accepted as right;
//   every multiple-choice question has the option proved in the table as its one right option, written first;
//   every question of every section is in the table, so a new one cannot be added without its maths.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matches, questionOptions } from '../../public/js/book-answer.mjs';
import { pushItPages, pushItSection, plainText, realValue } from './further-push-it.mjs';

export const G = 9.8;
export const degrees = (radians) => (radians * 180) / Math.PI;
export const radians = (angle) => (angle * Math.PI) / 180;
export const sum = (list) => list.reduce((total, value) => total + value, 0);
export const near = (actual, expected, tolerance = 1e-9, what = '') => assert.ok(Math.abs(actual - expected) <= tolerance * Math.max(1, Math.abs(expected)), `${what} ${actual} should be ${expected}`);

/** A root of f between two ends where f changes sign. */
export function rootBetween(f, from, to) {
  let [low, high] = [from, to];
  assert.ok(f(low) * f(high) <= 0, 'a change of sign');
  for (let i = 0; i < 200; i += 1) { const middle = (low + high) / 2; if (f(low) * f(middle) <= 0) high = middle; else low = middle; }
  return (low + high) / 2;
}
/** The root of a function that is a straight line. */
export const linearRoot = (f) => -f(0) / (f(1) - f(0));
/** The lowest point of a function with one dip between the two ends. */
export function lowest(f, from, to) {
  let [low, high] = [from, to];
  for (let i = 0; i < 300; i += 1) { const a = low + (high - low) / 3; const b = high - (high - low) / 3; if (f(a) < f(b)) high = b; else low = a; }
  return { at: (low + high) / 2, value: f((low + high) / 2) };
}
/** The highest point of a function with one hump between the two ends. */
export const highest = (f, from, to) => { const found = lowest((x) => -f(x), from, to); return { at: found.at, value: -found.value }; };
/** Fourth-order Runge-Kutta for y' = f(x, y), with y a list. */
export function rungeKutta(f, x0, y0, x1, steps = 20000) {
  const h = (x1 - x0) / steps;
  let [x, y] = [x0, [...y0]];
  const step = (base, slope, by) => base.map((value, i) => value + slope[i] * by);
  for (let i = 0; i < steps; i += 1) {
    const k1 = f(x, y); const k2 = f(x + h / 2, step(y, k1, h / 2)); const k3 = f(x + h / 2, step(y, k2, h / 2)); const k4 = f(x + h, step(y, k3, h));
    y = y.map((value, j) => value + (h * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])) / 6);
    x += h;
  }
  return y;
}

// ---------- what a typed answer is compared with ----------
const isClose = (a, b, tolerance = 1e-9) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(b));
const reads = (check) => { try { return check(); } catch { return false; } };
const decimalPlaces = (typed) => /^-?\d*\.(\d+)$/.exec(typed.trim())?.[1].length ?? 0;
const significantFigures = (typed) => typed.trim().replace(/^-/, '').replace('.', '').replace(/^0+/, '').length;
/** Whether a value sits on a rounding boundary at this accuracy (a 5 in the next place), where a key would be unsafe. */
const onBoundary = (scaled) => Math.abs(Math.abs(scaled - Math.trunc(scaled)) - 0.5) < 1e-6;

/** A key the question asks for exactly: any exact form of the value ("0.25", "1/4", "4.80"). */
export const exactly = (value) => ({
  shown: `${value}, exactly`,
  asks: /\bexactly\b/,
  isExact: true,
  holds: (typed) => reads(() => isClose(realValue(typed), value)),
});
/** A key asked for to 3 (or n) significant figures: the value rounded so, or its exact form ("0.444" or "4/9"). */
export const toFigures = (value, figures = 3) => {
  const rounded = Number(value.toPrecision(figures));
  const power = figures - 1 - Math.floor(Math.log10(Math.abs(value)));
  return {
    shown: `${value}, to ${figures} significant figures (${rounded})`,
    asks: new RegExp(`\\bto ${figures} significant figures\\b`),
    isExact: false,
    holds: (typed) => reads(() => !onBoundary(value * 10 ** power) && significantFigures(typed) <= Math.max(figures, 1) + (/\//.test(typed) ? 9 : 0) && (isClose(realValue(typed), rounded) || (/\//.test(typed) && isClose(realValue(typed), value)))),
  };
};
/** A key asked for to n decimal places. */
export const toPlaces = (value, places) => {
  const rounded = Number(value.toFixed(places));
  return {
    shown: `${value}, to ${places} decimal place${places === 1 ? '' : 's'} (${rounded})`,
    asks: new RegExp(`\\bto ${places} decimal place`),
    isExact: false,
    holds: (typed) => reads(() => !onBoundary(value * 10 ** places) && decimalPlaces(typed) <= places && isClose(realValue(typed), rounded)),
  };
};
/** What a slip gives: its exact value, the value to 3 significant figures, or a decimal of 3 figures or more correctly rounded to the places typed. */
export const slipOf = (value) => ({
  shown: String(value),
  holds: (typed) => reads(() => {
    const got = realValue(typed);
    if (isClose(got, value) || isClose(got, Number(value.toPrecision(3)))) return true;
    return significantFigures(typed) >= 3 && Math.abs(got - value) <= 0.5 * 10 ** -decimalPlaces(typed) + 1e-12;
  }),
});

/**
 * A typed question: the fragment that finds it, its recomputed answer, and the slips, each [what is typed, the value the slip gives].
 * `usesG` marks an answer that changes with the value of g: it is never asked for exactly (g = 9.8 is a rounded value).
 */
export const typed = (find, key, slips, { usesG = false } = {}) => ({ find, key, slips: slips.map(([text, value]) => [text, slipOf(value)]), usesG });
/** A multiple-choice question: the fragment that finds it, a fragment of the option proved right, and the proof (it throws when the maths disagrees). */
export const choice = (find, right, prove) => ({ find, right, prove });

const numbersIn = (text) => [...text.matchAll(/(?<![\w.])\d+(?:\.\d+)?(?![\w.]*\d)/g)].map((found) => Number(found[0]));

/**
 * Registers the tests for one book.
 * @param {{ book: string, name: string, table: Record<string, () => object[]>, questionCount: number, onePerPage?: string[] }} settings
 *   `book` is the folder under src/pages/courses, `onePerPage` the pages that have one question and not two.
 */
export function checkPushItBook({ book, name, table, questionCount, onePerPage = [] }) {
  const pages = pushItPages(book);
  const sectionOf = (id) => pushItSection(id, book);

  test(`every ${name} "Push it!" section is in the table, and every entry names a page`, () => {
    assert.deepEqual(Object.keys(table).sort(), [...pages].sort());
    assert.equal(sum(pages.map((id) => sectionOf(id).questions.length)), questionCount, `the book has ${questionCount} "Push it!" questions`);
  });

  for (const id of pages) {
    const entriesFor = table[id];
    if (!entriesFor) continue;
    test(`${id}: every "Push it!" answer is the recomputed one, every wrong answer is its named slip, and the checker agrees`, () => {
      const { questions } = sectionOf(id);
      const entries = entriesFor();
      assert.equal(questions.length, onePerPage.includes(id) ? 1 : 2, 'the number of questions');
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
        assert.equal(question.mode, 'value', `${entry.find}: a number is typed`);
        assert.match(question.plain, entry.key.asks, `${entry.find}: the question asks for the accuracy of its key (${entry.key.shown})`);
        assert.equal([/\bexactly\b/, /\bto \d significant figures?\b/, /\bto \d decimal places?\b/].filter((accuracy) => accuracy.test(question.plain.replace(/exactly (?:the same|one other|horizontal|through|at)\b/g, ''))).length, 1, `${entry.find}: one accuracy is asked for`);
        if (entry.usesG) assert.ok(!entry.key.isExact, `${entry.find}: an answer that uses g is not asked for exactly`);
        const options = questionOptions(question.dataset);
        const accepts = (text, list) => Boolean(matches(text, list, question.mode, '', options));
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

  test(`every ${name} "Push it!" question has clues, messages and a worked solution, and nothing gives the answer away`, () => {
    for (const id of pages) {
      const { questions } = sectionOf(id);
      const keys = questions.flatMap((question) => question.answers.slice(0, 1));
      assert.equal(new Set(keys).size, keys.length, `${id}: the questions have different answers`);
      for (const question of questions) {
        const label = `${id}: ${question.plain.slice(0, 50)}`;
        assert.equal(question.hints.length, 2, `${label}: two clues`);
        const solution = plainText(question.solutionSource);
        assert.ok(solution.length > 150, `${label}: a worked solution`);
        assert.ok(question.plain.length > 30, `${label}: a question`);
        if (question.isMultipleChoice) {
          assert.ok(solution.includes(question.options[0].text.slice(0, 30)) || solution.toLowerCase().includes(question.options[0].text.slice(0, 30).toLowerCase()), `${label}: the solution ends at the right option`);
          for (const option of question.options.filter((candidate) => !candidate.isCorrect)) {
            assert.ok(option.why.length > 40, `${label}: a reason for "${option.text}"`);
            assert.doesNotMatch(option.why, /\{m:|[_^{}\\]|sqrt\(|frac\(|<[a-z]/, `${label}: the reason is plain words (it is shown as it is written)`);
          }
          continue;
        }
        assert.match(question.plain, /Type the number only\.$/, `${label}: says what to type`);
        assert.ok(question.wrongs.length >= 1, `${label}: at least one wrong answer with a message`);
        for (const wrong of question.wrongs) assert.ok(wrong.text.length > 30, `${label}: a message for ${wrong.values[0]}`);
        // the worked solution reaches a key as it is typed
        assert.ok(question.answers.some((key) => new RegExp(`(?<![\\d.])${key.replace(/[.]/g, '[.]')}(?!\\d|[.]\\d)`).test(solution)), `${label}: the solution states the key`);
        // no key is a number given in its own question
        const given = numbersIn(question.plain.replace(/to \d (?:significant figures?|decimal places?)/g, ''));
        for (const key of question.answers.filter((answer) => /^-?\d+(?:\.\d+)?$/.test(answer))) assert.ok(!given.includes(Number(key)), `${label}: the key ${key} is a number given in the question`);
        // a clue or message never holds a key (a key of one or two characters is too short to tell)
        const squeeze = (text) => text.replace(/\s+/g, '');
        for (const text of [...question.hints, ...question.wrongs.map((wrong) => wrong.text)]) {
          for (const key of question.answers.filter((answer) => squeeze(answer).length >= 3)) assert.ok(!new RegExp(`(?<![\\d.])${squeeze(key).replace(/[.]/g, '[.]')}(?!\\d|[.]\\d)`).test(squeeze(text)), `${label}: a clue or message holds the key "${key}"`);
        }
        const wrongValues = question.wrongs.flatMap((wrong) => wrong.values);
        assert.equal(new Set(wrongValues).size, wrongValues.length, `${label}: no wrong value is listed twice`);
      }
    }
  });

  test(`the ${name} "Push it!" sections follow the house style`, () => {
    for (const id of pages) {
      const { section, questions } = sectionOf(id);
      const words = plainText(section.replace('<h2>Push it!</h2>', ''));
      assert.match(section, /^<section class="ckw">\s*<div class="wrap narrow">\s*<h2>Push it!<\/h2>/, `${id}: the build marks this section`);
      assert.doesNotMatch(section, /push-it|data-push/, `${id}: the mark is the build's job`);
      assert.doesNotMatch(words.replace(/\d!/g, ''), /!/, `${id}: no exclamation marks`);
      assert.doesNotMatch(words, /\b(just|simply|easy|easily|obviously|clearly)\b/i, `${id}: no banned words`);
      assert.doesNotMatch(words, /\b(?:top|bottom) of (?:the|a) fraction\b|\btop and bottom\b/i, `${id}: numerator and denominator`);
      assert.doesNotMatch(words, /\b(?:m|km|cm)\/(?:s|h)\b|\bm ?s\^?-[12]\b|\bkph\b|\bmph\b/, `${id}: units in words`);
      assert.doesNotMatch(words, /\bg ?= ?10\b|\bcentrifugal\b/i, `${id}: g is 9.8, and no outward force is named`);
      assert.doesNotMatch(section, /[^\x00-\x7f]/, `${id}: plain ASCII source`); // eslint-disable-line no-control-regex
      assert.doesNotMatch(section, /<a /, `${id}: no links`);
      assert.doesNotMatch(section, /\{term:/, `${id}: no glossary links in questions`);
      for (const reason of questions.flatMap((question) => question.options.map((option) => option.why))) assert.doesNotMatch(reason, /!|\b(just|simply|easy|easily|obviously|clearly)\b/i, `${id}: the reasons on the options keep the same rules`);
      const texts = questions.map((question) => question.plain);
      assert.equal(new Set(texts).size, texts.length, `${id}: different questions`);
    }
  });
}
