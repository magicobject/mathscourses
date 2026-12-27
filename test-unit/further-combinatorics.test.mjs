// Checks for the Further Pure "Counting" page (src/pages/courses/further-pure/combinatorics.html) that a general test cannot make.
//
// Every count on the page is worked out again here, and never read from the page's own working:
//   - each count is found by LISTING the things being counted (every arrangement, every selection, every sharing, every integer) and
//     counting the ones that fit, never by a counting formula, so a wrong formula on the page cannot hide behind the same wrong formula here;
//   - every sum on the page that is pure arithmetic (a chain such as 8*7*6=336, with factorials, nCr and fractions) is evaluated in exact
//     arithmetic, and every side of every chain must agree, so a worked line that does not add up as written fails;
//   - each named slip (counting in order, leaving out the overlap, forgetting the repeats) is written out here as its own number, and must
//     be what the wrong answer on the page says it is. No wrong answer is also a right one, and every message states the value it produces;
//   - the algebraic proofs are checked on every small case by listing, and the "flip it" answers are found by searching for the number of items.
// Every multiple-choice question has exactly one true option, no two options are the same, the correct option is never the longest, and
// it is the strictly shortest in at most one question in five.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, CLASS, TWO_CIRCLES, THREE_CIRCLES } from '../src/book/further/figures/combinatorics.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const PAGE_DIRECTORY = join(ROOT, 'src', 'pages', 'courses', 'further-pure');
const SOURCE = withoutPushIt(readFileSync(join(PAGE_DIRECTORY, 'combinatorics.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const QUESTIONS = SOURCE.split(/(?=<section[ >])/).flatMap((chunk) => {
  const heading = /<h2>([^<]*)<\/h2>/.exec(chunk)?.[1] ?? '';
  return chunk.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((block) => {
    const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
    const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
    return {
      block,
      heading,
      type: read('data-type'),
      mode: read('data-mode') ?? 'value',
      marks: read('data-marks') === undefined ? undefined : Number(read('data-marks')),
      keys: (read('data-answers') ?? '').split(';').map((entry) => entry.trim()).filter(Boolean),
      // each <li data-if="a;b"> is one slip written in several accepted forms: values holds them all
      wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((found) => ({ values: decode(found[1]).split(';').map((value) => value.trim()).filter(Boolean), message: plain(found[2]) })),
      text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
      options: [...(/<ul class="options">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].map((found) => ({ isCorrect: found[1] === ' data-correct', why: found[2], html: found[3] })),
      ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
    };
  });
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const written = QUESTIONS.filter((question) => question.type === 'show');
const EXAM = 'Exam style';
const readableText = (question) => plain(question.text.replace(/<span class="typed">[^<]*<\/span>/g, 'TYPED')).replace(/^(?:\([a-d]\) )?(?:\[\d+ marks?\] )?/, '');

// ---- exact arithmetic: fractions of BigInts ----
const greatestCommonDivisor = (first, second) => { let a = first < 0n ? -first : first; let b = second < 0n ? -second : second; while (b) [a, b] = [b, a % b]; return a; };
class Fraction {
  constructor(numerator, denominator = 1n) {
    if (denominator === 0n) throw new Error('zero denominator');
    const divisor = greatestCommonDivisor(numerator, denominator) || 1n;
    const sign = denominator < 0n ? -1n : 1n;
    this.numerator = (sign * numerator) / divisor;
    this.denominator = (sign * denominator) / divisor;
  }
  plus(other) { return new Fraction(this.numerator * other.denominator + other.numerator * this.denominator, this.denominator * other.denominator); }
  minus(other) { return this.plus(new Fraction(-other.numerator, other.denominator)); }
  times(other) { return new Fraction(this.numerator * other.numerator, this.denominator * other.denominator); }
  dividedBy(other) { return new Fraction(this.numerator * other.denominator, this.denominator * other.numerator); }
  equals(other) { return this.numerator === other.numerator && this.denominator === other.denominator; }
  toNumber() { return Number(this.numerator) / Number(this.denominator); }
}

// ---- counting by listing: nothing here uses a counting formula ----
/** Every way to choose `size` of the items, in the order they are listed (so no group appears twice). */
function* combinations(items, size, start = 0, chosen = []) {
  if (chosen.length === size) { yield [...chosen]; return; }
  for (let at = start; at < items.length; at += 1) { chosen.push(items[at]); yield* combinations(items, size, at + 1, chosen); chosen.pop(); }
}
/** Every list of `size` different items from `items`, in order. */
function* sequences(items, size, used = [], chosen = []) {
  if (chosen.length === size) { yield [...chosen]; return; }
  for (let at = 0; at < items.length; at += 1) {
    if (used[at]) continue;
    used[at] = true; chosen.push(items[at]);
    yield* sequences(items, size, used, chosen);
    chosen.pop(); used[at] = false;
  }
}
/** Every different word that can be made from the letters of `letters`, each listed once. */
function* distinctWords(letters, word = '') {
  if (letters.length === 0) { yield word; return; }
  for (const letter of new Set(letters)) {
    const rest = [...letters]; rest.splice(rest.indexOf(letter), 1);
    yield* distinctWords(rest, word + letter);
  }
}
/** Every choice of one value for each place, where place i takes a value from options[i]. */
function* products(options, chosen = []) {
  if (chosen.length === options.length) { yield [...chosen]; return; }
  for (const value of options[chosen.length]) { chosen.push(value); yield* products(options, chosen); chosen.pop(); }
}
const countWhere = (generator, predicate = () => true) => { let total = 0; for (const item of generator) if (predicate(item)) total += 1; return total; };
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, index) => from + index);
/** People 0..count-1, listed as every order they could stand in a row. */
const rows = (count) => sequences(range(0, count - 1), count);
/** Ways to sit people 0..count-1 round a table, where turning the table gives the same seating: each ring is listed once, starting with person 0. */
const ringsAlreadyListed = new Map();
function ringsOf(count) {
  if (ringsAlreadyListed.has(count)) return ringsAlreadyListed.get(count);
  const rings = new Map();
  for (const order of rows(count)) {
    const start = order.indexOf(0);
    const ring = [...order.slice(start), ...order.slice(0, start)];
    rings.set(ring.join(','), ring);
  }
  ringsAlreadyListed.set(count, [...rings.values()]);
  return ringsAlreadyListed.get(count);
}
/** The same rings, made by seating person 0 first and everyone else in order: quick enough for nine or ten people. */
const ringsFromFixedPerson = (count) => sequences(range(1, count - 1), count - 1);
const nextTo = (order, first, second, isRound = false) => order.some((person, at) => {
  const after = at + 1 < order.length ? order[at + 1] : (isRound ? order[0] : undefined);
  return after !== undefined && ((person === first && after === second) || (person === second && after === first));
});
/** Ways to give `total` identical items to people whose lowest and highest amounts are given. */
function sharings(total, minimums, maximums = minimums.map(() => total)) {
  const found = [];
  const share = (person, left, chosen) => {
    if (person === minimums.length) { if (left === 0) found.push([...chosen]); return; }
    for (let amount = minimums[person]; amount <= Math.min(maximums[person], left); amount += 1) { chosen.push(amount); share(person + 1, left - amount, chosen); chosen.pop(); }
  };
  share(0, total, []);
  return found.length;
}
const sharingsAnyNumber = (total, people) => sharings(total, Array(people).fill(0));
const wordsWhere = (word, predicate = () => true) => countWhere(distinctWords([...word]), predicate);
const integersWhere = (last, predicate) => countWhere(range(1, last), predicate);
const subsetsOf = (size) => range(0, 2 ** size - 1).map((mask) => range(0, size - 1).filter((bit) => mask & (2 ** bit)));

// ---- plain arithmetic for the slips (each slip is a wrong method, written as the arithmetic it is) ----
const product = (...factors) => factors.reduce((total, factor) => total * factor, 1);
const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1));
const chooseByFormula = (n, r) => factorial(n) / (factorial(r) * factorial(n - r));

