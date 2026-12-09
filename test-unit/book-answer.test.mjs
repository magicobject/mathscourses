import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNumber, matches, rightValueWrongForm, textKey, splitList, diagnose, sameAlgebra } from '../public/js/book-answer.mjs';

test('parseNumber reads integers, decimals, fractions, mixed numbers and percentages', () => {
  assert.equal(parseNumber('12'), 12);
  assert.equal(parseNumber(' -3.5 '), -3.5);
  assert.equal(parseNumber('3/4'), 0.75);
  assert.equal(parseNumber('3 / 4'), 0.75);
  assert.equal(parseNumber('1 1/2'), 1.5);
  assert.equal(parseNumber('-1 1/2'), -1.5);
  assert.equal(parseNumber('75%'), 0.75);
  assert.equal(parseNumber('1,250'), 1250);
});

test('parseNumber ignores currency, units and a leading "x ="', () => {
  assert.equal(parseNumber('£35'), 35);
  assert.equal(parseNumber('x = 5'), 5);
  assert.equal(parseNumber('13cm'), 13);
  assert.equal(parseNumber('90°'), 90);
  assert.equal(parseNumber('25 cm²'), 25);
});

test('parseNumber accepts a proper minus sign and rejects non-numbers', () => {
  assert.equal(parseNumber('−2'), -2);
  assert.equal(parseNumber('abc'), null);
  assert.equal(parseNumber(''), null);
  assert.equal(parseNumber('1/0'), null);
  assert.equal(parseNumber('6x-1'), null);
});

test('value mode accepts every equivalent form of the same number', () => {
  for (const form of ['3/4', '6/8', '0.75', '75%', '0.750']) {
    assert.ok(matches(form, ['3/4'], 'value'), form);
  }
  assert.ok(!matches('2/3', ['3/4'], 'value'));
  assert.ok(matches('1 5/12', ['17/12'], 'value'));
  assert.ok(matches('17/12', ['17/12', '1 5/12'], 'value'));
});

test('value mode does not accept a near miss', () => {
  assert.ok(!matches('7.21', ['7.2'], 'value'));
  assert.ok(matches('7.2', ['7.2'], 'value'));
  assert.ok(!matches('', ['7.2'], 'value'));
});

test('exact mode needs the written form asked for, not just the value', () => {
  assert.ok(matches('2/5', ['2/5'], 'exact'));
  assert.ok(!matches('6/15', ['2/5'], 'exact'));
  assert.ok(!matches('0.4', ['2/5'], 'exact'));
  assert.ok(matches('1 1/2', ['3/2', '1 1/2'], 'exact'));
  assert.ok(matches('3/2', ['3/2', '1 1/2'], 'exact'));
  assert.ok(matches(' 2 / 5 ', ['2/5'], 'exact'));
});

test('rightValueWrongForm spots an unsimplified answer', () => {
  assert.ok(rightValueWrongForm('6/15', ['2/5']));
  assert.ok(!rightValueWrongForm('2/5', ['2/5']));
  assert.ok(!rightValueWrongForm('3/7', ['2/5']));
});

test('algebra answers are compared as normalised text', () => {
  assert.ok(matches('6x-1', ['6x-1', '-1+6x'], 'exact'));
  assert.ok(matches('6x − 1', ['6x-1'], 'exact'));
  assert.ok(matches('-1 + 6x', ['6x-1', '-1+6x'], 'exact'));
  assert.ok(!matches('6x+1', ['6x-1'], 'exact'));
});

test('surd answers accept the common ways of typing a root', () => {
  const answers = ['3√2', '3sqrt2', '3sqrt(2)'];
  assert.ok(matches('3√2', answers, 'exact'));
  assert.ok(matches('3 sqrt(2)', answers, 'exact'));
  assert.ok(matches('3sqrt 2', answers, 'exact'));
  assert.ok(!matches('2√3', answers, 'exact'));
  assert.equal(textKey('sqrt(18)'), '√18');
});

test('splitList trims and drops empty items', () => {
  assert.deepEqual(splitList('3/2; 1 1/2 ;'), ['3/2', '1 1/2']);
  assert.deepEqual(splitList(undefined), []);
});

test('diagnose spots a wrong sign and a slipped decimal point, and nothing else', () => {
  assert.match(diagnose('8', ['-8']), /sign/);
  assert.match(diagnose('-5', ['5']), /sign/);
  assert.match(diagnose('340', ['34']), /10 times too big/);
  assert.match(diagnose('3.4', ['34']), /10 times too small/);
  assert.match(diagnose('4800', ['48']), /100 times too big/);
  assert.equal(diagnose('7', ['8']), null);
  assert.equal(diagnose('abc', ['8']), null);
  assert.equal(diagnose('0', ['0']), null);
});

test('typing styles students use are all accepted: x=, pound sign, units, true minus, en dash, % and fractions', () => {
  assert.ok(matches('x = 5', ['5']));
  assert.ok(matches('£35', ['35']));
  assert.ok(matches('−75 m', ['-75']));
  assert.ok(matches('–75', ['-75']));
  assert.ok(matches('-75', ['-75']));
  assert.ok(matches('0.5', ['1/2']));
  assert.ok(matches('50%', ['1/2']));
  assert.ok(matches('4.0', ['4;4.00'.split(';')[0]]));
});

test('a temperature typed with the unit is accepted', () => {
  assert.ok(matches('5\u00b0C', ['5']));
  assert.ok(matches('\u22125 \u00b0C', ['-5']));
  assert.ok(matches('-5\u00b0', ['-5']));
});

test('two solutions typed with a repeated "x =" still match', () => {
  const answers = ['-4 and 3', '3 and -4', '-4,3', '-4 or 3'];
  assert.ok(matches('x=-4 or x=3', answers, 'exact'));
  assert.ok(matches('x = -4 and x = 3', answers, 'exact'));
  assert.ok(matches('-4, x=3', answers, 'exact'));
  assert.ok(!matches('x=-4 or x=5', answers, 'exact'));
});

test('feedbackFor is honest about how far off an answer is', async () => {
  const { feedbackFor, closeness } = await import('../public/js/book-answer.mjs');
  assert.equal(closeness('7', ['1000']), 'far');
  assert.equal(closeness('900', ['1000']), 'range');
  assert.equal(closeness('999', ['1000']), 'near');
  assert.equal(feedbackFor('7', ['1000']), null);
  assert.match(feedbackFor('900', ['1000']), /Close, but not yet/);
  assert.match(feedbackFor('8.602', ['8.6']), /Very near/);
  assert.match(feedbackFor('5%', ['5']), /without the % sign/);
  assert.match(feedbackFor('abc', ['12']), /number/);
});

test('a pair typed in brackets matches the bare pair', () => {
  assert.ok(matches('(2,5)', ['2,5'], 'exact'));
  assert.ok(matches('x=2, y=5', ['2,5'], 'exact'));
});

test('cubic and small area units are ignored in a typed answer', () => {
  for (const typed of ['72 cm³', '72cm3', '72 cm^3', '72 litres', '72 l', '72 ml', '9503.3 mm²', '9503.3 mm2']) {
    const key = typed.startsWith('9503') ? '9503.3' : '72';
    assert.ok(matches(typed, [key], 'value'), typed);
  }
  assert.ok(!matches('73 cm³', ['72'], 'value'));
});

test('standard form needs its multiplication sign, and bracketed whole-number indices are tolerated', async () => {
  const { feedbackFor } = await import('../public/js/book-answer.mjs');
  const key = ['4.6x10^6'];
  for (const ok of ['4.6x10^6', '4.6*10^6', '4.6 x 10^6', '4.6×10^6', '4.6X10^6']) assert.ok(matches(ok, key, 'exact'), ok);
  for (const bad of ['4.610^6', '4.6 10^6', '46x10^5']) assert.ok(!matches(bad, key, 'exact'), bad);
  assert.ok(matches('a^(8)', ['a^8'], 'exact'));
  assert.ok(matches('7^(-2)', ['7^-2'], 'exact'));
  assert.match(feedbackFor('4.6E6', key), /x10\^6/);
});

test('the same algebra written another way is accepted, but only in an acceptable form', async () => {
  const { sameAlgebra, feedbackFor } = await import('../public/js/book-answer.mjs');
  const ok = (typed, key) => assert.ok(matches(typed, [key], 'exact'), `${typed} should match ${key}`);
  const no = (typed, key) => assert.ok(!matches(typed, [key], 'exact'), `${typed} should not match ${key}`);
  ok('n*3+1', '3n+1'); ok('1+3n', '3n+1'); ok('+3n+1', '3n+1'); ok('11-n*2', '11-2n'); ok('-n*2+11', '11-2n');
  ok('y=x*3-2', '3x-2'); ok('y=.5x+7', '0.5x+7'); ok('y=7+x/2', '0.5x+7');
  ok('n*n+n', 'n^2+n'); ok('n^2*2+3', '2n^2+3'); ok('(x+4)(x+3)', '(x+3)(x+4)');
  no('2(x+1)', '2x+2');            // not expanded
  no('x^2+7x-2x-14', 'x^2+5x-14'); // not simplified
  no('x^2+7x+12', '(x+3)(x+4)');   // not factorised
  no('3n+2', '3n+1');
  assert.equal(sameAlgebra('x^2+7x-2x-14', 'x^2+5x-14'), 'longer');
  assert.match(feedbackFor('x^2+7x-2x-14', ['x^2+5x-14']), /form asked for/);
  ok('yes.', 'yes'); ok('3 4', '3,4'); ok('16;10', '16,10');
});

