// Answer checking for the modulus and argument of a complex number (data-mode="modarg"). Pure functions with no DOM access.
// Design: docs/further-pure-engine-design.md ("Answer equivalence", "Mod-arg").
//
// This is a separate mode on purpose. book-answer.mjs matches() calls in here only when a question says data-mode="modarg"; a comma,
// a "cos" or an "e" in any other answer is never read as polar form. Typed text is never run as code: a small reader handles numbers,
// pi, k, degree signs, brackets and + - * /, and the modulus goes through the complex reader's own number parser.
//
// What a question says (attributes on the question, read by readModArgSettings):
//   data-angle-unit   radians (the default) or degrees: the unit the angle is wanted in
//   data-angle-range  principal (the default: -pi < theta <= pi, or -180 < theta <= 180), positive (0 <= theta < 2pi, or 0 <= theta < 360),
//                     or general (the answer is theta + 2k pi, or theta + 360k, with k a whole number; needs data-asks="argument")
//   data-asks         both (the default: modulus and argument), argument (only the angle) or modulus (only the modulus: a number, or a surd in any form)
//
// Accepted for "both": (r, theta), r, theta, r(cos theta + i sin theta), r e^(i theta); r may be left out when it is 1 in the last two.
// Accepted for "argument": theta, arg z = theta, and for a general solution theta + 2k pi in any order.
// A key is written in the same way ((2, pi/3) or pi/3), with the angle in the question's unit; a decimal key (0.927) accepts any answer
// that rounds to it. An exact key (pi/3, sqrt(13)) accepts the exact value only: a decimal that is close is "nearly".
// An equal angle outside the range in force is "nearly: right angle, wrong range". The same value in a non-standard form is "nearly" too
// (a negative modulus, r(cos t - i sin t), 2pi/6 for pi/3).
import { readComplexAnswer } from './book-answer-complex.mjs?m=3';

export const ANGLE_UNITS = Object.freeze(['radians', 'degrees']);
export const ANGLE_RANGES = Object.freeze(['principal', 'positive', 'general']);
export const ASKS = Object.freeze(['both', 'argument', 'modulus']);
export const DEFAULT_SETTINGS = Object.freeze({ unit: 'radians', range: 'principal', asks: 'both' });

const MAX_LENGTH = 200;
const TURN = 2 * Math.PI;
/** How near counts as the same exact number: a typed decimal such as 3.605551275 is not sqrt(13). */
const EXACT = 1e-12;
/** An angle bigger than this many radians is not an answer to anything here (and would be told "wrong range" for no good reason). */
const MAX_RADIANS = 1e6;
/** A decimal this short is a rough guess, not a rounded answer: 3.5 for 2sqrt(3) is wrong, 3.46 is "nearly". */
const MIN_ROUNDED_PLACES = 2;

/**
 * The settings a question's attributes name. `dataset` is the question's dataset (or any object with angleUnit, angleRange, asks).
 * An unknown value throws, so a misspelt attribute can never quietly mark with the defaults.
 */
export function readModArgSettings(dataset = {}) {
  const pick = (attribute, value, allowed, fallback) => {
    if (value === undefined) return fallback;
    if (!allowed.includes(value)) throw new Error(`Unknown ${attribute}="${value}": it must be one of ${allowed.join(', ')}`);
    return value;
  };
  const settings = {
    unit: pick('data-angle-unit', dataset.angleUnit, ANGLE_UNITS, DEFAULT_SETTINGS.unit),
    range: pick('data-angle-range', dataset.angleRange, ANGLE_RANGES, DEFAULT_SETTINGS.range),
    asks: pick('data-asks', dataset.asks, ASKS, DEFAULT_SETTINGS.asks),
  };
  if (settings.range === 'general' && settings.asks !== 'argument') throw new Error('data-angle-range="general" needs data-asks="argument"');
  return settings;
}

/** Typed text made plain: lower case, ASCII signs, pi and theta as words, the degree sign as "deg". */
function plain(raw) {
  return String(raw).trim().toLowerCase()
    .replace(/[\u2212\u2013\u2014]/g, '-')
    .replace(/[\u00d7\u00b7]/g, '*')
    .replace(/\u00f7/g, '/')
    .replace(/\u221a/g, 'sqrt')
    .replace(/\u03c0/g, 'pi')
    .replace(/\u03b8/g, 'theta')
    .replace(/\u00b0/g, 'deg')
    .replace(/\s+/g, ' ');
}

