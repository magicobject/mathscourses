import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import * as push from './support/push-it';

// Checks for the Integrating with partial fractions page that a general test cannot make:
//   - every typed key is RECOMPUTED here from the question's own integrand or equation: an indefinite integral is right when ITS
//     derivative (found numerically) is the integrand; a definite integral is found by numerical integration; a list of letters
//     (A, B, C) is found by putting the pieces back over the common bottom. Nothing is retyped from the page;
//   - every wrong-answer value is recomputed from the slip its message names, and the message is checked for that slip;
//   - the shared checker compares typed algebra as written, so every key that contains a function name or a modulus is "value" mode and
//     is listed in full; a list of plausible WRONG forms of each such key is tried and every one must be refused;
//   - every multiple-choice key is decided from the maths, and every blank in a "Now you finish it" box is recomputed;
//   - every worked example is recomputed: each partial-fractions identity, each integral (by differentiating the stated answer) and each
//     definite value;
//   - every figure is read back from its SVG: each curve, each shaded region (by its area), each point, each guide line; every label
//     is nearest its own item, off every curve, and 4px clear of every other label; no question figure gives its answer.
const ROOT = join(__dirname, '..');
const SOURCE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'integration-fractions.html'), 'utf8');
const PI = Math.PI;
const ln = Math.log;
type Fn = (x: number) => number;
const close = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

// ---------- numerical tools, written here and not taken from the page or the figure code ----------
/** The numerical derivative of f at x (central difference). */
const D = (f: Fn, x: number, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
/** The integral of fn from a to b by Simpson's rule with n strips (n even). */
function I(fn: Fn, a: number, b: number, n = 20000): number {
  const h = (b - a) / n;
  let s = fn(a) + fn(b);
  for (let i = 1; i < n; i += 1) s += fn(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}
/** The solution of f(x) = 0 between lo and hi, where f changes sign once (bisection). */
function bisect(f: Fn, lo: number, hi: number): number {
  let a = lo;
  let b = hi;
  for (let k = 0; k < 80; k += 1) { const m = (a + b) / 2; if (Math.sign(f(m)) === Math.sign(f(a))) a = m; else b = m; }
  return (a + b) / 2;
}
/** The rank of a matrix (Gaussian elimination), used to decide whether a set of partial fractions can make every top. */
function rank(m: number[][]): number {
  const a = m.map((r) => [...r]);
  let r = 0;
  for (let c = 0; c < a[0].length && r < a.length; c += 1) {
    let p = r;
    for (let i = r; i < a.length; i += 1) if (Math.abs(a[i][c]) > Math.abs(a[p][c])) p = i;
    if (Math.abs(a[p][c]) < 1e-9) continue;
    [a[r], a[p]] = [a[p], a[r]];
    for (let i = r + 1; i < a.length; i += 1) { const f = a[i][c] / a[r][c]; for (let k = c; k < a[0].length; k += 1) a[i][k] -= f * a[r][k]; }
    r += 1;
  }
  return r;
}

// ---------- reading the page ----------
const ENTITIES: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"', minus: '-', ldquo: '"', rdquo: '"', rsquo: "'", nbsp: ' ', times: '*', divide: '/', hellip: '...', middot: '.', plusmn: '\u00b1', prime: "'" };
const decode = (t: string) => t.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&([a-z0-9]+);/gi, (m, n) => ENTITIES[n] ?? m);
const plain = (h: string) => decode(h.replace(/\{m:([^}]*)\}/g, (_, t: string) => t.replace(/</g, '&lt;')).replace(/<[^>]+>/g, '').replace(/\{m:/g, '').replace(/\}/g, '')).replace(/\s+/g, ' ').trim();

/** The number a typed form stands for: 12/5, 3ln3, ln(16/7), -ln6, 5ln3-2, 1+3ln2, 3ln(3)-2ln(2)+1. */
function one(s: string): number {
  let e = s.replace(/\s+/g, '').replace(/^[a-z]+=/, '');
  e = e.replace(/(\d|\))(ln)/g, '$1*$2').replace(/\)\(/g, ')*(').replace(/(\d)\(/g, '$1*(');
  e = e.replace(/ln(\d+\.?\d*)/g, 'ln($1)').replace(/ln/g, 'Math.log');
  if (!/^[\d.+\-*/()]*$/.test(e.replace(/Math\.log/g, ''))) throw new Error(`cannot read "${s}" as a number (${e})`);
  return new Function(`return (${e});`)() as number;
}
const val = (raw: string): number[] => [one(decode(raw).toLowerCase())];
const sameList = (a: number[], b: number[], tol = 1e-9) => a.length === b.length && a.every((v, i) => close(v, b[i], tol));
const list = (x: number | number[]) => (Array.isArray(x) ? [...x] : [x]).sort((a, b) => a - b);
/** The numbers in a typed list of letters: 2,1 and A=2, B=1 and (2,1) and "2 and 1". */
const nums = (t: string) => (decode(t).match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);

/** The value at x of a typed expression such as 3ln|x+1|+ln|x-3|+c, 2ln(x)-3/(x+2)+c, -4(2x+1)^(-1)+c, (5x+10)/((x+3)(x-2)) (c counts as 0). */
function ev(src: string, x: number): number {
  let bars = 0;
  const s = decode(src).toLowerCase().replace(/\s+/g, '').replace(/^(y|dy\/dx)=/, '').replace(/\|/g, () => { bars += 1; return bars % 2 ? '(abs(' : '))'; });
  let i = 0;
  const peek = () => s[i];
  const FN: Record<string, (v: number) => number> = { ln, abs: Math.abs };
  const atomNum = (): number => {
    const m = /^\d*\.?\d+/.exec(s.slice(i));
    if (m) { i += m[0].length; return Number(m[0]); }
    if (peek() === 'x') { i += 1; return x; }
    throw new Error(`cannot read "${src}" at ${i}`);
  };
  const expo = (): number => {
    if (peek() === '(') { i += 1; const v = expr(); i += 1; return v; }
    if (peek() === '-') { i += 1; return -expo(); }
    return atomNum();
  };
  const primary = (): number => {
    if (peek() === '(') { i += 1; const v = expr(); if (peek() !== ')') throw new Error(`bracket in "${src}"`); i += 1; return v; }
    if (/[\d.]/.test(peek() ?? '')) return atomNum();
    const m = /^(ln|abs|x|c)/.exec(s.slice(i));
    if (!m) throw new Error(`cannot read "${src}" at ${i}`);
    i += m[0].length;
    if (m[0] === 'x') return x;
    if (m[0] === 'c') return 0;
    let arg: number;
    if (peek() === '(') { i += 1; arg = expr(); i += 1; } else {
      const a = /^\d*\.?\d*x?/.exec(s.slice(i))![0];
      if (!a) throw new Error(`no argument in "${src}"`);
      i += a.length;
      arg = a === 'x' ? x : a.endsWith('x') ? Number(a.slice(0, -1) || 1) * x : Number(a);
    }
    return FN[m[0]](arg);
  };
  const power = (): number => { const b = primary(); if (peek() === '^') { i += 1; return b ** expo(); } return b; };
  const unary = (): number => { if (peek() === '-') { i += 1; return -unary(); } if (peek() === '+') { i += 1; return unary(); } return power(); };
  const term = (): number => {
    let v = unary();
    for (;;) {
      const c = peek();
      if (c === '*') { i += 1; v *= unary(); } else if (c === '/') { i += 1; v /= unary(); } else if (c !== undefined && /[\d.(a-z]/.test(c)) v *= unary(); else return v;
    }
  };
  function expr(): number {
    let v = term();
    while (peek() === '+' || peek() === '-') { const o = s[i]; i += 1; const r = term(); v = o === '+' ? v + r : v - r; }
    return v;
  }
  const out = expr();
  if (i !== s.length) throw new Error(`trailing text in "${src}" at ${i}`);
  return out;
}

type Wrong = { values: string[]; text: string; claimed: boolean };
type Question = { plain: string; mode: string; type: string; answers: string[]; wrongs: Wrong[]; hints: string[]; block: string; solution: string };
function questions(): Question[] {
  return SOURCE.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"')).map((block) => {
    const attrs = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
    const answers = decode(/data-answers="([^"]*)"/.exec(attrs)?.[1] ?? '').split(';').map((x) => x.trim()).filter(Boolean);
    const wrongList = /<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '';
    const wrongs = [...wrongList.matchAll(/<li(?: class="[^"]*")? data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ values: decode(m[1]).split(';').map((x) => x.trim()).filter(Boolean), text: m[2], claimed: false }));
    const hints = [...(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1]));
    return { plain: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''), mode: /data-mode="([^"]*)"/.exec(attrs)?.[1] ?? 'value', type: /data-type="([^"]*)"/.exec(attrs)?.[1] ?? '', answers, wrongs, hints, block, solution: plain(/<div class="solution">([\s\S]*?)<\/div>/.exec(block)?.[1] ?? '') };
  });
}
const typedQs = () => questions().filter((q) => q.type !== 'mc');
const mcQs = () => questions().filter((q) => q.type === 'mc');

// ---------- the typed questions, each with the maths that decides its key ----------
// kind 'anti': an indefinite integral. Each key is an antiderivative of f (its derivative is f), written with + c.
// kind 'fn':   a function: each key equals `target` at every x.
// kind 'num':  a number: each key is the recomputed value.
// kind 'list': letters in order (A, B, C): each key has these numbers.
type FnSlip = { typed: string; g: Fn; says: RegExp; noC?: boolean };
type NumSlip = { typed: string; calc: number | number[]; says: RegExp };
type Case =
  | { find: string; kind: 'anti'; f: Fn; xs: number[]; slips: FnSlip[] }
  | { find: string; kind: 'fn'; target: Fn; xs: number[]; slips: FnSlip[] }
  | { find: string; kind: 'num'; answer: number; slips: NumSlip[] }
  | { find: string; kind: 'list'; answer: number[]; slips: NumSlip[] };
const anti = (find: string, f: Fn, xs: number[], slips: FnSlip[]): Case => ({ find, kind: 'anti', f, xs, slips });
const fnc = (find: string, target: Fn, xs: number[], slips: FnSlip[]): Case => ({ find, kind: 'fn', target, xs, slips });
const num = (find: string, answer: number, slips: NumSlip[] = []): Case => ({ find, kind: 'num', answer, slips });
const lst = (find: string, answer: number[], slips: NumSlip[] = []): Case => ({ find, kind: 'list', answer, slips });
const S = (typed: string, g: Fn, says: RegExp, o: Partial<FnSlip> = {}): FnSlip => ({ typed, g, says, ...o });
const N = (typed: string, calc: number | number[], says: RegExp): NumSlip => ({ typed, calc, says });

/** The curve whose gradient is given and which passes through (x0, y0). */
const through = (grad: Fn, x0: number, y0: number): Fn => (x) => y0 + I(grad, x0, x, 4000);
const lg = (v: number) => ln(Math.abs(v));

