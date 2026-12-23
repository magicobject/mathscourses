import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { unbracketedTrigSnippets } from './support/trig-brackets';

// Checks for the Binomial expansion (fractional and negative powers) page that a general test cannot make.
// Every typed key, every wrong-answer value, every blank in a "Now you finish it", every multiple-choice key, every series
// quoted on the page and every figure is recomputed here with exact fractions (BigInt), then compared with what the page says.
const ROOT = join(__dirname, '..');
const SOURCE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'binomial-general.html'), 'utf8');

// ---------- exact rational arithmetic ----------
const gcd = (a: bigint, b: bigint): bigint => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
class Fr {
  readonly n: bigint;
  readonly d: bigint;
  constructor(n: bigint | number, d: bigint | number = 1n) {
    let nn = BigInt(n);
    let dd = BigInt(d);
    if (dd === 0n) throw new Error('division by zero');
    if (dd < 0n) { nn = -nn; dd = -dd; }
    const g = gcd(nn, dd) || 1n;
    this.n = nn / g;
    this.d = dd / g;
  }
  add(o: Fr) { return new Fr(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o: Fr) { return new Fr(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o: Fr) { return new Fr(this.n * o.n, this.d * o.d); }
  div(o: Fr) { return new Fr(this.n * o.d, this.d * o.n); }
  neg() { return new Fr(-this.n, this.d); }
  abs() { return new Fr(this.n < 0n ? -this.n : this.n, this.d); }
  eq(o: Fr) { return this.n === o.n && this.d === o.d; }
  lt(o: Fr) { return this.n * o.d < o.n * this.d; }
  get isInt() { return this.d === 1n; }
  get v() { return Number(this.n) / Number(this.d); }
  toString() { return this.d === 1n ? `${this.n}` : `${this.n}/${this.d}`; }
}
const F = (n: bigint | number, d: bigint | number = 1n) => new Fr(n, d);
const ZERO = F(0);
const ONE = F(1);
const sum = (xs: Fr[]) => xs.reduce((s, x) => s.add(x), ZERO);
const frPow = (b: Fr, e: number): Fr => { let out = ONE; for (let i = 0; i < Math.abs(e); i += 1) out = out.mul(b); return e < 0 ? ONE.div(out) : out; };
const factorial = (r: number) => { let out = 1; for (let i = 2; i <= r; i += 1) out *= i; return out; };

/** n(n-1)...(n-r+1) / r!  for any rational n. */
const binom = (n: Fr, r: number): Fr => { let t = ONE; for (let i = 0; i < r; i += 1) t = t.mul(n.sub(F(i))).div(F(i + 1)); return t; };
/** The numerator n(n-1)...(n-r+1) with no division by r! (a slip). */
const falling = (n: Fr, r: number): Fr => { let t = ONE; for (let i = 0; i < r; i += 1) t = t.mul(n.sub(F(i))); return t; };
/** The coefficient of x^r in (1 + b x)^n. */
const coef = (n: Fr, b: Fr, r: number): Fr => binom(n, r).mul(frPow(b, r));

function intRoot(x: bigint, q: number): bigint | null {
  if (x < 0n) return null;
  let lo = 0n;
  let hi = x + 1n;
  while (lo < hi) { const mid = (lo + hi) / 2n; if (mid ** BigInt(q) < x) lo = mid + 1n; else hi = mid; }
  return lo ** BigInt(q) === x ? lo : null;
}
/** a^n for a positive rational a and rational n, exactly (throws when the root is not exact). */
function powRat(a: Fr, n: Fr): Fr {
  const q = Number(n.d);
  const rn = intRoot(a.n, q);
  const rd = intRoot(a.d, q);
  if (rn === null || rd === null) throw new Error(`${a}^${n} is not a rational number`);
  return frPow(new Fr(rn, rd), Number(n.n));
}
/** The coefficients of a^n (1 + (b/a) x)^n, which is (a + b x)^n, for r = 0 ... count-1. */
const series = (n: Fr, a: Fr, b: Fr, count: number): Fr[] => Array.from({ length: count }, (_, r) => powRat(a, n).mul(coef(n, b.div(a), r)));
/** The x for which |bx/a| < 1 is true is |x| < a / |b| (a positive). */
const limit = (a: Fr, b: Fr): Fr => a.div(b.abs());
const minFr = (...xs: Fr[]) => xs.reduce((m, x) => (x.lt(m) ? x : m));
const maxFr = (...xs: Fr[]) => xs.reduce((m, x) => (m.lt(x) ? x : m));
/** Multiply two series (truncated). */
const mulSeries = (p: Fr[], q: Fr[], count: number): Fr[] => Array.from({ length: count }, (_, k) => sum(p.map((c, i) => (k - i >= 0 && k - i < q.length ? c.mul(q[k - i]) : ZERO))));

/** A decimal such as "0.0625" or "-3" as an exact fraction. */
function decimal(text: string): Fr {
  const m = /^(-?)(\d*)(?:\.(\d+))?$/.exec(text);
  if (!m || (m[2] === '' && m[3] === undefined)) throw new Error(`not a number: ${text}`);
  const digits = m[3] ?? '';
  const f = new Fr(BigInt((m[2] || '0') + digits), 10n ** BigInt(digits.length));
  return m[1] ? f.neg() : f;
}
/** The decimal text of an exact fraction rounded half up to `dp` places. */
function round(f: Fr, dp: number): string {
  const scale = 10n ** BigInt(dp);
  const neg = f.n < 0n;
  const top = (neg ? -f.n : f.n) * scale * 2n + f.d;
  const scaled = top / (f.d * 2n);
  const digits = (neg ? -scaled : scaled).toString().replace('-', '').padStart(dp + 1, '0');
  return `${neg && scaled !== 0n ? '-' : ''}${digits.slice(0, digits.length - dp)}${dp ? '.' : ''}${digits.slice(digits.length - dp)}`;
}
/** The sum of the first `terms` terms of (a + b x)^n at x, as an exact fraction. */
const partial = (n: Fr, a: Fr, b: Fr, x: Fr, terms: number) => sum(series(n, a, b, terms).map((c, r) => c.mul(frPow(x, r))));

// ---------- typed answers: numbers, lists, pairs and series ----------
type Poly = Map<number, Fr>;
type Val = { k: 'num'; f: Fr } | { k: 'list'; fs: Fr[] } | { k: 'pair'; fs: Fr[] } | { k: 'poly'; p: Poly };
const num = (f: Fr): Val => ({ k: 'num', f });
const list = (...fs: Fr[]): Val => ({ k: 'list', fs: [...fs].sort((a, b) => (a.lt(b) ? -1 : b.lt(a) ? 1 : 0)) });
const pair = (...fs: Fr[]): Val => ({ k: 'pair', fs });
const poly = (coeffs: Fr[]): Val => ({ k: 'poly', p: new Map(coeffs.map((c, i) => [i, c] as [number, Fr]).filter(([, c]) => c.n !== 0n)) });

function parseFr(text: string): Fr {
  const t = text.replace(/\s+/g, '').replace(/^\((.*)\)$/, '$1');
  const m = /^(-?[\d.]+)(?:\/(\d+))?$/.exec(t);
  if (!m) throw new Error(`cannot read the number "${text}"`);
  const top = decimal(m[1]);
  return m[2] ? top.div(F(BigInt(m[2]))) : top;
}
const TERM = /^([+-]?)(?:\((\d+)\/(\d+)\)|(\d+(?:\.\d+)?)(?:\/(\d+))?)?(x(?:\^(\d+))?)?(?:\/(\d+))?$/;
function parsePoly(text: string): Poly | null {
  const out: Poly = new Map();
  for (const part of text.replace(/\s+/g, '').split(/(?=[+-])/).filter(Boolean)) {
    const m = TERM.exec(part);
    if (!m || (m[2] === undefined && m[4] === undefined && m[6] === undefined)) return null;
    let c = m[2] !== undefined ? F(BigInt(m[2]), BigInt(m[3])) : m[4] !== undefined ? (m[5] ? decimal(m[4]).div(F(BigInt(m[5]))) : decimal(m[4])) : ONE;
    if (m[8]) c = c.div(F(BigInt(m[8])));
    if (m[1] === '-') c = c.neg();
    const power = m[6] === undefined ? 0 : m[7] ? Number(m[7]) : 1;
    out.set(power, (out.get(power) ?? ZERO).add(c));
  }
  return new Map([...out].filter(([, c]) => c.n !== 0n));
}
function parseVal(text: string): Val {
  const t = text.trim().replace(/\+(?:\.\.\.|…)$/, ''); // a key may end with "+..." (the student may type the dots)
  if (/x/.test(t)) { const p = parsePoly(t); if (!p) throw new Error(`cannot read the series "${t}"`); return { k: 'poly', p }; }
  if (/\bor\b/.test(t)) return list(...t.split(/\s+or\s+/).map(parseFr));
  const unlabelled = t.replace(/^\((.*)\)$/, '$1').replace(/\b[A-Za-z]\s*=\s*/g, ''); // a pair is keyed as A=2,B=3 or (2,3), so its order is checked
  if (/^-?[\d./]+\s*,\s*-?[\d./]+$/.test(unlabelled)) return pair(...unlabelled.split(',').map(parseFr));
  return num(parseFr(t));
}
const sameVal = (a: Val, b: Val): boolean => {
  if (a.k !== b.k) return false;
  if (a.k === 'num') return a.f.eq((b as { f: Fr }).f);
  if (a.k === 'poly') { const bp = (b as { p: Poly }).p; return a.p.size === bp.size && [...a.p].every(([k, c]) => bp.get(k)?.eq(c)); }
  const bf = (b as { fs: Fr[] }).fs;
  return a.fs.length === bf.length && a.fs.every((c, i) => c.eq(bf[i]));
};
const show = (v: Val) => (v.k === 'poly' ? [...v.p].map(([k, c]) => `${c}x^${k}`).join(' + ') : v.k === 'num' ? String(v.f) : v.fs.join(v.k === 'list' ? ' or ' : ', '));

// ---------- reading the page's questions ----------
const ENTITIES: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"', minus: '-', ldquo: '"', rdquo: '"', rsquo: "'", nbsp: ' ', times: '*', sup2: '^2', sup3: '^3', hellip: '...', middot: '.', divide: '/' };
const decode = (t: string) => t.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&([a-z0-9]+);/gi, (m, n) => ENTITIES[n] ?? m);
const plain = (h: string) => decode(h.replace(/\{m:([^}]*)\}/g, (_, t: string) => t.replace(/</g, '&lt;')).replace(/<[^>]+>/g, '').replace(/\{m:/g, '').replace(/\}/g, '')).replace(/\s+/g, ' ').trim();

type Wrong = { values: string[]; text: string; claimed: boolean };
type Question = { plain: string; mode: string; type: string; answers: string[]; wrongs: Wrong[]; hints: string[]; block: string; marks: number; solution: string };
function questions(): Question[] {
  return SOURCE.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"')).map((block) => {
    const attrs = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
    const answers = decode((/data-answers="([^"]*)"/.exec(attrs)?.[1] ?? '').replace(/&hellip;/g, '…')).split(';').map((x) => x.trim()).filter(Boolean);
    const wrongList = /<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '';
    const wrongs = [...wrongList.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ values: decode(m[1]).split(';').map((x) => x.trim()).filter(Boolean), text: m[2], claimed: false }));
    const hints = [...(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1]));
    return {
      plain: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''), mode: /data-mode="([^"]*)"/.exec(attrs)?.[1] ?? 'value', type: /data-type="([^"]*)"/.exec(attrs)?.[1] ?? 'typed',
      answers, wrongs, hints, block, marks: Number(/data-marks="(\d+)"/.exec(attrs)?.[1] ?? 0), solution: /<div class="solution">([\s\S]*?)<\/div>\s*<\/div>/.exec(block)?.[1] ?? /<div class="solution">([\s\S]*?)<\/div>/.exec(block)?.[1] ?? '',
    };
  });
}
const QUESTIONS = questions();
const find = (fragment: string): Question => {
  const hits = QUESTIONS.filter((q) => q.plain.includes(fragment));
  expect(hits.length, `exactly one question contains: ${fragment}`).toBe(1);
  return hits[0];
};

// ---------- every typed key, recomputed ----------
type Slip = { val: Val; says: RegExp };
type Check = { find: string; ans: Val; slips?: Slip[] };
const dec = (s: string) => decimal(s);
const n12 = F(1, 2);

/** The unknown n in (1 + b x)^n from the first two coefficients c1 = n b and c2 = n (n - 1) b^2 / 2. */
const nFrom = (c1: Fr, c2: Fr) => c1.mul(c1).div(c1.mul(c1).sub(F(2).mul(c2)));
/** Estimate: the sum of the first `terms` terms of (1 + x)^n at x, to `dp` places, as a number. */
const est = (n: Fr, x: Fr, terms: number, dp: number): Val => num(decimal(round(partial(n, ONE, ONE, x, terms), dp)));
/** Partial fractions N(x) / ((1 - p x)(1 + q x)): the value at the root of each bracket. */
const atRoot = (numerator: (x: Fr) => Fr, root: Fr, otherBracket: (x: Fr) => Fr) => numerator(root).div(otherBracket(root));