const isDigit = (char) => char >= '0' && char <= '9';

class Unreadable extends Error {
  constructor(reason) { super(reason); this.reason = reason; }
}

/**
 * The value, in radians, of an angle written with numbers, pi, k, degree marks, brackets and + - * /. `text` has no spaces.
 * A bare number is worth `bareScale` radians (1 in a radians question, pi/180 in a degrees one); a number marked deg is always degrees.
 * Returns { radians, usesPi, usesDegreeMark, usesK }. Throws Unreadable.
 */
function evaluateAngle(text, { bareScale, k }) {
  let at = 0;
  let usesPi = false;
  let usesDegreeMark = false;
  let usesK = false;
  const peek = () => text[at] ?? '';
  const fail = (reason = 'unreadable') => { throw new Unreadable(reason); };
  const startsFactor = () => peek() === '(' || text.startsWith('pi', at) || peek() === 'k';

  function expression(depth) {
    let value = term(depth);
    while (peek() === '+' || peek() === '-') {
      const sign = text[at] === '-' ? -1 : 1;
      at += 1;
      value += sign * term(depth);
    }
    return value;
  }

  function term(depth) {
    let value = unary(depth);
    for (;;) {
      if (peek() === '*') { at += 1; value *= unary(depth); } else if (peek() === '/') {
        at += 1;
        const divisor = unary(depth);
        if (divisor === 0) fail('divide-by-zero');
        value /= divisor;
      } else if (startsFactor()) value *= atom(depth);
      else if (isDigit(peek()) || peek() === '.') fail(); // a number straight after pi, k or a bracket: "pi2"
      else return value;
    }
  }

  function unary(depth) {
    if (peek() === '-') { at += 1; return -unary(depth); }
    if (peek() === '+') { at += 1; return unary(depth); }
    return atom(depth);
  }

  function atom(depth) {
    if (depth > 12) fail('too-deep');
    const char = peek();
    if (isDigit(char) || char === '.') {
      let digits = '';
      let points = 0;
      while (isDigit(peek()) || peek() === '.') { if (peek() === '.') points += 1; digits += text[at]; at += 1; }
      if (points > 1 || digits === '.' || digits.length > 20) fail();
      const marked = /^(?:degrees|degree|deg)/.exec(text.slice(at));
      if (marked) { at += marked[0].length; usesDegreeMark = true; return Number(digits) * (Math.PI / 180); }
      return Number(digits) * bareScale;
    }
    if (text.startsWith('pi', at)) { at += 2; usesPi = true; return Math.PI; }
    if (char === 'k') { at += 1; usesK = true; return k; }
    if (char === '(') {
      at += 1;
      const inside = expression(depth + 1);
      if (peek() !== ')') fail();
      at += 1;
      return inside;
    }
    return fail();
  }

  const radians = expression(0);
  if (at !== text.length || !Number.isFinite(radians)) fail();
  return { radians, usesPi, usesDegreeMark, usesK };
}

/** The most decimal places in any decimal number of `text` (no pi), or null when it has none: the accuracy a decimal key asks for. */
function decimalPlaces(text) {
  if (text.includes('pi')) return null;
  const places = [...text.matchAll(/\d*\.(\d+)/g)].map((found) => found[1].length);
  return places.length === 0 ? null : Math.max(...places);
}

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

/**
 * An angle as typed: { base (radians), period (radians per k, or 0), hasK, usesPi, usesDegreeMark, dp, unsimplified }.
 * Throws Unreadable, with the reasons wants-radians and wants-degrees when the unit is the wrong one.
 */
