// The recurring-decimal sections added to fractions.html: fractions as decimals, which decimals stop, and (Higher)
// recurring decimals as fractions, mixed recurring decimals and the proof that 0.999... = 1.
// Every answer key and every wrong-answer slip is recomputed here with exact fraction arithmetic (BigInt), starting
// from the dot notation written on the page, so a mistyped key or a slip that is not the slip it names fails.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GLOSSARY } from '../src/book/glossary.mjs';
import { TOPICS } from '../src/book/topics.mjs';
import { matches } from '../public/js/book-answer.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'src', 'pages', 'courses', 'gcse', 'fractions.html'), 'utf8');

// ---------- exact fractions ----------
const gcd = (a, b) => (b === 0n ? (a < 0n ? -a : a) : gcd(b, a % b));
class Fraction {
  constructor(numerator, denominator = 1n) {
    const divisor = gcd(numerator, denominator) || 1n;
    const sign = denominator < 0n ? -1n : 1n;
    this.numerator = (sign * numerator) / divisor;
    this.denominator = (sign * denominator) / divisor;
  }
  plus(other) { return new Fraction(this.numerator * other.denominator + other.numerator * this.denominator, this.denominator * other.denominator); }
  minus(other) { return this.plus(new Fraction(-other.numerator, other.denominator)); }
  times(other) { return new Fraction(this.numerator * other.numerator, this.denominator * other.denominator); }
  equals(other) { return this.numerator === other.numerator && this.denominator === other.denominator; }
  toString() { return this.denominator === 1n ? `${this.numerator}` : `${this.numerator}/${this.denominator}`; }
  /** The fractional part, 0 <= value < 1. */
  fractionalPart() { return new Fraction(((this.numerator % this.denominator) + this.denominator) % this.denominator, this.denominator); }
  /** Decimal digits after the point, truncated (not rounded), by long division. */
  truncated(places) {
    const scaled = (this.numerator * 10n ** BigInt(places)) / this.denominator;
    return `${scaled / 10n ** BigInt(places)}.${(scaled % 10n ** BigInt(places)).toString().padStart(places, '0')}`;
  }
  /** Rounded half up to a number of decimal places. */
  rounded(places) {
    const scale = 10n ** BigInt(places);
    const scaled = (2n * this.numerator * scale + this.denominator) / (2n * this.denominator);
    return `${scaled / scale}.${(scaled % scale).toString().padStart(places, '0')}`;
  }
  /** True when the decimal stops: in lowest terms the denominator has no prime factor except 2 and 5. */
  isTerminating() {
    let remaining = this.denominator;
    for (const prime of [2n, 5n]) while (remaining % prime === 0n) remaining /= prime;
    return remaining === 1n;
  }
}
const whole = (n) => new Fraction(BigInt(n), 1n);
const ten = (power) => 10n ** BigInt(power);

/** 0.<preDigits><cycleDigits recurring>, from the definition: the non-repeating part plus a geometric series of blocks (first / (1 - ratio), ratio = 10^-blockLength). */
function recurringValue(preDigits, cycleDigits) {
  const blockLength = cycleDigits.length;
  const preValue = new Fraction(preDigits === '' ? 0n : BigInt(preDigits), ten(preDigits.length));
  const firstBlock = new Fraction(BigInt(cycleDigits), ten(preDigits.length + blockLength));
  const sumOfAllBlocks = firstBlock.times(new Fraction(ten(blockLength), ten(blockLength) - 1n));
  return preValue.plus(sumOfAllBlocks);
}
/** The algebra method's own numerator and denominator before simplifying: (all digits - non-repeating digits) / (10^pre x (10^block - 1)). */
function algebraFraction(preDigits, cycleDigits) {
  const allDigits = BigInt(preDigits + cycleDigits);
  const pre = preDigits === '' ? 0n : BigInt(preDigits);
  return { numerator: allDigits - pre, denominator: ten(preDigits.length) * (ten(cycleDigits.length) - 1n) };
}
const textOf = ({ numerator, denominator }) => `${numerator}/${denominator}`;
/** The written forms of a fraction as a student might type it: as given, and in lowest terms. */
const formsOf = (numerator, denominator) => [...new Set([`${numerator}/${denominator}`, new Fraction(BigInt(numerator), BigInt(denominator)).toString().replace(/\/1$/, '')])];
/** Slip: a terminating decimal read off as digits over 10^n. */
const stoppingSlip = (digits) => formsOf(BigInt(digits), ten(digits.length));
/** Slip: all the digits treated as one recurring block. */
const allRecurSlip = (digits) => formsOf(BigInt(digits), ten(digits.length) - 1n);
/** Slip: the right value left unsimplified (written as the algebra gives it). */
const unsimplifiedSlip = (numerator, denominator) => [`${numerator}/${denominator}`];
/** Slip: a numerator over a denominator the student chose. */
const overSlip = (numerator, denominator) => formsOf(numerator, denominator);

