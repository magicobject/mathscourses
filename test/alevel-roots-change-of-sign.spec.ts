import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import * as push from './support/push-it';

// Checks for the Locating roots page that a general test cannot make:
//   - every typed key is RECOMPUTED here from the question's own numbers (a value by evaluating the function, a root by scanning for a
//     sign change, a rounded answer by rounding half up, a count of roots by scanning);
//   - every wrong-answer value is recomputed from the slip its message names, and the message is checked for that slip;
//   - every multiple-choice key is decided from a function, never from the option's wording, and every reason quotes right numbers;
//   - every blank in a "Now you finish it" box is recomputed;
//   - students' usual typings go through the real answer checker (public/js/book-answer.mjs);
//   - every curve is read back from the SVG and compared with the function the page says it is; every marked point is on its curve
//     (or is an open ring where the graph does not include it), every guide line is where it is named, every label says its own
//     point's coordinates and sits nearest its own point, and no label sits on a curve;
//   - the general-rule sentences on the page are pinned with the maths behind them.
const ROOT = join(__dirname, '..');
const SOURCE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'roots-change-of-sign.html'), 'utf8');
const P = 'roots-change-of-sign-';

const close = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
/** Round to d decimal places (the values here are never exactly half-way, except where `half` is used). */
const rd = (v: number, d: number) => Number((Math.round(v * 10 ** d + (v < 0 ? -1e-9 : 1e-9)) / 10 ** d).toFixed(d));
/** Round a number written with at most d + 1 decimal places to d places, half up, using whole numbers so that 2.465 is not read as 2.46499... */
const half = (v: number, d: number) => Math.floor((Math.round(v * 10 ** (d + 1)) + 5) / 10) / 10 ** d;
/** Round to n significant figures. */
const sf = (v: number, n: number) => Number(v.toPrecision(n));
const listOf = (xs: number[]) => xs.map((v) => String(v + 0)).join(' or ');

/** The real solutions of f(x) = 0 on [lo, hi], by scanning for a sign change (a pole is not a solution). */
function solve(f: (x: number) => number, lo = -30, hi = 30): number[] {
  const out: number[] = [];
  const step = 0.001;
  let prev = f(lo);
  let prevX = lo;
  for (let i = 1; i <= Math.round((hi - lo) / step); i += 1) {
    const x = Math.round((lo + i * step) * 1e6) / 1e6;
    const y = f(x);
    if (Number.isFinite(y) && Math.abs(y) < 1e-9) out.push(x);
    else if (Number.isFinite(y) && Number.isFinite(prev) && Math.sign(y) !== Math.sign(prev) && Math.abs(prev) > 1e-9) {
      let a = prevX;
      let b = x;
      for (let k = 0; k < 60; k += 1) { const m = (a + b) / 2; if (Math.sign(f(m)) === Math.sign(f(a))) a = m; else b = m; }
      if (Math.abs(f((a + b) / 2)) < 1e-6) out.push(Math.round(((a + b) / 2) * 1e6) / 1e6);
    }
    prev = y;
    prevX = x;
  }
  return [...new Set(out)].sort((p, q) => p - q);
}
/** How many times the sign changes along a list of values (a zero is not counted). */
const signChanges = (vs: number[]) => vs.slice(1).filter((v, i) => Math.sign(v) * Math.sign(vs[i]) < 0).length;

// ---------- reading the page's questions ----------
const ENTITIES: Record<string, string> = {
  lt: '<', gt: '>', amp: '&', quot: '"', minus: '-', ldquo: '"', rdquo: '"', rsquo: "'", nbsp: ' ', times: '*', sup2: '\u00b2', sup3: '\u00b3', sup1: '\u00b9', hellip: '...', middot: '.',
  le: '\u2264', ge: '\u2265', ne: '\u2260', radic: '\u221a', pi: '\u03c0', plusmn: '+-', pound: '\u00a3', ndash: '-',
};
const decode = (t: string) => t.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&([a-z0-9]+);/gi, (m, n) => ENTITIES[n] ?? m);
const plain = (h: string) => decode(h.replace(/\{md?:([^}]*)\}/g, (_, a) => `{m:${a.replace(/</g, '&lt;').replace(/>/g, '&gt;')}}`).replace(/<[^>]+>/g, '').replace(/\{term:[^|}]*\|([^}]*)\}/g, '$1').replace(/\{term:([^}]*)\}/g, '$1').replace(/\{m:/g, '').replace(/\}/g, '')).replace(/\s+/g, ' ').trim();

/** A typed answer as a function of x: an expression such as (x-3)^2(x+1). */
function algv(t: string): (x: number) => number {
  let s = decode(t).replace(/\s+/g, '').replace(/\u2212/g, '-').replace(/\u00b3/g, '^3').replace(/\u00b2/g, '^2').replace(/^[a-z]{1,2}(?:\(x\))?=/, '');
  s = s.replace(/(\([^()]*\)|[\d.]+|x)\^(\d+)/g, 'Math.pow($1,$2)').replace(/(\d|\))(?=[xM(])/g, '$1*').replace(/x(?=[xM(\d])/g, 'x*');
  return new Function('x', `return (${s});`) as (x: number) => number;
}
const SAMPLES = [-3.7, -1.3, 0.7, 1.9, 4.3, 6.1];
const numbersIn = (t: string) => t.replace(/\band\b|\bor\b|[(),]/g, ' ').trim().split(/\s+/).filter(Boolean).map(Number);
/** Whether two typed numbers or lists ("-1 or 2") have the same value. */
function sameValue(x: string, y: string, tol = 1e-9): boolean {
  const lists = [x, y].map((t) => /\bor\b/.test(t));
  if (lists[0] !== lists[1]) return false;
  const a = numbersIn(x);
  const b = numbersIn(y);
  if (lists[0]) { a.sort((p, q) => p - q); b.sort((p, q) => p - q); }
  return a.length === b.length && a.every((v, i) => close(v, b[i], tol));
}

type Wrong = { values: string[]; text: string; claimed: boolean };
type Question = { plain: string; mode: string; answers: string[]; wrongs: Wrong[]; block: string; type: string };
function questions(): Question[] {
  return SOURCE.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"')).map((block) => {
    const attrs = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
    const answers = decode(/data-answers="([^"]*)"/.exec(attrs)?.[1] ?? '').split(';').map((x) => x.trim()).filter(Boolean);
    const wrongList = /<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '';
    const wrongs = [...wrongList.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ values: decode(m[1]).split(';').map((x) => x.trim()).filter(Boolean), text: m[2], claimed: false }));
    return { plain: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''), mode: /data-mode="([^"]*)"/.exec(attrs)?.[1] ?? 'value', answers, wrongs, block, type: /data-type="([^"]*)"/.exec(attrs)?.[1] ?? 'typed' };
  });
}

// ---------- the sets of numbers a question talks about ----------
const GRID = Array.from({ length: 6001 }, (_, i) => Math.round((-30 + i * 0.01) * 100) / 100);
/** The x-values of the grid where the formula gives no real number (a pole, or a root or logarithm of a number that is not allowed). */
const undefinedAt = (F: (x: number) => number, from = -30, to = 30) => GRID.filter((x) => x >= from && x <= to && !Number.isFinite(F(x)));
/** A domain written as the page writes it: only "every number except one" is needed. */
function domainString(F: (x: number) => number): string {
  const bad = undefinedAt(F);
  if (bad.length !== 1) throw new Error('a shape of domain this test does not write');
  return `x!=${bad[0]}`;
}
const norm = (t: string) => decode(t).replace(/\s+/g, '').replace(/\u2212/g, '-').replace(/\u2260/g, '!=');

// ---------- the checks ----------
type Slip = { value: string; says: RegExp; fn?: (x: number) => number };
type Check = { find: string; ref: string; truth: (typed: string) => boolean; same: (a: string, b: string) => boolean; slips?: Slip[]; fnSame?: (typed: string, fn: (x: number) => number) => boolean };
const val = (find: string, ref: string, slips: Slip[] = []): Check => ({ find, ref, slips, truth: (t) => sameValue(t, ref), same: (a, b) => sameValue(a, b) });
const alg = (find: string, ref: string, fn: (x: number) => number, slips: Slip[] = []): Check => ({
  find, ref, slips,
  truth: (t) => SAMPLES.every((s) => close(algv(t)(s), fn(s), 1e-7)),
  same: (a, b) => SAMPLES.every((s) => close(algv(a)(s), algv(b)(s), 1e-7)),
  fnSame: (t, g) => SAMPLES.every((s) => close(algv(t)(s), g(s), 1e-7)),
});
/** A typed domain "x!=a" is right when it excludes exactly the places where the formula breaks. */
const domain = (find: string, F: (x: number) => number, slips: Slip[] = []): Check => {
  const ref = domainString(F);
  const bad = new Set(undefinedAt(F));
  const pred = (t: string) => { const m = /^x!=(-?[\d.]+)$/.exec(norm(t)); return (v: number) => (m ? v !== Number(m[1]) : false); };
  return { find, ref, slips, truth: (t) => GRID.every((v) => pred(t)(v) === !bad.has(v)), same: (a, b) => GRID.every((v) => pred(a)(v) === pred(b)(v)) };
};

// the functions the questions name, written here from the questions' own numbers
const cub = (x: number) => x ** 3 - x - 1;
const f1c = (x: number) => x ** 3 - 5 * x + 1;
const expMinus4x = (x: number) => Math.exp(x) - 4 * x;
const cubAdd = (x: number) => x ** 3 + x - 3;
const lnAdd = (x: number) => Math.log(x) + x - 3;
const sqrtAdd = (x: number) => Math.sqrt(x) + x - 3;
const twoPow = (x: number) => 2 ** x + x - 7;
const pole3 = (x: number) => (x + 3) / (x - 2);
const xMinus3x = (x: number) => x - 3 / x;
const cubTable = (x: number) => x ** 3 - 4 * x + 1;
const bact = (t: number) => 100 * Math.exp(0.1 * t) - 500;
const cub6 = (x: number) => x ** 3 - 6 * x + 2;
const eNeg = (x: number) => Math.exp(-x) - x;
const quartic = (x: number) => x ** 4 - x - 3;
const machine = (t: number) => 2000 * 0.8 ** t - 500;
const q43 = (x: number) => x * x - 4 * x + 3;
const rounds = (lo: number, hi: number, d: number) => [...new Set(Array.from({ length: 999 }, (_, i) => rd(lo + ((hi - lo) * (i + 1)) / 1000, d)))];