function readAngle(rawText, settings, allowK) {
  let text = rawText.trim();
  const radianWord = /\s*(?:radians|radian|rad)\.?$/.exec(text); // "pi/3 rad": a unit word, only in a radians question
  if (radianWord) {
    if (settings.unit === 'degrees') throw new Unreadable('wants-degrees');
    text = text.slice(0, radianWord.index).trim();
  }
  if (text === '') throw new Unreadable('empty-angle');
  if (/[\d.]\s+[\d.]/.test(text)) throw new Unreadable('spaced-digits');
  const squashed = text.replace(/\s+/g, '');
  if (/\/\d+(?:\.\d+)?(?:pi|k|\()/.test(squashed)) throw new Unreadable('ambiguous-fraction');
  if (/[^0-9a-z.+\-*/()]/.test(squashed)) throw new Unreadable('unknown-letter');
  const allowedWords = allowK ? /degrees|degree|deg|pi|k/g : /degrees|degree|deg|pi/g;
  if (/[a-z]/.test(squashed.replace(allowedWords, ''))) throw new Unreadable('unknown-letter');
  const bareScale = settings.unit === 'degrees' ? Math.PI / 180 : 1;
  const at = (k) => evaluateAngle(squashed, { bareScale, k });
  const first = at(0);
  let period = 0;
  if (first.usesK) {
    period = at(1).radians - first.radians;
    if (Math.abs(at(2).radians - first.radians - 2 * period) > 1e-9) throw new Unreadable('unreadable'); // not a plain multiple of k
  }
  if (Math.abs(first.radians) > MAX_RADIANS || Math.abs(period) > MAX_RADIANS) throw new Unreadable('angle-too-big');
  if (settings.unit === 'radians' && first.usesDegreeMark) throw new Unreadable('wants-radians');
  if (settings.unit === 'degrees' && first.usesPi) throw new Unreadable('wants-degrees');
  const fraction = /^-?(\d*)pi\/(\d+)$/.exec(squashed);
  const unsimplified = fraction !== null && gcd(Number(fraction[1] === '' ? 1 : fraction[1]), Number(fraction[2])) > 1;
  return { base: first.radians, period, hasK: first.usesK, usesPi: first.usesPi, usesDegreeMark: first.usesDegreeMark, dp: decimalPlaces(squashed), unsimplified };
}

/** The modulus as typed: { value, dp }. Throws Unreadable('radius-unreadable'). */
function readRadius(rawText) {
  const label = /^\s*(?:r|mod(?:ulus)?(?:\s*z)?|\|z\|)\s*=\s*/;
  const text = rawText.replace(label, '');
  const read = readComplexAnswer(text);
  if (!read.ok || read.values.length !== 1 || Math.abs(read.values[0].im) > 1e-12) throw new Unreadable('radius-unreadable');
  return { value: read.values[0].re, dp: decimalPlaces(text.replace(/\s+/g, '')) };
}

/** True when the whole of `text` is one pair of round or square brackets. */
function wrapped(text) {
  const open = text[0];
  if ((open !== '(' && open !== '[') || text.at(-1) !== (open === '(' ? ')' : ']')) return false;
  let depth = 0;
  for (let at = 0; at < text.length - 1; at += 1) {
    if (text[at] === '(' || text[at] === '[') depth += 1;
    else if (text[at] === ')' || text[at] === ']') depth -= 1;
    if (depth === 0) return false;
  }
  return true;
}

/** `text` cut at its commas that are outside brackets. */
function topLevelCommas(text) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let at = 0; at < text.length; at += 1) {
    if (text[at] === '(' || text[at] === '[') depth += 1;
    else if (text[at] === ')' || text[at] === ']') depth -= 1;
    else if (text[at] === ',' && depth === 0) { parts.push(text.slice(start, at)); start = at + 1; }
  }
  parts.push(text.slice(start));
  return parts;
}

/** An angle inside cos(...) or sin(...): one bracket pair is allowed round it. */
function unbracket(text) {
  const trimmed = text.trim();
  return wrapped(trimmed) ? trimmed.slice(1, -1) : trimmed;
}