test('an algebraic fraction that could still be cancelled is not accepted as the simplified answer', () => {
  assert.ok(!matches('(x+3)(x-1)/(2(x-1))', ['(x+3)/2'], 'exact'));
  assert.ok(matches('(x+3)/2', ['(x+3)/2'], 'exact'));
  assert.ok(matches('(x+3)/(2)', ['(x+3)/2'], 'exact'));
});

test('inequalities written another way are accepted', () => {
  const ok = (typed, key) => assert.ok(matches(typed, [key], 'exact'), `${typed} should match ${key}`);
  const no = (typed, key) => assert.ok(!matches(typed, [key], 'exact'), `${typed} should not match ${key}`);
  ok('4>x>=-1', '-1<=x<4'); ok('4>x≥-1', '-1<=x<4'); ok('x>=-1 and x<4', '-1<=x<4'); ok('x>=-1,x<4', '-1<=x<4');
  ok('x<4 and x>=-1', '-1<=x<4');
  ok('x<-3 or 4<x', 'x<-3 or x>4'); ok('x<-3;x>4', 'x<-3 or x>4'); ok('x>7.', 'x>7'); ok('x>=5.0', 'x>=5');
  ok('6.50<=x<7.50', '6.5<=x<7.5'); ok('-2>=x', 'x<=-2'); ok('x≤3', 'x<=3');
  no('x>7', 'x>=7'); no('-1<x<4', '-1<=x<4'); no('x<-3 or x>5', 'x<-3 or x>4');
  ok('2 3 4 5 6', '2,3,4,5,6'); ok('{2,3,4,5,6}', '2,3,4,5,6'); ok('2;3;4', '2,3,4');
});

test('several letters, bracketed halves, cancelled fractions and surds with brackets', () => {
  const ok = (typed, key) => assert.ok(matches(typed, [key], 'exact'), `${typed} should match ${key}`);
  const no = (typed, key) => assert.ok(!matches(typed, [key], 'exact'), `${typed} should not match ${key}`);
  ok('(1/2)(a+b)', '1/2(a+b)'); ok('b-(1/2)a', '-1/2a+b'); ok('-(1/2)a+b', '-1/2a+b'); ok('b+(-a)', 'b-a'); ok('(b-a)', 'b-a');
  ok('2a+1/2b', '2a+(1/2)b');
  no('6x/9', '2x/3'); no('(x^2-9)/(x^2+x-6)', '(x-3)/(x-2)'); no('2x/x^2', '2/x');
  ok('(2+x)/3', '(x+2)/3');
  ok('(3+√5)/2', '(3+sqrt5)/2'); ok('(3+sqrt(5))/2', '(3+sqrt5)/2'); ok('(√2)/2', 'sqrt2/2'); ok('3sqrt(2)/2', '3sqrt2/2');
  ok('3sqrt2', '3√2'); ok('3 sqrt(2)', '3√2');
});

test('2/3x is ambiguous and is not accepted for 2x/3', () => {
  assert.ok(!matches('2/3x', ['2x/3'], 'exact'));
  assert.ok(matches('2x/3', ['2x/3'], 'exact'));
  assert.ok(matches('-1/2a+b', ['-1/2a+b'], 'exact'));
});

// ---------- round 6: units, percentages, decimal commas, algebra, typing ----------

test('spoken units after a plain number are ignored', async () => {
  const { matches: m } = await import('../public/js/book-answer.mjs');
  for (const typed of ['1.98 seconds', '1.98s', '1.98 sec', '1.98 secs', '1.98 second']) assert.ok(m(typed, ['1.98']), typed);
  for (const typed of ['7.5 hours', '7.5h', '7.5 hrs', '7.5 hr', '7.5 hour']) assert.ok(m(typed, ['7.5']), typed);
  for (const typed of ['6 minutes', '6 mins', '6 min']) assert.ok(m(typed, ['6']), typed);
  for (const typed of ['8.83 m/s', '8.83m/s', '8.83 km/h', '8.83 mph']) assert.ok(m(typed, ['8.83']), typed);
  assert.ok(m('10 units', ['10']));
  assert.ok(m('10 unit', ['10']));
  assert.ok(m('84 pounds', ['84']));
  assert.ok(m('2.7 g/cm3', ['2.7']));
  assert.ok(!m('1.99 seconds', ['1.98']));
});

test('a unit is not cut off an algebra answer such as 3h', async () => {
  const { matches: m } = await import('../public/js/book-answer.mjs');
  assert.ok(!m('3', ['3h'], 'exact'));
  assert.ok(m('3h', ['3h'], 'exact'));
});

const SPEED_Q = 'A runner goes at 12 m/s for 5 seconds. How far does she go? Answer in metres. D = S x T = 12 x 5 = 60 m.';
const DENSITY_Q = 'A block of metal has a mass of 540 g and a volume of 200 cm3. What is its density? Answer in g/cm3. D = 540 / 200 = 2.7 g/cm3.';
const MASS_Q = 'A metal has a density of 8 g/cm3. What is the mass of 25 cm3 of it? Answer in grams. M = 8 x 25 = 200 g.';
const MPH_Q = 'A car travels 180 miles in 4 hours. What is its average speed in mph? S = 180 / 4 = 45 mph.';

test('a typed unit must suit the question; no unit is always fine', async () => {
  const { matches: m } = await import('../public/js/book-answer.mjs');
  assert.ok(m('60', ['60'], 'value', SPEED_Q));
  assert.ok(m('60 m', ['60'], 'value', SPEED_Q));
  assert.ok(m('60 metres', ['60'], 'value', SPEED_Q));
  assert.ok(m('60m', ['60'], 'value', SPEED_Q));
  assert.ok(!m('60 km', ['60'], 'value', SPEED_Q));
  assert.ok(!m('60 seconds', ['60'], 'value', SPEED_Q));
  assert.ok(m('2.7', ['2.7'], 'value', DENSITY_Q));
  assert.ok(m('2.7 g/cm3', ['2.7'], 'value', DENSITY_Q));
  assert.ok(!m('2.7 kg', ['2.7'], 'value', DENSITY_Q));
  assert.ok(m('200 g', ['200'], 'value', MASS_Q));
  assert.ok(m('200 grams', ['200'], 'value', MASS_Q));
  assert.ok(!m('200 kg', ['200'], 'value', MASS_Q));
  assert.ok(m('84 pounds', ['84'], 'value', 'A coat costs 70 pounds plus 20%. How much now?'));
  assert.ok(m('10 units', ['10'], 'value', SPEED_Q));
  assert.ok(!m('45 km/h', ['45'], 'value', MPH_Q));
  assert.ok(m('45 mph', ['45'], 'value', MPH_Q));
});

test('a wrong unit gets an honest nudge, not a pass', async () => {
  const { unitMismatch, feedbackFor: f } = await import('../public/js/book-answer.mjs');
  assert.equal(unitMismatch('60 km', SPEED_Q), true);
  assert.equal(unitMismatch('60', SPEED_Q), false);
  assert.match(f('60 km', ['60'], SPEED_Q), /Check the unit/);
  assert.doesNotMatch(f('61 km', ['60'], SPEED_Q) ?? '', /Check the unit/);
});

test('a percentage is not accepted where the key is a bare decimal or number', async () => {
  const { matches: m, feedbackFor: f } = await import('../public/js/book-answer.mjs');
  assert.ok(!m('35%', ['0.35']));
  assert.ok(m('0.35', ['0.35']));
  assert.ok(!m('108%', ['1.08']));
  assert.ok(m('1.08', ['1.08']));
  assert.ok(m('75%', ['3/4']), 'a fraction key still takes a percentage');
  assert.ok(m('35%', ['35%', '35']));
  assert.match(f('35%', ['0.35']), /percentage\. Write it as a decimal/);
  assert.match(f('5%', ['5']), /without the % sign/);
});