const matchesNumber = (value, expected) => Math.abs(value - expected) < 1e-9;
const keyValue = (key) => {
  const parts = /^(-?\d+)(?:\/(\d+))?$/.exec(key);
  assert.ok(parts, `unreadable key ${key}`);
  return new Fraction(BigInt(parts[1]), BigInt(parts[2] ?? 1));
};
const asFraction = (value) => (value instanceof Fraction ? value : new Fraction(BigInt(value)));

// ---- the table: every typed question in the order of the page, its true answer (found by listing), and every named slip ----
const MEN = range(0, 5);
const WOMEN = range(100, 103);
const committeeWhere = (size, men, women, predicate) => countWhere(combinations([...men, ...women], size), predicate);
const womenIn = (group) => group.filter((person) => person >= 100).length;
const BALLOON = [...'BALLOON'];
const CHECKS = [
  // warm-up
  { starts: 'Find the value of', compute: () => countWhere(rows(6)) / countWhere(rows(4)), slips: { 2: 6 - 4 } },
  { starts: 'Find the value of', compute: () => countWhere(combinations(range(1, 7), 3)), slips: { 210: product(7, 6, 5) } },
  { starts: 'A cafe offers 4 starters', compute: () => countWhere(products([range(1, 4), range(1, 3)])), slips: { 7: 4 + 3 } },
  { starts: 'Find the value of', compute: () => countWhere(combinations(range(1, 10), 9)), slips: { 90: product(10, 9) } },
  { starts: 'Find the value of', compute: () => countWhere(rows(3)) * countWhere(rows(2)), slips: { 120: countWhere(rows(5)) } },
  // lesson 1
  { starts: 'In how many ways can 6 different people stand', compute: () => countWhere(rows(6)), slips: { 46656: 6 ** 6, 120: countWhere(rows(5)) } },
  { starts: 'A club has 12 members', compute: () => countWhere(sequences(range(1, 12), 3)), slips: { 1728: 12 ** 3, 220: countWhere(combinations(range(1, 12), 3)) } },
  { starts: 'STATISTICS', compute: () => countWhere(distinctWords([...'STATISTICS'])), slips: { 604800: factorial(10) / factorial(3), 3628800: factorial(10) } },
  { starts: '5-digit odd numbers', compute: () => countWhere(sequences(range(1, 7), 5), (digits) => digits[4] % 2 === 1), slips: { 2520: product(7, 6, 5, 4, 3) } },
  { starts: 'A 4-digit code uses the digits 0 to 9', compute: () => countWhere(sequences(range(0, 9), 4), (digits) => digits[0] !== 0), slips: { 5040: product(10, 9, 8, 7) } },
  // lesson 2
  { starts: 'A panel of 6 is chosen from 13', compute: () => countWhere(combinations(range(1, 13), 6)), slips: { 1235520: product(13, 12, 11, 10, 9, 8), 4826809: 13 ** 6 } },
  { starts: 'Three prizes of the same kind', compute: () => countWhere(combinations(range(1, 14), 3)), slips: { 2184: product(14, 13, 12), 2744: 14 ** 3 } },
  { starts: 'A group has 4 boys and 3 girls', compute: () => countWhere(combinations(range(1, 7), 4)) * countWhere(combinations(range(1, 6), 3)), slips: { 55: 35 + 20 } },
  { starts: 'A team of 3 is chosen from 5 men and 4 women', compute: () => committeeWhere(3, range(0, 4), range(100, 103), (group) => womenIn(group) < 3), slips: { 140: 5 * chooseByFormula(8, 2), 84: chooseByFormula(9, 3) } },
  { starts: 'must include the captain', compute: () => countWhere(combinations(range(0, 11), 4), (group) => group.includes(0)), slips: { 495: chooseByFormula(12, 4), 330: chooseByFormula(11, 4) } },
  { starts: 'An ice cream can have any of 7 flavours', compute: () => countWhere(subsetsOf(7), (flavours) => flavours.length >= 3), slips: { 120: 2 ** 7 - 1 - 7 } },
  // lesson 3
  { starts: 'Seven people stand in a row. Two particular people must be next', compute: () => countWhere(rows(7), (order) => nextTo(order, 0, 1)), slips: { 720: factorial(6), 5040: factorial(7) } },
  { starts: 'Seven people stand in a row. Two particular people must not', compute: () => countWhere(rows(7), (order) => !nextTo(order, 0, 1)), slips: { 1440: 2 * factorial(6) } },
  { starts: 'Eight people sit at a round table', compute: () => ringsOf(8).length, slips: { 40320: factorial(8) } },
  { starts: '5 boys and 3 girls stand in a row', compute: () => countWhere(rows(8), (order) => order.every((person, at) => !(person >= 5 && at > 0 && order[at - 1] >= 5))), slips: { 2400: factorial(5) * chooseByFormula(6, 3) } },
  { starts: 'TRIANGLE', compute: () => wordsWhere('TRIANGLE', (word) => /[IAE]{3}/.test(word)), slips: { 720: factorial(6) } },
  { starts: 'Ten people sit at a round table. Two particular people must not', compute: () => countWhere(ringsFromFixedPerson(10), (others) => !nextTo([0, ...others], 0, 1, true)), slips: { 80640: 2 * factorial(8) } },
  // lesson 4
  { starts: 'divisible by 4 or by 6', compute: () => integersWhere(200, (value) => value % 4 === 0 || value % 6 === 0), slips: { 83: 50 + 33, 75: 50 + 33 - Math.floor(200 / (4 * 6)) } },
  { starts: 'Of 60 people, 35 drink tea', compute: () => range(0, 35).find((both) => new Set([...range(0, 34), ...range(35 - both, 35 - both + 27)]).size === 50), slips: { 3: 35 + 28 - 60 } },
  { starts: 'divisible by 3, 5 or 7', compute: () => integersWhere(150, (value) => value % 3 === 0 || value % 5 === 0 || value % 7 === 0), slips: { 101: 50 + 30 + 21, 80: 101 - 21 } },
  { starts: 'at least one 0 and at least one 9', compute: () => countWhere(products(Array(4).fill(range(0, 9))), (code) => code.includes(0) && code.includes(9)), slips: { 3439: 10 ** 4 - 9 ** 4 } },
  { starts: 'divisible by 2 but not by 3', compute: () => integersWhere(500, (value) => value % 2 === 0 && value % 3 !== 0), slips: { 84: 250 - 166 } },
  // lesson 5
  { starts: 'In how many ways can 12 identical sweets be shared between 4 children, if', compute: () => sharingsAnyNumber(12, 4), slips: { 220: chooseByFormula(12, 3) } },
  { starts: 'In how many ways can 14 identical sweets', compute: () => sharings(14, [1, 1, 1, 1, 1]), slips: { 3060: chooseByFormula(18, 4) } },
  { starts: 'a+b+c=15', compute: () => sharingsAnyNumber(15, 3), slips: { 105: chooseByFormula(15, 2) } },
  { starts: 'a+b+c+d=12', compute: () => sharings(12, [1, 1, 1, 1]), slips: { 455: chooseByFormula(15, 3) } },
  { starts: 'x+y+z=17', compute: () => sharings(17, [4, 3, 0]), slips: { 171: chooseByFormula(19, 2) } },
  { starts: 'no child gets more than 5', compute: () => sharings(9, [0, 0, 0, 0], [5, 5, 5, 5]), slips: { 200: 220 - 20, 220: chooseByFormula(12, 3) } },
  // flip it: search for the number of items
  { starts: 'A committee of 2 can be chosen from', compute: () => range(2, 30).filter((people) => countWhere(combinations(range(1, people), 2)) === 190).join(), slips: { 19: 19 } },
  { starts: 'A president and a secretary', compute: () => range(2, 30).filter((people) => countWhere(sequences(range(1, people), 2)) === 156).join(), slips: { 12: 12 } },
  { starts: 'circular table in 40320 ways', compute: () => range(2, 10).filter((people) => countWhere(ringsFromFixedPerson(people)) === 40320).join(), slips: { 8: 8 } },
  { starts: 'A team of 3 can be chosen from', compute: () => range(3, 20).filter((people) => countWhere(combinations(range(1, people), 3)) === 120).join(), slips: { 5: 5 } },
  { starts: 'sharing', compute: () => range(0, 20).filter((sweets) => sharingsAnyNumber(sweets, 3) === 153).join(), slips: { 18: 18 } },
  { starts: 'Choosing 3 items from', compute: () => range(4, 30).filter((people) => countWhere(combinations(range(1, people), 3)) === countWhere(combinations(range(1, people), 4))).join(), slips: { 12: 3 * 4 } },
  // mixed review
  { starts: 'COMMITTEE', compute: () => countWhere(distinctWords([...'COMMITTEE'])), slips: { 181440: factorial(9) / 2, 362880: factorial(9) } },
  { starts: 'A committee of 3 is chosen at random from 8 people', compute: () => new Fraction(BigInt(countWhere(combinations(range(1, 8), 3), (group) => group.includes(1) && group.includes(2))), BigInt(countWhere(combinations(range(1, 8), 3)))), slips: { 6: 6 } },
  { starts: 'A password is 3 letters', compute: () => countWhere(products([range(1, 6), range(1, 6), range(1, 6), range(1, 9), range(1, 9)])), slips: { 8640: product(6, 5, 4, 9, 8) } },
  { starts: 'each child gets at least 2', compute: () => sharings(21, [2, 2, 2, 2]), slips: { 2024: chooseByFormula(24, 3) } },
  { starts: 'divisible by 6 or by 10', compute: () => integersWhere(300, (value) => value % 6 === 0 || value % 10 === 0), slips: { 80: 50 + 30, 75: 50 + 30 - 300 / (6 * 10) } },
  { starts: 'with at most 2 women', compute: () => committeeWhere(5, MEN, range(100, 104), (group) => womenIn(group) <= 2), slips: { 200: chooseByFormula(5, 2) * chooseByFormula(6, 3) } },
  // exam 1
  { starts: 'Find the number of different committees', compute: () => committeeWhere(5, MEN, WOMEN, () => true), slips: { 30240: product(10, 9, 8, 7, 6) } },
  { starts: 'exactly 2 women', compute: () => committeeWhere(5, MEN, WOMEN, (group) => womenIn(group) === 2), slips: { 26: 6 + 20 } },
  { starts: 'at least 3 women', compute: () => committeeWhere(5, MEN, WOMEN, (group) => womenIn(group) >= 3), slips: { 60: 4 * 15 } },
  // exam 2
  { starts: 'Find the number of different arrangements', compute: () => wordsWhere('BALLOON'), slips: { 2520: factorial(7) / 2 } },
  { starts: 'two Os are next to each other', compute: () => wordsWhere('BALLOON', (word) => word.includes('OO')), slips: { 720: factorial(6) } },
  { starts: 'start with an L and end with an L', compute: () => wordsWhere('BALLOON', (word) => word[0] === 'L' && word[6] === 'L'), slips: { 120: factorial(5) } },
  // exam 3
  { starts: 'Find the number of different seatings', compute: () => ringsOf(7).length, slips: { 5040: factorial(7) } },
  { starts: 'Jo and Kim, sit next to each other', compute: () => ringsOf(7).filter((ring) => nextTo(ring, 0, 1, true)).length, slips: { 120: factorial(5) } },
  { starts: 'Jo, Kim and Lee sit together', compute: () => ringsOf(7).filter(threeTogether).length, slips: { 24: factorial(4) } },
  // exam 4
  { starts: 'Find the number of ways of sharing the biscuits, if a child may get none', compute: () => sharingsAnyNumber(10, 4), slips: { 120: chooseByFormula(10, 3) } },
  { starts: 'every child gets at least 2', compute: () => sharings(10, [2, 2, 2, 2]), slips: { 84: chooseByFormula(9, 3) } },
  { starts: 'Amy gets at least 5', compute: () => sharings(10, [5, 0, 0, 0]), slips: { 286: chooseByFormula(13, 3) } },
  // exam 5
  { starts: 'divisible by 5 or by 7', compute: () => integersWhere(210, (value) => value % 5 === 0 || value % 7 === 0), slips: { 72: 42 + 30 } },
  { starts: 'divisible by 3, 5 or 7', compute: () => integersWhere(210, (value) => value % 3 === 0 || value % 5 === 0 || value % 7 === 0), slips: { 112: 142 - 30 } },
  { starts: 'divisible by none of 3, 5 and 7', compute: () => integersWhere(210, (value) => value % 3 !== 0 && value % 5 !== 0 && value % 7 !== 0), slips: { 114: 114 } },
  // more practice on earlier sections: two questions that run the idea backwards
  { starts: 'A word has 8 letters', compute: () => range(2, 8).filter((times) => wordsWhere('A'.repeat(times) + 'BCDEFGH'.slice(0, 8 - times)) === 6720).join(), slips: { 6: factorial(8) / 6720, 2: 2 } },
  { starts: 'A team of 2 is chosen from 8 men and some women', compute: () => range(1, 40).filter((women) => committeeWhere(2, range(0, 7), range(100, 99 + women), (group) => womenIn(group) >= 1) === 203).join(), slips: { 22: 14 + 8 } },
];