/** r(cos A + i sin B), r left out when it is 1. Returns { radius, angle, quirks }. */
function readTrig(text, settings) {
  const cosAt = text.indexOf('cos');
  const sinAt = text.indexOf('sin');
  if (cosAt < 0 || sinAt < cosAt) throw new Unreadable('trig-shape');
  const before = text.slice(0, cosAt).trim();
  let coefficient = before;
  let bracketed = false;
  if (before.endsWith('(')) { bracketed = true; coefficient = before.slice(0, -1).trim().replace(/\*$/, '').trim(); }
  else if (before !== '') throw new Unreadable('trig-shape');
  let inside = text.slice(cosAt + 3);
  if (bracketed) {
    if (!inside.trim().endsWith(')')) throw new Unreadable('trig-shape');
    inside = inside.trim().slice(0, -1);
  }
  const middle = /^(.*?)\s*([+-])\s*\*?\s*i\s*\*?\s*sin(.*)$/.exec(inside);
  if (!middle) throw new Unreadable('trig-shape');
  const cosAngle = readAngle(unbracket(middle[1]), settings, false);
  const sinAngle = readAngle(unbracket(middle[3]), settings, false);
  if (Math.abs(cosAngle.base - sinAngle.base) > 1e-9 * Math.max(1, Math.abs(cosAngle.base))) throw new Unreadable('trig-differ');
  const quirks = [];
  let angle = cosAngle;
  if (middle[2] === '-') { quirks.push('minus-sin'); angle = { ...cosAngle, base: -cosAngle.base }; } // r(cos t - i sin t) is the angle -t
  return { radius: coefficient === '' ? { value: 1, dp: null } : readRadius(coefficient), angle, quirks };
}

/** r e^(i theta), r left out when it is 1. Returns { radius, angle, quirks }. */
function readExponential(text, settings) {
  if (settings.unit === 'degrees') throw new Unreadable('exp-needs-radians');
  const at = text.indexOf('e^');
  const coefficient = text.slice(0, at).trim().replace(/\*$/, '').trim();
  const power = text.slice(at + 2).trim();
  if (!wrapped(power) || power[0] !== '(') throw new Unreadable('exp-shape');
  const exponent = power.slice(1, -1).trim();
  // Exactly one standalone i (not the i of pi) is taken out, with a * beside it; what is left is the angle: "i pi/3", "pi i/3", "2pi/3 i" all give the angle.
  const withoutPi = exponent.replace(/pi/g, '@');
  if ((withoutPi.match(/i/g) ?? []).length !== 1) throw new Unreadable('exp-shape');
  if (/\/[\d.]+i/.test(withoutPi.replace(/\s+/g, ' '))) throw new Unreadable('exp-shape'); // "pi/3i" could mean pi/(3i)
  const angleText = withoutPi.replace(/\*?\s*i\s*\*?/, ' ').replace(/@/g, 'pi').trim();
  const angle = readAngle(angleText, settings, false);
  return { radius: coefficient === '' ? { value: 1, dp: null } : readRadius(coefficient), angle, quirks: [] };
}

/** (r, theta) or r, theta, each part possibly labelled (r = 2, theta = pi/3). */
function readPair(text, settings) {
  const inner = wrapped(text) ? text.slice(1, -1) : text;
  const parts = topLevelCommas(inner);
  if (parts.length !== 2) throw new Unreadable('pair-shape');
  const angleLabel = /^\s*(?:theta|arg(?:\s*\(?\s*z\s*\)?)?)\s*=\s*/;
  return { radius: readRadius(parts[0]), angle: readAngle(parts[1].replace(angleLabel, ''), settings, false), quirks: [] };
}

/**
 * Read typed text (or a key). Returns
 *   { ok: true, shape, radius: { value, dp } | null, angle, quirks }   shape: pair, trig, exp or angle; quirks: minus-sin, negative-radius, unsimplified
 *   { ok: false, reason }
 * `isKey` stops a key from being a general solution (a key is the one angle the solution starts from).
 */
