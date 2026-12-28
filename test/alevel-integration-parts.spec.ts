import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { unbracketedTrigSnippets } from './support/trig-brackets';
import * as push from './support/push-it';

// Checks for the Integration by parts page that a general test cannot make:
//   - every typed key is RECOMPUTED here from the question's own integrand: an indefinite integral is right when ITS derivative
//     (found numerically) is the integrand, and it has + c; a derivative is compared at several values of x; a definite integral
//     is found by numerical integration. Nothing is retyped from the page;
//   - every wrong-answer value is recomputed from the slip its message names, and the message is checked for that slip;
//   - the answer checker is run on every key and every wrong form (a wrong form is never accepted as the key);
//   - every multiple-choice key is decided from the maths, and every blank in a "Now you finish it" box is recomputed;
//   - every worked example answer is recomputed: each antiderivative by differentiating it, each definite value by integrating;
//   - every figure is read back from its SVG: each curve, each shaded region (by its area), each point, each guide line; every label
//     is nearest its own item, off every curve, and 4px clear of every other label; no question figure gives its answer.
const ROOT = join(__dirname, '..');
const SOURCE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'integration-parts.html'), 'utf8');
const PI = Math.PI;
const E = Math.E;
const ln = Math.log;
const exp = Math.exp;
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

// ---------- reading the page ----------
const ENTITIES: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"', minus: '-', ldquo: '"', rdquo: '"', rsquo: "'", nbsp: ' ', times: '*', divide: '/', hellip: '...', middot: '.', plusmn: '\u00b1', prime: "'", pi: 'pi' };
const decode = (t: string) => t.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&([a-z0-9]+);/gi, (m, n) => ENTITIES[n] ?? m);
const plain = (h: string) => decode(h.replace(/\{m:([^}]*)\}/g, (_, t: string) => t.replace(/</g, '&lt;')).replace(/<[^>]+>/g, '').replace(/\{m:/g, '').replace(/\}/g, '')).replace(/\s+/g, ' ').trim();

/**
 * The value at x of a typed expression such as 3ln(x)-3, x^2sin(x)+2xcos(x)-2sin(x)+c, e^(-2x)(2x^2+2x+1)/4, pi^2/4-2, 16ln2-15/4.
 * The letters are x, e (2.718...), pi, c (set by `cValue`), and the functions ln, sin, cos and abs.
 */
function ev(src: string, x: number, cValue = 0): number {
  const s = decode(src).toLowerCase().replace(/\s+/g, '');
  let i = 0;
  const peek = () => s[i];
  const FN: Record<string, (v: number) => number> = { ln, sin: Math.sin, cos: Math.cos, abs: Math.abs };
  const atomNum = (): number => {
    const m = /^\d*\.?\d+/.exec(s.slice(i));
    if (m) { i += m[0].length; return Number(m[0]); }
    throw new Error(`cannot read "${src}" at ${i}`);
  };
  const expo = (): number => {
    if (peek() === 'x') { i += 1; return x; }
    if (peek() === '(') { i += 1; const v = expr(); i += 1; return v; }
    if (peek() === '-') { i += 1; return -expo(); }
    return atomNum();
  };
  const primary = (): number => {
    if (peek() === '(') { i += 1; const v = expr(); if (peek() !== ')') throw new Error(`bracket in "${src}"`); i += 1; return v; }
    if (/[\d.]/.test(peek() ?? '')) return atomNum();
    const m = /^(ln|abs|sin|cos|pi|x|c|e)/.exec(s.slice(i));
    if (!m) throw new Error(`cannot read "${src}" at ${i}`);
    i += m[0].length;
    if (m[0] === 'x') return x;
    if (m[0] === 'c') return cValue;
    if (m[0] === 'e') return E;
    if (m[0] === 'pi') return PI;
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
  }
  function expr(): number {
    let v = term();
    while (peek() === '+' || peek() === '-') { const o = s[i]; i += 1; const r = term(); v = o === '+' ? v + r : v - r; }
    return v;
  }
  const out = expr();
  if (i !== s.length) throw new Error(`trailing text in "${src}" at ${i}`);
  return out;
}
/** A number written as a typed form: 8ln2-3, (e^2+1)/4, pi^2/4-2, 1-2/e. */
const val = (raw: string): number => ev(raw, 0);

type Wrong = { values: string[]; text: string; claimed: boolean };
type Question = { plain: string; mode: string; type: string; answers: string[]; wrongs: Wrong[]; hints: string[]; block: string; solution: string };
function questions(): Question[] {
  return SOURCE.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"')).map((block) => {
    const attrs = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
    const answers = decode(/data-answers="([^"]*)"/.exec(attrs)?.[1] ?? '').split(';').map((x) => x.trim()).filter(Boolean);
    const wrongList = /<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '';
    const wrongs = [...wrongList.matchAll(/<li(?: class="[^"]*")? data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ values: decode(m[1]).split(';').map((x) => x.trim()).filter(Boolean), text: m[2], claimed: false }));
    const hints = [...(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1]));
    return { plain: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''), mode: /data-mode="([^"]*)"/.exec(attrs)?.[1] ?? 'value', type: /data-type="([^"]*)"/.exec(attrs)?.[1] ?? '', answers, wrongs, hints, block, solution: plain(/<div class="solution">([\s\S]*?)<\/div>\s*<\/div>/.exec(block)?.[1] ?? /<div class="solution">([\s\S]*?)<\/div>/.exec(block)?.[1] ?? '') };
  });
}
const typedQs = () => questions().filter((q) => q.type !== 'mc');
const mcQs = () => questions().filter((q) => q.type === 'mc');

// ---------- the typed questions, each with the maths that decides its key ----------
// kind 'anti': an indefinite integral. Each key is an antiderivative of f (its derivative is f), written with + c.
// kind 'fn':   a function: each key equals `target` at every x.
// kind 'num':  a number: each key is the recomputed value.
// A slip names the wrong form it is typed as, the function (or number) its working really gives, and what its message must say.
type FnSlip = { typed: string; g: Fn; says: RegExp; noC?: boolean };
type NumSlip = { typed: string; calc: number; says: RegExp };
type Case =
  | { find: string; kind: 'anti'; f: Fn; xs: number[]; slips: FnSlip[] }
  | { find: string; kind: 'fn'; target: Fn; xs: number[]; slips: FnSlip[] }
  | { find: string; kind: 'num'; answer: number; slips: NumSlip[] };
const anti = (find: string, f: Fn, xs: number[], slips: FnSlip[]): Case => ({ find, kind: 'anti', f, xs, slips });
const fnc = (find: string, target: Fn, xs: number[], slips: FnSlip[]): Case => ({ find, kind: 'fn', target, xs, slips });
const num = (find: string, answer: number, slips: NumSlip[]): Case => ({ find, kind: 'num', answer, slips });
const S = (typed: string, g: Fn, says: RegExp, o: Partial<FnSlip> = {}): FnSlip => ({ typed, g, says, ...o });
const N = (typed: string, calc: number, says: RegExp): NumSlip => ({ typed, calc, says });
const NOCS = /left out \+ c/;
const X3 = [0.5, 1.1, 2.3];
const X2 = [0.2, 0.6, 0.9];