test('every typed question has a truth found by listing, and the keys are that truth', () => {
  assert.equal(CHECKS.length, typed.length, 'every typed question is in the table, in the order of the page');
  CHECKS.forEach((check, index) => {
    const question = typed[index];
    assert.ok(readableText(question).includes(check.starts), `question ${index + 1} starts "${check.starts}" but reads: ${readableText(question).slice(0, 80)}`);
    assert.equal(question.mode, 'value', `${check.starts}: a number is marked in value mode`);
    assert.ok(question.keys.length > 0, `${check.starts}: has keys`);
    const truth = check.compute();
    for (const key of question.keys) {
      assert.ok(!key.includes('.'), `${check.starts}: a count is a whole number or a fraction, never a decimal (${key})`);
      if (typeof truth === 'string') assert.equal(key, truth, `${check.starts}: the number of items found by searching is ${truth}`);
      else assert.ok(asFraction(truth).equals(keyValue(key)), `${check.starts}: the key ${key} is ${truth instanceof Fraction ? `${truth.numerator}/${truth.denominator}` : truth}`);
    }
  });
});

test('every wrong answer is a named slip with its own value, never also a right answer', () => {
  CHECKS.forEach((check, index) => {
    const question = typed[index];
    const truth = check.compute();
    assert.equal(question.wrongs.length, Object.keys(check.slips).length, `${check.starts}: every wrong-answer message is in the table, and every slip has a message`);
    for (const [wrongKey, expected] of Object.entries(check.slips)) {
      const wrong = question.wrongs.find((candidate) => candidate.values.includes(wrongKey));
      assert.ok(wrong, `${check.starts}: a message for ${wrongKey}`);
      assert.ok(new RegExp(`(?<![\\d./])${wrongKey}(?![\\d])`).test(wrong.message), `${check.starts}: the message for ${wrongKey} states its value`);
      assert.ok(wrong.message.length > 40, `${check.starts}: the message for ${wrongKey} says what went wrong`);
      assert.ok(matchesNumber(Number(wrongKey), expected), `${check.starts}: the slip ${wrongKey} is ${expected}`);
      for (const value of wrong.values) assert.ok(!matches(value, question.keys, question.mode), `${check.starts}: ${value} is not also a right answer`);
      assert.ok(!(typeof truth === 'string' ? truth === wrongKey : asFraction(truth).equals(keyValue(wrongKey))), `${check.starts}: the slip differs from the truth`);
    }
  });
});