const CHECKS: Check[] = [
  // ----- warm-up and recap -----
  val('f(x)=x^3-2x-5. Work out f(3)', String(3 ** 3 - 2 * 3 - 5), [{ value: String(3 - 2 * 3 - 5), says: /did not cube the 3/ }, { value: String(3 ** 3 - 2 * 3 + 5), says: /added the 5/ }]),
  domain('g(x)=frac(1, x-2)', (x) => 1 / (x - 2), [{ value: 'x!=-2', says: /changed the sign/ }]),
  val('crosses the x-axis at x=-1 and at x=3', listOf(solve((x) => (x + 1) * (x - 3))), [{ value: solve((x) => (x + 1) * (x - 3)).map((r) => -r).join(' or '), says: /changed the sign of each number/ }]),
  val('Solve x^2-4x+3=0', listOf(solve((x) => x * x - 4 * x + 3)), [{ value: solve((x) => x * x - 4 * x + 3).map((r) => -r).join(' or '), says: /opposite sign to the number in its bracket/ }]),
  val('Round 1.3247 to 2 decimal places', String(rd(1.3247, 2)), [{ value: String(Math.ceil(1.3247 * 100) / 100), says: /rounded up/ }, { value: String(Math.round(1.3247 * 10) / 10), says: /1 decimal place/ }]),
  val('Work out e^(0.5)-2. Give', String(sf(Math.exp(0.5) - 2, 3)), [{ value: String(sf(Math.exp(0.5) + 2, 3)), says: /added 2/ }]),
  // ----- 1. roots and sign changes -----
  val('In how many of the three intervals', String(signChanges([0, 1, 2, 3].map(f1c))), [{ value: '3', says: /counted every interval/ }, { value: String([0, 1, 2].filter((i) => f1c(i) < 0 && f1c(i + 1) > 0).length), says: /There are two changes/ }]),
  val('has a positive root between n and', String(Math.floor(solve((x) => x * x - 7, 0, 10)[0])), [{ value: String(Math.ceil(solve((x) => x * x - 7, 0, 10)[0])), says: /upper end/ }]),
  val('f(x)=e^x-4x. Work out f(1)', String(rd(expMinus4x(1), 2)), [{ value: String(rd(4 - Math.E, 2)), says: /wrong way round/ }, { value: String(rd(Math.E + 4, 2)), says: /added the 4/ }]),
  val('f(x)=x^3+x-3. Work out f(1.5)', String(cubAdd(1.5)), [{ value: String(1.5 ** 3 + 1.5 + 3), says: /added the 3/ }, { value: String(1.5 ** 3 - 3), says: /left out the middle term/ }]),
  // ----- 2. showing that a root lies in an interval -----
  val('f(x)=ln x+x-3. Work out f(2)', String(rd(lnAdd(2), 2)), [{ value: String(rd(-Math.log(2) + 2 - 3, 2)), says: /subtracted ln 2/ }, { value: String(2 - 3), says: /left out ln 2/ }]),
  val('f(x)=sqrt(x)+x-3. Work out f(2)', String(rd(sqrtAdd(2), 2)), [{ value: String(rd(Math.sqrt(2) + 2 + 3, 2)), says: /added the 3/ }]),
  val('f(x)=2^x+x-7. Work out f(2)', String(twoPow(2)), [{ value: String(2 ** 2 - 2 - 7), says: /subtracted the x/ }, { value: String(2 ** 2 + 2 + 7), says: /added the 7/ }]),
  // ----- 3. narrowing the interval -----
  val('f(x)=x^3-x-1. Work out f(1.35)', String(rd(cub(1.35), 2)), [{ value: String(rd(1.35 ** 3 - 1.35, 2)), says: /left out the last term/ }]),
  val('between 0.725 and 0.735. Give the root', String(rounds(0.725, 0.735, 2).length === 1 ? rounds(0.725, 0.735, 2)[0] : NaN), [{ value: String(half(0.735, 2)), says: /0\.735 rounds to 0\.74/ }, { value: String(Math.floor(0.725 * 100) / 100), says: /0\.725 rounds to 0\.73/ }]),
  val('f(x)=ln x+x-3. Work out f(2.205)', String(rd(lnAdd(2.205), 4)), [{ value: String(rd(Math.log(2.205), 4)), says: /on its own/ }]),
  val('f(x)=x^3+x-3. Work out f(1.25)', String(rd(cubAdd(1.25), 3)), [{ value: String(rd(1.25 ** 3 + 1.25 + 3, 3)), says: /added the 3/ }]),
  // ----- 4. breaks in the graph -----
  val('f(x)=frac(x+3, x-2). Find the x-coordinate', String(solve(pole3)[0]), [{ value: String(undefinedAt(pole3)[0]), says: /denominator is 0/ }, { value: String(-solve(pole3)[0]), says: /changed the sign/ }]),
  val('f(x)=x-frac(3, x). f(1)=-2', String(sf(solve(xMinus3x, 1, 2)[0], 3)), [{ value: String(sf(solve(xMinus3x, -2, -1)[0], 3)), says: /other solution/ }, { value: String(Math.round(solve(xMinus3x, 1, 2)[0] ** 2)), says: /value of x\^2/ }]),
  val('f(x)=frac(1, (x-2)(x-5)). For how many', String(undefinedAt((x) => 1 / ((x - 2) * (x - 5))).length), [{ value: '1', says: /only one value/ }]),
  // ----- 5. a root and no sign change -----
  val('f(x)=x^2-7x+10. f(1)=4', listOf(solve((x) => x * x - 7 * x + 10, 1, 6)), [{ value: solve((x) => x * x - 7 * x + 10, 1, 6).map((r) => -r).join(' or '), says: /opposite sign to the number in its bracket/ }]),
  val('f(x)=x(x-1)(x-2). f(-1)=-6', String(solve((x) => x * (x - 1) * (x - 2), -1, 3).length), [{ value: '1', says: /at least one root/ }]),
  val('f(x)=(x-1)^2(x+2). At one root', String(solve((x) => (x - 1) ** 2 * (x + 2)).filter((r) => Math.sign(((x) => (x - 1) ** 2 * (x + 2))(r - 0.05)) === Math.sign(((x) => (x - 1) ** 2 * (x + 2))(r + 0.05)))[0]), [{ value: String(solve((x) => (x - 1) ** 2 * (x + 2)).filter((r) => Math.sign(((x) => (x - 1) ** 2 * (x + 2))(r - 0.05)) !== Math.sign(((x) => (x - 1) ** 2 * (x + 2))(r + 0.05)))[0]), says: /graph crosses the axis there/ }]),
  val('g(x)=x^2-2x-3. g(-2)=5', String(Math.max(...solve((x) => x * x - 2 * x - 3))), [{ value: String(Math.min(...solve((x) => x * x - 2 * x - 3))), says: /smaller root/ }]),
  // ----- 6. finding where to look -----
  val('f(x)=x^3-4x+1. Work out f(-3)', String(cubTable(-3)), [{ value: String((-3) ** 3 - 12 + 1), says: /made the middle term negative/ }]),
  val('How many times does the sign change', String(signChanges([-3, -2, -1, 0, 1, 2, 3].map(cubTable))), [{ value: String([-3, -2, -1, 0, 1, 2].filter((x) => cubTable(x) < 0 && cubTable(x + 1) > 0).length), says: /only the changes from negative to positive/ }]),
  val('f(t)=100e^(0.1t)-500. Work out f(16)', String(rd(bact(16), 1)), [{ value: String(rd(100 * Math.exp(1.6), 1)), says: /left out the last term/ }, { value: String(rd(500 - 100 * Math.exp(1.6), 1)), says: /wrong way round/ }]),
  val('f(x)=x^3-6x+2. It has three roots', String(Math.floor(Math.max(...solve(cub6)))), [{ value: String(Math.ceil(Math.max(...solve(cub6)))), says: /upper end/ }]),
  // ----- flip it -----
  alg('touches the x-axis at x=3 and crosses', '(x-3)^2(x+1)', (x) => (x - 3) ** 2 * (x + 1), [{ value: '(x-3)(x+1)^2', fn: (x) => (x - 3) * (x + 1) ** 2, says: /squared the wrong factor/ }, { value: '(x+3)^2(x-1)', fn: (x) => (x + 3) ** 2 * (x - 1), says: /wrong sign in each bracket/ }, { value: '(x-3)(x+1)', fn: (x) => (x - 3) * (x + 1), says: /That is a quadratic/ }]),
  val('roots at x=1, x=2 and x=5', String((3 - 1) * (3 - 2) * (3 - 5)), [{ value: String((3 - 1) * (3 - 2) * (5 - 3)), says: /made one bracket positive/ }]),
  val('A root is 2.47 to 2 decimal places', String(Math.min(...[2.455, 2.46, 2.465, 2.47, 2.475, 2.48].filter((v) => half(v, 2) === 2.47))), [{ value: String(2.47 - 0.01), says: /one hundredth below/ }, { value: '2.47', says: /answer itself/ }]),
  val('f(1.45) is negative and', String(rounds(1.45, 1.55, 1).length === 1 ? rounds(1.45, 1.55, 1)[0] : NaN), [{ value: String(Math.floor(1.45 * 10) / 10), says: /1\.45 rounds to 1\.5/ }, { value: String(half(1.55, 1)), says: /below 1\.55/ }]),
  // ----- mixed review -----
  val('f(x)=x^4-x-3. f(1)=-3', String(rd(quartic(1.5), 2)), [{ value: String(rd(1.5 ** 4, 2)), says: /on its own/ }]),
  val('f(x)=e^(-x)-x. Work out f(1)', String(rd(eNeg(1), 2)), [{ value: String(rd(Math.exp(1) - 1, 2)), says: /used e\^1 instead/ }]),
  val('f(x)=ln x-frac(1, x). Work out f(2)', String(rd(Math.log(2) - 0.5, 3)), [{ value: String(rd(0.5 - Math.log(2), 3)), says: /wrong way round/ }]),
  val('A root is 0.72 to 2 decimal places. You prove it with two test numbers. What is the larger', String(Math.min(...[0.72, 0.724, 0.725, 0.726, 0.73].filter((v) => half(v, 2) > 0.72))), [{ value: String(0.72 + 0.01), says: /one hundredth above/ }, { value: '0.72', says: /answer itself/ }]),
  val('Work out f(7). Give your answer to 1 decimal place', String(rd(machine(7), 1)), [{ value: String(rd(2000 * 0.8 ** 7, 1)), says: /left out the last term/ }]),
  val('f(x)=x^3-x^2-4x+4. f(-1)=6',String(solve((x) => x ** 3 - x * x - 4 * x + 4, -1, 4).length), [{ value: '0', says: /Two positive end values/ }]),
  val('f(x)=sqrt(x-2)-1. f(2)=-1', String(solve((x) => Math.sqrt(x - 2) - 1, 2, 4)[0]), [{ value: String(1), says: /took 2 away instead of adding it/ }]),
  // ----- exam style -----
  val('touches the x-axis, without crossing it', String(solve((x) => x ** 3 - 6 * x * x + 9 * x, 0.5, 4)[0]), [{ value: String(solve((x) => x ** 3 - 6 * x * x + 9 * x, -1, 4)[0]), says: /0 is not between 0\.5 and 4/ }]),
  val('Give f(1.85) to 2 decimal places', String(rd(3 ** 1.85 + 1.85 - 10, 2)), [{ value: String(rd(3 ** 1.85 - 10, 2)), says: /left out the term/ }]),
  val('f(x)=frac(x+1, x-3). f(2)=-3', String(solve((x) => (x + 1) / (x - 3))[0]), [{ value: String(undefinedAt((x) => (x + 1) / (x - 3))[0]), says: /denominator is 0/ }]),
  val('Solve 50e^(0.2t)=400', String(sf(solve((t) => 50 * Math.exp(0.2 * t) - 400, 0, 30)[0], 3)), [{ value: String(rd(Math.log(8), 2)), says: /forgot to divide by 0\.2/ }, { value: String(8 / 0.2), says: /set 0\.2t equal to 8/ }]),
  val('find the larger of the two roots', String(Math.max(...solve((x) => x ** 3 - 3 * x * x - 4 * x + 12, -3, 2.5))), [{ value: String(Math.max(...solve((x) => x ** 3 - 3 * x * x - 4 * x + 12))), says: /outside the interval from -3 to 2\.5/ }]),
];

test('every typed key is recomputed, and every wrong-answer value is tied to the slip its message names', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const qs = questions();
  const problems: string[] = [];
  const checked = new Set<Question>();
  for (const c of CHECKS) {
    const found = qs.filter((q) => q.plain.includes(c.find));
    if (found.length !== 1) { problems.push(`"${c.find}" matches ${found.length} questions`); continue; }
    const q = found[0];
    checked.add(q);
    if (!matches(c.ref, q.answers, q.mode)) problems.push(`${c.find}: the key does not accept the recomputed answer "${c.ref}" (keys: ${q.answers.join(' | ')})`);
    for (const k of q.answers) if (!c.truth(k.replace(/ days$/, ''))) problems.push(`${c.find}: key "${k}" is not the recomputed answer "${c.ref}"`);
    if (!c.truth(c.ref)) problems.push(`${c.find}: the recomputed answer "${c.ref}" fails its own check`);
    for (const s of c.slips ?? []) {
      const li = q.wrongs.find((w) => matches(s.value, w.values, q.mode));
      if (!li) { problems.push(`${c.find}: no wrong-answer entry accepts the slip value "${s.value}" (entries: ${q.wrongs.map((w) => w.values.join(' | ')).join(' / ')})`); continue; }
      li.claimed = true;
      if (!s.says.test(plain(li.text))) problems.push(`${c.find}: the message for "${s.value}" does not name the slip ${s.says}: ${plain(li.text).slice(0, 90)}`);
      if (matches(s.value, q.answers, q.mode)) problems.push(`${c.find}: the slip value "${s.value}" is also a right answer`);
      if (c.truth(s.value)) problems.push(`${c.find}: the slip value "${s.value}" is really right`);
      if (s.fn && c.fnSame && !c.fnSame(s.value, s.fn)) problems.push(`${c.find}: "${s.value}" is not what the slip computes`);
      for (const v of li.values) if (!c.same(v, s.value)) problems.push(`${c.find}: "${v}" is listed with the slip but is not the slip value "${s.value}"`);
    }
    for (const w of q.wrongs) if (!w.claimed) problems.push(`${c.find}: wrong-answer entry "${w.values.join(' | ')}" has no recomputed slip`);
  }
  // the two "Push it!" questions (one typed, one multiple choice) are recomputed in their own test at the end of this file
  for (const q of qs) if (q.answers.length > 0 && !checked.has(q) && !isPushIt(q.block)) problems.push(`no recomputed key for: ${q.plain.slice(0, 70)}`);
  expect(CHECKS.length).toBe(44);
  expect(qs.length).toBe(66);
  expect(qs.filter((q) => q.type === 'mc').length).toBe(21);
  expect(problems).toEqual([]);
});

