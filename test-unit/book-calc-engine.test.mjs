import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, calculate, formatNumber, tokenize, CalcError, BASIC, SCIENTIFIC, SCIENTIFIC_RADIANS } from '../public/js/book-calc-engine.mjs?m=40'; // same URL as book-calc.mjs uses, so both share one module instance

const val = (text, options) => evaluate(text, options);
const text = (t, options) => calculate(t, options).text;

test('the four operations follow the book: brackets, powers, then x and / left to right, then + and -', () => {
  assert.equal(val('3 + 4 × 2'), 11);
  assert.equal(val('(3 + 4) × 2'), 14);
  assert.equal(val('12 ÷ 3 × 2'), 8);
  assert.equal(val('20 − 4 − 3'), 13);
  assert.equal(val('2 + 3 ^ 2'), 11);
  assert.equal(val('2 ^ 3 ^ 2'), 512);
});

test('a minus in front of a power applies after it, as on school calculators', () => {
  assert.equal(val('-3 ^ 2'), -9);
  assert.equal(val('(-3) ^ 2'), 9);
  assert.equal(val('-3²'), -9);
  assert.equal(val('2 ^ -1'), 0.5);
  assert.equal(val('5 − -2'), 7);
});

test('squares, square roots and implicit multiplication', () => {
  assert.equal(val('7²'), 49);
  assert.equal(val('(1 + 2)²'), 9);
  assert.equal(val('√(49)'), 7);
  assert.equal(val('√49'), 7);
  assert.equal(val('√(3² + 4²)'), 5);
  assert.equal(val('2(3 + 4)'), 14);
  assert.equal(val('3√(16)'), 12);
  assert.equal(val('6 ÷ 2(1 + 2)'), 9);
});

test('unclosed brackets are closed at equals, stray closing brackets are an error', () => {
  assert.equal(val('√(9 + 16'), 5);
  assert.equal(val('(2 + 3'), 5);
  assert.throws(() => val('2 + 3)'), CalcError);
});

test('Ans is the previous answer', () => {
  assert.equal(val('Ans × 2', { ans: 21 }), 42);
  assert.equal(val('Ans + 1'), 1);
});

test('typing slips are syntax errors, impossible sums are math errors', () => {
  for (const bad of ['', '2 +', '× 3', '1.2.3', '2 3', '()', '2 ++', 'abc', '2 $ 3']) {
    assert.throws(() => val(bad), (e) => e instanceof CalcError && e.kind === 'syntax', bad);
  }
  assert.throws(() => val('1 ÷ 0'), (e) => e.kind === 'divzero');
  for (const bad of ['√(-4)', '0 ^ -1']) {
    assert.throws(() => val(bad), (e) => e instanceof CalcError && e.kind === 'math', bad);
  }
  assert.equal(text('1 ÷ 0'), 'Cannot divide by zero');
  assert.equal(text('√(-4)'), 'Cannot work that out');
  assert.equal(text('2 +'), 'Check your sum');
  assert.equal(calculate('2 +').ok, false);
});

test('answers show 10 significant figures like a real calculator', () => {
  assert.equal(text('0.1 + 0.2'), '0.3');
  assert.equal(text('1 ÷ 3'), '0.3333333333');
  assert.equal(text('2 ÷ 3'), '0.6666666667');
  assert.equal(text('√(2)'), '1.414213562');
  assert.equal(text('12345678 × 100'), '1234567800');
  assert.equal(text('12345678 × 1000'), '1.2345678E10');
  assert.equal(text('1.5 × 10 ^ 12'), '1.5E12');
  assert.equal(text('1 ÷ 10 ^ 10'), '1E-10');
  assert.equal(text('0'), '0');
  assert.equal(formatNumber(Infinity), 'Cannot work that out');
  assert.equal(formatNumber(-0.5), '-0.5');
});

test('the book\'s own worked numbers come out right', () => {
  assert.equal(text('73² − 27²'), '4600');
  assert.equal(text('√(52)'), '7.211102551');
  assert.equal(text('60 × 1.15'), '69');
  assert.equal(text('250 × 1.05 ^ 3'), '289.40625');
});

test('keyboard characters work as well as the printed symbols', () => {
  assert.equal(val('6*7'), 42);
  assert.equal(val('84/2'), 42);
  assert.equal(val('50-8'), 42);
});

test('the basic profile has no trigonometry; the scientific profile is ready for it', () => {
  assert.throws(() => val('sin(30)', { profile: BASIC }), CalcError);
  assert.equal(text('sin(30)', { profile: SCIENTIFIC }), '0.5');
  assert.equal(text('cos(60)', { profile: SCIENTIFIC }), '0.5');
  assert.equal(text('tan(45)', { profile: SCIENTIFIC }), '1');
  assert.equal(text('asin(1)', { profile: SCIENTIFIC }), '90');
  assert.equal(text('log(1000)', { profile: SCIENTIFIC }), '3');
  assert.equal(text('2π', { profile: SCIENTIFIC }), '6.283185307');
  assert.equal(text('50%', { profile: SCIENTIFIC }), '0.5');
  assert.throws(() => val('tan(90)', { profile: SCIENTIFIC }), (e) => e.kind === 'math');
  assert.deepEqual(tokenize('2+3').map((t) => t.t), ['num', '+', 'num']);
});