const CASES: Case[] = [
  // ----- warm-up and recap -----
  anti('Find int() frac(8, x) dx', (x) => 8 / x, [0.5, 1.4, 2.6], [S('8ln(x)', (x) => 8 * ln(x), /left out \+ c/, { noC: true }), S('(1/8)ln(x)+c', (x) => ln(x) / 8, /divided by 8/)]),
  anti('Find int() frac(1, 3x-1) dx', (x) => 1 / (3 * x - 1), [0.6, 1.4, 2.5], [S('ln(3x-1)+c', (x) => ln(3 * x - 1), /did not divide by a/), S('3ln(3x-1)+c', (x) => 3 * ln(3 * x - 1), /multiplied by a/)]),
  lst('Write frac(5x+7, (x+1)(x+2))', [2, 3], [N('A=2,B=-3', [2, -3], /lost a minus sign when you found B/)]),
  num('Write 3 ln 2+ln 5 as a single logarithm', ln(40), [N('ln13', ln(13), /added the numbers inside/), N('ln30', ln(30), /wrote 3 ln 2 as ln 6/)]),
  anti('Find int() 6x^(-2) dx', (x) => 6 / (x * x), [0.5, 1.4, 2.6], [S('6/x+c', (x) => 6 / x, /lost the minus sign/), S('-6/x', (x) => -6 / x, /left out \+ c/, { noC: true })]),
  // ----- lesson 1 -----
  anti('Find int() frac(6, 2x+7) dx', (x) => 6 / (2 * x + 7), [-1.2, 0.5, 2.7], [S('6ln(2x+7)+c', (x) => 6 * ln(2 * x + 7), /did not divide the numerator 6 by p = 2/), S('12ln(2x+7)+c', (x) => 12 * ln(2 * x + 7), /multiplied by p/), S('3ln(2x+7)', (x) => 3 * ln(2 * x + 7), /left out \+ c/, { noC: true })]),
  anti('Find int() frac(5, 2x-1) dx', (x) => 5 / (2 * x - 1), [0.8, 1.5, 3], [S('5ln(2x-1)+c', (x) => 5 * ln(2 * x - 1), /did not divide the numerator 5 by p = 2/), S('(2/5)ln(2x-1)+c', (x) => 0.4 * ln(2 * x - 1), /divided p by A instead of A by p/)]),
  anti('Find int() frac(8, 5-4x) dx', (x) => 8 / (5 - 4 * x), [-0.6, 0.2, 1.1], [S('2ln(5-4x)+c', (x) => 2 * ln(5 - 4 * x), /lost the minus sign/), S('-8ln(5-4x)+c', (x) => -8 * ln(5 - 4 * x), /did not divide the numerator 8 by p/)]),
  num('Find the exact value of int(1, 4) frac(6, 2x+1) dx', I((x) => 6 / (2 * x + 1), 1, 4), [N('6ln3', 6 * ln(3), /did not divide the numerator 6 by p = 2/), N('3ln6', 3 * ln(6), /subtracted the numbers inside/)]),
  // ----- lesson 2 -----
  anti('Find int() frac(8, (2x+1)^2) dx', (x) => 8 / (2 * x + 1) ** 2, [-0.3, 0.3, 1.1, 2.4], [S('4/(2x+1)+c', (x) => 4 / (2 * x + 1), /lost the minus sign/), S('-8/(2x+1)+c', (x) => -8 / (2 * x + 1), /did not divide by p = 2/), S('4ln(2x+1)+c', (x) => 4 * ln(2 * x + 1), /used the logarithm rule/)]),
  anti('Find int() frac(3, (x-2)^2) dx', (x) => 3 / (x - 2) ** 2, [2.5, 3.4, 5], [S('3/(x-2)+c', (x) => 3 / (x - 2), /lost the minus sign/), S('-3/(x-2)', (x) => -3 / (x - 2), /left out \+ c/, { noC: true })]),
  anti('Find int() frac(6, (1-2x)^2) dx', (x) => 6 / (1 - 2 * x) ** 2, [-1, -0.4, 0.2], [S('-3/(1-2x)+c', (x) => -3 / (1 - 2 * x), /did not allow for p = -2 being negative/), S('-6/(1-2x)+c', (x) => -6 / (1 - 2 * x), /did not divide by p = -2/)]),
  num('Find the exact value of int(1, 3) frac(12, (3x-1)^2) dx', I((x) => 12 / (3 * x - 1) ** 2, 1, 3), [N('-1/2', -0.5, /put in only the upper limit/), N('-3/2', -1.5, /subtracted the wrong way round/)]),
  // ----- lesson 3 -----
  anti('Find int() frac(4x-8, (x+1)(x-3)) dx', (x) => (4 * x - 8) / ((x + 1) * (x - 3)), [3.4, 4.5, 7], [S('ln(x+1)+3ln(x-3)+c', (x) => ln(x + 1) + 3 * ln(x - 3), /put the letters with the wrong brackets/), S('3ln(x+1)+ln(x-3)', (x) => 3 * ln(x + 1) + ln(x - 3), /left out \+ c/, { noC: true })]),
  anti('Find int() frac(6, (x-1)(x+2)) dx', (x) => 6 / ((x - 1) * (x + 2)), [1.5, 2.5, 6], [S('2ln(x-1)+2ln(x+2)+c', (x) => 2 * ln(x - 1) + 2 * ln(x + 2), /lost a minus sign when you found B/), S('6ln(x-1)-6ln(x+2)+c', (x) => 6 * ln(x - 1) - 6 * ln(x + 2), /left out the division by the other bracket/)]),
  anti('Find int() frac(10x-1, (2x+1)(x-1)) dx', (x) => (10 * x - 1) / ((2 * x + 1) * (x - 1)), [1.5, 2.4, 5], [S('4ln(2x+1)+3ln(x-1)+c', (x) => 4 * ln(2 * x + 1) + 3 * ln(x - 1), /did not divide A = 4 by p = 2/), S('8ln(2x+1)+3ln(x-1)+c', (x) => 8 * ln(2 * x + 1) + 3 * ln(x - 1), /multiplied A = 4 by p = 2/)]),
  num('Find the exact value of int(0, 1) frac(1, (x+1)(x+2)) dx', I((x) => 1 / ((x + 1) * (x + 2)), 0, 1), [N('ln(2/3)', ln(2 / 3), /put in only the upper limit/), N('ln(3/4)', ln(3 / 4), /subtracted the wrong way round/)]),
  // ----- lesson 4 -----
  anti('Find int() frac(2x^2+10x+4, (x-1)(x+1)(x+3)) dx', (x) => (2 * x * x + 10 * x + 4) / ((x - 1) * (x + 1) * (x + 3)), [1.4, 2.2, 5], [S('2ln(x-1)+ln(x+1)+ln(x+3)+c', (x) => 2 * ln(x - 1) + ln(x + 1) + ln(x + 3), /lost a minus sign when you found C/)]),
  anti('Find int() frac(3x+7, (x+2)^2) dx', (x) => (3 * x + 7) / (x + 2) ** 2, [-1.3, 0.2, 2], [S('3ln(x+2)+1/(x+2)+c', (x) => 3 * ln(x + 2) + 1 / (x + 2), /lost the minus sign on the fraction/), S('4ln(x+2)+c', (x) => 4 * ln(x + 2), /used a logarithm for the squared piece/)]),
  anti('Find int() frac(x^2+6x+2, x(x+1)^2) dx', (x) => (x * x + 6 * x + 2) / (x * (x + 1) ** 2), [0.4, 1.2, 3], [S('2ln(x)-ln(x+1)+3/(x+1)+c', (x) => 2 * ln(x) - ln(x + 1) + 3 / (x + 1), /lost a minus sign in the last term/), S('2ln(x)+ln(x+1)-3/(x+1)+c', (x) => 2 * ln(x) + ln(x + 1) - 3 / (x + 1), /set B equal to 1/)]),
  num('Find the exact value of int(0, 1) frac(3x+5, (x+1)^2) dx', I((x) => (3 * x + 5) / (x + 1) ** 2, 0, 1), [N('3ln2-1', 3 * ln(2) - 1, /put in only the upper limit for the fraction piece/)]),
  // ----- lesson 5 -----
  num('Find the exact value of int(-1, 1) frac(5, (x-2)(x+3)) dx', I((x) => 5 / ((x - 2) * (x + 3)), -1, 1), [N('ln6', ln(6), /lost the sign/), N('-ln4', -ln(4), /put in only the upper limit/)]),
  num('Given that int(2, 4) frac(6, (x-1)(x+2)) dx=ln k', Math.exp(I((x) => 6 / ((x - 1) * (x + 2)), 2, 4)), [N('2', 2, /read 2 ln 2 as ln 2/), N('1.386', ln(4), /value of the integral, ln 4/)]),
  num('Given that int(0, k) frac(6, 2x+1) dx=3 ln 7', bisect((k) => I((x) => 6 / (2 * x + 1), 0, k, 2000) - 3 * ln(7), 0.01, 10), [N('7', 7, /value of 2k\+1/), N('3.5', 3.5, /solved 2k=7/)]),
  num('Find the exact value of int(2, 5) frac(3, (x-1)(x+2)) dx', I((x) => 3 / ((x - 1) * (x + 2)), 2, 5), [N('ln(7/16)', ln(7 / 16), /subtracted the wrong way round/), N('ln(4/7)', ln(4 / 7), /put in only the upper limit/)]),
  // ----- lesson 6 -----
  anti('Find int() frac(4x+2, x^2+x+7) dx', (x) => (4 * x + 2) / (x * x + x + 7), [-1, 0.5, 2], [S('ln(x^2+x+7)+c', (x) => ln(x * x + x + 7), /left out the multiple/), S('4ln(x^2+x+7)+c', (x) => 4 * ln(x * x + x + 7), /used the 4 from the numerator/)]),
  anti('Find int() frac(7x+5, x^2+2x-3) dx', (x) => (7 * x + 5) / (x * x + 2 * x - 3), [1.4, 2.2, 5], [S('4ln(x-1)+3ln(x+3)+c', (x) => 4 * ln(x - 1) + 3 * ln(x + 3), /put the letters with the wrong brackets/), S('ln(x^2+2x-3)+c', (x) => ln(x * x + 2 * x - 3), /took the logarithm of the whole denominator/)]),
  anti('Find int() frac(8, x^2-4) dx', (x) => 8 / (x * x - 4), [2.5, 3.3, 6], [S('2ln(x-2)+2ln(x+2)+c', (x) => 2 * ln(x - 2) + 2 * ln(x + 2), /lost a minus sign when you found B/), S('8ln(x-2)-8ln(x+2)+c', (x) => 8 * ln(x - 2) - 8 * ln(x + 2), /did not divide by the other bracket/)]),
  anti('Find int() frac(3x+5, x^2) dx', (x) => (3 * x + 5) / (x * x), [0.5, 1.5, 3], [S('3ln(x)+5/x+c', (x) => 3 * ln(x) + 5 / x, /lost the minus sign on the fraction/), S('3ln(x)-5/x', (x) => 3 * ln(x) - 5 / x, /left out \+ c/, { noC: true })]),
  anti('Find int() frac(x^2+5x+4, x(x+2)) dx', (x) => (x * x + 5 * x + 4) / (x * (x + 2)), [0.4, 1.3, 3], [S('2ln(x)+ln(x+2)+c', (x) => 2 * ln(x) + ln(x + 2), /left out the whole part/), S('x+ln(x)+2ln(x+2)+c', (x) => x + ln(x) + 2 * ln(x + 2), /swapped the letters/)]),
  // ----- flip it -----
  fnc('Given that int() f(x) dx=ln(x+3)+4 ln(x-2)+c', (x) => D((t) => ln(t + 3) + 4 * ln(t - 2), x), [2.5, 3.7, 6], [S('5/((x+3)(x-2))', (x) => 5 / ((x + 3) * (x - 2)), /did not multiply each numerator by the other bracket/), S('(2x+1)/((x+3)(x-2))', (x) => (2 * x + 1) / ((x + 3) * (x - 2)), /left out the multiplier 4/)]),
  fnc('Given that int() g(x) dx=ln(x+2)-frac(5, x+2)+c', (x) => D((t) => ln(t + 2) - 5 / (t + 2), x), [-1.5, 0.3, 2.2], [S('(x-3)/(x+2)^2', (x) => (x - 3) / (x + 2) ** 2, /lost a sign when you differentiated/)]),
  // ----- mixed review -----
  fnc('A curve has gradient frac(dy, dx)=frac(4, (2x+1)^2)', through((x) => 4 / (2 * x + 1) ** 2, 0, 3), [-0.3, 0.3, 1.2, 2.5], [S('-2/(2x+1)', (x) => -2 / (2 * x + 1), /left out the constant/), S('3-2/(2x+1)', (x) => 3 - 2 / (2 * x + 1), /used c = 3/)]),
  num('Find the exact value of int(1, 3) frac(2, x(x+2)) dx', I((x) => 2 / (x * (x + 2)), 1, 3), [N('ln(5/9)', ln(5 / 9), /subtracted the wrong way round/), N('ln(3/5)', ln(3 / 5), /put in only the upper limit/)]),
  anti('Find int() frac(2x+1, x^2+x-6) dx', (x) => (2 * x + 1) / (x * x + x - 6), [2.5, 3.4, 6], [S('2ln(x^2+x-6)+c', (x) => 2 * ln(x * x + x - 6), /used the 2 from the numerator/), S('ln(x^2+x-6)', (x) => ln(x * x + x - 6), /left out \+ c/, { noC: true })]),
  num('Find the exact value of int(0, 2) frac(5x+2, (x+1)^2) dx', I((x) => (5 * x + 2) / (x + 1) ** 2, 0, 2), [N('5ln3+2', 5 * ln(3) + 2, /integrated/)]),
  // ----- exam style -----
  lst('Find the numbers A and B such that frac(3x+7, (x+1)(x+3))', [2, 1], [N('A=2,B=-1', [2, -1], /lost a minus sign when you found B/)]),
  num('The area of the region R in part (a) is ln k', Math.exp(I((x) => (3 * x + 7) / ((x + 1) * (x + 3)), 1, 3)), [N('96', 96, /put in only the upper limit/), N('1.792', ln(6), /value of the area, ln 6/)]),
  num('Find the gradient of the curve C in part (a)', D((x) => (3 * x + 7) / ((x + 1) * (x + 3)), 1), [N('9/16', 9 / 16, /lost the minus sign/), N('-1/2', -0.5, /left out the second piece/)]),
  lst('Find the numbers A, B and C such that', [3, -2, 4], [N('3,-2,-4', [3, -2, -4], /lost a minus sign when you found C/), N('3,-3,4', [3, -3, 4], /took the x\^2 terms on the left as 0/)]),
  num('Find the exact area of the region R in part (a). Give your answer in the form', I((x) => (x * x + 8 * x + 3) / (x * (x + 1) ** 2), 1, 3), [N('3ln3-4ln2-1', 3 * ln(3) - 4 * ln(2) - 1, /put in only the upper limit/), N('3ln3-2ln2-1', 3 * ln(3) - 2 * ln(2) - 1, /subtracted the wrong way round/)]),
  lst('Find the numbers A and B such that frac(3, (x+1)(x+4))', [1, -1], [N('A=3,B=-3', [3, -3], /left out the division by the other bracket/)]),
  num('Given that int(0, k) frac(3, (x+1)(x+4)) dx=ln 2', 2, [N('-7', -7, /put in only the upper limit/)]),
];

const keyFn = (k: string) => (x: number) => ev(k, x);

test('every typed key is recomputed from the maths, and every wrong-answer value is tied to the slip its message names', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const qs = typedQs();
  const problems: string[] = [];
  const checked = new Set<Question>();
  for (const c of CASES) {
    const found = qs.filter((q) => q.plain.includes(c.find));
    if (found.length !== 1) { problems.push(`"${c.find}" matches ${found.length} typed questions`); continue; }
    const q = found[0];
    checked.add(q);
    if (q.answers.length === 0) problems.push(`${c.find}: no key`);
    if (c.kind === 'anti' || c.kind === 'fn') {
      const xs = c.xs;
      const target: Fn = c.kind === 'anti' ? c.f : c.target;
      for (const k of q.answers) {
        if (c.kind === 'anti') {
          if (!/\+c$|^c[+-]/.test(k)) problems.push(`${c.find}: key "${k}" must have + c`);
          for (const x of xs) if (!close(D(keyFn(k), x), target(x), 1e-5)) problems.push(`${c.find}: the derivative of key "${k}" is ${D(keyFn(k), x)} at x=${x}, expected ${target(x)}`);
        } else for (const x of xs) if (!close(ev(k, x), target(x), 1e-5)) problems.push(`${c.find}: key "${k}" is ${ev(k, x)} at x=${x}, expected ${target(x)}`);
      }
      for (const s of c.slips) {
        const li = q.wrongs.find((w) => matches(s.typed, w.values, q.mode));
        if (!li) { problems.push(`${c.find}: no wrong-answer entry accepts the slip "${s.typed}"`); continue; }
        li.claimed = true;
        if (!s.says.test(plain(li.text))) problems.push(`${c.find}: the message for "${s.typed}" does not name the slip ${s.says}: ${plain(li.text).slice(0, 120)}`);
        if (matches(s.typed, q.answers, q.mode)) problems.push(`${c.find}: the slip "${s.typed}" is also a right answer`);
        // every form listed with the slip is what the slip works out to
        for (const v of li.values) for (const x of xs) if (!close(ev(v, x), s.g(x), 1e-6)) problems.push(`${c.find}: "${v}" is listed with the slip "${s.typed}" but is ${ev(v, x)} at x=${x}, not ${s.g(x)}`);
        for (const x of xs) if (!close(ev(s.typed, x), s.g(x), 1e-6)) problems.push(`${c.find}: the slip "${s.typed}" is not what its working gives at x=${x}`);
        if (s.noC) {
          if (c.kind !== 'anti') problems.push(`${c.find}: a left-out + c slip on a question that does not need + c`);
          if (/\+c$/.test(s.typed)) problems.push(`${c.find}: the slip "${s.typed}" has + c`);
          for (const x of xs) if (!close(D(keyFn(s.typed), x), target(x), 1e-5)) problems.push(`${c.find}: the left-out + c slip "${s.typed}" should be an antiderivative apart from the constant`);
        } else if (!xs.some((x) => !close(c.kind === 'anti' ? D(keyFn(s.typed), x) : ev(s.typed, x), target(x), 1e-4))) problems.push(`${c.find}: the slip "${s.typed}" equals the key`);
      }
    } else {
      const want = c.kind === 'list' ? c.answer : [c.answer];
      if (want.some((v) => !Number.isFinite(v))) problems.push(`${c.find}: the recomputed answer is not a number`);
      const read = (v: string) => (c.kind === 'list' ? nums(v) : val(v));
      for (const k of q.answers) if (!sameList(read(k), want, 1e-6)) problems.push(`${c.find}: key "${k}" is ${read(k)} but the recomputed answer is ${want}`);
      for (const s of c.slips) {
        const li = q.wrongs.find((w) => matches(s.typed, w.values, q.mode));
        if (!li) { problems.push(`${c.find}: no wrong-answer entry accepts the slip "${s.typed}"`); continue; }
        li.claimed = true;
        if (!s.says.test(plain(li.text))) problems.push(`${c.find}: the message for "${s.typed}" does not name the slip ${s.says}: ${plain(li.text).slice(0, 120)}`);
        if (matches(s.typed, q.answers, q.mode)) problems.push(`${c.find}: the slip "${s.typed}" is also a right answer`);
        const calc = Array.isArray(s.calc) ? s.calc : [s.calc];
        const isDecimal = /That is the decimal value|That is the value of the (integral|area)/.test(plain(li.text));
        if (!isDecimal && sameList(read(s.typed), want, 1e-3)) problems.push(`${c.find}: the slip "${s.typed}" has the same value as the key`);
        const tol = isDecimal ? 0.006 : 6e-3;
        if (!sameList(read(s.typed), calc, tol)) problems.push(`${c.find}: the slip "${s.typed}" is not what its working gives, ${calc}`);
        for (const v of li.values) if (!sameList(read(v), calc, tol)) problems.push(`${c.find}: "${v}" is listed with the slip but is not ${calc}`);
      }
    }
    for (const w of q.wrongs) {
      if (w.claimed) continue;
      // a rounded decimal for an exact logarithm is claimed here
      if (/That is the decimal value/.test(plain(w.text)) && c.kind === 'num') {
        w.claimed = true;
        if (!q.answers.some((a) => /ln/.test(a))) problems.push(`${c.find}: a decimal slip on a question that does not ask for an exact answer`);
        for (const v of w.values) if (Math.abs(val(v)[0] - c.answer) > 0.006) problems.push(`${c.find}: the decimal "${v}" is not the value ${c.answer}`);
        continue;
      }
      problems.push(`${c.find}: wrong-answer entry "${w.values.slice(0, 2).join(' | ')}" has no recomputed slip`);
    }
  }
  // the typed "Push it!" questions are recomputed in their own test at the end of this file
  for (const q of qs) if (!checked.has(q) && !isPushIt(q.block)) problems.push(`no recomputed key for: ${q.plain.slice(0, 70)}`);
  expect(CASES.length).toBe(typedQs().filter((q) => !isPushIt(q.block)).length);
  expect(questions().length).toBe(57); // 55 and the two "Push it!" questions
  expect(problems).toEqual([]);
});