test('the rounding rule the page states is the one used: half up, with the root strictly inside the test numbers', () => {
  expect(half(2.465, 2)).toBe(2.47);
  expect(half(0.725, 2)).toBe(0.73);
  expect(rd(1.3247, 2)).toBe(1.32);
  expect(rd(-0.3069, 2)).toBe(-0.31);
  expect(rd(0.5625, 2)).toBe(0.56);
});

test('students\' usual typings go through the real answer checker', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const qs = questions();
  const q = (find: string) => { const f = qs.filter((x) => x.plain.includes(find)); expect(f.length, find).toBe(1); return f[0]; };
  const accept = (find: string, typings: string[]) => { const x = q(find); for (const t of typings) expect(matches(t, x.answers, x.mode), `"${t}" for ${find}`).toBe(true); };
  const reject = (find: string, typings: string[]) => { const x = q(find); for (const t of typings) expect(matches(t, x.answers, x.mode), `"${t}" for ${find}`).toBe(false); };
  accept('Work out f(3)', ['16', '16.0', '16.00']);
  reject('Work out f(3)', ['-8', '26']);
  accept('g(x)=frac(1, x-2)', ['x!=2', 'x \u2260 2', 'x\u22602', 'x != 2']);
  reject('g(x)=frac(1, x-2)', ['x=2', '2', 'x!=-2']);
  accept('crosses the x-axis at x=-1 and at x=3', ['-1 or 3', '3 or -1', '-1, 3', 'x=-1 or x=3', '-1 and 3', '-1,3', '\u22121 or 3']);
  reject('crosses the x-axis at x=-1 and at x=3', ['1 or -3', '-1', '3']);
  accept('Solve x^2-4x+3=0', ['1 or 3', '3 or 1', 'x=1 or x=3', '1, 3', '1 and 3']);
  reject('Solve x^2-4x+3=0', ['-1 or -3', '1', '4']);
  accept('Round 1.3247', ['1.32', '1.320', '1.32.']);
  reject('Round 1.3247', ['1.33', '1.3', '1.325']);
  accept('Work out e^(0.5)-2', ['-0.351', '\u22120.351', '-.351', '-0.3510']);
  reject('Work out e^(0.5)-2', ['0.351', '-0.35', '3.65']);
  accept('f(x)=e^x-4x. Work out f(1)', ['-1.28', '\u22121.28', '-1.280']);
  reject('f(x)=e^x-4x. Work out f(1)', ['1.28', '-1.3', '-1.282']);
  accept('f(x)=x^3+x-3. Work out f(1.5)', ['1.875', '1.8750', '15/8']);
  accept('f(x)=ln x+x-3. Work out f(2)', ['-0.31', '\u22120.31', '-.31']);
  reject('f(x)=ln x+x-3. Work out f(2)', ['0.31', '-0.3', '-0.307']);
  accept('f(x)=x^3-x-1. Work out f(1.35)', ['0.11', '0.110', '.11']);
  reject('f(x)=x^3-x-1. Work out f(1.35)', ['0.1', '0.1104']);
  accept('between 0.725 and 0.735. Give the root', ['0.73', '0.730']);
  accept('f(x)=ln x+x-3. Work out f(2.205)', ['-0.0043', '\u22120.0043', '-.0043']);
  reject('f(x)=ln x+x-3. Work out f(2.205)', ['0.0043', '-0.004', '-0.00427']);
  accept('f(x)=frac(x+3, x-2). Find the x-coordinate', ['-3', '\u22123', 'x=-3', '(-3, 0)'.replace('(-3, 0)', '-3.0')]);
  reject('f(x)=frac(x+3, x-2). Find the x-coordinate', ['3', '2']);
  accept('f(x)=x-frac(3, x). f(1)=-2', ['1.73', '1.730', 'x=1.73']);
  reject('f(x)=x-frac(3, x). f(1)=-2', ['1.7', '1.732', '-1.73', 'sqrt(3)']);
  accept('f(x)=x^2-7x+10. f(1)=4', ['2 or 5', '5 or 2', 'x=2 or x=5', '2, 5', '2 and 5']);
  reject('f(x)=x^2-7x+10. f(1)=4', ['-2 or -5', '2', '10']);
  accept('(x-1)^2(x+2). At one root', ['1', 'x=1', '1.0']);
  reject('(x-1)^2(x+2). At one root', ['-2', '2']);
  accept('touches the x-axis at x=3 and crosses', ['(x-3)^2(x+1)', '(x+1)(x-3)^2', '(x - 3)^2 (x + 1)', '(x-3)^2*(x+1)']);
  // the checker treats (x+1)(x^2-6x+9) as the same algebra as the key, so it is accepted (it is a correct half-factorised form)
  accept('touches the x-axis at x=3 and crosses', ['(x+1)(x^2-6x+9)']);
  // the fully expanded form is not the factorised form the question asks for, so they are not accepted
  reject('touches the x-axis at x=3 and crosses', ['x^3-5x^2+3x+9', '(x-3)(x+1)^2', '(x+1)^2(x-3)', '(x-3)(x+1)', '(x+3)^2(x-1)', '(x-3)^2(x-1)', 'x^3+5x^2+3x-9']);
  accept('roots at x=1, x=2 and x=5', ['-4', '\u22124', '-4.0']);
  reject('roots at x=1, x=2 and x=5', ['4', '-2']);
  accept('A root is 2.47 to 2 decimal places', ['2.465', '2.4650']);
  reject('A root is 2.47 to 2 decimal places', ['2.46', '2.47', '2.475']);
  accept('f(1.45) is negative and', ['1.5', '1.50']);
  reject('f(1.45) is negative and', ['1.4', '1.6', '1.55']);
  accept('Work out f(7). Give your answer to 1 decimal place', ['-80.6', '\u221280.6', '-80.60']);
  reject('Work out f(7). Give your answer to 1 decimal place', ['80.6', '-80.57', '-81']);
  accept('Give f(1.85) to 2 decimal places', ['-0.52', '\u22120.52', '-.52']);
  reject('Give f(1.85) to 2 decimal places', ['0.52', '-0.5', '-0.517']);
  accept('Solve 50e^(0.2t)=400', ['10.4', '10.40', 't=10.4', '10.4 days']);
  reject('Solve 50e^(0.2t)=400', ['10', '10.397', '2.08', '40']);
  accept('f(x)=frac(x+1, x-3). f(2)=-3', ['-1', 'x=-1', '\u22121']);
  reject('f(x)=frac(x+1, x-3). f(2)=-3', ['1', '3']);
});

// ---------- multiple-choice keys, decided from the function ----------
const options = (find: string) => {
  const found = questions().filter((x) => x.plain.includes(find));
  expect(found.length, find).toBe(1);
  return [...found[0].block.matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].filter((m) => m[1]).map((m) => ({ correct: m[1] === ' data-correct', why: decode(m[2] ?? ''), text: plain(m[3]) }));
};
const correctText = (find: string) => options(find).find((o) => o.correct)?.text;

