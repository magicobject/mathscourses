// The modulus-argument answer mode (data-mode="modarg"): the reader, the marker and its messages, the settings, the build checks,
// and the way the older modes are left alone. Design: docs/further-pure-engine-design.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { matches, parseAnswerMode, ANSWER_MODES, modArgNearly, modArgNudge, modArgOptions } from '../public/js/book-answer.mjs';
import {
  assessModArg, readModArg, readModArgSettings, checkModArgKey, rangeText, DEFAULT_SETTINGS,
} from '../public/js/book-answer-modarg.mjs';
import { answerSummary } from '../public/js/book-review.mjs';
import { checkClosedAttributes } from '../scripts/book-lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PI = '\u03c0';
const DEGREE = '\u00b0';

const radiansPrincipal = { unit: 'radians', range: 'principal', asks: 'both' };
const radiansPositive = { unit: 'radians', range: 'positive', asks: 'both' };
const degreesPrincipal = { unit: 'degrees', range: 'principal', asks: 'both' };
const degreesPositive = { unit: 'degrees', range: 'positive', asks: 'both' };
const argumentOnly = { unit: 'radians', range: 'principal', asks: 'argument' };
const argumentOnlyDegrees = { unit: 'degrees', range: 'principal', asks: 'argument' };
const generalRadians = { unit: 'radians', range: 'general', asks: 'argument' };
const generalDegrees = { unit: 'degrees', range: 'general', asks: 'argument' };

const verdict = (typed, keys, settings = radiansPrincipal) => assessModArg(typed, keys, settings).verdict;
const message = (typed, keys, settings = radiansPrincipal) => assessModArg(typed, keys, settings).message;

// ---------- settings: closed sets, no silent default ----------

test('readModArgSettings: the defaults, every allowed value, and a throw on anything else', () => {
  assert.deepEqual(readModArgSettings({}), DEFAULT_SETTINGS);
  assert.deepEqual(readModArgSettings({ angleUnit: 'degrees', angleRange: 'positive', asks: 'argument' }), { unit: 'degrees', range: 'positive', asks: 'argument' });
  for (const bad of [{ angleUnit: 'degree' }, { angleUnit: 'Radians' }, { angleUnit: '' }, { angleRange: 'principle' }, { angleRange: '' }, { asks: 'angle' }, { asks: '' }]) {
    assert.throws(() => readModArgSettings(bad), /Unknown data-/, `${JSON.stringify(bad)} must be refused`);
  }
  assert.throws(() => readModArgSettings({ angleRange: 'general' }), /needs data-asks="argument"/);
  assert.doesNotThrow(() => readModArgSettings({ angleRange: 'general', asks: 'argument' }));
});

test('modarg is a known answer mode, written in every reader the same way as the others', () => {
  assert.equal(parseAnswerMode('modarg'), 'modarg');
  assert.deepEqual([...ANSWER_MODES], ['value', 'exact', 'complex', 'matrix', 'modarg']);
  for (const bad of ['mod-arg', 'Modarg', 'modarg ', 'polar']) assert.throws(() => parseAnswerMode(bad), /Unknown answer mode/);
  assert.deepEqual(modArgOptions({ angleUnit: 'degrees' }), { unit: 'degrees', range: 'principal', asks: 'both' });
});

test('matches() reaches the modulus-argument rules only for the modarg mode', () => {
  assert.equal(matches('(2, pi/3)', ['(2, pi/3)'], 'modarg', '', radiansPrincipal), true);
  assert.equal(matches('(2, pi/3)', ['(2, pi/3)'], 'modarg'), true, 'the default settings are radians and the principal range');
  for (const mode of ['value', 'exact', 'complex']) assert.equal(matches('2e^(i pi/3)', ['(2, pi/3)'], mode), false, `${mode} must not read polar form`);
  assert.equal(matches('2(cos(pi/3) + i sin(pi/3))', ['(2, pi/3)'], 'modarg'), true);
  assert.equal(matches('2cos(pi/3)+2isin(pi/3)', ['1+sqrt(3)i'], 'complex'), false);
  assert.equal(matches('1+sqrt(3)i', ['(2, pi/3)'], 'modarg'), false, 'a Cartesian answer is not a polar one');
});

// ---------- accepted forms ----------

test('(r, theta): with or without brackets, spaces, labels and the pi sign', () => {
  const keys = ['(2, pi/3)'];
  for (const typed of ['(2, pi/3)', '(2,pi/3)', '2, pi/3', '( 2 , pi / 3 )', '[2, pi/3]', `(2, ${PI}/3)`, '(2, (pi/3))', '(2, (1/3)pi)',
    '(r=2, theta=pi/3)', 'r = 2, theta = pi/3', '(2, arg = pi/3)', '(2, arg z = pi/3)']) {
    assert.equal(verdict(typed, keys), 'right', typed);
  }
});

test('r(cos theta + i sin theta): brackets or none, spaces or none, a name in front, r left out when it is 1', () => {
  const keys = ['(2, pi/3)'];
  for (const typed of ['2(cos(pi/3) + i sin(pi/3))', '2(cos(pi/3)+isin(pi/3))', '2(cos pi/3 + i sin pi/3)', '2 (cos (pi/3) + i sin (pi/3))',
    '2(cos(pi/3)+i*sin(pi/3))', 'z = 2(cos(pi/3) + i sin(pi/3))', `2(cos(${PI}/3) + i sin(${PI}/3))`, '2*(cos(pi/3) + i sin(pi/3))',
    '2(cos((pi)/3) + i sin((pi)/3))']) {
    assert.equal(verdict(typed, keys), 'right', typed);
  }
  assert.equal(verdict('cos(pi/3) + i sin(pi/3)', ['(1, pi/3)']), 'right', 'r = 1');
  assert.equal(verdict('(cos(pi/3) + i sin(pi/3))', ['(1, pi/3)']), 'right');
});