test('no hint gives the answer, and a "Type it like" example is never the key', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const problems: string[] = [];
  for (const q of typedQs()) {
    const spaceless = (t: string) => t.replace(/\s+/g, '');
    for (const h of q.hints) for (const k of q.answers) if (k.length >= 3 && spaceless(h).includes(spaceless(k))) problems.push(`a hint of "${q.plain.slice(0, 50)}" contains the key ${k}: ${h}`);
    const m = /(?:Type|type) (?:it|them|A and B in that order,|A, B and C in that order,|only the right-hand side|the right-hand side,) ?(?:as a fraction, )?like (.*?)\.?$/.exec(q.plain);
    if (m && matches(m[1], q.answers, q.mode)) problems.push(`"${m[1]}" is the key of: ${q.plain.slice(0, 60)}`);
    if (m) for (const k of q.answers) if (spaceless(m[1]) === spaceless(k)) problems.push(`the example "${m[1]}" is a key`);
  }
  expect(problems).toEqual([]);
});

// ---------- multiple-choice keys, decided from the maths ----------
const options = (find: string) => {
  const q = mcQs().filter((x) => x.plain.includes(find));
  expect(q.length, find).toBe(1);
  return [...q[0].block.matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].filter((m) => m[1]).map((m) => ({ correct: m[1] === ' data-correct', why: decode(m[2] ?? ''), text: plain(m[3]) }));
};
const correctText = (find: string) => options(find).find((o) => o.correct)?.text ?? '';

test('multiple-choice keys: each correct option is the one the maths gives, and each reason quotes right facts', () => {
  expect(mcQs().length).toBe(12);
  // warm-up: a bottom (x+1)^2 (x-3) needs three letters; the three tops 1, x, x^2 must all be makeable, which needs rank 3
  const column = (d: Fn) => [1.5, 2.5, 4, 5.5].map((x) => 1 / d(x));
  const full = [column((x) => x + 1), column((x) => (x + 1) ** 2), column((x) => x - 3)];
  const missingSquare = [column((x) => (x + 1) ** 2), column((x) => x - 3)];
  const missingSingle = [column((x) => x + 1), column((x) => x - 3)];
  // A, B, C make a top of degree at most 2 when the vectors A/(x+1) + B/(x+1)^2 + C/(x-3), times the bottom, span the quadratics (rank 3)
  const tops = (cols: number[][]) => { const bottom = (x: number) => (x + 1) ** 2 * (x - 3); return cols.map((col) => col.map((v, i) => v * bottom([1.5, 2.5, 4, 5.5][i]))); };
  expect(rank(tops(full))).toBe(3);
  expect(rank(tops(missingSquare))).toBe(2);
  expect(rank(tops(missingSingle))).toBe(2);
  expect(correctText('Which form of partial fractions does it need')).toBe('A/(x + 1) + B/(x + 1)^2 + C/(x - 3)');
  // lesson 1: for x < 4 the derivative of ln|x-4| is 1/(x-4); ln(x-4) does not exist; -ln|x-4| has the wrong sign
  for (const x of [0.5, 2.5, 3.6]) {
    expect(D((t) => lg(t - 4), x)).toBeCloseTo(1 / (x - 4), 5);
    expect(Number.isNaN(ln(x - 4))).toBe(true);
    expect(D((t) => -lg(t - 4), x)).toBeCloseTo(-1 / (x - 4), 5);
  }
  expect(correctText('Which is int() frac(1, x-4) dx')).toBe('ln|x - 4| + c');
  // lesson 2: only 1/(3x+2) has a logarithm; the other two have antiderivatives that are powers
  for (const x of [0.4, 1.7]) {
    expect(D((t) => ln(3 * t + 2) / 3, x)).toBeCloseTo(1 / (3 * x + 2), 6);
    expect(D((t) => -1 / (3 * (3 * t + 2)), x)).toBeCloseTo(1 / (3 * x + 2) ** 2, 6);
    expect(D((t) => -5 / (6 * (3 * t + 2) ** 2), x)).toBeCloseTo(5 / (3 * x + 2) ** 3, 5);
  }
  expect(correctText('Which of these integrals gives a logarithm')).toBe('the integral of 1/(3x + 2)');
  // lesson 3: the derivative of the bottom x^2+3x+2 is 2x+3, and 3x+1 is not a multiple of it; the split of the fraction is -2/(x+1) + 5/(x+2)
  const ratios = [0.5, 1.5, 2.5].map((x) => (3 * x + 1) / (2 * x + 3));
  expect(close(ratios[0], ratios[1], 1e-6) && close(ratios[1], ratios[2], 1e-6)).toBe(false);
  for (const x of [0.5, 1.7, 3]) expect(-2 / (x + 1) + 5 / (x + 2)).toBeCloseTo((3 * x + 1) / ((x + 1) * (x + 2)), 9);
  expect(ln(6) + ln(2)).toBeCloseTo(ln(12), 12);
  expect(correctText('What is wrong with this')).toBe('The numerator 3x + 1 is not the derivative of the denominator, so this rule does not apply');
  // lesson 4: the derivative of 2 ln(x-1) - 5/(x-1) is 2/(x-1) + 5/(x-1)^2; the other options differentiate to something else
  for (const x of [1.4, 2.2, 4]) {
    expect(D((t) => 2 * ln(t - 1) - 5 / (t - 1), x)).toBeCloseTo(2 / (x - 1) + 5 / (x - 1) ** 2, 5);
    expect(D((t) => 2 * ln(t - 1) + 5 / (t - 1), x)).toBeCloseTo(2 / (x - 1) - 5 / (x - 1) ** 2, 5);
    expect(D((t) => 2 * ln(t - 1) + 5 * ln(t - 1), x)).toBeCloseTo(7 / (x - 1), 5);
  }
  expect(correctText('Which is int() (frac(2, x-1)+frac(5, (x-1)^2)) dx')).toBe('2 ln(x - 1) - 5/(x - 1) + c');
  // lesson 5: the bottom x-3 is 0 at x = 3, which is inside (0, 4) and outside (0, 2) and (4, 6)
  const inside = (a: number, b: number) => a < 3 && 3 < b;
  expect([inside(0, 4), inside(0, 2), inside(4, 6)]).toEqual([true, false, false]);
  expect(correctText('Which of these definite integrals cannot be found')).toBe('the integral of 1/(x - 3) from 0 to 4');
  expect(I((x) => 1 / (x - 3), 0, 2)).toBeLessThan(0);
  // lesson 6: only the third integral has two different straight-line brackets and a top of lower degree; the first is f'/f; the second splits as 1/x + 3/x^2
  for (const x of [0.5, 2]) { expect(D((t) => ln(t * t + 1), x)).toBeCloseTo((2 * x) / (x * x + 1), 6); expect(1 / x + 3 / (x * x)).toBeCloseTo((x + 3) / (x * x), 9); expect(D((t) => ln(t) - 3 / t, x)).toBeCloseTo((x + 3) / (x * x), 6); }
  expect(correctText('Which of these integrals needs partial fractions')).toBe('the integral of 3/((x + 1)(x + 4))');
  // flip: the derivative of 3 ln(x-1) + 4/(x-1) is 3/(x-1) - 4/(x-1)^2
  for (const x of [1.3, 2.4, 5]) {
    expect(D((t) => 3 * ln(t - 1) + 4 / (t - 1), x)).toBeCloseTo(3 / (x - 1) - 4 / (x - 1) ** 2, 5);
    expect(D((t) => 3 * ln(t - 1) - 4 / (t - 1), x)).toBeCloseTo(3 / (x - 1) + 4 / (x - 1) ** 2, 5);
    expect(D((t) => 3 * ln(t - 1) + 4 * ln(t - 1), x)).toBeCloseTo(7 / (x - 1), 5);
  }
  expect(correctText('Which function has the derivative')).toBe('3 ln(x - 1) + 4/(x - 1)');
  // Ana: 6 ln|3x+1| differentiates to 18/(3x+1), three times too big; 2 ln|3x+1| to 6/(3x+1)
  for (const x of [0.3, 1.4]) { expect(D((t) => 6 * lg(3 * t + 1), x)).toBeCloseTo(18 / (3 * x + 1), 5); expect(D((t) => 2 * lg(3 * t + 1), x)).toBeCloseTo(6 / (3 * x + 1), 5); expect(18 / 6).toBe(3); }
  expect(correctText('Ana says')).toBe('She did not divide by 3. The answer is 2 ln|3x + 1| + c');
  // Ben: 5 ln|x+2| differentiates to 5/(x+2), not 5/(x+2)^2; -5/(x+2) differentiates to 5/(x+2)^2
  for (const x of [0.3, 1.4]) { expect(D((t) => 5 * lg(t + 2), x)).toBeCloseTo(5 / (x + 2), 6); expect(D((t) => -5 / (t + 2), x)).toBeCloseTo(5 / (x + 2) ** 2, 6); }
  expect(correctText('Ben says')).toBe('A squared bracket does not give a logarithm. The answer is -5/(x + 2) + c');
  // Cam: 1/(x-1) + 1/(x+2) is (2x+1)/((x-1)(x+2)); the right pieces are 1/3 and -1/3
  for (const x of [2, 3.5]) { expect(1 / (x - 1) + 1 / (x + 2)).toBeCloseTo((2 * x + 1) / ((x - 1) * (x + 2)), 9); expect(1 / (3 * (x - 1)) - 1 / (3 * (x + 2))).toBeCloseTo(1 / ((x - 1) * (x + 2)), 9); }
  expect(correctText('Cam says')).toBe('He did not find A and B. The two pieces are 1/3 and -1/3 of those he used');
  // Dee: the bottom x-2 is 0 at x = 2, inside (0, 4); ln(x-2) does not exist for x < 2; ln 2 - ln 2 = 0 is not an area
  expect(Number.isNaN(ln(0.5 - 2))).toBe(true);
  expect(lg(4 - 2) - lg(0 - 2)).toBeCloseTo(0, 12);
  expect(correctText('Dee says')).toBe('The denominator is 0 at x = 2, between the limits, so the integral cannot be found');
  expect(I((x) => 1 / Math.abs(x - 2), 2.001, 4, 20000)).toBeGreaterThan(7);
  // flip text: the derivative of ln(x+2) - 5/(x+2) for the second flip question: 1/(x+2) + 5/(x+2)^2
  for (const x of [0.4, 2]) expect(D((t) => ln(t + 2) - 5 / (t + 2), x)).toBeCloseTo((x + 7) / (x + 2) ** 2, 6);
});

// ---------- the worked examples, recomputed ----------
type Ident = { top: Fn; bottom: Fn; pieces: Fn[] };
test('every partial-fractions identity in a worked example, a question and a note is true at several values of x', () => {
  const ids: Ident[] = [
    { top: (x) => 3 * x + 5, bottom: (x) => (x + 1) * (x + 2), pieces: [(x) => 2 / (x + 1), (x) => 1 / (x + 2)] }, // lead, figure 3, glossary
    { top: (x) => 3 * x + 6, bottom: (x) => (x - 2) * (x + 1), pieces: [(x) => 4 / (x - 2), (x) => -1 / (x + 1)] },
    { top: () => 5, bottom: (x) => (x - 1) * (x + 4), pieces: [(x) => 1 / (x - 1), (x) => -1 / (x + 4)] },
    { top: (x) => 7 * x + 4, bottom: (x) => (2 * x - 1) * (x + 2), pieces: [(x) => 3 / (2 * x - 1), (x) => 2 / (x + 2)] },
    { top: (x) => x + 7, bottom: (x) => (x + 1) * (x + 3), pieces: [(x) => 3 / (x + 1), (x) => -2 / (x + 3)] },
    { top: (x) => 6 * x * x + 2 * x - 2, bottom: (x) => x * (x - 1) * (x + 2), pieces: [(x) => 1 / x, (x) => 2 / (x - 1), (x) => 3 / (x + 2)] },
    { top: (x) => 3 * x * x + 9 * x - 3, bottom: (x) => (x - 1) * (x + 2) ** 2, pieces: [(x) => 1 / (x - 1), (x) => 2 / (x + 2), (x) => 3 / (x + 2) ** 2] },
    { top: (x) => 2 * x + 5, bottom: (x) => (x + 1) ** 2, pieces: [(x) => 2 / (x + 1), (x) => 3 / (x + 1) ** 2] },
    { top: (x) => 3 * x + 13, bottom: (x) => (x + 3) ** 2, pieces: [(x) => 3 / (x + 3), (x) => 4 / (x + 3) ** 2] },
    { top: () => 4, bottom: (x) => (x - 1) * (x + 3), pieces: [(x) => 1 / (x - 1), (x) => -1 / (x + 3)] },
    { top: (x) => 2 * x, bottom: (x) => (x - 1) * (x + 1), pieces: [(x) => 1 / (x - 1), (x) => 1 / (x + 1)] },
    { top: () => 3, bottom: (x) => x * (x + 3), pieces: [(x) => 1 / x, (x) => -1 / (x + 3)] },
    { top: (x) => 3 * x + 1, bottom: (x) => x * x - x - 6, pieces: [(x) => 2 / (x - 3), (x) => 1 / (x + 2)] },
    { top: () => 6, bottom: (x) => x * x - 9, pieces: [(x) => 1 / (x - 3), (x) => -1 / (x + 3)] },
    { top: () => 5, bottom: (x) => x * x + x - 6, pieces: [(x) => 1 / (x - 2), (x) => -1 / (x + 3)] },
    { top: (x) => x * x + 3 * x + 4, bottom: (x) => (x + 1) * (x + 2), pieces: [() => 1, (x) => 2 / (x + 1), (x) => -2 / (x + 2)] }, // [Extra]
    { top: (x) => 7 * x + 5, bottom: (x) => (x - 1) * (x + 2), pieces: [(x) => 4 / (x - 1), (x) => 3 / (x + 2)] }, // flip grid
    { top: (x) => 7 * x + 8, bottom: (x) => (x + 1) * (x + 2), pieces: [(x) => 1 / (x + 1), (x) => 6 / (x + 2)] }, // flip worked example
    { top: (x) => 3 * x + 7, bottom: (x) => (x + 1) * (x + 3), pieces: [(x) => 2 / (x + 1), (x) => 1 / (x + 3)] }, // exam 1
    { top: (x) => x * x + 8 * x + 3, bottom: (x) => x * (x + 1) ** 2, pieces: [(x) => 3 / x, (x) => -2 / (x + 1), (x) => 4 / (x + 1) ** 2] }, // exam 2
  ];
  for (const [n, id] of ids.entries()) for (const x of [0.37, 1.9, 4.3, 7.1]) expect(id.top(x) / id.bottom(x), `identity ${n} at x=${x}`).toBeCloseTo(id.pieces.reduce((s, p) => s + p(x), 0), 9);
  // the lead sentence and the figure pieces
  expect(SOURCE).toContain('{m:frac(3x+5, (x+1)(x+2))} has two brackets in the {term:denominator|denominator}');
});