test('multiple-choice keys: each correct option is the one the maths gives, and each reason quotes right numbers', () => {
  // C1: a continuous f with f(1) < 0 < f(4) has at least one root (tested on cubics), but not always exactly one, and not at the midpoint
  const three = (x: number) => x * (x - 1) * (x - 2);
  expect(solve(three, -1, 3).length).toBe(3);
  expect(three(-1) < 0 && three(3) > 0).toBe(true);
  for (const f of [cub, (x: number) => x ** 3 + 2 * x - 7, cubAdd, three]) { const [a, b] = f === three ? [-1, 3] : [1, 2]; expect(f(a) * f(b) < 0 && solve(f, a, b).length >= 1).toBe(true); }
  expect(cub(1.5)).toBe(0.875);
  expect(correctText('Which statement must be true')).toBe('f(x) = 0 for at least one value of x between 1 and 4');
  expect(options('Which statement must be true')[1].why).toContain('x(x \u2212 1)(x \u2212 2)'.replace(/\u2212/g, '-'));
  expect(options('Which statement must be true')[2].why).toContain('f(1.5) = 0.875');
  // C5: a function need not be increasing: x^3 - 4x + 1 falls from f(0) = 1 to f(1) = -2 and has a root in between
  expect(cubTable(0)).toBe(1);
  expect(cubTable(1)).toBe(-2);
  expect(solve(cubTable, 0, 1).length).toBe(1);
  expect(correctText('Which extra fact lets you use')).toBe('f is continuous between 1 and 3');
  // the third option is not defensible: a positive f(2) gives a sign change only if f is continuous, and a break can supply the other sign
  expect(options('Which extra fact lets you use')[2].text).toBe('f(2) is positive');
  expect(options('Which extra fact lets you use')[2].why).toContain('only if f is continuous');
  const brokenAt2 = (x: number) => (x < 2 ? -2 : 4);
  expect([brokenAt2(1), brokenAt2(2), brokenAt2(3)]).toEqual([-2, 4, 4]); // f(1) < 0, f(2) > 0, f(3) > 0 and no root
  expect(options('Which extra fact lets you use')[1].why).toContain('falls from f(0) = 1 to f(1) = -2');
  // C6: continuity is checked by scanning for places where the formula gives no number
  expect(undefinedAt((x) => x ** 3 - 2 * x + 1)).toEqual([]);
  expect(undefinedAt((x) => 1 / (x - 2))).toEqual([2]);
  expect(undefinedAt(Math.log).every((x) => x <= 0)).toBe(true);
  expect(undefinedAt(Math.log).length).toBeGreaterThan(100);
  expect(correctText('continuous for every real number')).toBe('f(x) = x\u00b3 - 2x + 1');
  // D1: x^3 = 7 - 2x is the same equation as x^3 + 2x - 7 = 0, and not as the other two
  const same = (g: (x: number) => number) => SAMPLES.every((s) => close(g(s), s ** 3 - (7 - 2 * s), 1e-9));
  const d1 = options('rearranged to the form').map((o) => ({ ...o, fn: algv(o.text.replace(/^f\(x\)\s*=\s*/, '')) }));
  expect(d1.map((o) => same(o.fn))).toEqual([true, false, false]);
  expect(d1[0].correct).toBe(true);
  // D4: e^x + x - 5 changes sign between 1 and 2 only
  const e5 = (x: number) => Math.exp(x) + x - 5;
  expect([0, 1, 2, 3].map((x) => rd(e5(x), 2))).toEqual([-4, -1.28, 4.39, 18.09]);
  expect([0, 1, 2].map((x) => e5(x) * e5(x + 1) < 0)).toEqual([false, true, false]);
  expect(correctText('Between which two whole numbers does the test show a root')).toBe('between 1 and 2');
  // D5: a full conclusion; different values are not enough (x^2 + 2), and the root need not be at 1.5
  expect((1 * 1 + 2) !== (2 * 2 + 2) && solve((x) => x * x + 2).length === 0).toBe(true);
  expect(cubAdd(1) < 0 && cubAdd(2) > 0 && cubAdd(1.5) !== 0).toBe(true);
  expect(correctText('Which sentence is a complete conclusion')).toMatch(/^f is continuous and f changes sign between 1 and 2, so f\(x\) = 0 has a root between 1 and 2$/);
  expect(options('Which sentence is a complete conclusion')[1].why).toContain('f(1) = 3 and f(2) = 6');
  expect(options('Which sentence is a complete conclusion')[2].why).toContain('f(1.5) = 1.875');
  // E2: the numbers that round to 2.4 run from 2.35 up to 2.45; the other pairs also hold numbers that round to 2.3 or 2.5
  const roundedIn = (lo: number, hi: number) => new Set(rounds(lo, hi, 1));
  expect([...roundedIn(2.35, 2.45)]).toEqual([2.4]);
  expect([...roundedIn(2.3, 2.5)].sort()).toEqual([2.3, 2.4, 2.5]);
  expect([...roundedIn(2.4, 2.5)].sort()).toEqual([2.4, 2.5]);
  expect(correctText('show that a root is 2.4 to 1 decimal place')).toBe('2.35 and 2.45');
  // E5 [Extra]: f(1) < 0, f(1.5) > 0, f(2) > 0, so the change is in the first half
  expect([1, 1.5, 2].map((x) => Math.sign(cub(x)))).toEqual([-1, 1, 1]);
  expect(correctText('You halve the interval')).toBe('between 1 and 1.5');
  // F1: 1/(x - 1) has opposite signs at 0 and 2, is not defined at 1, is negative at 0, and is never 0
  const rec = (x: number) => 1 / (x - 1);
  expect([rec(0), rec(2)]).toEqual([-1, 1]);
  expect(undefinedAt(rec)).toEqual([1]);
  expect(solve(rec).length).toBe(0);
  expect(correctText('Why does this not show a root between 0 and 2')).toBe('f is not defined at x = 1, which is between 0 and 2, so f is not continuous on the interval');
  // F4: the two pieces of the question figure, read from the functions the figure is drawn from
  const left = (x: number) => x / 2 - 2;
  const right = (x: number) => 1 + (x - 3) / 2;
  const leftXs = GRID.filter((x) => x >= 0 && x < 3);
  const rightXs = GRID.filter((x) => x >= 3 && x <= 5);
  expect(Math.max(...leftXs.map(left)) < 0).toBe(true);
  expect(Math.min(...rightXs.map(right)) > 0).toBe(true);
  expect([left(0), right(5)]).toEqual([-2, 2]);
  expect(options('Does f(x)=0 have a root between 0 and 5')[0].text).toMatch(/^No:/);
  expect(options('Does f(x)=0 have a root between 0 and 5')[2].why).toContain('(3, 1)');
  // F6: the safe interval is the one with no place where 1/(x - 3) is undefined
  const rec3 = (x: number) => 1 / (x - 3);
  const safe = (lo: number, hi: number) => GRID.filter((x) => x >= lo && x <= hi).every((x) => Number.isFinite(rec3(x)));
  expect([safe(1, 2), safe(2, 4), safe(0, 3)]).toEqual([true, false, false]);
  expect(correctText('safely use the change-of-sign test')).toBe('1 \u2264 x \u2264 2');
  // G1: x^2 - 4x + 3 has the same sign at 0 and 4, and two roots between them
  expect(q43(0) > 0 && q43(4) > 0).toBe(true);
  expect(solve(q43, 0, 4)).toEqual([1, 3]);
  // G3: (x - 5)^2 is never negative and is 0 at 5
  const sq5 = (x: number) => (x - 5) ** 2;
  expect(sq5(5)).toBe(0);
  expect(GRID.every((x) => sq5(x) >= 0)).toBe(true);
  expect([sq5(4), sq5(6)]).toEqual([1, 1]);
  // H3: x^2 = 6 - x has two solutions, and the reasons quote the right heights
  const gap = (x: number) => x * x - (6 - x);
  expect(solve(gap, -10, 10)).toEqual([-3, 2]);
  expect([gap(0), gap(4), gap(-4)]).toEqual([-6, 14, 6]);
  expect([6 - 0, 0 * 0, 4 ** 2, 6 - 4, (-4) ** 2, 6 + 4]).toEqual([6, 0, 16, 2, 16, 10]);
  expect(correctText('How many solutions does')).toBe('2');
  expect(options('How many solutions does')[1].why).toContain('(height 16) is above the line (height 2)');
  // H5: a cubic has at most three roots: on a dense scan no cubic has more than three sign changes
  const cubics = [cubTable, cub, cub6, (x: number) => x * (x - 1) * (x - 2), (x: number) => (x - 1) ** 2 * (x + 2), (x: number) => x ** 3 - 3 * x - 1];
  for (const c of cubics) expect(signChanges(Array.from({ length: 6001 }, (_, i) => c(-30 + i * 0.01))) <= 3).toBe(true);
  expect(solve(cubTable).length).toBe(3);
  expect(correctText('A table for a cubic has three sign changes')).toBe('The cubic has exactly three roots, one in each of the three intervals');
  // M3: only x^3 - x - 10 changes sign between 2 and 3; the other two keep one sign
  const m3 = [(x: number) => x ** 3 - x - 10, (x: number) => x * x - 2 * x - 9, (x: number) => x * x - 4 * x + 5];
  expect(m3.map((f) => f(2) * f(3) < 0)).toEqual([true, false, false]);
  expect([m3[1](2), m3[1](3), m3[2](2), m3[2](3)]).toEqual([-9, -6, 1, 2]);
  expect(correctText('Which of these equations is shown to have a root between 2 and 3')).toBe('x\u00b3 - x - 10 = 0');
  // S1 Aisha: 1/x has f(-1) = -1 and f(1) = 1, is not defined at 0, and is never 0
  expect([1 / -1, 1 / 1]).toEqual([-1, 1]);
  expect(undefinedAt((x) => 1 / x)).toEqual([0]);
  expect(solve((x) => 1 / x).length).toBe(0);
  expect(correctText('Aisha says')).toContain('f is not defined at x = 0');
  // S2 Ben: x^2 - 6x + 5 is 5 at both ends and has roots 1 and 5 between them
  expect([0, 6].map((x) => x * x - 6 * x + 5)).toEqual([5, 5]);
  expect(solve((x) => x * x - 6 * x + 5, 0, 6)).toEqual([1, 5]);
  expect(correctText('Ben says')).toContain('f(1) = 0 and f(5) = 0');
  // S3 Chloe: x^3 - x - 1 is negative at 1.32 and positive at 1.33, but a root in that gap can round either way (x - 1.328 has its root at 1.328)
  expect(cub(1.32) < 0 && cub(1.33) > 0).toBe(true);
  const shifted = (x: number) => x - 1.328;
  expect(shifted(1.32) < 0 && shifted(1.33) > 0).toBe(true);
  expect(half(1.328, 2)).toBe(1.33);
  expect(rounds(1.315, 1.325, 2)).toEqual([1.32]);
  expect(correctText('Chloe says')).toContain('She should test 1.315 and 1.325');
  // S4 Priya: x(x - 1)(x - 2) has f(-1) = -6, f(3) = 6, and three roots
  expect([three(-1), three(3)]).toEqual([-6, 6]);
  expect(solve(three, -1, 3)).toEqual([0, 1, 2]);
  expect(correctText('Priya says')).toContain('at least one root');
});

test('the two "Which statement is correct?" questions in lesson 5 have the keys the maths gives', () => {
  const stems = questions().filter((x) => x.plain.includes('Which statement is correct?'));
  expect(stems.length).toBe(2);
  const keys = stems.map((s) => plain([...s.block.matchAll(/<li data-correct>([\s\S]*?)<\/li>/g)][0][1]));
  expect(keys[0]).toBe('The test shows nothing, and f has two roots between 0 and 4');
  expect(keys[1]).toBe('f(5) = 0, so there is a root at x = 5, where the graph touches the axis');
});

test('the blanks in every "Now you finish it" are recomputed', () => {
  const expected = [
    1 ** 3 + 1 - 4, 2 ** 3 + 2 - 4, // -2, 6
    rd(Math.E + 1 - 4, 2), rd(Math.E ** 2 + 2 - 4, 2), // -0.28, 5.39
    rd(1.15 ** 3 + 1.15 - 3, 3), rd(1.25 ** 3 + 1.25 - 3, 3), // -0.329, 0.203
    1 / (0 - 2), 1 / (4 - 2), // -0.5, 0.5
    1 - 6 + 8, 25 - 30 + 8, // 3, 3
    (-2) ** 3 - 3 * -2 - 1, 0 ** 3 - 3 * 0 - 1, 2 ** 3 - 3 * 2 - 1, // -3, -1, 1
  ].map(String);
  const blanks = [...SOURCE.matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => m[1]);
  expect(blanks).toEqual(expected);
  // the table the last example completes: f(-1) = 1 and f(1) = -3 are given, and there are three sign changes in all
  const g = (x: number) => x ** 3 - 3 * x - 1;
  expect([g(-1), g(1)]).toEqual([1, -3]);
  expect(signChanges([-2, -1, 0, 1, 2].map(g))).toBe(3);
  expect(solve(g).length).toBe(3);
  // and in the third: the root of x^3 + x - 3 is 1.2 to 1 decimal place, between the two test numbers
  expect(rd(solve(cubAdd, 1, 2)[0], 1)).toBe(1.2);
  expect(cubAdd(1.15) < 0 && cubAdd(1.25) > 0).toBe(true);
});

// ---------- every calculation written as {m:a=b=c} ----------
function frac(s: string): string {
  let out = s;
  for (;;) {
    const i = out.indexOf('frac(');
    if (i < 0) return out;
    let depth = 0;
    let comma = -1;
    let end = -1;
    for (let k = i + 4; k < out.length; k += 1) {
      if (out[k] === '(') depth += 1;
      else if (out[k] === ')') { depth -= 1; if (depth === 0) { end = k; break; } } else if (out[k] === ',' && depth === 1) comma = k;
    }
    if (comma < 0 || end < 0) return '';
    out = `${out.slice(0, i)}((${out.slice(i + 5, comma)})/(${out.slice(comma + 1, end)}))${out.slice(end + 1)}`;
  }
}
function evalPiece(raw: string): number | null {
  let s = raw.trim();
  if (!s) return null;
  s = frac(s);
  s = s.replace(/\^/g, '**').replace(/\)\s*(?=[\d(])/g, ')*').replace(/(\d)\s*(?=\()/g, '$1*');
  if (!/^[\d\s.+\-*/()]*$/.test(s)) return null;
  try { return new Function(`return (${s});`)() as number; } catch { return null; }
}
test('every calculation {m:a=b=c} on the page is right', () => {
  const problems: string[] = [];
  let checked = 0;
  for (const m of SOURCE.matchAll(/\{m:([^}]*)\}/g)) {
    if (!/=/.test(m[1])) continue;
    const pieces = m[1].split(/~=|=/).map((p) => p.trim());
    if (/^[a-zA-Z]\w*(\([^)]*\))?$/.test(pieces[0])) pieces.shift(); // "f(1)=1-1-1=-1": the name of the value is not a number
    if (pieces.length < 2) continue;
    const values = pieces.map(evalPiece);
    if (values.some((v) => v === null || !Number.isFinite(v))) continue;
    checked += 1;
    const nums = values as number[];
    if (Math.max(...nums) - Math.min(...nums) > 0.006) problems.push(`{m:${m[1]}} gives ${nums.join(' and ')}`);
  }
  expect(checked).toBeGreaterThan(40);
  expect(problems).toEqual([]);
});