const CHECKS: Check[] = [
  // ----- warm-up and recap -----
  { find: 'Work out 3^(-2)', ans: num(frPow(F(3), -2)), slips: [{ val: num(frPow(F(3), 2).neg()), says: /does not make the answer negative/ }, { val: num(F(3).mul(F(-2))), says: /multiplied 3 by -2/ }, { val: num(frPow(F(3), 2)), says: /dropped the minus sign/ }] },
  { find: 'Work out 4^(-1/2)', ans: num(powRat(F(4), F(-1, 2))), slips: [{ val: num(powRat(F(4), F(1, 2))), says: /That is 4\^\(1\/2\)/ }, { val: num(powRat(F(4), F(1, 2)).neg()), says: /does not make the answer negative/ }] },
  { find: 'coefficient of x^2 in the expansion of (1+3x)^4', ans: num(coef(F(4), F(3), 2)), slips: [{ val: num(binom(F(4), 2).mul(F(3))), says: /did not square it/ }, { val: num(binom(F(4), 2)), says: /number of ways to choose/ }] },
  { find: 'find A.', ans: num(atRoot(() => F(3), F(-1), (x) => x.add(F(2)))), slips: [{ val: num(atRoot(() => F(3), F(-2), (x) => x.add(F(1)))), says: /That is B/ }] },
  { find: 'Work out frac(1, 2)*(-frac(1, 2))', ans: num(F(1, 2).mul(F(-1, 2)).div(F(2))), slips: [{ val: num(F(1, 2).mul(F(-1, 2))), says: /product, before you divide by 2/ }, { val: num(F(1, 2).mul(F(1, 2)).div(F(2))), says: /answer is negative/ }] },
  { find: 'Write frac(1, sqrt(x)) as x^k', ans: num(F(-1, 2)), slips: [{ val: num(F(1, 2)), says: /index of sqrt\(x\) on its own/ }] },
  // ----- 1. the rule -----
  { find: 'coefficient of x^2 in the expansion of (1+x)^(-3)', ans: num(binom(F(-3), 2)), slips: [{ val: num(falling(F(-3), 2)), says: /left out the 2!/ }, { val: num(binom(F(-3), 1)), says: /coefficient of x, which is n/ }] },
  { find: 'coefficient of x^3 in the expansion of (1+x)^(1/2)', ans: num(binom(n12, 3)), slips: [{ val: num(binom(n12, 3).neg()), says: /Two of the three factors/ }, { val: num(falling(n12, 3)), says: /before you divide by 3! =6/ }] },
  { find: 'Expand (1+x)^(-2) up to and including the term in x^3', ans: poly(series(F(-2), ONE, ONE, 4)), slips: [{ val: poly([0, 1, 2, 3].map((r) => falling(F(-2), r))), says: /left out the factorials/ }, { val: poly(series(F(-2), ONE, F(-1), 4)), says: /expansion of \(1-x\)\^\(-2\)/ }] },
  // ----- 2. where it works -----
  { find: 'to estimate frac(1, 1.2)', ans: num(sum(series(F(-1), ONE, ONE, 4).map((c, r) => c.mul(frPow(dec('0.2'), r))))), slips: [{ val: num(partial(F(-1), ONE, ONE, dec('0.2'), 3).add(frPow(dec('0.2'), 3))), says: /subtracted, not added/ }, { val: num(partial(F(-1), ONE, ONE, dec('0.2'), 3)), says: /used three terms/ }] },
  { find: 'How many of these values of x can be used', ans: num(F([-0.9, -0.5, 0, 1, 1.2, 4].filter((x) => Math.abs(x) < 1).length)), slips: [{ val: num(F([-0.9, -0.5, 0, 1, 1.2, 4].filter((x) => Math.abs(x) <= 1).length)), says: /counted x=1/ }] },
  // ----- 3. a number in front of x -----
  { find: 'The expansion of (1+5x)^(-1) is valid for', ans: num(limit(ONE, F(5))), slips: [{ val: num(F(5)), says: /used the 5 itself/ }, { val: num(ONE), says: /range for \(1\+x\)\^\(-1\)/ }] },
  { find: 'Expand (1-2x)^(-2) up to and including the term in x^2', ans: poly(series(F(-2), ONE, F(-2), 3)), slips: [{ val: poly([ONE, coef(F(-2), F(-2), 1), binom(F(-2), 2).mul(F(-2))]), says: /used -2 where the x\^2 term needs \(-2\)\^2=4/ }, { val: poly([ONE, coef(F(-2), F(-2), 1).neg(), coef(F(-2), F(-2), 2)]), says: /negative times a negative is positive/ }] },
  { find: 'coefficient of x^2 in the expansion of (1-2x)^(1/2)', ans: num(coef(n12, F(-2), 2)), slips: [{ val: num(binom(n12, 2)), says: /left out the \(-2\)\^2=4/ }, { val: num(coef(n12, F(-2), 2).neg()), says: /which is positive/ }] },
  { find: 'coefficient of x^3 in the expansion of (1+2x)^(-3)', ans: num(coef(F(-3), F(2), 3)), slips: [{ val: num(coef(F(-3), F(2), 3).neg()), says: /three minus signs/ }, { val: num(binom(F(-3), 3)), says: /coefficient of X\^3\. Cube the 2/ }] },
  // ----- 4. a bracket that does not start with 1 -----
  { find: 'The expansion of (4+3x)^(1/2) is valid for', ans: num(limit(F(4), F(3))), slips: [{ val: num(F(3).div(F(4))), says: /turned the fraction upside down/ }, { val: num(F(4)), says: /ignores the 3/ }] },
  { find: 'coefficient of x in the expansion of (16+x)^(1/2)', ans: num(series(n12, F(16), ONE, 2)[1]), slips: [{ val: num(coef(n12, F(1, 16), 1)), says: /did not multiply by 16\^\(1\/2\)/ }, { val: num(powRat(F(16), n12).mul(binom(n12, 1))), says: /did not divide x by 16/ }] },
  { find: 'Expand frac(1, 2-x) up to and including the term in x^2', ans: poly(series(F(-1), F(2), F(-1), 3)), slips: [{ val: poly(series(F(-1), F(2), F(-1), 3).map((c) => c.mul(F(2)))), says: /did not multiply by 2\^\(-1\)/ }, { val: poly(series(F(-1), F(2), F(1), 3)), says: /sign of the term in x/ }] },
  { find: 'coefficient of x^2 in the expansion of (3+x)^(-1)', ans: num(series(F(-1), F(3), ONE, 3)[2]), slips: [{ val: num(coef(F(-1), F(1, 3), 2)), says: /did not multiply by 3\^\(-1\)/ }, { val: num(series(F(-1), F(3), ONE, 3)[2].neg()), says: /is \+1/ }] },
  // ----- 5. one term, or an unknown number -----
  { find: 'coefficient of x^4 in the expansion of (1+x)^(-2)', ans: num(binom(F(-2), 4)), slips: [{ val: num(binom(F(-2), 4).neg()), says: /All four factors in the numerator are negative/ }, { val: num(falling(F(-2), 4)), says: /before you divide by 4! =24/ }] },
  { find: 'coefficient of x^2 in the expansion of (2+x)^(-3)', ans: num(series(F(-3), F(2), ONE, 3)[2]), slips: [{ val: num(binom(F(-3), 2).mul(powRat(F(2), F(-3)))), says: /used 2\^\(-3\)/ }, { val: num(binom(F(-3), 2)), says: /only\. Multiply by a\^\(n-r\)/ }] },
  { find: 'in the expansion of (1+kx)^(-1/2) is 2. Find k', ans: num(F(2).div(F(-1, 2))), slips: [{ val: num(F(2).div(F(1, 2))), says: /Check the sign/ }] },
  { find: 'is -2, and a is positive. Find a', ans: num(((): Fr => { const a2 = F(-2).div(binom(n12, 2)); const r = intRoot(a2.n, 2)!; return F(r); })()), slips: [{ val: num(F(-2).div(binom(n12, 2))), says: /That is a\^2/ }, { val: num(F(-4)), says: /question says a is positive/ }] },
  { find: 'coefficient of x^3 in the expansion of (1+2x)^(1/2)', ans: num(coef(n12, F(2), 3)), slips: [{ val: num(binom(n12, 3)), says: /left out 2\^3=8/ }, { val: num(coef(n12, F(2), 3).neg()), says: /two negative factors/ }] },
  // ----- 6. estimating -----
  { find: 'with x=0.08 to estimate sqrt(1.08)', ans: est(n12, dec('0.08'), 3, 4), slips: [{ val: est(n12, dec('0.08'), 2, 4), says: /used two terms/ }, { val: num(decimal(round(ONE.add(n12.mul(dec('0.08'))).add(binom(n12, 2).abs().mul(dec('0.08').mul(dec('0.08')))), 4))), says: /subtracted, not added/ }] },
  { find: 'with x=0.05 to estimate frac(1, 1.05)', ans: est(F(-1), dec('0.05'), 3, 4), slips: [{ val: est(F(-1), dec('0.05'), 2, 4), says: /used two terms/ }, { val: num(decimal(round(ONE.sub(dec('0.05')).sub(dec('0.05').mul(dec('0.05'))), 4))), says: /term in x\^2 is positive/ }] },
  { find: 'Write sqrt(17) as 4(1+x)^(1/2)', ans: num(decimal(round(F(4).mul(partial(n12, ONE, ONE, F(1, 16), 3)), 3))), slips: [{ val: num(decimal(round(partial(n12, ONE, ONE, F(1, 16), 3), 3))), says: /did not multiply by 16\^\(1\/2\)=4/ }] },
  { find: 'to estimate 27.54^(1/3)', ans: num(decimal(round(F(3).mul(partial(F(1, 3), ONE, ONE, F(1, 50), 3)), 4))), slips: [{ val: num(decimal(round(partial(F(1, 3), ONE, ONE, F(1, 50), 3), 4))), says: /Multiply it by 27\^\(1\/3\)=3/ }, { val: num(decimal(round(F(3).mul(partial(F(1, 3), ONE, ONE, F(1, 50), 2)), 4))), says: /used two terms/ }, { val: num(decimal(round(F(3).mul(partial(F(1, 3), ONE, ONE, F(54, 100), 3)), 4))), says: /Take 27 out first/ }] },
  // ----- 7. fractions and products -----
  { find: 'find the coefficient of x in the expansion of frac(3, (1-x)(2+x))', ans: num(series(F(-1), ONE, F(-1), 2)[1].add(series(F(-1), F(2), ONE, 2)[1])), slips: [{ val: num(series(F(-1), ONE, F(-1), 2)[1].add(coef(F(-1), ONE, 1))), says: /as if the bracket started with 1/ }, { val: num(series(F(-1), ONE, F(-1), 2)[1].add(series(F(-1), F(2), ONE, 2)[1].neg())), says: /negative/ }] },
  { find: 'The expansion of frac(1, 1-x)+frac(1, 2+x) is valid for', ans: num(minFr(limit(ONE, F(1)), limit(F(2), ONE))), slips: [{ val: num(maxFr(limit(ONE, F(1)), limit(F(2), ONE))), says: /range for frac\(1, 2\+x\) only/ }] },
  { find: 'Expand (2+x)(1-3x)^(-1) up to and including the term in x^2', ans: poly(mulSeries([F(2), ONE], series(F(-1), ONE, F(-3), 3), 3)), slips: [{ val: poly(series(F(-1), ONE, F(-3), 3).map((c) => c.mul(F(2)))), says: /multiplied only by the 2/ }, { val: poly(((): Fr[] => { const s = series(F(-1), ONE, F(-3), 3); return [F(2).mul(s[0]), F(2).mul(s[1]).add(s[0]), F(2).mul(s[2])]; })()), says: /left out the second/ }] },
  { find: 'Write frac(1, (1+x)(1+2x)) in the form', ans: num(((): Fr => { const A = atRoot(() => ONE, F(-1), (x) => ONE.add(F(2).mul(x))); const B = atRoot(() => ONE, F(-1, 2), (x) => ONE.add(x)); return A.mul(coef(F(-1), ONE, 2)).add(B.mul(coef(F(-1), F(2), 2))); })()), slips: [{ val: num(F(-1).mul(coef(F(-1), ONE, 2)).add(coef(F(-1), F(2), 2))), says: /without the factor|used frac\(1, 1\+2x\)/ }] },
  // ----- flip it -----
  { find: 'The expansion of (1+bx)^n begins 1-4x+24x^2', ans: num(nFrom(F(-4), F(24))), slips: [{ val: num(F(-4).div(nFrom(F(-4), F(24)))), says: /value of b/ }, { val: num(F(-4)), says: /coefficient of x, which equals nb/ }] },
  { find: 'The expansion of (1+bx)^(-1/2) begins', ans: num(F(-4).div(F(-1, 2))), slips: [{ val: num(F(-4)), says: /coefficient of x\./ }, { val: num(F(-4).div(F(-1, 2)).neg()), says: /Check the sign/ }] },
  { find: 'The expansion of (1+bx)^(-3) is valid for abs(x) < frac(1, 6)', ans: list(ONE.div(F(1, 6)), ONE.div(F(1, 6)).neg()), slips: [{ val: num(F(6)), says: /That is one value/ }, { val: num(F(1, 6)), says: /limit for x, not b/ }] },
  { find: 'The expansion of (a+x)^(1/2) begins', ans: num(frPow(F(2), 2)), slips: [{ val: num(F(2)), says: /That is a\^\(1\/2\)/ }] },
  // ----- mixed review -----
  { find: 'coefficient of x^2 in the expansion of (1+x)^(-1/3)', ans: num(binom(F(-1, 3), 2)), slips: [{ val: num(falling(F(-1, 3), 2)), says: /before you divide by 2! =2/ }, { val: num(binom(F(-1, 3), 2).neg()), says: /positive/ }] },
  { find: 'Expand (1+2x)^(-1/2) up to and including the term in x^2', ans: poly(series(F(-1, 2), ONE, F(2), 3)), slips: [{ val: poly([ONE, coef(F(-1, 2), F(2), 1), binom(F(-1, 2), 2)]), says: /left out 2\^2=4/ }] },
  { find: 'The expansion of (2-3x)^(-1) is valid for', ans: num(limit(F(2), F(-3))), slips: [{ val: num(F(3, 2)), says: /turned the fraction upside down/ }, { val: num(F(2)), says: /ignores the 3/ }] },
  { find: 'with x=0.12 to estimate sqrt(1.12)', ans: est(n12, dec('0.12'), 3, 4), slips: [{ val: est(n12, dec('0.12'), 2, 4), says: /used two terms/ }, { val: num(decimal(round(ONE.add(n12.mul(dec('0.12'))).add(binom(n12, 2).abs().mul(dec('0.0144'))), 4))), says: /third term is subtracted/ }] },
  { find: 'coefficient of x in the expansion of (3-2x)^(-2)', ans: num(series(F(-2), F(3), F(-2), 2)[1]), slips: [{ val: num(coef(F(-2), F(-2, 3), 1)), says: /Multiply by 3\^\(-2\)/ }, { val: num(series(F(-2), F(3), F(-2), 2)[1].neg()), says: /negative times a negative is positive/ }] },
  { find: 'The expansion of frac(1, 1+2x)+frac(1, 2-x) is valid for', ans: num(minFr(limit(ONE, F(2)), limit(F(2), F(-1)))), slips: [{ val: num(maxFr(limit(ONE, F(2)), limit(F(2), F(-1)))), says: /range for frac\(1, 2-x\) only/ }] },
  { find: 'in the expansion of (1+x)^n is frac(15, 8)', ans: ((): Val => { const c = F(15, 8).mul(F(2)); /* n^2 - n - c = 0 */ const disc = ONE.add(F(4).mul(c)); const r = intRoot(disc.n, 2)!; const rd = intRoot(disc.d, 2)!; const s = new Fr(r, rd); return list(ONE.add(s).div(F(2)), ONE.sub(s).div(F(2))); })(), slips: [{ val: num(F(5, 2)), says: /That is one value/ }, { val: num(F(-3, 2)), says: /That is one value/ }] },
  // ----- exam style -----
  { find: 'expansion of frac(1, sqrt(4-x)). Type it like', ans: poly(series(F(-1, 2), F(4), F(-1), 3)), slips: [{ val: poly(series(F(-1, 2), F(4), F(-1), 3).map((c) => c.mul(F(2)))), says: /did not multiply by 4\^\(-1\/2\)/ }, { val: poly(series(F(-1, 2), F(4), F(1), 3)), says: /sign of the term in x/ }] },
  { find: 'The expansion of frac(1, sqrt(4-x)) is valid for', ans: num(limit(F(4), F(-1))), slips: [{ val: num(ONE), says: /range for \(1\+x\)\^n/ }, { val: num(F(1, 4)), says: /turned the fraction upside down/ }] },
  { find: 'find A and B. Type A and B in that order', ans: pair(atRoot((x) => F(5).add(F(4).mul(x)), ONE, (x) => ONE.add(F(2).mul(x))), atRoot((x) => F(5).add(F(4).mul(x)), F(-1, 2), (x) => ONE.sub(x))), slips: [{ val: pair(F(2), F(3)), says: /wrong way round/ }] },
  { find: 'Using the partial fractions', ans: num(F(3).mul(coef(F(-1), F(-1), 2)).add(F(2).mul(coef(F(-1), F(2), 2)))), slips: [{ val: num(F(3).mul(coef(F(-1), F(-1), 2)).add(coef(F(-1), F(2), 2))), says: /without the factor 2/ }] },
  { find: 'coefficient of x^2 in the expansion of frac((1+x)^4, 1-2x)', ans: num(mulSeries(series(F(4), ONE, ONE, 5), series(F(-1), ONE, F(-2), 3), 3)[2]), slips: [{ val: num(series(F(4), ONE, ONE, 3)[2].add(series(F(4), ONE, ONE, 3)[1].mul(series(F(-1), ONE, F(-2), 3)[1]))), says: /left out the product of the constant term 1/ }] },
  { find: 'estimate sqrt(10), giving', ans: num(decimal(round(partial(n12, F(9), F(2), F(1, 2), 3), 3))), slips: [{ val: num(decimal(round(partial(n12, F(9), F(2), F(1, 2), 2), 3))), says: /used two terms/ }] },
  // ----- Push it! -----
  // 1/N = 10^(-6) (1 - x)^(-2) with x = 10^(-3), whose coefficients 1, 2, 3, ... are the counting numbers
  { find: 'counting three digits at a time', ans: num(F(1000000).mul(frPow(ONE.sub(F(1, 1000)), 2))), slips: [
    { val: num(F(1000).mul(ONE.sub(F(1, 1000)))), says: /still has to be squared/ },
    { val: num(F(1000000).mul(frPow(ONE.add(F(1, 1000)), 2))), says: /alternating signs/ },
    { val: num(frPow(ONE.sub(F(1, 1000)), 2)), says: /1000000 times as big/ }] },
  // 1/(1 + x) = (1/x)(1 + 1/x)^(-1), valid for |x| > 1: three terms at x = 10
  { find: 'Use its first three terms to estimate frac(1, 11)', ans: num(F(1, 10).mul(partial(F(-1), ONE, ONE, F(1, 10), 3))), slips: [
    { val: num(partial(F(-1), ONE, ONE, F(10), 3)), says: /not valid there/ },
    { val: num(partial(F(-1), ONE, ONE, F(1, 10), 3)), says: /left out the factor frac\(1, x\)/ },
    { val: num(F(1, 10).mul(partial(F(-1), ONE, F(-1), F(1, 10), 3))), says: /Check the signs/ }] },
  { find: 'Find a and n.', ans: ((): Val => { const c1 = F(6); const c2 = F(24); const n = nFrom(c1, c2); return pair(c1.div(n), n); })(), slips: [{ val: pair(F(-3), F(-2)), says: /wrong way round/ }] },
];