// ---------- the page, split into questions ----------
const NEW_SECTIONS_START = html.indexOf('<h2>4. Turning a fraction into a decimal</h2>');
// The "Explain the idea" box (docs/explain-the-idea-design.md) sits between the new sections and "I can", and is not one of them.
const EXPLAIN_BOX_START = html.indexOf('<section class="explain-idea"');
const NEW_SECTIONS_END = EXPLAIN_BOX_START > 0 ? EXPLAIN_BOX_START : html.indexOf('<h2>I can&hellip;</h2>');
const ORIGINAL_QUESTION_COUNT = 49; // questions before the new sections: their numbered ids must never shift
const HIGHER_START = html.indexOf('<h2>6. Turning a recurring decimal into a fraction');
const questionBlocks = (text) => {
  const openings = [...text.matchAll(/<div class="q"([^>]*)>/g)];
  return openings.map((opening, index) => ({ attributes: opening[1], markup: text.slice(opening.index, index + 1 < openings.length ? openings[index + 1].index : text.length) }));
};
const newQuestions = questionBlocks(html.slice(NEW_SECTIONS_START, NEW_SECTIONS_END));
const plain = (markup) => markup.replace(/\{frac:([^}]*)\}/g, '$1').replace(/<[^>]+>/g, '').replace(/&#775;/g, '').replace(/&minus;/g, '-').replace(/&hellip;/g, '...').replace(/&divide;/g, '/').replace(/&times;/g, '*').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const questionText = (question) => plain(/<p class="qtext"[^>]*>([\s\S]*?)<\/p>/.exec(question.markup)[1]);
const findQuestion = (needle) => {
  const matchesFound = newQuestions.filter((question) => questionText(question).includes(needle));
  assert.equal(matchesFound.length, 1, `exactly one new question contains "${needle}" (found ${matchesFound.length})`);
  return matchesFound[0];
};
const answerTokens = (question) => (/data-answers="([^"]*)"/.exec(question.attributes)?.[1] ?? '').split(';').filter(Boolean);
const slipEntries = (question) => [...question.markup.matchAll(/<li data-if="([^"]*)">([^<]*(?:<[^>]+>[^<]*)*?)<\/li>/g)].map((slip) => ({ tokens: slip[1].split(';'), message: plain(slip[2]) }));
const slipTokens = (question) => new Set(slipEntries(question).flatMap((slip) => slip.tokens));
const ladderRungs = (question) => [...(/<ol class="ladder">(.*?)<\/ol>/s.exec(question.markup)?.[1] ?? '').matchAll(/<li>(.*?)<\/li>/gs)].map((rung) => plain(rung[1]));
const sorted = (list) => [...new Set(list)].sort();
const mode = (question) => /data-mode="([^"]*)"/.exec(question.attributes)?.[1] ?? 'value';
/** The dotted digits written in a recurring-decimal span, e.g. 0.3(dot)1(dot)8(dot) is pre "3", block "18". */
function parseNotation(spanInner) {
  const afterPoint = spanInner.split('.')[1];
  const digits = [...afterPoint.matchAll(/(\d)(&#775;)?/g)].map((m) => ({ digit: m[1], dotted: Boolean(m[2]) }));
  const dottedAt = digits.flatMap((d, i) => (d.dotted ? [i] : []));
  assert.ok(dottedAt.length >= 1, `no dot in ${spanInner}`);
  const first = dottedAt[0], last = dottedAt[dottedAt.length - 1];
  assert.equal(last, digits.length - 1, `digits after the last dot in ${spanInner}`);
  if (dottedAt.length === 1) assert.equal(first, last);
  return { preDigits: digits.slice(0, first).map((d) => d.digit).join(''), cycleDigits: digits.slice(first, last + 1).map((d) => d.digit).join('') };
}
const notationsIn = (question) => [...(/<p class="qtext"[^>]*>([\s\S]*?)<\/p>/.exec(question.markup)[1]).matchAll(/<span class="rec"[^>]*>([^<]*)<\/span>/g)].map((m) => parseNotation(m[1]));
const keyOf = (question) => { const { preDigits, cycleDigits } = notationsIn(question)[0]; return recurringValue(preDigits, cycleDigits); };
const checkKeyAndSlips = (needle, expectedSlips) => {
  const question = findQuestion(needle);
  const { preDigits, cycleDigits } = notationsIn(question)[0];
  const value = recurringValue(preDigits, cycleDigits);
  const { numerator, denominator } = algebraFraction(preDigits, cycleDigits);
  assert.ok(value.equals(new Fraction(numerator, denominator)), `${needle}: the algebra method and the series sum agree`);
  assert.deepEqual(answerTokens(question), [value.toString()], `${needle}: key`);
  assert.deepEqual(sorted(slipTokens(question)), sorted(expectedSlips), `${needle}: slips`);
  for (const slip of slipTokens(question)) {
    const asFraction = /^(\d+)\/(\d+)$/.exec(slip);
    if (asFraction) {
      const slipValue = new Fraction(BigInt(asFraction[1]), BigInt(asFraction[2]));
      // a slip is either a different value, or the right value left unsimplified (never the simplified key itself)
      assert.ok(!slipValue.equals(value) || slip !== value.toString(), `${needle}: slip ${slip} is the key`);
    }
  }
  return { question, value, preDigits, cycleDigits };
};

// ---------- the page keeps its shape ----------
test('new sections are appended: the original questions keep their numbers, and the page still has one flip section', () => {
  assert.ok(NEW_SECTIONS_START > 0 && NEW_SECTIONS_END > NEW_SECTIONS_START);
  assert.equal(questionBlocks(html.slice(0, NEW_SECTIONS_START)).length, ORIGINAL_QUESTION_COUNT);
  assert.equal(newQuestions.length, 32);
  assert.equal((html.match(/class="flip-section"/g) ?? []).length, 1);
});

test('every new question has two or more hint rungs, a solution, a key, wrong-answer messages, and none of the banned words', () => {
  for (const question of newQuestions) {
    const label = questionText(question).slice(0, 70);
    assert.ok(ladderRungs(question).length >= 2, `ladder: ${label}`);
    assert.ok(question.markup.includes('<div class="solution">'), `solution: ${label}`);
    const isChoice = /data-type="mc"/.test(question.attributes), isShow = /data-type="show"/.test(question.attributes);
    assert.ok(/data-answers="/.test(question.attributes) || isChoice || isShow, `key: ${label}`);
    if (!isChoice && !isShow) assert.ok(slipEntries(question).length >= 1, `wrong-answer messages: ${label}`);
    const readerText = question.markup.replace(/<div class="solution">[\s\S]*$/, '');
    assert.ok(!/\bjust\b/i.test(readerText), `"just" in ${label}`);
    assert.ok(!/\btop and bottom\b|\b(?:the )?(?:top|bottom) (?:number|of the fraction|part)\b/i.test(question.markup), `top/bottom in ${label}`);
  }
  const teaching = html.slice(NEW_SECTIONS_START, NEW_SECTIONS_END).replace(/<div class="q"[\s\S]*?<div class="solution">[\s\S]*?<\/div>\s*<\/div>/g, '');
  assert.ok(!/\bjust\b/i.test(teaching), '"just" in the teaching text');
  assert.ok(!/\btop and bottom\b|\b(?:top|bottom) (?:number|of the fraction)\b/i.test(teaching), 'top/bottom in the teaching text');
});

test('the Higher sections and the Higher questions carry the Higher chip, and the headings do not skip a level', () => {
  const higherMarkup = html.slice(HIGHER_START, NEW_SECTIONS_END);
  const headings = [...html.slice(NEW_SECTIONS_START, NEW_SECTIONS_END).matchAll(/<h2>(.*?)<\/h2>/g)].map((m) => m[1]);
  assert.equal(headings.length, 10);
  for (const heading of headings.slice(0, 4)) assert.ok(!/chip-higher/.test(heading), `Foundation heading: ${heading}`);
  for (const heading of headings.slice(4)) assert.match(heading, /chip-higher/, `Higher chip missing in "${heading}"`);
  assert.ok(!/<h4/.test(html.slice(NEW_SECTIONS_START, NEW_SECTIONS_END)));
  for (const question of questionBlocks(higherMarkup)) assert.match(/<p class="qtext"[^>]*>([\s\S]*?)<\/p>/.exec(question.markup)[1], /chip-higher/, `chip: ${questionText(question)}`);
  const ticks = [...html.matchAll(/<li><label><input type="checkbox">([^<]*(?:<span[^>]*>[^<]*<\/span>)?[^<]*)<\/label><\/li>/g)].map((m) => m[1]);
  assert.equal(ticks.length, 9);
  assert.ok(ticks.slice(5, 7).every((tick) => !/chip-higher/.test(tick)));
  assert.ok(ticks.slice(7).every((tick) => /chip-higher/.test(tick)));
});

test('a Foundation section does not point at the Higher sections that the Foundation print book cuts', () => {
  const foundationText = html.slice(NEW_SECTIONS_START, HIGHER_START);
  assert.ok(!/\b(?:next|following) sections?\b|\bsection below\b/i.test(foundationText));
  const flipAddition = /Some decimals never stop: their digits repeat for ever[^\r\n]*/.exec(html)[0];
  assert.match(flipAddition, /<span data-tier="H">Higher: the method is near the end of this page\.<\/span>/);
});

test('every recurring decimal on the page is a picture-role span with spoken words, and the dot is a combining dot', () => {
  const region = html.slice(NEW_SECTIONS_START, NEW_SECTIONS_END);
  assert.ok(!/&#775;/.test(html.slice(0, NEW_SECTIONS_START)));
  const spans = [...region.matchAll(/<span class="rec"([^>]*)>([^<]*)<\/span>/g)];
  assert.ok(spans.length >= 40);
  for (const [, attributes, written] of spans) {
    assert.match(attributes, /role="img"/);
    const spoken = /aria-label="([^"]*)"/.exec(attributes)?.[1] ?? '';
    assert.match(spoken, /recurring|repeating/, `spoken words for ${written}`);
    assert.ok(/&#775;/.test(written), `no dot in ${written}`);
    parseNotation(written); // the dots are on the last digit of the block, and at least one is present
  }
  assert.equal((region.match(/&#775;/g) ?? []).length, [...region.matchAll(/<span class="rec"[^>]*>([^<]*)<\/span>/g)].reduce((total, m) => total + (m[1].match(/&#775;/g) ?? []).length, 0), 'a dot outside a span');
  assert.ok(!/[^\x00-\x7f]/.test(html.slice(NEW_SECTIONS_START, NEW_SECTIONS_END)), 'source stays plain ASCII');
  // A question that shows the notation gives the voice its own words, because the voice cannot read a combining dot.
  for (const question of newQuestions) {
    if (/class="rec"/.test(/<p class="qtext"[^>]*>([\s\S]*?)<\/p>/.exec(question.markup)[1])) assert.match(/<p class="qtext"([^>]*)>/.exec(question.markup)[1], /data-say="[^"]+"/, `data-say: ${questionText(question)}`);
  }
  for (const key of region.matchAll(/<div class="key"([^>]*)>([\s\S]*?)<\/div>/g)) if (/class="rec"/.test(key[2])) assert.match(key[1], /data-say="/);
});

test('the glossary has recurring-decimal and terminating-decimal, linked from the page and listed in the topic words', () => {
  for (const id of ['recurring-decimal', 'terminating-decimal']) {
    const entry = GLOSSARY.find((term) => term.id === id);
    assert.ok(entry && entry.def && entry.example, id);
    assert.equal(entry.level, 'F');
    assert.equal(GLOSSARY.filter((term) => term.id === id).length, 1);
    assert.ok(entry.see.every((other) => GLOSSARY.some((term) => term.id === other)), `${id}: see`);
    assert.ok(!/&\w+;|[{}]/.test(entry.def), `${id}: the definition is plain text`);
    assert.ok(html.includes(`{term:${id}|`), `${id} is linked on the page`);
  }
  const fractions = TOPICS.find((topic) => topic.id === 'fractions');
  assert.ok(fractions.words.includes('recurring-decimal') && fractions.words.includes('terminating-decimal'));
  for (const id of ['numerator', 'denominator']) assert.ok(html.slice(NEW_SECTIONS_START, HIGHER_START).includes(`{term:${id}}`), `${id} linked in the new Foundation text`);
});

test('every faded gap on the new sections is a typed-gap span with its answer, and the gaps agree with the worked numbers', () => {
  const fadedBoxes = [...html.slice(NEW_SECTIONS_START, NEW_SECTIONS_END).matchAll(/<div class="worked faded">([\s\S]*?)<\/details>\s*<\/div>/g)].map((m) => m[1]);
  assert.equal(fadedBoxes.length, 5);
  const gapsOf = (box) => [...box.matchAll(/<span class="blank" data-answers="([^"]*)">___<\/span>/g)].map((m) => m[1]);
  for (const box of fadedBoxes) assert.ok(!box.replace(/<span class="blank"[^>]*>___<\/span>/g, '').includes('___'));
  assert.deepEqual(fadedBoxes.map(gapsOf), [['2', '36'], ['3', '8', '2'], ['45', '5', '11'], ['900', '825', '11', '12'], ['45', '2']]);
  // the numbers in the gaps, recomputed: 0.4545... = 45/99 = 5/11, 0.91666... = 825/900 = 11/12, 0.4999... = 45/90 = 1/2, 9/24 = 3/8
  assert.deepEqual(algebraFraction('', '45'), { numerator: 45n, denominator: 99n });
  assert.deepEqual(algebraFraction('91', '6'), { numerator: 825n, denominator: 900n });
  assert.ok(new Fraction(45n, 99n).equals(new Fraction(5n, 11n)) && new Fraction(825n, 900n).equals(new Fraction(11n, 12n)));
  assert.deepEqual(algebraFraction('4', '9'), { numerator: 45n, denominator: 90n });
  assert.ok(new Fraction(9n, 24n).equals(new Fraction(3n, 8n)) && new Fraction(9n, 24n).isTerminating());
  assert.equal(new Fraction(4n, 11n).truncated(6), '0.363636');
});

// ---------- keys and slips: fractions as decimals ----------
test('fractions to decimals: keys and slips are recomputed by long division', () => {
  const eightFifths = new Fraction(8n, 5n), fiveEighths = new Fraction(5n, 8n);
  let question = findQuestion('Write 5/8 as a decimal.');
  assert.deepEqual(answerTokens(question), [fiveEighths.truncated(3)]);
  assert.equal(fiveEighths.isTerminating(), true);
  assert.deepEqual(sorted(slipTokens(question)), sorted([eightFifths.truncated(1), '0.58']));
  question = findQuestion('Write 7/80 as a decimal.');
  assert.deepEqual(answerTokens(question), [new Fraction(7n, 80n).truncated(4)]);
  assert.deepEqual(sorted(slipTokens(question)), sorted([new Fraction(7n, 8n).truncated(3), new Fraction(80n, 7n).rounded(2), new Fraction(80n, 7n).rounded(3)]));
  // 0.545454: first six places of the block "54"; 0.544444 reads only the 4 as recurring; shorter answers have the wrong number of places
  question = findQuestion('has a dot over the 5 and a dot over the 4');
  const [notation] = notationsIn(question);
  assert.deepEqual(notation, { preDigits: '', cycleDigits: '54' });
  assert.deepEqual(answerTokens(question), [recurringValue('', '54').truncated(6)]);
  assert.deepEqual(sorted(slipTokens(question)), sorted([recurringValue('5', '4').truncated(6), ...[4, 5, 7].map((places) => recurringValue('', '54').truncated(places))]));
  // 0.16666: the 1 does not repeat
  question = findQuestion('has a dot over the 6 only');
  assert.deepEqual(notationsIn(question)[0], { preDigits: '1', cycleDigits: '6' });
  assert.deepEqual(answerTokens(question), [recurringValue('1', '6').truncated(5)]);
  assert.deepEqual(sorted(slipTokens(question)), sorted([recurringValue('', '16').truncated(5), recurringValue('1', '6').rounded(5), recurringValue('1', '6').truncated(4), recurringValue('1', '6').truncated(6)]));
  // 7/12 to 3 d.p.
  question = findQuestion('Write 7/12 as a decimal, correct to 3 decimal places.');
  const sevenTwelfths = new Fraction(7n, 12n);
  assert.deepEqual(answerTokens(question), [sevenTwelfths.rounded(3)]);
  assert.deepEqual(sorted(slipTokens(question)), sorted([sevenTwelfths.rounded(2), '0.584', sevenTwelfths.truncated(4), sevenTwelfths.rounded(1)]));
  assert.equal(sevenTwelfths.rounded(3), '0.583');
  assert.notEqual(sevenTwelfths.rounded(3), '0.584');
  // 30th digit of 3/11
  question = findQuestion('What is the 30th digit after the decimal point?');
  const threeElevenths = new Fraction(3n, 11n);
  assert.ok(threeElevenths.equals(recurringValue('', '27')));
  const digitAt = (fraction, place) => fraction.truncated(place).slice(-1);
  assert.deepEqual(answerTokens(question), [digitAt(threeElevenths, 30)]);
  assert.deepEqual(sorted(slipTokens(question)), sorted([digitAt(threeElevenths, 29)]));
  assert.ok(question.markup.includes('{frac:3/11}'));
  // the larger of 0.777... and 0.7
  question = findQuestion('Which is larger');
  assert.ok(recurringValue('', '7').minus(new Fraction(7n, 10n)).numerator > 0n);
  assert.match(/<li data-correct>([^<]*(?:<[^>]+>[^<]*)*?)<\/li>/.exec(question.markup)[1], /^<span class="rec"[^>]*>0\.7&#775;<\/span> is larger$/);
});

test('which decimals stop: the multiple-choice options and the keys follow the prime-factor rule', () => {
  const fractionsIn = (text) => [...text.matchAll(/\{frac:(\d+)\/(\d+)\}/g)].map((m) => new Fraction(BigInt(m[1]), BigInt(m[2])));
  for (const needle of ['Which of these fractions gives a terminating decimal?']) {
    const both = newQuestions.filter((question) => questionText(question).includes(needle));
    assert.equal(both.length, 2);
    for (const question of both) {
      const options = [...question.markup.matchAll(/<li data-(correct|why="[^"]*")>(\{frac:\d+\/\d+\})<\/li>/g)];
      assert.equal(options.length, 4);
      for (const [, flag, written] of options) assert.equal(fractionsIn(written)[0].isTerminating(), flag === 'correct', `${written}`);
      assert.equal(options.filter((option) => option[1] === 'correct').length, 1);
    }
  }
  // the unsimplified fraction 9/30 is the trap: its denominator has a 3, but the fraction is 3/10
  assert.ok(new Fraction(9n, 30n).isTerminating() && !new Fraction(7n, 15n).isTerminating() && !new Fraction(5n, 22n).isTerminating());
  // the prime factor that stops 5/18 terminating
  let question = findQuestion('Which prime factor of 18 is the reason?');
  const primeFactors = (n) => { const found = []; for (let p = 2; n > 1; p++) while (n % p === 0) { found.push(p); n /= p; } return found; };
  const blockers = [...new Set(primeFactors(18))].filter((p) => p !== 2 && p !== 5);
  assert.deepEqual(blockers, [3]);
  assert.deepEqual(answerTokens(question), blockers.map(String));
  assert.deepEqual(sorted(slipTokens(question)), sorted(['2', '18', '9', '6']));
  assert.ok(![2, 18, 9, 6].every((slip) => blockers.includes(slip)) && ![18, 9, 6].some((slip) => primeFactors(slip).length === 1));
  // n/14 for n = 1 to 14: exactly the multiples of 7 terminate
  question = findQuestion('Exactly two of them give a terminating decimal');
  const stopping = Array.from({ length: 14 }, (_, i) => i + 1).filter((n) => new Fraction(BigInt(n), 14n).isTerminating());
  assert.deepEqual(stopping, [7, 14]);
  assert.deepEqual(answerTokens(question), ['7']);
  assert.ok(stopping.every((n) => n % 7 === 0));
  assert.ok(![2].some((n) => stopping.includes(n)) && stopping.filter((n) => n % 14 === 0).length < 2);
  assert.deepEqual(sorted(slipTokens(question)), sorted(['2', '14']));
  // decimals
  const fourFifteenths = new Fraction(4n, 15n);
  question = findQuestion('Write 4/15 as a decimal, correct to 4 decimal places.');
  assert.deepEqual(answerTokens(question), [fourFifteenths.rounded(4)]);
  assert.deepEqual(sorted(slipTokens(question)), sorted([fourFifteenths.truncated(4), fourFifteenths.rounded(2), fourFifteenths.rounded(3), fourFifteenths.rounded(5), new Fraction(15n, 4n).truncated(2)]));
  assert.equal(fourFifteenths.rounded(4), '0.2667');
  const thirteenFortieths = new Fraction(13n, 40n);
  question = findQuestion('Write 13/40 as a decimal.');
  assert.ok(thirteenFortieths.isTerminating());
  assert.deepEqual(answerTokens(question), [thirteenFortieths.truncated(3)]);
  assert.deepEqual(sorted(slipTokens(question)), sorted([new Fraction(40n, 13n).rounded(2), new Fraction(40n, 13n).rounded(3)]));
});

// ---------- keys and slips: recurring decimals as fractions (Higher) ----------
test('single and multi-digit blocks: keys come from the notation, and every slip is the slip it names', () => {
  // 0.3 recurring: the slip 3/10 reads it as the decimal that stops
  let { value } = checkKeyAndSlips('Write 0.3 as a fraction', [...stoppingSlip('3'), ...unsimplifiedSlip(3n, 9n), ...overSlip(3n, 99n)]);
  assert.equal(value.toString(), '1/3');
  checkKeyAndSlips('Write 0.8 as a fraction', [...stoppingSlip('8'), ...overSlip(8n, 99n)]);
  // a block of 2: the wrong power of 10 (10 instead of 100) gives 63/9 = 7
  checkKeyAndSlips('Write 0.63 as a fraction', [...unsimplifiedSlip(63n, 99n), ...stoppingSlip('63'), ...overSlip(63n, 9n)]);
  // a block of 3: 100 instead of 1000; the dots over 2, 4 and 1 mean the whole block is 241
  checkKeyAndSlips('Write 0.241 as a fraction', [...overSlip(241n, 99n), ...stoppingSlip('241'), ...allRecurSlip('24')]);
  // a leading zero in the block
  const { question } = checkKeyAndSlips('Write 0.018 as a fraction', [...unsimplifiedSlip(18n, 999n), ...overSlip(18n, 99n), ...stoppingSlip('018')]);
  assert.deepEqual(notationsIn(question)[0], { preDigits: '', cycleDigits: '018' });
  // the multipliers: 100x - x = 24 for x = 0.2424...
  const x = recurringValue('', '24');
  const q100 = findQuestion('Work out 100x - x');
  assert.deepEqual(answerTokens(q100), [whole(100).times(x).minus(x).toString()]);
  assert.equal(whole(100).times(x).minus(x).toString(), '24');
  assert.deepEqual(sorted(slipTokens(q100)), sorted([whole(100).times(x).truncated(2), whole(100).times(x).truncated(4), '99', '99x']));
  // the multiplier for a block of 2 digits: only 100 lines the tails up
  const multiplierQuestion = findQuestion('What should you multiply x by');
  const { cycleDigits } = notationsIn(multiplierQuestion)[0];
  const xs = recurringValue('', cycleDigits);
  const lines = (power) => whole(ten(power)).times(xs).minus(xs).fractionalPart().equals(new Fraction(0n, 1n));
  assert.deepEqual([1, 2, 3].filter(lines), [2]);
  const options = [...multiplierQuestion.markup.matchAll(/<li data-(correct|why="[^"]*")>(\d+)<\/li>/g)].map((m) => ({ power: m[2].length - 1, correct: m[1] === 'correct' }));
  assert.deepEqual(options.map((option) => option.power), [1, 2, 3]);
  for (const option of options) assert.equal(option.correct, lines(option.power), `option 10^${option.power}`);
  // show that 0.1818... = 2/11
  const showQuestion = findQuestion('Show that 0.18');
  assert.ok(recurringValue('', '18').equals(new Fraction(2n, 11n)));
  assert.ok(showQuestion.markup.includes('99x = 18') && showQuestion.markup.includes('{frac:2/11}'));
  assert.equal(algebraFraction('', '18').numerator, 18n);
  assert.equal(algebraFraction('', '18').denominator, 99n);
});

test('mixed recurring decimals: keys and slips, including all-digits-recur, stopping, wrong subtraction and unsimplified', () => {
  // 0.4666...: 16/99-type slip is 46/99 (the 4 does not recur), 46/90 and 4/9 come from subtracting the wrong pair
  let { value } = checkKeyAndSlips('Write 0.46 as a fraction', [...allRecurSlip('46'), ...stoppingSlip('46'), ...unsimplifiedSlip(42n, 90n), ...unsimplifiedSlip(21n, 45n), ...overSlip(46n, 90n), ...overSlip(4n, 9n)]);
  assert.equal(value.toString(), '7/15');
  checkKeyAndSlips('Write 0.36 as a fraction', [...allRecurSlip('36'), ...stoppingSlip('36'), ...unsimplifiedSlip(33n, 90n), ...overSlip(3n, 9n), ...overSlip(33n, 99n)]);
  checkKeyAndSlips('Write 0.345 as a fraction', [...allRecurSlip('345'), ...stoppingSlip('345'), ...overSlip(311n, 999n), ...overSlip(345n, 900n)]);
  checkKeyAndSlips('Write 0.318 as a fraction', [...allRecurSlip('318'), ...stoppingSlip('318'), ...unsimplifiedSlip(315n, 990n), ...overSlip(315n, 999n)]);
  // the slip 4/9 is exactly "0.4 recurring": the 6 was ignored
  assert.ok(recurringValue('', '4').equals(new Fraction(4n, 9n)));
  assert.ok(allRecurSlip('46').every((form) => form === '46/99'));
  // 16/99 for 0.1666... is the same slip, and the right answer is 1/6 (the worked example)
  assert.ok(recurringValue('1', '6').equals(new Fraction(1n, 6n)));
  assert.ok(!recurringValue('', '16').equals(recurringValue('1', '6')));
  assert.deepEqual(formsOf(15n, 90n), ['15/90', '1/6']);
  assert.ok(new Fraction(15n, 90n).equals(recurringValue('1', '6')));
  assert.ok(html.includes('{frac:15/90} = {frac:1/6}'));
  // worked example 0.41666... = 5/12, and the faded worked example 0.91666... = 825/900 = 11/12
  assert.ok(recurringValue('41', '6').equals(new Fraction(5n, 12n)));
  assert.ok(recurringValue('91', '6').equals(new Fraction(11n, 12n)));
  assert.deepEqual(algebraFraction('91', '6'), { numerator: 825n, denominator: 900n });
  // 100x - 10x for x = 0.7333...
  const x = recurringValue('7', '3');
  const hundredMinusTen = findQuestion('x = 0.73. Work out 100x - 10x');
  assert.deepEqual(answerTokens(hundredMinusTen), [whole(100).times(x).minus(whole(10).times(x)).toString()]);
  assert.deepEqual(sorted(slipTokens(hundredMinusTen)), sorted([whole(100).times(x).minus(x).rounded(1), '73', whole(100).times(x).truncated(3), whole(100).times(x).truncated(2)].map((form) => form.replace(/\.0$/, ''))));
  assert.equal(whole(100).times(x).minus(x).rounded(1), '72.6');
  // which subtraction cancels the tails for 0.3181818...?
  const choice = findQuestion('Which subtraction makes the repeating tails cancel exactly?');
  const choiceValue = keyOf(choice);
  assert.ok(choiceValue.equals(recurringValue('3', '18')));
  const subtractions = [...choice.markup.matchAll(/<li data-(correct|why="[^"]*")>(\d+)x &minus; (\d*)x<\/li>/g)].map((m) => ({ big: m[2].length - 1, small: m[3].length ? m[3].length - 1 : 0, correct: m[1] === 'correct' }));
  assert.equal(subtractions.length, 4);
  for (const { big, small, correct } of subtractions) {
    const difference = whole(ten(big)).times(choiceValue).minus(whole(ten(small)).times(choiceValue));
    assert.equal(difference.denominator === 1n, correct, `10^${big}x - 10^${small}x`);
  }
  assert.equal(subtractions.filter((option) => option.correct).length, 1);
});

test('0.999...: the proof, the mixed recurring-9 fraction, and the recurring sum are recomputed', () => {
  // x = 0.999...: 10x - x = 9, so 9x = 9 and x = 1 (the geometric series 9/10 + 9/100 + ... = 1)
  assert.ok(recurringValue('', '9').equals(whole(1)));
  // x = 0.5999... = 0.6: 100x - 10x = 59.999... - 5.999... = 54
  const nines = recurringValue('5', '9');
  assert.ok(nines.equals(new Fraction(3n, 5n)));
  const hundredMinusTenNines = findQuestion('x = 0.59. Work out 100x - 10x');
  assert.deepEqual(answerTokens(hundredMinusTenNines), [whole(100).times(nines).minus(whole(10).times(nines)).toString()]);
  assert.equal(answerTokens(hundredMinusTenNines)[0], '54');
  for (const slip of slipTokens(hundredMinusTenNines)) assert.ok(/^59\.9+$/.test(slip) || slip === whole(100).times(nines).minus(nines).rounded(1), slip);
  // 0.2999... = 0.3
  const { value } = checkKeyAndSlips('Write 0.29 as a fraction', [...allRecurSlip('29'), ...stoppingSlip('29'), ...unsimplifiedSlip(27n, 90n), ...overSlip(29n, 90n), '0.3']);
  assert.equal(value.toString(), '3/10');
  assert.ok(recurringValue('4', '9').equals(new Fraction(1n, 2n)) && recurringValue('2', '9').equals(new Fraction(3n, 10n)));
  assert.ok(html.includes('{frac:45/90} = {frac:1/2}'));
  // the multiple-choice statement about 0.999...
  const statement = findQuestion('Which statement about 0.9 is correct?');
  assert.match(/<li data-correct>([^<]*)<\/li>/.exec(statement.markup)[1], /exactly equal to 1/);
  // prove 0.1222... = 11/90
  const proof = findQuestion('Prove that 0.12');
  assert.ok(recurringValue('1', '2').equals(new Fraction(11n, 90n)));
  assert.deepEqual(algebraFraction('1', '2'), { numerator: 11n, denominator: 90n });
  assert.ok(proof.markup.includes('90x = 11') && proof.markup.includes('{frac:11/90}'));
  // 0.444... + 0.252525... = 23/33
  const sum = findQuestion('Work out 0.4 + 0.25');
  const [first, second] = notationsIn(sum).map(({ preDigits, cycleDigits }) => recurringValue(preDigits, cycleDigits));
  assert.deepEqual(answerTokens(sum), [first.plus(second).toString()]);
  assert.equal(first.plus(second).toString(), '23/33');
  const expected = [...unsimplifiedSlip(69n, 99n), ...overSlip(29n, 99n), ...overSlip(13n, 20n)];
  assert.deepEqual(sorted(slipTokens(sum)), sorted(expected));
  assert.ok(new Fraction(4n, 10n).plus(new Fraction(25n, 100n)).equals(new Fraction(13n, 20n)));
});

// ---------- the answer checker ----------
test('the answer checker accepts equivalent ways of writing each fraction key, and rejects every slip and unsimplified form', () => {
  const fractionKeys = newQuestions.filter((question) => mode(question) === 'exact' && answerTokens(question).every((token) => /^\d+\/\d+$/.test(token)));
  assert.equal(fractionKeys.length, 11);
  for (const question of fractionKeys) {
    const [key] = answerTokens(question);
    const [numerator, denominator] = key.split('/');
    const label = questionText(question).slice(0, 50);
    for (const typed of [key, ` ${key} `, `${numerator} / ${denominator}`, `${numerator}÷${denominator}`, `${key}.`]) {
      assert.ok(matches(typed, answerTokens(question), mode(question), plain(question.markup)), `${label}: accepts ${JSON.stringify(typed)}`);
    }
    // an equivalent but unsimplified form is not the answer to "simplest form", and the page has a message for it
    const doubled = `${BigInt(numerator) * 2n}/${BigInt(denominator) * 2n}`;
    assert.ok(!matches(doubled, answerTokens(question), mode(question), plain(question.markup)), `${label}: rejects ${doubled}`);
    for (const slip of slipTokens(question)) assert.ok(!matches(slip, answerTokens(question), mode(question), plain(question.markup)), `${label}: rejects the slip ${slip}`);
    for (const k of [2n, 3n]) assert.ok(!matches(`${BigInt(numerator) * k}/${BigInt(denominator) * k}`, answerTokens(question), mode(question), plain(question.markup)), `${label}: rejects ${k}a/${k}b`);
    // a decimal that merely rounds the recurring value is not a fraction
    assert.ok(!matches(new Fraction(BigInt(numerator), BigInt(denominator)).rounded(3), answerTokens(question), mode(question), plain(question.markup)), `${label}: rejects a rounded decimal`);
  }
  // decimal keys: the written form is needed, so a fraction is not accepted for a "write as a decimal" question
  const decimalKeys = newQuestions.filter((question) => mode(question) === 'exact' && answerTokens(question).every((token) => /^\d+\.\d+$/.test(token)));
  assert.equal(decimalKeys.length, 7);
  for (const question of decimalKeys) {
    const [key] = answerTokens(question);
    assert.ok(matches(key, [key], 'exact', plain(question.markup)));
    assert.ok(matches(key.replace(/^0\./, '.'), [key], 'exact', plain(question.markup)), 'a leading-point decimal is the same decimal');
    for (const slip of slipTokens(question)) assert.ok(!matches(slip, [key], 'exact', plain(question.markup)), `rejects the slip ${slip} for ${key}`);
  }
});

// ---------- keys, slips and hints do not give each other away ----------
test('no data-if slip equals a key token, and no key appears in a wrong-answer message', () => {
  for (const question of newQuestions) {
    const keys = answerTokens(question);
    const label = questionText(question).slice(0, 60);
    for (const slip of slipEntries(question)) {
      for (const token of slip.tokens) assert.ok(!keys.includes(token), `${label}: slip ${token} is also a key`);
      assert.ok(slip.message.length > 15 && !/^wrong\.?$/i.test(slip.message), `${label}: a real message for ${slip.tokens}`);
      for (const key of keys) assert.ok(!mentions(slip.message, key), `${label}: the message for ${slip.tokens} gives the key ${key}`);
    }
    // no key is a list needing a label: the questions here have one value each
    for (const key of keys) assert.ok(!/ or | and |,/.test(key), `${label}: ${key} would be a list`);
  }
});

/** True when `text` contains `token` as a whole number, decimal or fraction (not as part of a longer number). */
function mentions(text, token) {
  const escaped = token.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
  return new RegExp(`(?<![\\d./])${escaped}(?![\\d]|\\.\\d|/\\d)`).test(text);
}

test('no hint rung contains the key, and no two rungs together contain the key or the unreduced working', () => {
  for (const question of newQuestions) {
    const keys = answerTokens(question);
    if (keys.length === 0) continue;
    const label = questionText(question).slice(0, 60);
    const rungs = ladderRungs(question);
    // unreduced working: the algebra method's own numerator/denominator, and "<denominator>x" equations
    const forbidden = [...keys];
    if (notationsIn(question).length === 1 && /^\d+\/\d+$/.test(keys[0])) {
      const { preDigits, cycleDigits } = notationsIn(question)[0];
      forbidden.push(textOf(algebraFraction(preDigits, cycleDigits)));
    }
    for (const rung of rungs) for (const token of forbidden) assert.ok(!mentions(rung, token), `${label}: rung gives ${token}: ${rung}`);
    for (let a = 0; a < rungs.length; a++) for (let b = a + 1; b < rungs.length; b++) {
      const pair = `${rungs[a]} ${rungs[b]}`;
      for (const token of forbidden) assert.ok(!mentions(pair, token), `${label}: two rungs give ${token}`);
      assert.ok(!/\b\d+x\s*=\s*\d+/.test(pair), `${label}: two rungs give an equation in x`);
    }
    assert.ok(rungs.length <= 3, `${label}: no more than three rungs, so the ladder stays a nudge`);
  }
});

// ---------- review fixes (PR gate) ----------
const recSpans = () => [...html.slice(NEW_SECTIONS_START, NEW_SECTIONS_END).matchAll(/<span class="rec"([^>]*)>([^<]*)<\/span>/g)].map((m) => ({ attributes: m[1], written: m[2], at: m.index }));

test('a recurring block of 3 or more digits has exactly 2 dots, on its first and last digit', () => {
  let longBlocks = 0;
  for (const { written } of recSpans()) {
    const { cycleDigits } = parseNotation(written);
    const dots = (written.match(/&#775;/g) ?? []).length;
    if (cycleDigits.length >= 3) {
      longBlocks += 1;
      assert.equal(dots, 2, written);
      assert.match(written.split('.')[1], new RegExp(`\\d*${cycleDigits[0]}&#775;${cycleDigits.slice(1, -1)}${cycleDigits.at(-1)}&#775;$`), written);
    } else assert.equal(dots, cycleDigits.length, written);
  }
  assert.ok(longBlocks >= 3);
});

test('the digits shown in each recurring decimal match its spoken label', () => {
  const words = { zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9' };
  for (const { attributes, written } of recSpans()) {
    const label = /aria-label="([^"]*)"/.exec(attributes)[1];
    const beforeRecurring = label.split(' recurring')[0].replace(/, with the \d+/, '').split(' point ')[1];
    const spokenDigits = [...beforeRecurring.matchAll(/[a-z]+|\d+/g)].map((m) => words[m[0]] ?? (/^\d+$/.test(m[0]) ? m[0] : '')).join('');
    assert.equal(spokenDigits, written.replace(/&#775;/g, '').split('.')[1], `${written} vs "${label}"`);
  }
});

test('no wrong-answer message names the subtraction ("N.N... from N.N...")', () => {
  // The "100x - 10x" question is the one place where the subtraction is the subject, so it may name it.
  for (const question of newQuestions.filter((q) => !questionText(q).includes('Work out 100x - 10x'))) for (const slip of slipEntries(question)) assert.ok(!/\d\.\d+(?:\.\.\.)? from \d/.test(slip.message), slip.message);
});

test('exact decimal questions that name a number of decimal places have slips for one place fewer and one place more', () => {
  const asked = newQuestions.filter((question) => mode(question) === 'exact' && /decimal places/.test(questionText(question)) && /^\d+\.\d+$/.test(answerTokens(question)[0] ?? ''));
  assert.equal(asked.length, 4);
  for (const question of asked) {
    const places = answerTokens(question)[0].split('.')[1].length;
    const slipPlaces = [...slipTokens(question)].filter((token) => /^\d+\.\d+$/.test(token)).map((token) => token.split('.')[1].length);
    assert.ok(slipPlaces.includes(places - 1) && slipPlaces.includes(places + 1), `${questionText(question)}: slips at ${places - 1} and ${places + 1} places`);
  }
});

test('there is a space after "=" before each recurring decimal', () => {
  const region = html.slice(NEW_SECTIONS_START, NEW_SECTIONS_END);
  assert.ok(!/=<span class="rec"/.test(region));
  assert.ok(!/=\s*\{r:/.test(region));
});