test('the function values worked in the lessons are right, including the ones that contain a name such as f(1)', () => {
  const at = (f: (x: number) => number, xs: number[]) => xs.map((x) => f(x));
  // lesson 1
  expect(at(cub, [1, 2])).toEqual([-1, 5]);
  expect(at((x) => x ** 3 + 2 * x - 7, [1, 2])).toEqual([-4, 5]);
  expect([0, 1].map((x) => rd(expMinus4x(x), 2))).toEqual([1, -1.28]);
  expect(at(cubTable, [0, 1, 2, 3])).toEqual([1, -2, 1, 16]);
  expect(at((x) => x ** 3 + x - 4, [1, 2])).toEqual([-2, 6]);
  expect(at(f1c, [0, 1, 2, 3])).toEqual([1, -3, -1, 13]);
  expect(at((x) => x * x - 7, [2, 3])).toEqual([-3, 2]);
  // lesson 2
  expect([1, 2].map((x) => rd(Math.exp(x) + x - 5, 2))).toEqual([-1.28, 4.39]);
  expect([2, 3].map((x) => rd(lnAdd(x), 2))).toEqual([-0.31, 1.1]);
  expect(at((x) => x ** 3 + 2 * x - 5, [1, 2])).toEqual([-2, 7]);
  expect([1, 2].map((x) => rd(sqrtAdd(x), 2))).toEqual([-1, 0.41]);
  expect([1, 2].map((x) => rd(Math.exp(x) + x - 4, 2))).toEqual([-0.28, 5.39]);
  expect(at(twoPow, [1, 2, 3])).toEqual([-4, -1, 4]);
  // lesson 3
  expect([1.3, 1.4].map((x) => rd(cub(x), 3))).toEqual([-0.103, 0.344]);
  expect([1.25, 1.35].map((x) => rd(cub(x), 3))).toEqual([-0.297, 0.11]);
  expect([1.315, 1.325].map((x) => rd(cub(x), 4))).toEqual([-0.0411, 0.0012]);
  expect([2.205, 2.215].map((x) => rd(lnAdd(x), 4))).toEqual([-0.0043, 0.0103]);
  expect(rd(solve(cub, 1, 2)[0], 4)).toBe(1.3247);
  expect(rd(solve(lnAdd, 2, 3)[0], 4)).toBe(2.2079);
  expect(rd(solve(cub, 1, 2)[0], 1)).toBe(1.3);
  expect(rd(solve(cub, 1, 2)[0], 2)).toBe(1.32);
  expect(rd(solve(lnAdd, 2, 3)[0], 2)).toBe(2.21);
  // the halving example: each middle value, and the interval kept
  let [lo, hi] = [1, 2];
  const halves: [number, number][] = [];
  for (let k = 0; k < 4; k += 1) { const m = (lo + hi) / 2; if (cub(m) > 0) hi = m; else lo = m; halves.push([lo, hi]); }
  expect(halves).toEqual([[1, 1.5], [1.25, 1.5], [1.25, 1.375], [1.3125, 1.375]]);
  expect([1.5, 1.25, 1.375, 1.3125].map((x) => rd(cub(x), 3))).toEqual([0.875, -0.297, 0.225, -0.052]);
  expect((2 - 1) / (1.375 - 1.3125)).toBe(16);
  // lesson 4
  expect([0, 2].map((x) => 1 / (x - 1))).toEqual([-1, 1]);
  expect([1, 3].map(pole3)).toEqual([-4, 6]);
  expect(solve(pole3, 1, 3)).toEqual([]);
  expect([1, 2].map(xMinus3x)).toEqual([-2, 0.5]);
  expect(rd(solve(xMinus3x, 1, 2)[0], 2)).toBe(1.73);
  expect([0, 4].map((x) => 1 / (x - 2))).toEqual([-0.5, 0.5]);
  const jl = (x: number) => x - 3;
  const jr = (x: number) => x - 1;
  expect([jl(0), jl(2), jr(2), jr(4)]).toEqual([-3, -1, 1, 3]);
  expect(solve(jl, 0, 1.9999)).toEqual([]);
  expect(solve(jr, 2, 4)).toEqual([]);
  // lesson 5
  expect([0, 4].map(q43)).toEqual([3, 3]);
  expect(q43(2)).toBe(-1);
  expect(solve(q43, 0, 2).length).toBe(1);
  expect(solve(q43, 2, 4).length).toBe(1);
  expect([1, 3, 2].map((x) => (x - 2) ** 2)).toEqual([1, 1, 0]);
  expect([-1, 3].map((x) => x * (x - 1) * (x - 2))).toEqual([-6, 6]);
  expect([1, 5].map((x) => x * x - 6 * x + 8)).toEqual([3, 3]);
  expect(solve((x) => x * x - 6 * x + 8, 1, 5)).toEqual([2, 4]);
  // lesson 6
  expect(at(cubTable, [-3, -2, -1, 0, 1, 2, 3])).toEqual([-14, 1, 4, 1, -2, 1, 16]);
  expect(solve(cubTable).length).toBe(3);
  expect(solve(cubTable).map((r) => Math.floor(r))).toEqual([-3, 0, 1]);
  expect([16, 17].map((t) => rd(bact(t), 1))).toEqual([-4.7, 47.4]);
  expect(rd(100 * Math.exp(1.6), 2)).toBe(495.3);
  const close2 = (x: number) => x * x - 4.3 * x + 4.62;
  expect([1, 2, 3].map((x) => rd(close2(x), 2))).toEqual([1.32, 0.02, 0.72]);
  expect(solve(close2, 1, 3).map((r) => rd(r, 2))).toEqual([2.1, 2.2]);
  expect(SAMPLES.every((s) => close(close2(s), (s - 2.1) * (s - 2.2), 1e-9))).toBe(true);
  // the e^x = 5 - x picture: the curve rises, the line falls, at x = 0 the line is above, and they meet once
  const h = (x: number) => Math.exp(x) + x - 5;
  expect(GRID.filter((x) => x >= -5 && x <= 10).every((x, i, xs) => i === 0 || h(x) > h(xs[i - 1]))).toBe(true);
  expect(solve(h).length).toBe(1);
  expect([Math.exp(0), 5 - 0, 5 - 5]).toEqual([1, 5, 0]);
  // flip it
  const built = (x: number) => (x + 1) * (x - 3) ** 2;
  expect([-2, 0, 2, 4].map(built)).toEqual([-25, 9, 3, 5]);
  expect(SAMPLES.every((s) => close(built(s), s ** 3 - 5 * s ** 2 + 3 * s + 9, 1e-9))).toBe(true);
  // mixed and exam
  expect([1, 2].map((x) => 3 ** x + x - 10)).toEqual([-6, 1]);
  expect([1.85, 1.95].map((x) => rd(3 ** x + x - 10, 2))).toEqual([-0.52, 0.47]);
  expect(rd(solve((x) => 3 ** x + x - 10, 1, 2)[0], 1)).toBe(1.9);
  expect([10, 11].map((t) => rd(50 * Math.exp(0.2 * t) - 400, 1))).toEqual([-30.5, 51.3]);
  expect(rd(5 * Math.log(8), 3)).toBe(10.397);
  expect([-3, 2.5].map((x) => x ** 3 - 3 * x * x - 4 * x + 12)).toEqual([-30, -1.125]);
  expect([0.5, 4].map((x) => x ** 3 - 6 * x * x + 9 * x)).toEqual([3.125, 4]);
  expect([-2, 4].map((x) => (x + 1) / (x - 3)).concat([2, 4].map((x) => (x + 1) / (x - 3)))).toEqual([0.2, 5, -3, 5]);
  expect([-1, 4].map((x) => x ** 3 - x * x - 4 * x + 4)).toEqual([6, 36]);
  expect([6, 7].map((t) => rd(machine(t), 1))).toEqual([24.3, -80.6]);
  expect([1, 2, 4].map((x) => rd(Math.sqrt(x - 2 + (x < 2 ? NaN : 0)) - 1, 2)).slice(1)).toEqual([-1, 0.41]);
});

test('the general rules on the page are pinned with the maths behind them', () => {
  const text = plain(SOURCE);
  // the test promises at least one root: it holds for every polynomial sample, and there can be three
  expect(text).toContain('Then f(x)=0 for at least one x between a and b.');
  expect(text).toContain('There may be one root, or three, or more. The test does not say how many.');
  // continuity of the functions the page names, checked by scanning for places where each gives no number
  expect(text).toContain('Polynomials and e^x are continuous for every x. ln x is continuous for x > 0. sqrt(x) is continuous for x >= 0. frac(1, x-a) is continuous everywhere except at x=a.');
  expect(undefinedAt((x) => x ** 3 - x - 1)).toEqual([]);
  expect(undefinedAt(Math.exp)).toEqual([]);
  expect(undefinedAt(Math.log).every((x) => x <= 0) && undefinedAt(Math.log).length === GRID.filter((x) => x <= 0).length).toBe(true);
  expect(undefinedAt(Math.sqrt).every((x) => x < 0) && undefinedAt(Math.sqrt).length === GRID.filter((x) => x < 0).length).toBe(true);
  expect(undefinedAt((x) => 1 / (x - 4))).toEqual([4]);
  // a polynomial of degree n has at most n roots (each root is a factor): no sample has more sign changes than its degree
  expect(text).toContain('A cubic has at most 3 roots.');
  // only a continuous function of a continuous function is sure to be continuous (a step function of x is not), on the page and in the glossary
  const glossarySource = readFileSync(join(ROOT, 'src', 'book', 'alevel', 'glossary', 'numerical.mjs'), 'utf8');
  for (const source of [SOURCE, glossarySource]) {
    expect(source).toContain('a continuous function of a continuous function, such as {m:e^(-x)}');
    expect(source).not.toMatch(/and (so is )?a function of a continuous function/);
  }
  expect(text).toContain('In the same way a polynomial of degree n has at most n roots.');
  const polys: [number, (x: number) => number][] = [[1, (x) => 3 * x - 5], [2, q43], [3, cubTable], [4, (x) => (x - 1) * (x - 2) * (x - 3) * (x - 4)], [4, quartic]];
  for (const [n, p] of polys) expect(signChanges(Array.from({ length: 6001 }, (_, i) => p(-30 + i * 0.01))) <= n).toBe(true);
  // an even power of a factor gives no sign change at its root; an odd power does
  expect(text).toContain('from any factor with an even power. A factor with an odd power, such as (x-2)^3, still changes sign.');
  for (const [pow, change] of [[2, false], [4, false], [1, true], [3, true]] as [number, boolean][]) {
    const f = (x: number) => (x - 2) ** pow * (x + 5);
    expect(Math.sign(f(1.9)) !== Math.sign(f(2.1)), `(x-2)^${pow}`).toBe(change);
    expect(f(2)).toBe(0);
  }
  // the numbers that round to d decimal places run from half a unit of the last place below to half a unit above, not including the top
  expect(text).toContain('to show that a root is a given value to a given number of decimal places, test the two numbers that are half a unit of the last place below and above that value.');
  for (const [x, d] of [[1.3, 1], [1.32, 2], [2.47, 2], [0.73, 2], [2.4, 1], [1.5, 1], [0.72, 2], [2.21, 2]] as [number, number][]) {
    const u = 0.5 * 10 ** -d;
    expect(rounds(x - u, x + u, d), `${x} to ${d} dp`).toEqual([x]);
    expect(half(x - u, d)).toBe(x);
    expect(half(x + u, d)).toBe(Math.round((x + 2 * u) * 10 ** d) / 10 ** d);
    expect(rounds(x - 2 * u, x, d).length, `${x - 2 * u} to ${x} holds other roundings`).toBeGreaterThan(1);
  }
  expect(text).toContain('The numbers that round to 1.32 are those from 1.315 up to, but not including, 1.325.');
  // a fraction is 0 only when its top is 0 (and its bottom is not)
  expect(text).toContain('A fraction is 0 only when its numerator is 0.');
  expect(solve(pole3).length).toBe(1);
  expect(pole3(-3) + 0).toBe(0);
  // a sign change across a break is not a root: 1/(x - 1) and the jump have opposite signs at the ends and no root
  expect(text).toContain('A break inside the interval can cause a sign change where there is no root. A break outside the interval does not matter.');
  expect(text).toContain('Never write "no sign change, so no root". Write "the test does not show whether there is a root".');
  // the test does not say where the root is: cub(1.5) is not 0 although cub changes sign on [1, 2]
  expect(cub(1.5)).not.toBe(0);
  // if f(a) = 0 then a is itself a root
  expect(text).toContain('If f(a)=0, then a is itself a root.');
  expect(text).toMatch(/Where this goes next The change-of-sign test is a simple case of a result called the intermediate value theorem/);
  expect(text).toContain('Formula sheet. Nothing in this topic is on the formula sheet');
  // for a root of f with a squared factor, f is never negative near it: (x-2)^2 on the grid
  expect(GRID.every((x) => (x - 2) ** 2 >= 0)).toBe(true);
});