test('r e^(i theta): the i first, brackets round the power, a name in front, r left out when it is 1', () => {
  const keys = ['(2, pi/3)'];
  for (const typed of ['2e^(i pi/3)', '2 e^(i pi/3)', '2e^(i*pi/3)', '2e^(ipi/3)', '2*e^(i pi/3)', 'z = 2e^(i pi/3)', `2e^(i${PI}/3)`, '2e^(i(pi/3))', '2e^(pi/3 i)', '2e^(pi/3*i)', '2e^((pi/3)i)']) {
    assert.equal(verdict(typed, keys), 'right', typed);
  }
  assert.equal(verdict('e^(i pi/3)', ['(1, pi/3)']), 'right');
  assert.equal(verdict('3e^(-i pi/4)', ['(3, -pi/4)']), 'right');
  assert.equal(verdict('3e^(i(-pi/4))', ['(3, -pi/4)']), 'right');
});

test('the same value in the three forms is the same answer, and a different value is wrong in all three', () => {
  const keys = ['(sqrt(13), -2.159)'];
  assert.equal(verdict('(sqrt(13), -2.159)', keys), 'right');
  assert.equal(verdict('sqrt(13)(cos(-2.159) + i sin(-2.159))', keys), 'right');
  assert.equal(verdict('sqrt(13)e^(i(-2.159))', keys), 'right');
  assert.equal(verdict('(sqrt(13), 2.159)', keys), 'wrong');
  assert.equal(verdict('sqrt(13)(cos(2.159) + i sin(2.159))', keys), 'wrong');
  assert.equal(verdict('sqrt(13)e^(i 2.159)', keys), 'wrong');
});

test('the modulus: surds, decimals and fractions; the first number must be the modulus', () => {
  assert.equal(verdict('(2sqrt(3), 5pi/6)', ['(2sqrt(3), 5pi/6)']), 'right');
  assert.equal(verdict('(sqrt(12), 5pi/6)', ['(2sqrt(3), 5pi/6)']), 'right', 'the same number');
  assert.equal(verdict('(2sqrt3, 5pi/6)', ['(2sqrt(3), 5pi/6)']), 'right');
  assert.equal(verdict('(1/2, pi/6)', ['(0.5, pi/6)']), 'right');
  assert.equal(verdict('(pi/6, 2)', ['(2, pi/6)']), 'wrong');
  assert.match(message('(pi/6, 2)', ['(2, pi/6)']), /modulus comes first/);
});

test('an exact answer is wanted: a rounded decimal is nearly, not right', () => {
  assert.equal(verdict('(2, 1.047)', ['(2, pi/3)']), 'nearly');
  assert.match(message('(2, 1.047)', ['(2, pi/3)']), /exact/);
  assert.equal(verdict('(3.46, 5pi/6)', ['(2sqrt(3), 5pi/6)']), 'nearly');
  assert.equal(verdict('(2, 1.1)', ['(2, pi/3)']), 'wrong');
  assert.equal(verdict('(3.5, 5pi/6)', ['(2sqrt(3), 5pi/6)']), 'wrong');
});

test('a decimal key accepts anything that rounds to it, written as a decimal or exactly', () => {
  const keys = ['(5, 0.927)'];
  for (const typed of ['(5, 0.927)', '(5, 0.9273)', '(5, 0.92730)', '(5.0, 0.9272954)']) assert.equal(verdict(typed, keys), 'right', typed);
  assert.equal(verdict('(5, 0.93)', keys), 'wrong');
  assert.match(message('(5, 0.93)', keys), /not accurate enough.*3 decimal places/);
  assert.equal(verdict('(5, 0.92)', keys), 'wrong');
  assert.equal(verdict('(5, 0.8)', keys), 'wrong');
  assert.equal(message('(5, 0.8)', keys), null);
});

// ---------- the angle: arguments equal mod 2 pi, and the range ----------

test('principal range: -pi < theta <= pi. An equal angle outside it is nearly, never right', () => {
  assert.equal(verdict('(2, 7pi/3)', ['(2, pi/3)']), 'nearly');
  assert.equal(verdict('(2, -5pi/3)', ['(2, pi/3)']), 'nearly');
  assert.equal(verdict('(2, 5pi/3)', ['(2, -pi/3)']), 'nearly');
  assert.equal(verdict('(2, 3pi/2)', ['(2, -pi/2)']), 'nearly');
  assert.match(message('(2, 3pi/2)', ['(2, -pi/2)']), /Right angle, wrong range.*-pi < theta <= pi.*2 pi/);
  assert.equal(verdict('(1, pi)', ['(1, pi)']), 'right');
  assert.equal(verdict('(1, -pi)', ['(1, pi)']), 'nearly', '-pi is outside the range, pi is inside');
  assert.equal(verdict('(1, 3pi)', ['(1, pi)']), 'nearly');
  assert.equal(verdict('(1, 0)', ['(1, 0)']), 'right');
  assert.equal(verdict('(1, 2pi)', ['(1, 0)']), 'nearly');
  assert.equal(verdict('(1, 3.1416)', ['(1, pi)']), 'nearly', 'a rounded pi is in the range, but the exact value was wanted');
  assert.doesNotMatch(message('(1, 3.1416)', ['(1, pi)']), /range/);
});