test('a decimal comma is read as a decimal point, and thousands still work', async () => {
  const { matches: m, decimalCommaTip } = await import('../public/js/book-answer.mjs');
  assert.ok(m('5,60', ['5.6']));
  assert.ok(m('5,6', ['5.6']));
  assert.equal(parseNumber('1,250'), 1250);
  assert.equal(parseNumber('1,250.5'), 1250.5);
  assert.equal(decimalCommaTip('5,60', ['5.6']), 'Use a decimal point: 5.60');
  assert.equal(decimalCommaTip('5.60', ['5.6']), null);
  assert.equal(decimalCommaTip('1,250', ['1250']), null);
  assert.ok(!m('2,50', ['2,5']), 'a keyed pair stays a pair');
  assert.ok(m('2,5', ['2,5']));
});

test('equivalent algebra: bracketed fractions, decimal coefficients, two-letter prefixes', async () => {
  const { matches: m } = await import('../public/js/book-answer.mjs');
  assert.ok(m('(2/3)x', ['2x/3', '(2x)/3'], 'exact'));
  assert.ok(!m('2/3x', ['2x/3', '(2x)/3'], 'exact'), 'still ambiguous without brackets');
  assert.ok(m('1.5x', ['3x/2', '(3x)/2'], 'exact'));
  assert.ok(m('(3/2)x', ['3x/2', '(3x)/2'], 'exact'));
  assert.ok(m('0.5(y-1)', ['(y-1)/2', 'y/2-1/2'], 'exact'));
  assert.ok(m('0.5y-0.5', ['(y-1)/2', 'y/2-1/2'], 'exact'));
  assert.ok(!m('0.5y-0.6', ['(y-1)/2', 'y/2-1/2'], 'exact'));
  assert.ok(m('AB=b-a', ['-a+b', 'b-a'], 'exact'));
  assert.ok(m('ab = b - a', ['-a+b', 'b-a'], 'exact'));
  assert.ok(m('x = 5', ['5']));
});

test('plus or minus before a root of letters is accepted, however it is typed', async () => {
  const { matches: m } = await import('../public/js/book-answer.mjs');
  for (const typed of ['±sqrt(a)', '+-sqrt(a)', '+/-sqrt(a)', 's = +-sqrt(a)', '±√a']) assert.ok(m(typed, ['sqrt(a)', '√a'], 'exact'), typed);
  for (const typed of ['±sqrt(y-3)', '+-sqrt(y-3)', '+/-sqrt(y-3)']) assert.ok(m(typed, ['sqrt(y-3)', '√(y-3)'], 'exact'), typed);
  assert.ok(!m('±sqrt(b)', ['sqrt(a)', '√a'], 'exact'));
  assert.ok(!m('+-sqrt(5)', ['sqrt(5)'], 'exact'), 'a numeric root is not given a free pass');
});

test('roots and pi typed in words', async () => {
  const { matches: m } = await import('../public/js/book-answer.mjs');
  assert.ok(m('2 root 3', ['2sqrt(3)', '2√3'], 'exact'));
  assert.ok(m('2 root3', ['2sqrt(3)', '2√3'], 'exact'));
  assert.ok(m('2 square root 3', ['2sqrt(3)'], 'exact'));
  const Q = 'A circle has a radius of 5 cm. Its circumference is ___π cm. Type the number that goes in front of the π.';
  for (const typed of ['10', '10π', '10 π', '10pi', '10 pi']) assert.ok(m(typed, ['10'], 'value', Q), typed);
  assert.ok(!m('11pi', ['10'], 'value', Q));
  assert.ok(!m('10pi', ['10'], 'value', 'How many sides has a decagon? Type a number.'));
  assert.ok(m('10pi', ['10pi'], 'exact'));
});

test('"minus 2" in words gets a nudge to type the sign', async () => {
  const { matches: m, feedbackFor: f } = await import('../public/js/book-answer.mjs');
  assert.equal(f('minus 2', ['-2']), 'Type a minus sign: -2');
  assert.equal(f('negative 3.5', ['-3.5']), 'Type a minus sign: -3.5');
  assert.ok(!m('minus 2', ['-2']));
});

test('the same digits in a different order get an order nudge', async () => {
  const { feedbackFor: f } = await import('../public/js/book-answer.mjs');
  assert.equal(f('0.53', ['0.35']), 'Check the order of your digits.');
  assert.equal(f('53', ['35']), 'Check the order of your digits.');
  assert.doesNotMatch(f('44', ['35']) ?? '', /order/);
  assert.doesNotMatch(f('11', ['11']) ?? '', /order/);
});

test('feedbackOrDefault never returns an empty message', async () => {
  const { feedbackOrDefault } = await import('../public/js/book-answer.mjs');
  for (const [typed, key] of [['7', '1000'], ['zzz', 'x+1'], ['', '5'], ['5', '5']]) {
    assert.ok(feedbackOrDefault(typed, [key]).length > 0, `${typed} vs ${key}`);
  }
});

test('the fallback wrong-answer message points to the clue button, which is named "Give me a clue"', async () => {
  const { feedbackOrDefault } = await import('../public/js/book-answer.mjs');
  assert.equal(feedbackOrDefault('zzz', ['x+1']), 'Not yet. Tap Give me a clue, or try again.');
});

test('100 is not "close" to 84, but 900 is close to 1000', async () => {
  const { closeness } = await import('../public/js/book-answer.mjs');
  assert.equal(closeness('100', ['84']), 'far');
  assert.equal(closeness('900', ['1000']), 'range');
});

test('two or more answers asked for as "1 or 5" are accepted in any order with any usual separator', () => {
  const key = ['1 or 5', '5 or 1'];
  for (const typed of ['1 5', '5 1', '1,5', '1, 5', '1;5', '5 and 1', '1 & 5', 'x = 1 or x = 5', '1 or 5']) assert.equal(matches(typed, key, 'exact'), true, typed);
  for (const typed of ['1', '15', '1 1', '1 6', '1 5 7', '5']) assert.equal(matches(typed, key, 'exact'), false, typed);
  // A coordinate pair is not an "or" list: order still matters there.
  assert.equal(matches('4 -4', ['4,-4', '(4, -4)'], 'exact'), true);
  assert.equal(matches('-4 4', ['4,-4', '(4, -4)'], 'exact'), false);
});

test('a list of roots is right in any order, and never with different numbers (exact mode)', () => {
  for (const key of ['-5 or 2', '-5 and 2']) {
    const word = key.includes('or') ? 'or' : 'and';
    assert.equal(matches(`2 ${word} -5`, [key], 'exact'), true, 'reordered is right');
    assert.equal(matches(`-5 ${word} 2`, [key], 'exact'), true, 'as written is right');
    assert.equal(matches(`x = -5 ${word} x = 2`, [key], 'exact'), true, 'with x = is right');
    assert.equal(matches(`-2 ${word} 5`, [key], 'exact'), false, 'both signs flipped is wrong');
    assert.equal(matches(`5 ${word} 2`, [key], 'exact'), false, 'one sign flipped is wrong');
    assert.equal(matches(`-5 ${word} -2`, [key], 'exact'), false, 'the other sign flipped is wrong');
    assert.equal(matches('2', [key], 'exact'), false, 'one root dropped is wrong');
    assert.equal(matches(`-5 ${word} 2 ${word} 7`, [key], 'exact'), false, 'an extra root is wrong');
  }
  assert.equal(matches('-2 or 5', ['-5 or 2'], 'value'), false);
  assert.equal(matches('1 or -3', ['3 or -1'], 'value'), false);
});

test('words are never read as algebra: they cannot make a wrong answer equal a right one', () => {
  assert.equal(matches('0 and 7', ['0 and 6'], 'exact'), false, 'a zero in both used to make every product 0');
  assert.equal(matches('yes', ['sey'], 'exact'), false);
  assert.equal(matches('no', ['on'], 'exact'), false);
  assert.equal(matches('none', ['neon'], 'exact'), false);
});

test('a fraction in a power keeps its brackets: x^(1/2) is not x/2', () => {
  assert.equal(matches('x/2', ['x^(1/2)'], 'exact'), false);
  assert.equal(matches('2^(1/2)*x', ['x/2'], 'exact'), false);
  assert.equal(matches('x^(1/2)', ['x^(1/2)'], 'exact'), true);
  assert.equal(matches('x/2', ['(1/2)x'], 'exact'), true, 'a bracketed fraction that is not in a power still means itself');
  assert.equal(matches('x^(-1/2)', ['x^(1/2)'], 'exact'), false);
});

test('ordinary algebra answers are still accepted in other written forms', () => {
  assert.equal(matches('1+3n', ['3n+1'], 'exact'), true);
  assert.equal(matches('n*3+1', ['3n+1'], 'exact'), true);
  assert.equal(matches('yx', ['xy'], 'exact'), true);
  assert.equal(matches('3x^2+5', ['5+3x^2'], 'exact'), true);
  assert.equal(matches('2(x+1)', ['2x+2'], 'exact'), false, 'not expanded');
});

test('a rationalised surd is accepted in its other written forms when the key lists them', () => {
  const keys = ['sqrt(5)/5', '(1/5)sqrt(5)', '1/5*sqrt(5)'];
  for (const typed of keys) assert.ok(matches(typed, keys, 'exact'), typed);
  assert.ok(!matches('sqrt(5)', keys, 'exact'));
});