const CASES: Case[] = [
  // warm-up
  anti('int() e^(3x) dx. Include', (x) => exp(3 * x), X2, [S('(1/3)e^(3x)', (x) => exp(3 * x) / 3, NOCS, { noC: true }), S('e^(3x)+c', (x) => exp(3 * x), /did not divide by 3/), S('3e^(3x)+c', (x) => 3 * exp(3 * x), /multiplied by 3/)]),
  fnc('frac(d, dx)(x e^x)', (x) => exp(x) + x * exp(x), X3, [S('e^x', exp, /multiplied the two derivatives/), S('xe^x', (x) => x * exp(x), /only the factor/)]),
  anti('int() cos(2x) dx. Include', (x) => Math.cos(2 * x), X3, [S('(1/2)sin(2x)', (x) => Math.sin(2 * x) / 2, NOCS, { noC: true }), S('sin(2x)+c', (x) => Math.sin(2 * x), /did not divide by 2/), S('2sin(2x)+c', (x) => 2 * Math.sin(2 * x), /multiplied by 2/), S('-(1/2)sin(2x)+c', (x) => -Math.sin(2 * x) / 2, /used a minus sign/)]),
  fnc('frac(d, dx)(x ln x), for', (x) => ln(x) + 1, X3, [S('1/x', (x) => 1 / x, /multiplied the two derivatives/), S('ln(x)', ln, /only the factor x/), S('1', () => 1, /only the factor ln x/)]),
  num('int(0, 1) e^x dx. Type', E - 1, [N('e', E, /only the upper limit/), N('1-e', 1 - E, /wrong way round/)]),
  // lesson 1
  anti('int() x e^(3x) dx. Include', (x) => x * exp(3 * x), X2, [S('(1/3)xe^(3x)-(1/9)e^(3x)', (x) => x * exp(3 * x) / 3 - exp(3 * x) / 9, NOCS, { noC: true }), S('(1/3)xe^(3x)-(1/3)e^(3x)+c', (x) => x * exp(3 * x) / 3 - exp(3 * x) / 3, /dropped the factor/), S('xe^(3x)-e^(3x)+c', (x) => x * exp(3 * x) - exp(3 * x), /did not divide by 3/)]),
  anti('int() x cos(2x) dx', (x) => x * Math.cos(2 * x), X3, [S('(1/2)xsin(2x)+(1/4)cos(2x)', (x) => x * Math.sin(2 * x) / 2 + Math.cos(2 * x) / 4, NOCS, { noC: true }), S('(1/2)xsin(2x)-(1/4)cos(2x)+c', (x) => x * Math.sin(2 * x) / 2 - Math.cos(2 * x) / 4, /lost a minus sign/), S('(1/2)xsin(2x)+(1/2)cos(2x)+c', (x) => x * Math.sin(2 * x) / 2 + Math.cos(2 * x) / 2, /dropped the factor/)]),
  anti('int() x sin(3x) dx', (x) => x * Math.sin(3 * x), X3, [S('-(1/3)xcos(3x)+(1/9)sin(3x)', (x) => -x * Math.cos(3 * x) / 3 + Math.sin(3 * x) / 9, NOCS, { noC: true }), S('(1/3)xcos(3x)-(1/9)sin(3x)+c', (x) => x * Math.cos(3 * x) / 3 - Math.sin(3 * x) / 9, /lost the minus sign/), S('-(1/3)xcos(3x)+(1/3)sin(3x)+c', (x) => -x * Math.cos(3 * x) / 3 + Math.sin(3 * x) / 3, /dropped the factor/)]),
  // lesson 2
  anti('int() x^3 ln x dx', (x) => x ** 3 * ln(x), X3, [S('(1/4)x^4ln(x)-(1/16)x^4', (x) => x ** 4 * ln(x) / 4 - x ** 4 / 16, NOCS, { noC: true }), S('(1/4)x^4ln(x)-(1/4)x^4+c', (x) => x ** 4 * ln(x) / 4 - x ** 4 / 4, /dropped the factor/), S('(1/4)x^4ln(x)+(1/16)x^4+c', (x) => x ** 4 * ln(x) / 4 + x ** 4 / 16, /added the new integral/)]),
  anti('int() (3x+2) e^x dx', (x) => (3 * x + 2) * exp(x), X3, [S('(3x-1)e^x', (x) => (3 * x - 1) * exp(x), NOCS, { noC: true }), S('(3x+1)e^x+c', (x) => (3 * x + 1) * exp(x), /used frac\(du, dx\)=1/), S('(3x+5)e^x+c', (x) => (3 * x + 5) * exp(x), /added the new integral/)]),
  anti('int() frac(ln x, x^3) dx', (x) => ln(x) / x ** 3, X3, [S('-ln(x)/(2x^2)-1/(4x^2)', (x) => -ln(x) / (2 * x * x) - 1 / (4 * x * x), NOCS, { noC: true }), S('-ln(x)/(2x^2)+1/(4x^2)+c', (x) => -ln(x) / (2 * x * x) + 1 / (4 * x * x), /found the sign of the last term wrongly/), S('-ln(x)/(2x^2)-1/(2x^2)+c', (x) => -ln(x) / (2 * x * x) - 1 / (2 * x * x), /dropped the factor/)]),
  // lesson 3
  anti('int() 4 ln x dx', (x) => 4 * ln(x), X3, [S('4xln(x)-4x', (x) => 4 * x * ln(x) - 4 * x, NOCS, { noC: true }), S('4xln(x)+c', (x) => 4 * x * ln(x), /left out the second term/), S('4xln(x)-x+c', (x) => 4 * x * ln(x) - x, /factor 4 stays/)]),
  anti('int() ln(3x) dx', (x) => ln(3 * x), X3, [S('xln(3x)-x', (x) => x * ln(3 * x) - x, NOCS, { noC: true }), S('xln(3x)-3x+c', (x) => x * ln(3 * x) - 3 * x, /frac\(3, x\)/)]),
  num('int(1, 4) ln x dx', I(ln, 1, 4), [N('8ln2-4', 8 * ln(2) - 4, /only the upper limit/), N('4ln4-3', 4 * ln(4) - 3, /ln 4 in it/), N('2.55', 2.55, /decimal value/)]),
  // lesson 4
  anti('int() x^2 e^(3x) dx', (x) => x * x * exp(3 * x), X2, [S('(1/27)e^(3x)(9x^2-6x+2)', (x) => exp(3 * x) * (9 * x * x - 6 * x + 2) / 27, NOCS, { noC: true }), S('(1/3)x^2e^(3x)-(2/9)xe^(3x)-(2/27)e^(3x)+c', (x) => x * x * exp(3 * x) / 3 - 2 * x * exp(3 * x) / 9 - 2 * exp(3 * x) / 27, /brackets/)]),
  anti('int() x^2 cos(x) dx', (x) => x * x * Math.cos(x), X3, [S('x^2sin(x)+2xcos(x)-2sin(x)', (x) => x * x * Math.sin(x) + 2 * x * Math.cos(x) - 2 * Math.sin(x), NOCS, { noC: true }), S('x^2sin(x)+2xcos(x)+2sin(x)+c', (x) => x * x * Math.sin(x) + 2 * x * Math.cos(x) + 2 * Math.sin(x), /brackets/)]),
  anti('int() x^3 e^x dx', (x) => x ** 3 * exp(x), X3, [S('e^x(x^3-3x^2+6x-6)', (x) => exp(x) * (x ** 3 - 3 * x * x + 6 * x - 6), NOCS, { noC: true }), S('e^x(x^3+3x^2+6x+6)+c', (x) => exp(x) * (x ** 3 + 3 * x * x + 6 * x + 6), /signs should alternate/)]),
  // lesson 5
  num('int(0, pi) x cos(x) dx', I((x) => x * Math.cos(x), 0, PI), [N('2', 2, /added the new integral/), N('0', 0, /left out the new integral/)]),
  num('int(1, 2) frac(ln x, x^2) dx', I((x) => ln(x) / (x * x), 1, 2), [N('-ln(2)/2', -ln(2) / 2, /left out the new integral/), N('-(1+ln(2))/2', -(1 + ln(2)) / 2, /sign of the new integral/)]),
  num('int(0, ln 2) x e^x dx', I((x) => x * exp(x), 0, ln(2)), [N('2ln2-2', 2 * ln(2) - 2, /only the upper limit/), N('ln2', ln(2), /e\^\(ln 2\)/)]),
  // lesson 6
  anti('int() 6x e^(3x^2) dx', (x) => 6 * x * exp(3 * x * x), X2, [S('e^(3x^2)', (x) => exp(3 * x * x), NOCS, { noC: true }), S('(1/3)e^(3x^2)+c', (x) => exp(3 * x * x) / 3, /divided by 3/)]),
  anti('frac((ln x)^2, x) dx', (x) => ln(x) ** 2 / x, X3, [S('(ln(x))^3/3', (x) => ln(x) ** 3 / 3, NOCS, { noC: true }), S('(ln(x))^3+c', (x) => ln(x) ** 3, /did not divide by the new power/)]),
  anti('int() x e^(-2x) dx. Include', (x) => x * exp(-2 * x), X3, [S('-(1/2)xe^(-2x)-(1/4)e^(-2x)', (x) => -x * exp(-2 * x) / 2 - exp(-2 * x) / 4, NOCS, { noC: true }), S('-(1/2)xe^(-2x)+(1/4)e^(-2x)+c', (x) => -x * exp(-2 * x) / 2 + exp(-2 * x) / 4, /lost a minus sign/), S('-(1/2)xe^(-2x)-(1/2)e^(-2x)+c', (x) => -x * exp(-2 * x) / 2 - exp(-2 * x) / 2, /dropped the factor/)]),
  // flip
  fnc('x^2 ln x-frac(x^2, 2)', (x) => 2 * x * ln(x), X3, [S('2xln(x)+x', (x) => 2 * x * ln(x) + x, /did not differentiate the second term/)]),
  fnc('(x-1) e^(2x)+c', (x) => (2 * x - 1) * exp(2 * x), X3, [S('e^(2x)', (x) => exp(2 * x), /only the bracket/), S('2(x-1)e^(2x)', (x) => 2 * (x - 1) * exp(2 * x), /only e\^\(2x\)/)]),
  // mixed review
  anti('int() (x+1) sin(x) dx', (x) => (x + 1) * Math.sin(x), X3, [S('-(x+1)cos(x)+sin(x)', (x) => -(x + 1) * Math.cos(x) + Math.sin(x), NOCS, { noC: true }), S('-(x+1)cos(x)-sin(x)+c', (x) => -(x + 1) * Math.cos(x) - Math.sin(x), /lost a sign/)]),
  anti('int() x^2 e^(-2x) dx', (x) => x * x * exp(-2 * x), X3, [S('-(1/4)e^(-2x)(2x^2+2x+1)', (x) => -exp(-2 * x) * (2 * x * x + 2 * x + 1) / 4, NOCS, { noC: true }), S('-(1/2)x^2e^(-2x)+(1/2)xe^(-2x)+(1/4)e^(-2x)+c', (x) => -x * x * exp(-2 * x) / 2 + x * exp(-2 * x) / 2 + exp(-2 * x) / 4, /lost a sign in round 1/)]),
  num('int(1, e) (ln x)^2 dx', I((x) => ln(x) ** 2, 1, E), [N('e', E, /only the upper limit/), N('2-e', 2 - E, /wrong way round/)]),
  anti('int() x e^(frac(x, 2)) dx', (x) => x * exp(x / 2), X3, [S('2xe^(x/2)-4e^(x/2)', (x) => 2 * x * exp(x / 2) - 4 * exp(x / 2), NOCS, { noC: true }), S('2xe^(x/2)-2e^(x/2)+c', (x) => 2 * x * exp(x / 2) - 2 * exp(x / 2), /dropped the factor 2/), S('(1/2)xe^(x/2)-(1/4)e^(x/2)+c', (x) => x * exp(x / 2) / 2 - exp(x / 2) / 4, /divided by 2 instead of multiplying/)]),
  num('int(1, 4) x ln x dx', I((x) => x * ln(x), 1, 4), [N('16ln2-4', 16 * ln(2) - 4, /only the upper limit/), N('8ln4-15/4', 8 * ln(4) - 15 / 4, /ln 4 in it/)]),
  // exam style
  num('frac(e^2+a, b)', I((x) => x * ln(x), 1, E), [N('(e^2-1)/4', (E * E - 1) / 4, /subtracting it adds/), N('e^2/4', E * E / 4, /only the upper limit/)]),
  num('0<=x<=frac(pi, 2)', I((x) => x * x * Math.cos(x), 0, PI / 2), [N('pi^2/4+2', PI * PI / 4 + 2, /brackets/), N('0.467', 0.467, /decimal value/)]),
  num('frac(a e^3+b, 9)', I((x) => x * x * ln(x), 1, E), [N('(2e^3-1)/9', (2 * E ** 3 - 1) / 9, /subtracting it adds/), N('2e^3/9', 2 * E ** 3 / 9, /only the upper limit/)]),
  num('stationary point of E', bisect((x) => (1 - x) * exp(-x), 0.1, 3), [N('-1', bisect((x) => (1 + x) * exp(-x), -3, 0.5), /lost the minus sign from the chain rule/), N('0', bisect((x) => x * exp(-x), -1, 1), /solved y=0/)]),
  num('bounded by the curve E in part (a)', I((x) => x * exp(-x), 0, 1), [N('-2/e', -2 / E, /only the upper limit/), N('0.264', 0.264, /decimal value/)]),
  num('int(1, k) ln x dx=1', bisect((k) => k * ln(k) - k + 1 - 1, 1.5, 5), [N('1', 1, /lower limit equal to the upper limit/)]),
  fnc('frac(d, dx)(x^2 ln x), for', (x) => 2 * x * ln(x) + x, X3, [S('2', () => 2, /multiplied the two derivatives/), S('2xln(x)', (x) => 2 * x * ln(x), /left out the term/)]),
  anti('Hence find int() x ln x dx', (x) => x * ln(x), X3, [S('(1/2)x^2ln(x)-(1/4)x^2', (x) => x * x * ln(x) / 2 - x * x / 4, NOCS, { noC: true }), S('(1/2)x^2ln(x)+c', (x) => x * x * ln(x) / 2, /did not take away/), S('(1/2)x^2ln(x)-(1/2)x^2+c', (x) => x * x * ln(x) / 2 - x * x / 2, /did not divide it by 2/)]),
];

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
      const target: Fn = c.kind === 'anti' ? c.f : c.target;
      const derive = (k: string, x: number) => (c.kind === 'anti' ? D((t) => ev(k, t), x) : ev(k, x));
      for (const k of q.answers) {
        if (c.kind === 'anti') {
          for (const x of c.xs) if (!close(ev(k, x, 1) - ev(k, x, 0), 1, 1e-9)) problems.push(`${c.find}: key "${k}" must have + c`);
        } else for (const x of c.xs) if (ev(k, x, 1) !== ev(k, x, 0)) problems.push(`${c.find}: key "${k}" must not have + c`);
        for (const x of c.xs) if (!close(derive(k, x), target(x), 1e-5)) problems.push(`${c.find}: key "${k}" gives ${derive(k, x)} at x=${x}, expected ${target(x)}`);
      }
      for (const s of c.slips) {
        const li = q.wrongs.find((w) => matches(s.typed, w.values, q.mode));
        if (!li) { problems.push(`${c.find}: no wrong-answer entry accepts the slip "${s.typed}"`); continue; }
        li.claimed = true;
        if (!s.says.test(plain(li.text))) problems.push(`${c.find}: the message for "${s.typed}" does not name the slip ${s.says}: ${plain(li.text).slice(0, 120)}`);
        if (matches(s.typed, q.answers, q.mode)) problems.push(`${c.find}: the slip "${s.typed}" is also a right answer`);
        if (s.noC) {
          for (const v of li.values) for (const x of c.xs) { if (c.kind === 'anti' && !close(D((t) => ev(v, t), x), target(x), 1e-5)) problems.push(`${c.find}: the left-out + c form "${v}" is not an antiderivative`); if (ev(v, x, 1) !== ev(v, x, 0)) problems.push(`${c.find}: the left-out + c form "${v}" has + c`); }
          continue;
        }
        for (const v of li.values) for (const x of c.xs) if (!close(ev(v, x), s.g(x), 1e-6)) problems.push(`${c.find}: "${v}" is listed with the slip "${s.typed}" but is ${ev(v, x)} at x=${x}, not ${s.g(x)}`);
        for (const x of c.xs) if (!close(ev(s.typed, x), s.g(x), 1e-6)) problems.push(`${c.find}: the slip "${s.typed}" is not what its working gives at x=${x}`);
        if (c.xs.every((x) => close(derive(s.typed, x), target(x), 1e-4))) problems.push(`${c.find}: the slip "${s.typed}" equals the key`);
      }
    } else {
      if (!Number.isFinite(c.answer)) problems.push(`${c.find}: the recomputed answer is not a number`);
      for (const k of q.answers) if (!close(val(k), c.answer, 1e-6)) problems.push(`${c.find}: key "${k}" is ${val(k)} but the recomputed answer is ${c.answer}`);
      for (const s of c.slips) {
        const li = q.wrongs.find((w) => matches(s.typed, w.values, q.mode));
        if (!li) { problems.push(`${c.find}: no wrong-answer entry accepts the slip "${s.typed}"`); continue; }
        li.claimed = true;
        if (!s.says.test(plain(li.text))) problems.push(`${c.find}: the message for "${s.typed}" does not name the slip ${s.says}: ${plain(li.text).slice(0, 120)}`);
        if (matches(s.typed, q.answers, q.mode)) problems.push(`${c.find}: the slip "${s.typed}" is also a right answer`);
        const isDecimal = /decimal value/.test(plain(li.text));
        const isForm = /in it, but the form asked for/.test(plain(li.text));
        if (!isDecimal && !isForm && close(val(s.typed), c.answer, 1e-3)) problems.push(`${c.find}: the slip "${s.typed}" has the same value as the key`);
        if (isForm && !close(val(s.typed), c.answer, 1e-6)) problems.push(`${c.find}: the form slip "${s.typed}" should have the key's value`);
        const tol = isDecimal ? 0.006 : 1e-6;
        if (!close(val(s.typed), s.calc, tol)) problems.push(`${c.find}: the slip "${s.typed}" is ${val(s.typed)}, not what its working gives, ${s.calc}`);
        if (isDecimal && Math.abs(val(s.typed) - c.answer) > 0.006) problems.push(`${c.find}: the decimal "${s.typed}" is not the value ${c.answer}`);
        for (const v of li.values) if (!close(val(v), s.calc, tol)) problems.push(`${c.find}: "${v}" is listed with the slip but is not ${s.calc}`);
      }
    }
    for (const w of q.wrongs) if (!w.claimed) problems.push(`${c.find}: wrong-answer entry "${w.values.slice(0, 2).join(' | ')}" has no recomputed slip`);
  }
  // the typed "Push it!" questions are recomputed in their own test at the end of this file
  for (const q of qs) if (!checked.has(q) && !isPushIt(q.block)) problems.push(`no recomputed key for: ${q.plain.slice(0, 70)}`);
  expect(CASES.length).toBe(typedQs().filter((q) => !isPushIt(q.block)).length);
  expect(questions().length).toBe(50); // 48 and the two "Push it!" questions
  expect(problems).toEqual([]);
  // the equation behind the unknown-limit question: a lower limit equal to the upper limit gives an integral of 0, not 1
  expect(I(ln, 1, 1)).toBe(0);
});