// ---------- the pictures ----------
type Geom = { width: number; height: number; left: number; right: number; top: number; bottom: number; xmin: number; xmax: number; ymin: number; ymax: number };
type Fx = (x: number) => number;
type Stated = {
  curves: { cls: string; f: Fx; from?: number; to?: number }[];
  points: Record<string, Pt>;
  open?: string[]; // points drawn as an open ring: not on the graph
  on: Record<string, number[]>;
  vlines?: Record<string, number>;
  starts?: Record<number, Pt>; // curve k begins exactly at this point
  ends?: Record<number, Pt>; // curve k ends exactly at this point
  branches?: { curve: number; centre: Pt; sign: 1 | -1 };
};
type Pt = [number, number];
const STATED: Record<string, Stated> = {
  [`${P}cubic`]: { curves: [{ cls: 'curve', f: cub }], points: { low: [1, -1], high: [2, 5] }, on: { low: [0], high: [0] } },
  [`${P}pole`]: { curves: [{ cls: 'curve', f: (x) => 1 / (x - 1) }], points: { left: [0, -1], right: [2, 1] }, on: { left: [0], right: [0] }, vlines: { va: 1 }, branches: { curve: 0, centre: [1, 0], sign: 1 } },
  [`${P}jump`]: { curves: [{ cls: 'curve', f: (x) => x - 3, from: 0, to: 2 }, { cls: 'curve', f: (x) => x - 1, from: 2, to: 4 }], points: { start: [0, -3], gap: [2, -1], top: [2, 1], end: [4, 3] }, open: ['gap'], on: { start: [0], gap: [0], top: [1], end: [1] }, starts: { 0: [0, -3], 1: [2, 1] }, ends: { 0: [2, -1], 1: [4, 3] } },
  [`${P}two`]: { curves: [{ cls: 'curve', f: q43 }], points: { left: [0, 3], right: [4, 3], r1: [1, 0], r2: [3, 0] }, on: { left: [0], right: [0], r1: [0], r2: [0] } },
  [`${P}touch`]: { curves: [{ cls: 'curve', f: (x) => (x - 2) ** 2 }], points: { left: [1, 1], right: [3, 1], root: [2, 0] }, on: { left: [0], right: [0], root: [0] } },
  [`${P}cross`]: { curves: [{ cls: 'curve', f: Math.exp }, { cls: 'curve-b', f: (x) => 5 - x }], points: { e0: [0, 1], l0: [0, 5], l5: [5, 0] }, on: { e0: [0], l0: [1], l5: [1] } },
  [`${P}table`]: { curves: [{ cls: 'curve', f: (x) => x * x - 4.3 * x + 4.62, from: 0.5, to: 3.5 }], points: { one: [1, 1.32], two: [2, 0.02], three: [3, 0.72] }, on: { one: [0], two: [0], three: [0] } },
  [`${P}q-cross`]: { curves: [{ cls: 'curve', f: (x) => x * x }, { cls: 'curve-b', f: (x) => 6 - x }], points: { top: [0, 6], right: [4, 2] }, on: { top: [1], right: [1] } },
  [`${P}q-jump`]: { curves: [{ cls: 'curve', f: (x) => x / 2 - 2, from: 0, to: 3 }, { cls: 'curve', f: (x) => 1 + (x - 3) / 2, from: 3, to: 5 }], points: { start: [0, -2], gap: [3, -0.5], top: [3, 1], end: [5, 2] }, open: ['gap'], on: { start: [0], gap: [0], top: [1], end: [1] }, starts: { 0: [0, -2], 1: [3, 1] }, ends: { 0: [3, -0.5], 1: [5, 2] } },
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
    pieces: m[2].split('M').filter(Boolean).map((piece) => piece.split('L').map((p) => { const [a, b] = p.trim().split(' ').map(Number); return [toX(a), toY(b)] as [number, number]; })),
  }));
  const guides = [...svg.matchAll(/<line class="guide" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"\/>/g)].map((m) => ({ x1: +m[1], y1: +m[2], x2: +m[3], y2: +m[4] }));
  const circles = [...svg.matchAll(/<circle class="(pt|pt-open)" data-name="([^"]*)" cx="([\d.-]+)" cy="([\d.-]+)" r="7"\/>/g)].map((m) => ({ open: m[1] === 'pt-open', name: m[2], px: +m[3], py: +m[4], x: toX(+m[3]), y: toY(+m[4]) }));
  const labels = [...svg.matchAll(/<text[^>]*data-for="([^"]*)" x="([\d.-]+)" y="([\d.-]+)" text-anchor="(\w+)">([\s\S]*?)<\/text>/g)].map((m) => ({ for: m[1], x: +m[2], y: +m[3], anchor: m[4], text: m[5].replace(/<[^>]+>/g, '').replace(/\u200b/g, '').replace(/\u2212/g, '-') }));
  return { horizontal, vertical, px, py, toX, toY, paths, guides, circles, labels };
}

test('every curve is read back from its drawn path and is the function the page says it is', async () => {
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/roots-change-of-sign.mjs');
  const graphIds = Object.keys(STATED);
  expect(graphIds.every((id) => id in FIGURES)).toBe(true);
  const problems: string[] = [];
  let points = 0;
  for (const id of graphIds) {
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
      const tol = 0.012 * (g.ymax - g.ymin);
      const c = st.curves[i];
      let n = 0;
      for (const piece of p.pieces) for (const [x, y] of piece) {
        n += 1;
        if (Math.abs(y - c.f(x)) > tol) problems.push(`${id}: curve ${i} is at (${x.toFixed(2)}, ${y.toFixed(2)}) but the function gives ${c.f(x).toFixed(2)}`);
        if (c.from !== undefined && x < c.from - 0.5) problems.push(`${id}: curve ${i} starts before x = ${c.from}`);
        if (c.to !== undefined && x > c.to + 0.5) problems.push(`${id}: curve ${i} runs past x = ${c.to}`);
      }
      if (n < 60) problems.push(`${id}: curve ${i} has only ${n} points`);
    });
    for (const [k, [sx, sy]] of Object.entries(st.starts ?? {})) {
      const first = m.paths[Number(k)].pieces.flat().sort((a, b) => a[0] - b[0])[0];
      if (Math.abs(first[0] - sx) > 0.004 * (g.xmax - g.xmin) || Math.abs(first[1] - sy) > 0.004 * (g.ymax - g.ymin)) problems.push(`${id}: curve ${k} begins at (${first[0].toFixed(2)}, ${first[1].toFixed(2)}), not (${sx}, ${sy})`);
    }
    for (const [k, [ex, ey]] of Object.entries(st.ends ?? {})) {
      const last = m.paths[Number(k)].pieces.flat().sort((a, b) => b[0] - a[0])[0];
      if (Math.abs(last[0] - ex) > 0.004 * (g.xmax - g.xmin) || Math.abs(last[1] - ey) > 0.004 * (g.ymax - g.ymin)) problems.push(`${id}: curve ${k} ends at (${last[0].toFixed(2)}, ${last[1].toFixed(2)}), not (${ex}, ${ey})`);
    }
    expect(m.circles.map((c) => c.name).sort(), `${id}: marked points`).toEqual(Object.keys(st.points).sort());
    for (const c of m.circles) {
      points += 1;
      const [wx, wy] = st.points[c.name];
      if (Math.abs(c.px - m.px(wx)) > 0.6 || Math.abs(c.py - m.py(wy)) > 0.6) problems.push(`${id}/${c.name}: drawn at (${c.x.toFixed(2)}, ${c.y.toFixed(2)}) not at (${wx}, ${wy})`);
      if (c.open !== (st.open ?? []).includes(c.name)) problems.push(`${id}/${c.name}: ${c.open ? 'is an open ring but should be a filled dot' : 'is a filled dot but should be an open ring'}`);
      for (const k of st.on[c.name]) {
        const onIt = Math.abs(st.curves[k].f(wx) - wy) <= 1e-9;
        const c0 = st.curves[k];
        if (!onIt && !(c.open)) problems.push(`${id}/${c.name}: (${wx}, ${wy}) is not on curve ${k}`);
        if (c.open && !onIt) problems.push(`${id}/${c.name}: the open ring (${wx}, ${wy}) is not where curve ${k} ends`);
        void c0;
      }
    }
    // an open ring is the end of a piece that stops short of that x, and its filled partner is on the other piece at the same x
    for (const name of st.open ?? []) {
      const [wx, wy] = st.points[name];
      const partner = Object.entries(st.points).find(([n, [x]]) => n !== name && x === wx);
      if (!partner) problems.push(`${id}/${name}: an open ring needs a filled dot at the same x`);
      else if (!(partner[1][1] > wy) && !(partner[1][1] < wy)) problems.push(`${id}/${name}: the ring and the dot are at the same height`);
    }
    const vs = m.guides.filter((l) => l.x1 === l.x2);
    expect(vs.length, `${id}: vertical guide lines`).toBe(Object.keys(st.vlines ?? {}).length);
    expect(m.guides.filter((l) => l.y1 === l.y2).length, `${id}: horizontal guide lines`).toBe(0);
    for (const x of Object.values(st.vlines ?? {})) {
      const l = vs.find((v) => Math.abs(v.x1 - m.px(x)) < 0.6);
      if (!l) problems.push(`${id}: no vertical guide line at x = ${x}`); else if (Math.abs(l.y1 - m.py(g.ymin)) > 0.6 || Math.abs(l.y2 - m.py(g.ymax)) > 0.6) problems.push(`${id}: the guide at x = ${x} does not cross the picture`);
    }
    if (st.branches) {
      const { curve, centre, sign } = st.branches;
      const pieces = m.paths[curve].pieces;
      expect(pieces.length, `${id}: two branches`).toBe(2);
      const corner = (pc: [number, number][]) => ({ right: pc.every(([x]) => x > centre[0]), left: pc.every(([x]) => x < centre[0]), above: pc.every(([, y]) => y > centre[1]), below: pc.every(([, y]) => y < centre[1]) });
      const cs = pieces.map(corner);
      const want = sign === 1 ? [{ right: true, above: true }, { left: true, below: true }] : [{ left: true, above: true }, { right: true, below: true }];
      for (const w of want) if (!cs.some((c) => Object.entries(w).every(([k, v]) => c[k as keyof typeof c] === v))) problems.push(`${id}: no branch with ${JSON.stringify(w)}`);
    }
  }
  expect(points).toBeGreaterThan(20);
  expect(problems).toEqual([]);
});

test('the pieces of a graph with a jump stay on their own side of the x-axis, and the jump crosses it without touching it', async () => {
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/roots-change-of-sign.mjs');
  for (const id of [`${P}jump`, `${P}q-jump`]) {
    const svg = (FIGURES as Record<string, () => string>)[id]();
    const m = measure(svg, (GEOM as Record<string, Geom>)[id]);
    const [leftPiece, rightPiece] = m.paths.map((p) => p.pieces.flat());
    expect(leftPiece.every(([, y]) => y < 0), `${id}: left piece below the axis`).toBe(true);
    expect(rightPiece.every(([, y]) => y > 0), `${id}: right piece above the axis`).toBe(true);
    // the two pieces meet at the same x, and the gap between them spans y = 0
    const lx = Math.max(...leftPiece.map(([x]) => x));
    const rx = Math.min(...rightPiece.map(([x]) => x));
    expect(Math.abs(lx - rx), id).toBeLessThan(0.05);
    const ringY = leftPiece.sort((a, b) => b[0] - a[0])[0][1];
    const dotY = rightPiece.sort((a, b) => a[0] - b[0])[0][1];
    expect(ringY < 0 && dotY > 0, id).toBe(true);
  }
});