test('a labelled pair is read in the order x, y; a bare reversed pair is still wrong', () => {
  const keys = ['(3,5)', '3,5', 'x=3,y=5'];
  for (const typed of ['y=5, x=3', 'x=3 and y=5', '(x=3,y=5)', 'x=3,y=5.', 'x = 3, y = 5', '(y=5; x=3)', 'x=3 y=5']) assert.ok(matches(typed, keys, 'exact'), typed);
  for (const typed of ['(5,3)', '5,3', 'x=5,y=3', 'y=3,x=5', 'x=3,y=6']) assert.ok(!matches(typed, keys, 'exact'), typed);
  assert.ok(matches('(-1, 4)', ['(-1,4)', 'x=-1,y=4'], 'exact'));
  assert.ok(matches('y=4, x=-1', ['(-1,4)', 'x=-1,y=4'], 'exact'));
});

test('a full stop after a digit is ignored', () => {
  assert.ok(matches('12.', ['12'], 'value'));
  assert.ok(matches('x=3,y=5.', ['(3,5)'], 'exact'));
});

test('a function-name prefix is ignored: f^(-1)(x)=, h(t-3)=, g(x)=, y=', () => {
  assert.ok(matches('f^(-1)(x)=2x+3', ['2x+3'], 'exact'));
  assert.ok(matches('h(t-3)=x^2', ['x^2'], 'exact'));
  assert.ok(matches('g(x) = 3x', ['3x'], 'exact'));
  assert.ok(matches('y=3x', ['3x'], 'exact'));
  assert.ok(!matches('g(x)=3x', ['4x'], 'exact'));
});

test('retyping the question as a division is not a simplified answer', () => {
  assert.ok(matches('x^3', ['x^3'], 'exact'));
  assert.ok(!matches('x^4/x', ['x^3'], 'exact'));
  assert.ok(!matches('x^4/x', ['x^3'], 'value'));
  assert.equal(sameAlgebra('x^4/x', 'x^3'), 'longer');
  assert.ok(matches('x/2', ['0.5x'], 'exact')); // a numeric denominator is still fine
});

test('a Greek letter after a fraction, and "root" typed as a word, match the key', () => {
  assert.ok(matches('5/6π', ['5π/6']));
  assert.ok(matches('5/6pi', ['5pi/6']));
  assert.ok(matches('5π/6', ['5π/6']));
  assert.ok(!matches('6/5π', ['5π/6']));
  assert.ok(matches('6+2sqrt2', ['6+2sqrt(2)']));
  assert.ok(matches('6+2root2', ['6+2sqrt(2)']));
  assert.ok(matches('2 root 3', ['2sqrt(3)']));
  assert.ok(!matches('6+3root2', ['6+2sqrt(2)']));
});

test('spoken units: square units, sq units, units squared, newtons and m s^-1', () => {
  assert.ok(matches('9/2 square units', ['9/2'], 'value'));
  assert.ok(matches('4.5 units²', ['9/2'], 'value'));
  assert.ok(matches('4.5 units^2', ['9/2'], 'value'));
  assert.ok(matches('4.5 sq units', ['9/2'], 'value'));
  assert.ok(matches('4.5 u²', ['9/2'], 'value'));
  assert.ok(matches('1 square unit', ['1'], 'value'));
  assert.ok(matches('12 N', ['12'], 'value'));
  assert.ok(matches('12 newtons', ['12'], 'value'));
  assert.ok(matches('5 ms^-1', ['5'], 'value'));
  assert.ok(matches('5 m s^-1', ['5'], 'value'));
  assert.ok(!matches('4.6 square units', ['9/2'], 'value'));
  assert.ok(!matches('3', ['3n'], 'exact')); // algebra is never cut short
  assert.ok(matches('3n', ['3n'], 'exact'));
});

test('a sign written =< or => keeps its sign, and "x =" before a number is still dropped', () => {
  assert.ok(matches('x=>1', ['x>=1'], 'exact'));
  assert.ok(matches('x=<6', ['x<=6'], 'exact'));
  assert.ok(matches('x =< -5 or x => 1', ['x<=-5 or x>=1'], 'exact'));
  assert.ok(!matches('x=>2', ['x>=1'], 'exact'));
  assert.ok(matches('x=3', ['3'], 'value'));
  assert.ok(matches('x = -4 or x = 3', ['-4 or 3'], 'exact'));
});

test('a digit before the word root: 6root2, 3root5, -2root2', () => {
  assert.ok(matches('6root2', ['6sqrt(2)']));
  assert.ok(matches('3root5', ['3sqrt(5)']));
  assert.ok(matches('-2root2', ['-2sqrt(2)']));
  assert.ok(!matches('6root3', ['6sqrt(2)']));
});

test('a comma between inequality pieces that cannot both hold means "or"', () => {
  assert.ok(matches('x<-1, x>7', ['x<-1 or x>7'], 'exact'));
  assert.ok(matches('-2<x<-1, 3<x<6', ['-2<x<-1 or 3<x<6'], 'exact'));
  assert.ok(matches('x>=-1, x<4', ['-1<=x<4'], 'exact')); // pieces that overlap are still one chain
  assert.ok(!matches('x<-1, x>8', ['x<-1 or x>7'], 'exact'));
});

test('"and" between inequality pieces stays "and"; only a comma means "or"', () => {
  assert.ok(!matches('x<-1 and x>3', ['x<-1 or x>3', 'x>3 or x<-1'], 'exact'));
  assert.ok(!matches('-2<x<-1 and 3<x<6', ['-2<x<-1 or 3<x<6'], 'exact'));
  assert.ok(matches('x<-1, x>3', ['x<-1 or x>3'], 'exact'));
  assert.ok(matches('x>=-1 and x<4', ['-1<=x<4'], 'exact'));
});

test('a lone letter n or u after a number is algebra, not a unit', () => {
  assert.ok(matches('4 n', ['4n'], 'exact'));
  assert.ok(matches('3 n', ['3n'], 'value'));
  assert.ok(!matches('4', ['4u^2'], 'exact'));
  assert.ok(!matches('3', ['3u^2'], 'value'));
  assert.ok(matches('12 N', ['12'], 'value'));
  assert.ok(matches('4.5 u^2', ['9/2'], 'value'));
});

test('±7 and +-7 are the two numbers 7 and -7', () => {
  for (const form of ['±7', '+-7', '+/-7', 'x=±7']) {
    assert.ok(!matches(form, ['(7,-7)', '7,-7'], 'exact'), form); // a coordinate pair or vector is not "plus or minus"
    assert.ok(matches(form, ['7 or -7']), form);
  }
  assert.ok(!matches('±7', ['7']));
  assert.ok(!matches('±6', ['7 or -7']));
});

test('interval notation is read as an inequality only where the key is one', () => {
  assert.ok(matches('(-1,5)', ['-1<x<5'], 'exact'));
  assert.ok(matches('[-1,5)', ['-1<=x<5'], 'exact'));
  assert.ok(matches('(1,∞)', ['x>1'], 'exact'));
  assert.ok(matches('(-∞,3]', ['x<=3'], 'exact'));
  assert.ok(!matches('(-1,6)', ['-1<x<5'], 'exact'));
  assert.ok(matches('(-1,5)', ['(-1,5)'], 'exact')); // a coordinate pair stays a coordinate pair
  assert.ok(!matches('(-1,5)', ['(5,-1)'], 'exact'));
});

test('a list of angles may carry the word "degrees" and use commas or "and"', () => {
  for (const form of ['30 degrees, 150 degrees', '30 degrees and 150 degrees', '150 degrees, 30 degrees', '30°, 150°', '30, 150']) {
    assert.ok(matches(form, ['30 or 150']), form);
  }
  assert.ok(!matches('30 degrees, 140 degrees', ['30 or 150']));
});

// ---------- round 7: function names, prefixes, series, equations ----------

