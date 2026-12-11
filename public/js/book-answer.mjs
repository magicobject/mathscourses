// Answer checking for the GCSE course. Pure functions with no DOM access, so
// test-unit/book-answer.test.mjs can test every rule directly.
//
// Answer modes (set per question with data-mode; ANSWER_MODES is the closed list, parseAnswerMode reads one):
//   value    accept anything numerically equal: 3/4, 6/8, 0.75 and 75% all match 3/4
//   exact    accept only the same written form: 6/8 does NOT match 3/4 (used for "simplify")
//   complex  a complex number as a + bi (Further Pure): the rules are in book-answer-complex.mjs, which matches() calls ONLY for this mode
//   matrix   a matrix, one entry per box of the answer grid, written "3, -1 | 0, 2" (Further Pure): the rules are in book-answer-matrix.mjs, reached ONLY by this mode
//   modarg   the modulus and argument of a complex number, as (r, theta), r(cos theta + i sin theta) or r e^(i theta) (Further Pure): the rules are in
//            book-answer-modarg.mjs, reached ONLY by this mode. The question's unit, range and what it asks for come in through `options` (modArgOptions).
// Non-numeric answers (such as 6x-1) are compared as normalised text.

import { matchesComplex, complexNearlyMessage, complexFeedback } from './book-answer-complex.mjs';
import * as matrixAnswer from './book-answer-matrix.mjs';
import { matchesModArg, modArgNearlyMessage, modArgFeedback, readModArgSettings } from './book-answer-modarg.mjs';

/** Every answer mode a question may name. A CLOSED list: add a mode here only together with the code that marks it. */
export const ANSWER_MODES = Object.freeze(['value', 'exact', 'complex', 'matrix', 'modarg']);

/**
 * The answer mode a data-mode attribute names. No attribute (undefined or null, as dataset gives) is the ordinary 'value' mode;
 * anything else must be in ANSWER_MODES, and an unknown name throws, so a misspelt mode can never quietly mark as 'value'.
 * An empty data-mode="" is unknown too.
 * @param {string | null | undefined} attributeValue the data-mode attribute
 */
export function parseAnswerMode(attributeValue) {
  if (attributeValue === undefined || attributeValue === null) return 'value';
  const mode = ANSWER_MODES.find((known) => known === attributeValue);
  if (mode === undefined) throw new Error(`Unknown answer mode data-mode="${attributeValue}": it must be one of ${ANSWER_MODES.join(', ')}`);
  return mode;
}

const MINUS = /[−–—]/g;
const UNITS = /\s*(cm³|cm\^3|cm3|m³|m\^3|m3|mm³|mm\^3|mm3|mm²|mm\^2|mm2|km²|km2|cm²|cm\^2|cm2|m²|m\^2|m2|litres?|ml|cm|mm|km|kg|m|g|l|degrees|deg|°c|°)$/;

// Spoken and compound units. They are only stripped from a plain number ("1.98 seconds", "7.5 hours",
// "8.83 m/s", "84 pounds"), so an algebra answer such as 3h or 2s is never cut short.
const SPOKEN_UNITS = /\s*([a-z]+\s+per\s+[a-z]+|g\/cm\^?3|g\/cm\u00b3|kg\/m\^?3|kg\/m\u00b3|m\/s\^?2|m\/s\u00b2|m\/s|km\/h|km\/hr|kmh|kph|mph|pounds?|quid|(?:(?:square|sq\.?)\s+)?units?(?:\u00b2|\^2)?|\s+u\u00b2|\s+u\^2|newtons?|m\s?s\^-1|ms\u207b\u00b9|seconds?|secs?|minutes?|mins?|hours?|hrs?|hr|h|s|years?|yrs?|months?|weeks?|wks?|days?|metres?|meters?|centimetres?|millimetres?|millilitres?|milliliters?|kilometres?|kilograms?|grams?|miles?|lbs?|ounces?|oz|inch(?:es)?|feet|foot|ft|gallons?|pints?|pence|p)$/;
const PLAIN_NUMBER = /^-?[\d.,\s/]+%?$/;

// "9th", "13th year", "year 13", "week 16": the number of a term, a year or a week.
const ORDINAL = /^(?:(year|week|day|month|term)\s+(\d+)|(\d+)\s*(?:st|nd|rd|th)(?:\s+(year|week|day|month|term))?)$/;

/** True when `typed` gives the number n its right English ending: 1st, 2nd, 3rd, 4th, 11th to 13th, 21st. */
function ordinalEnding(n, typed) {
  const last = Number(n) % 10;
  const teen = Number(n) % 100 >= 11 && Number(n) % 100 <= 13;
  const ending = teen || last > 3 || last === 0 ? 'th' : ['st', 'nd', 'rd'][last - 1];
  return new RegExp(`^\\d+\\s*${ending}`).test(typed);
}

// Function names. In algebra each is one symbol with its argument: "ln" is never the letters l times n.
const FUNCTION_NAMES = 'arcsinh|arccosh|arctanh|arsinh|arcosh|artanh|arcsin|arccos|arctan|cosech|sinh|cosh|tanh|sech|coth|cosec|sin|cos|tan|sec|cot|ln|log|exp|sqrt';
const GREEK = '[\\u03b1-\\u03c9]';

// The name of the thing asked for, then "=": dropped, so "S_10 = 1060" is read as 1060. One of
//   a derivative: dy/dx, d2y/dx2, d^2y/dx^2
//   a function of one letter: sin t, cos(2x), tan \u03b8, sin theta
//   a name of letters or one Greek letter, then optional ' or '' (f'(x)), "^(-1)" (f^(-1)(x)), a subscript
//   (S10, S_10, u_n, S\u221e, S_inf) and a one-level bracket of arguments (g(x), h(t-3)).
const PREFIX = new RegExp('^(?:'
  + 'd(?:\\^?2)?[a-z]/d[a-z](?:\\^?2)?'
  + `|(?:${FUNCTION_NAMES})\\s*(?:\\(\\s*\\d*(?:[a-z]+|${GREEK})\\s*\\)|\\d*(?:[a-z]+|${GREEK}))`
  + `|(?<name>[a-z]+|${GREEK})['\\u2019\\u2032]{0,2}(?:\\^\\s*\\(?\\s*-\\s*1\\s*\\)?)?(?:_?(?:\\d+|\\u221e)|_[a-z]+)?(?<args>\\([^()]*\\))?`
  + ')\\s*=(?![<>=])\\s*'); // not the "=" of "x=>1"

/** `text` without the name before its "=" (see PREFIX). "x(x-5)=0" keeps its x: a letter used in its own bracket is a product, not a name. */
function dropPrefix(text) {
  const m = PREFIX.exec(text);
  if (!m) return text;
  const { name, args } = m.groups;
  if (name && args && [...name].some((ch) => args.includes(ch))) return text;
  return text.slice(m[0].length);
}

// The end of a typed series, "1+4x+...", "5, 8, 11, ..." or "1+4x\u2026": not part of the answer.
const SERIES_END = /\s*(?:[+,]\s*)?(?:\.{2,}|\u2026)$/;
// Only after "+" or ",", or in algebra: "4.12..." is a cut-off decimal, not a series, and is left as typed.
const dropSeriesEnd = (t) => (/[+,]\s*(?:\.{2,}|\u2026)$/.test(t) || /[a-z,]/.test(t) ? t.replace(SERIES_END, '') : t);

// \u00bd and the other fraction characters, as typed fractions.
const VULGAR = { '\u00bd': '1/2', '\u2153': '1/3', '\u2154': '2/3', '\u00bc': '1/4', '\u00be': '3/4', '\u2155': '1/5', '\u2156': '2/5', '\u2157': '3/5', '\u2158': '4/5', '\u2159': '1/6', '\u215a': '5/6', '\u215b': '1/8', '\u215c': '3/8', '\u215d': '5/8', '\u215e': '7/8' };
const VULGAR_CHAR = new RegExp(`[${Object.keys(VULGAR).join('')}]`, 'g');

/** The typed text in lower case, with its signs and fraction characters made plain: the first step of cleanParts. */
function lower(raw) {
  // A student cannot need more than 200 characters; longer input is junk and must not freeze the tab.
  return String(raw).slice(0, 200)
    .trim()
    .replace(/(\d)\s*N$/, '$1 newtons') // a capital N after a number is the unit; a lower-case n is algebra (4n)
    .toLowerCase()
    .replace(MINUS, '-')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/^£\s*/, '')
    .replace(/(\d)\s*(?=[\u00bc-\u00be\u2153-\u215e])/g, '$1 ') // "1\u00bd" is the mixed number 1 1/2
    // In front of a letter or a root it keeps its brackets: "\u00bdsqrt(3)" is (1/2)sqrt(3), not the ambiguous 1/2sqrt(3).
    .replace(VULGAR_CHAR, (ch, at, all) => (/[a-z(\u221a]/.test(all[at + 1] ?? '') ? `(${VULGAR[ch]})` : VULGAR[ch]));
}

/** The name typed before "=" ("S_10", "sin x", "dy/dx"), written one way ("s10", "sinx"), or '' when there is none. */
function nameOf(raw) {
  const lowered = lower(raw);
  const rest = dropPrefix(dropPrefix(lowered));
  return lowered.slice(0, lowered.length - rest.length)
    .replace(/theta/g, '\u03b8').replace(/alpha/g, '\u03b1').replace(/beta/g, '\u03b2').replace(/infinity|inf/g, '\u221e')
    .replace(/[\s_=^]/g, ''); // d^2y/dx^2 and d2y/dx2 are one name
}

/** False only when the key names what it gives and the typed answer names something else: "cos x = 0.8" for "sin x = 0.8". */
function sameName(input, key) {
  const keyName = nameOf(key);
  if (keyName === '') return true;
  const typedName = nameOf(input);
  return typedName === '' || typedName === keyName;
}