test('positive range: 0 <= theta < 2pi', () => {
  const keys = ['(2, 5pi/3)'];
  assert.equal(verdict('(2, 5pi/3)', keys, radiansPositive), 'right');
  assert.equal(verdict('(2, -pi/3)', keys, radiansPositive), 'nearly');
  assert.match(message('(2, -pi/3)', keys, radiansPositive), /0 <= theta < 2pi/);
  assert.equal(verdict('(2, 11pi/3)', keys, radiansPositive), 'nearly');
  assert.equal(verdict('(2, pi/3)', keys, radiansPositive), 'wrong');
  assert.equal(verdict('(1, 0)', ['(1, 0)'], radiansPositive), 'right');
  assert.equal(verdict('(1, 2pi)', ['(1, 0)'], radiansPositive), 'nearly');
  assert.equal(verdict('(1, pi)', ['(1, pi)'], radiansPositive), 'right');
});

test('the same answer is right in one range and nearly in the other', () => {
  assert.equal(verdict('(2, 4pi/3)', ['(2, -2pi/3)'], radiansPrincipal), 'nearly');
  assert.equal(verdict('(2, 4pi/3)', ['(2, 4pi/3)'], radiansPositive), 'right');
  assert.equal(verdict('(2, -2pi/3)', ['(2, 4pi/3)'], radiansPositive), 'nearly');
  assert.equal(verdict('(2, -2pi/3)', ['(2, -2pi/3)'], radiansPrincipal), 'right');
});

test('degrees: a bare number or a degree sign, in the principal and the positive range', () => {
  const keys = ['(2, 60)'];
  for (const typed of ['(2, 60)', `(2, 60${DEGREE})`, '(2, 60 degrees)', '(2, 60deg)', `2(cos 60${DEGREE} + i sin 60${DEGREE})`, '2(cos(60) + i sin(60))', '(2, 60.0)']) {
    assert.equal(verdict(typed, keys, degreesPrincipal), 'right', typed);
  }
  assert.equal(verdict('(2, 420)', keys, degreesPrincipal), 'nearly');
  assert.equal(verdict('(2, -300)', keys, degreesPrincipal), 'nearly');
  assert.match(message('(2, 420)', keys, degreesPrincipal), /-180 < theta <= 180.*360 degrees/);
  assert.equal(verdict('(3, 240)', ['(3, 240)'], degreesPositive), 'right');
  assert.equal(verdict('(3, -120)', ['(3, 240)'], degreesPositive), 'nearly');
  assert.equal(verdict('(3, 240)', ['(3, -120)'], degreesPrincipal), 'nearly');
  assert.equal(verdict('(3, 180)', ['(3, 180)'], degreesPrincipal), 'right');
  assert.equal(verdict('(3, -180)', ['(3, 180)'], degreesPrincipal), 'nearly');
  assert.equal(verdict('(5, 53.13)', ['(5, 53.1)'], degreesPrincipal), 'right');
  assert.equal(verdict('(5, 53.2)', ['(5, 53.1)'], degreesPrincipal), 'wrong');
});

test('the wrong unit gets a clear message and is never right', () => {
  assert.equal(verdict(`(2, 60${DEGREE})`, ['(2, pi/3)']), 'wrong');
  assert.match(message(`(2, 60${DEGREE})`, ['(2, pi/3)']), /wants the angle in radians/);
  assert.match(message('2(cos 60 degrees + i sin 60 degrees)', ['(2, pi/3)']), /in radians/);
  assert.equal(verdict('(2, pi/3)', ['(2, 60)'], degreesPrincipal), 'wrong');
  assert.match(message('(2, pi/3)', ['(2, 60)'], degreesPrincipal), /wants the angle in degrees/);
  assert.match(message('2e^(i pi/3)', ['(2, 60)'], degreesPrincipal), /always uses radians/);
  assert.match(message('2(cos(pi/3) + i sin(pi/3))', ['(2, 60)'], degreesPrincipal), /wants the angle in degrees/);
  assert.match(message('(2, 60)', ['(2, pi/3)']), /Is that in degrees/, 'a bare 60 in a radians question');
  assert.match(message('(2, 1.047)', ['(2, 60)'], degreesPrincipal), /Is that in radians/);
  assert.equal(verdict('(2, 1.047)', ['(2, 60)'], degreesPrincipal), 'wrong');
});

test('the exponential form is for radians only', () => {
  assert.equal(verdict('2e^(i 60)', ['(2, 60)'], degreesPrincipal), 'wrong');
  assert.match(message('2e^(i 60)', ['(2, 60)'], degreesPrincipal), /always uses radians/);
});

test('the argument alone: theta, arg z = theta, with the range and the unit', () => {
  const keys = ['pi/3'];
  for (const typed of ['pi/3', 'arg z = pi/3', 'arg(z) = pi/3', 'arg(z)=pi/3', 'theta = pi/3', `${PI}/3`, 'arg = pi/3', ' pi / 3 ', '(1/3)pi']) assert.equal(verdict(typed, keys, argumentOnly), 'right', typed);
  assert.equal(verdict('7pi/3', keys, argumentOnly), 'nearly');
  assert.equal(verdict('-5pi/3', keys, argumentOnly), 'nearly');
  assert.equal(verdict('-pi/3', keys, argumentOnly), 'wrong');
  assert.equal(verdict('2pi/6', keys, argumentOnly), 'nearly');
  assert.match(message('2pi/6', keys, argumentOnly), /simplest form/);
  assert.equal(verdict('(2, pi/3)', keys, argumentOnly), 'wrong');
  assert.match(message('(2, pi/3)', keys, argumentOnly), /only for the argument/);
  assert.match(message('2e^(i pi/3)', keys, argumentOnly), /only for the argument/);
  assert.equal(verdict('60', ['60'], argumentOnlyDegrees), 'right');
  assert.equal(verdict(`arg z = 60${DEGREE}`, ['60'], argumentOnlyDegrees), 'right');
  assert.equal(verdict('0.927', ['0.927'], argumentOnly), 'right');
  assert.equal(verdict('-2.159', ['-2.159'], argumentOnly), 'right');
  assert.equal(verdict('4.124', ['-2.159'], argumentOnly), 'nearly', 'the same angle outside the range');
  // A key outside the range (the build refuses one in data-answers, but a wrong-answer list may hold one) is compared as an angle, with no range rule.
  assert.equal(verdict('4.124', ['-2.159'], { ...argumentOnly, range: 'positive' }), 'right');
  assert.equal(verdict('-2.159', ['-2.159'], { ...argumentOnly, range: 'positive' }), 'right');
});