test('a function name such as ln or sin is one symbol, never a product of letters', () => {
  const no = (typed, keys) => assert.ok(!matches(typed, keys, 'exact'), `${typed} should not match ${keys}`);
  const ok = (typed, keys) => assert.ok(matches(typed, keys, 'exact'), `${typed} should match ${keys}`);
  for (const typed of ['ln3-ln2', 'ln1', '(1/3)ln4', 'ln5-ln4', 'ln3-ln4']) no(typed, ['ln(4/3)', 'ln4-ln3']);
  for (const typed of ['ln6', '2ln3', 'ln23', 'ln2*3', 'ln8']) no(typed, ['3ln2']);
  no('5ln1', ['ln5']);
  no('ln7-ln2', ['ln5']);
  no('2sinx', ['2cosx']);
  no('sinxcosx', ['2sinxcosx']);
  no('cos^2x', ['sin^2x']);
  no('ln(x)-4', ['ln(x-4)']);
  ok('ln(4/3)', ['ln(4/3)', 'ln4-ln3']);
  ok('ln4-ln3', ['ln(4/3)', 'ln4-ln3']);
  ok('ln 5', ['ln5']); ok('ln(5)', ['ln5']); ok('3 ln 2', ['3ln2']); ok('3ln(2)', ['3ln2']);
  ok('ln(-4+x)', ['ln(x-4)']);
  ok('2cosxsinx', ['2sinxcosx']); ok('2sin(x)cos(x)', ['2sinxcosx']);
  ok('cos(x)+sin(x)', ['sinx+cosx']);
  ok('2(cosx)^2', ['2cos^2x']); ok('2cos(x)^2', ['2cos^2x']);
  ok('csc^2x', ['cosec^2x']);
  ok('sin^-1(x)', ['arcsin(x)']);
  ok('3sin2x', ['3sin(2x)']);
});

test('sinh, cosh and tanh are one symbol each, never sin, cos or tan followed by the letter h', () => {
  const no = (typed, keys) => assert.ok(!matches(typed, keys, 'exact'), `${typed} should not match ${keys}`);
  const ok = (typed, keys) => assert.ok(matches(typed, keys, 'exact'), `${typed} should match ${keys}`);
  ok('sinh(2x)', ['sinh(2x)']); ok('sinh2x', ['sinh(2x)']); ok('2sinhxcoshx', ['2sinh(x)cosh(x)']);
  ok('cosh^2(x)-1', ['cosh(x)^2-1']); ok('tanh(x)', ['tanh(x)']); ok('sech(x)', ['sech(x)']);
  no('sin(2x)', ['sinh(2x)']); no('sinh(2x)', ['sin(2x)']); no('cosh(x)', ['sinh(x)']); no('tanh(2x)', ['tanh(x)']);
  no('2sinh(x)', ['sinh(2x)']);
});

test('arsinh, arcosh and artanh are one symbol each, and the arc and power spellings mean the same function', () => {
  const no = (typed, keys) => assert.ok(!matches(typed, keys, 'exact'), `${typed} should not match ${keys}`);
  const ok = (typed, keys) => assert.ok(matches(typed, keys, 'exact'), `${typed} should match ${keys}`);
  ok('arsinh(2x)', ['arsinh(2x)']); ok('arsinh2x', ['arsinh(2x)']); ok('2arcosh(x)', ['2arcosh(x)']);
  ok('artanh(x)', ['artanh(x)']); ok('arcsinh(x)', ['arsinh(x)']); ok('arccosh(x)', ['arcosh(x)']); ok('arctanh(x)', ['artanh(x)']);
  ok('sinh^-1(x)', ['arsinh(x)']); ok('cosh^(-1)(x)', ['arcosh(x)']); ok('tanh^-1(x)', ['artanh(x)']);
  ok('ln(x+sqrt(x^2+1))', ['ln(x+sqrt(x^2+1))']);
  no('arsinh(x)', ['arcosh(x)']); no('arcosh(x)', ['artanh(x)']); no('arsinh(2x)', ['arsinh(x)']);
  no('arcsin(x)', ['arsinh(x)']); no('arsinh(x)', ['arcsin(x)']); no('sinh(x)', ['arsinh(x)']); no('sinh^-1(x)', ['sinh(x)']);
  ok('arcsin(x)', ['arcsin(x)']); ok('sin^-1(x)', ['arcsin(x)']);
});

test('function names give honest feedback: a different log is not "equal to the answer"', async () => {
  const { feedbackFor } = await import('../public/js/book-answer.mjs');
  assert.doesNotMatch(feedbackFor('ln7-ln2', ['ln5']) ?? '', /equal to the answer/);
  assert.doesNotMatch(feedbackFor('5ln1', ['ln5']) ?? '', /equal to the answer/);
  assert.equal(sameAlgebra('ln7-ln2', 'ln5'), null);
  assert.equal(sameAlgebra('ln2+ln2', '2ln2'), 'longer', 'genuinely equal, but not simplified');
  assert.equal(sameAlgebra('ln(2)', 'ln2'), 'same');
});

test('a name before "=" is ignored where the question uses it: sequences, series, derivatives, Greek letters and functions', () => {
  for (const typed of ['S_10=1060', 'S10=1060', 'S_10 = 1060', 's10=1060']) assert.ok(matches(typed, ['1060'], 'value', 'Find S_10.'), typed);
  for (const typed of ['u_n=3n+1', 'un=3n+1', 'u_n = 3n + 1']) assert.ok(matches(typed, ['3n+1'], 'exact', 'Find a formula for u_n.'), typed);
  assert.ok(matches('u_13=40', ['40'], 'value', 'Work out u_13.'));
  for (const typed of ['S\u221e=8', 'S_\u221e=8', 'S_inf=8', 'S_infinity=8']) assert.ok(matches(typed, ['8'], 'value', 'Find the sum to infinity, S_\u221e.'), typed);
  for (const typed of ['dy/dx=6x', 'dy/dx = 6x', 'd2y/dx2=6x', 'd^2y/dx^2=6x']) assert.ok(matches(typed, ['6x'], 'exact', 'Find dy/dx and d^2y/dx^2.'), typed);
  for (const typed of ["f'(x)=6x", "y'=6x"]) assert.ok(matches(typed, ['6x'], 'exact', "Find f'(x), also written y'."), typed);
  for (const typed of ['\u03b1=30', 'alpha=30']) assert.ok(matches(typed, ['30'], 'value', 'Find the angle \u03b1.'), typed);
  for (const typed of ['\u03b8 = 30', 'theta = 30']) assert.ok(matches(typed, ['30'], 'value', 'Solve for theta.'), typed);
  for (const typed of ['sin t = 0.8', 'sin(t)=0.8']) assert.ok(matches(typed, ['0.8'], 'value', 'Find sin t.'), typed);
  assert.ok(!matches('S_10=1061', ['1060'], 'value', 'Find S_10.'));
  assert.ok(!matches('dy/dx=6x', ['6x^2'], 'exact', 'Find dy/dx.'));
  // The short names main always dropped still need no mention in the question.
  for (const typed of ['x=5', 'y = 5', 'ab=5', 'f(x)=5', 'f^(-1)(x)=5']) assert.ok(matches(typed, ['5']), typed);
});

test('an equation is never cut down to its right-hand side', () => {
  assert.ok(!matches('x(x-5)=0', ['x(x+3)=0'], 'exact'));
  assert.ok(!matches('x(x-5)=0', ['x(x+3)=0'], 'value'));
  assert.ok(matches('x(x+3)=0', ['x(x+3)=0'], 'exact'));
  assert.ok(matches('y=2x', ['2x'], 'exact'), 'y= before an expression is still a prefix');
  assert.ok(matches('h(t-3)=x^2', ['x^2'], 'exact'), 'a function of another letter is still a prefix');
  assert.ok(!matches('xy=12', ['x+y=12'], 'exact'));
});

test('a typed series may end in +... or an ellipsis; a leading plus sign is fine', () => {
  for (const typed of ['1+4x+12x^2+...', '1+4x+12x^2...', '1+4x+12x^2+\u2026', '1+4x+12x^2 + ...', '1+4x+12x^2\u2026']) assert.ok(matches(typed, ['1+4x+12x^2'], 'exact'), typed);
  assert.ok(!matches('1+4x+13x^2+...', ['1+4x+12x^2'], 'exact'));
  for (const typed of ['5, 8, 11, ...', '5,8,11...']) assert.ok(matches(typed, ['5,8,11'], 'exact'), typed);
  assert.ok(matches('+0.2', ['0.2']));
  assert.ok(matches('+0.2', ['0.2'], 'exact'));
  assert.ok(!matches('+0.2', ['-0.2']));
  assert.ok(matches('+-7', ['7 or -7']), 'plus-minus is not a leading plus');
});

test('vulgar fraction characters and spaced thousands are read as numbers', () => {
  assert.ok(matches('\u00bd', ['1/2']));
  assert.ok(matches('\u00bd', ['1/2'], 'exact'));
  assert.ok(matches('\u2212\u00bd', ['-1/2']));
  assert.ok(matches('1\u00bd', ['3/2']));
  assert.ok(matches('\u00bc', ['0.25']));
  assert.ok(!matches('\u00bd', ['1/3']));
  assert.ok(matches('\u00bdsqrt(3)', ['(1/2)sqrt(3)'], 'exact'));
  assert.ok(!matches('1/2sqrt(3)', ['\u00bdsqrt(3)', '(1/2)sqrt(3)'], 'exact'), '1/2sqrt(3) could mean 1/(2sqrt3): a key written with the half sign does not let it through');
  for (const typed of ['1 060', '1\u2009060', '1,060', '1\u202f060']) assert.ok(matches(typed, ['1060']), typed);
  assert.ok(matches('13 467', ['13467']));
  assert.ok(matches('1 060', ['1060'], 'exact'));
  assert.ok(matches('1,060', ['1060'], 'exact'));
  assert.ok(!matches('1 06', ['106']));
  assert.ok(!matches('1 060', ['1061']));
  assert.ok(matches('4 100', ['(4,100)']), 'a pair key still reads two numbers');
  assert.ok(matches('1 5', ['1 or 5']), 'a list key still reads a list');
});