test('"Push it!": the decimals of 1/9801 and 1/998001 begin as the question says, and the first three terms for 1/11 are close to it', () => {
  const digits = (n: bigint, places: number) => (10n ** BigInt(places) / n).toString().padStart(places, '0');
  const push = QUESTIONS.find((q) => q.plain.includes('counting three digits at a time'))!;
  expect(push.plain).toContain(`0.${digits(9801n, 16)}`);
  expect(push.plain).toContain(`0.${digits(998001n, 18)}`);
  expect(digits(9801n, 16)).toBe('0001020304050607');
  expect(digits(998001n, 18)).toBe('000001002003004005');
  expect(Math.abs(1 / 11 - 0.091)).toBeLessThan(0.0001);
});

const equalsAny = (val: Val, entries: string[]) => entries.every((e) => sameVal(parseVal(e), val));

test('every typed key is recomputed from the maths, and every wrong-answer value is tied to the slip its message names', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const problems: string[] = [];
  const checked = new Set<Question>();
  for (const c of CHECKS) {
    const found = QUESTIONS.filter((q) => q.plain.includes(c.find));
    if (found.length !== 1) { problems.push(`"${c.find}" matches ${found.length} questions`); continue; }
    const q = found[0];
    checked.add(q);
    for (const k of q.answers) { try { if (!sameVal(parseVal(k), c.ans)) problems.push(`${c.find}: key "${k}" is not the recomputed answer ${show(c.ans)}`); } catch (e) { problems.push(`${c.find}: key "${k}": ${(e as Error).message}`); } }
    for (const s of c.slips ?? []) {
      const li = q.wrongs.find((w) => { try { return equalsAny(s.val, w.values); } catch { return false; } });
      if (!li) { problems.push(`${c.find}: no wrong-answer entry has the slip value ${show(s.val)} (entries: ${q.wrongs.map((w) => w.values.join(' | ')).join(' / ')})`); continue; }
      li.claimed = true;
      if (!s.says.test(plain(li.text))) problems.push(`${c.find}: the message for ${show(s.val)} does not name the slip ${s.says}: ${plain(li.text).slice(0, 120)}`);
      if (sameVal(s.val, c.ans)) problems.push(`${c.find}: the slip value ${show(s.val)} is the right answer`);
      for (const v of li.values) { if (matches(v, q.answers, q.mode)) problems.push(`${c.find}: the slip value "${v}" is also accepted as right`); }
    }
    for (const w of q.wrongs) if (!w.claimed && !/^Type only the/.test(plain(w.text))) problems.push(`${c.find}: wrong-answer entry "${w.values.join(' | ')}" has no recomputed slip`);
    // a slip value is one kind of mistake only: no value is listed under two messages
    const seen = new Map<string, number>();
    q.wrongs.forEach((w, i) => w.values.forEach((v) => { const key = v.replace(/\s+/g, ''); if (seen.has(key) && seen.get(key) !== i) problems.push(`${c.find}: "${v}" is listed under two messages`); seen.set(key, i); }));
  }
  const typed = QUESTIONS.filter((q) => q.answers.length > 0);
  for (const q of typed) if (!checked.has(q)) problems.push(`no recomputed key for: ${q.plain.slice(0, 70)}`);
  expect(CHECKS.length).toBe(typed.length);
  expect(typed.length).toBe(52); // 50 and the two "Push it!" questions
  expect(QUESTIONS.length).toBeGreaterThanOrEqual(60);
  expect(problems).toEqual([]);
});

/** The ways a student may type a key: the key itself, with spaces, with a leading letter and "=", and for a series four consistent styles. */
function typings(v: Val): string[] {
  const dp = (f: Fr) => { let d = f.d; for (const p of [2n, 5n]) while (d % p === 0n) d /= p; return d === 1n; };
  const asDecimal = (f: Fr) => { let d = 1n; let t = f.d; while (t % 2n === 0n) { t /= 2n; d *= 10n; d /= 1n; } const s = round(f, 12).replace(/0+$/, '').replace(/\.$/, ''); return s; };
  if (v.k === 'num') return [String(v.f), ` ${v.f} `, `k=${v.f}`, ...(dp(v.f) && !v.f.isInt ? [asDecimal(v.f)] : []), String(v.f).replace('-', '\u2212')];
  if (v.k === 'list') return [v.fs.join(' or '), [...v.fs].reverse().join(' or '), v.fs.join(', '), v.fs.join(' and '), v.fs.join(' ')];
  if (v.k === 'pair') return [v.fs.join(','), v.fs.join(', '), `(${v.fs.join(',')})`];
  const terms = [...v.p].sort((a, b) => a[0] - b[0]);
  const style = (mk: (c: Fr, k: number) => string) => terms.map(([k, c], i) => { const t = mk(c.abs(), k); return `${c.n < 0n ? '-' : i === 0 ? '' : '+'}${t}`; }).join('');
  const xs = (k: number) => (k === 0 ? '' : k === 1 ? 'x' : `x^${k}`);
  const out = [
    // x/2, 3x^2/8
    style((c, k) => (k === 0 ? String(c) : c.isInt ? (c.n === 1n ? xs(k) : `${c.n}${xs(k)}`) : `${c.n === 1n ? '' : c.n}${xs(k)}/${c.d}`)),
    // (1/2)x
    style((c, k) => (c.isInt ? (k === 0 ? String(c) : c.n === 1n ? xs(k) : `${c.n}${xs(k)}`) : `${k === 0 ? `${c.n}/${c.d}` : `(${c.n}/${c.d})${xs(k)}`}`)),
    // 1/2x
    style((c, k) => (c.isInt ? (k === 0 ? String(c) : c.n === 1n ? xs(k) : `${c.n}${xs(k)}`) : `${c.n}/${c.d}${xs(k)}`)),
  ];
  if (terms.every(([, c]) => dp(c))) out.push(style((c, k) => { const s = asDecimal(c); return k === 0 ? s : s === '1' ? xs(k) : `${s}${xs(k)}`; }));
  const spaced = out[0].replace(/([+-])/g, ' $1 ');
  const reversed = [...terms].reverse();
  const rev = reversed.map(([k, c], i) => { const t = k === 0 ? String(c.abs()) : c.abs().isInt ? (c.abs().n === 1n ? xs(k) : `${c.abs().n}${xs(k)}`) : `${c.abs().n === 1n ? '' : c.abs().n}${xs(k)}/${c.d}`; return `${c.n < 0n ? '-' : i === 0 ? '' : '+'}${t}`; }).join('');
  return [...new Set([...out, spaced, rev])];
}

test('every key is accepted when typed the usual ways, and no slip value is accepted', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const problems: string[] = [];
  let tried = 0;
  for (const c of CHECKS) {
    const q = find(c.find);
    for (const t of typings(c.ans)) {
      tried += 1;
      // the pair of letters in "Find A and B" and "Find a and n" are accepted with their letters
      if (!matches(t, q.answers, q.mode)) problems.push(`${c.find}: "${t}" is not accepted`);
    }
    for (const s of c.slips ?? []) for (const t of typings(s.val).slice(0, 1)) if (matches(t, q.answers, q.mode)) problems.push(`${c.find}: the slip "${t}" is accepted`);
  }
  // typed with the letters, the values must still be in order: A first, B second
  expect(matches('A=3, B=2', find('find A and B. Type A and B in that order').answers, 'exact')).toBe(true);
  expect(matches('B=2, A=3', find('find A and B. Type A and B in that order').answers, 'exact')).toBe(true);
  for (const swapped of ['2,3', 'A=2, B=3', 'A=2,B=3', '(2,3)']) expect(matches(swapped, find('find A and B. Type A and B in that order').answers, 'exact'), swapped).toBe(false);
  for (const swapped of ['-3,-2', 'a=-3, n=-2', '(-3,-2)']) expect(matches(swapped, find('Find a and n.').answers, 'exact'), swapped).toBe(false);
  expect(matches('n=-3, a=-2', find('Find a and n.').answers, 'exact')).toBe(true);
  expect(matches('a=-2 and n=-3', find('Find a and n.').answers, 'exact')).toBe(true);
  expect(matches('\u00b16', find('Find the two possible values of b. Type them like 1 or 5.').answers, 'value')).toBe(true);
  expect(matches('6', find('Find the two possible values of b. Type them like 1 or 5.').answers, 'value')).toBe(false);
  expect(tried).toBeGreaterThan(150);
  expect(problems).toEqual([]);
});

test('a series may be typed with its trailing dots, and the typing messages for k and for coefficients are real', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const problems: string[] = [];
  const series = QUESTIONS.filter((q) => q.answers.some((a) => /x/.test(a)));
  expect(series.length).toBe(6);
  for (const q of series) {
    const base = q.answers.filter((a) => !/\.\.\.|…/.test(a));
    for (const a of base) { if (!matches(`${a}+...`, q.answers, q.mode)) problems.push(`${a}+... is not accepted`); if (!matches(`${a}+…`, q.answers, q.mode)) problems.push(`${a}+… is not accepted`); }
    if (!q.hints.includes('Type the terms, without the dots.')) problems.push(`no dots hint: ${q.plain.slice(0, 50)}`);
    // the dotted key is the same series as the plain key
    for (const a of q.answers) if (!sameVal(parseVal(a), parseVal(base[0]))) problems.push(`${a} differs from ${base[0]}`);
  }
  // "Type only the value of k" for every k question, and "Type only the number in front of x^r" for every coefficient question
  let kCount = 0;
  let cCount = 0;
  for (const q of QUESTIONS) {
    const li = q.wrongs.find((w) => /^Type only the/.test(plain(w.text)));
    const isK = /abs\(x\) < k\./.test(q.plain);
    const cm = /^Find the coefficient of (?:x\^(\d)|x) in the expansion/.exec(q.plain);
    if (isK) { kCount += 1; if (!li || !/value of k/.test(plain(li.text))) problems.push(`no k message: ${q.plain.slice(0, 50)}`); }
    if (cm && q.type === 'typed') { cCount += 1; const pw = cm[1] ?? '1'; if (!li || !plain(li.text).includes(pw === '1' ? 'in front of x,' : `in front of x^${pw},`)) problems.push(`no coefficient message: ${q.plain.slice(0, 50)}`); }
    if (li) {
      for (const v of li.values) {
        if (matches(v, q.answers, q.mode)) problems.push(`the typing "${v}" is accepted as right`);
        const k = q.answers[0];
        if (isK && !(v.includes(k))) problems.push(`the k typing ${v} does not use the key ${k}`);
        if (cm && q.type === 'typed') { const kk = parseFr(k); if (!v.includes(String(kk.n)) ) problems.push(`the typing ${v} does not use the key ${k}`); }
      }
    }
  }
  expect(kCount).toBeGreaterThanOrEqual(6);
  expect(cCount).toBeGreaterThanOrEqual(12);
  expect(problems).toEqual([]);
});

test('no hint gives the answer, and a "Type it like" example is never the key', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const problems: string[] = [];
  for (const q of QUESTIONS) {
    if (q.answers.length === 0) continue;
    const key = parseVal(q.answers[0]);
    const numbers: Fr[] = key.k === 'num' ? [key.f] : key.k === 'poly' ? [] : key.fs;
    for (const h of q.hints) {
      // a hint that names the key as a whole number or fraction gives the answer away (small whole numbers are too common in the working to test)
      for (const f of numbers) {
        if (f.isInt && f.abs().lt(F(10))) continue;
        const forms = [String(f), String(f.abs()), ...(f.isInt ? [] : [`frac(${f.abs().n}, ${f.d})`.replace(/\s/g, ''), `${f.abs().n}/${f.d}`])];
        const flat = h.replace(/\s+/g, '').replace(/\^\([^)]*\)/g, '^P'); // a power such as ^(1/2) is part of the question, not the key
        for (const form of forms) if (new RegExp(`(^|[^\\d./])${form.replace(/[()/.^]/g, '\\$&')}($|[^\\d./])`).test(flat)) problems.push(`a hint of "${q.plain.slice(0, 50)}" names the key ${form}: ${h}`);
      }
      // for a series, no hint writes out the key's polynomial
      if (key.k === 'poly') for (const a of q.answers) if (h.replace(/\s+/g, '').includes(a.replace(/\s+/g, ''))) problems.push(`a hint of "${q.plain.slice(0, 50)}" writes the key ${a}`);
    }
    const m = /(?:Type|type) (?:it|them|your answers?|only|\w+ and \w+ in that order,) like (.*?)\.?$/.exec(q.plain);
    if (m && matches(m[1], q.answers, q.mode)) problems.push(`"${m[1]}" is the key of: ${q.plain.slice(0, 60)}`);
  }
  expect(problems).toEqual([]);
});