// ---- multiple choice: the claims each option makes, in the order the page lists them (the correct option first). null = a claim in words only ----
const sequencesOfThree = countWhere(sequences(range(1, 9), 3));
const EIGHT_BOOKS_GLUED = countWhere(rows(8), (order) => nextTo(order, 0, 1));
const threeTogether = (ring) => ring.some((_, at) => [0, 1, 2].every((person) => [ring[at], ring[(at + 1) % 7], ring[(at + 2) % 7]].includes(person)));
const MC_CHECKS = [
  { starts: 'Why are the arrangements of a word', claims: [null, null, null] },
  { starts: 'Which expression counts the ways to award gold', claims: [product(9, 8, 7) === sequencesOfThree, countWhere(combinations(range(1, 9), 3)) === sequencesOfThree, 9 ** 3 === sequencesOfThree] },
  { starts: 'Why does', claims: [null, null, null] },
  { starts: 'which is usually quickest', claims: [null, null, null] },
  { starts: 'Why are there', claims: [null, null, null] },
  { starts: 'What is a sound first step to count', claims: [null, null, null] },
  { starts: 'which elements are counted twice', claims: [null, null, null] },
  { starts: 'Why is the count of all three sets', claims: [null, null, null] },
  { starts: 'How many bars are there', claims: [chooseByFormula(7 + 2, 2) === sharingsAnyNumber(7, 3), chooseByFormula(7 + 3, 3) === sharingsAnyNumber(7, 3), chooseByFormula(7 + 7, 7) === sharingsAnyNumber(7, 3)] },
  { starts: 'Which is the correct method for giving 8 different toys', claims: [3 ** 8 === countWhere(products(Array(8).fill([1, 2, 3]))), chooseByFormula(10, 2) === countWhere(products(Array(8).fill([1, 2, 3]))), chooseByFormula(8, 3) === countWhere(products(Array(8).fill([1, 2, 3])))] },
  { starts: 'Ana says', claims: [product(factorial(7), 2) === EIGHT_BOOKS_GLUED, factorial(8) === EIGHT_BOOKS_GLUED, factorial(7) / 2 === EIGHT_BOOKS_GLUED] },
  { starts: 'Ben says', claims: [product(10, 9, 8) / factorial(3) === countWhere(combinations(range(1, 10), 3)), product(10, 9, 8, 7) === countWhere(combinations(range(1, 10), 3)), product(10, 9, 8, 6) === countWhere(combinations(range(1, 10), 3))] },
  { starts: 'Cleo says', claims: [factorial(4) / 2 === wordsWhere('BEEF'), factorial(3) === wordsWhere('BEEF'), factorial(4) === wordsWhere('BEEF')] },
  { starts: 'Dan says', claims: [35 - 4 === committeeWhere(3, range(1, 4), range(100, 102), (group) => womenIn(group) >= 1), null, null] },
  { starts: 'Eve says', claims: [factorial(4) === ringsOf(5).length, factorial(5) / 2 === ringsOf(5).length, factorial(5) * 2 === ringsOf(5).length] },
  { starts: 'Which situation is counted by', claims: [null, null, null] },
  { starts: 'Which statement about', claims: [chooseByFormula(12, 5) === chooseByFormula(12, 7) && countWhere(combinations(range(1, 12), 5)) === countWhere(combinations(range(1, 12), 7)), countWhere(combinations(range(1, 12), 7)) > countWhere(combinations(range(1, 12), 5)), countWhere(combinations(range(1, 12), 7)) !== countWhere(combinations(range(1, 12), 5))] },
];
// Spot-the-mistake and mixed-review questions: the question text names the person, so it is found by its first words
const visibleLength = (text) => text.replace(/\{m:/g, '').replace(/\}/g, '').length;

test('every multiple-choice question has one true option, and every other option is false', () => {
  assert.equal(MC_CHECKS.length, choices.length, 'every multiple-choice question is in the table, in the order of the page');
  MC_CHECKS.forEach((check, index) => {
    const question = choices[index];
    assert.ok(readableText(question).includes(check.starts), `choice ${index + 1} should contain "${check.starts}" but reads: ${readableText(question).slice(0, 80)}`);
    assert.equal(question.options.length, check.claims.length, `${check.starts}: one claim per option`);
    assert.equal(question.options.filter((option) => option.isCorrect).length, 1, `${check.starts}: one correct option`);
    assert.ok(question.options[0].isCorrect, `${check.starts}: the correct option is written first (the page shuffles them)`);
    check.claims.forEach((claim, position) => {
      if (position === 0) assert.notEqual(claim, false, `${check.starts}: the correct option is true`);
      else assert.notEqual(claim, true, `${check.starts}: option ${position} is false`);
    });
    const texts = question.options.map((option) => plain(option.html));
    assert.equal(new Set(texts).size, texts.length, `${check.starts}: no two options are the same`);
    const lengths = texts.map(visibleLength);
    assert.ok(lengths[0] <= Math.max(...lengths.slice(1)), `${check.starts}: the correct option is not the longest (${lengths.join(', ')})`);
  });
});