test('ordinals, years, weeks and days are units on a whole number', () => {
  for (const typed of ['9th', '9 th', '9th term']) assert.ok(matches(typed, ['9']), typed);
  for (const typed of ['year 13', 'Year 13', '13th year', '13 years']) assert.ok(matches(typed, ['13']), typed);
  for (const typed of ['week 16', '16 weeks', '16th week', '16 days', '16 months']) assert.ok(matches(typed, ['16']), typed);
  assert.ok(matches('8 mins', ['8']));
  assert.ok(matches('8 minutes', ['8']));
  assert.ok(!matches('10th', ['9']));
  assert.ok(!matches('year 12', ['13']));
  assert.ok(matches('3h', ['3h'], 'exact'));
  assert.ok(!matches('3', ['3h'], 'exact'));
});

test('a list of numbers may carry a unit on each number', () => {
  for (const typed of ['8 mins or 16 mins', '8 minutes and 16 minutes', '16 mins, 8 mins', '8 or 16 mins']) assert.ok(matches(typed, ['8 or 16']), typed);
  assert.ok(!matches('8 mins or 15 mins', ['8 or 16']));
  assert.ok(!matches('8 mins', ['8 or 16']));
});

test('a whole-number root typed as a power is the root', () => {
  assert.ok(matches('3^(1/2)', ['sqrt3'], 'exact'));
  assert.ok(matches('13^(1/2)', ['sqrt(13)'], 'exact'));
  assert.ok(matches('2*3^(1/2)', ['2sqrt3'], 'exact'));
  assert.ok(matches('3^0.5', ['sqrt3'], 'exact'));
  assert.ok(!matches('3^(1/2)', ['sqrt2'], 'exact'));
  assert.ok(!matches('3^(1/3)', ['sqrt3'], 'exact'));
  assert.ok(matches('x^(1/2)', ['x^(1/2)'], 'exact'));
  assert.ok(!matches('x/2', ['x^(1/2)'], 'exact'));
});

test('a product of two numbers is not the digits run together', () => {
  assert.ok(!matches('2*3', ['23'], 'exact'));
  assert.ok(!matches('2 * 3', ['23'], 'exact'));
  assert.ok(matches('4*3^(n-1)', ['4*3^(n-1)'], 'exact'));
  assert.ok(matches('4.6*10^6', ['4.6x10^6'], 'exact'));
  assert.ok(!matches('53^(n-1)', ['5*3^(n-1)'], 'exact'));
  assert.ok(matches('5 3^(n-1)', ['5*3^(n-1)'], 'exact'), 'a space between numbers is a multiplication');
  assert.ok(matches('2^3 3^2', ['2^3*3^2'], 'exact'));
  assert.ok(!matches('0.53x^(1/2)', ['0.5*3x^(1/2)'], 'exact'));
});

test('a name, a plus sign or a series end inside brackets or after another name is still dropped', () => {
  assert.ok(matches('y=f^-1(x)=(x-4)/3', ['(x-4)/3', 'f^-1(x)=(x-4)/3'], 'exact'));
  assert.ok(matches('f^ - 1(x) = (x - 4) / 3', ['(x-4)/3', 'f^-1(x)=(x-4)/3'], 'exact'));
  assert.ok(matches('{+12}', ['+12', '12']));
  assert.ok(matches('{1+4x+12x^2+...}', ['1+4x+12x^2'], 'exact'));
  assert.ok(matches('(cos)', ['cosine', 'cos'], 'exact'), 'a bare function name is a word');
});

test('an equation is right with its terms in another order or its sides swapped, never as another equation', () => {
  const ok = (typed, keys) => assert.ok(matches(typed, keys, 'exact'), `${typed} should match ${keys}`);
  const no = (typed, keys) => assert.ok(!matches(typed, keys, 'exact'), `${typed} should not match ${keys}`);
  ok('y^2+x^2=25', ['x^2+y^2=25']);
  ok('x^2+y^2=7^2', ['x^2+y^2=49']);
  ok('25=x^2+y^2', ['x^2+y^2=25']);
  ok('(1-x)^2+(y-4)^2=20', ['(x-1)^2+(y-4)^2=20']);
  ok('(y-4)^2+(1-x)^2=20', ['(x-1)^2+(y-4)^2=20']);
  no('x^2+y^2=24', ['x^2+y^2=25']);
  no('x^2+y^2=5', ['x^2+y^2=25']);
  no('x^2-y^2=25', ['x^2+y^2=25']);
  no('x^2+y^2-25=0', ['x^2+y^2=25']); // moving terms changes the form asked for
  no('2x+3y=5', ['2x+3y-5=0']);
  no('-2x-3y+5=0', ['2x+3y-5=0']);
  no('(x+1)^2+(y-4)^2=20', ['(x-1)^2+(y-4)^2=20']);
  no('x^2+2x+1+(y-4)^2=20', ['(x-1)^2+(y-4)^2=20']);
  assert.ok(matches('(1-x)^2', ['(x-1)^2'], 'exact'));
  assert.ok(matches('y^2+x^2=25', ['x^2+y^2=25'], 'value'));
  no('(y-5)^2+(x-2)^2=9 years', ['(x-2)^2+(y-5)^2=9']);
  no('(y-5)^2+(x-2)^2=9th', ['(x-2)^2+(y-5)^2=9']);
  ok('w<=1 200', ['w<=1200']); // a thousands space inside an inequality
});

test('an inequality typed for a number gets a clear message, not a pass', async () => {
  const { feedbackFor } = await import('../public/js/book-answer.mjs');
  for (const typed of ['|x|<1/2', 'abs(x)<1/2', '|x| < 0.5']) {
    assert.ok(!matches(typed, ['1/2']), typed);
    assert.match(feedbackFor(typed, ['1/2']) ?? '', /only the number/, typed);
  }
  for (const typed of ['n>=9', 'n\u22659', 'n \u2265 9', 'n=>9']) {
    assert.ok(!matches(typed, ['9']), typed);
    assert.match(feedbackFor(typed, ['9']) ?? '', /only the number/, typed);
  }
  assert.doesNotMatch(feedbackFor('n>=8', ['9']) ?? '', /only the number/);
  assert.ok(matches('x>=9', ['x>=9'], 'exact'));
});

// ---------- round 7 review: calendar units, spaced keys, prefixes on keys, loose forms ----------

test('days, weeks, months and years are units of time: the wrong one is not accepted', async () => {
  const { unitMismatch } = await import('../public/js/book-answer.mjs');
  const Q = 'How many days would 6 painters take? 4 painters take 9 days, so 6 painters take 6 days.';
  assert.ok(!matches('6 weeks', ['6'], 'value', 'How many days would 6 painters take?'));
  assert.ok(!matches('6 weeks', ['6'], 'value', Q));
  assert.ok(!matches('6 hours', ['6'], 'value', Q));
  assert.ok(matches('6 days', ['6'], 'value', Q));
  assert.ok(matches('6', ['6'], 'value', Q));
  assert.ok(!matches('28.1 months', ['28.1'], 'value', 'After how many years is the value below 500? t = 28.1 years.'));
  assert.ok(matches('28.1 years', ['28.1'], 'value', 'After how many years is the value below 500? t = 28.1 years.'));
  assert.equal(unitMismatch('10.4 weeks', 'How many days until it reaches 50? 10.4 days.'), true);
});

test('on every page, a question asking how many days, weeks, months or years rejects another calendar unit', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const { join } = await import('node:path');
  const root = join(import.meta.dirname, '..', 'src', 'pages', 'courses');
  const units = ['days', 'weeks', 'months', 'years'];
  const plain = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\{m:([^}]*)\}/g, '$1');
  let checked = 0;
  const wrong = [];
  for (const book of ['gcse', 'a-level']) {
    for (const file of readdirSync(join(root, book)).filter((f) => f.endsWith('.html'))) {
      const html = readFileSync(join(root, book, file), 'utf8');
      for (const part of html.split(/(?=<div class="q")/).filter((x) => x.startsWith('<div class="q"'))) {
        const attrs = /^<div class="q"([^>]*)>/.exec(part)[1];
        const keys = (/data-answers="([^"]*)"/.exec(attrs)?.[1] ?? '').split(';').map((x) => x.trim()).filter(Boolean);
        const mode = /data-mode="exact"/.test(attrs) ? 'exact' : 'value';
        const qtext = plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(part)?.[1] ?? '');
        const asked = /how many (days|weeks|months|years)/i.exec(qtext)?.[1]?.toLowerCase();
        if (!asked || !keys.length || !/^\d+(\.\d+)?$/.test(keys[0])) continue;
        const context = `${qtext} ${plain(/<div class="solution">([\s\S]*?)<\/div>/.exec(part)?.[1] ?? '')}`;
        checked += 1;
        if (!matches(`${keys[0]} ${asked}`, keys, mode, context)) wrong.push(`${file}: "${keys[0]} ${asked}" rejected`);
        for (const other of units.filter((u) => u !== asked && !new RegExp(`\\b${u.slice(0, -1)}`, 'i').test(context))) {
          if (matches(`${keys[0]} ${other}`, keys, mode, context)) wrong.push(`${file}: "${keys[0]} ${other}" accepted for "how many ${asked}"`);
        }
      }
    }
  }
  assert.ok(checked > 3, `found the calendar questions (${checked})`);
  assert.deepEqual(wrong, []);
});