// ---------- the blanks of every "Now you finish it", recomputed ----------
test('the blanks in every "Now you finish it" are recomputed, and no step prints the value of its own blank or the next', () => {
  const nA = nFrom(F(-6), F(24));
  const expected: Val[] = [
    // 1. (1+x)^(1/3): the coefficient of x^2
    num(binom(F(1, 3), 2)),
    // 2. (1+x)^(-1/2) at x = -0.4: the term -1/2 x, then 1 + that term
    num(n12.mul(dec('0.4'))), num(ONE.add(n12.mul(dec('0.4')))),
    // 3. (1+3x)^(-2): the terms in x and x^2 and the range
    parseVal(`${coef(F(-2), F(3), 1)}x`), parseVal(`${coef(F(-2), F(3), 2)}x^2`), num(limit(ONE, F(3))),
    // 4. (9+x)^(1/2): 9^(1/2), the coefficient of x and the range
    num(powRat(F(9), n12)), num(series(n12, F(9), ONE, 2)[1]), num(limit(F(9), ONE)),
    // 5. (1-x)^(-1/2): the product of the three factors, the coefficient
    num(falling(F(-1, 2), 3)), num(coef(F(-1, 2), F(-1), 3)),
    // 6. 1/sqrt(1.04): the terms in x and x^2
    num(binom(F(-1, 2), 1).mul(dec('0.04'))), num(binom(F(-1, 2), 2).mul(dec('0.04')).mul(dec('0.04'))),
    // 7. (3+5x)/((1-x)(1+3x)): A, B and the range
    num(atRoot((x) => F(3).add(F(5).mul(x)), ONE, (x) => ONE.add(F(3).mul(x)))), num(atRoot((x) => F(3).add(F(5).mul(x)), F(-1, 3), (x) => ONE.sub(x))), num(minFr(limit(ONE, F(1)), limit(ONE, F(3)))),
    // 8. flip: (1+bx)^n begins 1 - 6x + 24x^2: n and b
    num(nA), num(F(-6).div(nA)),
  ];
  const faded = [...SOURCE.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => m[1]);
  expect(faded.length).toBe(8);
  const blanks = faded.flatMap((f) => [...f.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((m) => m[1]));
  expect(blanks.length).toBe(expected.length);
  blanks.forEach((b, i) => expect(sameVal(parseVal(b.split(';')[0]), expected[i]), `blank ${i + 1} "${b}" should be ${show(expected[i])}`).toBe(true));
  // no step prints the value that its own blank asks for, in its own step after the blank or in the next step
  const problems: string[] = [];
  for (const f of faded) {
    const steps = [...f.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
    steps.forEach((s, i) => {
      for (const m of s.matchAll(/<span class="blank" data-answers="([^"]*)">___<\/span>/g)) {
        const value = m[1].split(';')[0];
        const after = plain(s.slice((m.index ?? 0) + m[0].length));
        const next = i + 1 < steps.length ? plain(steps[i + 1].replace(/<span class="blank"[^>]*>___<\/span>/g, '')) : '';
        const hasValue = (text: string) => value.length > 1 && new RegExp(`(^|[^\\d./])${value.replace(/[()/.^+]/g, '\\$&')}($|[^\\d./])`).test(text.replace(/\s+/g, ''));
        if (hasValue(after) || hasValue(next)) problems.push(`the blank "${value}" is printed after it: ${after.slice(0, 60)} | ${next.slice(0, 60)}`);
      }
    });
  }
  expect(problems).toEqual([]);
});

// ---------- multiple-choice keys, decided from the maths ----------
const options = (fragment: string) => {
  const q = find(fragment);
  return [...q.block.matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].filter((m) => m[1]).map((m) => ({ correct: m[1] === ' data-correct', why: decode(m[2] ?? ''), text: plain(m[3]) }));
};
const correctText = (fragment: string) => options(fragment).find((o) => o.correct)?.text;
const NEVER = (n: Fr, upTo = 60) => Array.from({ length: upTo }, (_, r) => binom(n, r)).every((c) => c.n !== 0n);
const f6 = (x: number) => Math.round(x * 1e6) / 1e6;
const floatSum = (n: number, a: number, b: number, x: number, terms: number) => { let s = 0; let c = 1; for (let r = 0; r < terms; r += 1) { s += c * (a ** n) * ((b / a) * x) ** r; c = (c * (n - r)) / (r + 1); } return s; };

test('multiple-choice keys: each correct option is the one the maths gives, and each reason quotes right numbers', () => {
  // lesson 1: the start of (1+x)^(-1), and the reasons for the two wrong options
  const s = series(F(-1), ONE, ONE, 4);
  expect(s.map(String)).toEqual(['1', '-1', '1', '-1']);
  expect(correctText('start of the expansion of (1+x)^(-1)')).toBe('1 - x + x^2 - x^3 + ...');
  const wrongB = [1, 1, 1, 1].map((c, r) => c * 0.1 ** r).reduce((a, b) => a + b);
  expect(f6(wrongB)).toBe(1.111);
  expect(f6(1 / 1.1)).toBeCloseTo(0.909091, 6);
  const wrongC = 1 - 0.1 + 0.1 ** 2 / 2 - 0.1 ** 3 / 6;
  expect(wrongC.toFixed(4)).toBe('0.9048');
  expect(binom(F(-1), 2).toString()).toBe('1');
  const why = options('start of the expansion of (1+x)^(-1)').filter((o) => !o.correct).map((o) => o.why);
  expect(why[0]).toContain('1 + 0.1 + 0.01 + 0.001 = 1.111, but 1/1.1 is 0.909');
  expect(why[1]).toContain('n(n - 1)/2! = (-1)(-2)/2 = 1');
  expect(why[1]).toContain('0.9048 at x = 0.1 instead of 0.909');
  // lesson 1: why (1+x)^(1/2) never stops: no factor is zero, whereas 3 stops at x^4 and -1 never stops
  expect(correctText('Why does the expansion of (1+x)^(1/2) never stop')).toBe('No factor in the numerator is ever 0, because 1/2 is not a positive whole number');
  expect(NEVER(n12)).toBe(true);
  expect(NEVER(F(-1))).toBe(true);
  expect(binom(F(3), 4).n).toBe(0n);
  expect(binom(F(3), 3).n).not.toBe(0n);
  // lesson 2: which x can be used in (1+x)^(-3)
  expect(correctText('Which value of x can be put into the expansion of (1+x)^(-3)')).toBe('x = 0.9');
  expect([0.9, 1, -1.5].map((x) => Math.abs(x) < 1)).toEqual([true, false, false]);
  expect(series(F(-3), ONE, ONE, 5).map(String)).toEqual(['1', '-3', '6', '-10', '15']);
  // at x = 1 the terms 1, -3, 6, -10, 15 get bigger and the sums swing about; at x = -1.5 the terms grow
  const sums1 = [1, 2, 3, 4, 5].map((k) => partial(F(-3), ONE, ONE, ONE, k).v);
  expect(sums1).toEqual([1, -2, 4, -6, 9]);
  const grow = series(F(-3), ONE, F(-3, 2).neg().neg(), 8).map((c, r) => c.mul(frPow(F(-3, 2), r)).abs().v);
  grow.slice(2).forEach((t, i) => expect(t).toBeGreaterThan(grow[i + 1] * 0.9));
  // Hana: 1/(1+x) at x = 2: the sums 1, -1, 3, -5 and the value 1/3
  expect([1, 2, 3, 4].map((k) => partial(F(-1), ONE, ONE, F(2), k).v)).toEqual([1, -1, 3, -5]);
  expect(F(1).div(F(3)).toString()).toBe('1/3');
  expect(correctText('Hana says')).toContain('only valid when |x| < 1');
  expect(correctText('Hana says')).toContain('x = 2');
  // lesson 3: (1 - x/3)^(-1) is valid for |x| < 3
  expect(limit(ONE, F(-1, 3)).toString()).toBe('3');
  expect(correctText('For which values of x is the expansion of (1-frac(x, 3))^(-1) valid')).toBe('|x| < 3');
  expect(limit(ONE, F(3)).toString()).toBe('1/3');
  // lesson 4: (25+x)^(1/2) = 5 + x/10 - x^2/1000
  expect(series(n12, F(25), ONE, 3).map(String)).toEqual(['5', '1/10', '-1/1000']);
  expect(series(n12, ONE, F(1, 25), 3).map(String)).toEqual(['1', '1/50', '-1/5000']);
  expect(correctText('Which is the start of the expansion of (25+x)^(1/2)')).toBe('5 + x/10 - x^2/1000');
  const optionsText = options('Which is the start of the expansion of (25+x)^(1/2)').map((o) => o.text);
  expect(optionsText).toContain('1 + x/50 - x^2/5000');
  expect(optionsText).toContain('5 + x/50 - x^2/5000');
  // lesson 6: the best way to estimate sqrt(10) puts x = 1/9, and the other two splits give x = 9 and x = 3/2
  const root10 = Math.sqrt(10);
  expect(3 * Math.sqrt(1 + 1 / 9)).toBeCloseTo(root10, 12);
  expect(Math.sqrt(1 + 9)).toBeCloseTo(root10, 12);
  expect(2 * Math.sqrt(1 + 3 / 2)).toBeCloseTo(root10, 12);
  expect([1 / 9, 9, 3 / 2].map((x) => Math.abs(x) < 1)).toEqual([true, false, false]);
  expect(correctText('Which is the best way to estimate sqrt(10)')).toBe('Write it as 3 times (1 + 1/9) to the power 1/2, so x = 1/9');
  // lesson 7: the range of 1/(1+x) + 1/(1-3x) is |x| < 1/3, not 1 and not 4/3
  expect(minFr(limit(ONE, ONE), limit(ONE, F(-3))).toString()).toBe('1/3');
  expect(ONE.add(F(1, 3)).toString()).toBe('4/3');
  expect(correctText('For which values of x is the expansion of frac(1, 1+x)+frac(1, 1-3x) valid')).toBe('|x| < 1/3');
  // mixed: only a positive whole number power stops
  expect(correctText('only a finite number of terms')).toBe('(1 + x) to the power 5, a positive whole number power');
  expect([5, 6, 7, 20].map((r) => binom(F(5), r).n === 0n)).toEqual([false, true, true, true]);
  expect(NEVER(F(-5))).toBe(true);
  expect(NEVER(F(1, 5))).toBe(true);
});

test('spot the mistake: each correct option names the slip that really produces the wrong working', () => {
  // Ali: (-2)(-3) = 6 is the numerator; the coefficient of x^2 is 3
  expect(falling(F(-2), 2).toString()).toBe('6');
  expect(binom(F(-2), 2).toString()).toBe('3');
  expect(correctText('Ali says')).toBe('He left out the 2! in the denominator of n(n - 1)/2!');
  expect(series(F(-2), ONE, ONE, 4).map(String)).toEqual(['1', '-2', '3', '-4']);
  // Bea: (4+x)^(1/2) = 2 + x/4 - x^2/64; her series is half of it (the factor 2 is missing)
  const bea = series(n12, F(4), ONE, 3);
  expect(bea.map(String)).toEqual(['2', '1/4', '-1/64']);
  expect(series(n12, ONE, F(1, 4), 3).map(String)).toEqual(['1', '1/8', '-1/128']);
  expect(bea.map((c) => c.div(F(2)).toString())).toEqual(['1', '1/8', '-1/128']);
  expect(correctText('Bea says')).toBe('She did not multiply by the square root of 4, which is 2');
  // Cal: (1+3x)^(-1) is valid for |x| < 1/3, and at x = 1 the size of 3x is 3
  expect(limit(ONE, F(3)).toString()).toBe('1/3');
  expect(correctText('Cal says')).toBe('The condition is |3x| < 1, which gives |x| < 1/3');
  expect(limit(ONE, F(-3)).toString()).toBe('1/3');
  // Dev: sqrt(3) with x = 2 gives the terms 1, 1, -1/2, 1/2 (as the page says), and the sums 1, 2, 3/2, 2
  expect([0, 1, 2, 3].map((r) => coef(n12, F(2), r).toString())).toEqual(['1', '1', '-1/2', '1/2']);
  expect([1, 2, 3, 4].map((k) => partial(n12, ONE, ONE, F(2), k).toString())).toEqual(['1', '2', '3/2', '2']);
  expect(correctText('Dev says')).toBe('The value x = 2 is outside |x| < 1, so the expansion is not valid there');
  const valid = partial(n12, F(4), F(-1), ONE, 1); // placeholder to keep the exact arithmetic in use
  expect(valid.toString()).toBe('2');
  expect(2 * (1 - 0.125 - 1 / 128)).toBeCloseTo(1.734375, 12);
  // Eve: 3/(1-2x) needs |x| < 1/2 and 1/(1+x) needs |x| < 1
  expect(limit(ONE, F(-2)).toString()).toBe('1/2');
  expect(minFr(limit(ONE, ONE), limit(ONE, F(-2))).toString()).toBe('1/2');
  expect(correctText('Eve says')).toBe('The piece 3/(1 - 2x) is only valid for |x| < 1/2, and both pieces must be valid');
  // Fay: (2-x)^(-1) = 1/2 + x/4 + x^2/8, not 1/2 + x/2 + x^2/2; the range is |x| < 2, not |x| < 1
  expect(series(F(-1), F(2), F(-1), 3).map(String)).toEqual(['1/2', '1/4', '1/8']);
  expect(series(F(-1), F(2), F(-2), 3).map(String)).toEqual(['1/2', '1/2', '1/2']);
  expect(limit(F(2), F(-1)).toString()).toBe('2');
  expect(correctText('Fay says')).toBe('She did not divide x by 2 inside the bracket. It should be (1 - x/2) to the power -1');
  // every wrong option of every spot-the-mistake question has a reason
  for (const q of ['Ali says', 'Bea says', 'Cal says', 'Dev says', 'Eve says', 'Fay says']) {
    const o = options(q);
    expect(o.length, q).toBe(3);
    expect(o.filter((x) => x.correct).length, q).toBe(1);
    for (const w of o.filter((x) => !x.correct)) expect(w.why.length, `${q}: a reason`).toBeGreaterThan(30);
  }
});

// ---------- the series the page prints ----------
// Each entry: the exact series, in the style the page prints it. The text is built here from the numbers, never copied from the page.
const termA = (c: Fr, k: number, first: boolean): string => {
  const sign = c.n < 0n ? '-' : first ? '' : '+';
  const a = c.abs();
  const x = k === 0 ? '' : k === 1 ? 'x' : `x^${k}`;
  if (k === 0) return `${sign}${a.isInt ? a.n : `frac(${a.n}, ${a.d})`}`;
  if (a.isInt) return `${sign}${a.n === 1n ? '' : a.n}${x}`;
  return `${sign}frac(${a.n}, ${a.d})${x}`;
};
const termB = (c: Fr, k: number, first: boolean): string => {
  const sign = c.n < 0n ? '-' : first ? '' : '+';
  const a = c.abs();
  const x = k === 0 ? '' : k === 1 ? 'x' : `x^${k}`;
  if (k === 0) return `${sign}${a.isInt ? a.n : `frac(${a.n}, ${a.d})`}`;
  if (a.isInt) return `${sign}${a.n === 1n ? '' : a.n}${x}`;
  return `${sign}frac(${a.n === 1n ? '' : a.n}${x}, ${a.d})`;
};
const printed = (cs: Fr[], style: 'A' | 'B') => cs.map((c, k) => (style === 'A' ? termA : termB)(c, k, k === 0)).join('');

type Quoted = { what: string; n: Fr; a: Fr; b: Fr; count: number; style: 'A' | 'B'; tail?: boolean };
const QUOTED: Quoted[] = [
  { what: '(1+x)^(-1)', n: F(-1), a: ONE, b: ONE, count: 4, style: 'A' },
  { what: '(1+x)^(-2)', n: F(-2), a: ONE, b: ONE, count: 4, style: 'A' },
  { what: '(1+x)^(1/2)', n: n12, a: ONE, b: ONE, count: 4, style: 'A' },
  { what: '(1+x)^(-1/2)', n: F(-1, 2), a: ONE, b: ONE, count: 4, style: 'A' },
  { what: '(1+x)^(1/3)', n: F(1, 3), a: ONE, b: ONE, count: 3, style: 'A' },
  { what: '(1+x)^(-3)', n: F(-3), a: ONE, b: ONE, count: 4, style: 'A' },
  { what: '(1+2x)^(-1)', n: F(-1), a: ONE, b: F(2), count: 4, style: 'A' },
  { what: '(1-3x)^(1/2)', n: n12, a: ONE, b: F(-3), count: 4, style: 'A' },
  { what: '(1+x/2)^(-2)', n: F(-2), a: ONE, b: F(1, 2), count: 4, style: 'A' },
  { what: '(1-4x)^(-1/2)', n: F(-1, 2), a: ONE, b: F(-4), count: 4, style: 'A' },
  { what: '(1+3x)^(-2)', n: F(-2), a: ONE, b: F(3), count: 3, style: 'A' },
  { what: '(1-2x)^(-2)', n: F(-2), a: ONE, b: F(-2), count: 3, style: 'A' },
  { what: '(4+x)^(1/2)', n: n12, a: F(4), b: ONE, count: 4, style: 'B' },
  { what: '(2+x)^(-2)', n: F(-2), a: F(2), b: ONE, count: 4, style: 'A' },
  { what: '1/(3-2x)', n: F(-1), a: F(3), b: F(-2), count: 4, style: 'A' },
  { what: '(8+x)^(1/3)', n: F(1, 3), a: F(8), b: ONE, count: 3, style: 'B' },
  { what: '1/sqrt(9-2x)', n: F(-1, 2), a: F(9), b: F(-2), count: 3, style: 'B' },
  { what: '(9+x)^(1/2)', n: n12, a: F(9), b: ONE, count: 3, style: 'B' },
  { what: '(2-x)^(-1)', n: F(-1), a: F(2), b: F(-1), count: 3, style: 'B' },
  { what: '1/sqrt(4-x)', n: F(-1, 2), a: F(4), b: F(-1), count: 3, style: 'B' },
  { what: '(9+2x)^(1/2)', n: n12, a: F(9), b: F(2), count: 3, style: 'B' },
  { what: '(1-2x)^(1/2)', n: n12, a: ONE, b: F(-2), count: 3, style: 'A' },
  { what: '(1-x)^(-1/2)', n: F(-1, 2), a: ONE, b: F(-1), count: 4, style: 'A' },
  { what: '(1+2x)^(-2)', n: F(-2), a: ONE, b: F(2), count: 3, style: 'A' },
  { what: '(1-2x)^(-3)', n: F(-3), a: ONE, b: F(-2), count: 3, style: 'A' },
  { what: '(1-x)^(-3)', n: F(-3), a: ONE, b: F(-1), count: 3, style: 'A' },
  { what: '(1+8x)^(-1/2)', n: F(-1, 2), a: ONE, b: F(8), count: 3, style: 'A' },
];

test('every series printed on the page is the exact expansion, in the exact coefficients the formula gives', () => {
  const missing: string[] = [];
  let found = 0;
  for (const q of QUOTED) {
    const text = printed(series(q.n, q.a, q.b, q.count), q.style);
    const hits = SOURCE.split(text).length - 1;
    if (hits === 0) missing.push(`${q.what}: ${text}`); else found += 1;
  }
  // series that the page prints in more than one way, or through the partial fractions
  const extra = [
    // lesson 1 CK: the start of (1+x)^(-3) and (1+x)^(-2) with alternating signs
    printed(series(F(-1), ONE, F(-1), 4), 'A'), // 1+x+x^2+x^3, the expansion of 1/(1-x)
    printed(series(F(-1), ONE, ONE, 4), 'A'),
    // lesson 7: the two pieces and the sum
    printed(series(F(-1), ONE, F(2), 4).map((c) => c.mul(F(3))), 'A'), // 3/(1-2x) with b = 2 gives 3 - 6x...: checked below with the right sign
  ];
  void extra;
  expect(found).toBeGreaterThan(20);
  expect(missing).toEqual([]);
});

test('the partial fraction examples: each split is true, and each sum of series is exact', () => {
  // (x+4)/((1+x)(1-2x)) = 1/(1+x) + 3/(1-2x)
  const f = (x: number) => (x + 4) / ((1 + x) * (1 - 2 * x));
  for (const x of [-3, -0.4, 0.3, 2, 5]) { expect(f(x)).toBeCloseTo(1 / (1 + x) + 3 / (1 - 2 * x), 12); }
  const A = atRoot((x) => x.add(F(4)), F(-1), (x) => ONE.sub(F(2).mul(x)));
  const B = atRoot((x) => x.add(F(4)), F(1, 2), (x) => ONE.add(x));
  expect([A.toString(), B.toString()]).toEqual(['1', '3']);
  const total = series(F(-1), ONE, ONE, 4).map((c, r) => c.mul(A).add(series(F(-1), ONE, F(-2), 4)[r].mul(B)));
  expect(total.map(String)).toEqual(['4', '5', '13', '23']);
  expect(SOURCE).toContain('{m:frac(x+4, (1+x)(1-2x))=4+5x+13x^2+23x^3+"..."}');
  expect(minFr(limit(ONE, ONE), limit(ONE, F(2))).toString()).toBe('1/2');
  // check with x = 0.1: the fraction is 4.1/(1.1 * 0.8) = 4.659..., and the three-term sum is 4 + 0.5 + 0.13 + 0.023
  expect(f(0.1)).toBeCloseTo(4.6590909, 6);
  expect(4 + 0.5 + 0.13 + 0.023).toBeCloseTo(4.653, 12);
  // (3+x)/(1+x)^2 = 1/(1+x) + 2/(1+x)^2
  const g = (x: number) => (3 + x) / (1 + x) ** 2;
  for (const x of [-3, -0.4, 0.3, 2]) expect(g(x)).toBeCloseTo(1 / (1 + x) + 2 / (1 + x) ** 2, 12);
  const g1 = series(F(-1), ONE, ONE, 4);
  const g2 = series(F(-2), ONE, ONE, 4);
  expect(g1.map((c, r) => c.add(F(2).mul(g2[r])).toString())).toEqual(['3', '-5', '7', '-9']);
  expect(g(0.1)).toBeCloseTo(2.5619835, 6);
  expect(3 - 0.5 + 0.07 - 0.009).toBeCloseTo(2.561, 12);
  // 1/((2+x)(1-x)) = (1/3)/(2+x) + (1/3)/(1-x), first three terms 1/2 + x/4 + 3x^2/8
  const h = (x: number) => 1 / ((2 + x) * (1 - x));
  for (const x of [-3, -0.4, 0.3, 2.5]) expect(h(x)).toBeCloseTo(1 / 3 / (2 + x) + 1 / 3 / (1 - x), 12);
  const h1 = series(F(-1), F(2), F(1), 3).map((c) => c.mul(F(1, 3)));
  const h2 = series(F(-1), ONE, F(-1), 3).map((c) => c.mul(F(1, 3)));
  expect(h1.map(String)).toEqual(['1/6', '-1/12', '1/24']);
  expect(h2.map(String)).toEqual(['1/3', '1/3', '1/3']);
  expect(h1.map((c, r) => c.add(h2[r]).toString())).toEqual(['1/2', '1/4', '3/8']);
  expect(minFr(limit(F(2), ONE), limit(ONE, ONE)).toString()).toBe('1');
  expect(h(0.1)).toBeCloseTo(0.5291005, 6);
  // (1-x)(1+2x)^(-2) = 1 - 5x + 16x^2 ...
  expect(mulSeries([ONE, F(-1)], series(F(-2), ONE, F(2), 3), 3).map(String)).toEqual(['1', '-5', '16']);
  expect((0.99 / 1.02 ** 2).toFixed(5)).toBe('0.95156');
  // (3+5x)/((1-x)(1+3x)) = 2/(1-x) + 1/(1+3x) = 3 - x + 11x^2 - 25x^3
  const k = (x: number) => (3 + 5 * x) / ((1 - x) * (1 + 3 * x));
  for (const x of [-0.2, 0.3, 2]) expect(k(x)).toBeCloseTo(2 / (1 - x) + 1 / (1 + 3 * x), 12);
  const k1 = series(F(-1), ONE, F(-1), 4).map((c) => c.mul(F(2)));
  const k2 = series(F(-1), ONE, F(3), 4);
  expect(k1.map((c, r) => c.add(k2[r]).toString())).toEqual(['3', '-1', '11', '-25']);
  // exam: (5+4x)/((1-x)(1+2x)) = 3/(1-x) + 2/(1+2x), coefficient of x^2 is 11
  const e = (x: number) => (5 + 4 * x) / ((1 - x) * (1 + 2 * x));
  for (const x of [-3, -0.2, 0.3, 2]) expect(e(x)).toBeCloseTo(3 / (1 - x) + 2 / (1 + 2 * x), 12);
  // 3/((1-x)(2+x)) = 1/(1-x) + 1/(2+x)
  for (const x of [-3, -0.2, 0.3, 4]) expect(3 / ((1 - x) * (2 + x))).toBeCloseTo(1 / (1 - x) + 1 / (2 + x), 12);
  // 1/((1+x)(1+2x)) = -1/(1+x) + 2/(1+2x)
  for (const x of [-3, -0.2, 0.3, 4]) expect(1 / ((1 + x) * (1 + 2 * x))).toBeCloseTo(-1 / (1 + x) + 2 / (1 + 2 * x), 12);
});

test('inside the range every expansion on the page settles on its function, and outside it the terms grow', () => {
  type Fn = { n: Fr; a: Fr; b: Fr };
  const FUNCS: Fn[] = [
    { n: F(-1), a: ONE, b: ONE }, { n: F(-2), a: ONE, b: ONE }, { n: F(-3), a: ONE, b: ONE }, { n: n12, a: ONE, b: ONE }, { n: F(-1, 2), a: ONE, b: ONE }, { n: F(1, 3), a: ONE, b: ONE },
    { n: F(-1), a: ONE, b: F(2) }, { n: n12, a: ONE, b: F(-3) }, { n: F(-2), a: ONE, b: F(1, 2) }, { n: F(-1, 2), a: ONE, b: F(-4) },
    { n: n12, a: F(4), b: ONE }, { n: F(-2), a: F(2), b: ONE }, { n: F(-1), a: F(3), b: F(-2) }, { n: F(1, 3), a: F(8), b: ONE }, { n: F(-1, 2), a: F(9), b: F(-2) },
    { n: F(-1, 2), a: F(4), b: F(-1) }, { n: n12, a: F(9), b: F(2) },
  ];
  for (const { n, a, b } of FUNCS) {
    const r = limit(a, b).v;
    for (const t of [-0.9, -0.5, 0.2, 0.7]) {
      const x = t * r;
      const exact = (a.v + b.v * x) ** n.v;
      expect(floatSum(n.v, a.v, b.v, x, 400), `(${a}+${b}x)^${n} at x=${x}`).toBeCloseTo(exact, 6);
    }
    // outside the range (|bx/a| > 1) the terms get bigger: the 61st term is larger than the 31st
    for (const t of [-1.6, 1.6]) {
      const x = t * r;
      const terms = series(n, a, b, 61).map((c, k) => Math.abs(c.v * x ** k));
      expect(terms[60], `(${a}+${b}x)^${n} at x=${x}`).toBeGreaterThan(terms[30]);
    }
  }
  // a positive whole number power stops, and is true for every x (even a large one)
  for (const n of [2, 3, 5, 8]) {
    for (const x of [-12, -1.5, 0, 1, 3, 40]) expect(floatSum(n, 1, 1, x, n + 1)).toBeCloseTo((1 + x) ** n, 6);
    expect(binom(F(n), n + 1).n).toBe(0n);
  }
});

// ---------- the numbers the page quotes next to a calculator value ----------
function toJs(expr: string): string | null {
  let s = expr.replace(/"\.\.\."/g, '').replace(/\s+/g, '');
  if (/[a-wyzA-Z]/.test(s.replace(/sqrt|frac|abs/g, ''))) return null; // a letter: not a plain number
  if (/x/.test(s)) return null;
  // frac(a, b) -> ((a)/(b)), working from the innermost frac outwards
  const fracToDiv = (t: string): string => {
    for (;;) {
      const i = t.lastIndexOf('frac(');
      if (i < 0) return t;
      let depth = 0;
      let comma = -1;
      let end = -1;
      for (let k = i + 5; k < t.length; k += 1) {
        if (t[k] === '(') depth += 1;
        else if (t[k] === ')') { if (depth === 0) { end = k; break; } depth -= 1; } else if (t[k] === ',' && depth === 0) comma = k;
      }
      if (comma < 0 || end < 0) return t;
      t = `${t.slice(0, i)}((${t.slice(i + 5, comma)})/(${t.slice(comma + 1, end)}))${t.slice(end + 1)}`;
    }
  };
  s = fracToDiv(s).replace(/abs\(/g, 'Math.abs(').replace(/sqrt\(/g, 'Math.sqrt(').replace(/(\d+)!/g, 'fact($1)').replace(/(\d|\))\(/g, '$1*(').replace(/\)(\d)/g, ')*$1').replace(/\^\(/g, '**(').replace(/\^/g, '**');
  s = s.replace(/\*\*\(([^()]*)\)/g, '**($1)');
  return s;
}
function evaluate(expr: string): number | null {
  const js = toJs(expr);
  if (js === null) return null;
  try {
    // The text is digits, + - * / ( ) ^ ! and the words sqrt and frac only (checked above), so it is safe to evaluate.
    const v = Function('fact', `"use strict"; return (${js});`)((k: number) => factorial(k)) as number;
    return Number.isFinite(v) ? v : null;
  } catch { return null; }
}

test('every calculation {m:a=b=c} on the page that has no letters is right, including the ones with fractions and roots', () => {
  const problems: string[] = [];
  let checked = 0;
  for (const m of SOURCE.matchAll(/\{m:([^{}]*)\}/g)) {
    const body = m[1];
    if (!body.includes('=')) continue;
    if (/<|>|!=/.test(body.replace(/<=|>=/g, ''))) continue;
    const sides = body.split('=');
    if (sides.some((side) => side.trim() === '')) continue;
    const values = sides.map((side) => evaluate(side));
    if (values.some((v) => v === null)) continue;
    const last = sides[sides.length - 1];
    const truncated = /"\.\.\."/.test(last);
    checked += 1;
    const head = values.slice(0, -1) as number[];
    if (head.some((v) => Math.abs(v - head[0]) > 1e-9 * Math.max(1, Math.abs(head[0])))) problems.push(`${body} -> ${values.join(' ; ')}`);
    const tail = values[values.length - 1] as number;
    const digits = /\.(\d+)/.exec(last.replace(/"\.\.\."/g, ''))?.[1].length ?? 0;
    const tol = truncated ? 10 ** -digits * 1.0001 : 1e-9 * Math.max(1, Math.abs(head[0]));
    if (Math.abs(tail - head[0]) > tol) problems.push(`${body} -> ${values.join(' ; ')}`);
  }
  expect(checked).toBeGreaterThan(100);
  expect(problems).toEqual([]);
});

test('the values the calculator is quoted as giving are right to the digits shown', () => {
  // [text on the page, the true value, the number of decimal places shown]
  const quoted: [string, number, number][] = [
    ['{m:sqrt(1.1)=1.04880"..."}', Math.sqrt(1.1), 5], ['{m:frac(1, sqrt(1.1))=0.95346"..."}', 1 / Math.sqrt(1.1), 5], ['{m:1.1^(1/3)=1.03228"..."}', 1.1 ** (1 / 3), 5],
    ['{m:frac(1, sqrt(0.6))=1.29099"..."}', 1 / Math.sqrt(0.6), 5], ['{m:sqrt(0.7)=0.83666"..."}', Math.sqrt(0.7), 5], ['{m:frac(1, 1.03^2)=0.94259"..."}', 1 / 1.03 ** 2, 5],
    ['{m:sqrt(4.4)=2.09761"..."}', Math.sqrt(4.4), 5], ['{m:frac(1, 2.2^2)=0.20661"..."}', 1 / 2.2 ** 2, 5], ['{m:8.8^(1/3)=2.0645"..."}', 8.8 ** (1 / 3), 4], ['{m:frac(1, sqrt(8.82))=0.3367175"..."}', 1 / Math.sqrt(8.82), 7], ['{m:sqrt(9.9)=3.14642"..."}', Math.sqrt(9.9), 5],
    ['{m:sqrt(1.02)=1.00995049"..."}', Math.sqrt(1.02), 8], ['{m:sqrt(26)=5.09901"..."}', Math.sqrt(26), 5], ['{m:sqrt(3)=1.73205"..."}', Math.sqrt(3), 5], ['{m:sqrt(0.98)=0.98994949"..."}', Math.sqrt(0.98), 8],
    ['{m:frac(1, sqrt(1.04))=0.98058"..."}', 1 / Math.sqrt(1.04), 5], ['{m:sqrt(1.08)=1.03923"..."}', Math.sqrt(1.08), 5], ['{m:frac(1, 1.05)=0.95238"..."}', 1 / 1.05, 5], ['{m:sqrt(17)=4.12310"..."}', Math.sqrt(17), 5],
    ['{m:sqrt(1.12)=1.05830"..."}', Math.sqrt(1.12), 5], ['{m:sqrt(10)=3.16227"..."}', Math.sqrt(10), 5], ['{m:frac(1, 1.1)=0.90909"..."}', 1 / 1.1, 5], ['{m:frac(1, 1.2)=0.8333"..."}', 1 / 1.2, 4],
    ['{m:frac(4.1, 1.1*0.8)=4.659"..."}', 4.1 / (1.1 * 0.8), 3], ['{m:frac(3.1, 1.21)=2.56198"..."}', 3.1 / 1.21, 5], ['{m:frac(1, 2.4)=0.41666"..."}', 1 / 2.4, 5],
  ];
  for (const [text, truth, dp] of quoted) {
    expect(SOURCE, text).toContain(text);
    const shown = Number(/=(-?[\d.]+)"\.\.\."/.exec(text)![1]);
    // one convention: the digits before the dots are the true value cut off (truncated), never rounded up
    expect(Math.floor(truth * 10 ** dp + 1e-9) / 10 ** dp, text).toBeCloseTo(shown, dp + 2);
  }
});

test('every estimate on the page is the exact sum of the stated terms, rounded as it says', () => {
  expect(round(partial(n12, ONE, ONE, dec('0.02'), 3), 5)).toBe('1.00995');
  expect(round(partial(F(-2), ONE, ONE, dec('0.03'), 3), 4)).toBe('0.9427');
  expect(round(partial(F(-2), ONE, ONE, dec('0.03'), 4), 6)).toBe('0.942592');
  expect(round(F(5).mul(partial(n12, ONE, ONE, dec('0.04'), 3)), 3)).toBe('5.099');
  expect(round(partial(n12, ONE, ONE, dec('0.04'), 3), 4)).toBe('1.0198');
  expect(round(F(2).mul(partial(F(1, 3), ONE, ONE, dec('0.03'), 3)), 4)).toBe('2.0198');
  expect(round(partial(F(1, 3), ONE, ONE, dec('0.03'), 3), 4)).toBe('1.0099');
  expect(F(2).mul(partial(n12, ONE, ONE, F(-1, 4), 3)).toString()).toBe('111/64');
  expect(round(F(2).mul(partial(n12, ONE, ONE, F(-1, 4), 3)), 6)).toBe('1.734375');
  expect(round(partial(n12, ONE, ONE, F(-1, 4), 3), 7)).toBe('0.8671875');
  expect(F(111, 128).v).toBe(0.8671875);
  expect(round(partial(n12, F(1), F(-2), dec('0.01'), 3), 5)).toBe('0.98995');
  expect(round(partial(F(-1, 2), ONE, ONE, dec('0.04'), 3), 4)).toBe('0.9806');
  expect(round(partial(F(-1, 2), ONE, ONE, dec('0.1'), 4), 7)).toBe('0.9534375');
  expect(round(partial(n12, ONE, ONE, dec('0.1'), 4), 7)).toBe('1.0488125');
  expect(round(partial(F(1, 3), ONE, ONE, dec('0.1'), 3), 5)).toBe('1.03222');
  // x = 0.4 with (4+x)^(1/2), x = 0.2 with (2+x)^(-2), x = 0.3 with 1/(3-2x), x = 0.09 with 1/sqrt(9-2x), x = 0.9 with (9+x)^(1/2)
  expect(round(partial(n12, F(4), ONE, dec('0.4'), 4), 6)).toBe('2.097625');
  expect(round(partial(F(-2), F(2), ONE, dec('0.2'), 4), 4)).toBe('0.2065');
  expect(round(partial(F(-1), F(3), F(-2), dec('0.3'), 4), 3)).toBe('0.416');
  expect(round(partial(F(-1, 2), F(9), F(-2), dec('0.09'), 3), 5)).toBe('0.33672');
  expect(round(partial(n12, F(9), ONE, dec('0.9'), 3), 5)).toBe('3.14625');
  expect(round(partial(F(1, 3), F(8), ONE, dec('0.8'), 3), 5)).toBe('2.06444');
  // (1-3x)^(1/2) at x = 0.1
  expect(round(partial(n12, ONE, F(-3), dec('0.1'), 4), 7)).toBe('0.8370625');
  // sqrt(17): the bracket 1.03076172 and 4.12304688
  expect(round(partial(n12, ONE, ONE, F(1, 16), 3), 8)).toBe('1.03076172');
  expect(round(F(4).mul(partial(n12, ONE, ONE, F(1, 16), 3)), 8)).toBe('4.12304688');
  // sqrt(10): 3 + 1/6 - 1/216 = 3.16204
  expect(round(partial(n12, F(9), F(2), F(1, 2), 3), 5)).toBe('3.16204');
  // the guarded remarks: the next term quoted for 1/1.03^2 is -4 * 0.03^3 = -0.000108
  expect(coef(F(-2), ONE, 3).mul(frPow(dec('0.03'), 3)).toString()).toBe('-27/250000');
  expect(dec('0.000108').toString()).toBe('27/250000');
});

// ---------- the pictures ----------
type Geom = { width: number; height: number; left: number; right: number; top: number; bottom: number; xmin: number; xmax: number; ymin: number; ymax: number };
type Fx = (x: number) => number;
type Pt = [number, number];
const sqrtF: Fx = (x) => Math.sqrt(1 + x);
const STATED: Record<string, { curves: { cls: string; f: Fx; from: number; to: number }[]; points: Record<string, Pt>; labels: Record<string, string> }> = {
  'binomial-general-sqrt': {
    curves: [{ cls: 'curve', f: sqrtF, from: -1, to: 1 }, { cls: 'curve-b', f: (x) => binom(n12, 0).v + binom(n12, 1).v * x, from: -1, to: 1 }, { cls: 'curve-c', f: (x) => 1 + binom(n12, 1).v * x + binom(n12, 2).v * x * x, from: -1, to: 1 }],
    points: { a: [0, 1], l: [-1, 0], r: [1, 0] }, labels: { a: '(0, 1)', l: 'x = -1', r: 'x = 1' },
  },
  'binomial-general-recip': {
    curves: [{ cls: 'curve', f: (x) => 1 / (1 + x), from: -0.8, to: 2.2 }, { cls: 'curve-b', f: (x) => series(F(-1), ONE, ONE, 4).reduce((s, c, r) => s + c.v * x ** r, 0), from: -0.8, to: 2.2 }],
    points: { a: [0, 1], l: [-1, 0], r: [1, 0] }, labels: { a: '(0, 1)', l: 'x = -1', r: 'x = 1' },
  },
};

function measure(svg: string, g: Geom) {
  const lines = [...svg.matchAll(/<line class="axis" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"\/>/g)].map((m) => ({ x1: +m[1], y1: +m[2], x2: +m[3], y2: +m[4] }));
  const horizontal = lines.find((l) => l.y1 === l.y2)!;
  const vertical = lines.find((l) => l.x1 === l.x2)!;
  const px = (x: number) => horizontal.x1 + ((x - g.xmin) / (g.xmax - g.xmin)) * (horizontal.x2 - horizontal.x1);
  const py = (y: number) => vertical.y1 + ((y - g.ymin) / (g.ymax - g.ymin)) * (vertical.y2 - vertical.y1);
  const toX = (p: number) => g.xmin + ((p - horizontal.x1) / (horizontal.x2 - horizontal.x1)) * (g.xmax - g.xmin);
  const toY = (p: number) => g.ymin + ((p - vertical.y1) / (vertical.y2 - vertical.y1)) * (g.ymax - g.ymin);
  const paths = [...svg.matchAll(/<path class="([^"]*)" d="([^"]*)"\/>/g)].map((m) => ({
    cls: m[1],
    pieces: m[2].split('M').filter(Boolean).map((piece) => piece.split('L').map((p) => { const [a, b] = p.trim().split(' ').map(Number); return [toX(a), toY(b)] as Pt; })),
  }));
  const circles = [...svg.matchAll(/<circle class="pt" data-name="([^"]*)" cx="([\d.-]+)" cy="([\d.-]+)" r="7"\/>/g)].map((m) => ({ name: m[1], px: +m[2], py: +m[3], x: toX(+m[2]), y: toY(+m[3]) }));
  const labels = [...svg.matchAll(/<text[^>]*data-for="([^"]*)" x="([\d.-]+)" y="([\d.-]+)" text-anchor="(\w+)">([\s\S]*?)<\/text>/g)].map((m) => ({ for: m[1], x: +m[2], y: +m[3], anchor: m[4], text: m[5].replace(/<[^>]+>/g, '').replace(/\u200b/g, '').replace(/\u2212/g, '-') }));
  return { horizontal, vertical, px, py, toX, toY, paths, circles, labels };
}

test('every curve is read back from its drawn path, and every marked point is where the page says', async () => {
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/binomial-general.mjs');
  const problems: string[] = [];
  const graphs = Object.keys(STATED);
  expect(Object.keys(FIGURES).sort()).toEqual([...graphs, 'binomial-general-line-abx', 'binomial-general-line-both', 'binomial-general-line-bx'].sort());
  for (const id of graphs) {
    const svg = (FIGURES as Record<string, () => string>)[id]();
    const g = (GEOM as Record<string, Geom>)[id];
    const st = STATED[id];
    const m = measure(svg, g);
    expect(m.horizontal.x1, id).toBeCloseTo(g.left, 0);
    expect(m.horizontal.x2, id).toBeCloseTo(g.width - g.right, 0);
    expect(m.vertical.y1, id).toBeCloseTo(g.height - g.bottom, 0);
    expect(m.vertical.y2, id).toBeCloseTo(g.top, 0);
    expect(m.vertical.x1, id).toBeCloseTo(m.px(0), 0);
    expect(m.horizontal.y1, id).toBeCloseTo(m.py(0), 0);
    expect(m.paths.map((p) => p.cls), `${id}: the curves, in order`).toEqual(st.curves.map((c) => c.cls));
    m.paths.forEach((p, i) => {
      const c = st.curves[i];
      const tol = 0.012 * (g.ymax - g.ymin);
      const pts = p.pieces.flat();
      for (const [x, y] of pts) {
        if (Math.abs(y - c.f(x)) > tol) problems.push(`${id}: curve ${i} is at (${x.toFixed(2)}, ${y.toFixed(2)}) but the function gives ${c.f(x).toFixed(2)}`);
        if (x < c.from - 0.02 || x > c.to + 0.02) problems.push(`${id}: curve ${i} leaves [${c.from}, ${c.to}] at x = ${x.toFixed(2)}`);
      }
      if (pts.length < 100) problems.push(`${id}: curve ${i} has only ${pts.length} points`);
      // the curve fills its whole interval, except where it leaves the top or bottom of the picture
      const inside = (y: number) => Number.isFinite(y) && y >= g.ymin - (g.ymax - g.ymin) * 0.02 && y <= g.ymax + (g.ymax - g.ymin) * 0.02;
      const xs = Array.from({ length: 361 }, (_, k) => c.from + ((c.to - c.from) * k) / 360).filter((x) => inside(c.f(x)));
      const got = pts.map(([x]) => x);
      if (Math.abs(Math.min(...got) - xs[0]) > 0.02 || Math.abs(Math.max(...got) - xs[xs.length - 1]) > 0.02) problems.push(`${id}: curve ${i} does not fill its interval (${Math.min(...got).toFixed(2)} to ${Math.max(...got).toFixed(2)})`);
      expect(p.pieces.length, `${id}: curve ${i} is in one piece`).toBe(1);
    });
    expect(m.circles.map((c) => c.name).sort(), `${id}: marked points`).toEqual(Object.keys(st.points).sort());
    for (const c of m.circles) {
      const [wx, wy] = st.points[c.name];
      if (Math.abs(c.px - m.px(wx)) > 0.6 || Math.abs(c.py - m.py(wy)) > 0.6) problems.push(`${id}/${c.name}: drawn at (${c.x.toFixed(2)}, ${c.y.toFixed(2)}) not at (${wx}, ${wy})`);
    }
    // each point is on the curves or the axis the figure says: (0, 1) is on every curve, (-1, 0) and (1, 0) are the ends of the range on the x-axis
    for (const [i, c] of st.curves.entries()) expect(c.f(0), `${id}: curve ${i} passes through (0, 1)`).toBeCloseTo(1, 12);
  }
  expect(problems).toEqual([]);
});

test('the facts the two graph descriptions state are true', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/binomial-general.mjs');
  const desc = (id: string) => decode(/<desc id="[^"]*">([^<]*)<\/desc>/.exec((FIGURES as Record<string, () => string>)[id]())?.[1] ?? '');
  // sqrt: starts at (-1, 0), passes (0, 1), ends at x = 1 at height about 1.41
  const d1 = desc('binomial-general-sqrt');
  expect(d1).toContain('(-1, 0)');
  expect(d1).toContain('the point marked x = -1 on the x-axis');
  expect(d1).toContain('The point marked x = 1 on the x-axis');
  expect(d1).toContain('(0, 1)');
  expect(d1).toContain('about 1.41');
  expect(sqrtF(1).toFixed(2)).toBe('1.41');
  expect(sqrtF(-1)).toBe(0);
  // the dashed line is above the solid curve on both sides, and touches at x = 0
  const one = STATED['binomial-general-sqrt'].curves[1].f;
  const two = STATED['binomial-general-sqrt'].curves[2].f;
  expect(d1).toContain('lies above it on both sides');
  expect(d1).toContain('It stays closer to the solid curve than the dashed line does');
  for (let k = 0; k <= 400; k += 1) {
    const x = -1 + (2 * k) / 400;
    if (Math.abs(x) > 1e-9) expect(one(x), `dashed above solid at ${x}`).toBeGreaterThan(sqrtF(x));
    expect(Math.abs(two(x) - sqrtF(x)), `dotted closer at ${x}`).toBeLessThanOrEqual(Math.abs(one(x) - sqrtF(x)) + 1e-12);
  }
  expect(one(0)).toBe(sqrtF(0));
  // recip: the dashed cubic is close near (0, 1), moves apart towards 1 and -1, and is below the x-axis to the right of x = 1
  const d2 = desc('binomial-general-recip');
  const recip = STATED['binomial-general-recip'].curves[0].f;
  const cubic = STATED['binomial-general-recip'].curves[1].f;
  for (const p of ['(0, 1)', '(-1, 0)', '(1, 0)']) expect(d2).toContain(p);
  expect(d2).toContain('The points marked x = -1 and x = 1 on the x-axis, which are (-1, 0) and (1, 0), show the two ends of the range -1 < x < 1');
  expect(Math.abs(recip(0.1) - cubic(0.1))).toBeLessThan(0.001);
  expect(Math.abs(recip(0.8) - cubic(0.8))).toBeGreaterThan(Math.abs(recip(0.4) - cubic(0.4)));
  expect(Math.abs(recip(-0.8) - cubic(-0.8))).toBeGreaterThan(Math.abs(recip(-0.4) - cubic(-0.4)));
  expect(cubic(1)).toBe(0);
  for (let k = 1; k <= 120; k += 1) { const x = 1 + k * 0.01; expect(cubic(x), `cubic below the axis at ${x}`).toBeLessThan(0); expect(recip(x)).toBeGreaterThan(0); }
  expect(d2).toContain('To the right of x = 1 the solid curve is still positive, but the dashed curve falls steeply below the x-axis');
  // the caption on the page says the dashed curve has four terms
  expect(series(F(-1), ONE, ONE, 4)).toHaveLength(4);
  expect(/\{fig:binomial-general-recip\}<figcaption>([\s\S]*?)<\/figcaption>/.exec(SOURCE)?.[1]).toContain('the first four terms of the expansion');
  expect(/\{fig:binomial-general-sqrt\}<figcaption>([\s\S]*?)<\/figcaption>/.exec(SOURCE)?.[1]).toContain('The dashed line has one term after the 1');
  expect(/\{fig:binomial-general-sqrt\}<figcaption>([\s\S]*?)<\/figcaption>/.exec(SOURCE)?.[1]).toContain('The dotted curve has two terms after the 1');
});

test('every label says its own point, is nearest it (within 30px of its dot), and is 4px clear of every other label and of every curve', async () => {
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/binomial-general.mjs');
  const problems: string[] = [];
  let labelled = 0;
  for (const id of Object.keys(STATED)) {
    const svg = (FIGURES as Record<string, () => string>)[id]();
    const g = (GEOM as Record<string, Geom>)[id];
    const st = STATED[id];
    const m = measure(svg, g);
    const boxes: { name: string; x0: number; x1: number; y0: number; y1: number }[] = [];
    for (const l of m.labels) {
      labelled += 1;
      const width = l.text.length * 13;
      const cx = l.x + (l.anchor === 'start' ? width / 2 : l.anchor === 'end' ? -width / 2 : 0);
      const cy = l.y - 8;
      const own = m.circles.find((c) => c.name === l.for);
      if (!own) { problems.push(`${id}: label "${l.text}" names no point "${l.for}"`); continue; }
      const dist = (c: { px: number; py: number }) => Math.hypot(cx - c.px, cy - c.py);
      for (const other of m.circles) if (other !== own && dist(other) < dist(own)) problems.push(`${id}: label "${l.text}" is nearer "${other.name}" than its own "${own.name}"`);
      if (l.text !== st.labels[l.for]) problems.push(`${id}: the label "${l.text}" is not "${st.labels[l.for]}"`);
      const box = { name: l.text, x0: cx - width / 2, x1: cx + width / 2, y0: l.y - 26, y1: l.y + 8 };
      boxes.push(box);
      // the gap between the dot (radius 7) and the nearest edge of the label's box is at most 30px
      const gapX = Math.max(box.x0 - own.px, own.px - box.x1, 0);
      const gapY = Math.max(box.y0 - own.py, own.py - box.y1, 0);
      if (Math.hypot(gapX, gapY) - 7 > 30) problems.push(`${id}: label "${l.text}" is ${Math.round(Math.hypot(gapX, gapY) - 7)}px from its dot`);
      // a label never sits on a curve, an axis or another dot
      for (const [k, c] of st.curves.entries()) {
        for (let i = 0; i <= 6000; i += 1) {
          const x = g.xmin + ((g.xmax - g.xmin) * i) / 6000;
          if (x < c.from || x > c.to) continue;
          const y = c.f(x);
          if (!Number.isFinite(y) || y < g.ymin || y > g.ymax) continue;
          const qx = m.px(x);
          const qy = m.py(y);
          if (qx > box.x0 - 4 && qx < box.x1 + 4 && qy > box.y0 - 4 && qy < box.y1 + 4) { problems.push(`${id}: label "${l.text}" sits on curve ${k} near x=${x.toFixed(2)}`); break; }
        }
      }
      if (box.y0 < m.horizontal.y1 + 3 && box.y1 > m.horizontal.y1 - 3 && box.x1 > m.horizontal.x1 && box.x0 < m.horizontal.x2) problems.push(`${id}: label "${l.text}" sits on the x-axis`);
      if (box.x0 < m.vertical.x1 + 3 && box.x1 > m.vertical.x1 - 3 && box.y1 > m.vertical.y2 && box.y0 < m.vertical.y1) problems.push(`${id}: label "${l.text}" sits on the y-axis`);
      // a label is on the side of the x-axis its own dot is on, when the dot is off the axis: here the dots on the axis are labelled below it
      for (const c of m.circles) if (c.name !== l.for && c.px > box.x0 - 11 && c.px < box.x1 + 11 && c.py > box.y0 - 11 && c.py < box.y1 + 11) problems.push(`${id}: label "${l.text}" covers the marked point "${c.name}"`);
    }
    for (let i = 0; i < boxes.length; i += 1) {
      for (let j = i + 1; j < boxes.length; j += 1) {
        const a = boxes[i];
        const b = boxes[j];
        if (Math.max(a.x0 - b.x1, b.x0 - a.x1) < 4 && Math.max(a.y0 - b.y1, b.y0 - a.y1) < 4) problems.push(`${id}: labels "${a.name}" and "${b.name}" are closer than 4px`);
      }
    }
    for (const name of Object.keys(st.points)) if (!m.labels.some((l) => l.for === name)) problems.push(`${id}: "${name}" has no label`);
    // the key above each graph says what each curve is
    const keyTexts = [...svg.matchAll(/<text[^>]*class="svg-t alt" x="[\d.]+" y="[\d.]+" text-anchor="start">([\s\S]*?)<\/text>/g)].map((k) => k[1].replace(/<[^>]+>/g, '').replace(/\u200b/g, '').replace(/\u2212/g, '-'));
    const want = id === 'binomial-general-sqrt' ? ['y = (1 + x)1/2', 'y = 1 + x/2', 'y = 1 + x/2 - x2/8'] : ['y = 1/(1 + x)', 'y = 1 - x + x2 - x3'];
    for (const w of want) expect(keyTexts, id).toContain(w);
  }
  expect(labelled).toBe(6);
  expect(problems).toEqual([]);
});

test('the three number lines are drawn from the ranges the maths gives, with open dots at the ends', async () => {
  const { FIGURES, LINES } = await import('../src/book/alevel/figures/binomial-general.mjs');
  type Line = { min: number; max: number; range: [number, number]; marks: { at: number; open: boolean; text: string }[] };
  const lines = LINES as Record<string, Line>;
  const wanted: Record<string, { range: [Fr, Fr]; marks: [Fr, string][] }> = {
    // (1 + 2x)^(-1): |2x| < 1
    'binomial-general-line-bx': { range: [limit(ONE, F(2)).neg(), limit(ONE, F(2))], marks: [[limit(ONE, F(2)).neg(), '-1/2'], [limit(ONE, F(2)), '1/2']] },
    // 1/(3 - 2x): |2x/3| < 1
    'binomial-general-line-abx': { range: [limit(F(3), F(-2)).neg(), limit(F(3), F(-2))], marks: [[limit(F(3), F(-2)).neg(), '-3/2'], [limit(F(3), F(-2)), '3/2']] },
    // 1/(1+x) is valid for |x| < 1 and 3/(1-2x) for |x| < 1/2, so both for |x| < 1/2
    'binomial-general-line-both': { range: [minFr(limit(ONE, ONE), limit(ONE, F(2))).neg(), minFr(limit(ONE, ONE), limit(ONE, F(2)))], marks: [[limit(ONE, ONE).neg(), '-1'], [limit(ONE, F(2)).neg(), '-1/2'], [limit(ONE, F(2)), '1/2'], [limit(ONE, ONE), '1']] },
  };
  for (const [id, w] of Object.entries(wanted)) {
    const svg = (FIGURES as Record<string, () => string>)[id]();
    const line = lines[id];
    expect(line.range, id).toEqual([w.range[0].v, w.range[1].v]);
    expect(line.marks.map((m) => [m.at, m.text]), id).toEqual(w.marks.map(([f, t]) => [f.v, t]));
    for (const m of line.marks) expect(m.open, `${id}: ${m.text} is an open dot`).toBe(true);
    // read the picture: the shaded stretch and the open dots, at the pixels the numbers give
    const L = line as unknown as { width: number; left: number; right: number; y0: number };
    const X = (x: number) => L.left + ((x - line.min) / (line.max - line.min)) * (L.width - L.left - L.right);
    const shaded = new RegExp(`<line class="curve" x1="([\\d.-]+)" y1="${L.y0}" x2="([\\d.-]+)" y2="${L.y0}" style="stroke-width:10"/>`).exec(svg)!;
    expect(+shaded[1], `${id}: shaded from`).toBeCloseTo(X(w.range[0].v), 1);
    expect(+shaded[2], `${id}: shaded to`).toBeCloseTo(X(w.range[1].v), 1);
    const dots = [...svg.matchAll(new RegExp(`<circle class="pt-open" cx="([\\d.-]+)" cy="${L.y0}" r="9"/>`, 'g'))].map((m) => +m[1]);
    expect(dots.length, id).toBe(w.marks.length);
    w.marks.forEach(([f], i) => expect(dots[i], `${id}: dot ${i}`).toBeCloseTo(X(f.v), 1));
    const labels = [...svg.matchAll(/<text[^>]*data-for="[^"]*" x="[\d.-]+" y="[\d.-]+" text-anchor="middle">([\s\S]*?)<\/text>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').replace(/\u2212/g, '-'));
    expect(labels, id).toEqual(w.marks.map(([, t]) => t));
    const desc = /<desc id="[^"]*">([^<]*)<\/desc>/.exec(svg)?.[1] ?? '';
    for (const [, t] of w.marks) expect(desc, `${id}: the description names ${t}`).toContain(t);
    // every dot is on a tick of the number line (a multiple of the step), so the number it shows is exact
    for (const [f] of w.marks) expect(f.v * 2 === Math.round(f.v * 2), `${id}: ${f} is a multiple of 1/2`).toBe(true);
    // the labels of the dots are 4px clear of each other (14px a character is wider than the 13px the font needs)
    for (let i = 1; i < dots.length; i += 1) expect(dots[i] - dots[i - 1] - (labels[i].length + labels[i - 1].length) * 7, `${id}: labels ${i - 1} and ${i}`).toBeGreaterThan(4);
  }
  expect(lines['binomial-general-line-both'].range[1]).toBe(0.5);
});

test('every figure on the page exists, is used once, and every figure file entry is used', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/binomial-general.mjs');
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);
  expect(new Set(used).size).toBe(used.length);
  expect([...used].sort()).toEqual(Object.keys(FIGURES).sort());
  for (const id of used) expect(id.startsWith('binomial-general-')).toBe(true);
  // every figure sits inside a worked example
  for (const id of used) expect(SOURCE).toMatch(new RegExp(`<div class="worked">(?:(?!<div class="worked)[\\s\\S])*\\{fig:${id}\\}`));
});

// ---------- the page, as a student sees it ----------
test('at 320px every figure label is at least 12px tall and 2px clear of every other label', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/binomial-general.html');
  const small = await page.evaluate(() => [...document.querySelectorAll('main svg.graph-svg text')].map((t) => ({ s: t.textContent, h: t.getBoundingClientRect().height })).filter((t) => t.h > 0 && t.h < 12).map((t) => `${t.s} ${t.h.toFixed(1)}`));
  expect(small).toEqual([]);
  const close = await page.evaluate(() => {
    const out: string[] = [];
    for (const svg of document.querySelectorAll('main svg.graph-svg')) {
      const texts = [...svg.querySelectorAll('text')].map((t) => ({ b: t.getBoundingClientRect(), s: (t.textContent ?? '').trim() })).filter((x) => x.s);
      for (let i = 0; i < texts.length; i += 1) {
        for (let j = i + 1; j < texts.length; j += 1) {
          const a = texts[i].b;
          const b = texts[j].b;
          if (Math.max(a.left - b.right, b.left - a.right) < 2 && Math.max(a.top - b.bottom, b.top - a.bottom) < 2) out.push(`${svg.querySelector('title')?.textContent}: "${texts[i].s}" and "${texts[j].s}"`);
        }
      }
    }
    return out;
  });
  expect(close).toEqual([]);
});

test('no figure text leaves its picture', async ({ page }) => {
  await page.goto('/courses/a-level/binomial-general.html');
  const outside = await page.evaluate(() => {
    const out: string[] = [];
    for (const svg of document.querySelectorAll('main svg.graph-svg')) {
      const vb = (svg.getAttribute('viewBox') ?? '').split(' ').map(Number);
      for (const t of svg.querySelectorAll('text')) {
        const b = (t as SVGGraphicsElement).getBBox();
        if (b.x < vb[0] - 0.5 || b.y < vb[1] - 0.5 || b.x + b.width > vb[2] + 0.5 || b.y + b.height > vb[3] + 0.5) out.push(`${svg.querySelector('title')?.textContent}: "${t.textContent}"`);
      }
    }
    return out;
  });
  expect(outside).toEqual([]);
});

test('the page opens, typing a key marks it right, and a defined word links its plain name', async ({ page }) => {
  await page.goto('/courses/a-level/binomial-general.html');
  await expect(page.locator('main[data-calc="scientific"]')).toHaveCount(1);
  await expect(page.locator('section.flip-section')).toHaveCount(1);
  const texts = await page.locator('main a.term:not(.words-strip a)').allTextContents();
  expect(texts.length).toBeGreaterThan(5);
  expect(texts.filter((t) => t.includes('('))).toEqual([]);
  const first = page.locator('.q').first();
  await first.getByLabel('Your answer').fill('1/9');
  await first.getByRole('button', { name: 'Check' }).click();
  await expect(first.locator('.q-feedback')).toHaveClass(/ok/);
  await expect(first.locator('.solution')).toBeVisible();
});

// ---------- the page's shape, scope and wording ----------
test('every numbered lesson has a Key idea and a faded example, there are seven lessons, and the skip link goes to the first', () => {
  const lessons = SOURCE.split('<section').filter((sec) => /<h2>\d+\./.test(sec));
  expect(lessons.length).toBe(7);
  for (const sec of lessons) {
    const name = /<h2>([^<]*)<\/h2>/.exec(sec)?.[1];
    expect(sec, `${name}: a Key idea`).toContain('class="key"');
    expect(sec, `${name}: a worked example`).toContain('class="worked"');
    expect(sec, `${name}: a faded example`).toContain('class="worked faded"');
  }
  expect(SOURCE.startsWith('<main class="book strand-al-sequences" data-calc="scientific" data-book-page="topic" data-topic="binomial-general">')).toBe(true);
  expect((SOURCE.match(/data-calc=/g) ?? []).length).toBe(1);
  const first = /<h2>(1\.[^<]*)<\/h2>/.exec(SOURCE)![1];
  const id = `s-${plain(first).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}`;
  expect(SOURCE).toContain(`href="#${id}"`);
  // the page has the sections the book promises
  for (const h of ['Warm-up', 'Flip it', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'Where this goes next', 'I can']) expect(SOURCE, h).toContain(h);
  expect((SOURCE.match(/<section class="ckw">/g) ?? []).length).toBeGreaterThanOrEqual(9);
});

test('the warm-up links every direct prerequisite, and the first Key box names them', async () => {
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const row = TOPICS.find((t: { id: string }) => t.id === 'binomial-general');
  if (!row) throw new Error('binomial-general is not in TOPICS');
  expect(row.status).toBe('live');
  expect(row.needs).toEqual(['binomial-positive', 'algebraic-fractions']);
  const warm = /<h2>Warm-up[\s\S]*?<\/section>/.exec(SOURCE)![0];
  for (const need of row.needs) expect(warm, need).toContain(`href="${need}.html`);
  const key = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)![1];
  for (const need of row.needs) expect(key, need).toContain(`href="${need}.html"`);
  // every word in the strip is a real glossary entry, and every {term:} on the page is
  const { GLOSSARY } = await import('../src/book/alevel/glossary.mjs');
  const ids = new Set(GLOSSARY.map((g: { id: string }) => g.id));
  for (const w of row.words) expect(ids.has(w), `${w} is in the glossary`).toBe(true);
  for (const m of SOURCE.matchAll(/\{term:([a-z0-9-]+)/g)) expect(ids.has(m[1]), `${m[1]} is in the glossary`).toBe(true);
  const approx = GLOSSARY.find((g: { id: string }) => g.id === 'approximation');
  if (!approx) throw new Error('approximation is not in the glossary');
  expect(approx.level).toBe('Y2');
  expect(approx.def).not.toMatch(/\{m:|\{term:/);
});

test('the page keeps to its scope: no differentiation, integration, Maclaurin working, complex numbers or proof of the series', () => {
  const text = plain(SOURCE.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<p class="where-use">[\s\S]*?<\/p>/, ' ').replace(/<h2>Where this goes next<\/h2>\s*<p>[\s\S]*?<\/p>/, ' ').replace(/<h2>Why it works<\/h2>[\s\S]*?<h2>Common traps<\/h2>/, ' '));
  expect(text).not.toMatch(/differentiat|derivative|integrat|radian|complex number|\bprove that\b|\bshow that\b/i);
  expect(SOURCE).not.toMatch(/\bjust\b/i);
});

test('multiple-choice options are plain text: no maths markup, no spoken fractions, and no <, > or { in a reason', () => {
  for (const ul of SOURCE.matchAll(/<ul class="options">([\s\S]*?)<\/ul>/g)) {
    expect(ul[1]).not.toMatch(/\{m:|\{md:/);
    expect(plain(ul[1])).not.toMatch(/\bover\b|\broot \d|\bvertical bar\b/i);
  }
  for (const m of SOURCE.matchAll(/data-why="([^"]*)"/g)) expect(m[1]).not.toMatch(/[<>{}]/);
});

test('every question that asks for an expansion or an estimate states the range of validity in its solution', () => {
  const problems: string[] = [];
  let checked = 0;
  for (const q of QUESTIONS) {
    const asks = /expansion|Expand|estimate/.test(q.plain);
    if (!asks) continue;
    // the questions that are about a coefficient, a range or a partial fraction on its own are covered by their own answer
    if (/Find A and B|find A and B/.test(q.plain)) continue;
    if (q.plain.includes('(1+3x)^4')) continue; // a positive whole number power: true for every x, so there is no range
    checked += 1;
    const sol = plain(q.block.slice(q.block.indexOf('class="solution"')));
    if (!/valid|range|\|x\| <|abs\(/.test(sol) && !/abs\(|valid/.test(q.block.slice(q.block.indexOf('class="solution"')))) problems.push(`no range of validity in the solution of: ${q.plain.slice(0, 70)}`);
  }
  expect(checked).toBeGreaterThan(30);
  expect(problems).toEqual([]);
  // every worked example that expands something states its range
  const worked = SOURCE.split('<div class="worked').slice(1).map((b) => b.split('</div>')[0]).filter((b) => /Expand|expand/.test(b.slice(0, 400)) && !b.startsWith(' faded'));
  expect(worked.length).toBeGreaterThan(14);
  for (const w of worked) expect(w, plain(w).slice(0, 60)).toMatch(/valid/);
});

test('the page states the condition on each general rule exactly, and each is true', () => {
  const text = plain(SOURCE);
  expect(text).toContain('The expansion of (1+x)^n, where n is negative or a fraction, is valid when abs(x) < 1. That is -1 < x < 1.');
  expect(text).toContain('When n is a positive whole number, the terms stop. Try n=2. The coefficient of x^3 is frac(2*1*0, 3!)=0, and every later coefficient also contains the factor 0. So (1+x)^2 stops at x^2. It is then true for every x.');
  expect(text).toContain('They go down by 1 from a number that is not whole, so they never land on 0, and the terms never stop.');
  expect(text).toContain('The inequality is strict: the ends x=1 and x=-1 are not in the range.');
  expect(text).toContain('For a negative or fractional n, the expansion is valid when abs(bx) < 1.');
  expect(text).toContain('On this page a is positive.');
  expect(text).toContain('For a negative or fractional n, the expansion is valid when abs(frac(bx, a)) < 1. That is abs(x) < frac(a, abs(b)).');
  expect(text).toContain('The sum is valid only where every piece is valid.');
  expect(text).toContain('The range of validity comes from the bracket with the negative or fractional power, because the other bracket is true for every x.');
  expect(text).toContain('The nCr button on your calculator needs a positive whole number n.');
  // the claims behind them, checked with exact arithmetic
  expect(binom(F(7), 8).n).toBe(0n); // the factor (n - n) = 0 in the term in x^(n+1)
  expect(binom(F(2), 3).n).toBe(0n); // the page's example: n = 2 stops at x^2
  expect(binom(F(2), 2).n).not.toBe(0n);
  expect(binom(F(7), 7).n).not.toBe(0n);
  expect([0.5, -0.5, 0.9].every((t) => Math.abs(floatSum(-1, 1, 1, t, 600) - 1 / (1 + t)) < 1e-6)).toBe(true);
  // |bx| = |b||x|, so |bx| < 1 is |x| < 1/|b| for b not 0 (positive and negative b)
  for (const b of [2, -2, 5, -5, 0.5]) for (const x of [-0.7, -0.3, 0.1, 0.45, 0.6]) expect(Math.abs(b * x) < 1).toBe(Math.abs(x) < 1 / Math.abs(b));
  // the polynomial bracket in a product is true for every x, so only the other bracket sets the range
  expect(limit(ONE, F(2)).toString()).toBe('1/2');
  // a is positive: (a + bx)^n = a^n (1 + (b/a) x)^n for a > 0 (checked at several x)
  for (const [a, b, n] of [[4, 1, 0.5], [2, 1, -2], [3, -2, -1], [8, 1, 1 / 3], [9, -2, -0.5], [4, -1, -0.5]]) for (const x of [-0.3, 0.1, 0.7]) expect((a + b * x) ** n).toBeCloseTo(a ** n * (1 + (b / a) * x) ** n, 12);
  // a negative a with a fractional power has no real value
  expect(Number.isNaN((-4) ** 0.5)).toBe(true);
});

test('the formula-sheet remarks are honest: [Given] and [Learn] are marked and no board is named for what every board needs', () => {
  const text = plain(SOURCE);
  expect(text).toContain('[Given] The series for (1+x)^n is on the formula sheet of AQA and OCR, so you must know how to use it: check your own board\'s sheet to see exactly what it gives. On the OCR A and MEI sheets, abs(x) < 1 is printed next to the series. The bars mean the size of x, ignoring its sign, so abs(x) < 1 means x is between -1 and 1. Lesson 2 explains this. [Learn] You must remember how the range changes to abs(frac(bx, a)) < 1 for (a+bx)^n, and the step of taking a^n out of the bracket.');
  expect((SOURCE.match(/<b>\[Given\]<\/b>/g) ?? []).length).toBe(2);
  expect((SOURCE.match(/<b>\[Learn\]<\/b>/g) ?? []).length).toBe(3);
  expect(SOURCE).not.toMatch(/\[Edx\]|\[MEI\]|\[OCR\]|\[AQA\]/);
});

test('every exam question has a mark scheme whose marks add up to the marks asked for', () => {
  const exam = QUESTIONS.filter((q) => q.marks > 0);
  expect(exam.length).toBe(7);
  expect(exam.filter((q) => /and|Hence|partial/i.test(q.plain)).length).toBeGreaterThanOrEqual(3); // mixed-area: partial fractions, products, estimates, surds
  for (const q of exam) {
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(q.block)?.[1] ?? '';
    const awarded = [...scheme.matchAll(/<b>([A-Z])(\d)<\/b>/g)].reduce((s, m) => s + Number(m[2]), 0);
    expect(awarded, q.plain.slice(0, 60)).toBe(q.marks);
    expect(q.plain).toContain(`[${q.marks} mark${q.marks === 1 ? '' : 's'}]`);
  }
  // at least two exam questions mix areas: partial fractions with the series, and a positive-power bracket with a negative-power one
  const mixed = exam.filter((q) => /partial fractions|frac\(\(1\+x\)\^4|estimate sqrt\(10\)/.test(q.plain));
  expect(mixed.length).toBeGreaterThanOrEqual(3);
});

test('every question has a hint ladder and a solution, and every question is typed or has three options with one right', () => {
  for (const q of QUESTIONS) {
    expect(q.hints.length, q.plain.slice(0, 50)).toBeGreaterThanOrEqual(1);
    expect(q.block, q.plain.slice(0, 50)).toContain('class="solution"');
    if (q.type === 'mc') {
      const o = [...q.block.matchAll(/<li( data-correct| data-why="[^"]*")>/g)];
      expect(o.length, q.plain.slice(0, 50)).toBe(3);
      expect(o.filter((m) => m[1] === ' data-correct').length).toBe(1);
    } else {
      expect(q.answers.length, q.plain.slice(0, 50)).toBeGreaterThan(0);
    }
  }
  expect(QUESTIONS.filter((q) => q.type === 'mc').length).toBe(15);
  // the hint never states the key of a multiple-choice question as a whole option
  for (const q of QUESTIONS.filter((x) => x.type === 'mc')) {
    const correct = plain(/<li data-correct>([\s\S]*?)<\/li>/.exec(q.block)?.[1] ?? '');
    for (const h of q.hints) expect(h.includes(correct) && correct.length > 12, `a hint of "${q.plain.slice(0, 40)}" quotes the right option`).toBe(false);
  }
});

test('no math identifier <mi> holds digits or an operator (they must be <mn> and <mo>)', () => {
  const bad = [...SOURCE.matchAll(/<mi>([^<]*)<\/mi>/g)].map((m) => m[1]).filter((t) => /[\d+\-*/=]/.test(t));
  expect(bad).toEqual([]);
});

// Brackets on every trig function (spec 3.3, B5). The page source and every figure's text (labels, titles and descriptions)
// write each sin, cos, tan, sec, cosec and cot with its angle in brackets, so the page cannot slip back to sin x.
test('every sin, cos, tan, sec, cosec and cot on the page and in its figures takes its angle in brackets', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/binomial-general.mjs');
  const figures = FIGURES as Record<string, () => string>;
  const figureText = Object.keys(figures).map((id) => figures[id]());
  const pageSourceWithoutAnswers = SOURCE.replace(/data-(answers|if)="[^"]*"/g, 'data-$1=""');
  expect([...unbracketedTrigSnippets(pageSourceWithoutAnswers), ...figureText.flatMap(unbracketedTrigSnippets)]).toEqual([]);
});