export function readModArg(raw, settings = DEFAULT_SETTINGS, isKey = false) {
  const original = String(raw ?? '');
  if (original.length > MAX_LENGTH) return { ok: false, reason: 'too-long' };
  let text = plain(original);
  if (text === '') return { ok: false, reason: 'empty' };
  try {
    if (settings.asks === 'modulus') {
      if (/cos|sin|e\^|,|pi/.test(text)) return { ok: false, reason: 'wants-modulus-only' };
      const radius = readRadius(text);
      return { ok: true, shape: 'modulus', radius, angle: null, quirks: radius.value <= 0 ? ['negative-radius'] : [] };
    }
    if (settings.asks === 'argument') {
      text = text.replace(/^\s*(?:arg\s*\(?\s*[a-z](?:_?\d)?\s*\)?|arg|theta)\s*=\s*/, '');
      if (/cos|sin|e\^|,/.test(text)) return { ok: false, reason: 'wants-angle-only' };
      const angle = readAngle(text, settings, settings.range === 'general' && !isKey);
      return { ok: true, shape: 'angle', radius: null, angle, quirks: angle.unsimplified ? ['unsimplified'] : [] };
    }
    const named = /^\s*([a-z](?:_?\d)?)\s*=\s*/.exec(text); // "z = 2e^(i pi/3)": the name is dropped, but "r = 2, theta = ..." keeps its labels
    if (named && named[1] !== 'r') text = text.slice(named[0].length);
    const read = /cos|sin/.test(text) ? readTrig(text, settings) : text.includes('e^') ? readExponential(text, settings) : readPair(text, settings);
    const shape = /cos|sin/.test(text) ? 'trig' : text.includes('e^') ? 'exp' : 'pair';
    const quirks = [...read.quirks];
    if (read.radius.value <= 0) quirks.push('negative-radius');
    if (read.angle.unsimplified) quirks.push('unsimplified');
    return { ok: true, shape, radius: read.radius, angle: read.angle, quirks };
  } catch (error) {
    if (error instanceof Unreadable) return { ok: false, reason: error.reason };
    throw error;
  }
}

// ---------- ranges and equality ----------

const turnsApart = (a, b) => { const gap = a - b; return Math.abs(gap - Math.round(gap / TURN) * TURN); };
/** True when the two angles (radians) differ by a whole number of full turns, within `tolerance`. */
const sameAngle = (a, b, tolerance) => turnsApart(a, b) <= tolerance;

/** The signed difference of two angles, brought into half a turn either side of zero. */
const wrappedGap = (a, b) => { const gap = a - b; return gap - Math.round(gap / TURN) * TURN; };

/**
 * True when a typed value `gap` away from a decimal key still rounds to it: from half a unit of the last place below the key, up to
 * but not including half a unit above (round half up), so for the key 0.927 the answers 0.9265 to 0.9274 are right and 0.9275 is not.
 */
const roundsToKey = (gap, half) => gap >= -half - 1e-12 && gap < half - 1e-12;

/** True when `radians` is inside the range the question names (always true for a general solution). */
function inRange(radians, settings, slack) {
  if (settings.range === 'principal') return radians > -Math.PI + slack && radians <= Math.PI + slack;
  if (settings.range === 'positive') return radians >= -slack && radians < TURN - slack;
  return true;
}

const HALF_TURN_WORD = (settings) => (settings.unit === 'degrees' ? '180 degrees' : 'pi');
const TURN_WORD = (settings) => (settings.unit === 'degrees' ? '360 degrees' : '2 pi');

/** The range as the student would write it, for the "wrong range" message. */
export function rangeText(settings) {
  const degrees = settings.unit === 'degrees';
  if (settings.range === 'positive') return degrees ? '0 <= theta < 360' : '0 <= theta < 2pi';
  return degrees ? '-180 < theta <= 180' : '-pi < theta <= pi';
}

const places = (count) => `${count} decimal place${count === 1 ? '' : 's'}`;