test('the correct option is the strictly shortest in at most one multiple-choice question in five', () => {
  const strictlyShortest = choices.filter((question) => {
    const lengths = question.options.map((option) => visibleLength(plain(option.html)));
    return lengths[0] < Math.min(...lengths.slice(1));
  });
  assert.ok(strictlyShortest.length <= choices.length * 0.2, `${strictlyShortest.length} of ${choices.length} correct options are the strictly shortest: ${strictlyShortest.map((question) => readableText(question).slice(0, 40)).join(' | ')}`);
});

test('every wrong option explains why it is wrong without giving away the right one', () => {
  for (const question of choices) {
    for (const option of question.options.filter((candidate) => !candidate.isCorrect)) {
      assert.ok(option.why && option.why.length >= 40, `${readableText(question).slice(0, 50)}: a reason of at least 40 characters`);
      assert.ok(!/[{}<>^_=]/.test(option.why), `${readableText(question).slice(0, 50)}: the reason is plain text`);
    }
  }
});

// ---- every sum on the page that is pure arithmetic: evaluated exactly, and every side of a chain must agree ----
const tokenise = (text) => {
  const tokens = [];
  let at = 0;
  while (at < text.length) {
    const rest = text.slice(at);
    let found;
    if ((found = /^\s+/.exec(rest))) { at += found[0].length; continue; }
    if ((found = /^\d+/.exec(rest))) tokens.push({ kind: 'number', text: found[0] });
    else if ((found = /^(?:frac|nCr)(?=\()/.exec(rest))) tokens.push({ kind: 'function', text: found[0] });
    else if ((found = /^[-+*/^()!,=]/.exec(rest))) tokens.push({ kind: found[0], text: found[0] });
    else return null; // a letter, a symbol or a word: not pure arithmetic
    at += found[0].length;
  }
  return tokens;
};
function evaluateSide(tokens) {
  let at = 0;
  const peek = () => tokens[at]?.kind;
  const take = (kind) => { if (peek() !== kind) throw new Error(`expected ${kind}`); at += 1; };
  const factorialOf = (value) => { assert.ok(value.denominator === 1n && value.numerator >= 0n, 'factorial of a whole number'); let total = 1n; for (let k = 2n; k <= value.numerator; k += 1n) total *= k; return new Fraction(total); };
  const choose = (n, r) => { let top = 1n; let bottom = 1n; for (let k = 1n; k <= r.numerator; k += 1n) { top *= n.numerator - r.numerator + k; bottom *= k; } return new Fraction(top, bottom); };
  function expression() {
    let value = term();
    while (peek() === '+' || peek() === '-') { const sign = tokens[at].kind; at += 1; const next = term(); value = sign === '+' ? value.plus(next) : value.minus(next); }
    return value;
  }
  function term() {
    let value = unary();
    while (peek() === '*' || peek() === '/') { const sign = tokens[at].kind; at += 1; const next = unary(); value = sign === '*' ? value.times(next) : value.dividedBy(next); }
    return value;
  }
  function unary() { if (peek() === '-') { at += 1; return unary().times(new Fraction(-1n)); } return powered(); }
  function powered() {
    const base = postfix();
    if (peek() !== '^') return base;
    at += 1;
    const exponent = unary();
    assert.ok(exponent.denominator === 1n && exponent.numerator >= 0n, 'a whole-number power');
    let total = new Fraction(1n);
    for (let k = 0n; k < exponent.numerator; k += 1n) total = total.times(base);
    return total;
  }
  function postfix() {
    let value = primary();
    while (peek() === '!') { at += 1; value = factorialOf(value); }
    return value;
  }
  function primary() {
    const token = tokens[at];
    if (!token) throw new Error('unexpected end');
    if (token.kind === 'number') { at += 1; return new Fraction(BigInt(token.text)); }
    if (token.kind === '(') { at += 1; const value = expression(); take(')'); return value; }
    if (token.kind === 'function') {
      at += 1; take('(');
      const first = expression(); take(',');
      const second = expression(); take(')');
      return token.text === 'frac' ? first.dividedBy(second) : choose(first, second);
    }
    throw new Error(`unexpected ${token.kind}`);
  }
  const value = expression();
  if (at !== tokens.length) throw new Error('left over');
  return value;
}
const shorthandOf = (html) => [...html.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((found) => found[1]);

test('every pure-arithmetic chain on the page adds up exactly as written', () => {
  let chains = 0;
  const failures = [];
  for (const text of shorthandOf(SOURCE)) {
    const tokens = tokenise(text);
    if (!tokens || !tokens.some((token) => token.kind === '=')) continue;
    // split the tokens into the sides of the chain; skip lists, which have a comma outside a function
    const sides = [[]];
    let depth = 0;
    let isList = false;
    for (const token of tokens) {
      if (token.kind === '(') depth += 1;
      if (token.kind === ')') depth -= 1;
      if (token.kind === ',' && depth === 0) isList = true;
      if (token.kind === '=' && depth === 0) sides.push([]); else sides[sides.length - 1].push(token);
    }
    if (isList || sides.some((side) => side.length === 0)) continue;
    let values;
    try { values = sides.map(evaluateSide); } catch (error) { failures.push(`${text}: ${error.message}`); continue; }
    chains += 1;
    if (!values.every((value) => value.equals(values[0]))) failures.push(`${text}: ${values.map((value) => `${value.numerator}/${value.denominator}`).join(' vs ')}`);
  }
  assert.deepEqual(failures, [], 'every chain must add up');
  assert.ok(chains > 250, `the page has many numeric chains (${chains})`);
});

// ---- the worked examples: each result is found again by listing, and appears on the page as written ----
const lastNumber = (snippet) => Number(/=(\d+)\}$/.exec(snippet)[1]);
test('the worked examples are true', () => {
  const WORKED = [
    ['{m:5! =5*4*3*2*1=120}', countWhere(rows(5))],
    ['{m:8*7*6=336}', countWhere(sequences(range(1, 8), 3))],
    ['{m:9*9*9*9=6561}', countWhere(products(Array(4).fill(range(1, 9))))],
    ['{m:9*8*7*6=3024}', countWhere(sequences(range(1, 9), 4))],
    ['{m:frac(720, 12)=60}', wordsWhere('BANANA')],
    ['{m:3*5*4*3=180}', countWhere(sequences(range(1, 6), 4), (digits) => digits[3] % 2 === 0)],
    ['{m:frac(120, 4)=30}', wordsWhere('LEVEL')],
    ['{m:frac(5040, 24)=210}', countWhere(combinations(range(1, 10), 4))],
    ['{m:35*10=350}', countWhere(combinations(range(0, 6), 3)) * countWhere(combinations(range(0, 4), 2))],
    ['{m:330-15=315}', committeeWhere(4, range(0, 5), range(100, 104), (group) => womenIn(group) >= 1)],
    ['{m:80+5=85}', committeeWhere(4, range(0, 7), range(100, 104), (group) => womenIn(group) > 2)],
    ['{m:15+10-5=20}', integersWhere(90, (value) => value % 6 === 0 || value % 9 === 0)],
    ['{m:nCr(8, 4)=70}', countWhere(combinations(range(0, 8), 5), (group) => group.includes(0))],
    ['{m:nCr(8, 5)=56}', countWhere(combinations(range(0, 8), 5), (group) => !group.includes(0))],
    ['{m:64-1-6=57}', countWhere(subsetsOf(6), (toppings) => toppings.length >= 2)],
    ['{m:120*2=240}', countWhere(rows(6), (order) => nextTo(order, 0, 1))],
    ['{m:720-240=480}', countWhere(rows(6), (order) => !nextTo(order, 0, 1))],
    ['{m:24*60=1440}', countWhere(rows(7), (order) => order.every((person, at) => !(person < 3 && at > 0 && order[at - 1] < 3)))],
    ['{m:24*2=48}', ringsOf(6).filter((ring) => nextTo(ring, 0, 1, true)).length],
    ['{m:60*3=180}', wordsWhere('ARRANGE', (word) => /[AE]{3}/.test(word))],
    ['{m:18+12-5=25}', integersWhere(30, (person) => person <= 18 || (person > 13 && person <= 25))],
    ['{m:33+20-6=47}', integersWhere(100, (value) => value % 3 === 0 || value % 5 === 0)],
    ['{m:30+20+12-10-6-4+2=44}', integersWhere(60, (value) => value % 2 === 0 || value % 3 === 0 || value % 5 === 0)],
    ['{m:81-16-16+1=50}', countWhere(products(Array(4).fill([1, 2, 3])), (letters) => letters.includes(1) && letters.includes(2))],
    ['{m:13+9=22}', (() => { const french = new Set(range(0, 21)); const spanish = new Set(range(13, 30)); return [...new Set([...french, ...spanish])].filter((student) => french.has(student) !== spanish.has(student)).length; })()],
    ['{m:nCr(10, 2)=45}', sharingsAnyNumber(8, 3)],
    ['{m:nCr(9, 3)=84}', sharings(10, [1, 1, 1, 1])],
    ['{m:nCr(9, 2)=36}', sharings(10, [3, 0, 0])],
    ['{m:55-30=25}', sharings(9, [0, 0, 0], [5, 5, 5])],
    ['{m:3^5=243}', countWhere(products(Array(5).fill([1, 2, 3])))],
    ['{m:nCr(7, 2)=21}', sharingsAnyNumber(5, 3)],
    ['{m:nCr(5, 2)=10}', sharings(6, [1, 1, 1])],
    ['{m:3! =6}', countWhere(rows(5), (order) => order[0] === 0 && order[4] === 1)],
  ];
  for (const [snippet, truth] of WORKED) {
    assert.ok(SOURCE.includes(snippet), `the worked example ${snippet} is on the page`);
    assert.equal(lastNumber(snippet.replace(/\}$/, '}')), truth, `${snippet} is ${truth}`);
  }
  // the four "flip it" worked examples
  assert.deepEqual([range(2, 30).filter((people) => countWhere(combinations(range(1, people), 2)) === 36), range(2, 30).filter((people) => countWhere(sequences(range(1, people), 3)) === 990), range(2, 8).filter((people) => ringsOf(people).length === 120), range(0, 20).filter((sweets) => sharingsAnyNumber(sweets, 3) === 28)], [[9], [11], [6], [6]]);
  // the "forwards" side of the flip box: a committee of 2 from 10 people
  assert.equal(countWhere(combinations(range(1, 10), 2)), 45);
});