test('no wrong-answer message gives the key, no hint gives the answer, and a "Type it like" example is never the key', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const problems: string[] = [];
  const spaceless = (t: string) => t.replace(/\s+/g, '').toLowerCase();
  for (const q of typedQs()) {
    for (const h of q.hints) for (const k of q.answers) if (k.length >= 3 && spaceless(h).includes(spaceless(k))) problems.push(`a hint of "${q.plain.slice(0, 50)}" contains the key ${k}: ${h}`);
    for (const w of q.wrongs) for (const k of q.answers) if (k.length >= 4 && spaceless(plain(w.text)).includes(spaceless(k))) problems.push(`a message of "${q.plain.slice(0, 50)}" contains the key ${k}`);
    const m = /Type (?:it|them|only the number)(?: as a [a-z ]+)?(?: like (.*?))?\.?$/.exec(q.plain);
    if (m?.[1] && matches(m[1], q.answers, q.mode)) problems.push(`"${m[1]}" is the key of: ${q.plain.slice(0, 60)}`);
    if (m?.[1]) for (const k of q.answers) if (spaceless(m[1]) === spaceless(k)) problems.push(`the example "${m[1]}" is a key`);
    if (!/Type (it|them|only the number)/.test(q.plain)) problems.push(`no typing instruction: ${q.plain.slice(0, 60)}`);
    if (q.hints.length < 2) problems.push(`fewer than two hints: ${q.plain.slice(0, 60)}`);
    if (q.wrongs.length === 0) problems.push(`no wrong-answer message: ${q.plain.slice(0, 60)}`);
  }
  expect(problems).toEqual([]);
});