/** What to tell a student whose text could not be read. */
const UNREADABLE = {
  empty: 'Type an answer first.',
  'empty-angle': 'Write the angle as well: a number of radians (like pi/3 or 1.05) or of degrees (like 60).',
  'too-long': 'That answer is too long. Write just the modulus and the argument.',
  'trig-shape': 'Write it as r(cos theta + i sin theta), with a plus, the same angle after cos and after sin, and i before sin.',
  'trig-differ': 'The angle after cos and the angle after sin must be the same.',
  'exp-shape': 'Write it as r e^(i theta), with the whole power in brackets and the i first: 2e^(i pi/3).',
  'exp-needs-radians': 'The form r e^(i theta) always uses radians. This question wants degrees, so use (r, theta) or r(cos theta + i sin theta).',
  'pair-shape': 'Write the modulus and then the argument, like (2, pi/3), or write r(cos theta + i sin theta), or r e^(i theta).',
  'radius-unreadable': 'The modulus comes first and is a length: a number or a root like sqrt(13). Write (r, theta), with the argument second.',
  'wants-radians': 'This question wants the angle in radians. Write it as a multiple of pi or as a decimal, without a degrees sign.',
  'wants-degrees': 'This question wants the angle in degrees, not radians. Write a number of degrees, like 60 or 60\u00b0.',
  'wants-angle-only': 'This question asks only for the argument. Write just the angle.',
  'angle-too-big': 'That angle is far too big to be an answer. Give an angle within a turn or two of zero.',
  'wants-modulus-only': 'This question asks only for the modulus. Write just the number, like 5 or sqrt(13).',
  'ambiguous-fraction': 'Write the fraction in a way that cannot be misread: pi/2 or (1/2)pi, not 1/2pi.',
  'spaced-digits': 'There is a space between two numbers. Write each number without spaces inside it.',
  'unknown-letter': 'Use only numbers, pi, brackets and the signs + - * /, and (for a general solution) the letter k.',
  'divide-by-zero': 'You cannot divide by zero.',
};
const UNREADABLE_DEFAULT = 'Write the answer as (r, theta), as r(cos theta + i sin theta) or as r e^(i theta).';

const QUIRK_MESSAGES = {
  'minus-sin': 'Right value! But the standard form is r(cos theta + i sin theta), with a plus. For a negative angle, put the minus inside: cos(-theta) + i sin(-theta).',
  'negative-radius': 'Right value! But the modulus is a length, so r must be positive. Write the minus sign into the angle by adding or subtracting pi instead.',
  unsimplified: 'Right value! The fraction of pi is not in its simplest form. Cancel it.',
};

/** The keyed values matched against the typed ones. Returns { rank, verdict, message }: rank 3 right, 2 nearly, 1 wrong with advice, 0 wrong. */
function compare(typed, key, settings) {
  const unitScale = settings.unit === 'degrees' ? Math.PI / 180 : 1;
  const angleTolerance = key.angle === null || key.angle.dp === null ? EXACT : 0.5 * 10 ** -key.angle.dp * unitScale + EXACT;
  const result = (rank, verdict, message) => ({ rank, verdict, message });
  const wrong = (message) => result(message ? 1 : 0, 'wrong', message);
  const asksModulus = settings.asks !== 'argument';
  const asksArgument = settings.asks !== 'modulus';

  // the modulus
  let radius = 'same';
  if (asksModulus) {
    const gap = Math.abs(typed.radius.value - key.radius.value);
    const sameAsKey = key.radius.dp === null
      ? gap <= EXACT * Math.max(1, Math.abs(key.radius.value))
      : roundsToKey(typed.radius.value - key.radius.value, 0.5 * 10 ** -key.radius.dp);
    if (sameAsKey) radius = 'same';
    else if (key.radius.dp === null && typed.radius.dp !== null && typed.radius.dp >= MIN_ROUNDED_PLACES && gap <= 0.5 * 10 ** -typed.radius.dp + EXACT) radius = 'approximate';
    else radius = 'different';
  }

  // the argument
  let angle = 'different';
  if (!asksArgument) angle = 'same';
  else if (key.angle.dp === null ? sameAngle(typed.angle.base, key.angle.base, EXACT) : roundsToKey(wrappedGap(typed.angle.base, key.angle.base), 0.5 * 10 ** -key.angle.dp * unitScale)) angle = 'same';
  else if (key.angle.dp === null && typed.angle.dp !== null && typed.angle.dp >= MIN_ROUNDED_PLACES && sameAngle(typed.angle.base, key.angle.base, 0.5 * 10 ** -typed.angle.dp * unitScale + EXACT)) angle = 'approximate';

  if (asksArgument && angle !== 'different' && settings.range === 'general') {
    if (!typed.angle.hasK) return result(2, 'nearly', `Right angle! But this question wants every angle that works: add whole turns, ${settings.unit === 'degrees' ? '+ 360k' : '+ 2k pi'}, where k is a whole number.`);
    if (Math.abs(Math.abs(typed.angle.period) - TURN) > 1e-9) {
      return wrong(`Check how often the angle repeats: it comes back after one full turn, ${TURN_WORD(settings)}, so the term is ${settings.unit === 'degrees' ? '360k' : '2k pi'}.`);
    }
  }

  if (radius !== 'different' && angle !== 'different') {
    const typedSlack = !asksArgument || typed.angle.dp === null ? angleTolerance : Math.max(angleTolerance, 0.5 * 10 ** -typed.angle.dp * unitScale); // a rounded 3.1416 is still pi
    const keyBound = asksArgument && settings.range !== 'general' && inRange(key.angle.base, settings, angleTolerance);
    if (keyBound && !inRange(typed.angle.base, settings, typedSlack)) {
      return result(2, 'nearly', `Right angle, wrong range! This question wants ${rangeText(settings)}. Add or subtract ${TURN_WORD(settings)} to bring it into that range.`);
    }
    const quirk = typed.quirks.find((name) => QUIRK_MESSAGES[name]);
    if (quirk) return result(2, 'nearly', QUIRK_MESSAGES[quirk]);
    if (radius === 'approximate' || angle === 'approximate') {
      return result(2, 'nearly', 'Right value! But the question wants the exact answer: a surd for the modulus and a multiple of pi for the angle, not a rounded decimal.');
    }
    return result(3, 'right', null);
  }

  // negative modulus: -r at theta is r at theta + pi
  if (typed.quirks.includes('negative-radius') && settings.asks === 'both' && Math.abs(Math.abs(typed.radius.value) - key.radius.value) <= EXACT * Math.max(1, key.radius.value) && sameAngle(typed.angle.base + Math.PI, key.angle.base, angleTolerance)) {
    return result(2, 'nearly', QUIRK_MESSAGES['negative-radius']);
  }

  return wrong(nudge(typed, key, settings, radius, angle, angleTolerance));
}