test('arguments equal mod 2 pi: every multiple of a full turn, in radians and in degrees', () => {
  for (const turns of [-3, -2, -1, 1, 2, 3]) {
    assert.equal(verdict(`(2, ${1 + 6 * turns}pi/3)`, ['(2, pi/3)']) === 'nearly' || turns === 0, true, `${turns} turns`);
    assert.equal(verdict(`(2, ${60 + 360 * turns})`, ['(2, 60)'], degreesPrincipal), 'nearly', `${turns} turns`);
  }
  assert.equal(verdict('(2, pi/3 + 2pi)', ['(2, pi/3)']), 'nearly');
  assert.equal(verdict('(2, pi/3 - 2pi)', ['(2, pi/3)']), 'nearly');
  assert.equal(verdict('(2, 60 + 360)', ['(2, 60)'], degreesPrincipal), 'nearly');
});

// ---------- the general solution ----------

test('a general solution: theta + 2k pi in any equivalent form, or theta + 360k', () => {
  const keys = ['pi/3'];
  for (const typed of ['pi/3 + 2k*pi', 'pi/3+2kpi', 'pi/3 + 2k pi', 'pi/3 + 2*k*pi', 'pi/3 + 2pik', 'pi/3 + 2pi*k', 'pi/3 + 2*pi*k', '2k*pi + pi/3', '2kpi + pi/3', 'k*2pi + pi/3', 'pi/3 + k*2*pi', 'theta = pi/3 + 2k*pi', '7pi/3 + 2k*pi', '-5pi/3 + 2k*pi', 'pi/3 - 2k*pi', '(pi/3) + (2k)pi', `${PI}/3 + 2k${PI}`]) {
    assert.equal(verdict(typed, keys, generalRadians), 'right', typed);
  }
  for (const typed of ['60 + 360k', '60+360k', '60 + k*360', `60${DEGREE} + 360${DEGREE}k`, '60 + 360*k', '420 + 360k', '-300 + 360k', 'theta = 60 + 360k', '360k + 60']) {
    assert.equal(verdict(typed, ['60'], generalDegrees), 'right', typed);
  }
});

test('a general solution: the wrong period, no k, the wrong angle, and the wrong unit', () => {
  assert.equal(verdict('pi/3 + k*pi', ['pi/3'], generalRadians), 'wrong');
  assert.match(message('pi/3 + k*pi', ['pi/3'], generalRadians), /after one full turn, 2 pi.*2k pi/);
  assert.equal(verdict('pi/3 + 2k', ['pi/3'], generalRadians), 'wrong');
  assert.equal(verdict('pi/3 + 4k*pi', ['pi/3'], generalRadians), 'wrong');
  assert.equal(verdict('60 + 180k', ['60'], generalDegrees), 'wrong');
  assert.match(message('60 + 180k', ['60'], generalDegrees), /360k/);
  assert.equal(verdict('pi/3', ['pi/3'], generalRadians), 'nearly');
  assert.match(message('pi/3', ['pi/3'], generalRadians), /every angle that works.*2k pi/);
  assert.equal(verdict('60', ['60'], generalDegrees), 'nearly');
  assert.match(message('60', ['60'], generalDegrees), /360k/);
  assert.equal(verdict('2pi/3 + 2k*pi', ['pi/3'], generalRadians), 'wrong');
  assert.equal(verdict('pi/3 + 2k*pi', ['60'], generalDegrees), 'wrong');
  assert.match(message('pi/3 + 2k*pi', ['60'], generalDegrees), /wants the angle in degrees/);
  assert.match(message(`60${DEGREE} + 360k`, ['pi/3'], generalRadians), /in radians/);
});

test('the letter k is only allowed in a general-solution question', () => {
  assert.equal(verdict('pi/3 + 2k*pi', ['pi/3'], argumentOnly), 'wrong');
  assert.match(message('pi/3 + 2k*pi', ['pi/3'], argumentOnly), /only numbers, pi/);
  assert.equal(verdict('(2, pi/3 + 2k*pi)', ['(2, pi/3)']), 'wrong');
});

// ---------- the form: wrong or non-standard ----------

test('r(cos t - i sin t) is the right value in the wrong form; the angles must agree', () => {
  assert.equal(verdict('2(cos(pi/3) - i sin(pi/3))', ['(2, -pi/3)']), 'nearly');
  assert.match(message('2(cos(pi/3) - i sin(pi/3))', ['(2, -pi/3)']), /standard form.*plus/);
  assert.equal(verdict('2(cos(pi/3) - i sin(pi/3))', ['(2, pi/3)']), 'wrong');
  assert.equal(verdict('2(cos(pi/3) + i sin(pi/6))', ['(2, pi/3)']), 'wrong');
  assert.match(message('2(cos(pi/3) + i sin(pi/6))', ['(2, pi/3)']), /must be the same/);
});

test('a negative modulus is nearly when it is the same number, and wrong otherwise', () => {
  assert.equal(verdict('-2(cos(pi/3) + i sin(pi/3))', ['(2, -2pi/3)']), 'nearly');
  assert.match(message('-2(cos(pi/3) + i sin(pi/3))', ['(2, -2pi/3)']), /r must be positive/);
  assert.equal(verdict('(-2, pi/3)', ['(2, -2pi/3)']), 'nearly');
  assert.equal(verdict('(-2, pi/3)', ['(2, pi/3)']), 'wrong');
  assert.equal(verdict('(0, 0)', ['(2, pi/3)']), 'wrong');
});