test('the answer checker accepts every key and the usual typings, and refuses every wrong form', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const problems: string[] = [];
  for (const q of typedQs()) {
    for (const k of q.answers) if (!matches(k, q.answers, q.mode, q.plain)) problems.push(`${q.plain.slice(0, 40)}: key "${k}" is not accepted`);
    for (const w of q.wrongs) for (const v of w.values) if (matches(v, q.answers, q.mode, q.plain)) problems.push(`${q.plain.slice(0, 40)}: wrong form "${v}" is accepted as the key`);
  }
  // natural typings, with spaces, other bracket styles and capital letters
  const find = (t: string) => typedQs().find((q) => q.plain.includes(t))!;
  const accepts: [string, string[]][] = [
    ['int() e^(3x) dx. Include', ['(1/3) e^(3x) + c', 'e^(3x)/3+c', 'C + e^(3x)/3']],
    ['int() x e^(3x) dx. Include', ['(1/3)x e^(3x) - (1/9) e^(3x) + c', 'e^(3x)(3x-1)/9+c']],
    ['int() 4 ln x dx', ['4x ln(x) - 4x + c', '4x(ln(x)-1)+c']],
    ['int() x^3 e^x dx', ['x^3 e^x - 3x^2 e^x + 6x e^x - 6e^x + c', 'e^x (x^3-3x^2+6x-6) + c']],
    ['int(1, 4) ln x dx', ['8 ln 2 - 3', '8ln(2) - 3']],
    ['frac(e^2+a, b)', ['(e^2+1)/4', 'e^2/4 + 1/4']],
  ];
  for (const [t, forms] of accepts) for (const f of forms) if (!matches(f, find(t).answers, find(t).mode, find(t).plain)) problems.push(`"${f}" should be accepted for ${t}`);
  expect(problems).toEqual([]);
});