test('every integral a worked example states is the one whose derivative is the integrand, and every definite value is right', () => {
  const anti: [string, Fn, string, number[]][] = [
    ['12/(4x+3)', (x) => 12 / (4 * x + 3), '3ln(4x+3)', [-0.5, 0.4, 2]],
    ['10/(3-2x)', (x) => 10 / (3 - 2 * x), '-5ln(3-2x)', [-2, 0.3, 1.4]],
    ['5/(2x-3), x<3/2', (x) => 5 / (2 * x - 3), '(5/2)ln|2x-3|', [-2, 0, 1.2]],
    ['15/(3x+2)', (x) => 15 / (3 * x + 2), '5ln(3x+2)', [-0.5, 0.4, 2]],
    ['6/(2x+1)^2', (x) => 6 / (2 * x + 1) ** 2, '-3/(2x+1)', [-0.3, 0.4, 2]],
    ['3/(1-x)^2', (x) => 3 / (1 - x) ** 2, '3/(1-x)', [-2, 0, 0.8]],
    ['10/(5x-1)^2', (x) => 10 / (5 * x - 1) ** 2, '-2/(5x-1)', [0.3, 0.8, 3]],
    ['(3x+6)/((x-2)(x+1))', (x) => (3 * x + 6) / ((x - 2) * (x + 1)), '4ln(x-2)-ln(x+1)', [2.4, 3.3, 8]],
    ['5/((x-1)(x+4))', (x) => 5 / ((x - 1) * (x + 4)), 'ln(x-1)-ln(x+4)', [1.4, 2.3, 8]],
    ['(7x+4)/((2x-1)(x+2))', (x) => (7 * x + 4) / ((2 * x - 1) * (x + 2)), '(3/2)ln(2x-1)+2ln(x+2)', [0.7, 1.9, 5]],
    ['(x+7)/((x+1)(x+3))', (x) => (x + 7) / ((x + 1) * (x + 3)), '3ln(x+1)-2ln(x+3)', [-0.7, 0.4, 5]],
    ['(6x^2+2x-2)/(x(x-1)(x+2))', (x) => (6 * x * x + 2 * x - 2) / (x * (x - 1) * (x + 2)), 'ln(x)+2ln(x-1)+3ln(x+2)', [1.3, 2.4, 6]],
    ['(3x^2+9x-3)/((x-1)(x+2)^2)', (x) => (3 * x * x + 9 * x - 3) / ((x - 1) * (x + 2) ** 2), 'ln(x-1)+2ln(x+2)-3/(x+2)', [1.3, 2.4, 6]],
    ['(2x+5)/(x+1)^2', (x) => (2 * x + 5) / (x + 1) ** 2, '2ln(x+1)-3/(x+1)', [-0.7, 0.4, 5]],
    ['(3x+13)/(x+3)^2', (x) => (3 * x + 13) / (x + 3) ** 2, '3ln(x+3)-4/(x+3)', [-2.5, 0.4, 5]],
    ['(2x+3)/(x^2+3x+5)', (x) => (2 * x + 3) / (x * x + 3 * x + 5), 'ln(x^2+3x+5)', [-3, 0.4, 5]],
    ['(3x+1)/(x^2-x-6)', (x) => (3 * x + 1) / (x * x - x - 6), '2ln(x-3)+ln(x+2)', [3.4, 4.5, 9]],
    ['6/(x^2-9)', (x) => 6 / (x * x - 9), 'ln(x-3)-ln(x+3)', [3.4, 4.5, 9]],
    ['5/(x^2+x-6)', (x) => 5 / (x * x + x - 6), 'ln(x-2)-ln(x+3)', [2.4, 3.5, 9]],
    ['(x+4)/x^2', (x) => (x + 4) / (x * x), 'ln(x)-4/x', [0.4, 1.5, 6]],
    ['(x^2+3x+4)/((x+1)(x+2))', (x) => (x * x + 3 * x + 4) / ((x + 1) * (x + 2)), 'x+2ln(x+1)-2ln(x+2)', [-0.7, 0.4, 5]],
    ['4/(x-1)+3/(x+2)', (x) => 4 / (x - 1) + 3 / (x + 2), '4ln(x-1)+3ln(x+2)', [1.4, 2.5, 7]],
    ['(3x+5)/((x+1)(x+2))', (x) => (3 * x + 5) / ((x + 1) * (x + 2)), '2ln(x+1)+ln(x+2)', [-0.5, 0.6, 4]],
  ];
  for (const [name, f, key, xs] of anti) for (const x of xs) expect(D(keyFn(key), x), `${name} at x=${x}`).toBeCloseTo(f(x), 5);
  // the three-term and constant pieces named in the text
  for (const x of [0.5, 1.6]) { expect(D((t) => 3 * lg(3 * t + 1) / 3, x)).toBeCloseTo(3 / (3 * x + 1), 6); expect(D((t) => ln(t + 1) + 6 * ln(t + 2), x)).toBeCloseTo((7 * x + 8) / ((x + 1) * (x + 2)), 6); }
  // definite values
  expect(I((x) => 3 / (2 * x + 1), 0, 2)).toBeCloseTo(1.5 * ln(5), 8);
  expect(1.5 * ln(5)).toBeCloseTo(2.414, 3);
  expect(I((x) => 4 / (x + 1) ** 2, 0, 1)).toBeCloseTo(2, 8);
  expect(I((x) => 6 / (2 * x + 1) ** 2, 0, 2)).toBeCloseTo(2.4, 8);
  expect(I((x) => (3 * x + 5) / ((x + 1) * (x + 2)), 0, 2)).toBeCloseTo(2 * ln(3) + ln(2), 8);
  expect(2 * ln(3) + ln(2)).toBeCloseTo(ln(18), 12);
  expect(ln(18)).toBeCloseTo(2.89, 2);
  expect(I((x) => (3 * x * x + 9 * x - 3) / ((x - 1) * (x + 2) ** 2), 2, 4)).toBeCloseTo(ln(27 / 4) + 0.25, 8);
  expect(ln(27 / 4) + 0.25).toBeCloseTo(2.16, 2);
  expect(I((x) => 4 / ((x - 1) * (x + 3)), -2, 0)).toBeCloseTo(-2 * ln(3), 8);
  expect(2 * ln(3)).toBeCloseTo(2.2, 1);
  expect(I((x) => (2 * x) / (x * x - 1), 2, 3)).toBeCloseTo(ln(8 / 3), 8);
  expect(I((x) => 4 / (2 * x + 1), 0, 2)).toBeCloseTo(2 * ln(5), 8);
  expect(I((x) => 3 / (x * (x + 3)), 1, 2)).toBeCloseTo(ln(8 / 5), 8);
  expect(ln(8 / 5)).toBeCloseTo(0.47, 2);
  expect(ln(2) + ln(4) - ln(5)).toBeCloseTo(ln(8 / 5), 12);
  expect(ln(3) + 2 * ln(6) - 2 * ln(4) + 0.25).toBeCloseTo(I((x) => (3 * x * x + 9 * x - 3) / ((x - 1) * (x + 2) ** 2), 2, 4), 8);
  expect(ln(3) + 2 * ln(1.5)).toBeCloseTo(ln(27 / 4), 12);
  expect(3 * ln(2) + 1).toBeCloseTo(3.0794, 3);
  expect(5 * ln(3) - 2).toBeCloseTo(3.4931, 3);
  // the unknown limit: 2 ln(2k+1) = 2 ln 5 at k = 2, and the bracket 2x+1 is positive from 0 to 2
  expect(I((x) => 4 / (2 * x + 1), 0, 2)).toBeCloseTo(2 * ln(5), 8);
  expect(I((x) => 6 / (2 * x + 1), 0, 3)).toBeCloseTo(3 * ln(7), 8);
  expect(I((x) => 3 / ((x + 1) * (x + 4)), 0, 2)).toBeCloseTo(ln(2), 8);
  // f'/f agrees with partial fractions: 2x/(x^2-1) has the integral ln(x^2-1) = ln(x-1) + ln(x+1)
  for (const x of [1.4, 2.5]) { expect(ln(x * x - 1)).toBeCloseTo(ln(x - 1) + ln(x + 1), 12); expect(D((t) => ln(t * t - 1), x)).toBeCloseTo((2 * x) / (x * x - 1), 6); }
  // the discriminant of x^2+3x+5 is negative
  expect(3 * 3 - 4 * 1 * 5).toBe(-11);
  expect(1 - 28).toBeLessThan(0);
  // x^2+3x+4 = 1(x^2+3x+2) + 2 and x^2+5x+4 = 1(x^2+2x) + (3x+4)
  for (const x of [0.5, 3]) { expect(x * x + 3 * x + 4).toBeCloseTo(x * x + 3 * x + 2 + 2, 12); expect(x * x + 5 * x + 4).toBeCloseTo(x * x + 2 * x + 3 * x + 4, 12); }
  // the derivative of the bottom x^2+3x+2 is 2x+3 (so the top of the lesson 3 multiple choice is not a multiple of it)
  expect(D((x) => x * x + 3 * x + 2, 1.5)).toBeCloseTo(6, 5);
  // the curve y = 1/(x-1) is not integrable across 1: the integral from 1.0001 to 3 is large
  expect(I((x) => 1 / (x - 1), 1.0001, 3, 200000)).toBeGreaterThan(8);
});

test('the blanks in every "Now you finish it" are recomputed', () => {
  const blanks = [...SOURCE.matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => decode(m[1]).split(';'));
  const check = (i: number, f: (k: string) => boolean) => blanks[i].forEach((k) => expect(f(k), `blank ${i} "${k}"`).toBe(true));
  expect(blanks.length).toBe(19);
  // 1: int 15/(3x+2): p = 3, 15/p = 5, the integral is 5 ln(3x+2)
  check(0, (k) => close(Number(k), 3, 1e-12));
  check(1, (k) => close(Number(k), 15 / 3, 1e-12));
  check(2, (k) => close(Number(k), 15 / 3, 1e-12) && [0.2, 1, 3].every((x) => close(D((t) => Number(k) * ln(3 * t + 2), x), 15 / (3 * x + 2), 1e-5)));
  // 2: int 10/(5x-1)^2: p = 5, 10/p = 2, the integral is -2/(5x-1)
  check(3, (k) => close(Number(k), 5, 1e-12));
  check(4, (k) => close(Number(k), 10 / 5, 1e-12));
  check(5, (k) => [0.4, 1, 3].every((x) => close(D((t) => -ev(k, t), x), 10 / (5 * x - 1) ** 2, 1e-5)));
  // 3: (x+7)/((x+1)(x+3)): A = 3, B = -2, and the integral
  check(6, (k) => close(Number(k), 3, 1e-12) && close((-1 + 7) / (-1 + 3), Number(k), 1e-12));
  check(7, (k) => close(Number(k), -2, 1e-12) && close((-3 + 7) / (-3 + 1), Number(k), 1e-12));
  check(8, (k) => [-0.5, 0.6, 3].every((x) => close(D(keyFn(k), x), (x + 7) / ((x + 1) * (x + 3)), 1e-5)) && /\+c$|^c[+-]/.test(k));
  // 4: (3x+13)/(x+3)^2: A = 3, B = 13 - 9 = 4, and the integral
  check(9, (k) => close(Number(k), 3, 1e-12));
  check(10, (k) => close(Number(k), 13 - 3 * 3, 1e-12));
  check(11, (k) => [-2, 0.5, 4].every((x) => close(D(keyFn(k), x), (3 * x + 13) / (x + 3) ** 2, 1e-5)));
  // 5: 3/(x(x+3)): A = 1, B = -1, and 2*4/5 = 8/5
  check(12, (k) => close(Number(k), 1, 1e-12) && close(3 / (0 + 3), Number(k), 1e-12));
  check(13, (k) => close(Number(k), -1, 1e-12) && close(3 / -3, Number(k), 1e-12));
  check(14, (k) => close(Number(k), (2 * 4) / 1, 1e-12));
  // 6: 5/(x^2+x-6): the bottom factorises as (x-2)(x+3), A = 1, B = -1, and the integral
  check(15, (k) => [0.5, 3, 7].every((x) => close(ev(k, x), x * x + x - 6, 1e-9)));
  check(16, (k) => close(Number(k), 1, 1e-12) && close(5 / (2 + 3), Number(k), 1e-12));
  check(17, (k) => close(Number(k), -1, 1e-12) && close(5 / (-3 - 2), Number(k), 1e-12));
  check(18, (k) => [2.5, 4, 8].every((x) => close(D(keyFn(k), x), 5 / (x * x + x - 6), 1e-5)));
});

// ---------- the rules the lessons state, with their conditions ----------
test('the rules the lessons state are true, and the page states their conditions', () => {
  // lesson 1: d/dx [ (A/p) ln(px+q) ] = A/(px+q), for a positive bracket; with the modulus for a negative one
  for (const [A, p, q] of [[12, 4, 3], [10, -2, 3], [5, 2, -3], [7, -3, 1], [9, 1, 5]]) for (const x of [-4.1, 0.3, 2.7]) {
    if ((p * x + q) === 0) continue;
    expect(D((t) => (A / p) * lg(p * t + q), x), `A=${A} p=${p} q=${q} x=${x}`).toBeCloseTo(A / (p * x + q), 5);
  }
  // lesson 2: d/dx [ -A / (p(px+q)) ] = A/(px+q)^2
  for (const [A, p, q] of [[6, 2, 1], [3, -1, 1], [10, 5, -1], [4, 1, 1], [5, -3, 2]]) for (const x of [-4.1, 0.3, 2.7]) {
    if ((p * x + q) === 0) continue;
    expect(D((t) => -A / (p * (p * t + q)), x), `A=${A} p=${p} q=${q} x=${x}`).toBeCloseTo(A / (p * x + q) ** 2, 5);
  }
  // the log laws the page states
  expect(ln(3) + ln(4)).toBeCloseTo(ln(12), 12);
  expect(ln(12) - ln(4)).toBeCloseTo(ln(3), 12);
  expect(5 * ln(2)).toBeCloseTo(ln(32), 12);
  expect(lg(-3)).toBeCloseTo(ln(3), 12);
  // the difference of two squares: 2a/(x^2-a^2) = 1/(x-a) - 1/(x+a)
  for (const a of [2, 3, 5]) for (const x of [6.1, 9.3]) expect((2 * a) / (x * x - a * a)).toBeCloseTo(1 / (x - a) - 1 / (x + a), 10);
  // the geometry of lesson 4: the bracket (x-b)^2 is never negative, and the curve of figure 4 has a vertical line at x = 1
  expect(SOURCE).toContain('{m:int() frac(A, p x+q) dx=frac(A, p) ln(abs(p x+q))+c}, for {m:p != 0}, on any interval where {m:p x+q != 0}');
  expect(SOURCE).toContain('{m:int() frac(A, (p x+q)^2) dx=-frac(A, p(p x+q))+c}, for {m:p != 0}, on any interval where {m:p x+q != 0}');
  expect(SOURCE).toContain('<p><b>Key idea:</b> integrating {m:frac(A, p x+q)}. <b>[Rebuild]</b></p>');
  expect(SOURCE).toContain('<p><b>Key idea:</b> integrating {m:frac(A, (p x+q)^2)}. <b>[Rebuild]</b></p>');
  expect(SOURCE).toContain('Where {m:p x+q} is positive you may write {m:ln(p x+q)}.');
  expect(SOURCE).toContain('The curve has an asymptote there, and no area can be found.');
  expect(SOURCE).toContain('There is no logarithm and no modulus. Only the power {m:-1} gives a logarithm.');
  expect(SOURCE).toContain('Do not write the logarithm of the whole denominator.');
  expect(SOURCE).toContain('The logarithms may be combined with the log laws');
  expect(SOURCE).toContain('A definite integral is a signed area. It is negative where the curve is below the x-axis. The area itself is the positive number.');
  expect(SOURCE).toContain('Check that every bracket is positive at your k.');
  expect(SOURCE).toContain('The integral needs the inverse tangent, which is in Further Pure.');
  expect(SOURCE).toContain('<b>[Given]</b> in the AQA and OCR booklets');
});