/** A short nudge for a wrong answer that is readable but not the key, or null. */
function nudge(typed, key, settings, radius, angle, angleTolerance) {
  const degrees = settings.unit === 'degrees';
  const unitScale = degrees ? Math.PI / 180 : 1;
  if (settings.asks !== 'argument' && radius === 'different') {
    if (typed.radius.value < 0 && Math.abs(Math.abs(typed.radius.value) - key.radius.value) <= EXACT * Math.max(1, key.radius.value)) {
      return 'A modulus is a distance, so it is never negative.';
    }
    if (settings.asks === 'modulus') {
      if (Math.abs(typed.radius.value - key.radius.value ** 2) <= 1e-6 * Math.max(1, key.radius.value ** 2)) {
        return 'That is the modulus squared. The modulus is the square root of x squared plus y squared.';
      }
      return 'Check the modulus: it is the length from the origin to the point, the square root of x squared plus y squared.';
    }
    if (angle !== 'different') {
      if (Math.abs(typed.radius.value - key.radius.value ** 2) <= 1e-6 * Math.max(1, key.radius.value ** 2)) {
        return 'The modulus is the square root of x squared plus y squared. Take the square root.';
      }
      return 'The argument is right. Check the modulus: it is the length from the origin to the point, the square root of x squared plus y squared.';
    }
    const modulusIsKeyAngle = Math.abs(typed.radius.value - key.angle.base / unitScale) <= 1e-3;
    const angleIsKeyModulus = Math.abs(typed.angle.base / unitScale - key.radius.value) <= 1e-3;
    if (modulusIsKeyAngle && angleIsKeyModulus) return 'You have the modulus and the argument the wrong way round. Write the modulus r first, then the argument.';
    return 'Not yet. Check the modulus and the argument separately.';
  }
  // The modulus is right (or not asked), the argument is not.
  const typedAngle = typed.angle.base;
  const keyAngle = key.angle.base;
  const tolerance = Math.max(angleTolerance, 1e-6);
  if (!degrees && !typed.angle.usesPi && typedAngle !== 0 && sameAngle(typedAngle * (Math.PI / 180), keyAngle, 1e-3 + tolerance)) {
    return 'Is that in degrees? This question wants the angle in radians.';
  }
  if (degrees && typedAngle !== 0 && sameAngle(typedAngle * (180 / Math.PI), keyAngle, 1e-2)) {
    return 'Is that in radians? This question wants the angle in degrees.';
  }
  if (sameAngle(typedAngle + Math.PI, keyAngle, tolerance)) {
    return `Your angle points exactly the opposite way. Check which quarter of the plane the number is in: a calculator's arctan only gives angles in two of them, so you may need to add or subtract ${HALF_TURN_WORD(settings)}.`;
  }
  if (sameAngle(-typedAngle, keyAngle, tolerance)) return 'Check the sign of the angle: is the number above or below the real axis?';
  if (sameAngle(Math.PI - typedAngle, keyAngle, tolerance)) return 'Check the sign of the real part: is the number to the left or to the right of the imaginary axis?';
  if (sameAngle(Math.PI / 2 - typedAngle, keyAngle, tolerance)) return 'Check you divided the imaginary part by the real part, not the other way round.';
  const nearEnoughToHint = degrees ? Math.PI / 180 : 0.02; // one degree, or 0.02 of a radian
  if (key.angle.dp !== null && turnsApart(typedAngle, keyAngle) <= nearEnoughToHint) {
    return `Close, but not accurate enough. Give the angle to ${places(key.angle.dp)}, using the unrounded values from your calculator.`;
  }
  return null;
}