test('a key written with a thousands space accepts itself and the unspaced number', () => {
  assert.ok(matches('10 000', ['10 000']));
  assert.ok(matches('10000', ['10 000']));
  assert.ok(matches('13 467', ['13 467']));
  assert.ok(matches('1 060.5', ['1 060.5']));
  assert.ok(matches('10 000 cm\u00b2', ['10 000']));
  assert.ok(matches('10000', ['10 000'], 'exact'));
  assert.ok(matches('10 000', ['10000'], 'exact'));
  assert.equal(parseNumber('10 000'), 10000);
  assert.ok(!matches('10 001', ['10 000']));
});

test('a name before "=" in the key must not be swapped for another name', () => {
  assert.ok(!matches('cos x = 0.8', ['sin x = 0.8']));
  assert.ok(!matches('y=2x+1', ['ln y = 2x+1'], 'exact'));
  assert.ok(!matches('log y=3x', ['ln y=3x'], 'exact'));
  assert.ok(!matches('dx/dt=3t', ['dy/dt=3t'], 'exact'));
  assert.ok(!matches('dy/dx=3', ['d2y/dx2=3'], 'exact'));
  assert.ok(!matches('T_n=3n+1', ['u_n=3n+1'], 'exact'));
  assert.ok(!matches('u_n=3n+1', ['S_n=3n+1'], 'exact'));
  assert.ok(!matches('S_inf=8', ['S_10=8']));
  assert.ok(matches('ln y = 2x+1', ['ln y = 2x+1'], 'exact'));
  assert.ok(matches('2x+1', ['ln y = 2x+1'], 'exact'), 'leaving the name off is still fine');
  assert.ok(matches('S10=8', ['S_10=8']), 'the same name written another way');
  assert.ok(matches('u_n=3n+1', ['3n+1'], 'exact', 'Find u_n.'), 'a key with no name takes a name the question uses');
  assert.ok(!matches('T_n=3n+1', ['3n+1', 'u_n=3n+1'], 'exact', 'Find u_n.'), 'one named key: the typed name must be that one');
});

test('where no key has a name, a typed name must be one the question uses (or a short one main always dropped)', () => {
  assert.ok(!matches('S_5=1060', ['1060'], 'value', 'Find S_10.'));
  assert.ok(!matches('S_9=1060', ['1060'], 'value', 'Find S_10.'));
  assert.ok(!matches('u_3=7', ['7'], 'value', 'Work out u_4.'));
  assert.ok(!matches('wrong=12', ['12'], 'value', 'Work out 3 x 4.'));
  assert.ok(!matches('radius=5', ['5'], 'value', 'Find the diameter.'));
  assert.ok(matches('radius=5', ['5'], 'value', 'Find the radius.'));
  assert.ok(!matches('f1(x)=x^3', ['x^3'], 'exact', 'Find f(x).'));
  assert.ok(!matches('S_10=1060', ['1060']), 'with no question text, only the short names');
});

test('a right value under a name the question does not use gets a message about the name, not "very near"', async () => {
  const { feedbackFor } = await import('../public/js/book-answer.mjs');
  assert.match(feedbackFor('S_9=1060', ['1060'], 'Find S_10.') ?? '', /name before the "="/);
  assert.match(feedbackFor('theta=2', ['2'], 'Solve 3x = 6.') ?? '', /name before the "="/);
  assert.doesNotMatch(feedbackFor('S_9=1061', ['1060'], 'Find S_10.') ?? '', /name before the "="/);
  assert.doesNotMatch(feedbackFor('1061', ['1060'], 'Find S_10.') ?? '', /name before the "="/);
});

test('a labelled answer is right only with each value against its own name', async () => {
  const keys = ['5 or 0.927', '5, 0.927', 'R=5, alpha=0.927', 'R=5 and alpha=0.927'];
  for (const typed of ['R=5, alpha=0.927', 'alpha=0.927, R=5', 'R=5 and \u03b1=0.927', '\u03b1=0.927 and R=5', '5, 0.927', '0.927 or 5']) assert.ok(matches(typed, keys, 'value'), typed);
  for (const typed of ['R=0.927, alpha=5', 'alpha=5, R=0.927', 'R=0.927 and alpha=5', '\u03b1=5, R=0.927', 'R=5, lapha=0.927']) assert.ok(!matches(typed, keys, 'value'), typed);
  assert.ok(matches('b=-8, a=-1', ['(-1,-8)', 'a=-1,b=-8'], 'exact'));
  assert.ok(!matches('a=-8, b=-1', ['(-1,-8)', 'a=-1,b=-8'], 'exact'));
  // Every labelled key on the pages: its values swapped between the names is wrong.
  const { readFileSync, readdirSync } = await import('node:fs');
  const { join } = await import('node:path');
  const root = join(import.meta.dirname, '..', 'src', 'pages', 'courses');
  const decode = (t) => t.replace(/&alpha;/g, '\u03b1').replace(/&theta;/g, '\u03b8').replace(/&minus;/g, '-').replace(/&amp;/g, '&');
  let checked = 0;
  const wrong = [];
  for (const book of ['gcse', 'a-level']) {
    for (const file of readdirSync(join(root, book)).filter((f) => f.endsWith('.html'))) {
      const html = readFileSync(join(root, book, file), 'utf8');
      for (const part of html.split(/(?=<div class="q")/).filter((x) => x.startsWith('<div class="q"'))) {
        const attrs = /^<div class="q"([^>]*)>/.exec(part)[1];
        const all = decode(/data-answers="([^"]*)"/.exec(attrs)?.[1] ?? '').split(';').map((x) => x.trim()).filter(Boolean);
        const mode = /data-mode="exact"/.test(attrs) ? 'exact' : 'value';
        const context = part.replace(/<[^>]+>/g, ' ');
        for (const key of all) {
          const m = /^\s*(\S+?)\s*=\s*(\S+?)\s*(,|and)\s*(\S+?)\s*=\s*(\S+?)\s*$/.exec(key);
          if (!m || m[2] === m[5]) continue;
          checked += 1;
          const swapped = `${m[1]}=${m[5]}, ${m[4]}=${m[2]}`;
          if (matches(swapped, all, mode, context)) wrong.push(`${file}: "${swapped}" accepted for "${key}"`);
        }
      }
    }
  }
  assert.ok(checked > 10, `found labelled keys (${checked})`);
  assert.deepEqual(wrong, []);
});

test('a time unit is not accepted where the question uses no unit of time', () => {
  assert.ok(!matches('8 days', ['8'], 'value', 'Find the length in cm. It is 8 cm.'));
  assert.ok(!matches('year 13', ['13'], 'value', 'Find the length in cm. It is 13 cm.'));
  assert.ok(!matches('2 or 3 hours', ['2 or 3'], 'value', 'Solve x^2-5x+6=0.'));
  assert.ok(matches('2 or 3', ['2 or 3'], 'value', 'Solve x^2-5x+6=0.'));
  assert.ok(matches('8 days', ['8'], 'value', 'How many days does it take?'));
  assert.ok(matches('8 or 16 mins', ['8 or 16'], 'value', 'After how many minutes is it 20 degrees?'));
  assert.ok(matches('13th', ['13'], 'value', 'Which term is the first over 100?'));
  assert.ok(matches('5sec^2(5x)', ['5sec^2(5x)'], 'exact', 'Differentiate y=tan(5x). Type it like 3sec^2(2x).'), 'sec here is secant, not seconds');
  assert.ok(matches('2sec x', ['2secx'], 'exact', 'Differentiate y=2tan x.'));
});

test('thousands spacing needs a real number: no leading zero, and not on a clock time', () => {
  for (const typed of ['0 500', '00 500', '000 500', '-0 500']) assert.ok(!matches(typed, ['500']), typed);
  assert.ok(!matches('010 000', ['10000']));
  assert.ok(matches('10 000', ['10000']));
  assert.ok(!matches('1,205', ['12:05', '1205', '12.05'], 'exact'));
  assert.ok(!matches('1 205', ['12:05', '1205', '12.05'], 'exact'));
  assert.ok(matches('1205', ['12:05', '1205', '12.05'], 'exact'));
});