// The names main always dropped before "=": one or two letters, with an optional ^(-1) and one bracket (x =, AB =, f(x) =, f^(-1)(x) =).
const SHORT_NAME = /^[a-z]{1,2}(?:\^\(-1\))?(?:\([^()]*\))?\s*=(?![<>])/;

/** True when the question text uses `name` (as nameOf writes it) as a word: "S_10" for s10, "sin t" for sint, "theta" for \u03b8. */
function questionUses(context, name) {
  const text = lower(context).replace(/[_^()]/g, '')
    .replace(/theta/g, '\u03b8').replace(/alpha/g, '\u03b1').replace(/beta/g, '\u03b2').replace(/infinity|inf/g, '\u221e');
  const spelt = [...name.replace(/[()]/g, '')].map((ch) => ch.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')).join('\\s?');
  return new RegExp(`(?<![a-z0-9])${spelt}(?![a-z0-9])`).test(text);
}

/**
 * A typed name is fine when it is one of the keys' names, or, where no key has a name, when it is a short name
 * main always dropped or a name the question uses. So "S_9 = 1060" is wrong where the question asks for S_10.
 */
function allowedName(input, list, context) {
  const typedName = nameOf(input);
  if (typedName === '') return true;
  const keyNames = list.map(nameOf).filter(Boolean);
  if (keyNames.length > 0) return keyNames.some((name) => typedName === name || typedName.endsWith(name)); // "y = f^-1(x) =" ends with the key's f^-1(x)
  return SHORT_NAME.test(lower(input)) || (context !== '' && questionUses(context, typedName));
}

/** "R=5, alpha=0.927" as [["r", 5], ["\u03b1", 0.927]]: every part of a list named and a number; otherwise null. */
function namedValues(text) {
  const parts = String(text).split(/\s*(?:,|;|&|\band\b|\bor\b)\s*/i).filter((p) => p.trim() !== '');
  if (parts.length < 2) return null;
  const pairs = parts.map((p) => [nameOf(p), parseNumber(p)]);
  return pairs.every(([name, value]) => name !== '' && value !== null) ? pairs : null;
}

/** The same names, each with the same number: order does not matter, which name holds which value does. */
function sameNamedValues(typed, key) {
  if (typed.length !== key.length || new Set(typed.map(([n]) => n)).size !== typed.length) return false;
  return typed.every(([name, value]) => key.some(([n, v]) => n === name && close(v, value)));
}

const LENGTH_WORDS = { millimet: 'mm', centimet: 'cm', kilomet: 'km', met: 'm' };
/** "square metres" as m2 and "cubic centimetres" as cm3, in typed answers and in question text alike. */
function spellUnits(text) {
  return String(text)
    .replace(/\b(?:square|sq\.?)\s+(millimet|centimet|kilomet|met)(?:re|er)s?\b/g, (_, unit) => `${LENGTH_WORDS[unit]}2`)
    .replace(/\bcubic\s+(millimet|centimet|kilomet|met)(?:re|er)s?\b/g, (_, unit) => `${LENGTH_WORDS[unit]}3`);
}

/** The cleaned text of a typed answer and the unit that was stripped from its end ('' when none). */
function cleanParts(raw) {
  const lowered = spellUnits(lower(raw));
  // "x = 5", "AB = b - a", "g(x) = 3x", "h(t-3) = x^2", "f^(-1)(x) = 2x+3", "S_10 = 1060", "dy/dx = 6x", "sin t = 0.8"
  const text = dropSeriesEnd(dropPrefix(dropPrefix(lowered))) // twice: "y = f^-1(x) = 2x+3"
    .replace(/^\+\s*(?=[\d.])/, '') // "+0.2"; "+-7" keeps its sign
    .replace(/(?<=[a-z)\d])\.$/, '');
  const ordinal = ORDINAL.exec(text);
  if (ordinal) {
    const n = ordinal[2] ?? ordinal[3];
    if (ordinal[3] && !ordinalEnding(n, ordinal[0])) return { text, unit: '' }; // "1th", "3th": not an ordinal
    return { text: n, unit: ordinal[1] ?? ordinal[4] ?? 'th' };
  }
  const spoken = SPOKEN_UNITS.exec(text);
  if (spoken && PLAIN_NUMBER.test(text.slice(0, spoken.index).trim())) {
    return { text: dropSeriesEnd(text.slice(0, spoken.index).trim()), unit: spoken[1] };
  }
  const written = UNITS.exec(text);
  if (written) return { text: dropSeriesEnd(text.slice(0, written.index).trim()), unit: written[1] };
  return { text: text.trim(), unit: '' };
}

function clean(raw) {
  return cleanParts(raw).text;
}

// A number with its thousands spaced (an ordinary, thin or no-break space): "10 000", "-13 467", "1 060.5".
// The first group has no leading zero: "0 500" and "010 000" are not numbers written with thousands.
const THOUSANDS_SPACED = /^-?[1-9]\d{0,2}(?:\s\d{3})+(?:\.\d+)?$/;
const THOUSANDS = /^-?[1-9]\d{0,2}(?:[,\s]\d{3})+(?:\.\d+)?$/;

/** Parse a typed number: 12, -3.5, 3/4, "1 1/2", 75%, £4.50, 12cm. Returns null if it is not a number. */
export function parseNumber(raw, { decimalComma = false, thousandsSpace = true } = {}) {
  let s = clean(raw);
  if (s === '') return null;
  let percent = false;
  if (s.endsWith('%')) {
    percent = true;
    s = s.slice(0, -1).trim();
  }
  s = s.replace(/^(\d{1,3}(?:,\d{3})+)(\.\d+)?$/, (m) => m.replaceAll(',', ''));
  if (thousandsSpace) s = s.replace(THOUSANDS_SPACED, (m) => m.replace(/\s/g, '')); // "10 000", "13 467", "1 060.5"
  if (decimalComma) s = s.replace(/^(-?\d+),(\d{1,2})$/, '$1.$2'); // "5,60" is 5.60
  let value = null;
  let m;
  if (s.split(/[\s/]+/).some((part) => /^-?0\d/.test(part))) return null; // "05/10", "01/2", "1/02": a leading zero is not how a number is written
  if ((m = s.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/))) {
    const whole = Number(m[1]);
    const frac = Number(m[2]) / Number(m[3]);
    if (Number(m[3]) === 0) return null;
    value = whole < 0 || m[1].startsWith('-') ? whole - frac : whole + frac;
  } else if ((m = s.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)$/))) {
    if (Number(m[2]) === 0) return null;
    value = Number(m[1]) / Number(m[2]);
  } else if (/^-?(\d+\.?\d*|\.\d+)$/.test(s)) {
    if (/^-?0\d/.test(s)) return null; // "05" and "05.0": a leading zero is not how a number is written ("0", "0.5" and ".5" are fine)
    value = Number(s);
  }
  if (value === null || Number.isNaN(value)) return null;
  return percent ? value / 100 : value;
}

const close = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));

/** A text key for non-numeric / exact comparison: spaces and multiplication signs ignored, roots and powers unified. */
/** Inequalities written another way: "4>x>=-1" is "-1<=x<4"; "x>=-1 and x<4" is "-1<=x<4"; "6.50<=x" is "6.5<=x". */
function normaliseInequality(text) {
  let t = text
    .replace(/≤/g, '<=').replace(/≥/g, '>=')
    .replace(/=</g, '<=').replace(/=>/g, '>=')
    .replace(/\.$/, '')
    .replace(/(\d\.\d*?)0+(?!\d)/g, '$1').replace(/(\d)\.(?!\d)/g, '$1');
  if (!/[<>]/.test(t)) return t;
  const flip = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' };
  const oneWay = (seg) => {
    const m = /^\s*(-?[\d.]+)\s*(<=|>=|<|>)\s*([a-z])\s*$/.exec(seg);
    return m ? `${m[3]}${flip[m[2]]}${m[1]}` : seg.trim();
  };
  const chain = (seg) => {
    const parts = seg.split(/(<=|>=|<|>)/).map((x) => x.trim());
    if (parts.length === 5 && parts[1][0] === '>' && parts[3][0] === '>') return `${parts[4]}${flip[parts[3]]}${parts[2]}${flip[parts[1]]}${parts[0]}`;
    return seg.trim();
  };
  const join = (a, b, comma) => {
    // "x>=-1 and x<4" as one chain: lower bound first
    const ma = /^([a-z])(>=|>)(-?[\d.]+)$/.exec(a);
    const mb = /^([a-z])(<=|<)(-?[\d.]+)$/.exec(b);
    // A comma (not "and") between pieces that cannot both hold ("x<-1, x>7") means "or".
    const empty = (low, lowOp, high, highOp) => Number(low) > Number(high) || (Number(low) === Number(high) && !(lowOp === '>=' && highOp === '<='));
    if (ma && mb && ma[1] === mb[1]) return comma && empty(ma[3], ma[2], mb[3], mb[2]) ? `${a} or ${b}` : `${ma[3]}${flip[ma[2]]}${ma[1]}${mb[2]}${mb[3]}`;
    const na = /^([a-z])(<=|<)(-?[\d.]+)$/.exec(a);
    const nb = /^([a-z])(>=|>)(-?[\d.]+)$/.exec(b);
    if (na && nb && na[1] === nb[1]) return comma && empty(nb[3], nb[2], na[3], na[2]) ? `${a} or ${b}` : `${nb[3]}${flip[nb[2]]}${nb[1]}${na[2]}${na[3]}`;
    // Two separate ranges ("-2<x<-1, 3<x<6") are alternatives too.
    const range = /^-?[\d.]+(?:<=|<)[a-z](?:<=|<)-?[\d.]+$/;
    if (comma && range.test(a) && range.test(b)) return `${a} or ${b}`;
    return `${a} and ${b}`;
  };
  const ors = t.split(/\s*(?:\bor\b|;)\s*/).map((seg) => {
    const pieces = seg.split(/\s*(\band\b|,)\s*/); // the pieces, with the separators between them
    const ands = pieces.filter((_, i) => i % 2 === 0).map((x) => chain(oneWay(x)));
    return ands.length === 2 ? join(ands[0], ands[1], pieces[1] === ',') : ands.join(' and ');
  });
  return ors.join(' or ');
}