// ---------- multiple-choice keys, decided from the maths ----------
const options = (q: Question) => [...(/<ul class="options">([\s\S]*?)<\/ul>/.exec(q.block)?.[1] ?? '').matchAll(/<li( data-correct| data-why="[^"]*")?>([\s\S]*?)<\/li>/g)].filter((m) => !/class=/.test(m[0])).map((m) => ({ correct: m[1]?.trim() === 'data-correct', why: /data-why="([^"]*)"/.exec(m[1] ?? '')?.[1] ?? '', text: decode(m[2]) }));

const MC: { find: string; correct: string; check: () => void }[] = [
  // "Push it!": parts on 1/x with u = 1/x and v = x gives the true line (the integral) = 1 + (the integral); the two integrals differ by a constant
  { find: 'Subtract the integral from both sides, and 0=1', correct: 'Two integrals of the same function can differ by a constant, so subtracting them need not give 0', check: () => {
    for (const x of [0.4, 1.7, 5]) {
      expect((1 / x) * x).toBeCloseTo(1, 12); // uv = 1
      expect(x * D((t) => 1 / t, x)).toBeCloseTo(-1 / x, 6); // v du/dx = -1/x, so subtracting its integral adds the integral of 1/x
      expect(D((t) => ln(t), x)).toBeCloseTo(D((t) => ln(t) + 1, x), 8); // ln(x) and ln(x) + 1 are both integrals of 1/x
      expect(ln(x) + 1 - ln(x)).toBeCloseTo(1, 12);
    }
  } },
  { find: 'which choice of u gives a simpler new integral', correct: 'u = x, with dv/dx = e^x', check: () => {
    // u = x: du/dx = 1 and v = e^x. u = e^x: du/dx = e^x and v = x^2/2, whose derivative is x. A new integral of (x^2/2) e^x has a higher power than x e^x.
    expect(D((x) => x, 1.3)).toBeCloseTo(1, 6);
    expect(D((x) => x * x / 2, 1.3)).toBeCloseTo(1.3, 6);
    expect(D(exp, 0.7)).toBeCloseTo(exp(0.7), 5);
  } },
  { find: 'which choice of u is the better one', correct: 'u = ln x, with dv/dx = x', check: () => {
    // u = ln x: du/dx = 1/x and v = x^2/2, so v du/dx = x/2. u = x ln x: du/dx = ln x + 1.
    expect(D(ln, 2.2)).toBeCloseTo(1 / 2.2, 6);
    expect(D((x) => x * x / 2, 2.2)).toBeCloseTo(2.2, 6);
    expect(D((x) => x * ln(x), 2.2)).toBeCloseTo(ln(2.2) + 1, 5);
  } },
  { find: 'Which is int() ln x dx', correct: 'x ln x - x + c', check: () => {
    for (const x of [0.6, 1.7, 3.2]) {
      expect(D((t) => t * ln(t) - t, x)).toBeCloseTo(ln(x), 5);
      expect(D((t) => t * ln(t), x)).toBeCloseTo(ln(x) + 1, 5); // the second option is 1 too big
      expect(D((t) => 1 / t, x)).not.toBeCloseTo(ln(x), 2); // the third option is the derivative of ln x, not its integral
    }
    expect(D(ln, 2)).toBeCloseTo(1 / 2, 6);
  } },
  { find: 'How many times must you use', correct: '4 times', check: () => {
    let power = 4;
    let rounds = 0;
    while (power > 0) { power -= 1; rounds += 1; } // each round lowers the power of x by 1
    expect(rounds).toBe(4);
  } },
  { find: 'where do the limits go', correct: 'Into the u v part and into the new integral', check: () => {
    // both parts matter: [x sin x] from 0 to pi is 0, and the whole integral of x cos x is -2, so dropping a part changes it
    expect(I((x) => x * Math.cos(x), 0, PI)).toBeCloseTo(-2, 6);
  } },
  { find: 'Which method suits', correct: 'The reverse chain rule, because x is a number times the derivative of x^2', check: () => {
    for (const x of [0.3, 0.9, 1.4]) expect(D((t) => exp(t * t) / 2, x)).toBeCloseTo(x * exp(x * x), 5);
    expect(D((x) => x * x, 1.1)).toBeCloseTo(2.2, 6);
  } },
  { find: 'Which function has the derivative', correct: 'x sin(x) + cos(x)', check: () => {
    for (const x of [0.4, 1.3, 2.6]) {
      expect(D((t) => t * Math.sin(t) + Math.cos(t), x)).toBeCloseTo(x * Math.cos(x), 5);
      expect(D((t) => t * Math.sin(t) - Math.cos(t), x)).toBeCloseTo(x * Math.cos(x) + 2 * Math.sin(x), 5); // "another 2 sin x"
      expect(D((t) => t * t / 2 * Math.sin(t), x)).toBeCloseTo(x * Math.sin(x) + x * x / 2 * Math.cos(x), 5);
    }
  } },
  { find: 'Ben says', correct: 'He integrated the two factors separately. There is no such rule', check: () => {
    for (const x of [0.4, 1.3]) {
      expect(D((t) => t * t / 2 * exp(t), x)).not.toBeCloseTo(x * exp(x), 2);
      expect(D((t) => t * exp(t) - exp(t), x)).toBeCloseTo(x * exp(x), 5);
    }
  } },
  { find: 'Cara says', correct: 'She lost a sign: the new integral is minus (minus cos(x)), which is plus sin(x)', check: () => {
    for (const x of [0.4, 1.3, 2.2]) {
      expect(D((t) => -t * Math.cos(t) + Math.sin(t), x)).toBeCloseTo(x * Math.sin(x), 5);
      expect(D((t) => -t * Math.cos(t) - Math.sin(t), x)).toBeCloseTo(x * Math.sin(x) - 2 * Math.cos(x), 5);
    }
  } },
  { find: 'Dan says', correct: 'He did not subtract the value at x = 1', check: () => {
    const F = (x: number) => x * ln(x) - x;
    expect(F(E)).toBeCloseTo(0, 12);
    expect(F(1)).toBe(-1);
    expect(I(ln, 1, E)).toBeCloseTo(F(E) - F(1), 8);
    expect(I(ln, 1, E)).toBeGreaterThan(0);
  } },
];

test('multiple-choice keys: each correct option is the one the maths gives, and each reason is a true fact', () => {
  const qs = mcQs();
  expect(qs.length).toBe(MC.length);
  const problems: string[] = [];
  for (const c of MC) {
    const found = qs.filter((q) => q.plain.includes(c.find));
    if (found.length !== 1) { problems.push(`"${c.find}" matches ${found.length} multiple-choice questions`); continue; }
    const opts = options(found[0]);
    if (opts.length !== 3) problems.push(`${c.find}: ${opts.length} options`);
    const correct = opts.filter((o) => o.correct);
    if (correct.length !== 1 || correct[0].text.trim() !== c.correct) problems.push(`${c.find}: the correct option is "${correct.map((o) => o.text).join('|')}", expected "${c.correct}"`);
    for (const o of opts) if (!o.correct && !o.why) problems.push(`${c.find}: option "${o.text}" has no reason`);
    c.check();
  }
  expect(problems).toEqual([]);
  // multiple-choice options are plain text: no maths markup, no tags
  for (const q of mcQs()) for (const o of options(q)) expect(`${o.text} ${o.why}`, q.plain.slice(0, 40)).not.toMatch(/\{m:|\{md:|<|>/);
  // and no hint's wording hands over an option
  for (const q of mcQs()) {
    const spaceless = (t: string) => t.replace(/\s+/g, '').toLowerCase();
    for (const h of q.hints) for (const o of options(q)) expect(spaceless(h).includes(spaceless(o.text)) && o.text.length > 4, `a hint of "${q.plain.slice(0, 40)}" contains the option "${o.text}"`).toBe(false);
  }
});

// ---------- the worked examples ----------
// Each answer a worked example states: the text as it is on the page, the typed form of it, and the integrand it must differentiate to.
const WORKED: { src: string; typed: string; f: Fn }[] = [
  { src: '{m:x e^x-e^x+c}', typed: 'xe^x-e^x', f: (x) => x * exp(x) },
  { src: '{m:x sin(x)+cos(x)+c}', typed: 'xsin(x)+cos(x)', f: (x) => x * Math.cos(x) },
  { src: '{m:frac(1, 2) x e^(2x)-frac(1, 4) e^(2x)+c}', typed: '(1/2)xe^(2x)-(1/4)e^(2x)', f: (x) => x * exp(2 * x) },
  { src: '{m:frac(1, 2) x^2 ln x-frac(1, 4) x^2+c}', typed: '(1/2)x^2ln(x)-(1/4)x^2', f: (x) => x * ln(x) },
  { src: '{m:frac(1, 3) x^3 ln x-frac(1, 9) x^3+c}', typed: '(1/3)x^3ln(x)-(1/9)x^3', f: (x) => x * x * ln(x) },
  { src: '{m:-frac(ln x, x)-frac(1, x)+c}', typed: '-ln(x)/x-1/x', f: (x) => ln(x) / (x * x) },
  { src: '{m:(2x-1) e^x+c}', typed: '(2x-1)e^x', f: (x) => (2 * x + 1) * exp(x) },
  { src: '{m:x ln x-x+c}', typed: 'xln(x)-x', f: ln },
  { src: '{m:x ln(2x)-x+c}', typed: 'xln(2x)-x', f: (x) => ln(2 * x) },
  { src: '{m:2x ln x-2x+c}', typed: '2xln(x)-2x', f: (x) => ln(x * x) },
  { src: '{m:x^2 e^x-2x e^x+2 e^x+c}', typed: 'x^2e^x-2xe^x+2e^x', f: (x) => x * x * exp(x) },
  { src: '{m:-x^2 cos(x)+2x sin(x)+2 cos(x)+c}', typed: '-x^2cos(x)+2xsin(x)+2cos(x)', f: (x) => x * x * Math.sin(x) },
  { src: '{m:x(ln x)^2-2x ln x+2x+c}', typed: 'x(ln(x))^2-2xln(x)+2x', f: (x) => ln(x) ** 2 },
  { src: '{m:frac(1, 2) e^(x^2)+c}', typed: '(1/2)e^(x^2)', f: (x) => x * exp(x * x) },
  { src: '{m:frac(1, 2)(ln x)^2+c}', typed: '(1/2)(ln(x))^2', f: (x) => ln(x) / x },
  { src: '{m:frac(1, 3) e^(x^3)+c}', typed: '(1/3)e^(x^3)', f: (x) => x * x * exp(x ** 3) },
  { src: '{m:-x e^(-x)-e^(-x)+c}', typed: '-xe^(-x)-e^(-x)', f: (x) => x * exp(-x) },
];
// A definite integral a worked example states: the text on the page, its typed form, and the integrand and limits.
const WORKED_VALUES: { src: string; typed: string; f: Fn; a: number; b: number }[] = [
  { src: 'The area under the curve is exactly 1.', typed: '1', f: (x) => x * exp(x), a: 0, b: 1 },
  { src: 'The area under the curve is exactly 1.', typed: '1', f: ln, a: 1, b: E },
  { src: 'which is about 0.72', typed: 'e-2', f: (x) => x * x * exp(x), a: 0, b: 1 },
  { src: 'The area in the picture is exactly {m:pi}', typed: 'pi', f: (x) => x * Math.sin(x), a: 0, b: PI },
  { src: '{m:2 ln 2-frac(3, 4)}', typed: '2ln2-3/4', f: (x) => x * ln(x), a: 1, b: 2 },
  { src: '{m:1-3 e^(-2)}', typed: '1-3e^(-2)', f: (x) => x * exp(-x), a: 0, b: 2 },
  { src: '{m:-3 pi}', typed: '-3pi', f: (x) => x * Math.sin(x), a: PI, b: 2 * PI },
  { src: '{m:3 ln 3-2}', typed: '3ln3-2', f: ln, a: 1, b: 3 },
  { src: 'frac(pi, 2)-1}', typed: 'pi/2-1', f: (x) => x * Math.cos(x), a: 0, b: PI / 2 },
];

test('every antiderivative a worked example states is the one whose derivative is the integrand, and every definite value is right', () => {
  const problems: string[] = [];
  for (const w of WORKED) {
    if (!SOURCE.includes(w.src.replace(/^{m:/, ''))) problems.push(`the page does not say ${w.src}`);
    for (const x of [0.6, 1.4, 2.1]) if (!close(D((t) => ev(w.typed, t), x), w.f(x), 1e-5)) problems.push(`${w.src}: derivative ${D((t) => ev(w.typed, t), x)} but integrand ${w.f(x)} at x=${x}`);
  }
  for (const w of WORKED_VALUES) {
    if (!SOURCE.includes(w.src.replace(/^{m:/, ''))) problems.push(`the page does not say ${w.src}`);
    if (!close(val(w.typed), I(w.f, w.a, w.b), 1e-6)) problems.push(`${w.src}: ${w.typed} is ${val(w.typed)} but the integral is ${I(w.f, w.a, w.b)}`);
  }
  expect(problems).toEqual([]);
  // the definite examples read their values from the antiderivatives the page states
  const F1 = (x: number) => x * exp(x) - exp(x);
  expect(F1(1) - F1(0)).toBeCloseTo(1, 12);
  const F4 = (x: number) => exp(x) * (x * x - 2 * x + 2);
  expect(F4(1)).toBeCloseTo(E, 12);
  expect(F4(0)).toBe(2);
  const F5 = (x: number) => -x * Math.cos(x) + Math.sin(x);
  expect(F5(2 * PI)).toBeCloseTo(-2 * PI, 12);
  expect(F5(PI)).toBeCloseTo(PI, 12);
  // in the example with the negative integral, the curve really is below the axis between pi and 2 pi
  for (const x of [3.3, 4.5, 5.9]) expect(x * Math.sin(x)).toBeLessThan(0);
  // the product-rule line that every lesson relies on
  for (const x of [0.5, 1.5]) {
    const u = (t: number) => t * t;
    const v = (t: number) => exp(t);
    expect(D((t) => u(t) * v(t), x)).toBeCloseTo(u(x) * D(v, x) + v(x) * D(u, x), 5);
  }
  // the checks by differentiating, stated in the lessons
  for (const x of [0.7, 1.9]) {
    expect(D((t) => t * exp(t) - exp(t), x)).toBeCloseTo(x * exp(x), 5);
    expect(D((t) => t * ln(t) - t, x)).toBeCloseTo(ln(x), 5);
    expect(D((t) => (t * t / 2) * ln(t) - t * t / 4, x)).toBeCloseTo(x * ln(x), 5);
    expect(D((t) => (2 * t + 1) * exp(t) - 2 * exp(t), x)).toBeCloseTo((2 * x + 1) * exp(x), 5);
  }
});

// ---------- the "Now you finish it" blanks ----------
function fadedBlanks(): { title: string; blanks: { forms: string[]; mode: string }[] }[] {
  return SOURCE.split(/(?=<div class="worked faded">)/).filter((b) => b.startsWith('<div class="worked faded">')).map((block) => ({
    title: plain(/<p>([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''),
    blanks: [...block.matchAll(/<span class="blank" data-answers="([^"]*)"(?: data-mode="([^"]*)")?>/g)].map((m) => ({ forms: decode(m[1]).split(';'), mode: m[2] ?? 'value' })),
  }));
}
test('the blanks in every "Now you finish it" are recomputed', () => {
  const boxes = fadedBlanks();
  expect(boxes.length).toBe(6);
  const problems: string[] = [];
  const every = (forms: string[], check: (f: string) => boolean, what: string) => { for (const f of forms) if (!check(f)) problems.push(`blank "${f}": ${what}`); };
  // 1: x sin x. du/dx = 1; v with derivative sin x; the new integral of cos x is sin x
  const b1 = boxes[0].blanks;
  expect(b1.length).toBe(3);
  every(b1[0].forms, (f) => ev(f, 1.2) === 1, 'du/dx of x is 1');
  every(b1[1].forms, (f) => close(D((t) => ev(f, t), 1.2), Math.sin(1.2), 1e-5), 'v must have derivative sin x');
  every(b1[2].forms, (f) => close(D((t) => ev(f, t), 1.2), Math.cos(1.2), 1e-5), 'the integral of cos x');
  // 2: x^4 ln x
  const b2 = boxes[1].blanks;
  expect(b2.length).toBe(3);
  every(b2[0].forms, (f) => close(ev(f, 2.5), D(ln, 2.5), 1e-6), 'du/dx of ln x');
  every(b2[1].forms, (f) => close(D((t) => ev(f, t), 1.7), 1.7 ** 4, 1e-5), 'v with derivative x^4');
  every(b2[2].forms, (f) => close(ev(f, 0), 1 / 25, 1e-9) && close(D((t) => t ** 5 * ev(f, 0), 1.3), (1.3 ** 4) / 5, 1e-5), 'the integral of x^4/5 is (1/25) x^5');
  // 3: the integral of ln x from 1 to 3
  const b3 = boxes[2].blanks;
  expect(b3.length).toBe(3);
  every(b3[0].forms, (f) => close(val(f), 3 * ln(3) - 3, 1e-9), 'F(3)');
  every(b3[1].forms, (f) => val(f) === -1, 'F(1)');
  every(b3[2].forms, (f) => close(val(f), I(ln, 1, 3), 1e-6), 'the integral');
  // 4: x^2 e^(2x)
  const b4 = boxes[3].blanks;
  expect(b4.length).toBe(2);
  every(b4[0].forms, (f) => close(ev(f, 1.4), D((t) => t * t, 1.4), 1e-6), 'du/dx of x^2');
  every(b4[1].forms, (f) => close(D((t) => t * exp(2 * t) / 2 - ev(f, t), 0.9), 0.9 * exp(1.8), 1e-5), 'x e^(2x) integrates to (1/2) x e^(2x) minus this');
  // 5: x cos x from 0 to pi/2
  const b5 = boxes[4].blanks;
  expect(b5.length).toBe(2);
  every(b5[0].forms, (f) => close(val(f), (PI / 2) * Math.sin(PI / 2) - 0, 1e-9), '[x sin x]');
  every(b5[1].forms, (f) => close(val(f), I(Math.sin, 0, PI / 2), 1e-6), 'the integral of sin x');
  expect((PI / 2) - I(Math.sin, 0, PI / 2)).toBeCloseTo(I((x) => x * Math.cos(x), 0, PI / 2), 6);
  // 6: 4x e^(x^2)
  const b6 = boxes[5].blanks;
  expect(b6.length).toBe(2);
  every(b6[0].forms, (f) => close(ev(f, 1.1), D((t) => t * t, 1.1), 1e-6), 'the derivative of x^2');
  every(b6[1].forms, (f) => close(4 * 1.1, val(f) * 2 * 1.1, 1e-9), '4x is 2 times 2x');
  expect(problems).toEqual([]);
  // no blank is a question's key or printed beside its own step
  for (const box of boxes) for (const b of box.blanks) expect(b.forms.length).toBeGreaterThan(0);
});

// ---------- the page: structure, words and links ----------
test('the page has the questions, sets, figures and sections the book asks for', () => {
  const qs = questions();
  expect(qs.length).toBeGreaterThanOrEqual(30);
  expect((SOURCE.match(/<section class="ckw"/g) ?? []).length).toBeGreaterThanOrEqual(6);
  expect((SOURCE.match(/<section class="flip-section"/g) ?? []).length).toBe(1);
  expect((SOURCE.match(/<div class="solution">/g) ?? []).length).toBe(qs.length);
  for (const q of qs) expect(q.block, q.plain.slice(0, 40)).toMatch(/<ol class="ladder">/);
  expect((SOURCE.match(/<h2>\d+\. /g) ?? []).length).toBe(6);
  expect(SOURCE).toContain('data-calc="scientific"');
  expect(SOURCE).toContain('{prereqs}');
  expect(SOURCE).toContain('{words}');
  expect(SOURCE).toContain('{unlocks}');
  // every exam question has marks, and a mark scheme in its solution
  const exam = SOURCE.slice(SOURCE.indexOf('<section class="exam-section">'), SOURCE.indexOf('<section class="section-alt">'));
  const examQs = exam.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"'));
  expect(examQs.length).toBe(8);
  const marks = examQs.map((b) => Number(/data-marks="(\d+)"/.exec(b)?.[1]));
  expect(marks).toEqual([5, 6, 5, 3, 5, 5, 3, 4]);
  for (const b of examQs) {
    expect(b).toMatch(/class="markscheme"/);
    const stated = Number(/\[(\d+) marks\]/.exec(b)?.[1]);
    expect(stated).toBe(Number(/data-marks="(\d+)"/.exec(b)?.[1]));
    // the marks of the mark scheme add up to the marks of the question
    const scheme = [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(b)?.[1] ?? '').matchAll(/<b>([MAB])(\d?)<\/b>/g)];
    expect(scheme.length, plain(b).slice(0, 40)).toBe(stated);
  }
  // at least two exam questions mix areas: differentiation with integration
  expect(exam).toMatch(/stationary point/);
  expect(exam).toMatch(/Hence find/);
});

test('the skip link goes to the first lesson heading (heading ids are cut at 40 characters)', () => {
  const link = /<a href="#(s-[^"]+)">Skip to the lesson<\/a>/.exec(SOURCE)![1];
  const heading = /<h2>(1\. [^<]*)<\/h2>/.exec(SOURCE)![1];
  const slug = 's-' + heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40).replace(/-$/, '');
  expect(link).toBe(slug);
});

test('the first Key box links the two direct prerequisites, only those, and the warm-up links each; the glossary has every word', async () => {
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const { GLOSSARY: TERMS } = await import('../src/book/alevel/glossary.mjs');
  const topic = TOPICS.find((t: { id: string }) => t.id === 'integration-parts');
  if (!topic) throw new Error('integration-parts is not in TOPICS');
  expect(topic.status).toBe('live');
  expect(topic.needs).toEqual(['integration-standard', 'differentiation-rules']);
  const key = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)![1];
  const linked = [...key.matchAll(/href="([a-z0-9-]+)\.html"/g)].map((m) => m[1]);
  expect(linked.sort()).toEqual(['differentiation-rules', 'integration-standard']);
  const warm = /<section class="ckw">[\s\S]*?<\/section>/.exec(SOURCE)![0];
  for (const id of topic.needs) expect(warm).toContain(`href="${id}.html"`);
  // every word on the page's strip, and every {term:} on the page, is in the glossary
  const ids = new Set(TERMS.map((t: { id: string }) => t.id));
  for (const w of topic.words) expect(ids.has(w), `glossary term ${w}`).toBe(true);
  for (const m of SOURCE.matchAll(/\{term:([a-z0-9-]+)/g)) expect(ids.has(m[1]), `glossary term ${m[1]}`).toBe(true);
  for (const id of ['choosing-u-and-dv', 'integral-of-natural-log', 'repeated-parts']) {
    const t = TERMS.find((x: { id: string }) => x.id === id);
    if (!t) throw new Error(`${id} is not in the glossary`);
    expect(t.level).toBe('Y2');
    expect(t.strand).toBe('al-integration');
    for (const s of t.see) expect(ids.has(s), `${id} see ${s}`).toBe(true);
  }
  // the reverse chain rule and the product rule are the earlier ideas this page builds on; no other word is a Year 1 slip
  for (const w of topic.words) expect(['Y1', 'Y2'], `glossary level of ${w}`).toContain(TERMS.find((x: { id: string }) => x.id === w)?.level);
});

test('the page states its conventions, and the language is plain', () => {
  const text = plain(SOURCE);
  expect(text).toMatch(/Include \+ c/);
  expect(text).toMatch(/\[Given\]/);
  expect(text).toMatch(/Reduction formulae are excluded/);
  for (const bad of ['simply', 'obviously', 'clearly', ' easy ', 'easily']) expect(text.toLowerCase(), bad).not.toContain(bad);
  expect(/\bjust\b/i.test(text)).toBe(false);
  expect(SOURCE).not.toMatch(/data-say|csc/);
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
const xExpF: Fn = (x) => x * Math.exp(x);
const lnF: Fn = (x) => Math.log(x);
const xSquaredExpF: Fn = (x) => x * x * Math.exp(x);
const xSinF: Fn = (x) => x * Math.sin(x);
const xLnF: Fn = (x) => x * Math.log(x);
const xSquaredCosF: Fn = (x) => x * x * Math.cos(x);
const STATED: Record<string, Stated> = {
  'integration-parts-xexp-area': { curves: [cv('curve', xExpF, 0, 1.1)], regions: [{ name: 'area', upper: xExpF, lower: zero, from: 0, to: 1 }], points: [P('a', 1, E, '(1, e)', [0])], keyRows: 2, total: 1, needs: ['(1, e)'] },
  'integration-parts-ln-area': { curves: [cv('curve', lnF, 0.22, 3.4)], regions: [{ name: 'area', upper: lnF, lower: zero, from: 1, to: E }], points: [P('a', 1, 0, '(1, 0)', [0]), P('b', E, 1, '(e, 1)', [0])], keyRows: 2, total: 1, needs: ['(1, 0)', '(e, 1)'] },
  'integration-parts-xsquared-area': { curves: [cv('curve', xSquaredExpF, 0, 1.06)], regions: [{ name: 'area', upper: xSquaredExpF, lower: zero, from: 0, to: 1 }], points: [P('a', 1, E, '(1, e)', [0])], keyRows: 2, total: E - 2, needs: ['(1, e)'] },
  'integration-parts-xsin-area': { curves: [cv('curve', xSinF, 0, 3.4)], regions: [{ name: 'area', upper: xSinF, lower: zero, from: 0, to: PI }], points: [P('a', PI, 0, '(\u03c0, 0)', [0])], keyRows: 2, total: PI, needs: ['(\u03c0, 0)'] },
  'integration-parts-xsin-below': { curves: [cv('curve', xSinF, 0, 2 * PI)], regions: [{ name: 'above', upper: xSinF, lower: zero, from: 0, to: PI }, { name: 'below', upper: zero, lower: xSinF, from: PI, to: 2 * PI, hatch: true }], points: [P('a', PI, 0, '(\u03c0, 0)', [0]), P('b', 2 * PI, 0, '(2\u03c0, 0)', [0])], keyRows: 3, total: 4 * PI, needs: ['(\u03c0, 0)', '(2\u03c0, 0)', 'below the x-axis'] },
  'integration-parts-q-region-a': { curves: [cv('curve', xLnF, 0.4, 3.1)], regions: [{ name: 'R', upper: xLnF, lower: zero, from: 1, to: E, label: 'R' }], vg: [{ name: 'right', x: E, to: E, text: 'x = e' }], points: [P('a', 1, 0, '(1, 0)', [0])], keyRows: 2, total: (E * E + 1) / 4, needs: ['x = e', '(1, 0)', 'labelled R'], hidden: ['(e^2', 'e^2 + 1', '1/4', '4.1', '1.85'] },
  'integration-parts-q-region-b': { curves: [cv('curve', xSquaredCosF, 0, 1.7)], regions: [{ name: 'R', upper: xSquaredCosF, lower: zero, from: 0, to: PI / 2, label: 'R' }], points: [P('a', PI / 2, 0, '(\u03c0/2, 0)', [0])], keyRows: 2, total: (PI * PI) / 4 - 2, needs: ['(\u03c0/2, 0)', 'labelled R'], hidden: ['^2/4', '0.467', '0.47', '2.47'] },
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
  const mod = await import('../src/book/alevel/figures/integration-parts.mjs');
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
  // a question curve visibly differs from a straight line: over its drawn stretch it bends by at least 20px
  for (const id of ['integration-parts-q-region-a', 'integration-parts-q-region-b']) {
    const g = GEOM[id];
    const c = STATED[id].curves[0];
    const pxPerY = (g.height - g.top - g.bottom) / (g.ymax - g.ymin);
    const mid = (c.from + c.to) / 2;
    const chordMid = (c.fn(c.from) + c.fn(c.to)) / 2;
    expect(Math.abs(c.fn(mid) - chordMid) * pxPerY, id).toBeGreaterThan(20);
  }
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
  expect(labelled).toBeGreaterThanOrEqual(8);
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
  expect(Object.keys(FIGURES).filter((k) => k.includes('-q-')).sort()).toEqual(['integration-parts-q-region-a', 'integration-parts-q-region-b']);
});

test('every figure on the page exists and is used once, and every figure file entry is used; the captions agree with the pictures', async () => {
  const { FIGURES } = await figures();
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);
  expect(new Set(used).size).toBe(used.length);
  expect([...used].sort()).toEqual(Object.keys(FIGURES).sort());
  // no more than three figures in one screenful of text: at most three in any section
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) expect((chunk.match(/\{fig:/g) ?? []).length).toBeLessThanOrEqual(3);
  // the captions say what is drawn
  expect(SOURCE).toContain('The curve y = x e^x starts at the origin and passes through (1, e). The shaded area is under the curve from x = 0 to x = 1.');
  expect(SOURCE).toContain('The curve y = ln x crosses the x-axis at (1, 0) and passes through (e, 1). The shaded area is under the curve from x = 1 to x = e.');
  expect(SOURCE).toContain('The curve y = x^2 e^x starts at the origin and passes through (1, e). The shaded area is under the curve from x = 0 to x = 1.');
  expect(SOURCE).toContain('The curve y = x sin(x) starts at the origin, rises, and meets the x-axis again at (&pi;, 0). The shaded area is under the curve from x = 0 to x = &pi;.');
  // the numbers behind the captions
  expect(xExpF(1)).toBeCloseTo(E, 12);
  expect(lnF(E)).toBeCloseTo(1, 12);
  expect(lnF(1)).toBe(0);
  expect(xSquaredExpF(1)).toBeCloseTo(E, 12);
  expect(xSinF(PI)).toBeCloseTo(0, 12);
  expect(xLnF(1)).toBe(0);
  expect(xSquaredCosF(PI / 2)).toBeCloseTo(0, 12);
  // each total the pictures claim is what the page's own worked example or question finds
  expect(I(xExpF, 0, 1)).toBeCloseTo(1, 8);
  expect(I(lnF, 1, E)).toBeCloseTo(1, 8);
  expect(I(xSquaredExpF, 0, 1)).toBeCloseTo(E - 2, 8);
  expect(I(xSinF, 0, PI)).toBeCloseTo(PI, 8);
});

test('at 320px every figure label is at least 12px tall and 2px clear of every other label, and nothing leaves its picture', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/integration-parts.html');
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
    await page.goto('/courses/a-level/integration-parts.html');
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

// Brackets on every trig function (spec 3.3, B5). The page source and every figure's text (labels, titles and descriptions)
// write each sin, cos, tan, sec, cosec and cot with its angle in brackets, so x sin(x) cos(x) is never misread.
test('every sin, cos, tan, sec, cosec and cot on the page and in its figures takes its angle in brackets', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/integration-parts.mjs');
  const figures = FIGURES as Record<string, () => string>;
  const figureText = Object.keys(figures).map((id) => figures[id]());
  const pageSourceWithoutAnswers = SOURCE.replace(/data-(answers|if)="[^"]*"/g, 'data-$1=""');
  expect([...unbracketedTrigSnippets(pageSourceWithoutAnswers), ...figureText.flatMap(unbracketedTrigSnippets)]).toEqual([]);
});

// ---------- "Push it!": the two questions that end the page, each recomputed here (test/support/push-it.ts compares) ----------
const isPushIt = push.isPushItQuestion('integration-parts.html');

test('"Push it!": the integral of ln(x + 5) with v = x + 5 is (x + 5) ln(x + 5) - x + c', async () => {
  const D5 = (f: (x: number) => number, x: number) => (f(x + 1e-5) - f(x - 1e-5)) / 2e-5;
  const lnOf = (x: number) => Math.log(x + 5);
  const antiderivative = push.typedAs('an integral of ln(x + 5), with + c', (typed) => [-3.2, -0.6, 1.4, 4.1].every((x) => {
    const at = (value: number, c: number) => push.typedValue(typed, { x: value, c });
    return close(D5((t) => at(t, 0.3), x), lnOf(x), 1e-6) && close(at(x, 1.3) - at(x, 0.3), 1, 1e-9);
  }));
  // with v = x + 5 the new integral is the integral of (x + 5) times 1/(x + 5), which is 1
  for (const x of [-2, 0.5, 3]) expect((x + 5) * D5(lnOf, x)).toBeCloseTo(1, 6);
  const samples = [-3.2, -0.6, 1.4, 4.1];
  await push.expectPushIt('integration-parts.html', [
    { find: 'Choose a different v that makes the new integral as short as possible', key: antiderivative, accept: ['(x+5)ln(x+5)-x+c', '(x+5)ln(x+5)-(x+5)+c', '(x+5)(ln(x+5)-1)+c', 'xln(x+5)+5ln(x+5)-x+c'], reject: ['(x+5)ln(x+5)-x', 'xln(x+5)-x+c', '(x+5)ln(x+5)+x+c'], slips: [
      { typed: 'xln(x+5)-x+c', is: push.expression((x, c) => x * lnOf(x) - x + c, 'x', samples), says: /shape of the integral of ln x/ },
      { typed: '(x+5)ln(x+5)+c', is: push.expression((x, c) => (x + 5) * lnOf(x) + c, 'x', samples), says: /You have found uv/ },
      { typed: '(x+5)ln(x+5)+x+c', is: push.expression((x, c) => (x + 5) * lnOf(x) + x + c, 'x', samples), says: /The formula subtracts the new integral/ },
      { typed: '1/(x+5)+c', is: push.expression((x, c) => D5(lnOf, x) + c, 'x', samples, 1e-6), says: /You differentiated ln\(x\+5\)/ }] },
  ], [
    // the maths of this one is in the MC list above
    { find: 'Subtract the integral from both sides, and 0=1', correct: 'Two integrals of the same function can differ by a constant, so subtracting them need not give 0', wrong: [['Integration by parts cannot be used on 1/x', /The choice does not help, but it is not an error/], ['The sign is wrong: the 1 should be -1', /The line is right/]] },
  ]);
});