test('the identities proved on the page are true for every small case, found by listing', () => {
  for (let items = 1; items <= 8; items += 1) {
    for (let chosen = 0; chosen <= items; chosen += 1) {
      assert.equal(countWhere(combinations(range(1, items), chosen)), countWhere(combinations(range(1, items), items - chosen)), `${items} choose ${chosen} equals ${items} choose ${items - chosen}`);
      if (chosen < items) assert.equal(countWhere(combinations(range(1, items), chosen)) + countWhere(combinations(range(1, items), chosen + 1)), countWhere(combinations(range(1, items + 1), chosen + 1)), `Pascal's rule at ${items}, ${chosen}`);
    }
    assert.equal(subsetsOf(items).length, 2 ** items, `${items} items have 2^${items} selections`);
    if (items > 1) assert.equal(ringsOf(items).length, countWhere(ringsFromFixedPerson(items)), 'both ways of listing rings agree');
    assert.equal(ringsOf(items).length, countWhere(rows(Math.max(items - 1, 0))), `${items} people round a table sit in (n-1)! ways`);
  }
  assert.equal(chooseByFormula(7, 3), countWhere(combinations(range(1, 7), 3)), 'the slip formula agrees with listing');
});

// ---- the typed answers are read as the page promises ----
test('typed answers are accepted in their other written forms, by the real answer checker', () => {
  const probability = typed.find((question) => question.keys.includes('3/28'));
  assert.ok(matches('3/28', probability.keys, 'value'));
  assert.ok(matches('6/56', probability.keys, 'value'));
  assert.ok(!matches('6', probability.keys, 'value'));
  assert.ok(!matches('3/8', probability.keys, 'value'));
  const wholeNumber = typed.find((question) => question.keys.includes('45360'));
  assert.ok(matches('45360', wholeNumber.keys, 'value'));
  assert.ok(matches(' 45360 ', wholeNumber.keys, 'value'));
  assert.ok(!matches('181440', wholeNumber.keys, 'value'));
});

test('every question has hints and a worked solution, and the page has the planned shape', () => {
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `${readableText(question).slice(0, 60)}: a help ladder of at least two steps`);
    assert.ok(question.block.includes('class="solution"'), `${readableText(question).slice(0, 60)}: a solution`);
  }
  for (const question of typed) assert.ok(question.wrongs.length >= 1, `${readableText(question).slice(0, 60)}: at least one wrong-answer message`);
  assert.ok(typed.length >= 50, 'typed questions');
  const lessonSets = [
    'Check your knowledge: arranging things in a line',
    'Check your knowledge: choosing a group',
    'Check your knowledge: arrangements with conditions',
    'Check your knowledge: overlapping groups',
    'Check your knowledge: sharing out identical objects',
  ];
  for (const heading of lessonSets) assert.ok(QUESTIONS.filter((question) => question.heading === heading).length >= 7, `${heading}: at least 7 questions`);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: prove it').length, 4);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: flip it').length, 6);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Spot the mistake').length, 5);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: mixed review').length, 8);
  assert.equal(QUESTIONS.filter((question) => question.heading === EXAM).length, 20);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: more practice on earlier sections').length, 2);
  assert.equal(written.length, 9, 'written show-that questions');
  assert.ok(choices.length >= 15, 'multiple-choice questions');
  // each worked example is followed by its check set: a lesson heading is followed, in order, by its worked examples and then the set
  const headings = [...SOURCE.matchAll(/<h2>([^<]*)<\/h2>/g)].map((found) => found[1]);
  const lessons = ['1. Arranging things in a line', '2. Choosing a group', '3. Arrangements with conditions', '4. Overlapping groups', '5. Sharing out identical objects'];
  lessons.forEach((lesson, index) => {
    assert.ok(headings.includes(lesson), `the lesson "${lesson}" is on the page`);
    assert.equal(headings.indexOf(lessonSets[index]), headings.indexOf(lesson) + 1, `"${lessonSets[index]}" follows its lesson`);
  });
  assert.ok((SOURCE.match(/class="worked"/g) ?? []).length >= 25, 'at least 25 worked examples');
  assert.equal((SOURCE.match(/class="worked faded"/g) ?? []).length, 5, 'one "Now you finish it" per lesson');
});