export function textKey(raw) {
  let s = clean(raw)
    .replaceAll('²', '^2')
    .replaceAll('³', '^3')
    .replace(/(?<![a-z])(?:square\s+)?root\s*(?:of\s+)?(\d+)/g, 'sqrt$1') // "2 root 3" means 2sqrt3
    .replace(/(?<![\d.^a-z])(\d+)\s*\^\s*(?:\(\s*1\s*\/\s*2\s*\)|\(\s*0?\.5\s*\)|0?\.5)(?![\d.])/g, 'sqrt$1') // "3^(1/2)" and "3^0.5" are sqrt3
    .replace(/sqrt\s*(?:\(\s*(\d+)\s*\)|(\d+))/g, (_, a, b) => `√${a ?? b}`)
    .replace(/√\s*\(\s*(\d+)\s*\)/g, '√$1')
    .replace(/\((\d*√\d+)\)/g, '$1') // (3√2) means 3√2
    .replace(/\s*\/\s*/g, '/')
    // "5/6π" is read as 5π/6, the way a GCSE answer is usually typed. This assumes keys are written in aπ/b form.
    .replace(/(\d)\/(\d+)(π|pi)/g, '$1$3/$2')
    // Standard form needs its multiplication sign: "4.6x10^6" and "4.6*10^6" match, "4.610^6" does not.
    .replace(/\s*[x*·]\s*(?=10\s*\^)/g, 'x')
    // A bracketed whole-number index, "a^(8)" or "7^(-2)", means the same as "a^8".
    .replace(/\^\((-?\d+)\)/g, '^$1')
    // Two solutions typed as "x = -4 or x = 3": drop the repeated "x =" so it matches "-4 or 3".
    .replace(new RegExp(`(\\bor\\b|\\band\\b|,)\\s*(?:[a-z]|${GREEK})\\s*=(?![<>])\\s*`, 'g'), '$1 ')
    // A pair typed with brackets, "(2,5)", means the same as "2,5".
    .replace(/^\(([^()]*,[^()]*)\)$/, '$1')
    .replace(/^\{(.*)\}$/, '$1')
    .replace(/^.*$/, dropSeriesEnd).replace(/^\+\s*(?=[\d.])/, '') // again, once the brackets are off: "{+12}", "{1+4x+...}"
    .replace(/^(-?\d+(?:\.\d+)?(?:[\s;]+-?\d+(?:\.\d+)?)+)$/, (m) => m.trim().split(/[\s;]+/).join(','));
  if (/[<>≤≥]/.test(s)) s = normaliseInequality(s);
  // Keep one space only in a mixed number such as "1 1/2"; drop all others.
  if (/^-?\d+\s+\d+\/\d+$/.test(s)) return s.replace(/\s+/g, ' ');
  // A multiplication sign or a space between two numbers is a multiplication: "2*3" and "2^3 3^2" are not 23 and 2^33^2.
  // A space before exactly three digits is a thousands space: "w<=1 200".
  return s.replace(/(?<=\d)\s+(?=\d{3}(?![\d.]))/g, '').replace(/(?<=\d)(?:\s*[*\u00b7]\s*|\s+)(?=\d)/g, '#').replace(/[\s*\u00b7]/g, '').replaceAll('#', '*');
}

// ---------- units ----------
// A typed unit is accepted only if the question (or its worked solution) uses a unit of the same kind:
// "60 km" is not right where the question asks for metres. No unit typed is always fine.

// [name, kind, spellings, typedOnly]: one-letter spellings only count in the question when a number sits just before them.
// typedOnly spellings ("in", "mi") are read in a typed answer but never looked for in the question, where "in" is an ordinary word.
const UNIT_TABLE = [
  ['mm', 'length', 'mm,millimet(?:re|er)s?'], ['cm', 'length', 'cm,centimet(?:re|er)s?'],
  ['m', 'length', 'm,met(?:re|er)s?'], ['km', 'length', 'km,kilomet(?:re|er)s?'],
  ['g', 'mass', 'g,grams?,grammes?'], ['kg', 'mass', 'kg,kilograms?,kilogrammes?,kilos?'],
  ['ml', 'capacity', 'ml,millilit(?:re|er)s?'], ['l', 'capacity', 'l,lit(?:re|er)s?'],
  ['s', 'time', 's,secs?,seconds?'], ['min', 'time', 'min,mins,minutes?'], ['h', 'time', 'h,hrs?,hours?'],
  ['day', 'time', 'days?'], ['week', 'time', 'weeks?,wks?'], ['month', 'time', 'months?'], ['year', 'time', 'years?,yrs?'],
  ['mm2', 'area', 'mm2'], ['cm2', 'area', 'cm2'], ['m2', 'area', 'm2'], ['km2', 'area', 'km2'],
  ['mm3', 'volume', 'mm3'], ['cm3', 'volume', 'cm3'], ['m3', 'volume', 'm3'],
  ['m/s', 'speed', 'm/s,ms-1,metres? per second'], ['km/h', 'speed', 'km/h,km/hr,kmh,kph,kilometres? per hour'], ['mph', 'speed', 'mph,miles per hour'],
  ['g/cm3', 'density', 'g/cm3'], ['kg/m3', 'density', 'kg/m3'],
  // Imperial units have kinds of their own, so "33 kg" is wrong where the answer is in pounds and "64 miles" where it is in kilometres.
  ['mile', 'imperial length', 'miles?', 'mi'], ['inch', 'imperial length', 'inch(?:es)?', 'ins?'], ['foot', 'imperial length', 'foot,feet,ft'],
  ['pound', 'imperial mass', 'pounds?,lbs?'], ['ounce', 'imperial mass', 'ounces?,oz'],
  ['gallon', 'imperial capacity', 'gallons?,gal'], ['pint', 'imperial capacity', 'pints?'],
].map(([name, kind, spellings, typedOnly = '']) => {
  const spelt = spellings.split(',');
  const edge = '(?<![a-z/\'\\u2019])';
  const words = spelt.filter((x) => x.length > 1 || x.includes('(')).map((x) => `${edge}${x}(?![a-z0-9/])`);
  const letters = spelt.filter((x) => x.length === 1).map((x) => `(?<=\\d\\s?)${x}(?![a-z0-9/'\\u2019])`);
  return {
    name, kind,
    typed: new RegExp(`^(?:${[...spelt, ...typedOnly.split(',').filter(Boolean)].join('|')})$`),
    inText: new RegExp([...words, ...letters].join('|'), 'g'),
  };
});

const squash = (text) => spellUnits(String(text).toLowerCase()).replaceAll('²', '2').replaceAll('³', '3').replaceAll('^', '');

function unitNamed(typedUnit) {
  const t = squash(typedUnit).replace(/\s+/g, '');
  return UNIT_TABLE.find((u) => u.typed.test(t)) ?? null;
}

/**
 * The question and the whole text a checker reads. A context may be one string (the question, or the question and solution
 * together) or { question, solution }: the unit asked for is then taken from the question only, never from its worked solution.
 * @param {string | { question?: string, solution?: string } | undefined} context
 */
function splitContext(context) {
  if (context !== null && typeof context === 'object') {
    const question = String(context.question ?? '');
    return { question, all: `${question} ${context.solution ?? ''}` };
  }
  const all = String(context ?? '');
  return { question: all, all };
}

// An instruction that names the unit of the answer: "Give your answer in grams", "Change 2.5 hours into minutes", "Find the time, in minutes".
const INSTRUCTION_VERB = /(?<![a-z])(?:give|write|state|answer|express|convert|change|round|work out|find|calculate|how long|how far|how fast|what is|show|leave)(?![a-z])/;
// Words that make an "in X" after the instruction a description ("where w is its weight in kg"), not the unit to answer in.
const DESCRIBING_WORD = /(?<![a-z])(?:where|is|are|was|were|measured|given|has|have|being|which)(?![a-z])/;

/**
 * The one unit a question asks for ("into minutes", "in grams", "to metres", "in km/h", "how many minutes"), or null when it names none or two.
 * Only an instruction in the question counts, never a description of a quantity ("w is its weight in kg"). A unit of one letter is never
 * taken ("in m" may be a letter), and a unit followed by a number ("to day 5") is a label, not a unit. "Pounds" may be money, so it is skipped.
 * The text may come as the page gives it, with the question number in front of the first word ("3Change ...") and a label after the last full stop.
 * @param {string} questionText the question text as written (squash is applied here, after the sentences are split on their capitals)
 */
function unitAskedFor(questionText) {
  const asked = new Set();
  const note = (word) => {
    const unit = word.length > 1 ? unitNamed(word) : null;
    if (unit && unit.name !== 'pound') asked.add(unit);
  };
  for (const sentence of questionText.split(/[.?!]+(?=\s|$|[A-Z])/).map(squash)) {
    const howMany = /(?<![a-z])how many\s+([a-z][a-z0-9]*)/.exec(sentence);
    if (howMany) note(howMany[1]);
    const verb = INSTRUCTION_VERB.exec(sentence);
    if (!verb) continue;
    const rest = sentence.slice(verb.index + verb[0].length);
    for (const found of rest.matchAll(/(?<![a-z])(?:in|into|to)\s+([a-z][a-z0-9/]*(?:\s+per\s+[a-z]+)?)(?!\s*\d)/g)) {
      if (DESCRIBING_WORD.test(rest.slice(0, found.index))) break;
      note(found[1]);
    }
  }
  return asked.size === 1 ? [...asked][0] : null;
}