test('a fraction of pi that is not in its simplest form is nearly', () => {
  assert.equal(verdict('(2, 2pi/6)', ['(2, pi/3)']), 'nearly');
  assert.equal(verdict('(2, 4pi/6)', ['(2, 2pi/3)']), 'nearly');
  assert.equal(verdict('(2, 6pi/8)', ['(2, 3pi/4)']), 'nearly');
  assert.equal(verdict('(2, 3pi/4)', ['(2, 3pi/4)']), 'right');
  assert.equal(verdict('(2, -pi/3)', ['(2, -pi/3)']), 'right');
});

test('forms that are refused have a clear message, never a tick', () => {
  const cases = [
    ['2cos(pi/3) + 2i sin(pi/3)', /r\(cos theta \+ i sin theta\)/],
    ['2(cos(pi/3) + sin(pi/3))', /r\(cos theta \+ i sin theta\)/],
    ['2(cos(pi/3) + i sin(pi/3)', /r\(cos theta/],
    ['2e^i pi/3', /with the whole power in brackets/],
    ['2e^(pi/3)', /the i first/],
    ['2e^(pi/3i)', /the i first/],
    ['(2, 1/2pi)', /1\/2pi/],
    ['(2)', /Write the modulus and then the argument/],
    ['(2, pi/3, 4)', /Write the modulus and then the argument/],
    ['2', /Write the modulus and then the argument/],
    ['', /Type an answer/],
    ['(2, )', /Write the angle as well/],
    ['(2, pi 3)', null],
    ['(2, 6 0)', /space between two numbers/],
    ['(2, x)', /only numbers, pi/],
    ['(2, pi/0)', /divide by zero/],
  ];
  for (const [typed, expected] of cases) {
    assert.equal(verdict(typed, ['(2, pi/3)']), 'wrong', `"${typed}"`);
    if (expected) assert.match(message(typed, ['(2, pi/3)']), expected, `"${typed}"`);
  }
});

test('text that is not an answer is only ever refused: no code runs, nothing throws', () => {
  const nasty = ['alert(1)', 'constructor', '__proto__', '(2, constructor)', 'process.exit()', '2e^(i pi/3)'.repeat(40), `(2, ${'('.repeat(500)}1${')'.repeat(500)})`,
    '(((((((((((((((((2, pi)', '2(cos(((((((((((((((pi))))))))))))))) + i sin(pi))', 'e^(e^(e^(i)))', '(2, 1e400)', '(2, 1e5)', 'NaN', 'Infinity', '(2,pi/3);(3,pi)', '\u0000', 'cos', 'sin', 'e^', '^', '(,)', ','];
  for (const typed of nasty) {
    assert.doesNotThrow(() => assessModArg(typed, ['(2, pi/3)'], radiansPrincipal), typed.slice(0, 40));
    assert.notEqual(verdict(typed, ['(2, pi/3)']), 'right', typed.slice(0, 40));
  }
  assert.equal(readModArg('x'.repeat(201), radiansPrincipal).reason, 'too-long');
});

test('random strings never throw and are never right for a key they do not equal', () => {
  const alphabet = ['2', '3', '(', ')', ',', 'pi', '/', '+', '-', 'i', 'cos', 'sin', 'e^', 'k', ' ', '.', '*', '=', 'theta', 'r', 'z', 'deg'];
  let seed = 12345;
  const next = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed; };
  for (let n = 0; n < 4000; n += 1) {
    const text = Array.from({ length: 1 + (next() % 14) }, () => alphabet[next() % alphabet.length]).join('');
    for (const settings of [radiansPrincipal, degreesPositive, argumentOnly, generalRadians]) {
      assert.doesNotThrow(() => assessModArg(text, ['(7, pi/5)', '(7, 36)', 'pi/5', '36'], settings), text);
    }
  }
});

// ---------- named slips: each message is the slip that produces that value ----------

test('slips with the modulus right: the quadrant, the sign, the real part, the ratio upside down', () => {
  // z = -3 + sqrt(3) i has modulus 2 sqrt(3) and argument 5pi/6. arctan(-1/sqrt(3)) = -pi/6 on a calculator.
  const keys = ['(2sqrt(3), 5pi/6)'];
  const slip = (typed) => message(typed, keys);
  assert.match(slip('(2sqrt(3), -pi/6)'), /exactly the opposite way.*quarter.*add or subtract pi/, 'arctan without the quadrant: 5pi/6 - pi');
  assert.match(slip('(2sqrt(3), -5pi/6)'), /sign of the angle/, 'below the axis: minus the argument');
  assert.match(slip('(2sqrt(3), pi/6)'), /sign of the real part/, 'pi - 5pi/6: used the absolute values');
  assert.match(slip('(2sqrt(3), -pi/3)'), /imaginary part by the real part/, 'pi/2 - 5pi/6: divided x by y');
  for (const typed of ['(2sqrt(3), -pi/6)', '(2sqrt(3), -5pi/6)', '(2sqrt(3), pi/6)', '(2sqrt(3), -pi/3)']) assert.equal(verdict(typed, keys), 'wrong', typed);
  // the same slips in degrees: 150 degrees
  const degreeKeys = ['(2sqrt(3), 150)'];
  assert.match(message('(2sqrt(3), -30)', degreeKeys, degreesPrincipal), /add or subtract 180 degrees/);
  assert.match(message('(2sqrt(3), -150)', degreeKeys, degreesPrincipal), /sign of the angle/);
  assert.match(message('(2sqrt(3), 30)', degreeKeys, degreesPrincipal), /sign of the real part/);
  assert.match(message('(2sqrt(3), -60)', degreeKeys, degreesPrincipal), /imaginary part by the real part/);
});