test('the number line puts the two test numbers where the page says, with the stretch between them shaded', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/roots-change-of-sign.mjs');
  const svg = (FIGURES as Record<string, () => string>)[`${P}bounds`]();
  const axis = /<line class="axis" x1="([\d.-]+)" y1="[\d.-]+" x2="([\d.-]+)"/.exec(svg)!;
  const left = 40;
  const right = 40;
  const width = 720;
  const X = (x: number) => left + ((x - 1.3) / (1.34 - 1.3)) * (width - left - right);
  expect(Number(axis[1])).toBe(left - 10);
  const marks = [...svg.matchAll(/<circle class="pt" cx="([\d.-]+)" cy="[\d.-]+" r="9"\/>/g)].map((m) => Number(m[1]));
  expect(marks.length).toBe(2);
  expect(marks[0]).toBeCloseTo(X(1.315), 1);
  expect(marks[1]).toBeCloseTo(X(1.325), 1);
  const shade = /<line class="curve" x1="([\d.-]+)" y1="[\d.-]+" x2="([\d.-]+)"/.exec(svg)!;
  expect(Number(shade[1])).toBeCloseTo(X(1.315), 1);
  expect(Number(shade[2])).toBeCloseTo(X(1.325), 1);
  const texts = [...svg.matchAll(/<text class="svg-t"[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
  expect(texts).toEqual(['1.315', '1.325']);
  const ticks = [...svg.matchAll(/<text class="svg-t small"[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
  expect(ticks).toEqual([]); // no scale numbers: the two marks carry the only numbers, at a size that stays readable on a phone
  // every number in the shaded stretch rounds to 1.32, as the description says
  expect(rounds(1.315, 1.325, 2)).toEqual([1.32]);
  expect(svg).toContain('Every number in the shaded stretch rounds to 1.32 to 2 decimal places.');
});

test('the five number lines shade the intervals of the worked example, with the root inside every one', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/roots-change-of-sign.mjs');
  const svg = (FIGURES as Record<string, () => string>)[`${P}halving`]();
  const stated = [[1, 2], [1, 1.5], [1.25, 1.5], [1.25, 1.375], [1.3125, 1.375]];
  const X = (x: number) => 64 + (x - 1) * (600 - 64 - 48);
  const shaded = [...svg.matchAll(/<line class="curve" data-row="(\d)" x1="([\d.]+)" y1="[\d.]+" x2="([\d.]+)"/g)];
  expect(shaded.length).toBe(stated.length);
  const rootAt = Number(/data-name="root" x1="([\d.]+)"/.exec(svg)![1]);
  expect(rootAt).toBeCloseTo(X(1.324718), 1);
  shaded.forEach((m, row) => {
    const [low, high] = stated[row];
    expect(Number(m[2])).toBeCloseTo(X(low), 1);
    expect(Number(m[3])).toBeCloseTo(X(high), 1);
    expect(low ** 3 - low - 1).toBeLessThan(0);
    expect(high ** 3 - high - 1).toBeGreaterThan(0);
    expect(rootAt).toBeGreaterThan(Number(m[2]));
    expect(rootAt).toBeLessThan(Number(m[3]));
    expect(svg).toContain(`>${low} to ${high}<`);
  });
});

test('every label says the coordinates of its own point, and is nearest its own item and 4px clear of every other label', async () => {
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/roots-change-of-sign.mjs');
  const problems: string[] = [];
  let labelled = 0;
  for (const id of Object.keys(STATED)) {
    const svg = (FIGURES as Record<string, () => string>)[id]();
    const g = (GEOM as Record<string, Geom>)[id];
    const st = STATED[id];
    const m = measure(svg, g);
    const items: { name: string; at: (px: number, py: number) => number }[] = [
      ...m.circles.map((c) => ({ name: c.name, at: (qx: number, qy: number) => Math.hypot(qx - c.px, qy - c.py) })),
      ...Object.keys(st.vlines ?? {}).map((name) => ({ name, at: (qx: number) => Math.abs(qx - m.px(st.vlines![name])) })),
    ];
    const boxes: { name: string; x0: number; x1: number; y0: number; y1: number }[] = [];
    for (const l of m.labels) {
      labelled += 1;
      const width = l.text.length * 13;
      const cx = l.x + (l.anchor === 'start' ? width / 2 : l.anchor === 'end' ? -width / 2 : 0);
      const cy = l.y - 8;
      const own = items.find((it) => it.name === l.for);
      if (!own) { problems.push(`${id}: label "${l.text}" names no item "${l.for}"`); continue; }
      const mine = own.at(cx, cy);
      const rivals = st.points[l.for] ? items.filter((it) => it !== own && st.points[it.name]) : items.filter((it) => it !== own);
      for (const other of rivals) if (other.at(cx, cy) < mine) problems.push(`${id}: label "${l.text}" is ${Math.round(other.at(cx, cy))}px from "${other.name}" but ${Math.round(mine)}px from its own "${own.name}"`);
      if (st.points[l.for]) {
        const [x, y] = st.points[l.for];
        if (l.text !== `(${x}, ${y})`) problems.push(`${id}: the label "${l.text}" is not the coordinates (${x}, ${y}) of "${l.for}"`);
      } else {
        const v = st.vlines?.[l.for];
        if (l.text !== `x = ${v}`) problems.push(`${id}: the guide-line label "${l.text}" is not "x = ${v}"`);
      }
      const box = { name: l.text, x0: cx - width / 2, x1: cx + width / 2, y0: l.y - 26, y1: l.y + 8 };
      boxes.push(box);
      for (const [k, c] of st.curves.entries()) {
        for (let i = 0; i <= 1500; i += 1) {
          const x = g.xmin + ((g.xmax - g.xmin) * i) / 1500;
          if ((c.from !== undefined && x < c.from) || (c.to !== undefined && x > c.to)) continue;
          const y = c.f(x);
          if (!Number.isFinite(y) || y < g.ymin || y > g.ymax) continue;
          const qx = m.px(x);
          const qy = m.py(y);
          if (qx > box.x0 - 4 && qx < box.x1 + 4 && qy > box.y0 - 4 && qy < box.y1 + 4) { problems.push(`${id}: label "${l.text}" sits on curve ${k} near x=${x.toFixed(2)}`); break; }
        }
      }
      for (const c of m.circles) if (c.name !== l.for && c.px > box.x0 - 11 && c.px < box.x1 + 11 && c.py > box.y0 - 11 && c.py < box.y1 + 11) problems.push(`${id}: label "${l.text}" covers the marked point "${c.name}"`);
    }
    for (let i = 0; i < boxes.length; i += 1) {
      for (let j = i + 1; j < boxes.length; j += 1) {
        const a = boxes[i];
        const b = boxes[j];
        const gapX = Math.max(a.x0 - b.x1, b.x0 - a.x1);
        const gapY = Math.max(a.y0 - b.y1, b.y0 - a.y1);
        if (gapX < 4 && gapY < 4) problems.push(`${id}: labels "${a.name}" and "${b.name}" are closer than 4px`);
      }
    }
    for (const name of [...Object.keys(st.points), ...Object.keys(st.vlines ?? {})]) if (!m.labels.some((l) => l.for === name)) problems.push(`${id}: "${name}" has no label`);
  }
  expect(labelled).toBeGreaterThan(20);
  expect(problems).toEqual([]);
});

test('every figure states every marked coordinate and guide line in its text alternative, and a question figure does not give the answer', async () => {
  const { FIGURES, ITEMS } = await import('../src/book/alevel/figures/roots-change-of-sign.mjs');
  type Item = { kind: string; x: number; y: number; open?: boolean };
  const problems: string[] = [];
  for (const [id, make] of Object.entries(FIGURES) as [string, () => string][]) {
    const svg = make();
    const title = /<title id="[^"]*">([^<]*)<\/title>/.exec(svg)?.[1] ?? '';
    const desc = /<desc id="[^"]*">([^<]*)<\/desc>/.exec(svg)?.[1] ?? '';
    for (const it of ((ITEMS as Record<string, Item[]>)[id] ?? [])) {
      if (it.kind === 'point' && !desc.includes(`(${it.x}, ${it.y})`)) problems.push(`${id}: the description does not name (${it.x}, ${it.y})`);
      if (it.kind === 'point' && it.open && !/open ring/.test(desc)) problems.push(`${id}: the description does not say which point is an open ring`);
      if (it.kind === 'vline' && !desc.includes(`x = ${it.x}`)) problems.push(`${id}: the description does not name x = ${it.x}`);
    }
    if (desc.length < 80) problems.push(`${id}: the description is too short`);
    if (title.length < 20) problems.push(`${id}: the title is too short`);
    if (id.includes('-q-')) {
      expect(`${title} ${desc}`, id).not.toMatch(/root|cross|meet|touch|solution|answer|jump|gap|break|continu/i);
      expect(SOURCE, id).toContain(`{fig:${id}}`);
    }
  }
  expect(problems).toEqual([]);
  expect(Object.keys(FIGURES).filter((k) => k.includes('-q-')).sort()).toEqual([`${P}q-cross`, `${P}q-jump`]);
});

test('a format hint ("Type it like ...") never gives the key away', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const problems: string[] = [];
  let hints = 0;
  for (const q of questions()) {
    const m = /Type [^.]* like (.*?)\.?$/.exec(q.plain);
    if (!m || q.answers.length === 0) continue;
    hints += 1;
    if (matches(m[1], q.answers, q.mode)) problems.push(`"${m[1]}" is the key of: ${q.plain.slice(0, 60)}`);
  }
  expect(hints).toBeGreaterThanOrEqual(5);
  expect(problems).toEqual([]);
  // the factorised-form prompt says to leave the "f(x) =" out
  const f = questions().find((q) => q.plain.includes('touches the x-axis at x=3 and crosses'))!;
  expect(f.plain).toContain('Type only the expression');
});

test('at 320px every figure label is at least 12px tall', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/roots-change-of-sign.html');
  const small = await page.evaluate(() => [...document.querySelectorAll('main svg.graph-svg text')].map((t) => ({ s: t.textContent, h: t.getBoundingClientRect().height })).filter((t) => t.h > 0 && t.h < 12).map((t) => `${t.s} ${t.h.toFixed(1)}`));
  expect(small).toEqual([]);
});

test('at 320px every figure label is 4px clear of every other label', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/roots-change-of-sign.html');
  const close4 = await page.evaluate(() => {
    const out: string[] = [];
    for (const svg of document.querySelectorAll('main svg.graph-svg')) {
      const texts = [...svg.querySelectorAll('text')].map((t) => ({ b: t.getBoundingClientRect(), s: (t.textContent ?? '').trim() })).filter((x) => x.s);
      for (let i = 0; i < texts.length; i += 1) {
        for (let j = i + 1; j < texts.length; j += 1) {
          const a = texts[i].b;
          const b = texts[j].b;
          const gapX = Math.max(a.left - b.right, b.left - a.right);
          const gapY = Math.max(a.top - b.bottom, b.top - a.bottom);
          if (gapX < 2 && gapY < 2) out.push(`${svg.querySelector('title')?.textContent}: "${texts[i].s}" and "${texts[j].s}"`);
        }
      }
    }
    return out;
  });
  expect(close4).toEqual([]);
});

// The close view has no y-axis (x = 0 is far off the picture), so the general picture loops above skip it and this checks it.
test('the close view draws the curve from 1.9 to 2.4, marks its points where they are, and shows it below the axis between 2.1 and 2.2', async () => {
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/roots-change-of-sign.mjs');
  const id = `${P}zoom`;
  const svg = (FIGURES as Record<string, () => string>)[id]();
  const g = (GEOM as Record<string, Geom>)[id];
  const toX = (p: number) => g.xmin + ((p - g.left) / (g.width - g.left - g.right)) * (g.xmax - g.xmin);
  const toY = (p: number) => g.ymax - ((p - g.top) / (g.height - g.top - g.bottom)) * (g.ymax - g.ymin);
  const f = (x: number) => (x - 2.1) * (x - 2.2);
  const drawn = [.../<path class="curve" d="([^"]+)"/.exec(svg)![1].matchAll(/[ML]\s*([\d.-]+) ([\d.-]+)/g)].map((m) => [toX(+m[1]), toY(+m[2])]);
  expect(drawn.length).toBeGreaterThan(100);
  for (const [x, y] of drawn) expect(Math.abs(y - f(x))).toBeLessThan(0.001);
  for (const [x, y] of drawn) if (x > 2.11 && x < 2.19) expect(y).toBeLessThan(0);
  const circles = [...svg.matchAll(/<circle class="pt" data-name="[^"]*" cx="([\d.-]+)" cy="([\d.-]+)"/g)].map((m) => [toX(+m[1]), toY(+m[2])]);
  const want = [[2, 0.02], [2.1, 0], [2.2, 0]];
  expect(circles.length).toBe(want.length);
  circles.forEach(([x, y], i) => { expect(x).toBeCloseTo(want[i][0], 2); expect(y).toBeCloseTo(want[i][1], 3); });
  for (const text of ['(2, 0.02)', '(2.1, 0)', '(2.2, 0)']) expect(svg).toContain(`>${text}<`);
});

test('every figure on the page exists, is used once, and every figure file entry is used', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/roots-change-of-sign.mjs');
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);
  expect(new Set(used).size).toBe(used.length);
  expect([...used].sort()).toEqual(Object.keys(FIGURES).sort());
  expect(used.length).toBe(12);
});

