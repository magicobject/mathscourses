// The "Push it!" section that ends a Further Pure topic page (decision, 23 Dec 2026): two optional stretch questions.
//
// Each topic's own test (test-unit/further-<topic>.test.mjs) checks the taught page: its lessons, check sets and exam
// questions, with tables and counts written for that page. Those tests read the page through withoutPushIt, so their
// tables and counts stay exactly as they were. The stretch questions are checked together, in
// test-unit/further-push-it.test.mjs, which works every answer out again and uses the tools in this file.
//
// The two statistics books use the same tools for their own sections (support/stats-push-it.mjs): pass their folder
// (courseFolder) to pushItPages and pushItSection. Their topic tests keep reading the whole page, so that their house
// rules cover the stretch questions too, and leave those questions out of their tables with isInPushIt.
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const PAGES = join(import.meta.dirname, '..', '..', 'src', 'pages', 'courses', 'further-pure');
const HEADING = '<h2>Push it!</h2>';
const OPENING = '<section class="ckw">';

/** Where the section starts and ends in a page source (start of its <section>, end of its </section>), or null. */
function pushItSpan(source) {
  const heading = source.indexOf(HEADING);
  if (heading === -1) return null;
  if (source.indexOf(HEADING, heading + 1) !== -1) throw new Error('a page has one "Push it!" section');
  const start = source.lastIndexOf(OPENING, heading);
  const close = source.indexOf('</section>', heading);
  if (start === -1 || close === -1 || /<\/section>/.test(source.slice(start, heading))) throw new Error('"Push it!" must head a ckw section of its own');
  return { start, end: close + '</section>'.length };
}

/** Whether a piece of a page source (a question block, say) lies inside the page's "Push it!" section. */
export function isInPushIt(source, fragment) {
  const span = pushItSpan(source);
  const at = source.indexOf(fragment);
  if (at === -1) throw new Error('the fragment is not in the page source');
  return span !== null && at >= span.start && at < span.end;
}

/** The page source without its "Push it!" section: what a topic's own test checks. */
export function withoutPushIt(source) {
  const span = pushItSpan(source);
  if (!span) return source;
  return source.slice(0, span.start) + source.slice(span.end).replace(/^\s*\n/, '\n');
}