test('the page states its scope, its board coverage and the conventions for typing', () => {
  expect((SOURCE.match(/data-calc=/g) ?? []).length).toBe(1);
  expect(SOURCE).toMatch(/^<main class="book strand-al-integration" data-book-page="topic" data-topic="integration-fractions" data-calc="scientific">/);
  expect([...SOURCE].filter((c) => c.charCodeAt(0) > 126)).toEqual([]);
  // exam 3(b)'s answer form uses letters that clash with neither 3(a)'s A and B nor the bracket p x+q
  expect(SOURCE).toContain('Give your answer in the form {m:r ln 3+s ln 2+t}, where r, s and t are whole numbers.');
  expect(SOURCE).not.toMatch(/\{m:(a ln 3\+b ln 2\+c|p ln 3\+q ln 2\+r)\}/);
  expect(SOURCE).not.toMatch(/\b(just|simply|obviously|easy|clearly|easily)\b/i);
  expect(SOURCE).not.toMatch(/data-[a-z-]+="[^"]*[<>][^"]*"/);
  expect(SOURCE).not.toMatch(/\b(always|every|all) (exam )?boards?\b/i);
  // board coverage: the straight-line brackets are in every specification; the two [Extra] parts are in none
  expect(SOURCE).toContain('The lessons use only straight-line brackets in the denominator, a repeated bracket included: each of the four specifications this course follows lists them.');
  expect(SOURCE).toContain('Two parts in lesson 6 are marked <b>[Extra]</b>: none of those four specifications states them');
  expect((SOURCE.match(/\[Extra\]/g) ?? []).length).toBeGreaterThanOrEqual(5);
  expect(SOURCE).toContain('none of the four specifications this course follows states it.');
  expect(SOURCE).toContain('None of the four specifications this course follows states this idea.');
  expect(SOURCE).toContain('Check your own board&rsquo;s booklet');
  // typing conventions are said, and every key that needs + c is in questions that say so
  expect(SOURCE).toContain('Every integral without limits ends in + c');
  expect(SOURCE).toContain('A definite integral has no + c.');
  expect(SOURCE).toContain('To type a modulus, write ln|x+1|.');
  const needC = typedQs().filter((q) => /Include \+ c/.test(q.plain));
  expect(needC.length).toBeGreaterThanOrEqual(20);
  for (const q of needC) expect(q.answers.every((a) => /\+c$|^c[+-]/.test(a)), q.plain.slice(0, 50)).toBe(true);
  for (const q of typedQs().filter((x) => /int\(\d|int\(-/.test(x.plain) || /exact (value|area)/.test(x.plain))) expect(q.answers.every((a) => !/\+c$/.test(a)), q.plain.slice(0, 50)).toBe(true);
  // the page is about integration and partial fractions only: no substitution, parts or product rule is used as a method
  expect(SOURCE).not.toMatch(/integration by parts is used|substitution is used/i);
  // the intervals for a logarithm are said in the questions that need them: every question with a logarithm in its key gives an interval or a modulus
  for (const q of typedQs().filter((x) => x.answers.some((a) => /ln/.test(a)) && /int\(\)/.test(x.plain) && !/x\^2\+x\+7|x\^2\+x-6/.test(x.plain))) expect(q.plain, q.plain.slice(0, 50)).toMatch(/for \{?m?:?x|, for x|for x/);
});

test('the page has the questions, sets, figures and sections the book asks for', () => {
  const qs = questions();
  expect(qs.length).toBe(57);
  expect(CASES.length + 12 + 2).toBe(qs.length); // 12 multiple-choice questions and the two typed "Push it!" questions
  expect([...SOURCE.matchAll(/<h2>(\d)\. ([^<]*)/g)].map((m) => `${m[1]}. ${m[2].trim()}`)).toEqual(['1. One bracket in the denominator', '2. A squared bracket in the denominator', '3. Two different brackets', '4. Three brackets, and a repeated bracket', '5. Exact values of definite integrals', '6. Partial fractions, or another method?']);
  expect((SOURCE.match(/<section class="ckw">/g) ?? []).length).toBe(10); // nine, and "Push it!"
  expect((SOURCE.match(/class="flip-section"/g) ?? []).length).toBe(1);
  expect((SOURCE.match(/class="worked faded"/g) ?? []).length).toBe(6);
  expect((SOURCE.match(/<div class="worked">/g) ?? []).length).toBe(25);
  for (const h of ['<h2>Warm-up:', '<h2>Exam style</h2>', '<h2>Why it works</h2>', '<h2>Common traps</h2>', '<h2>I can&hellip;</h2>', '<h2>Where this goes next</h2>', '<h2>Spot the mistake</h2>', '<h2>Check your knowledge: mixed review</h2>', '<h2>Flip it:']) expect(SOURCE).toContain(h);
  expect((SOURCE.match(/<ul class="markscheme">/g) ?? []).length).toBe(7);
  // exam style mixes areas at least twice: a gradient (differentiation) and a logarithm equation
  const exam = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  expect(exam).toMatch(/Find the gradient of the curve C/);
  expect(exam).toMatch(/find the exact value of k/);
  expect(exam).toMatch(/data-marks="5"/);
  expect((exam.match(/data-marks=/g) ?? []).length).toBe(7);
  // each question has one solution and one ladder of at least two hints; a question figure comes straight after the question text
  for (const q of qs) { expect(q.hints.length, q.plain.slice(0, 50)).toBeGreaterThanOrEqual(2); expect((q.block.match(/class="solution"/g) ?? []).length, q.plain.slice(0, 40)).toBe(1); }
  for (const q of qs.filter((x) => /\{fig:integration-fractions-q-/.test(x.block.split('<ol class="ladder">')[0]))) expect(q.block, q.plain.slice(0, 60)).toMatch(/<p class="qtext">[\s\S]*?<\/p>\s*<figure class="qfig-lg">\{fig:integration-fractions-q-[a-z-]+\}<\/figure>\s*<ol class="ladder">/);
  // the mark scheme uses only numbers and forms that appear in that question's text or working
  for (const m of SOURCE.matchAll(/<div class="q"[^>]*data-marks[\s\S]*?<\/div>\s*<\/div>/g)) {
    const text = plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(m[0])![1] + (/<div class="solution">([\s\S]*?)<ul class="markscheme">/.exec(m[0])?.[1] ?? ''));
    const marks = plain(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(m[0])![1]);
    const compact = (t: string) => t.replace(/\s+/g, '');
    for (const f of marks.matchAll(/frac\(\d+, \d+\)|\b\d+\.\d+\b/g)) expect(compact(text), `mark scheme "${f[0]}" is in the working`).toContain(compact(f[0]));
  }
});

test('the skip link goes to the first lesson heading (heading ids are cut at 40 characters)', () => {
  const heading = /<h2>(1\. [^<]*)<\/h2>/.exec(SOURCE)?.[1] ?? '';
  const slug = decode(heading).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  expect(`#s-${slug}`).toBe(/href="(#s-[^"]*)">Skip to the lesson/.exec(SOURCE)?.[1]);
});

test('the first Key box links the two direct prerequisites, only those, and the warm-up links each; the glossary has every word', async () => {
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const row = (TOPICS as { id: string; needs: string[]; status: string; words: string[]; year: number }[]).find((t) => t.id === 'integration-fractions')!;
  expect(row.status).toBe('live');
  expect(row.year).toBe(2);
  expect([...row.needs].sort()).toEqual(['algebraic-fractions', 'integration-standard']);
  const key = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)![1];
  expect([...key.matchAll(/href="([a-z0-9-]+)\.html/g)].map((m) => m[1]).sort()).toEqual(['algebraic-fractions', 'integration-standard']);
  const warm = /<h2>Warm-up[\s\S]*?<\/section>/.exec(SOURCE)![0];
  for (const n of row.needs) expect(warm, n).toContain(`href="${n}.html`);
  const warmQs = warm.split('<div class="q"').slice(1);
  expect(warmQs[0]).toContain('href="integration-standard.html');
  expect(warmQs[1]).toContain('href="integration-standard.html');
  expect(warmQs[2]).toContain('href="algebraic-fractions.html');
  expect(warmQs[3]).toContain('href="algebraic-fractions.html');
  const { GLOSSARY } = await import('../src/book/alevel/glossary.mjs');
  const entries = GLOSSARY as { id: string; level: string; strand: string; def: string; example: unknown; watch?: string; flip?: string }[];
  const ids = new Set(entries.map((g) => g.id));
  for (const w of row.words) expect(ids.has(w), `glossary has ${w}`).toBe(true);
  for (const m of SOURCE.matchAll(/\{term:([a-z0-9-]+)/g)) expect(ids.has(m[1]), `glossary has ${m[1]}`).toBe(true);
  for (const id of ['integrating-partial-fractions', 'integral-of-linear-reciprocal', 'integral-of-squared-bracket']) {
    const g = entries.find((x) => x.id === id)!;
    expect(g.level, id).toBe('Y2');
    expect(g.strand, id).toBe('al-integration');
    expect(g.def, id).not.toMatch(/\{m:/);
    expect(g.example, id).toBeTruthy();
    expect(g.watch, id).toBeTruthy();
    expect(g.flip, id).toBeTruthy();
    expect(row.words, id).toContain(id);
  }
  // the syllabus table agrees with the topic graph
  const syllabus = readFileSync(join(ROOT, 'docs', 'alevel-pure-syllabus.md'), 'utf8');
  expect(syllabus).toContain('| `integration-fractions` | Integrating with partial fractions | Y2 | `integration-standard`, `algebraic-fractions` |');
  // the new glossary entries state facts that are true
  const lin = entries.find((x) => x.id === 'integral-of-linear-reciprocal')!;
  expect(JSON.stringify(lin.example)).toContain('int() frac(8, 5-4x) dx=-2 ln(5-4x)+c');
  expect(I((x) => 8 / (5 - 4 * x), 0, 1)).toBeCloseTo(-2 * ln(1) + 2 * ln(5), 8);
  const sq = entries.find((x) => x.id === 'integral-of-squared-bracket')!;
  expect(JSON.stringify(sq.example)).toContain('int() frac(3, (1-x)^2) dx=frac(3, 1-x)+c');
  expect(I((x) => 3 / (1 - x) ** 2, -1, 0)).toBeCloseTo(3 / 1 - 3 / 2, 8);
});

test('multiple-choice options are plain text: no maths markup and no spoken fractions', () => {
  for (const q of mcQs()) {
    const optionBlock = /<ul class="options">([\s\S]*?)<\/ul>/.exec(q.block)?.[1] ?? '';
    const items = [...optionBlock.matchAll(/<li(?: data-correct| data-why="[^"]*")?>([\s\S]*?)<\/li>/g)];
    expect(items.length, q.plain.slice(0, 50)).toBe(3);
    for (const m of items) {
      expect(m[1], q.plain.slice(0, 50)).not.toMatch(/\{m:|\{md:/);
      expect(m[1], q.plain.slice(0, 50)).not.toMatch(/\b(over|root of|squared over)\b/i);
    }
  }
});

// ---------- every calculation written as {m:a=b=c} ----------
function evalPiece(raw: string): number | null {
  let s = raw.trim();
  if (!s) return null;
  for (;;) {
    const i = s.indexOf('frac(');
    if (i < 0) break;
    let depth = 0;
    let comma = -1;
    let end = -1;
    for (let k = i + 4; k < s.length; k += 1) {
      if (s[k] === '(') depth += 1;
      else if (s[k] === ')') { depth -= 1; if (depth === 0) { end = k; break; } } else if (s[k] === ',' && depth === 1) comma = k;
    }
    if (comma < 0 || end < 0) return null;
    s = `${s.slice(0, i)}((${s.slice(i + 5, comma)})/(${s.slice(comma + 1, end)}))${s.slice(end + 1)}`;
  }
  s = s.replace(/\^/g, '**').replace(/\)\s*(?=[\d(])/g, ')*').replace(/(\d)\s*(?=\()/g, '$1*');
  if (!/^[\d\s.+\-*/()]*$/.test(s)) return null;
  try { return new Function(`return (${s});`)() as number; } catch { return null; }
}
test('every calculation {m:a=b=c} on the page that is only numbers is right', () => {
  const problems: string[] = [];
  let checked = 0;
  for (const m of SOURCE.matchAll(/\{m:([^}]*)\}/g)) {
    if (!/=/.test(m[1])) continue;
    const pieces = m[1].split(/~=|=/).map((p) => p.trim());
    if (/^[a-zA-Z]$/.test(pieces[0])) pieces.shift();
    if (pieces.length < 2) continue;
    const values = pieces.map(evalPiece);
    if (values.some((v) => v === null || !Number.isFinite(v))) continue;
    checked += 1;
    const nums2 = values as number[];
    if (Math.max(...nums2) - Math.min(...nums2) > 0.006) problems.push(`{m:${m[1]}} gives ${nums2.join(' and ')}`);
  }
  expect(checked).toBeGreaterThan(15);
  expect(problems).toEqual([]);
});

// ---------- the shared checker: forms accepted, and the wrong forms of every function-name key refused ----------
test('the answer checker accepts the usual typings', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const qs = typedQs();
  const key = (find: string) => { const f = qs.filter((q) => q.plain.includes(find)); expect(f.length, find).toBe(1); return f[0]; };
  const ok = (find: string, typed: string[], no: string[] = []) => {
    const q = key(find);
    for (const t of typed) expect(matches(t, q.answers, q.mode), `${find}: "${t}" should be right`).toBe(true);
    for (const t of no) expect(matches(t, q.answers, q.mode), `${find}: "${t}" should be wrong`).toBe(false);
  };
  ok('Find int() frac(6, 2x+7) dx', ['3ln(2x+7)+c', '3ln|2x+7|+c', '3 ln|2x+7| + c', 'c+3ln(2x+7)', '3LN(2X+7)+C'], ['3ln(2x+7)', '6ln(2x+7)+c', '3ln|2x+7|', 'ln(2x+7)+c']);
  ok('Find int() frac(5, 2x-1) dx', ['(5/2)ln(2x-1)+c', '5/2ln|2x-1|+c', '2.5ln(2x-1)+c', '5ln(2x-1)/2+c', '5 ln|2x-1| / 2 + c'], ['5ln(2x-1)+c', '(2/5)ln(2x-1)+c', '(5/2)ln(2x-1)']);
  ok('Find int() frac(8, 5-4x) dx', ['-2ln(5-4x)+c', '-2ln|5-4x|+c', 'c-2ln(5-4x)', '-2 ln |5-4x| + c'], ['2ln(5-4x)+c', '-2ln(5-4x)', '-8ln(5-4x)+c']);
  ok('Find int() frac(8, (2x+1)^2) dx', ['-4/(2x+1)+c', '-4(2x+1)^(-1)+c', 'c-4/(2x+1)', '-4/(1+2x)+c'], ['4/(2x+1)+c', '-4/(2x+1)', '-8/(2x+1)+c', '-4ln(2x+1)+c']);
  ok('Find int() frac(4x-8, (x+1)(x-3)) dx', ['3ln(x+1)+ln(x-3)+c', 'ln(x-3)+3ln(x+1)+c', '3ln|x+1|+ln|x-3|+c', 'ln|x-3|+3ln|x+1|+c', 'c+ln(x-3)+3ln(x+1)', '3 ln(x+1) + ln(x-3) + c'], ['3ln(x+1)+ln(x-3)', 'ln(x+1)+3ln(x-3)+c', '3ln(x+1)-ln(x-3)+c']);
  ok('Find int() frac(2x^2+10x+4, (x-1)(x+1)(x+3)) dx', ['2ln(x-1)+ln(x+1)-ln(x+3)+c', '-ln(x+3)+2ln(x-1)+ln(x+1)+c', 'ln(x+1)-ln(x+3)+2ln(x-1)+c', '2ln|x-1|+ln|x+1|-ln|x+3|+c'], ['2ln(x-1)+ln(x+1)+ln(x+3)+c', 'ln(x-1)+2ln(x+1)-ln(x+3)+c', '2ln(x-1)+ln(x+1)-ln(x+3)']);
  ok('Find int() frac(x^2+6x+2, x(x+1)^2) dx', ['2ln(x)-ln(x+1)-3/(x+1)+c', '2lnx-ln(x+1)-3/(x+1)+c', '-3/(x+1)+2ln(x)-ln(x+1)+c', '2ln|x|-ln|x+1|-3/(x+1)+c'], ['2ln(x)-ln(x+1)+3/(x+1)+c', '2ln(x)-ln(x+1)-3/(x+1)', '2ln(x)+ln(x+1)-3/(x+1)+c']);
  ok('Find the exact value of int(0, 1) frac(1, (x+1)(x+2)) dx', ['ln(4/3)', 'ln (4/3)', 'x=ln(4/3)'], ['ln(3/4)', 'ln(2/3)', '0.288', 'ln4-ln3', 'ln(1.3333)']);
  ok('Find the exact value of int(0, 1) frac(3x+5, (x+1)^2) dx', ['3ln2+1', '1+3ln2', '3ln(2)+1', '3 ln 2 + 1'], ['3ln2-1', '3ln2', '3.08', 'ln8+1', '4']);
  ok('Find the exact value of int(-1, 1) frac(5, (x-2)(x+3)) dx', ['-ln6', '-ln(6)', '- ln 6'], ['ln6', '-ln4', '-1.79', 'ln(1/6)']);
  ok('Find the exact value of int(1, 4) frac(6, 2x+1) dx', ['3ln3', '3 ln 3', '3ln(3)'], ['6ln3', '3ln6', 'ln27', '3.3', '3ln 9']);
  ok('Given that int(2, 4) frac(6, (x-1)(x+2)) dx=ln k', ['4', 'k=4', '4.0'], ['2', '1.386', 'ln4', '-4']);
  ok('Given that int(0, k) frac(6, 2x+1) dx=3 ln 7', ['3', 'k=3'], ['7', '3.5', '-3']);
  ok('Find the numbers A and B such that frac(3x+7, (x+1)(x+3))', ['A=2,B=1', 'A=2, B=1', '(2,1)'], ['1,2', 'A=1,B=2', 'A=2,B=-1', '2', '2,1,1']);
  ok('Find the numbers A, B and C such that', ['3,-2,4', '3, -2, 4', 'A=3,B=-2,C=4', '(3,-2,4)'], ['3,2,4', '3,-2,-4', '4,-2,3', '3,-2']);
  ok('Find the exact area of the region R in part (a). Give your answer in the form', ['3ln3-2ln2+1', '1+3ln3-2ln2', '3ln(3)-2ln(2)+1', '-2ln2+3ln3+1', '3 ln 3 - 2 ln 2 + 1'], ['3ln3-2ln2-1', '3ln3-4ln2-1', '3ln3+2ln2+1', '3ln3-2ln2', '3ln2-2ln3+1']);
  ok('Given that int() f(x) dx=ln(x+3)+4 ln(x-2)+c', ['(5x+10)/((x+3)(x-2))', '5(x+2)/((x-2)(x+3))', '(5x+10)/(x^2+x-6)', '(10+5x)/((x+3)(x-2))'], ['5/((x+3)(x-2))', '(2x+1)/((x+3)(x-2))', '(5x+10)/(x+3)(x-2)', '5x+10/((x+3)(x-2))']);
  ok('Find the exact value of int(1, 3) frac(2, x(x+2)) dx', ['ln(9/5)', 'ln (9/5)'], ['ln(5/9)', 'ln(3/5)', '0.588', 'ln1.8']);
  ok('Find int() frac(2x+1, x^2+x-6) dx', ['ln(x^2+x-6)+c', 'ln|x^2+x-6|+c', 'ln(x-2)+ln(x+3)+c', 'ln(x+3)+ln(x-2)+c', 'ln|x-2|+ln|x+3|+c'], ['2ln(x^2+x-6)+c', 'ln(x^2+x-6)', 'ln(x-2)-ln(x+3)+c']);
  ok('A curve has gradient frac(dy, dx)=frac(4, (2x+1)^2)', ['5-2/(2x+1)', '-2/(2x+1)+5', 'y=5-2/(2x+1)', '5 - 2/(2x+1)'], ['-2/(2x+1)', '3-2/(2x+1)', '5+2/(2x+1)', '5-2/2x+1']);
  // a key written as a fraction does not accept its rounded decimal
  ok('Find the exact value of int(1, 3) frac(12, (3x-1)^2) dx', ['3/2', '1.5', '6/4'], ['1.50001', '12/6', '2', '-1/2']);
  // the keys never use e^2x style typing, and never use a square root
  expect(SOURCE).not.toMatch(/data-answers="[^"]*(e\^\d+x|sqrt)/);
});

/** Plausible wrong typings of a key that contains a function name: the letters of the function in another order, a swapped function, a changed number, a changed sign, a dropped + c, a changed argument. */
function wrongForms(key: string): string[] {
  const out = new Set<string>();
  const perms = (w: string): string[] => (w.length <= 1 ? [w] : [...w].flatMap((c, i) => perms(w.slice(0, i) + w.slice(i + 1)).map((p) => c + p)));
  for (const fn of ['ln', 'abs']) {
    let at = key.indexOf(fn);
    while (at >= 0) { for (const p of perms(fn)) if (p !== fn) out.add(key.slice(0, at) + p + key.slice(at + fn.length)); at = key.indexOf(fn, at + 1); }
  }
  for (const m of key.matchAll(/\d+(?:\.\d+)?/g)) {
    const n = Number(m[0]);
    for (const w of [n + 1, n - 1, n * 2, n / 2, n + 2]) if (w !== n && w >= 0) out.add(key.slice(0, m.index) + String(w) + key.slice(m.index! + m[0].length));
  }
  out.add(key.replace(/[+-]/, (s) => (s === '+' ? '-' : '+')));
  out.add(`-${key}`);
  out.add(key.replace(/^-/, ''));
  out.add(key.replace(/\+c$/, ''));
  out.add(key.replace(/\+c$/, '+1'));
  out.add(key.replace(/\(([^()]*)x([^()]*)\)/, '($1x+1$2)'));
  out.add(key.replace(/\(([^()]*)x([^()]*)\)/, '(x$2)'));
  out.add(key.replace(/ln/, ''));
  out.add(key.replace(/ln/, 'sin'));
  out.add(key + '+x');
  out.add(key + '+c+c');
  out.add(key + '0');
  return [...out];
}

test('a wrong form of a key with a function name in it is never accepted: ln and modulus keys are checked as written, in value mode', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const problems: string[] = [];
  let questionsChecked = 0;
  let formsTried = 0;
  for (const q of typedQs()) {
    const hasName = q.answers.some((a) => /ln|abs|\|/.test(a));
    if (!hasName) continue;
    questionsChecked += 1;
    // the shared checker reads function names as symbols, so a key with one is checked as written, in value mode, and listed in full
    if (q.mode !== 'value') problems.push(`${q.plain.slice(0, 60)}: a key with a function name must be value mode, not ${q.mode}`);
    const accepted = new Set(q.answers.map((a) => a.replace(/\s+/g, '').toLowerCase()));
    for (const k of q.answers) {
      for (const w of wrongForms(k.replace(/\s+/g, ''))) {
        const norm = w.replace(/\s+/g, '').toLowerCase();
        if (accepted.has(norm) || w === k) continue;
        formsTried += 1;
        if (matches(w, q.answers, q.mode)) problems.push(`${q.plain.slice(0, 50)}: the wrong form "${w}" (made from the key "${k}") is accepted`);
      }
    }
  }
  expect(questionsChecked).toBeGreaterThanOrEqual(25);
  expect(formsTried).toBeGreaterThan(2000);
  expect(problems).toEqual([]);
  // the keys with no function name are the algebra keys of lessons 2, the recap and the curve question: exact mode, listed in full
  const exact = typedQs().filter((q) => q.mode === 'exact');
  expect(exact.map((q) => q.plain.slice(0, 30)).filter((s) => !/^\(a\) \[|numbers A|Write frac/.test(s))).toEqual(['Find int() 6x^(-2) dx, for x>0', 'Find int() frac(8, (2x+1)^2) d', 'Find int() frac(3, (x-2)^2) dx', 'Find int() frac(6, (1-2x)^2) d', 'A curve has gradient frac(dy, ']);
  for (const q of exact) expect(q.answers.every((a) => !/ln|abs|\|/.test(a))).toBe(true);
  // every wrong-answer entry on every question is also listed in full, and none of them is a key
  for (const q of typedQs()) for (const w of q.wrongs) for (const v of w.values) expect(matches(v, q.answers, q.mode), `${q.plain.slice(0, 40)}: wrong value "${v}" is a key`).toBe(false);
  // the wrong-ordered letters of a function name are not accepted
  const q2 = typedQs().find((q) => q.plain.includes('Find the exact value of int(0, 1) frac(1, (x+1)(x+2)) dx'))!;
  for (const f of ['nl(4/3)', 'ln(3/4)', 'ln(4)', 'ln(4/3)+1', 'l(4/3)', 'ln(5/3)', 'ln(4/5)', 'ln(1/3)']) expect(matches(f, q2.answers, q2.mode), f).toBe(false);
  for (const f of ['ln(4/3)', 'ln (4/3)']) expect(matches(f, q2.answers, q2.mode), f).toBe(true);
});

test('no blank of a "Now you finish it" box is printed in its own step or the next one, and no faded blank is a question\'s key', () => {
  const faded = [...SOURCE.matchAll(/<div class="worked faded">([\s\S]*?)<\/div>/g)].map((m) => m[1]);
  expect(faded.length).toBe(6);
  const norm = (t: string) => plain(t).toLowerCase().replace(/[\s*]/g, '');
  const problems: string[] = [];
  for (const f of faded) {
    const steps = [...(/<ol class="steps">([\s\S]*?)<\/ol>/.exec(f)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
    steps.forEach((step, i) => {
      for (const b of step.matchAll(/class="blank"[^>]*data-answers="([^"]*)"/g)) {
        for (const k of decode(b[1]).split(';')) {
          if (/^-?\d$/.test(k)) continue; // a single digit is too common in the working to test
          const nk = norm(k);
          for (const where of [step, steps[i + 1] ?? '']) {
            const text = norm(where.replace(/<span class="blank"[^>]*>___<\/span>/g, ''));
            if (text.includes(nk)) problems.push(`blank "${k}" is printed in: ${plain(where).slice(0, 80)}`);
          }
        }
      }
    });
  }
  expect(problems).toEqual([]);
});

test('no integrand of a worked example comes back in a practice, review or exam question', () => {
  const norm = (t: string) => t.replace(/\s+/g, '').toLowerCase();
  const worked = [...SOURCE.matchAll(/<div class="worked[^"]*">([\s\S]*?)<\/div>/g)].map((m) => m[1]);
  const integrals = (html: string) => [...html.matchAll(/\{m:int\(([^)]*)\) ([^{}=]*?) d[xy]/g)].map((m) => ({ limits: norm(m[1]), f: norm(m[2]) }));
  const set = new Set<string>();
  for (const w of worked) { const first = /<p>([\s\S]*?)<\/p>/.exec(w)?.[1] ?? ''; for (const i of integrals(first)) set.add(`${i.limits}|${i.f}`); }
  expect(set.size).toBeGreaterThan(18);
  const problems: string[] = [];
  const start = SOURCE.indexOf('<h2>1. ');
  for (const q of typedQs().concat(mcQs())) {
    if (SOURCE.indexOf(q.block.slice(0, 200)) < start) continue;
    const text = /<p class="qtext">([\s\S]*?)<\/p>/.exec(q.block)?.[1] ?? '';
    for (const i of integrals(text)) if (set.has(`${i.limits}|${i.f}`) && i.f.length > 4) problems.push(`${q.plain.slice(0, 60)} repeats the worked integrand ${i.f}`);
    // the same integrand with any limits
    for (const i of integrals(text)) for (const s of set) if (s.split('|')[1] === i.f && i.f.length > 8) problems.push(`${q.plain.slice(0, 60)} repeats the worked integrand ${i.f}, with other limits`);
  }
  expect(problems).toEqual([]);
  // no two practice questions share an integrand in one section
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const eqs = [...chunk.matchAll(/<p class="qtext">([\s\S]*?)<\/p>/g)].map((m) => plain(m[1]).replace(/\.\s*(Include|Type|Give).*$/, '').replace(/^.*?(int\([^)]*\)|int\(\)) /, '').trim());
    const seen = new Set<string>();
    for (const e of eqs) { if (/^\(\w\)/.test(e) || /^\[/.test(e)) continue; if (e.length > 12 && seen.has(e)) problems.push(`two questions in one section share the equation ${e}`); seen.add(e); }
  }
  expect(problems).toEqual([]);
});

// ---------- the pictures ----------
type Geom = { width: number; height: number; left: number; right: number; top: number; bottom: number; xmin: number; xmax: number; ymin: number; ymax: number };
type CurveS = { cls: 'curve' | 'curve-b' | 'curve-c'; fn: Fn; from: number; to: number };
type RegionS = { name: string; upper: Fn; lower: Fn; from: number; to: number; hatch?: boolean; label?: string };
type PointS = { name: string; x: number; y: number; text?: string; on?: number[] };
type Stated = {
  curves: CurveS[];
  regions: RegionS[];
  points?: PointS[];
  vg?: { name: string; x: number; to: number; text: string }[];
  keyRows: number;
  total: number; // the area the page says the shaded regions have
  needs?: (string | RegExp)[]; // the text alternative must say these
  hidden?: (string | RegExp)[]; // a question figure must not say these anywhere
};
const cv = (cls: 'curve' | 'curve-b' | 'curve-c', fn: Fn, from: number, to: number): CurveS => ({ cls, fn, from, to });
const P = (name: string, x: number, y: number, text?: string, on?: number[]): PointS => ({ name, x, y, text, on });
const zero: Fn = () => 0;
const linearF: Fn = (x) => 3 / (2 * x + 1);
const squaredF: Fn = (x) => 4 / (x + 1) ** 2;
const sumF: Fn = (x) => (3 * x + 5) / ((x + 1) * (x + 2));
const repeatedF: Fn = (x) => (3 * x * x + 9 * x - 3) / ((x - 1) * (x + 2) ** 2);
const betweenF: Fn = (x) => 4 / ((x - 1) * (x + 3));
const examAF: Fn = (x) => (3 * x + 7) / ((x + 1) * (x + 3));
const examBF: Fn = (x) => (x * x + 8 * x + 3) / (x * (x + 1) ** 2);
const STATED: Record<string, Stated> = {
  'integration-fractions-linear-area': { curves: [cv('curve', linearF, 0, 2.8)], regions: [{ name: 'area', upper: linearF, lower: zero, from: 0, to: 2 }], points: [P('a', 0, 3, '(0, 3)', [0]), P('b', 2, 3 / 5, '(2, 3/5)', [0])], keyRows: 2, total: 1.5 * ln(5), needs: ['(0, 3)', '(2, 3/5)'] },
  'integration-fractions-squared-area': { curves: [cv('curve', squaredF, 0, 2.3)], regions: [{ name: 'area', upper: squaredF, lower: zero, from: 0, to: 1 }], points: [P('a', 0, 4, '(0, 4)', [0]), P('b', 1, 1, '(1, 1)', [0])], keyRows: 2, total: 2, needs: ['(0, 4)', '(1, 1)'] },
  'integration-fractions-two-pieces': { curves: [cv('curve', sumF, 0, 2.8), cv('curve-b', (x) => 2 / (x + 1), 0, 2.8), cv('curve-c', (x) => 1 / (x + 2), 0, 2.8)], regions: [{ name: 'area', upper: sumF, lower: zero, from: 0, to: 2 }], points: [P('a', 0, 5 / 2, '(0, 5/2)', [0]), P('b', 2, 11 / 12, '(2, 11/12)', [0])], keyRows: 4, total: ln(18), needs: ['(0, 5/2)', '(2, 11/12)', 'dashed curve y = 2/(x + 1)', 'dotted curve y = 1/(x + 2)', 'dashed height plus the dotted height'] },
  'integration-fractions-repeated-area': { curves: [cv('curve', repeatedF, 1.3, 4.7)], regions: [{ name: 'area', upper: repeatedF, lower: zero, from: 2, to: 4 }], vg: [{ name: 'asymptote', x: 1, to: 4.2, text: 'x = 1' }], points: [P('a', 2, 27 / 16, '(2, 27/16)', [0]), P('b', 4, 3 / 4, '(4, 3/4)', [0])], keyRows: 2, total: ln(27 / 4) + 0.25, needs: ['(2, 27/16)', '(4, 3/4)', 'x = 1', 'denominator of the fraction is 0'] },
  'integration-fractions-negative-side': { curves: [cv('curve', betweenF, -2.7, 0.7)], regions: [{ name: 'area', upper: zero, lower: betweenF, from: -2, to: 0, hatch: true }], vg: [{ name: 'left', x: -3, to: -3.2, text: 'x = -3' }, { name: 'right', x: 1, to: -3.2, text: 'x = 1' }], points: [P('a', -2, 0, '(-2, 0)'), P('b', 0, 0, '(0, 0)')], keyRows: 2, total: 2 * ln(3), needs: ['(-2, 0)', '(0, 0)', 'x = -3', 'x = 1', 'below the x-axis', 'height -1'] },
  'integration-fractions-gap': { curves: [cv('curve', (x) => 1 / (x - 1), -0.5, 0.76), cv('curve', (x) => 1 / (x - 1), 1.24, 3.7)], regions: [{ name: 'left', upper: zero, lower: (x) => (x < 1 ? Math.max(1 / (x - 1), -4) : -4), from: 0, to: 1 }, { name: 'right', upper: (x) => (x > 1 ? Math.min(1 / (x - 1), 4) : 4), lower: zero, from: 1, to: 3 }], vg: [{ name: 'limit', x: 3, to: 0.5, text: 'x = 3' }], keyRows: 2, total: I((x) => (x < 1 ? -Math.max(1 / (x - 1), -4) : 4), 0, 1, 20000) + I((x) => (x > 1 ? Math.min(1 / (x - 1), 4) : 4), 1, 3, 20000), needs: ['x = 1', 'x = 3', 'x = 0', 'no limit to the area'] },
  'integration-fractions-q-region-a': { curves: [cv('curve', examAF, -0.3, 4.3)], regions: [{ name: 'R', upper: examAF, lower: zero, from: 1, to: 3, label: 'R' }], vg: [{ name: 'left', x: 1, to: 1.9, text: 'x = 1' }, { name: 'right', x: 3, to: 1.9, text: 'x = 3' }], keyRows: 2, total: ln(6), needs: ['x = 1', 'x = 3', 'labelled R'], hidden: [/ln 6|ln k|\b6\b|A = 2|B = 1|9\/16|2\/\(x \+ 1\)|1\/\(x \+ 3\)/] },
  'integration-fractions-q-region-b': { curves: [cv('curve', examBF, 0.3, 4.3)], regions: [{ name: 'R', upper: examBF, lower: zero, from: 1, to: 3, label: 'R' }], vg: [{ name: 'left', x: 1, to: 3.4, text: 'x = 1' }, { name: 'right', x: 3, to: 1.3, text: 'x = 3' }], keyRows: 2, total: 3 * ln(3) - 2 * ln(2) + 1, needs: ['x = 1', 'x = 3', 'labelled R'], hidden: [/3 ln 3|2 ln 2|A = 3|B = -2|C = 4|4\/\(x \+ 1\)|3\/x\b/] },
};

/** Read the drawn geometry back from a figure's SVG: pixels to graph units by the axes the picture draws. */
function measure(svg: string, g: Geom) {
  const lines = [...svg.matchAll(/<line class="axis" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"\/>/g)].map((m) => ({ x1: +m[1], y1: +m[2], x2: +m[3], y2: +m[4] }));
  const horizontal = lines.find((l) => l.y1 === l.y2)!;
  const vertical = lines.find((l) => l.x1 === l.x2)!;
  const px = (x: number) => horizontal.x1 + ((x - g.xmin) / (g.xmax - g.xmin)) * (horizontal.x2 - horizontal.x1);
  const py = (y: number) => vertical.y1 + ((y - g.ymin) / (g.ymax - g.ymin)) * (vertical.y2 - vertical.y1);
  const toX = (p: number) => g.xmin + ((p - horizontal.x1) / (horizontal.x2 - horizontal.x1)) * (g.xmax - g.xmin);
  const toY = (p: number) => g.ymin + ((p - vertical.y1) / (vertical.y2 - vertical.y1)) * (g.ymax - g.ymin);
  const paths = [...svg.matchAll(/<path class="([^"]*)" d="([^"]*)"\/>/g)].map((m) => ({ cls: m[1], pieces: m[2].split('M').filter(Boolean).map((piece) => piece.split('L').map((p) => { const [a, b] = p.trim().split(' ').map(Number); return [a, b] as [number, number]; })) }));
  const polygons = [...svg.matchAll(/<polygon class="(shade|shade-hatch)"(?: fill="[^"]*")? points="([^"]*)"\/>/g)].map((m) => ({ hatch: m[1] === 'shade-hatch', pts: m[2].trim().split(' ').map((p) => p.split(',').map(Number) as [number, number]) })).filter((p) => p.pts.some(([, y]) => y >= g.top - 1));
  const asLine = (m: RegExpMatchArray) => ({ x1: +m[1], y1: +m[2], x2: +m[3], y2: +m[4] });
  const guides = [...svg.matchAll(/<line class="guide" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"\/>/g)].map(asLine);
  const circles = [...svg.matchAll(/<circle class="pt" data-name="([^"]*)" cx="([\d.-]+)" cy="([\d.-]+)" r="(\d+)"\/>/g)].map((m) => ({ name: m[1], px: +m[2], py: +m[3], r: +m[4], x: toX(+m[2]), y: toY(+m[3]) }));
  const labels = [...svg.matchAll(/<text[^>]*data-for="([^"]*)" x="([\d.-]+)" y="([\d.-]+)" text-anchor="(\w+)">([\s\S]*?)<\/text>/g)].map((m) => ({ for: m[1], x: +m[2], y: +m[3], anchor: m[4], text: m[5].replace(/<[^>]+>/g, '').replace(/\u200b/g, '').replace(/\u2212/g, '-') }));
  return { horizontal, vertical, px, py, toX, toY, paths, polygons, guides, circles, labels };
}
const polyArea = (pts: [number, number][]) => Math.abs(pts.reduce((s, [x, y], i) => { const [x2, y2] = pts[(i + 1) % pts.length]; return s + (x * y2 - x2 * y); }, 0)) / 2;
const widthOfLabel = (t: string) => Math.max(22, t.length * 13);
async function figures() {
  const mod = await import('../src/book/alevel/figures/integration-fractions.mjs');
  return { FIGURES: mod.FIGURES as Record<string, () => string>, GEOM: mod.GEOM as Record<string, Geom>, ITEMS: mod.ITEMS as Record<string, { kind: string; name: string }[]> };
}

test('every figure is the one the page says: curves, shaded regions (by area), points and guide lines are where they are named', async () => {
  const { FIGURES, GEOM, ITEMS } = await figures();
  expect(Object.keys(FIGURES).sort()).toEqual(Object.keys(STATED).sort());
  const problems: string[] = [];
  for (const [id, make] of Object.entries(FIGURES)) {
    const svg = make();
    const g = GEOM[id];
    const st = STATED[id];
    const m = measure(svg, g);
    expect(m.horizontal.x1, id).toBeCloseTo(g.left, 0);
    expect(m.horizontal.x2, id).toBeCloseTo(g.width - g.right, 0);
    expect(m.vertical.y1, id).toBeCloseTo(g.height - g.bottom, 0);
    expect(m.vertical.y2, id).toBeCloseTo(g.top, 0);
    expect(m.vertical.x1, id).toBeCloseTo(m.px(Math.min(Math.max(0, g.xmin), g.xmax)), 0);
    expect(m.horizontal.y1, id).toBeCloseTo(m.py(Math.min(Math.max(0, g.ymin), g.ymax)), 0);
    // the curves: in the order and the style stated, each drawn point on its curve, each stretch drawn
    expect(m.paths.map((p) => p.cls), `${id}: the curves`).toEqual(st.curves.map((c) => c.cls));
    st.curves.forEach((c, k) => {
      const drawn = m.paths[k].pieces.flat();
      expect(drawn.length, `${id}: curve ${k} is drawn`).toBeGreaterThan(100);
      const slack = 0.03 * (g.ymax - g.ymin);
      const dots: [number, number][] = [];
      for (let i = 0; i <= 6000; i += 1) { const x = c.from + ((c.to - c.from) * i) / 6000; const y = c.fn(x); if (Number.isFinite(y) && y >= g.ymin - slack && y <= g.ymax + slack) dots.push([m.px(x), m.py(y)]); }
      const dist = (qx: number, qy: number, pts: [number, number][]) => { let best = Infinity; for (let i = 1; i < pts.length; i += 1) { const [ax, ay] = pts[i - 1]; const [bx, by] = pts[i]; const dx = bx - ax; const dy = by - ay; const t = dx * dx + dy * dy === 0 ? 0 : Math.max(0, Math.min(1, ((qx - ax) * dx + (qy - ay) * dy) / (dx * dx + dy * dy))); best = Math.min(best, Math.hypot(qx - (ax + t * dx), qy - (ay + t * dy))); } return best; };
      for (const [qx, qy] of drawn) if (dist(qx, qy, dots) > 1.5) { problems.push(`${id}: curve ${k} has a drawn point (${qx}, ${qy}) that is not on the stated function`); break; }
      const step = Math.max(1, Math.floor(dots.length / 120));
      let missing = 0;
      const segs = m.paths[k].pieces.flatMap((piece) => piece.slice(1).map((p, i) => [piece[i], p] as [[number, number], [number, number]]));
      for (let i = 0; i < dots.length; i += step) { const [qx, qy] = dots[i]; let best = Infinity; for (const [[ax, ay], [bx, by]] of segs) { const dx = bx - ax; const dy = by - ay; const t = dx * dx + dy * dy === 0 ? 0 : Math.max(0, Math.min(1, ((qx - ax) * dx + (qy - ay) * dy) / (dx * dx + dy * dy))); best = Math.min(best, Math.hypot(qx - (ax + t * dx), qy - (ay + t * dy))); } if (best > 3) missing += 1; }
      if (missing > 2) problems.push(`${id}: ${missing} stretches of curve ${k} are not drawn`);
    });
    // shaded regions: the drawn polygons have the stated areas, and each stated polygon is drawn once
    const sx = (m.horizontal.x2 - m.horizontal.x1) / (g.xmax - g.xmin);
    const sy = (m.vertical.y1 - m.vertical.y2) / (g.ymax - g.ymin);
    const drawnAreas = m.polygons.map((p) => ({ area: polyArea(p.pts) / (sx * sy), hatch: p.hatch, x0: Math.min(...p.pts.map(([x]) => m.toX(x))), x1: Math.max(...p.pts.map(([x]) => m.toX(x))) }));
    const wanted = st.regions.map((r) => ({ name: r.name, area: I((x) => Math.abs(r.upper(x) - r.lower(x)), r.from, r.to, 20000), hatch: !!r.hatch })).sort((a, b) => a.area - b.area);
    expect(drawnAreas.length, `${id}: shaded shapes`).toBe(wanted.length);
    const free = [...drawnAreas];
    for (const w of wanted) {
      const same = free.filter((d) => d.hatch === w.hatch).sort((a, b) => Math.abs(a.area - w.area) - Math.abs(b.area - w.area));
      const d = same[0];
      if (!d) { problems.push(`${id}: no ${w.hatch ? 'hatched' : 'shaded'} shape for ${w.name}`); continue; }
      free.splice(free.indexOf(d), 1);
      if (Math.abs(d.area - w.area) > 0.006 * w.area + 1e-3) problems.push(`${id}: ${w.name} should have area ${w.area.toFixed(4)} but its drawn shape has ${d.area.toFixed(4)}`);
    }
    for (const r of st.regions) if (!drawnAreas.some((d) => Math.abs(d.x0 - r.from) < 0.02 * (g.xmax - g.xmin) && Math.abs(d.x1 - r.to) < 0.02 * (g.xmax - g.xmin))) problems.push(`${id}: no shaded shape runs from x = ${r.from} to x = ${r.to}`);
    // the page says the shaded regions add to the stated total (the integral or area the caption or the question names)
    const total = wanted.reduce((s, w) => s + w.area, 0);
    if (!close(total, st.total, 2e-4)) problems.push(`${id}: the stated regions add to ${total.toFixed(4)}, but the page says ${st.total.toFixed(4)}`);
    // guide lines
    const vs = m.guides.filter((l) => l.x1 === l.x2);
    expect(vs.length, `${id}: vertical guides`).toBe((st.vg ?? []).length);
    expect(m.guides.filter((l) => l.y1 === l.y2).length, `${id}: horizontal guides`).toBe(0);
    for (const v of st.vg ?? []) { const l = vs.find((q) => Math.abs(q.x1 - m.px(v.x)) < 0.6); if (!l) problems.push(`${id}: no vertical guide at x = ${v.x}`); else if (Math.abs(l.y1 - m.py(0)) > 0.6 || Math.abs(l.y2 - m.py(v.to)) > 0.6) problems.push(`${id}: the guide at x = ${v.x} does not run from the axis to height ${v.to}`); }
    // marked points: where they are named, and on the curves they are said to be on
    expect(m.circles.map((c) => c.name).sort(), `${id}: marked points`).toEqual((st.points ?? []).map((p) => p.name).sort());
    for (const p of st.points ?? []) {
      const c = m.circles.find((q) => q.name === p.name)!;
      if (Math.abs(c.px - m.px(p.x)) > 0.6 || Math.abs(c.py - m.py(p.y)) > 0.6) problems.push(`${id}/${p.name}: drawn at (${c.x.toFixed(2)}, ${c.y.toFixed(2)}) not at (${p.x}, ${p.y})`);
      for (const k of p.on ?? []) if (Math.abs(st.curves[k].fn(p.x) - p.y) > 1e-9) problems.push(`${id}/${p.name}: (${p.x}, ${p.y}) is not on curve ${k}`);
    }
    const items = ITEMS[id];
    expect(items.filter((i) => i.kind === 'point').length, `${id}: points`).toBe((st.points ?? []).length);
    expect(items.filter((i) => i.kind === 'region').length, `${id}: regions`).toBe(st.regions.length);
  }
  expect(problems).toEqual([]);
  // the pieces of figure 3 add up to the whole curve, and the figure-3 area is ln 18
  for (const x of [0.1, 1.2, 2.6]) expect(2 / (x + 1) + 1 / (x + 2)).toBeCloseTo(sumF(x), 12);
  // a question curve visibly differs from a straight line: over its drawn stretch it bends by at least 20px
  for (const id of ['integration-fractions-q-region-a', 'integration-fractions-q-region-b']) {
    const g = GEOM[id];
    const c = STATED[id].curves[0];
    const pxPerY = (g.height - g.top - g.bottom) / (g.ymax - g.ymin);
    const mid = (c.from + c.to) / 2;
    const chordMid = (c.fn(c.from) + c.fn(c.to)) / 2;
    expect(Math.abs(c.fn(mid) - chordMid) * pxPerY, id).toBeGreaterThan(20);
  }
});

test('the picture of limits that cannot be used draws the asymptote x = 1 down the whole picture', async () => {
  const { FIGURES, GEOM } = await figures();
  const svg = FIGURES['integration-fractions-gap'](); // drawing it fills in GEOM
  const g = GEOM['integration-fractions-gap'];
  const line = /<line class="guide asymptote" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/.exec(svg)!.slice(1).map(Number);
  const px = g.left + ((1 - g.xmin) / (g.xmax - g.xmin)) * (g.width - g.left - g.right);
  expect(line[0]).toBeCloseTo(px, 0);
  expect(line[2]).toBeCloseTo(px, 0);
  expect(Math.abs(line[1] - line[3])).toBeCloseTo(g.height - g.top - g.bottom, 0);
});

test('every label says its own item, is nearest its own item, on its item\'s side of the axes and guide lines, off every curve, and 4px clear of every other label', async () => {
  const { FIGURES, GEOM } = await figures();
  const problems: string[] = [];
  let labelled = 0;
  for (const [id, make] of Object.entries(FIGURES)) {
    const svg = make();
    const g = GEOM[id];
    const st = STATED[id];
    const m = measure(svg, g);
    const ax = m.px(Math.min(Math.max(0, g.xmin), g.xmax));
    const ay = m.py(Math.min(Math.max(0, g.ymin), g.ymax));
    const dots: [number, number][] = [];
    for (const c of st.curves) for (let i = 0; i <= 6000; i += 1) { const x = c.from + ((c.to - c.from) * i) / 6000; const y = c.fn(x); if (Number.isFinite(y) && y >= g.ymin && y <= g.ymax) dots.push([m.px(x), m.py(y)]); }
    type Box = { name: string; x0: number; x1: number; y0: number; y1: number };
    const boxes: Box[] = [];
    const wantedLabels = [
      ...(st.points ?? []).filter((p) => p.text).map((p) => ({ name: p.name, text: p.text! })),
      ...(st.vg ?? []).map((v) => ({ name: v.name, text: v.text })),
      ...st.regions.filter((r) => r.label).map((r) => ({ name: r.name, text: r.label! })),
    ];
    expect(m.labels.map((l) => l.for).sort(), `${id}: labels`).toEqual(wantedLabels.map((l) => l.name).sort());
    for (const l of m.labels) {
      labelled += 1;
      const want = wantedLabels.find((w) => w.name === l.for)!;
      if (l.text !== want.text.replace(/\u2212/g, '-')) problems.push(`${id}: the label for "${l.for}" says "${l.text}", not "${want.text}"`);
      const width = widthOfLabel(want.text);
      const x0 = l.anchor === 'start' ? l.x : l.anchor === 'end' ? l.x - width : l.x - width / 2;
      const isRegion = st.regions.some((r) => r.name === l.for);
      const box: Box = { name: l.text, x0, x1: x0 + width, y0: isRegion ? l.y - 20 : l.y - 26, y1: isRegion ? l.y + 4 : l.y + 8 };
      boxes.push(box);
      const cx = (box.x0 + box.x1) / 2;
      const cy = l.y - 8;
      if (box.x0 < 2 || box.x1 > g.width - 2 || box.y0 < 2 || box.y1 > g.height - 2) problems.push(`${id}: label "${l.text}" leaves the picture`);
      const margin = isRegion ? 2 : 4;
      for (const [qx, qy] of dots) if (qx > box.x0 - margin && qx < box.x1 + margin && qy > box.y0 - margin && qy < box.y1 + margin) { problems.push(`${id}: label "${l.text}" sits on a curve`); break; }
      if (box.y0 < ay + 3 && box.y1 > ay - 3 && box.x1 > m.px(g.xmin) && box.x0 < m.px(g.xmax)) problems.push(`${id}: label "${l.text}" sits on the x-axis`);
      if (box.x0 < ax + 3 && box.x1 > ax - 3 && box.y1 > m.py(g.ymax) && box.y0 < m.py(g.ymin)) problems.push(`${id}: label "${l.text}" sits on the y-axis`);
      for (const v of st.vg ?? []) if (v.name !== l.for && box.x0 < m.px(v.x) + 3 && box.x1 > m.px(v.x) - 3 && box.y1 > Math.min(m.py(0), m.py(v.to)) && box.y0 < Math.max(m.py(0), m.py(v.to))) problems.push(`${id}: label "${l.text}" sits on the guide ${v.name}`);
      const pt = (st.points ?? []).find((p) => p.name === l.for);
      const vg = (st.vg ?? []).find((v) => v.name === l.for);
      const rg = st.regions.find((r) => r.name === l.for);
      if (pt) {
        const mine = Math.hypot(cx - m.px(pt.x), cy - m.py(pt.y));
        for (const o of st.points ?? []) if (o.name !== pt.name && Math.hypot(cx - m.px(o.x), cy - m.py(o.y)) < mine + 1) problems.push(`${id}: label "${l.text}" is nearer the point "${o.name}" than its own`);
        if (mine > 130) problems.push(`${id}: label "${l.text}" is ${Math.round(mine)}px from its dot`);
        const gap = Math.hypot(Math.max(box.x0 - m.px(pt.x), 0, m.px(pt.x) - box.x1), Math.max(box.y0 - m.py(pt.y), 0, m.py(pt.y) - box.y1)) - 7;
        if (gap > 60) problems.push(`${id}: label "${l.text}" is ${Math.round(gap)}px from its dot`);
        for (const c of m.circles) if (c.name !== pt.name && c.px > box.x0 - 11 && c.px < box.x1 + 11 && c.py > box.y0 - 11 && c.py < box.y1 + 11) problems.push(`${id}: label "${l.text}" covers the marked point "${c.name}"`);
        const own = m.circles.find((c) => c.name === pt.name)!;
        if (own.px > box.x0 - 8 && own.px < box.x1 + 8 && own.py > box.y0 - 8 && own.py < box.y1 + 8) problems.push(`${id}: label "${l.text}" covers its own dot`);
        const dotX = m.px(pt.x);
        const dotY = m.py(pt.y);
        if (Math.abs(dotX - ax) > 9 && (dotX > ax ? box.x0 < ax : box.x1 > ax)) problems.push(`${id}: label "${l.text}" is on the other side of the y-axis from its dot`);
        if (Math.abs(dotY - ay) > 9 && (dotY < ay ? box.y1 > ay : box.y0 < ay)) problems.push(`${id}: label "${l.text}" is on the other side of the x-axis from its dot`);
        for (const v of st.vg ?? []) { const gx = m.px(v.x); const reaches = box.y1 > Math.min(m.py(0), m.py(v.to)) && box.y0 < Math.max(m.py(0), m.py(v.to)); if (reaches && Math.abs(dotX - gx) > 9 && (dotX > gx ? box.x0 < gx : box.x1 > gx)) problems.push(`${id}: label "${l.text}" is on the other side of the guide ${v.name} from its dot`); }
      }
      // a guide's label is centred on its line: under the axis for a line that goes up, above the axis for a line that goes down
      if (vg) { if (Math.abs(cx - m.px(vg.x)) > 42) problems.push(`${id}: the label "${l.text}" is not centred on its guide`); if (vg.to >= 0 ? box.y0 < ay + 8 : box.y1 > ay - 8) problems.push(`${id}: the label "${l.text}" is on the wrong side of the x-axis for its guide`); }
      if (rg) {
        for (const [qx, qy] of [[box.x0, box.y0], [box.x1, box.y0], [box.x0, box.y1], [box.x1, box.y1], [cx, box.y0], [cx, box.y1], [box.x0, cy], [box.x1, cy], [cx, cy]]) {
          const x = m.toX(qx);
          const y = m.toY(qy);
          if (!(x > rg.from && x < rg.to && y < rg.upper(x) && y > rg.lower(x))) { problems.push(`${id}: the letter "${l.text}" is not inside its region`); break; }
        }
      }
    }
    for (let i = 0; i < boxes.length; i += 1) for (let j = i + 1; j < boxes.length; j += 1) {
      const a = boxes[i];
      const b = boxes[j];
      if (Math.max(a.x0 - b.x1, b.x0 - a.x1) < 4 && Math.max(a.y0 - b.y1, b.y0 - a.y1) < 4) problems.push(`${id}: labels "${a.name}" and "${b.name}" are closer than 4px`);
    }
    expect((svg.match(/<text[^>]*class="svg-t alt"[^>]*>/g) ?? []).length, `${id}: texts`).toBeGreaterThanOrEqual(st.keyRows);
  }
  expect(labelled).toBeGreaterThanOrEqual(18);
  expect(problems).toEqual([]);
});

test('every figure states every coordinate in its text alternative, and no question figure gives its answer', async () => {
  const { FIGURES } = await figures();
  const problems: string[] = [];
  for (const [id, make] of Object.entries(FIGURES)) {
    const svg = make();
    const title = /<title id="[^"]*">([^<]*)<\/title>/.exec(svg)?.[1] ?? '';
    const desc = /<desc id="[^"]*">([^<]*)<\/desc>/.exec(svg)?.[1] ?? '';
    const st = STATED[id];
    for (const p of st.points ?? []) if (p.text && /^\(.*,.*\)$/.test(p.text) && !desc.includes(p.text)) problems.push(`${id}: the description does not name the point ${p.text}`);
    for (const v of st.vg ?? []) if (!desc.includes(v.text)) problems.push(`${id}: the description does not say ${v.text}`);
    for (const r of st.regions) if (r.label && !desc.includes(`labelled ${r.label}`)) problems.push(`${id}: the description does not say the region is labelled ${r.label}`);
    for (const n of st.needs ?? []) if (typeof n === 'string' ? !desc.includes(n) : !n.test(desc)) problems.push(`${id}: the description does not say ${n}`);
    if (desc.length < 80) problems.push(`${id}: the description is too short`);
    if (id.includes('-q-')) {
      const drawnText = [...svg.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)].map((t) => t[1].replace(/<[^>]+>/g, '')).join(' ');
      for (const h of st.hidden ?? []) if (typeof h === 'string' ? `${title} ${desc} ${drawnText}`.includes(h) : h.test(`${title} ${desc} ${drawnText}`)) problems.push(`${id}: a question figure gives away ${h}`);
      expect(st.hidden?.length ?? 0, `${id}: a question figure lists what it must not say`).toBeGreaterThan(0);
      expect(SOURCE, id).toContain(`{fig:${id}}`);
    }
  }
  expect(problems).toEqual([]);
  expect(Object.keys(FIGURES).filter((k) => k.includes('-q-')).sort()).toEqual(['integration-fractions-q-region-a', 'integration-fractions-q-region-b']);
});

test('every figure on the page exists and is used once, and every figure file entry is used; the captions agree with the pictures', async () => {
  const { FIGURES } = await figures();
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);
  expect(new Set(used).size).toBe(used.length);
  expect([...used].sort()).toEqual(Object.keys(FIGURES).sort());
  // no more than three figures in one screenful of text: at most three in any section
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) expect((chunk.match(/\{fig:/g) ?? []).length).toBeLessThanOrEqual(3);
  // the captions say what is drawn
  expect(SOURCE).toContain('The curve y = 3/(2x + 1) starts at (0, 3) and passes through (2, 3/5). The shaded area is under the curve from x = 0 to x = 2.');
  expect(SOURCE).toContain('The curve y = 4/(x + 1)^2 starts at (0, 4) and passes through (1, 1). The shaded area is under the curve from x = 0 to x = 1.');
  expect(SOURCE).toContain('The solid curve y = (3x + 5)/((x + 1)(x + 2)) passes through (0, 5/2) and (2, 11/12). The dashed curve is y = 2/(x + 1) and the dotted curve is y = 1/(x + 2).');
  expect(SOURCE).toContain('The curve y = (3x^2 + 9x - 3)/((x - 1)(x + 2)^2) passes through (2, 27/16) and (4, 3/4). The dashed line x = 1 is where the denominator is 0.');
  expect(SOURCE).toContain('The curve y = 4/((x - 1)(x + 3)) lies below the x-axis between the dashed lines x = -3 and x = 1.');
  // the numbers behind the captions
  expect(linearF(0)).toBe(3);
  expect(linearF(2)).toBeCloseTo(3 / 5, 12);
  expect(squaredF(1)).toBe(1);
  expect(sumF(0)).toBeCloseTo(5 / 2, 12);
  expect(sumF(2)).toBeCloseTo(11 / 12, 12);
  expect(repeatedF(2)).toBeCloseTo(27 / 16, 12);
  expect(repeatedF(4)).toBeCloseTo(3 / 4, 12);
  expect(betweenF(-2)).toBeCloseTo(-4 / 3, 12);
  expect(betweenF(0)).toBeCloseTo(-4 / 3, 12);
  expect(betweenF(-1)).toBe(-1);
  expect(examAF(1)).toBeCloseTo(1.25, 12);
  expect(examBF(1)).toBe(3);
});

test('at 320px every figure label is at least 12px tall and 2px clear of every other label, and nothing leaves its picture', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/integration-fractions.html');
  const small = await page.evaluate(() => [...document.querySelectorAll('main svg.graph-svg text')].map((t) => ({ s: t.textContent, h: t.getBoundingClientRect().height })).filter((t) => t.h > 0 && t.h < 12).map((t) => `${t.s} ${t.h.toFixed(1)}`));
  expect(small).toEqual([]);
  const close4 = await page.evaluate(() => {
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
  expect(close4).toEqual([]);
  for (const width of [1100, 320]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/courses/a-level/integration-fractions.html');
    const outside = await page.evaluate(() => {
      const out: string[] = [];
      for (const svg of document.querySelectorAll('main svg.graph-svg')) {
        const vb = (svg.getAttribute('viewBox') ?? '').split(' ').map(Number);
        for (const t of svg.querySelectorAll('text')) {
          const b = (t as unknown as SVGGraphicsElement).getBBox();
          if (b.x < vb[0] - 0.5 || b.y < vb[1] - 0.5 || b.x + b.width > vb[2] + 0.5 || b.y + b.height > vb[3] + 0.5) out.push(`${svg.querySelector('title')?.textContent}: "${t.textContent}"`);
        }
      }
      return out;
    });
    expect(outside).toEqual([]);
  }
});

test('a question for labelled A and B accepts only the labelled or bracketed list, so the order is checked', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const asking = typedQs().filter((q) => /Type A and B in that order/.test(q.plain));
  expect(asking.length).toBe(3);
  for (const q of asking) for (const k of [...q.answers, ...q.wrongs.flatMap((w) => w.values)]) expect(k, q.plain.slice(0, 40)).toMatch(/^(A=|\()/);
  const first = asking[0];
  for (const bad of ['3,2', 'A=3,B=2', '3 and 2']) expect(matches(bad, first.answers, first.mode), bad).toBe(false);
  for (const good of ['A=2, B=3', 'A=2,B=3', '(2,3)']) expect(matches(good, first.answers, first.mode), good).toBe(true);
});

// ---------- "Push it!": the two questions that end the page, each recomputed here (test/support/push-it.ts compares) ----------
const isPushIt = push.isPushItQuestion('integration-fractions.html');

test('"Push it!": the integral of 1/(x^2 (x + 1)) without A, B and C, and the area under 1/(x(x + 1)) from 1 onwards tends to ln 2', async () => {
  /** A typed answer that differentiates to the integrand for x > 0, and has the constant c added once. */
  const antiderivativeOf = (integrand: Fn, shown: string) => push.typedAs(`an integral of ${shown}, with + c`, (typed) => [0.4, 1.1, 2.7, 5.3].every((x) => {
    const at = (value: number, c: number) => push.typedValue(typed, { x: value, c });
    return close(D((t) => at(t, 0.3), x), integrand(x), 1e-6) && close(at(x, 1.3) - at(x, 0.3), 1, 1e-9);
  }));
  const whole: Fn = (x) => 1 / (x * x * (x + 1));
  // the split the question describes, checked: 1/(x^2 (x+1)) = 1/x^2 - (1/x - 1/(x+1))
  for (const x of [0.3, 1.9, 6]) expect(1 / (x * x) - (1 / x - 1 / (x + 1))).toBeCloseTo(whole(x), 10);

  // A(k) for large k: with x = e^t the integrand 1/(x(x+1)) dx becomes 1/(e^t + 1) dt, and what is left after t = 40 is less than e^(-40)
  const limit = I((t) => 1 / (Math.exp(t) + 1), 0, 40, 40000);
  const area = (k: number) => I((x) => 1 / (x * (x + 1)), 1, k);
  expect(area(50)).toBeLessThan(area(500));
  expect(area(500)).toBeLessThan(limit);
  const upperLimitAlone = Math.log(1e12 / (1e12 + 1)); // what [ln(x/(x+1))] gives at a very large k
  await push.expectPushIt('integration-fractions.html', [
    { find: 'without any letters A, B and C', key: antiderivativeOf(whole, '1/(x^2 (x+1))'), accept: ['ln|x+1|-ln|x|-1/x+c', 'ln(x+1)-ln(x)-1/x+c', '-1/x-ln(x)+ln(x+1)+c', 'c+ln(x+1)-ln(x)-1/x'], reject: ['ln|x+1|-ln|x|-1/x', 'ln(x+1)-ln(x)+1/x+c', 'ln(x+1)+ln(x)-1/x+c'], slips: [
      { typed: 'ln(x+1)-ln(x)+1/x+c', is: antiderivativeOf((x) => 1 / (x + 1) - 1 / x - 1 / (x * x), 'the fractions with the integral of 1/x^2 given the wrong sign'), says: /Check the integral of frac\(1, x\^2\)/ },
      { typed: '-ln(x+1)+ln(x)-1/x+c', is: antiderivativeOf((x) => 1 / (x * x) + (1 / x - 1 / (x + 1)), 'the second fraction added'), says: /second fraction is taken away, so the signs of both its pieces change/ },
      { typed: '-ln(x+1)-ln(x)-1/x+c', is: antiderivativeOf((x) => 1 / (x * x) - 1 / x - 1 / (x + 1), 'the minus sign given to the first piece only'), says: /not only the first/ }] },
    { find: 'It gets as close as you like to a number L', key: push.number(limit, 1e-9), accept: ['ln2', 'ln(2)', 'ln 2'], reject: ['ln3', '2', '-ln2'], slips: [
      { typed: '0', is: push.number(Math.round(upperLimitAlone * 1e9) / 1e9 + 0), says: /what the upper limit gives as k gets large/ },
      { typed: '-ln2', is: push.number(-limit, 1e-9), says: /You added the value at the lower limit/ },
      { typed: '0.693', is: push.roundingOf(limit, 2), says: /That is a decimal/, sameValue: true }] },
  ]);
});