test('the exam-style questions have five ten-mark questions, each part with a matching mark scheme', () => {
  const examParts = QUESTIONS.filter((question) => question.heading === EXAM);
  for (let at = 0; at < examParts.length; at += 4) {
    const total = examParts.slice(at, at + 4).reduce((sum, part) => sum + part.marks, 0);
    assert.equal(total, 10, `exam question ${at / 4 + 1} is worth 10 marks`);
  }
  assert.equal(examParts.filter((question) => question.type === 'show').length, 5);
  assert.equal((SOURCE.match(/<h3>Question \d \(10 marks\)<\/h3>/g) ?? []).length, 5, 'five exam question headings');
  for (const part of [...examParts, ...written]) {
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)?.[1];
    assert.ok(scheme, `${readableText(part).slice(0, 60)}: a mark scheme`);
    assert.equal((scheme.match(/<li><b>(?:M|A|B)1<\/b>/g) ?? []).length, part.marks, `${readableText(part).slice(0, 60)}: one mark-scheme line per mark`);
  }
});

test('the page wording follows the house style', () => {
  const words = plain(SOURCE.replace(/\{m:[^}]*\}/g, ' '));
  assert.match(words, /numerator/);
  assert.match(words, /denominator/);
  for (const banned of ['top', 'bottom', 'simply', 'obviously', 'easy', 'clearly']) assert.ok(!new RegExp(`\\b${banned}\\b`, 'i').test(words), `the page does not say "${banned}"`);
  assert.ok(/^[\x00-\x7f]*$/.test(SOURCE), 'the page source is plain ASCII');
  assert.ok(!/href="https?:/.test(SOURCE) && !/src="https?:/.test(SOURCE), 'no outside links or files');
  assert.ok(!/data-say/.test(SOURCE), 'no data-say attributes');
  assert.ok(!new RegExp(['Wri', 'ght', 'Maths'].join(''), 'i').test(SOURCE), 'the page never names the sister site');
  assert.equal((SOURCE.match(/<div/g) ?? []).length, (SOURCE.match(/<\/div>/g) ?? []).length, 'the divs are balanced');
  assert.ok(!/@/.test(SOURCE.replace(/\{m:[^}]*\}/g, '')), 'no email address in the page');
});

test('the maths shorthand follows the rules', () => {
  const shorthand = shorthandOf(SOURCE);
  assert.ok(shorthand.length > 400, 'the page uses the maths shorthand');
  for (const text of shorthand) {
    assert.ok(text.length <= 110, `at most 110 characters: ${text}`);
    assert.ok(!text.includes('...'), `no three dots in the shorthand: ${text}`);
    assert.ok(!/(^|[^a-z])int\(/.test(text), `no integral on this page: ${text}`);
    assert.ok(!/!=/.test(text), `no not-equal sign (a factorial is written "n! ="): ${text}`);
    assert.ok(!/\b(?:top|bottom)\b/.test(text), `no top or bottom in maths: ${text}`);
    for (const equation of text.split(/[,;]/)) {
      const sides = equation.split('=');
      if (sides.length === 2) assert.notEqual(sides[0].trim(), sides[1].trim(), `no tautology: ${text}`);
    }
  }
  assert.ok(!/(data-why|data-if)="[^"]*\{m:/.test(SOURCE), 'no shorthand inside an attribute');
  assert.ok(!/(data-why|data-if)="[^"]*>/.test(SOURCE), 'no ">" inside an attribute');
  assert.ok(!/\bsin\^-1\b|\barcsin\b/.test(SOURCE.replace(/\{m:[^}]*\}/g, '')), 'no inverse trig function appears outside the shorthand');
});

test('one meaning per letter: the letters used as unknowns are the ones the names paragraph and the lessons give them', () => {
  const lettersUsed = new Set();
  for (const text of shorthandOf(SOURCE)) for (const found of text.replace(/\b(?:frac|nCr|abs|union|intersect)\b/g, ' ').matchAll(/[A-Za-z]/g)) lettersUsed.add(found[0]);
  // n items, r picked, s identical items, k boxes; P, Q, T sets; x y z and a b c d unknowns; w the amount over a minimum
  assert.deepEqual([...lettersUsed].sort().join(''), ['P', 'Q', 'T', 'a', 'b', 'c', 'd', 'k', 'n', 'r', 's', 'w', 'x', 'y', 'z'].sort().join(''));
});

test('the page builds on the A-level binomial topic, and the topic row and search words are in place', () => {
  const firstKeyBox = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKeyBox.matchAll(/href="([^"]*)"/g)].map((found) => found[1]), ['../a-level/binomial-positive.html']);
  const topics = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics.mjs'), 'utf8');
  assert.match(topics, /t\('combinatorics', 'Counting', 'options', 3, \['al:binomial-positive'\]/);
  const extras = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics', 'combinatorics.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(extras), 'the extras file is plain ASCII');
  assert.match(extras, /permutations/);
  assert.match(extras, /stars and bars/);
  assert.match(SOURCE, /data-checklist="combinatorics"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.match(SOURCE, /\{prereqs\}/);
  assert.ok(/<a href="#s-1-arranging-things-in-a-line">Skip to the lesson<\/a>/.test(SOURCE), 'the skip link goes to the first lesson heading');
});

test('no question on this page repeats a question on the page it builds on or on any other Further Pure page', () => {
  const mathsOfQuestionTexts = (html) => [...html.matchAll(/<p class="qtext">([\s\S]*?)<\/p>/g)].flatMap((found) => shorthandOf(found[1]).map((piece) => piece.replace(/\s+/g, ' ').trim())).filter((piece) => piece.length >= 12);
  const own = mathsOfQuestionTexts(SOURCE);
  assert.ok(own.length >= 1, 'the page has question maths long enough to compare');
  const others = [join(ROOT, 'src', 'pages', 'courses', 'a-level', 'binomial-positive.html'), ...readdirSync(PAGE_DIRECTORY).filter((name) => name.endsWith('.html') && name !== 'combinatorics.html').map((name) => join(PAGE_DIRECTORY, name))];
  for (const path of others) {
    const theirs = new Set(mathsOfQuestionTexts(readFileSync(path, 'utf8')));
    assert.deepEqual([...new Set(own.filter((piece) => theirs.has(piece)))], [], `no question maths is shared with ${path}`);
  }
});