/**
 * How `input` compares with the keys: { verdict: 'right' | 'nearly' | 'wrong', message }. `message` explains "nearly" and may advise on a wrong answer.
 * @param {string} input the typed answer
 * @param {string | string[]} answers the keys, each written like a typed answer
 * @param {{ unit: string, range: string, asks: string }} settings from readModArgSettings
 */
export function assessModArg(input, answers, givenSettings = DEFAULT_SETTINGS) {
  const settings = { ...DEFAULT_SETTINGS, unit: givenSettings.unit ?? DEFAULT_SETTINGS.unit, range: givenSettings.range ?? DEFAULT_SETTINGS.range, asks: givenSettings.asks ?? DEFAULT_SETTINGS.asks }; // a question's options may hold other keys too
  const typed = readModArg(input, settings);
  if (!typed.ok) return { verdict: 'wrong', message: UNREADABLE[typed.reason] ?? UNREADABLE_DEFAULT };
  const keys = (Array.isArray(answers) ? answers : [answers]).map((key) => readModArg(key, settings, true)).filter((read) => read.ok);
  let best = { rank: -1, verdict: 'wrong', message: null };
  for (const key of keys) {
    const outcome = compare(typed, key, settings);
    if (outcome.rank > best.rank) best = outcome;
  }
  return { verdict: best.verdict, message: best.message };
}

/** True when `input` is a right answer: the right modulus and argument, in the form and range the question asks for. */
export const matchesModArg = (input, answers, settings = DEFAULT_SETTINGS) => assessModArg(input, answers, settings).verdict === 'right';

/** The "Right value! ..." message for an answer with the right value in the wrong range or form, or null. */
export function modArgNearlyMessage(input, answers, settings = DEFAULT_SETTINGS) {
  const outcome = assessModArg(input, answers, settings);
  return outcome.verdict === 'nearly' ? outcome.message : null;
}

/** A nudge for a wrong answer (unreadable, the wrong unit, a quadrant slip ...), or null. */
export function modArgFeedback(input, answers, settings = DEFAULT_SETTINGS) {
  const outcome = assessModArg(input, answers, settings);
  return outcome.verdict === 'wrong' ? outcome.message : null;
}

/**
 * Throws an Error saying why `key` (a data-answers entry) cannot be a modulus-argument key for a question with `settings`: used by the build.
 * A key must be readable, in the question's unit, in the standard form with a positive modulus, and inside the range the question names.
 */
export function checkModArgKey(key, settings) {
  const read = readModArg(key, settings, true);
  if (!read.ok) throw new Error(`modulus-argument answer key "${key}" cannot be read (${read.reason})`);
  if (read.quirks.length > 0) throw new Error(`modulus-argument answer key "${key}" is not in the standard form (${read.quirks.join(', ')})`);
  if (read.angle !== null && !inRange(read.angle.base, settings, 1e-9)) throw new Error(`modulus-argument answer key "${key}" is outside the range ${rangeText(settings)} the question asks for`);
}