test('a space after a number ends a function argument: "ln 2 x" is x ln 2', () => {
  assert.ok(matches('ln 2 x', ['xln2'], 'exact'));
  assert.ok(matches('x ln 2', ['xln2'], 'exact'));
  assert.ok(!matches('ln 2x', ['xln2'], 'exact'), 'ln 2x is ln(2x)');
});

test('an English word is compared as written, never as letters', () => {
  assert.ok(!matches('cosien', ['cosine'], 'exact'));
  assert.ok(!matches('enisoc', ['cosine'], 'exact'));
  assert.ok(matches('cosine', ['cosine'], 'exact'));
  assert.ok(matches('Cosine', ['cosine'], 'exact'));
  assert.ok(matches('xsinx', ['xsinx'], 'exact'));
  assert.ok(matches('sinxcosx', ['cosxsinx'], 'exact'));
});

test('a trailing pi is dropped only where the question asks for the number in front of the pi', () => {
  const INTEGRAL = 'Find the exact value of int_0^(frac(pi, 6)) cos 3x dx. [1/3 sin 3x] from 0 to frac(pi, 6) = 1/3.';
  assert.ok(!matches('1/3pi', ['1/3'], 'value', INTEGRAL));
  assert.ok(matches('1/3', ['1/3'], 'value', INTEGRAL));
  assert.ok(!matches('4pi', ['4'], 'value', 'Solve for 0<=x<=2pi. x = 4.'));
  assert.ok(!matches('62.8pi', ['62.8'], 'value', 'A circle has a diameter of 20 cm. Work out its circumference. C = \u03c0 \u00d7 20 = 62.8 cm.'));
  assert.ok(!matches('6pi', ['6'], 'value', 'A circle has an area of 36\u03c0 cm\u00b2. What is its radius?'));
  const FRONT = 'A circle has a radius of 6 cm. Its area is ___\u03c0 cm\u00b2. Type the number that goes in front of the \u03c0.';
  assert.ok(matches('36\u03c0', ['36'], 'value', FRONT));
  assert.ok(matches('36 pi', ['36'], 'value', FRONT));
  assert.ok(!matches('37pi', ['36'], 'value', FRONT));
});

test('"..." after a plain number is a cut-off decimal, not a series: it is not read as the number', () => {
  assert.ok(!matches('4.12...', ['4.12']));
  assert.ok(!matches('27.3\u2026', ['27.3']));
  assert.ok(!matches('8...', ['8']));
  assert.ok(matches('1+4x+...', ['1+4x'], 'exact'));
  assert.ok(matches('1+4x...', ['1+4x'], 'exact'));
  assert.ok(matches('5, 8, 11, ...', ['5,8,11'], 'exact'));
});

test('an ordinal needs its right ending: 1st, 2nd, 3rd, 4th, 11th, 12th, 13th, 21st', () => {
  for (const [typed, key] of [['1st', '1'], ['2nd', '2'], ['3rd', '3'], ['4th', '4'], ['11th', '11'], ['12th', '12'], ['13th', '13'], ['21st', '21'], ['22nd', '22'], ['103rd', '103']]) assert.ok(matches(typed, [key]), typed);
  for (const [typed, key] of [['1th', '1'], ['2th', '2'], ['3th', '3'], ['11st', '11'], ['4rd', '4']]) assert.ok(!matches(typed, [key]), typed);
});

test('loose forms equal in value are not the exact form: leading zeros, times 1, 0^2', () => {
  const no = (typed, keys) => assert.ok(!matches(typed, keys, 'exact'), `${typed} should not match ${keys}`);
  no('x^2+y^2=00', ['x^2+y^2=0']);
  no('x^2+y^2=0^2', ['x^2+y^2=0']);
  no('1(x-2)^2+(y-5)^2=9', ['(x-2)^2+(y-5)^2=9']);
  no('ln(4)1', ['ln4']);
  no('6sint1', ['6sint']);
  no('00.5+0.25x', ['0.5+0.25x']);
  no('1x+2', ['x+2']);
  assert.ok(matches('x^2+y^2=7^2', ['x^2+y^2=49'], 'exact'), 'a radius squared is still fine');
  assert.ok(matches('cos(x)2', ['2cosx'], 'exact'));
  assert.ok(matches('0.5+0.25x', ['0.5+0.25x'], 'exact'));
  assert.ok(matches('x+10', ['10+x'], 'exact'));
});

test('exact mode with the simplified option (KS3) rejects part-factorised and unsimplified answers', () => {
  const ks3 = { simplified: true };
  assert.ok(!matches('14(x+1.5)', ['7(2x+3)'], 'exact', '', ks3), 'a decimal left inside the bracket is not fully factorised');
  assert.ok(!matches('2x+7*2', ['2x+14'], 'exact', '', ks3), 'arithmetic left undone');
  assert.ok(!matches('2x+7×2', ['2x+14'], 'exact', '', ks3));
  assert.ok(matches('7(2x+3)', ['7(2x+3)'], 'exact', '', ks3));
  assert.ok(matches('0.5(y-1)', ['(y-1)/2'], 'exact', '', ks3), 'a decimal factor is still fine where the key divides');
  assert.ok(matches('5*4(5x+2)^3', ['20(5x+2)^3'], 'exact'), 'without the option (A level) a chain-rule product is fine');
});

test('a counted noun the question uses, or millilitres, is just the number', () => {
  assert.ok(matches('21 beads', ['21'], 'value', 'How many beads are in the bag?'));
  assert.ok(matches('21 bead', ['21'], 'value', 'How many beads are in the bag?'));
  assert.ok(matches('250 millilitres', ['250'], 'value', 'How many millilitres of juice are left?'));
  assert.ok(!matches('21 cats', ['21'], 'value', 'How many beads are in the bag?'), 'a noun the question does not use');
});

test('the simplified option (KS3) refuses half-factorised answers and non-prime factors', () => {
  const ks3 = { simplified: true };
  assert.ok(!matches('2(2x^2+3x)', ['2x(2x+3)'], 'exact', '', ks3), 'the bracket still has a common factor x');
  assert.ok(!matches('x(4x+6)', ['2x(2x+3)'], 'exact', '', ks3), 'the bracket still has a common factor 2');
  assert.ok(matches('2x(2x+3)', ['2x(2x+3)'], 'exact', '', ks3));
  assert.ok(matches('5(2x-5)', ['5(2x-5)'], 'exact', '', ks3));
  assert.ok(!matches('2x9x5', ['2x3^2x5'], 'exact', '', ks3), '9 is not prime');
  assert.ok(!matches('2x3x15', ['2x3^2x5'], 'exact', '', ks3), '15 is not prime');
  assert.ok(!matches('2x3x3x5', ['2x3^2x5'], 'exact', '', ks3), 'a repeated prime goes as a power');
  assert.ok(matches('2x3^2x5', ['2x3^2x5'], 'exact', '', ks3));
  assert.ok(matches('5x3^2x2', ['2x3^2x5'], 'exact', '', ks3), 'any order of the same primes');
});

test('a typed name is judged against every key, even where a bare key is listed too', () => {
  assert.ok(!matches('x=2x+5', ['y=2x+5', '2x+5'], 'exact'));
  assert.ok(matches('y=2x+5', ['y=2x+5', '2x+5'], 'exact'));
  assert.ok(matches('2x+5', ['y=2x+5', '2x+5'], 'exact'));
  assert.ok(matches('x=7', ['7'], 'value'), 'a short name is still fine where no key has a name');
});

test('units written out in words: rates, square and cubic units, and a unit the question does not ask for', () => {
  const ask = (q) => q;
  assert.ok(matches('8 litres per minute', ['8'], 'value', ask('At what rate, in litres per minute, does the tank drain?')));
  assert.ok(matches('15 metres per second', ['15'], 'value', ask('What is the speed, in metres per second?')));
  assert.ok(matches('200 square metres', ['200'], 'value', ask('What is the area, in square metres?')));
  assert.ok(matches('200 m^2', ['200'], 'value', ask('What is the area, in square metres?')));
  assert.ok(!matches('200 metres', ['200'], 'value', ask('What is the area, in square metres?')), 'a length is not an area');
  assert.ok(matches('60 cubic centimetres', ['60'], 'value', ask('Find the volume in cubic centimetres.')));
  assert.ok(!matches('60 centimetres', ['60'], 'value', ask('Find the volume in cubic centimetres.')), 'a length is not a volume');
});

test('a decimal typed without its leading zero is the same number', () => {
  assert.ok(matches('.985', ['0.985'], 'exact'));
  assert.ok(matches('-.5', ['-0.5'], 'value'));
});