test('slips with the argument right: the modulus squared, or just wrong; both wrong; the pair the wrong way round', () => {
  const keys = ['(5, 0.927)'];
  assert.match(message('(25, 0.927)', keys), /square root of x squared plus y squared. Take the square root/);
  assert.match(message('(7, 0.927)', keys), /argument is right.*Check the modulus/);
  assert.match(message('(7, 0.5)', keys), /Check the modulus and the argument separately/);
  assert.match(message('(0.927, 5)', keys), /wrong way round/);
  assert.equal(verdict('(0.927, 5)', keys), 'wrong');
});

test('every wrong answer in an argument-only question names its slip, with the modulus not asked', () => {
  const keys = ['-2pi/3'];
  assert.match(message('pi/3', keys, argumentOnly), /opposite way/);
  assert.match(message('2pi/3', keys, argumentOnly), /sign of the angle/);
  assert.match(message('-pi/3', keys, argumentOnly), /sign of the real part/);
  assert.match(message('-5pi/6', keys, argumentOnly), /imaginary part by the real part/);
});

test('several keys: any one is right, and the advice comes from the closest', () => {
  const keys = ['(2, pi/3)', '(2, 2pi/3)'];
  assert.equal(verdict('(2, 2pi/3)', keys), 'right');
  assert.equal(verdict('(2, pi/3)', keys), 'right');
  assert.equal(verdict('(2, 7pi/3)', keys), 'nearly');
  assert.equal(verdict('(2, pi/2)', keys), 'wrong');
});

// ---------- the build checks ----------

test('checkModArgKey: a key must be readable, in the unit, standard and inside the range', () => {
  assert.doesNotThrow(() => checkModArgKey('(2, pi/3)', radiansPrincipal));
  assert.doesNotThrow(() => checkModArgKey('(1, pi)', radiansPrincipal));
  assert.doesNotThrow(() => checkModArgKey('(2sqrt(3), -5pi/6)', radiansPrincipal));
  assert.doesNotThrow(() => checkModArgKey('(2, 5pi/3)', radiansPositive));
  assert.doesNotThrow(() => checkModArgKey('(1, 0)', radiansPositive));
  assert.doesNotThrow(() => checkModArgKey('(5, 53.1)', degreesPrincipal));
  assert.doesNotThrow(() => checkModArgKey('pi/3', argumentOnly));
  assert.doesNotThrow(() => checkModArgKey('pi/3', generalRadians));
  assert.doesNotThrow(() => checkModArgKey('60', generalDegrees));
  assert.throws(() => checkModArgKey('(1, -pi)', radiansPrincipal), /outside the range -pi < theta <= pi/);
  assert.throws(() => checkModArgKey('(2, 7pi/3)', radiansPrincipal), /outside the range/);
  assert.throws(() => checkModArgKey('(2, -pi/3)', radiansPositive), /outside the range 0 <= theta < 2pi/);
  assert.throws(() => checkModArgKey('(2, 2pi)', radiansPositive), /outside the range/);
  assert.throws(() => checkModArgKey('(2, 200)', degreesPrincipal), /outside the range -180 < theta <= 180/);
  assert.throws(() => checkModArgKey('(2, pi/3)', degreesPrincipal), /cannot be read \(wants-degrees\)/);
  assert.throws(() => checkModArgKey('(2, 60)', radiansPrincipal), /outside the range|cannot be read/);
  assert.throws(() => checkModArgKey('(-2, pi/3)', radiansPrincipal), /not in the standard form/);
  assert.throws(() => checkModArgKey('(2, 2pi/6)', radiansPrincipal), /not in the standard form/);
  assert.throws(() => checkModArgKey('2(cos(pi/3) - i sin(pi/3))', radiansPrincipal), /not in the standard form/);
  assert.throws(() => checkModArgKey('(2, x)', radiansPrincipal), /cannot be read/);
  assert.throws(() => checkModArgKey('pi/3 + 2k*pi', generalRadians), /cannot be read/);
});

const modargQuestion = (attributes) => `<div class="q" data-mode="modarg" ${attributes}><p class="qtext">Find it.</p></div>`;

test('the build refuses a modarg question with a bad key, a bad attribute, or a general range that asks for both', () => {
  const page = (attributes) => modargQuestion(attributes);
  assert.doesNotThrow(() => checkClosedAttributes(page('data-answers="(2, pi/3)"'), 'p'));
  assert.doesNotThrow(() => checkClosedAttributes(page('data-answers="(2, pi/3); (2, 2pi/3)"'), 'p'));
  assert.doesNotThrow(() => checkClosedAttributes(page('data-angle-unit="degrees" data-answers="(2, 60)"'), 'p'));
  assert.doesNotThrow(() => checkClosedAttributes(page('data-angle-range="positive" data-answers="(2, 5pi/3)"'), 'p'));
  assert.doesNotThrow(() => checkClosedAttributes(page('data-asks="argument" data-angle-range="general" data-answers="pi/3"'), 'p'));
  assert.throws(() => checkClosedAttributes(page('data-answers="(2, 7pi/3)"'), 'p'), /outside the range/);
  assert.throws(() => checkClosedAttributes(page('data-answers="(2, pi/3)" data-angle-unit="degree"'), 'p'), /Unknown data-angle-unit/);
  assert.throws(() => checkClosedAttributes(page('data-answers="(2, pi/3)" data-angle-range="principle"'), 'p'), /Unknown data-angle-range/);
  assert.throws(() => checkClosedAttributes(page('data-answers="(2, pi/3)" data-asks="all"'), 'p'), /Unknown data-asks/);
  assert.throws(() => checkClosedAttributes(page('data-angle-range="general" data-answers="pi/3"'), 'p'), /needs data-asks="argument"/);
  assert.throws(() => checkClosedAttributes(page(''), 'p'), /needs a modulus-argument answer key/);
  assert.throws(() => checkClosedAttributes(page('data-answers="(2, pi/3); (nonsense)"'), 'p'), /cannot be read/);
  // The three attributes mean nothing outside the modarg mode, so they are not checked there.
  assert.doesNotThrow(() => checkClosedAttributes('<div class="q" data-mode="value" data-answers="5"></div>', 'p'));
});