/**
 * What is wrong with the unit typed after a number, given the question: 'wrong' (the question uses a different unit), 'unneeded'
 * (the question uses no unit of that kind at all, so none is needed) or null (no unit typed, or a fitting one).
 */
export function unitProblem(input, context) {
  const typedUnit = cleanParts(input).unit;
  const { question, all } = splitContext(context);
  if (typedUnit === '' || all.trim() === '') return null;
  const typed = unitNamed(typedUnit);
  if (!typed) return null; // "units", "degrees" and the like are never wrong
  const text = squash(all);
  // "pounds" is also money: it is a unit of mass only where the question is about mass.
  const isAboutMass = /\b(?:kg|kilograms?|grams?|ounces?|oz|lbs?|mass|weigh\w*)\b/.test(text);
  if (typed.name === 'pound' && !isAboutMass) return null;
  // The unit the question asks for ("in square metres", "give your answer in cm3"): a different kind is wrong (200 metres for an area).
  const askedFor = /\bin\s+(m2|cm2|mm2|km2|m3|cm3|mm3)\b/.exec(text);
  if (askedFor && unitNamed(askedFor[1]) && unitNamed(askedFor[1]).kind !== typed.kind) return 'wrong';
  if (askedFor && unitNamed(askedFor[1]) === typed) return null; // the unit the question asks for is always right, whatever units its solution passes through
  // "Change 2.5 hours into minutes": the unit the answer is in is the one asked for, not the one the question starts from.
  const target = unitAskedFor(question);
  if (target && target !== typed) return 'wrong';
  if (target === typed) return null; // the unit the question asks for is always right, whatever units its solution passes through
  const mentioned = UNIT_TABLE.filter((u) => text.search(u.inText) !== -1 && (u.name !== 'pound' || isAboutMass));
  const sameKind = mentioned.filter((u) => u.kind === typed.kind);
  if (sameKind.length > 0 && !sameKind.includes(typed)) return 'wrong';
  if (typed.kind === 'time' && sameKind.length === 0) return 'unneeded'; // "8 days" where the question has no time in it
  // The last number-and-unit in the solution is the answer's own unit: a different kind of unit is wrong.
  let last = null;
  let lastAt = -1;
  for (const u of mentioned) {
    for (const hit of text.matchAll(new RegExp(`\\d\\s?(?:${u.inText.source})`, 'g'))) {
      if (hit.index > lastAt) { lastAt = hit.index; last = u; }
    }
  }
  return last !== null && last.kind !== typed.kind ? 'wrong' : null;
}

/** True when a unit was typed after the number and the question does not use a unit of that kind, or asks for another. */
export function unitMismatch(input, context) {
  return unitProblem(input, context) !== null;
}