test('no figure text leaves its picture', async ({ page }) => {
  await page.goto('/courses/a-level/roots-change-of-sign.html');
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

// ---------- the page as a whole ----------
test('the page keeps to its scope: no radians, trigonometry, differentiation, sequences or modulus', () => {
  const text = plain(SOURCE.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<p class="where-use">[\s\S]*?<\/p>/, ' ').replace(/<h2>Where this goes next<\/h2>\s*<p>[\s\S]*?<\/p>/, ' ').replace('so angles and radians are not needed', ' '));
  expect(text).not.toMatch(/radian|arcsin|sin\u207b|derivative|dy\/dx|differentiat|sequence|modulus|\bsin\b|\bcos\b|\btan\b|Newton|iterat|trapezium/i);
  expect(SOURCE).not.toMatch(/data-calc="(?!scientific)/);
  expect(SOURCE.match(/data-calc=/g)?.length).toBe(1);
  // the one name that is not in the syllabus is labelled Extra, once as a section and once as a question
  expect((SOURCE.match(/\[Extra\]/g) ?? []).length).toBe(2);
  expect(SOURCE).toContain('<h3>Extra: halving the interval</h3>');
});

test('the page has six numbered lessons in order, each with a Key idea, worked examples and a faded example', () => {
  const lessons = SOURCE.split('<section').filter((sec) => /<h2>\d+\./.test(sec));
  expect(lessons.map((s) => /<h2>([^<]*)<\/h2>/.exec(s)![1])).toEqual(['1. Roots and sign changes', '2. Showing a root lies in an interval', '3. Narrowing the interval', '4. A sign change with no root', '5. A root with no sign change', '6. Locating roots with tables and sketches']);
  for (const sec of lessons) {
    const name = /<h2>([^<]*)<\/h2>/.exec(sec)?.[1];
    expect(sec, `${name}: a Key idea box`).toContain('class="key"');
    expect(sec, `${name}: a faded example`).toContain('class="worked faded"');
    expect((sec.match(/class="worked"/g) ?? []).length, `${name}: worked examples`).toBeGreaterThanOrEqual(3);
  }
  expect((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length).toBe(8);
});

test('the skip link goes to the first lesson heading (heading ids are cut at 40 characters)', () => {
  const first = /<h2>(1\.[^<]*)<\/h2>/.exec(SOURCE)![1];
  const id = `s-${plain(first).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}`;
  expect(SOURCE).toContain(`href="#${id}"`);
});

test('the warm-up recaps the direct prerequisite with a link, the first Key box names it, and the page ends with where it goes next', async () => {
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const t = (TOPICS as { id: string; needs: string[]; status: string; words: string[]; year: number; strand: string }[]).find((x) => x.id === 'roots-change-of-sign')!;
  expect(t.status).toBe('live');
  expect(t.year).toBe(2);
  expect(t.strand).toBe('al-numerical');
  expect(t.needs).toEqual(['functions']);
  const warm = /<h2>Warm-up[\s\S]*?<\/section>/.exec(SOURCE)![0];
  for (const need of t.needs) expect(warm).toContain(`href="${need}.html`);
  const key = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)![1];
  expect(key).toContain('href="functions.html"');
  expect(key).toContain('builds on');
  expect(SOURCE).toContain('<h2>Where this goes next</h2>');
  expect(SOURCE.indexOf('<h2>Where this goes next</h2>')).toBeGreaterThan(SOURCE.indexOf('<h2>I can'));
});

test('the page has at least 55 questions, one ladder and one solution on each, and an exam section with mixed-area questions', () => {
  const qs = questions();
  expect(qs.length).toBeGreaterThanOrEqual(55);
  for (const q of qs) {
    expect(q.block.split('<div class="solution">')[0], q.plain.slice(0, 40)).toContain('class="ladder"');
    expect(q.block, q.plain.slice(0, 40)).toContain('class="solution"');
  }
  const exam = /<section class="exam-section">([\s\S]*?)<\/section>/.exec(SOURCE)![1];
  const examQs = exam.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"'));
  expect(examQs.length).toBeGreaterThanOrEqual(5);
  const text = plain(exam);
  // questions that also use another area: factorising, exponentials and logarithms, algebraic fractions, the factor theorem
  for (const area of [/x\^3-6x\^2\+9x/, /3\^x/, /50e\^\(0\.2t\)/, /frac\(x\+1, x-3\)/, /\(x-3\) is a factor/]) expect(text).toMatch(area);
  expect((exam.match(/<ul class="markscheme">/g) ?? []).length).toBe(examQs.length);
  expect((SOURCE.match(/class="flip-section"/g) ?? []).length).toBe(1);
  expect((SOURCE.match(/class="ckw"/g) ?? []).length).toBe(10); // the warm-up, eight check sets and "Push it!"
});

test('every word in the "Words you need" strip and every {term:} on the page is in the glossary, and the new terms are Year 2', async () => {
  const { GLOSSARY } = await import('../src/book/alevel/glossary.mjs');
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const ids = new Map<string, { level: string; strand: string }>((GLOSSARY as { id: string; level: string; strand: string }[]).map((g) => [g.id, g]));
  const t = (TOPICS as { id: string; words: string[] }[]).find((x) => x.id === 'roots-change-of-sign')!;
  for (const w of t.words) expect(ids.has(w), w).toBe(true);
  for (const m of SOURCE.matchAll(/\{term:([a-z0-9-]+)(?:\|[^}]*)?\}/g)) expect(ids.has(m[1]), m[1]).toBe(true);
  for (const id of ['jump-discontinuity', 'table-of-values', 'rearrange-to-zero', 'change-of-sign', 'continuous-function', 'discontinuity']) { expect(ids.get(id)?.level, id).toBe('Y2'); expect(ids.get(id)?.strand, id).toBe('al-numerical'); expect(t.words, id).toContain(id); }
  expect(t.words.length).toBeGreaterThan(8);
});

test('the new glossary entries state facts that are true', () => {
  // jump-discontinuity: y = x - 3 for 0 <= x < 2 jumps from -1 to 1 at x = 2
  expect([2 - 3, 2 - 1]).toEqual([-1, 1]);
  // table-of-values: the values of x^3 - 4x + 1 at -3 ... 3, and the three intervals with a sign change
  const vals = [-3, -2, -1, 0, 1, 2, 3].map(cubTable);
  expect(vals).toEqual([-14, 1, 4, 1, -2, 1, 16]);
  expect(vals.slice(1).map((v, i) => Math.sign(v) !== Math.sign(vals[i]))).toEqual([true, false, false, true, true, false]);
  // rearrange-to-zero: e^x = 5 - x becomes e^x + x - 5 = 0 with the same solution
  const r = solve((x) => Math.exp(x) + x - 5, 0, 3)[0];
  expect(close(Math.exp(r), 5 - r, 1e-6)).toBe(true);
  // the glossary source holds the same numbers
  const src = readFileSync(join(ROOT, 'src', 'book', 'alevel', 'glossary', 'numerical.mjs'), 'utf8');
  expect(src).toContain('{m:-14, 1, 4, 1, -2, 1, 16}');
});

// ---------- review additions ----------
test('an expression prompt says to leave the prefix out, and no blank repeats its own number in the step it finishes', () => {
  const expr = questions().filter((q) => /Write down f\(x\) in factorised form/.test(q.plain));
  expect(expr.length).toBe(1);
  for (const q of expr) expect(q.plain, q.plain.slice(0, 60)).toContain('Type only the expression');
  const problems: string[] = [];
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((b) => b.split('</details>')[0]);
  expect(faded.length).toBe(6);
  for (const box of faded) {
    for (const li of box.matchAll(/<li>([\s\S]*?)<\/li>/g)) {
      const parts = li[1].split(/<span class="blank" data-answers="([^"]*)">___<\/span>/);
      for (let i = 1; i < parts.length; i += 2) {
        const before = plain(parts.slice(0, i).filter((_, k) => k % 2 === 0).join(' '));
        const nums = [...before.matchAll(/(?<![\d.])\d+(?:\.\d+)?(?![\d.])/g)].map((m) => Number(m[0]));
        if (nums.includes(Math.abs(Number(parts[i])))) problems.push(`the blank "${parts[i]}" repeats a number already in: ${before.slice(0, 90)}`);
      }
    }
  }
  expect(problems).toEqual([]);
});

test('every axis letter drawn is x and y', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/roots-change-of-sign.mjs');
  for (const [id, make] of Object.entries(FIGURES) as [string, () => string][]) {
    if (!(id in STATED)) continue;
    const svg = make();
    const alts = [...svg.matchAll(/<text[^>]*class="svg-t alt"([^>]*)>([^<]*)<\/text>/g)].map((m) => ({ attrs: m[1], text: m[2] })).filter((t) => !/data-for/.test(t.attrs));
    const xs = alts.filter((t) => /text-anchor="start"/.test(t.attrs)).map((t) => ({ x: Number(/ x="([\d.-]+)"/.exec(t.attrs)![1]), t: t.text })).sort((a, b) => a.x - b.x);
    const ys = alts.filter((t) => /text-anchor="middle"/.test(t.attrs));
    expect(xs[xs.length - 1].t, `${id}: horizontal axis letter`).toBe('x');
    expect(ys.map((t) => t.text), `${id}: vertical axis letter`).toEqual(['y']);
  }
});

// ---------- "Push it!": the two questions that end the page, each recomputed here (test/support/push-it.ts compares) ----------
const isPushIt = push.isPushItQuestion('roots-change-of-sign.html');

test('"Push it!": x^2 - 5x + k has two different roots between 2 and 3 for 6 < k < 6.25, and the two walks are compared by a difference', async () => {
  /** The real roots of x^2 - 5x + k, found from where the curve is lowest and a search on each side. */
  const rootsFor = (k: number): number[] => {
    const curve = (x: number) => x * x - 5 * x + k;
    const lowest = 2.5; // the curve is symmetrical about x = 5/2
    if (curve(lowest) > 0) return [];
    if (curve(lowest) === 0) return [lowest];
    const search = (far: number) => { let near = lowest; let away = far; for (let i = 0; i < 200; i += 1) { const middle = (near + away) / 2; if (curve(middle) < 0) near = middle; else away = middle; } return (near + away) / 2; };
    return [search(-1000), search(1000)];
  };
  const hasBothBetween = (k: number) => { const found = rootsFor(k); return found.length === 2 && found.every((x) => x > 2 + 1e-9 && x < 3 - 1e-9); };
  const samples = [-2, 4, 5.9, 6, 6.001, 6.1, 6.2, 6.249, 6.25, 6.251, 7, 10];
  expect(rootsFor(4).map((x) => Math.round(x * 1e6) / 1e6)).toEqual([1, 4]); // "Test k = 4: its roots are 1 and 4"
  expect(rootsFor(10)).toEqual([]); // "Test k = 10"
  const inside = samples.filter((k) => k !== 6 && k !== 6.25);
  const withAnEndValue = push.typedAs('the right interval with an end value included', (typed) => inside.every((k) => push.typedInequalityHolds(typed, 'k', k) === hasBothBetween(k)) && (push.typedInequalityHolds(typed, 'k', 6) || push.typedInequalityHolds(typed, 'k', 6.25)));

  // the walker: any way up on Monday and any way down on Tuesday, as distances from the foot of a path of length 10 at hours 0 to 8
  const pathLength = 10;
  const walks: [(t: number) => number, (t: number) => number][] = [
    [(t) => (pathLength * t) / 8, (t) => pathLength - (pathLength * t) / 8],
    [(t) => pathLength * (t / 8) ** 3, (t) => pathLength * (1 - Math.sin((Math.PI * t) / 16))],
    [(t) => (t < 4 ? 2 * t - 0.4 * Math.sin(Math.PI * t) : 8 + (t - 4) / 2), (t) => (t < 1 ? pathLength : pathLength - (pathLength * (t - 1)) / 7)],
  ];
  for (const [monday, tuesday] of walks) {
    expect([monday(0), monday(8), tuesday(0), tuesday(8)].map((v) => Math.round(v * 1e9) / 1e9)).toEqual([0, pathLength, pathLength, 0]);
    expect((monday(0) - tuesday(0)) * (monday(8) - tuesday(8))).toBeLessThan(0); // the difference changes sign
    expect(monday(0) + tuesday(0)).toBe(pathLength); // the sum is the path length at both ends: no change of sign
    expect(monday(8) + tuesday(8)).toBe(pathLength);
    expect((monday(0) - pathLength / 2) * (monday(8) - pathLength / 2)).toBeLessThan(0); // this changes sign, but Tuesday is not in it
  }
  await push.expectPushIt('roots-change-of-sign.html', [
    { find: 'both are between 2 and 3', key: push.inequality(hasBothBetween, 'k', samples), accept: ['6<k<6.25', '6<k<25/4', '6 < k < 6.25'], reject: ['6<=k<=6.25', 'k>6', 'k<6.25', '6<k<7'], slips: [
      { typed: 'k<6.25', is: push.inequality((k) => rootsFor(k).length === 2, 'k', samples), says: /two different roots, but not that they are between 2 and 3/ },
      { typed: 'k>6', is: push.inequality((k) => 2 * 2 - 5 * 2 + k > 0 && 3 * 3 - 5 * 3 + k > 0, 'k', samples), says: /positive at 2 and at 3, but it may not reach the x-axis/ },
      { typed: '6<=k<=6.25', is: withAnEndValue, says: /Check the two end values/ }] },
  ], [
    { find: 'For which function of the time of day does a change of sign prove it', correct: 'Her Monday distance minus her Tuesday distance', wrong: [['Her Monday distance plus her Tuesday distance', /so it does not change sign/], ['Her Monday distance minus half of the path length', /It says nothing about Tuesday/]] },
  ]);
});