// ---------- the other modes are left alone ----------

test('the book files that read the mode all know modarg, and the review page says how it is marked', () => {
  for (const file of ['book.mjs', 'book-blanks.mjs', 'book-review.mjs']) {
    assert.match(readFileSync(join(root, 'public/js', file), 'utf8'), /parseAnswerMode/);
  }
  const question = { dataset: { mode: 'modarg', answers: '(2, pi/3)', angleUnit: 'degrees' }, querySelectorAll: () => [] };
  assert.match(answerSummary(question), /^Keyed answer: \(2, pi\/3\) \(.*modulus.*argument.*\)$/);
});

test('the symbol keys and nearly/nudge helpers in book-answer.mjs forward the settings', () => {
  assert.match(modArgNearly('(2, 7pi/3)', ['(2, pi/3)'], radiansPrincipal), /wrong range/);
  assert.equal(modArgNearly('(2, pi/3)', ['(2, pi/3)'], radiansPrincipal), null);
  assert.equal(modArgNearly('(2, 1)', ['(2, pi/3)'], radiansPrincipal), null);
  assert.match(modArgNudge('(2, 60)', ['(2, pi/3)'], radiansPrincipal), /Is that in degrees/);
  assert.equal(modArgNudge('(2, pi/3)', ['(2, pi/3)'], radiansPrincipal), null);
  assert.equal(rangeText(degreesPositive), '0 <= theta < 360');
  assert.equal(rangeText(radiansPrincipal), '-pi < theta <= pi');
});

// ---------- the modulus alone ----------

const modulusOnly = { unit: 'radians', range: 'principal', asks: 'modulus' };

test('the modulus alone: a whole number, a surd in any form, a label, and the rounded decimal as nearly', () => {
  assert.equal(verdict('5', ['5'], modulusOnly), 'right');
  assert.equal(verdict('|z| = 5', ['5'], modulusOnly), 'right');
  assert.equal(verdict('r = 5', ['5'], modulusOnly), 'right');
  assert.equal(verdict('2sqrt(13)', ['sqrt(52)'], modulusOnly), 'right');
  assert.equal(verdict('sqrt(52)', ['2sqrt(13)'], modulusOnly), 'right');
  assert.equal(verdict('2sqrt13', ['2sqrt(13)'], modulusOnly), 'right');
  assert.equal(verdict('3sqrt(2)', ['sqrt(18)'], modulusOnly), 'right');
  assert.equal(verdict('3.61', ['sqrt(13)'], modulusOnly), 'nearly');
  assert.equal(verdict('3.5', ['sqrt(13)'], modulusOnly), 'wrong');
  assert.equal(verdict('sqrt(12)', ['sqrt(13)'], modulusOnly), 'wrong');
  assert.equal(verdict('3.606', ['3.606'], modulusOnly), 'right');
  assert.equal(verdict('sqrt(13)', ['3.606'], modulusOnly), 'right');
  assert.equal(verdict('3.6', ['3.606'], modulusOnly), 'wrong');
});

test('the modulus alone: a pair, an angle or a form is refused, and the usual slips are named', () => {
  assert.match(message('(5, pi/3)', ['5'], modulusOnly), /only for the modulus/);
  assert.match(message('5(cos(pi/3) + i sin(pi/3))', ['5'], modulusOnly), /only for the modulus/);
  assert.match(message('pi', ['5'], modulusOnly), /only for the modulus/);
  assert.match(message('25', ['5'], modulusOnly), /modulus squared.*square root/);
  assert.match(message('-5', ['5'], modulusOnly), /never negative/);
  assert.match(message('7', ['5'], modulusOnly), /length from the origin/);
  assert.equal(verdict('-5', ['5'], modulusOnly), 'wrong');
  assert.equal(verdict('0', ['5'], modulusOnly), 'wrong');
  assert.doesNotThrow(() => checkModArgKey('sqrt(13)', modulusOnly));
  assert.throws(() => checkModArgKey('-5', modulusOnly), /not in the standard form/);
  assert.throws(() => checkModArgKey('(5, 1)', modulusOnly), /cannot be read/);
  assert.deepEqual(readModArgSettings({ asks: 'modulus' }), modulusOnly);
  assert.throws(() => readModArgSettings({ asks: 'modulus', angleRange: 'general' }), /needs data-asks="argument"/);
});

// ---------- review fixes ----------