// A key written with a decimal comma or pair ("2,5") must stay a pair.
const noCommaKeys = (list) => !list.some((a) => String(a).includes(','));
// A typed percentage is a real answer only where the key is a fraction or a percentage itself.
const bareKeys = (list) => list.every((a) => !/[/%]/.test(String(a)));
const endsPercent = (text) => /%\s*$/.test(String(text).trim());
const SYMBOLIC_ROOT = /^(?:sqrt|√)\s*\(?[a-z]/;
const PLUS_OR_MINUS = /^(?:±|\+\s*\/?\s*-|plusorminus|plusminus)\s*/;

/** For a typed value read with a decimal comma ("5,60"), the tip to show once it is accepted; otherwise null. */
export function decimalCommaTip(input, answers) {
  const list = Array.isArray(answers) ? answers : [answers];
  const typed = cleanParts(input).text;
  if (!noCommaKeys(list) || !/^-?\d+,\d{1,2}$/.test(typed)) return null;
  return `Use a decimal point: ${typed.replace(',', '.')}`;
}

// A unit after each number of a list: "30 degrees, 150 degrees", "8 mins or 16 mins". Words only: a lone letter may be algebra.
const LIST_UNITS = /(?<=\d)\s*(?:degrees?|deg|years?|yrs?|months?|weeks?|days?|hours?|hrs?|minutes?|mins?|seconds?|secs?|cm|mm|km|kg|ml|litres?|metres?)(?![a-z^(])/g;

/** The numbers in a typed list ("1 5", "1, 5", "5 and 1", "x = 1 or x = 5"), sorted; null when it is not a list of two or more plain numbers. */
function numberList(text) {
  const parts = String(text).toLowerCase().replace(new RegExp(`(?:\\b[a-z]|${GREEK})\\s*=\\s*`, 'g'), ' ').replace(LIST_UNITS, '').split(/\s*(?:,|;|&|\band\b|\bor\b|\s)\s*/).filter(Boolean);
  if (parts.length < 2) return null;
  const numbers = parts.map((p) => parseNumber(p));
  return numbers.every((n) => n !== null) ? numbers.sort((x, y) => x - y) : null;
}

/** The numbers in a typed pair or list, in the order typed ("(4,1)", "4 and 1", "4 1"); null when it is not two or more plain numbers. */
function orderedNumbers(text) {
  if (/[a-z]/.test(String(text).toLowerCase().replace(/\band\b/g, ''))) return null; // "y=3, x=5" is read by labelledPair, in letter order
  const parts = String(text).toLowerCase().replace(/[()]/g, ' ').split(/\s*(?:,|;|&|\band\b|\s)\s*/).filter(Boolean);
  if (parts.length < 2) return null;
  const numbers = parts.map((p) => parseNumber(p));
  return numbers.every((n) => n !== null) ? numbers : null;
}

/**
 * The checking options a question switches on with its data- attributes (`dataset` is the element's dataset):
 *   data-complete="linear"       "factorise completely": every bracket must be linear
 *   data-simplified="yes"        a factor taken out only partly, or arithmetic left undone, is not the answer (3(2n+2) for 6(n+1))
 *   data-form="squared-bracket"  the answer must contain a squared bracket such as (x+1.5)^2, not (x^2+3x)+1
 * A question that sets none of these is checked exactly as before. An unknown data-form throws, so a typo cannot switch the check off.
 */
export function questionOptions(dataset) {
  const options = {};
  if (dataset.complete === 'linear') options.complete = 'linear';
  if (dataset.simplified === 'yes') options.simplified = true;
  if (dataset.form !== undefined) {
    if (dataset.form !== 'squared-bracket') throw new Error(`Unknown data-form "${dataset.form}"`);
    options.form = dataset.form;
  }
  return options;
}

/** What sits inside each bracket that is squared, such as "x+3/2" in "(x+(3/2))^2-5/4": ^2, ², ^(2) and ÷ are all read, brackets may be nested. */
function squaredBracketContents(input) {
  const text = String(input).toLowerCase().replace(MINUS, '-').replace(/÷/g, '/').replace(/²/g, '^2').replace(/\^\(2\)/g, '^2').replace(/\s+/g, '');
  const contents = [];
  for (let at = text.indexOf(')^2'); at !== -1; at = text.indexOf(')^2', at + 1)) {
    if (/[a-z\d]/.test(text[at + 3] ?? '')) continue; // (x+1)^2x and (x+1)^23 are not a squared bracket
    let depth = 0;
    let open = at;
    for (; open >= 0; open -= 1) {
      if (text[open] === ')') depth += 1;
      else if (text[open] === '(') { depth -= 1; if (depth === 0) break; }
    }
    if (open >= 0) contents.push(text.slice(open + 1, at));
  }
  return contents;
}

const BRACKET_NUMBER = '[\\d./()]*\\d[\\d./()]*'; // 1.5, 3/2, (3/2): digits, a point, a slash, brackets

/** True when the text has a squared bracket of one letter and at most one number: (x+1.5)^2, (x-3/2)^2, (x+(3/2))^2, (x)^2. */
export function hasSquaredBracket(input) {
  return squaredBracketContents(input).some((inside) => new RegExp(`^[a-z](?:[+-]-?${BRACKET_NUMBER})?$`).test(inside));
}

/** What to tell a right answer that has no squared bracket: a bracket written number-first, (3-x)^2, gets its own advice. */
export function squaredBracketMessage(input) {
  const numberFirst = squaredBracketContents(input).some((inside) => new RegExp(`^[+-]?${BRACKET_NUMBER}[+-][a-z]$`).test(inside));
  return numberFirst
    ? 'The value is right. Write the bracket as (x + a number), like (x+2)^2.'
    : 'The value is right. Write it with a squared bracket, like (x+2)^2.';
}

/**
 * True when a typed factorisation has a bracket of degree 2 or more, such as "(x-1)(x^2+3x+2)" or "(x^2-1)(x+2)".
 * Used where a question says "factorise completely" (data-complete="linear"): every bracket must be linear.
 */
export function hasNonLinearBracket(input) {
  const text = String(input).toLowerCase().replace(MINUS, '-').replace(/²/g, '^2').replace(/³/g, '^3').replace(/\s+/g, '');
  let depth = 0;
  let start = 0;
  for (let k = 0; k < text.length; k += 1) {
    if (text[k] === '(') { if (depth === 0) start = k + 1; depth += 1; }
    else if (text[k] === ')' && depth > 0) {
      depth -= 1;
      if (depth === 0) {
        const inside = text.slice(start, k);
        if (/[a-z]\^\(?(?:[2-9]|\d\d)/.test(inside) || /[a-z]\*?[a-z]/.test(inside) || inside.includes('(')) return true;
      }
    }
  }
  return false;
}

// A key such as "-5 or 2" or "0 and 6" is a list of numbers: right in any order, but never with different numbers.
const LIST_WORD = /(?<![a-z])(?:or|and)(?![a-z])/i;
const sameNumbers = (a, b) => Boolean(a && b) && a.length === b.length && a.every((n, i) => close(n, b[i]));

// A pair written with its letters: optional brackets, letter = number, a separator (comma, semicolon, "and" or a space),
// letter = number, and an optional full stop. Returned as "3,5" with the letters in alphabetical order (x before y), or null.
const LABELLED_PAIR = /^\(?\s*([a-z])\s*=\s*(-?[\d./]+)\s*(?:,|;|\band\b|\s)\s*([a-z])\s*=\s*(-?[\d./]+)\s*\)?\.?$/;
export function labelledPair(raw) {
  const m = LABELLED_PAIR.exec(String(raw).slice(0, 200).trim().toLowerCase().replace(MINUS, '-'));
  if (!m || m[1] === m[3]) return null;
  return [[m[1], m[2]], [m[3], m[4]]].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map((item) => item[1]).join(',');
}

const PLUS_MINUS_NUMBER = /^(?:[a-z]\s*=\s*)?(?:±|\+\s*\/?\s*[-−])\s*(\d+(?:\.\d+)?)$/;

// One end of an interval: a bracket, a number or an infinity. "(" and ")" leave the end out; "[" and "]" keep it.
const INTERVAL = /^([([])\s*(-?\s*(?:[\d.]+|∞))\s*,\s*(-?\s*(?:[\d.]+|∞))\s*([)\]])$/;

/** "(-1,5)" as "-1<x<5" and "(1,∞)" as "x>1"; null when `text` is not an interval or no key is an inequality. */
function intervalAsInequality(text, list) {
  const keyWithSign = list.find((a) => /[<>≤≥]/.test(String(a)));
  const m = INTERVAL.exec(String(text).trim().replace(MINUS, '-'));
  if (!keyWithSign || !m) return null;
  const letter = /[a-z]/.exec(String(keyWithSign).toLowerCase())?.[0] ?? 'x';
  const low = m[2].replace(/\s/g, '');
  const high = m[3].replace(/\s/g, '');
  const lowOp = m[1] === '[' ? '<=' : '<';
  const highOp = m[4] === ']' ? '<=' : '<';
  if (low === '-∞' && high === '∞') return null;
  if (low === '-∞') return `${letter}${highOp}${high}`;
  if (high === '∞') return `${letter}${lowOp === '<=' ? '>=' : '>'}${low}`;
  return `${low}${lowOp}${letter}${highOp}${high}`;
}

/**
 * True when `input` matches any of `answers` under `mode`. `context` (optional) is the question and
 * solution text: with it a typed unit must suit the question, and "10pi" is read as 10 where the question is about pi.
 */
export function matches(input, answers, mode = 'value', contextInput = '', options = {}) {
  const context = splitContext(contextInput).all;
  if (mode === 'matrix') return matrixAnswer.matchesMatrix(input, answers, MATRIX_TOOLS); // only a question that says so; never because an answer contains a comma or a bar. Its own length limit, in book-answer-matrix.mjs
  if (String(input).length > 200) return false;
  if (mode === 'complex') return matchesComplex(input, answers, close); // only a question that says so; never because an answer contains "i"
  if (mode === 'modarg') return matchesModArg(input, answers, options); // only a question that says so; never because an answer contains a comma or "cos"
  if (options.complete === 'linear' && hasNonLinearBracket(input)) return false;
  if (options.form === 'squared-bracket' && !hasSquaredBracket(input)) return false;
  let typed = String(input).replace(/^(\s*-?)\.(?=\d)/, (_, sign) => `${sign}0.`); // ".985" is 0.985
  if (typed.trim() === '') return false;
  let list = Array.isArray(answers) ? answers : [answers];
  // A labelled list ("R=5, alpha=0.927") is right only with each value against its own name: "R=0.927, alpha=5" is wrong.
  const typedPairs = namedValues(typed);
  if (!typedPairs) {
    // A key that names what it gives ("sin x = 0.8", "S_10 = 8", "ln y = 2x+1") is right with that name or none, never another.
    // The name is judged against every key, so "x = 2x+5" is wrong for "y=2x+5;2x+5" even though the bare key has no name.
    const everyKey = list;
    list = list.filter((a) => sameName(typed, a));
    if (list.length === 0 || !allowedName(typed, everyKey, context)) return false;
  } else {
    const distinct = (pairs) => new Set(pairs.map(([name]) => name)).size === pairs.length; // not "x=1 or x=5"
    const namedKeys = list.map(namedValues).filter((pairs) => pairs && distinct(pairs));
    if (namedKeys.length > 0) return namedKeys.some((key) => sameNamedValues(typedPairs, key));
    if (typedPairs.some(([name]) => !SHORT_NAME.test(`${name}=`))) return false; // where no key is labelled, only the short names main read
  }
  // A key such as 3h (algebra, not hours) keeps its letter: only the same written form is right.
  if (list.some((a) => /^-?[\d.]+\s*[sh]$/i.test(String(a).trim()))) {
    const plain = (t) => String(t).toLowerCase().replace(/\s+/g, '');
    return list.some((a) => plain(a) === plain(typed));
  }
  if (context) {
    // A counted noun the question itself uses ("21 beads" for "How many beads...") is just the number.
    const counted = /^(-?[\d.,]+)\s+([a-z]{3,})$/i.exec(typed.trim());
    const wholeUnit = (re) => re.exec(` ${counted?.[2]}`)?.[0].trim() === counted?.[2];
    if (counted && !wholeUnit(UNITS) && !wholeUnit(SPOKEN_UNITS)) { // units are judged by unitMismatch
      const noun = counted[2].toLowerCase().replace(/(?:es|s)$/, '');
      if (new RegExp(`\\b${noun}(?:e?s)?\\b`, 'i').test(context)) typed = counted[1];
    }
    if (unitMismatch(typed, contextInput)) return false;
    // Each unit inside a typed list ("2 or 3 hours", "8 mins or 16 mins") must suit the question too.
    if (numberList(typed)) for (const unit of String(typed).toLowerCase().matchAll(LIST_UNITS)) if (unitMismatch(`1 ${unit[0].trim()}`, contextInput)) return false;
    const pi =/^(.*\d)\s*(?:\u03c0|pi)$/i.exec(typed.trim());
    // Only where the question asks for "the number that goes in front of the \u03c0": elsewhere 1/3pi is not 1/3.
    if (pi && !list.some((a) => /\u03c0|pi/i.test(String(a))) && /in front of (?:the )?(?:\u03c0|pi\b)/i.test(context)) typed = pi[1];
  }
  // "±7", "+-7" or "x=±7" is the two numbers 7 and -7, right for a key that lists both.
  const plusMinus = PLUS_MINUS_NUMBER.exec(typed.trim().toLowerCase());
  if (plusMinus) {
    const both = [-Number(plusMinus[1]), Number(plusMinus[1])].sort((x, y) => x - y);
    // Only a key written as a list with "or"/"and": a coordinate pair or vector such as (7,-7) is never "plus or minus".
    if (list.some((a) => LIST_WORD.test(String(a)) && sameNumbers(both, numberList(a)))) return true;
  }
  // Interval notation, "(-1,5)" or "(1,∞)", is only read as an inequality where a key is one: a coordinate pair is never touched.
  typed = intervalAsInequality(typed, list) ?? typed;
  // A list asked for as "1 or 2" and typed "1,2" is a list, not the decimal 1.2.
  const listKey = list.some((a) => LIST_WORD.test(String(a)));
  if (listKey) {
    const asList = numberList(typed);
    if (asList && list.some((a) => LIST_WORD.test(String(a)) && sameNumbers(asList, numberList(a)))) return true;
  }
  // Thousands spaced or comma'd ("1 060", "13 467", "1,060"), in the typed answer or in a key, are the plain number,
  // where no key is a pair, a list or a clock time (so "4 100" can still be the pair 4,100, and "1 205" is not 12:05).
  const plainThousands = noCommaKeys(list) && !listKey && !list.some((a) => String(a).includes(':'));
  if (plainThousands) {
    const unspaced = (t) => (THOUSANDS.test(clean(t)) ? clean(t).replace(/[,\s]/g, '') : t);
    typed = unspaced(typed);
    list = list.map(unspaced);
  }
  if (mode === 'value') {
    const n = parseNumber(typed, { decimalComma: noCommaKeys(list), thousandsSpace: plainThousands });
    if (n !== null) {
      if (endsPercent(typed) && bareKeys(list)) return false;
      for (const a of list) {
        const an = parseNumber(a);
        if (an !== null && close(n, an)) return true;
      }
      return false;
    }
  }
  // Several numbers asked for as "1 or 5" are right in any order and with any usual separator: "1 5", "1, 5", "5 and 1", "x = 1 or x = 5".
  const typedNumbers = numberList(typed);
  if (typedNumbers && list.some((a) => LIST_WORD.test(String(a)) && sameNumbers(typedNumbers, numberList(a)))) return true;
  // A labelled pair such as "y=5, x=3", "x=3 and y=5" or "(x=3,y=5)" is read in the order x, y, then compared with the keys.
  // A pair key such as "(4,1)" is also right when typed "4 and 1" or "4 1": the order still matters.
  if (list.some((a) => /^\(?\s*-?[\d.]+\s*,\s*-?[\d.]+\s*\)?$/.test(String(a).trim()))) {
    const typedPair = orderedNumbers(typed);
    if (typedPair && list.some((a) => { const key = orderedNumbers(a); return key && key.length === typedPair.length && key.every((n, i) => close(n, typedPair[i])); })) return true;
  }
  const pair = labelledPair(typed);
  if (pair) return list.some((a) => textKey(labelledPair(a) ?? a) === textKey(pair));
  const key = textKey(typed);
  if (list.some((a) => textKey(a) === key)) return true;
  // x = +-sqrt(a) is a fuller answer than sqrt(a), and right where the key is a root of letters.
  const sign = PLUS_OR_MINUS.exec(key);
  if (sign && SYMBOLIC_ROOT.test(key.slice(sign[0].length)) && list.some((a) => textKey(a) === key.slice(sign[0].length))) return true;
  if (list.some((a) => sameEquation(typed, a))) return true;
  // Value mode reads algebra the same way, but only for a key that is an expression: a key of bare letters ("AB", "ab") is a name, not a product.
  // Not a key with i or j in it either: those are the unit vectors (or the imaginary unit), and a vector answer is not reordered.
  const isExpression = (a) => mode === 'exact' || (/[+\-/^]/.test(clean(a).replace(/^-/, '')) && !/[ij]/.test(clean(a)));
  return list.some((a) => isExpression(a) && sameAlgebra(typed, a) === 'same' && !(options.simplified && notFullySimplified(typed, a)));
}

/**
 * With the `simplified` option (KS3 pages): arithmetic left undone (2x+7*2 for 2x+14), or a factor taken out
 * only partly, leaving a decimal inside a bracket (14(x+1.5) for 7(2x+3)), is not the simplified form.
 * Not used by the A-level course, where a chain-rule product such as 5*4(5x+2)^3 is fine.
 */
export function notFullySimplified(input, key) {
  const signs = (t) => clean(t).replace(/×/g, '*');
  const a = signs(input);
  const b = signs(key);
  const numberTimesNumber = /(?<![a-zA-Z\d.^])\d+(?:\.\d+)?\s*\*\s*\d/;
  const primeForm = primePowers(b);
  if (primeForm) {
    // A product of primes: every typed factor must be a prime, each prime once, with the key's powers (2x9x5 is not 2x3^2x5).
    const typedForm = primePowers(a);
    return !typedForm || typedForm.join() !== primeForm.join();
  }
  if (numberTimesNumber.test(a) && !numberTimesNumber.test(b)) return true;
  if (b.includes('(') && !b.includes('/') && !b.includes('.') && /\([^()]*\d\.\d/.test(a)) return true;
  // A bracket whose terms still share a factor (2(2x^2+3x) for 2x(2x+3)) is not fully factorised.
  return bracketHasCommonFactor(a) && !bracketHasCommonFactor(b);
}

/** "2x3^2x5" as ["2^1","3^2","5^1"] sorted, when every factor is a number (optionally ^power); otherwise null. Repeated or non-prime bases are kept, so they never equal a key. */
function primePowers(text) {
  const parts = String(text).replace(/\s+/g, '').split(/[x*×·]/i);
  if (parts.length < 2) return null;
  const out = [];
  for (const part of parts) {
    const m = /^(\d+)(?:\^(\d+))?$/.exec(part);
    if (!m) return null;
    const base = Number(m[1]);
    const isPrime = base > 1 && [...Array(Math.floor(Math.sqrt(base)) + 1).keys()].slice(2).every((d) => base % d !== 0);
    out.push(`${isPrime ? '' : '!'}${base}^${m[2] ?? 1}`);
  }
  const bases = out.map((f) => f.split('^')[0]);
  if (new Set(bases).size !== bases.length) out.push('!repeated');
  return out.sort();
}

/** True when some bracket's terms (two or more) all share a number factor above 1 or the same letter: (2x^2+3x), (4x+6). */
function bracketHasCommonFactor(text) {
  for (const inner of String(text).replace(/\s+/g, '').matchAll(/\(([^()]+)\)/g)) {
    const terms = inner[1].split(/(?<!^)(?=[+-])/).map((t) => t.replace(/^[+-]/, ''));
    if (terms.length < 2 || terms.some((t) => t === '')) continue;
    const coefficient = (t) => Number(/^\d+/.exec(t)?.[0] ?? 1);
    const gcd = (p, q) => (q ? gcd(q, p % q) : p);
    if (terms.map(coefficient).reduce(gcd) > 1) return true;
    const letters = terms.map((t) => new Set(t.replace(/\^\d+/g, '').replace(/[^a-z]/g, '')));
    if ([...letters[0]].some((ch) => letters.every((set) => set.has(ch)))) return true;
  }
  return false;
}

/** The two sides of a typed equation such as "x^2+y^2=25" (after any name such as "y =" is dropped), or null. */
function equationSides(raw) {
  const t = clean(raw);
  if (/[<>!\u2264\u2265\u2260]/.test(t)) return null;
  const sides = t.split('=').map((x) => x.trim());
  return sides.length === 2 && sides.every((x) => x !== '') ? sides : null;
}

/** Two sides that are the same: the same text, the same algebra in an acceptable form, or the same number ("7^2" and "49"). */
function sameSide(a, b) {
  if (cleanParts(a).unit !== '' || cleanParts(b).unit !== '') return false; // "=9 years" is not a side of an equation
  if (textKey(a) === textKey(b) || sameAlgebra(a, b) === 'same') return true;
  // A number side is the key's number as written, or a whole number squared (a radius: "7^2" for 49). Not "00" or "0^2" for 0.
  if (!/^[1-9]\d*\s*\^\s*2$/.test(a) || !/^\d+$/.test(b)) return false;
  return close(algEval(a, {}), Number(b));
}

/**
 * An equation with its terms in another order or its sides swapped: "y^2+x^2=25" and "25=x^2+y^2" for "x^2+y^2=25".
 * Each side is compared on its own, so moving a term across ("x^2+y^2-25=0") is a different form and is not accepted.
 */
function sameEquation(input, key) {
  const t = equationSides(input);
  const k = equationSides(key);
  if (!t || !k) return false;
  return (sameSide(t[0], k[0]) && sameSide(t[1], k[1])) || (sameSide(t[0], k[1]) && sameSide(t[1], k[0]));
}

// ---------- algebra written a different way ----------
// "n*3+1" and "1+3n" mean the same as "3n+1". Both sides are tried at several values of the letter.
// The typed answer must also be no longer and no more bracketed than the key, so "2(x+1)" is not
// accepted where "2x+2" (expanded) was asked for, and "x^2+7x-2x-14" is not accepted where a simplified answer was asked for.

const ALG_OK = /^[0-9a-zA-Z.+\-*/^()\s]+$/;

const FUNCTION_AT = new RegExp(`^(?:${FUNCTION_NAMES})`);
const SAMPLE_LETTERS = (ch) => [1.37, 2.11, 0.73].map((k) => k * (ch.charCodeAt(0) - (ch < 'a' ? 60 : 94))); // fixed values, to tell two arguments apart

/**
 * Each function with its argument ("ln4", "ln(4)", "sin2x", "cos^2(x)") becomes one capital letter, the same
 * letter for the same function of the same argument. So "ln" is never l times n, and "ln3-ln2" is not "ln(4/3)".
 * Arguments made only of numbers are compared as written ("ln(2^2)" is not "ln4"); arguments with letters
 * by value ("ln(x-4)" is "ln(-4+x)"). `table` is shared by the typed answer and the key. Throws when unreadable.
 */
function atomise(src, table) {
  // Spaces are kept while reading, so a space after a number ends an argument ("ln 2 x" is x ln 2), then dropped.
  const s = src.replace(/\s+/g, ' ').trim().replace(/csc/g, 'cosec').replace(/(?<!arc)(sin|cos|tan)\^\(?-1\)?/g, 'arc$1')
    .replace(/arc(sinh|cosh|tanh)/g, 'ar$1').replace(/(sinh|cosh|tanh)\^\(?-1\)?/g, 'ar$1'); // arsinh is the one spelling of sinh^-1 and arcsinh
  let out = '';
  let i = 0;
  while (i < s.length) {
    const name = FUNCTION_AT.exec(s.slice(i))?.[0];
    if (!name) { out += s[i]; i += 1; continue; }
    i += name.length;
    const pow = /^\s?\^\(?(\d+)\)?/.exec(s.slice(i)); // sin^2x is (sin x)^2
    if (pow) i += pow[0].length;
    if (s[i] === ' ') i += 1;
    let arg;
    if (s[i] === '(') {
      let depth = 0;
      let k = i;
      for (; k < s.length; k += 1) {
        if (s[k] === '(') depth += 1;
        else if (s[k] === ')') { depth -= 1; if (depth === 0) break; }
      }
      if (k >= s.length) throw new Error('bracket');
      arg = s.slice(i + 1, k);
      i = k + 1;
    } else {
      // Unbracketed: a number, a letter or both, with an optional power: ln4, sin2x, ln x^2. Not the start of another function.
      const m = /^(?:\d+(?:\.\d+)?|\.\d+)?(?:[a-z](?:\^\d+)?)?/.exec(s.slice(i))[0];
      const letterAt = m.search(/[a-z]/);
      const taken = letterAt >= 0 && FUNCTION_AT.test(s.slice(i + letterAt)) ? m.slice(0, letterAt) : m;
      if (taken === '' && /^ ?(?:[)+\-]|$)/.test(s.slice(i)) && !pow) { out += name; continue; } // a bare word such as "cos" is letters
      if (taken === '') throw new Error('argument');
      if (!/[a-z]/.test(taken) && /^ ?[*/]/.test(s.slice(i + taken.length))) throw new Error('ambiguous'); // ln2*3, ln4/3
      arg = taken;
      i += taken.length;
    }
    const inner = atomise(arg, table);
    // A root inside a function ("ln(sqrt(3))") is not read as the letters s, q, r, t: "ln(qsrt(3))" would be the same product. Compared as written instead.
    if (name === 'sqrt' && !/[a-zA-Z]/.test(inner)) throw new Error('numeric root'); // a root of numbers only is compared as written
    if (/sqrt/.test(inner)) throw new Error('root');
    let id;
    if (/[a-zA-Z]/.test(inner) && /^[0-9a-zA-Z.+\-*/^()]+$/.test(inner)) {
      const letters = [...new Set(inner.replace(/[^a-zA-Z]/g, ''))]; // a capital is a function already read: ln(x+sqrt(25+x^2)) is ln(sqrt(x^2+25)+x)
      id = [0, 1, 2].map((k) => algEval(inner, Object.fromEntries(letters.map((ch) => [ch, SAMPLE_LETTERS(ch)[k]]))).toPrecision(12)).join(',');
    } else {
      id = `"${inner.replace(/^\((.*)\)$/, '$1')}"`;
    }
    const key = `${name}|${id}`;
    if (!table.has(key)) {
      if (table.size >= 20) throw new Error('too many');
      table.set(key, String.fromCharCode(65 + table.size));
    }
    out += pow ? `${table.get(key)}^${pow[1]}` : table.get(key);
  }
  return out.replace(/ /g, '');
}

function algEval(src, vars) {
  const s = src.replace(/\s+/g, '');
  let i = 0;
  const peek = () => s[i];
  const num = () => {
    const m = /^\d*\.?\d+/.exec(s.slice(i));
    if (!m) return null;
    i += m[0].length;
    return Number(m[0]);
  };
  function atom() {
    if (peek() === '(') {
      i += 1;
      const v = sum();
      if (peek() !== ')') throw new Error('bracket');
      i += 1;
      return v;
    }
    if (/[0-9.]/.test(peek() ?? '')) {
      const v = num();
      if (v === null) throw new Error('number');
      return v;
    }
    if (/[a-zA-Z]/.test(peek() ?? '')) { // a letter, or a function written as a capital letter by atomise
      const ch = peek();
      i += 1;
      return vars[ch];
    }
    throw new Error('unexpected');
  }
  function power() {
    const base = atom();
    if (peek() === '^') {
      i += 1;
      const neg = peek() === '-';
      if (neg) i += 1;
      const e = peek() === '(' ? atom() : num();
      if (e === null) throw new Error('exponent');
      return base ** (neg ? -e : e);
    }
    return base;
  }
  function product() {
    let v = power();
    for (;;) {
      const c = peek();
      if (c === '*') { i += 1; v *= power(); }
      else if (c === '/') { i += 1; v /= power(); }
      else if (c !== undefined && (c === '(' || /[a-zA-Z0-9.]/.test(c))) v *= power(); // implicit multiplication: 3n, 2(n+1), n(n+1)
      else return v;
    }
  }
  function sum() {
    let neg = false;
    while (peek() === '+' || peek() === '-') { if (peek() === '-') neg = !neg; i += 1; }
    let v = product();
    if (neg) v = -v;
    while (peek() === '+' || peek() === '-') {
      const op = peek();
      i += 1;
      let sign = op === '-' ? -1 : 1;
      while (peek() === '+' || peek() === '-') { if (peek() === '-') sign = -sign; i += 1; }
      v += sign * product();
    }
    return v;
  }
  const out = sum();
  if (i !== s.length) throw new Error('trailing');
  return out;
}

const topTerms = (src) => {
  let depth = 0;
  let count = 1;
  const t = src.replace(/\s+/g, '').replace(/^[+-]/, '');
  for (let k = 0; k < t.length; k += 1) {
    const c = t[k];
    if (c === '(') depth += 1;
    else if (c === ')') depth -= 1;
    else if (depth === 0 && (c === '+' || c === '-') && !/[\^*/(]/.test(t[k - 1] ?? '')) count += 1;
  }
  return count;
};

const WORDS_NOT_ALGEBRA = /(?<![a-z])(?:or|and|yes|no|none|true|false|not)(?![a-z])/i;

/** 'same' when typed and key are the same algebra in an acceptable form; 'longer' when equal but not simplified; otherwise null. */
export function sameAlgebra(input, key) {
  const signs = (t) => t.replace(/\u00b2/g, '^2').replace(/\u00b3/g, '^3').replace(/\u00d7/g, '*');
  const tidy = (t) => t.replace(/\((\d+(?:\.\d+)?|[a-zA-Z])\)/g, '$1').replace(/(?<!\^)\((\d+\/\d+)\)/g, '$1'); // (2) means 2, (1/2) means 1/2: but never after ^, where x^(1/2) is not x/2
  const unwrap = (t) => {
    let u = t.replace(/\+\(-([a-zA-Z0-9.]+)\)/g, '-$1');
    while (u.startsWith('(') && u.endsWith(')')) {
      let depth = 0;
      let whole = true;
      for (let k = 0; k < u.length - 1; k += 1) {
        if (u[k] === '(') depth += 1;
        else if (u[k] === ')') depth -= 1;
        if (depth === 0) { whole = false; break; }
      }
      if (!whole) break;
      u = u.slice(1, -1);
    }
    return u;
  };
  // Words are not algebra: "or" and "and" must never be read as the letters o, r, n, d (so that "-2 or 5" does not equal "-5 or 2").
  if (WORDS_NOT_ALGEBRA.test(String(input)) || WORDS_NOT_ALGEBRA.test(String(key))) return null;
  const rawA = signs(clean(input));
  const rawB = signs(clean(key));
  if (!ALG_OK.test(rawA) || !ALG_OK.test(rawB)) return null;
  // "ln(x)^2" could mean (ln x)^2 or ln(x^2): a power straight after a logarithm's bracket is only read where the key is written so too (cos(x)^2 is plainly (cos x)^2).
  const powerAfterCall = (t) => /(?<![a-z])(?:ln|log)\s*\([^()]*\)\s*\^/.test(t);
  if (powerAfterCall(rawA) && !powerAfterCall(rawB)) return null;
  if (/10\s*\^/.test(rawA) || /10\s*\^/.test(rawB)) return null; // standard form is matched by its written form, not as algebra
  const table = new Map(); // functions such as ln4 or sin(2x), each one capital letter (see atomise)
  let a;
  let b;
  try {
    a = unwrap(tidy(atomise(rawA, table)));
    b = unwrap(tidy(atomise(rawB, table)));
  } catch { return null; }
  // An English word ("cosine") is compared as written: its letters are not algebra, so "cosien" is not "cosine".
  const word = (raw, atoms) => /^[a-z]{5,}$/.test(raw.replace(/\s+/g, '')) && /[a-z]{2}/.test(atoms);
  if (word(rawA, a) || word(rawB, b)) return null;
  // Forms equal only in value are not the written form: a leading zero ("00.5") or a times 1 ("1x", "1(x-2)^2", "ln(4)1").
  const loose = [/(?:^|[^\d.])0\d/, /(?:^|[+\-*/(])1(?=[a-zA-Z(])/, /[a-zA-Z)]1(?![\d.])/];
  if (loose.some((re) => re.test(a) && !re.test(b))) return null;
  const letters = [...new Set([...(a + b).replace(/[^a-z]/g, '')])].sort();
  const functions = [...new Set([...(a + b).replace(/[^A-Z]/g, '')])].sort();
  if (letters.length > 3 || functions.length > 3) return null; // up to three letters and three functions
  if (letters.length + functions.length < 1) return null;
  if (!/[a-zA-Z]/.test(a) || !/[a-zA-Z]/.test(b)) return null;
  try {
    // Columns 1-3 are the letters, 4-6 the functions: each function is any value, so only algebra that holds for every function is equal.
    const samples = [[2, 3, 5, 1.3, 2.7, 4.1], [3, 5, 7, 2.2, 0.9, 3.6], [5, 7, 2, 3.1, 1.7, 0.6], [7, 2, 3, 0.8, 3.3, 2.4], [-1, 4, 6, 1.9, -2.1, 2.9], [0.5, 1.5, -3, -1.4, 2.6, 1.1], [11, 13, 17, 4.7, 0.4, -2.3]];
    for (const sample of samples) {
      const vars = Object.fromEntries([...letters.map((ch, k) => [ch, sample[k]]), ...functions.map((ch, k) => [ch, sample[3 + k]])]);
      const u = algEval(a, vars);
      const v = algEval(b, vars);
      // A value that exists on one side only is a difference: (1-x)^(1/2) has none where (x-1)^(1/2) has, so they are not the same.
      if (Number.isFinite(u) !== Number.isFinite(v)) return null;
      if (!Number.isFinite(u)) continue;
      if (Math.abs(u - v) > 1e-9 * Math.max(1, Math.abs(v))) return null;
    }
  } catch { return null; }
  const ambiguous = (t) => /\/\s*[0-9.]+[a-z]/.test(t);
  // "3/x(ln(x))^2" reads as 3/(x(ln x)^2), not as (3/x)(ln x)^2: a letter after a division, followed at once by a term, is not accepted unless the key is written so too.
  const impliedAfterDivision = (t) => /\/\s*[a-z][a-zA-Z(]/.test(t);
  if ((ambiguous(clean(input)) || impliedAfterDivision(a)) && !ambiguous(b) && !impliedAfterDivision(b)) return null; // 2/3x could mean 2/(3x): not accepted for 2x/3, but (2/3)x is clear
  const decimalForm = a.includes('.') && !a.includes('/'); // 1.5x and 0.5(y-1) are the same value as 3x/2 and (y-1)/2
  if (!decimalForm && /[a-zA-Z)]\/|\/[(a-zA-Z]/.test(b) && [...a.replace(/\s+/g, '')].sort().join('') !== [...b.replace(/\s+/g, '')].sort().join('')) return a.includes('/') ? 'longer' : null; // an algebraic fraction must be the same pieces, not just equal in value
  // Dividing by a letter where the key does not divide at all (x^4/x for x^3) is the question retyped, not simplified.
  const dividesByLetter = (t) => /\/\s*\(?[0-9.]*[a-zA-Z]/.test(t);
  if (dividesByLetter(a) && !b.includes('/')) return 'longer';
  const bracketsA = (a.match(/\(/g) ?? []).length;
  const bracketsB = (b.match(/\(/g) ?? []).length;
  if (bracketsA > bracketsB) return 'longer'; // more bracketed than the key: for example a fraction that could still be cancelled
  if (bracketsB === 0 && bracketsA > 0) return 'longer';
  if (bracketsB > 0 && bracketsA === 0) return 'longer';
  return topTerms(a) <= topTerms(b) ? 'same' : 'longer';
}

/** In exact mode: the value is right but the written form is not what was asked for. */
export function rightValueWrongForm(input, answers) {
  const n = parseNumber(input);
  if (n === null) return false;
  const list = Array.isArray(answers) ? answers : [answers];
  return list.some((a) => {
    const an = parseNumber(a);
    return an !== null && close(n, an);
  }) && !matches(input, list, 'exact');
}

/** Split a data attribute like "3/2;1 1/2" into a trimmed list. */
export function splitList(attr) {
  return String(attr ?? '').split(';').map((x) => x.trim()).filter((x) => x !== '');
}

/**
 * Generic hints for slips that need no hand-written message. Returns a short
 * sentence or null. Only for numeric answers.
 *  - right size, wrong sign
 *  - 10, 100, 1000 times too big or too small (a decimal point or a zero slipped)
 */
/** How near a typed number is to the keyed answer: 'near' (within 2%), 'range' (within 10%), 'far', or null when it is not a number. */
export function closeness(input, answers) {
  const n = parseNumber(input);
  if (n === null) return null;
  const list = (Array.isArray(answers) ? answers : [answers]).map(parseNumber).filter((x) => x !== null);
  if (list.length === 0) return null;
  let best = Infinity;
  for (const a of list) {
    const scale = Math.max(Math.abs(a), 1e-9);
    best = Math.min(best, Math.abs(n - a) / scale);
  }
  if (best <= 0.02) return 'near';
  if (best <= 0.1) return 'range';
  return 'far';
}

/** A short, honest nudge for a wrong typed answer, or null to fall back to the generic one. */
export function feedbackFor(input, answers, contextInput = '') {
  const context = splitContext(contextInput).all;
  const list = Array.isArray(answers) ? answers : [answers];
  const numeric = list.length > 0 && list.every((a) => parseNumber(a) !== null);
  const typed = String(input).trim();
  const typedValue = parseNumber(typed);
  const keyValues = list.map((a) => parseNumber(a)).filter((x) => x !== null);
  // A time typed with a dot or a space ("18.15") where the key is written with a colon ("18:15"): a punctuation slip, not a size slip.
  if (list.some((a) => String(a).includes(':')) && /^\d{1,2}[. ]\d{2}$/.test(typed)) return 'Use a colon between the hours and the minutes, like 07:30.';
  // A leading zero: right for a three-figure bearing key ("045") only with its three figures, wrong in front of any other whole number.
  const withoutZeros = (text) => text.replace(/^(-?)0+(?=\d)/, '$1');
  const typedText = cleanParts(typed).text;
  const typedNumber = parseNumber(withoutZeros(typedText));
  if (typedNumber !== null) {
    const bearingKeys = list.filter((a) => /^0\d\d(?:\.\d+)?$/.test(String(a).trim())).map(Number);
    if (bearingKeys.some((key) => close(typedNumber, key))) return 'That is the right angle. Write a bearing with three figures, like 045.';
    if (typedText !== withoutZeros(typedText) && keyValues.some((k) => close(typedNumber, k))) return 'Do not put a zero in front of a whole number.';
  }
  const unitFault = context && typedValue !== null && keyValues.some((k) => close(typedValue, k)) ? unitProblem(typed, contextInput) : null;
  if (unitFault === 'unneeded') return 'The number is right. You do not need a unit here.';
  if (unitFault === 'wrong') return 'Check the unit. The number is right, but that unit does not fit the question.';
  // A right value under a name the question does not use ("S_9 = 1060" where S_10 is asked): say so, not "very near".
  if (nameOf(typed) !== '' && !namedValues(typed)) {
    const bare = dropPrefix(dropPrefix(lower(typed)));
    if (bare !== lower(typed) && (matches(bare, list, 'exact', context) || matches(bare, list, 'value', context))) {
      return 'The value is right, but check the name before the "=": it is not the one the question asks for.';
    }
  }
  // "|x|<1/2" or "n>=9" where the answer is the number 1/2 or 9: the right boundary, typed as an inequality.
  const bound = /^(?:\|\s*[a-z]\s*\||abs\s*\(\s*[a-z]\s*\)|[a-z])\s*(?:<=|>=|=<|=>|<|>|\u2264|\u2265)\s*(.+)$/i.exec(typed.replace(MINUS, '-'));
  if (numeric && bound && keyValues.some((k) => parseNumber(bound[1]) !== null && close(parseNumber(bound[1]), k))) return 'Type only the number, not the inequality.';
  const spoken = /^(?:minus|negative)\s+(\d+(?:\.\d+)?)$/i.exec(typed);
  if (numeric && spoken) return `Type a minus sign: -${spoken[1]}`;
  if (numeric && parseNumber(typed) === null && !/[0-9]/.test(typed)) return 'This answer is a number. Type digits, like 12.';
  if (/^\d+(\.\d+)?e[-+]?\d+$/i.test(typed)) return 'Write E6 as x10^6, like 4.6x10^6.';
  if (list.some((k) => sameAlgebra(typed, String(k)) === 'longer')) return 'That is equal to the answer, but it is not in the form asked for. Collect like terms or write it the way the question says.';
  if (numeric && endsPercent(typed) && !list.some((a) => endsPercent(a))) {
    return typedValue !== null && keyValues.some((k) => close(typedValue, k)) ? 'That is a percentage. Write it as a decimal.' : 'Type only the number, without the % sign.';
  }
  if (/^[a-z]\d+$/i.test(typed) && list.some((a) => String(a).includes('^'))) return 'Write a power with ^, like x^2.';
  const sign = diagnose(input, answers);
  if (sign) return sign;
  if (digitsSwapped(typed, list)) return 'Check the order of your digits.';
  const c = closeness(input, answers);
  if (c === 'near') return 'Very near. Check the rounding or the number of decimal places asked for.';
  if (c === 'range') return 'Close, but not yet. Have another go.';
  return null;
}

/** True when the typed digits are the keyed digits in a different order (0.53 for 0.35). */
function digitsSwapped(typed, list) {
  const digits = (t) => String(t).replace(/[^0-9]/g, '');
  const sorted = (t) => [...digits(t)].sort().join('');
  const n = parseNumber(typed);
  if (n === null) return false;
  return list.some((a) => {
    const an = parseNumber(a);
    return an !== null && !close(n, an) && digits(a).length >= 2 && new Set(digits(a)).size > 1 && digits(typed) !== digits(a) && sorted(typed) === sorted(a);
  });
}

/**
 * What the matrix rules borrow from this file: one entry is judged by matches() itself (never in matrix mode, so there is no loop),
 * and numbers are read by parseNumber.
 */
const MATRIX_TOOLS = Object.freeze({
  cellMatches: (typed, key, mode) => matches(typed, [key], mode),
  number: (text) => parseNumber(text),
});

/** For a data-mode="matrix" question: the "Right values! ..." message when every entry has the right value but not the right form, or null. */
export const matrixNearly = (input, answers) => matrixAnswer.nearlyMessage(input, answers, MATRIX_TOOLS);

/** For a data-mode="matrix" question: a nudge for a wrong matrix (transposed, one sign wrong, a scalar factor, rows swapped ...), or null. */
export const matrixNudge = (input, answers) => matrixAnswer.feedback(input, answers, MATRIX_TOOLS);

/** For a data-mode="matrix" question: { rows, cols, states } with each entry 'right', 'nearly' or 'wrong', or null when nothing can be marked box by box. */
export const matrixCellStates = (input, answers) => matrixAnswer.cellStates(input, answers, MATRIX_TOOLS);

/** For a data-mode="complex" question: the "Right value! ... a + bi" message for a right answer in the wrong form, or null. */
export const complexNearly = (input, answers) => complexNearlyMessage(input, answers, close);

/** For a data-mode="complex" question: a nudge for a wrong answer (sign of the i part, parts swapped, a pair ...), or null. */
export const complexNudge = (input, answers) => complexFeedback(input, answers, close);

/** The unit, range and what-is-asked of a data-mode="modarg" question, read from its dataset. Throws on an unknown value. */
export const modArgOptions = (dataset) => readModArgSettings(dataset);

/** For a data-mode="modarg" question: the "Right angle, wrong range!" or other "Right value! ..." message, or null. */
export const modArgNearly = (input, answers, options) => modArgNearlyMessage(input, answers, options);

/** For a data-mode="modarg" question: a nudge for a wrong answer (the wrong unit, a quadrant slip, a form that cannot be read ...), or null. */
export const modArgNudge = (input, answers, options) => modArgFeedback(input, answers, options);

/** feedbackFor, but never empty: the wording to use where no step-by-step nudge is wanted (for example a timed set). */
export function feedbackOrDefault(input, answers, contextInput = '') {
  return feedbackFor(input, answers, contextInput) ?? 'Not yet. Tap Give me a clue, or try again.';
}

export function diagnose(input, answers) {
  const n = parseNumber(input);
  if (n === null) return null;
  const list = (Array.isArray(answers) ? answers : [answers]).map(parseNumber).filter((x) => x !== null);
  if (list.length === 0) return null;
  for (const a of list) {
    if (n !== 0 && close(-n, a)) return 'Check the sign: should the answer be positive or negative?';
  }
  for (const a of list) {
    if (a === 0 || n === 0) continue;
    const ratio = n / a;
    for (const p of [10, 100, 1000]) {
      if (close(ratio, p)) return 'Your answer is ' + p.toLocaleString('en-GB') + ' times too big. Check the decimal point or a zero.';
      if (close(ratio, 1 / p)) return 'Your answer is ' + p.toLocaleString('en-GB') + ' times too small. Check the decimal point or a zero.';
    }
  }
  return null;
}