test('no typed question repeats another typed question: the same answer reached by the same wrong methods', () => {
  const signatures = typed.map((question, index) => [question.keys.join('|'), Object.keys(CHECKS[index].slips).sort().join('|')].join(' / '));
  assert.equal(new Set(signatures).size, signatures.length, 'every typed question has its own answer and slips');
  const answers = typed.map((question) => question.keys.join('|'));
  // an answer may be reused (counts coincide), but never inside one set of questions, and never by the same method (the same first words)
  const methods = typed.map((question, index) => `${answers[index]} ${readableText(question).slice(0, 30)}`);
  assert.equal(new Set(methods).size, methods.length);
  // against the prerequisite page: none of its typed questions has the same answer set AND the same slip set as a typed question here
  const typedSignatures = (html) => html.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"') && /^<div class="q"[^>]*data-answers="/.test(block)).map((block) => {
    const answerSet = /data-answers="([^"]*)"/.exec(block)[1].split(';').map((entry) => entry.trim()).sort().join('|');
    const slipSet = [...block.matchAll(/<li data-if="([^"]*)">/g)].flatMap((found) => found[1].split(';').map((entry) => entry.trim())).sort().join('|');
    return `${answerSet} / ${slipSet}`;
  });
  const prerequisiteSignatures = new Set(typedSignatures(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'binomial-positive.html'), 'utf8')));
  assert.ok(prerequisiteSignatures.size > 5, 'the prerequisite page has typed questions');
  assert.deepEqual(typedSignatures(SOURCE).filter((signature) => prerequisiteSignatures.has(signature)), [], 'no typed question repeats a typed question of the prerequisite page');
});

test('no check question repeats the numbers of a worked example, a warm-up or another check question', () => {
  const sentences = QUESTIONS.filter((question) => question.type !== 'show').map((question) => readableText(question));
  assert.equal(new Set(sentences).size, sentences.length, 'no two questions have the same text');
  const workedProblems = [...SOURCE.matchAll(/<div class="worked(?: faded)?">\s*<h3>[^<]*<\/h3>\s*<p>([\s\S]*?)<\/p>/g)].map((found) => plain(found[1]));
  for (const problem of workedProblems) assert.ok(!sentences.includes(problem), `a worked example is not a question: ${problem.slice(0, 50)}`);
});

test('the two circles of the class show only the counts the worked example has given or worked out', () => {
  const [, total, football, chess, both] = /In a class of (\d+), (\d+) play football, (\d+) play chess and (\d+) play both/.exec(SOURCE).map(Number);
  assert.deepEqual({ ...CLASS }, { total, football, chess, both, neither: total - (football + chess - both) });
  const svg = FIGURES['combinatorics-two-sets']();
  assert.ok(SOURCE.indexOf('{fig:combinatorics-two-sets}') > SOURCE.indexOf('Neither: {m:30-25=5}'), 'the picture comes after the working');
  const words = [...svg.matchAll(/<text[^>]*>([^<]+)<\/text>/g)].map((found) => found[1]);
  assert.deepEqual(words.join(' ').match(/\d+/g).map(Number), [total, football, chess, both, CLASS.neither]);
  // the overlap is hatched: every corner of the hatched shape is inside or on both circles
  const corners = /class="shade-hatch"[^>]*points="([^"]+)"/.exec(svg)[1].split(' ').map((pair) => pair.split(',').map(Number));
  for (const [x, y] of corners) for (const set of TWO_CIRCLES) assert.ok(Math.hypot(x - set.x, y - set.y) <= set.r + 0.02);
  const [, x, y] = /data-region="both" x="(\d+)" y="(\d+)"/.exec(svg).map(Number);
  assert.ok(TWO_CIRCLES.every((set) => Math.hypot(x - set.x, y - set.y) < set.r), 'the number for both is in both circles');
  const outside = /data-region="neither" x="(\d+)" y="(\d+)"/.exec(svg).slice(1).map(Number);
  assert.ok(TWO_CIRCLES.every((set) => Math.hypot(outside[0] - set.x, outside[1] - set.y) > set.r));
});

test('the three circles have seven regions, and each number is the number of circles its own position lies in', () => {
  const svg = FIGURES['combinatorics-three-sets']();
  assert.ok(SOURCE.includes('{fig:combinatorics-three-sets}'));
  const drawn = [...svg.matchAll(/<text class="svg-t" data-region="([PQT ]+)" x="(\d+)" y="(\d+)"[^>]*>(\d)<\/text>/g)];
  assert.deepEqual(drawn.map((found) => found[1]).sort(), ['P', 'P Q', 'P Q T', 'P T', 'Q', 'Q T', 'T']);
  for (const [, region, x, y, count] of drawn) {
    const inside = THREE_CIRCLES.filter((set) => Math.hypot(Number(x) - set.x, Number(y) - 9 - set.y) < set.r).map((set) => set.name);
    assert.equal(inside.join(' '), region);
    assert.equal(Number(count), inside.length);
  }
});

test('the round tables show one seating turned, and the rows are four different orders', () => {
  const svg = FIGURES['combinatorics-round-table']();
  const tables = [0, 1, 2, 3].map((table) => [0, 1, 2, 3].map((seat) => new RegExp(`data-table="${table}" data-seat="${seat}"[^>]*>(\\w)<`).exec(svg)[1]));
  const rows = [0, 1, 2, 3].map((row) => new RegExp(`data-row="${row}"[^>]*>(\\w+)<`).exec(svg)[1]);
  assert.deepEqual(rows, ['ABCD', 'DABC', 'CDAB', 'BCDA']);
  assert.deepEqual(tables.map((seats) => seats.join('')), rows, 'each row is its table read clockwise');
  assert.equal(new Set(rows).size, 4, 'the four rows are different');
  const neighbour = (seats, person) => seats[(seats.indexOf(person) + 1) % 4];
  for (const seats of tables) for (const person of 'ABCD') assert.equal(neighbour(seats, person), neighbour(tables[0], person), 'the same person is next, going clockwise, at every table');
  tables.slice(1).forEach((seats, at) => seats.forEach((person, seat) => assert.equal(person, tables[at][(seat + 3) % 4], 'everyone moves one seat clockwise')));
  const place = SOURCE.indexOf('{fig:combinatorics-round-table}');
  assert.ok(SOURCE.indexOf('there is no first seat, so fix one person') < place && place < SOURCE.indexOf('items that must be together are one block'));
});

test('the picture of the gaps has four girls and a gap on each side of every one', () => {
  const svg = FIGURES['combinatorics-gaps']();
  const at = (name) => [...svg.matchAll(new RegExp(`data-${name}="(\\d)" c?x="([\\d.]+)"`, 'g'))].map((found) => Number(found[2]));
  const [gaps, girls] = [at('gap'), at('girl')];
  assert.deepEqual([girls.length, gaps.length], [4, 5]);
  girls.forEach((girl, index) => assert.ok(gaps[index] < girl && girl < gaps[index + 1], 'one gap before and one after'));
  assert.ok(!/60|1440/.test(svg.replace(/="[^"]*"/g, '')), 'the later count is not in the picture');
  const place = SOURCE.indexOf('{fig:combinatorics-gaps}');
  assert.ok(SOURCE.indexOf('They leave 5 gaps, one at each end') < place && place < SOURCE.indexOf('Worked example: a round table'));
});