test('huge, tiny and absurd sums never show NaN or Infinity and never throw', () => {
  for (const sum of ['1.797693134862 * 10 ^ 308', '9 ^ 9 ^ 9', '10 ^ 400', '2 ^ 1024']) {
    assert.doesNotMatch(calculate(sum).text, /NaN|Infinity/, sum);
  }
  assert.equal(calculate('1.797693134862 * 10 ^ 308').text, 'Cannot work that out');
  for (const sum of ['1 ÷ 10000000', '2 ÷ 3000000', '1 ÷ 1000000000']) {
    const out = calculate(sum).text;
    assert.doesNotMatch(out, /e/, sum);
    assert.match(out, /^[0-9.]+E-\d+$/, sum);
  }
  assert.equal(calculate('1 ÷ 1000000').text, '0.000001');
  assert.doesNotThrow(() => calculate('('.repeat(20000) + '1'));
  assert.doesNotThrow(() => calculate('-'.repeat(20000) + '1'));
  assert.equal(calculate('('.repeat(20000) + '1').ok, false);
  assert.equal(calculate('-'.repeat(20000) + '1').ok, false);
});

test('scientific extras: cube root, and trig answers free of floating-point noise', () => {
  const sci = { profile: SCIENTIFIC };
  assert.equal(text('∛(27)', sci), '3');
  assert.equal(text('∛(-8)', sci), '-2');
  for (const [sum, shown] of [['sin(180)', '0'], ['cos(90)', '0'], ['tan(180)', '0'], ['sin(30)', '0.5'], ['cos(60)', '0.5'], ['sin(90)', '1'], ['tan(45)', '1']]) {
    assert.equal(text(sum, sci), shown, sum);
  }
  assert.equal(text('sin(40)', sci), '0.6427876097');
  assert.equal(text('tan(50)', sci), '1.191753593');
  assert.equal(text('asin(0.5)', sci), '30');
  assert.equal(text('atan(3 ÷ 4)', sci), '36.86989765');
  assert.equal(text('acos(8 ÷ 13)', sci), '52.02012756');
  assert.equal(text('asin(9 ÷ 6)', sci), 'Cannot work that out');
  assert.equal(text('2 × sin(30)', sci), '1');
  assert.equal(text('4 × sin(70)', sci), '3.758770483');
  assert.equal(text('3 ×10^(5)', sci), '300000');
  assert.equal(text('log(100) + ln(1)', sci), '2');
});

test('every key on the scientific keypad inserts something the engine can read', async () => {
  const { LAYOUTS } = await import('../public/js/book-calc.mjs');
  const layout = LAYOUTS.scientific;
  assert.equal(layout.profile, SCIENTIFIC);
  for (const key of layout.rows.flat().filter((k) => k.action === 'insert' && k.kind !== 'digit')) {
    assert.doesNotThrow(() => tokenize(key.text, SCIENTIFIC), `key ${key.label}`);
  }
  assert.equal(layout.rows.flat().filter((k) => k.action === 'equals').length, 1);
  // every row fills the 5 columns exactly
  for (const row of layout.rows) assert.equal(row.reduce((n, k) => n + (k.span ?? 1), 0), layout.cols);
});

test('rounding noise: sin(30) - 0.5 and 0.1 + 0.2 - 0.3 are exactly 0, like a real calculator', () => {
  const sci = { profile: SCIENTIFIC };
  for (const sum of ['sin(30) − 0.5', 'tan(45) − 1', '2sin(30) − 1', 'cos(60) − 0.5', 'tan(30) × tan(60) − 1']) assert.equal(text(sum, sci), '0', sum);
  assert.equal(text('0.1 + 0.2 − 0.3'), '0');
  assert.equal(text('1 ÷ 3 × 3'), '1');
  assert.equal(text('0.1 × 3'), '0.3');
});

test('Ans can be followed straight by a function or another Ans', () => {
  assert.equal(val('Anssin(30)', { profile: SCIENTIFIC, ans: 5 }), 2.5);
  assert.equal(val('Ans×sin(30)', { profile: SCIENTIFIC, ans: 5 }), 2.5);
  assert.equal(val('AnsAns', { ans: 3 }), 9);
});

test('the radians profile reads angles in radians and gives inverse functions in radians', () => {
  const rad = { profile: SCIENTIFIC_RADIANS };
  assert.equal(text('sin(0.8)', rad), '0.7173560909');
  assert.equal(text('sin(π)', rad), '0');
  assert.equal(text('cos(π)', rad), '-1');
  assert.equal(text('tan(π ÷ 4)', rad), '1');
  assert.equal(text('atan(1)', rad), '0.7853981634');
  assert.equal(text('asin(1) × 2', rad), '3.141592654');
  assert.equal(text('tan(π ÷ 2)', rad), 'Cannot work that out');
  assert.equal(text('log(1000) + 2²', rad), '7'); // everything that is not an angle is unchanged
  assert.equal(text('sin(30)', { profile: SCIENTIFIC }), '0.5'); // degrees is still the default profile
});

test('the e and eˣ keys: e alone is 2.718281828, e^(x) applies to the whole bracket, and ln undoes it', () => {
  assert.equal(text('e', { profile: SCIENTIFIC }), '2.718281828');
  assert.equal(text('e^(1)', { profile: SCIENTIFIC }), '2.718281828');
  assert.equal(text('e^(0)', { profile: SCIENTIFIC }), '1');
  assert.equal(text('e^(−1)', { profile: SCIENTIFIC }), '0.3678794412');
  assert.equal(text('e^(1+1)', { profile: SCIENTIFIC }), '7.389056099');
  assert.equal(text('ln(e^(5))', { profile: SCIENTIFIC }), '5');
  assert.equal(text('ln(e)', { profile: SCIENTIFIC }), '1');
  assert.equal(text('2e', { profile: SCIENTIFIC }), '5.436563657');
  assert.equal(text('e^(1000)', { profile: SCIENTIFIC }), 'Cannot work that out');
});