const ENTITIES = { lt: '<', gt: '>', amp: '&', quot: '"', minus: '-', ndash: '-', mdash: '-', ldquo: '"', rdquo: '"', rsquo: "'", lsquo: "'", nbsp: ' ', times: '*', hellip: '...', compfn: 'o' };
export const decodeEntities = (text) => text.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&([a-z0-9]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
/** The words of a piece of page source: tags and the {m:...} wrapper removed, entities decoded. */
export const plainText = (html) => decodeEntities(html.replace(/\{m:([^}]*)\}/g, (_, maths) => maths.replace(/</g, '&lt;')).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

/** The folder of a course's page sources (src/pages/courses/<course>). */
export const courseFolder = (course) => resolve(import.meta.dirname, '..', '..', 'src', 'pages', 'courses', course);

/** The ids of the pages in a folder that have a "Push it!" section (the Further Pure pages when no folder is given). */
export const pushItPages = (folder = PAGES) => readdirSync(courseFolder(folder)).filter((name) => name.endsWith('.html')).map((name) => name.replace(/[.]html$/, '')).filter((id) => readFileSync(join(courseFolder(folder), `${id}.html`), 'utf8').includes(HEADING));

/** The section's source, and its questions in page order (a Further Pure page when no folder is given). */
export const pushItSection = (id, folder = PAGES) => pushItSectionOf(readFileSync(join(courseFolder(folder), `${id}.html`), 'utf8'), id);

/** The same, from a page's source: for a book that builds its pages from elsewhere (support/beyond-push-it.mjs). */
export function pushItSectionOf(source, id) {
  const span = pushItSpan(source);
  if (!span) throw new Error(`${id} has no "Push it!" section`);
  const section = source.slice(span.start, span.end);
  const questions = section.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((block) => {
    const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
    const dataset = Object.fromEntries([...attributes.matchAll(/data-([a-z-]+)(?:="([^"]*)")?/g)].map((m) => [m[1].replace(/-([a-z])/g, (_, c) => c.toUpperCase()), decodeEntities(m[2] ?? '')]));
    const qtextSource = /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '';
    const wrongList = /<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '';
    return {
      block, dataset, qtextSource,
      plain: plainText(qtextSource),
      table: /<table[\s\S]*?<\/table>/.exec(block)?.[0] ?? '',
      mode: dataset.mode ?? 'value',
      isMultipleChoice: dataset.type === 'mc',
      answers: (dataset.answers ?? '').split(';').map((answer) => answer.trim()).filter(Boolean),
      wrongs: [...wrongList.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ values: decodeEntities(m[1]).split(';').map((value) => value.trim()).filter(Boolean), source: m[2], text: plainText(m[2]) })),
      options: [...(/<ul class="options">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li( data-correct| data-why="([^"]*)")>([\s\S]*?)<\/li>/g)].map((m) => ({ isCorrect: m[1] === ' data-correct', text: plainText(m[3]), why: decodeEntities(m[2] ?? '') })),
      hints: [...(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plainText(m[1])),
      solutionSource: /<div class="solution">([\s\S]*?)<\/div>/.exec(block)?.[1] ?? '',
    };
  });
  return { section, questions };
}

// ---------- reading what a student types, as a complex number ----------
const complex = (re, im = 0) => ({ re, im });
const add = (a, b) => complex(a.re + b.re, a.im + b.im);
const subtract = (a, b) => complex(a.re - b.re, a.im - b.im);
const multiply = (a, b) => complex(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const divide = (a, b) => { const size = b.re * b.re + b.im * b.im; return complex((a.re * b.re + a.im * b.im) / size, (a.im * b.re - a.re * b.im) / size); };
function power(base, exponent) {
  if (exponent.im !== 0) throw new Error('a complex power');
  if (Number.isInteger(exponent.re)) {
    let result = complex(1);
    for (let i = 0; i < Math.abs(exponent.re); i += 1) result = multiply(result, base);
    return exponent.re < 0 ? divide(complex(1), result) : result;
  }
  if (base.im !== 0 || base.re < 0) throw new Error('a fractional power of a number that is not positive');
  return complex(base.re ** exponent.re);
}
const realFunction = (f) => (z) => { if (Math.abs(z.im) > 1e-12) throw new Error('a function of a complex number'); return complex(f(z.re)); };
const FUNCTIONS = { sqrt: realFunction(Math.sqrt), ln: realFunction(Math.log), sin: realFunction(Math.sin), cos: realFunction(Math.cos), tan: realFunction(Math.tan), arctan: realFunction(Math.atan) };
const NAMES = ['arctan', 'sqrt', 'sin', 'cos', 'tan', 'ln', 'pi'];

function tokens(typed, variables) {
  const text = typed.replace(/\s+/g, '').replace(/\u2212/g, '-');
  const out = [];
  let at = 0;
  while (at < text.length) {
    const rest = text.slice(at);
    const digits = /^(?:\d+(?:\.\d+)?|\.\d+)/.exec(rest);
    if (digits) { out.push({ number: Number(digits[0]) }); at += digits[0].length; continue; }
    if ('+-*/^()'.includes(rest[0])) { out.push({ symbol: rest[0] }); at += 1; continue; }
    const name = NAMES.find((candidate) => rest.startsWith(candidate)) ?? (/^[a-zA-Z]/.test(rest) ? rest[0] : undefined);
    if (!name) throw new Error(`cannot read "${typed}" at "${rest}"`);
    if (name.length === 1 && !(name in variables) && name !== 'i' && name !== 'e') throw new Error(`"${typed}" has the letter ${name}, which has no value here`);
    out.push({ name });
    at += name.length;
  }
  return out;
}

/** The complex value of a typed expression such as "-1/2+sqrt(3)i/2", "9pi/4", "1/(1-x^2)" or "-ln x", with the letters given. */
export function complexValue(typed, variables = {}) {
  const list = tokens(typed, variables);
  let at = 0;
  const isSymbol = (symbol) => list[at]?.symbol === symbol;
  const startsAtom = () => list[at] !== undefined && (list[at].symbol === undefined || list[at].symbol === '(');
  const sum = () => {
    let total = product();
    while (isSymbol('+') || isSymbol('-')) { const isPlus = isSymbol('+'); at += 1; const next = product(); total = isPlus ? add(total, next) : subtract(total, next); }
    return total;
  };
  const product = () => {
    let total = signed();
    for (;;) {
      if (isSymbol('*')) { at += 1; total = multiply(total, signed()); } else if (isSymbol('/')) { at += 1; total = divide(total, signed()); } else if (startsAtom()) total = multiply(total, raised()); else return total;
    }
  };
  const signed = () => {
    if (isSymbol('-')) { at += 1; return subtract(complex(0), signed()); }
    if (isSymbol('+')) { at += 1; return signed(); }
    return raised();
  };
  const raised = () => {
    const base = atom();
    if (!isSymbol('^')) return base;
    at += 1;
    return power(base, signed());
  };
  const atom = () => {
    const token = list[at];
    if (token === undefined) throw new Error(`"${typed}" stops early`);
    at += 1;
    if (token.number !== undefined) return complex(token.number);
    if (token.name !== undefined) {
      if (token.name in variables) return complex(variables[token.name]);
      if (token.name in FUNCTIONS) return FUNCTIONS[token.name](raised());
      if (token.name === 'pi') return complex(Math.PI);
      if (token.name === 'e') return complex(Math.E);
      return complex(0, 1); // i
    }
    if (token.symbol === '(') { const inside = sum(); if (!isSymbol(')')) throw new Error(`"${typed}" has a bracket that does not close`); at += 1; return inside; }
    throw new Error(`cannot read "${typed}"`);
  };
  const value = sum();
  if (at !== list.length) throw new Error(`cannot read all of "${typed}"`);
  return value;
}
/** The real value of a typed expression; it throws when the value is not real. */
export function realValue(typed, variables = {}) {
  const value = complexValue(typed, variables);
  if (Math.abs(value.im) > 1e-9) throw new Error(`"${typed}" is not a real number`);
  return value.re;
}

// ---------- what a typed answer is compared with ----------
// A recomputed answer: holds(typed) says whether a typed string has that value.
const isClose = (a, b, tolerance = 1e-9) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(b));
const reads = (check) => { try { return check(); } catch { return false; } };

/** One number, typed in any exact form ("19/2", "2sqrt(2)", "9pi/4"), or as a decimal correctly rounded to the places typed (at least 3 figures after the point, or exact). */
export const number = (value) => ({
  shown: String(value),
  holds: (typed) => reads(() => {
    const got = realValue(typed);
    if (isClose(got, value)) return true;
    const places = /^-?\d*\.(\d+)$/.exec(typed.trim())?.[1].length;
    return places !== undefined && places >= 1 && Math.abs(got - value) <= 0.5 * 10 ** -places + 1e-12 && Math.abs(got - value) < 0.02 * Math.max(Math.abs(value), 0.05);
  }),
});
const sortedNumbers = (values) => [...values].sort((a, b) => a - b);
/** Several numbers in any order: "3 or 7", "7, 3", "3 and 7". */
export const numbers = (values) => ({
  shown: values.join(' or '),
  holds: (typed) => reads(() => {
    const got = sortedNumbers(typed.split(/\s+or\s+|\s+and\s+|,/).map((part) => realValue(part)));
    const want = sortedNumbers(values);
    return got.length === want.length && got.every((v, i) => isClose(v, want[i]));
  }),
});
const sortedComplex = (values) => [...values].sort((a, b) => (Math.abs(a.re - b.re) > 1e-9 ? a.re - b.re : a.im - b.im));
/** One complex number, or several in any order with commas between them. Each is given as [re, im]. */
export const complexNumbers = (values) => ({
  shown: values.map(([re, im]) => `${re}+${im}i`).join(', '),
  holds: (typed) => reads(() => {
    const got = sortedComplex(typed.split(',').map((part) => complexValue(part)));
    const want = sortedComplex(values.map(([re, im]) => complex(re, im)));
    return got.length === want.length && got.every((z, i) => isClose(z.re, want[i].re) && isClose(z.im, want[i].im));
  }),
});
/** A matrix typed as the grid writes it: rows split by "|", entries by commas. */
export const matrix = (rows) => ({
  shown: rows.map((row) => row.join(', ')).join(' | '),
  holds: (typed) => reads(() => {
    const got = typed.split('|').map((row) => row.split(',').map((entry) => realValue(entry)));
    return got.length === rows.length && got.every((row, r) => row.length === rows[r].length && row.every((entry, c) => isClose(entry, rows[r][c])));
  }),
});
/** An expression in one letter, equal to valueAt(letter) at every sample. */
export const expression = (valueAt, letter = 'x', samples = [0.13, 0.37, 0.52, 0.71, 0.94]) => ({
  shown: `an expression in ${letter}`,
  holds: (typed) => reads(() => samples.every((sample) => isClose(realValue(typed, { [letter]: sample }), valueAt(sample), 1e-8))),
});
function chainHolds(chain, letter, value) {
  const parts = chain.replace(/\s+/g, '').split(/(<=|>=|<|>)/);
  if (parts.length < 3 || parts.length % 2 === 0 || parts.some((part) => part === '')) throw new Error(`"${chain}" is not an inequality`);
  for (let i = 1; i < parts.length; i += 2) {
    const left = realValue(parts[i - 1], { [letter]: value });
    const right = realValue(parts[i + 1], { [letter]: value });
    if (!(parts[i] === '<' ? left < right : parts[i] === '<=' ? left <= right : parts[i] === '>' ? left > right : left >= right)) return false;
  }
  return true;
}
/** Whether a typed inequality ("0<k<4", "4>k>0", "k>0 and k<4", "k<0 or k>4") is true when its letter has the value given. */
export function typedInequalityHolds(typed, letter, value) {
  return typed.split(/\s+or\s+/).some((branch) => branch.split(/\s+and\s+/).every((chain) => chainHolds(chain, letter, value)));
}
/** An inequality in a letter: true for exactly the sample values the recomputed set holds for (put the end values among the samples). */
export const inequality = (isInSet, letter, samples) => ({
  shown: `an inequality in ${letter}`,
  holds: (typed) => reads(() => samples.every((sample) => typedInequalityHolds(typed, letter, sample) === isInSet(sample))),
});
/** Anything else: the test's own reading of the typed text. */
export const typedAs = (shown, holds) => ({ shown, holds: (typed) => reads(() => holds(typed)) });

// ---------- small numerical tools for the recomputations ----------
/** Simpson's rule with an even number of strips. */
export function integrate(f, from, to, strips = 20000) {
  const width = (to - from) / strips;
  let total = f(from) + f(to);
  for (let i = 1; i < strips; i += 1) total += (i % 2 === 1 ? 4 : 2) * f(from + i * width);
  return (total * width) / 3;
}
export const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
export const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const bigGcd = (a, b) => (b === 0n ? (a < 0n ? -a : a) : bigGcd(b, a % b));
/** An exact fraction of BigInts in lowest terms, with a positive denominator. */
export function fraction(numerator, denominator = 1n) {
  const [n, d] = [BigInt(numerator), BigInt(denominator)];
  const common = bigGcd(n, d) * (d < 0n ? -1n : 1n);
  return { n: n / common, d: d / common };
}
export const fractionSum = (a, b) => fraction(a.n * b.d + b.n * a.d, a.d * b.d);
export const fractionProduct = (a, b) => fraction(a.n * b.n, a.d * b.d);
export const fractionQuotient = (a, b) => fraction(a.n * b.d, a.d * b.n);
export const fractionValue = (a) => Number(a.n) / Number(a.d);