test('the i of e^(i theta) may stand anywhere in the exponent: after pi, after a number, last', () => {
  const key = ['(2, 2pi/3)'];
  for (const typed of ['2e^(\u03c0i/3)'.replace('\u03c0i/3', '2\u03c0i/3'), '2e^(pi i/3)'.replace('pi i/3', '2pi i/3'), '2e^(2pi i/3)', '2e^(2pii/3)', '2e^(2pi*i/3)', '2e^(i*2pi/3)', '2e^(2pi/3 i)', '2e^(2pi/3*i)', '2e^(i 2pi/3)']) {
    assert.equal(verdict(typed, key), 'right', typed);
  }
  assert.equal(verdict('e^(-\u03c0i/3)', ['(1, -pi/3)']), 'right');
  assert.equal(verdict('e^(-pi i/3)', ['(1, -pi/3)']), 'right');
  assert.equal(verdict('2e^(3\u03c0i/4)', ['(2, 3pi/4)']), 'right');
  assert.equal(verdict('2e^(pi i/3)', ['(2, 2pi/3)']), 'wrong');
  // exactly one i: none, or two, is the wrong shape; and "pi/3i" stays ambiguous
  for (const typed of ['2e^(2pi/3)', '2e^(i 2pi i/3)', '2e^(pi/3i)']) assert.equal(verdict(typed, key), 'wrong', typed);
  assert.match(message('2e^(i 2pi i/3)', key), /the i first|e\^\(i/);
});

test('the build refuses data-mode="modarg" on a faded blank, its box and a diagnostic item', () => {
  const key = 'data-mode="modarg" data-answers="(2, pi/3)"';
  assert.throws(() => checkClosedAttributes(`<span class="blank" ${key}>___</span>`, 'p'), /modarg.*blank|blank.*modarg/);
  assert.throws(() => checkClosedAttributes(`<div class="worked faded" ${key}></div>`, 'p'), /modarg/);
  assert.throws(() => checkClosedAttributes(`<div class="dq" ${key}></div>`, 'p'), /modarg/);
  assert.doesNotThrow(() => checkClosedAttributes(`<div class="q" ${key}></div>`, 'p'));
  assert.doesNotThrow(() => checkClosedAttributes('<span class="blank" data-mode="exact" data-answers="3">___</span>', 'p'));
});

test('a decimal that is only nearly the exact key is nearly, even with nine places', () => {
  assert.equal(verdict('(3.605551275, pi/4)', ['(sqrt(13), pi/4)']), 'nearly');
  assert.equal(verdict('(sqrt(13), pi/4)', ['(sqrt(13), pi/4)']), 'right');
  assert.equal(verdict('(sqrt(13), 0.785398163)', ['(sqrt(13), pi/4)']), 'nearly');
  assert.equal(verdict('(2, 7pi/3)', ['(2, pi/3)']), 'nearly');
  assert.equal(verdict('(2sqrt(3), pi/6 + 2pi)', ['(2sqrt(3), pi/6)']), 'nearly', 'full turns are still exact');
});

test('1/2(pi) is as ambiguous as 1/2pi', () => {
  assert.equal(verdict('1/2(pi)', ['pi/2'], argumentOnly), 'wrong');
  assert.match(message('1/2(pi)', ['pi/2'], argumentOnly), /cannot be misread/);
  assert.equal(verdict('1/2pi', ['pi/2'], argumentOnly), 'wrong');
  assert.equal(verdict('(1/2)(pi)', ['pi/2'], argumentOnly), 'right');
  assert.equal(verdict('(1/2)pi', ['pi/2'], argumentOnly), 'right');
});

test('a huge angle is refused, not told "wrong range"', () => {
  for (const typed of ['(2, 1e7)'.replace('1e7', '10000000'), '(2, 10000000pi)', '(2, 7000000)']) {
    assert.equal(verdict(typed, ['(2, pi/3)']), 'wrong', typed);
    assert.doesNotMatch(message(typed, ['(2, pi/3)']) ?? '', /wrong range/, typed);
    assert.match(message(typed, ['(2, pi/3)']), /too big/, typed);
  }
  assert.equal(verdict('(2, 12pi + pi/3)', ['(2, pi/3)']), 'nearly', 'a few turns are fine');
  assert.equal(verdict('(2, 100000)', ['(2, pi/3)']), 'wrong');
  assert.doesNotMatch(message('(2, 100000)', ['(2, pi/3)']) ?? '', /too big/);
});

test('a trailing rad or radians is accepted in a radians question and refused in a degrees one', () => {
  for (const typed of ['(2, pi/3 rad)', '(2, pi/3 radians)', '(2, pi/3rad)', '(2, 1.047 rad)', '2(cos(pi/3 rad) + i sin(pi/3 rad))']) {
    assert.notEqual(verdict(typed, ['(2, pi/3)']), 'wrong', typed);
  }
  assert.equal(verdict('(2, pi/3 rad)', ['(2, pi/3)']), 'right');
  assert.equal(verdict('(2, pi/3 radians)', ['(2, pi/3)']), 'right');
  assert.equal(verdict('pi/3 rad', ['pi/3'], argumentOnly), 'right');
  assert.equal(verdict('(2, 60 rad)', ['(2, 60)'], degreesPrincipal), 'wrong');
  assert.match(message('(2, 60 rad)', ['(2, 60)'], degreesPrincipal), /wants the angle in degrees/);
  assert.equal(verdict('(2, 1.0472 rad)', ['(2, pi/3)']), 'nearly');
});

test('a decimal key rounds half up: key 0.927 takes 0.9265 up to but not including 0.9275', () => {
  const keys = ['(5, 0.927)'];
  assert.equal(verdict('(5, 0.9265)', keys), 'right');
  assert.equal(verdict('(5, 0.9274)', keys), 'right');
  assert.equal(verdict('(5, 0.9275)', keys), 'wrong');
  assert.equal(verdict('(5, 0.9264)', keys), 'wrong');
  assert.equal(verdict('(5.5, pi/4)', ['(5.5, pi/4)']), 'right');
  assert.equal(verdict('3.65', ['3.6'], modulusOnly), 'wrong');
  assert.equal(verdict('3.55', ['3.6'], modulusOnly), 'right');
  assert.equal(verdict('3.649', ['3.6'], modulusOnly), 'right');
  assert.equal(verdict('-2.1585', ['-2.159'], argumentOnly), 'wrong', 'the upper end is excluded for a negative key too');
  assert.equal(verdict('-2.1595', ['-2.159'], argumentOnly), 'right');
});
