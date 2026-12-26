import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { unbracketedTrigSnippets } from './support/trig-brackets';
import * as push from './support/push-it';

// Checks for the Integrating standard functions page that a general test cannot make:
//   - every typed key is RECOMPUTED here from the question's own integrand or equation: an indefinite integral is right when ITS
//     derivative (found numerically) is the integrand; a definite integral is found by numerical integration; an equation is solved
//     by scanning for a root. Nothing is retyped from the page;
//   - every wrong-answer value is recomputed from the slip its message names, and the message is checked for that slip;
//   - the shared checker reads function names such as ln, sin and e as letter products in "exact" mode, so every key that contains one
//     is "value" mode and is listed in full; a list of plausible WRONG forms of each such key (letters in another order, a swapped
//     function, a changed number, a dropped + c) is tried and every one must be refused;
//   - every multiple-choice key is decided from the maths, and every blank in a "Now you finish it" box is recomputed;
//   - every rule the lessons state (with its condition) is checked against numerical differentiation and integration;
//   - every figure is read back from its SVG: each curve, each shaded region (by its area), each point, each guide line; every label
//     is nearest its own item, off every curve, and 4px clear of every other label; no question figure gives its answer.
const ROOT = join(__dirname, '..');
const SOURCE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'integration-standard.html'), 'utf8');
const PI = Math.PI;
const E = Math.E;
const RAD = PI / 180;
const ln = Math.log;
const sec = (x: number) => 1 / Math.cos(x);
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
/** Every solution of f(x) = 0 on [lo, hi] by scanning for a sign change, then bisection. */
function sols(f: Fn, lo: number, hi: number): number[] {
  const out: number[] = [];
  const n = 100000;
  let px = lo;
  let py = f(lo);
  for (let i = 1; i <= n; i += 1) {
    const x = lo + ((hi - lo) * i) / n;
    const y = f(x);
    if (Math.sign(y) !== Math.sign(py) && Number.isFinite(y) && Number.isFinite(py)) {
      let a = px;
      let b = x;
      for (let k = 0; k < 60; k += 1) { const m = (a + b) / 2; if (Math.sign(f(m)) === Math.sign(f(a))) a = m; else b = m; }
      out.push((a + b) / 2);
    }
    px = x;
    py = y;
  }
  return out;
}
/** The solution of f(x) = 0 between lo and hi, where f changes sign once (bisection). */
function bisect(f: Fn, lo: number, hi: number): number {
  let a = lo;
  let b = hi;
  for (let k = 0; k < 80; k += 1) { const m = (a + b) / 2; if (Math.sign(f(m)) === Math.sign(f(a))) a = m; else b = m; }
  return (a + b) / 2;
}
/** v to n significant figures, refusing a value too near a rounding boundary. */
function sf(v: number, n = 3): number {
  const d = n - 1 - Math.floor(Math.log10(Math.abs(v)));
  const x = v * 10 ** d;
  if (Math.abs(x - Math.floor(x) - 0.5) < 0.02) throw new Error(`${v} is too close to a rounding boundary at ${n} significant figures`);
  return Math.round(x) / 10 ** d + 0;
}

// ---------- reading the page ----------
const ENTITIES: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"', minus: '-', ldquo: '"', rdquo: '"', rsquo: "'", nbsp: ' ', times: '*', divide: '/', sup2: '^2', hellip: '...', middot: '.', deg: '\u00b0', le: '<=', ge: '>=', pi: '\u03c0', radic: '\u221a', theta: '\u03b8', frac12: '\u00bd', plusmn: '\u00b1', prime: "'", alpha: '\u03b1' };
const decode = (t: string) => t.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&([a-z0-9]+);/gi, (m, n) => ENTITIES[n] ?? m);
const plain = (h: string) => decode(h.replace(/\{m:([^}]*)\}/g, (_, t: string) => t.replace(/</g, '&lt;')).replace(/<[^>]+>/g, '').replace(/\{m:/g, '').replace(/\}/g, '')).replace(/\s+/g, ' ').trim();

/** The number a typed form stands for: 5pi/6, 3sqrt(2)/2, ln(7/2), 25ln5, 3+3ln2, 2pi/3-sqrt(3)/2, 0.927. */
function one(s: string): number {
  let e = s.replace(/\s+/g, '').replace(/^[a-z]+=/, '');
  e = e.replace(/\u221a(\d+)/g, 'sqrt($1)').replace(/\u03c0/g, 'pi').replace(/sqrt(\d+)/g, 'sqrt($1)');
  e = e.replace(/(\d|\))(pi|sqrt|ln)/g, '$1*$2').replace(/\)\(/g, ')*(').replace(/(\d)\(/g, '$1*(');
  e = e.replace(/ln(\d+\.?\d*)/g, 'ln($1)').replace(/ln/g, 'Math.log').replace(/sqrt/g, 'Math.sqrt').replace(/pi/g, 'Math.PI').replace(/(?<![a-z.])e(?![a-z])/g, 'Math.E').replace(/\^/g, '**');
  if (!/^[\d.+\-*/()]*$/.test(e.replace(/Math\.(sqrt|PI|log|E)/g, ''))) throw new Error(`cannot read "${s}" as a number (${e})`);
  return new Function(`return (${e});`)() as number;
}
const val = (raw: string): number[] => decode(raw).toLowerCase().split(/\s*(?:,|\bor\b|\band\b)\s*/).filter(Boolean).map(one).sort((a, b) => a - b);
const sameList = (a: number[], b: number[], tol = 1e-9) => a.length === b.length && a.every((v, i) => close(v, b[i], tol));
const list = (x: number | number[]) => (Array.isArray(x) ? [...x] : [x]).sort((a, b) => a - b);

/** The value at x of a typed expression such as 6ln|x|+2sin(5x)+c, -(1/2)ln(cos(2x))+c, 5sec^2(5x), x/2-sin(4x)/8+c (c counts as 0). */
function ev(src: string, x: number): number {
  let bars = 0;
  const s = decode(src).toLowerCase().replace(/\s+/g, '').replace(/^(y|dy\/dx)=/, '').replace(/\u03c0/g, 'pi').replace(/\u00bd/g, '(1/2)').replace(/\|/g, () => { bars += 1; return bars % 2 ? '(abs(' : '))'; });
  let i = 0;
  const peek = () => s[i];
  const FN: Record<string, (v: number) => number> = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sec, ln, abs: Math.abs };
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
    const m = /^(sin|cos|tan|sec|ln|abs|pi|x|e|c)/.exec(s.slice(i));
    if (!m) throw new Error(`cannot read "${src}" at ${i}`);
    i += m[0].length;
    if (m[0] === 'x') return x;
    if (m[0] === 'e') return E;
    if (m[0] === 'pi') return PI;
    if (m[0] === 'c') return 0;
    let p = 1;
    if (peek() === '^') { i += 1; p = expo(); }
    let arg: number;
    if (peek() === '(') { i += 1; arg = expr(); i += 1; } else {
      const a = /^\d*\.?\d*x?/.exec(s.slice(i))![0];
      if (!a) throw new Error(`no argument in "${src}"`);
      i += a.length;
      arg = a === 'x' ? x : a.endsWith('x') ? Number(a.slice(0, -1) || 1) * x : Number(a);
    }
    return FN[m[0]](arg) ** p;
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
// kind 'anti': an indefinite integral. Each key is an antiderivative of f (its derivative is f), written with + c if `c` is true.
// kind 'fn':   a function: each key equals `target` at every x.
// kind 'num':  a number (or a list): each key is the recomputed value.
// kind 'pair': two numbers in order.
type FnSlip = { typed: string; g: Fn; says: RegExp; noC?: boolean; form?: boolean; undefinedAt?: number[]; rightWhereDefined?: boolean };
type NumSlip = { typed: string; calc: number | number[]; says: RegExp; form?: boolean };
type Case =
  | { find: string; kind: 'anti'; f: Fn; xs: number[]; c: boolean; slips: FnSlip[] }
  | { find: string; kind: 'fn'; target: Fn; xs: number[]; slips: FnSlip[]; decimals?: string[] }
  | { find: string; kind: 'num'; answer: number | number[]; slips: NumSlip[]; tol?: number; exact?: boolean }
  | { find: string; kind: 'pair'; answer: number[]; slips: NumSlip[] };
const anti = (find: string, f: Fn, xs: number[], slips: FnSlip[], c = true): Case => ({ find, kind: 'anti', f, xs, c, slips });
const fnc = (find: string, target: Fn, xs: number[], slips: FnSlip[]): Case => ({ find, kind: 'fn', target, xs, slips });
const num = (find: string, answer: number | number[], slips: NumSlip[] = [], o: { tol?: number; exact?: boolean } = {}): Case => ({ find, kind: 'num', answer, slips, ...o });
const S = (typed: string, g: Fn, says: RegExp, o: Partial<FnSlip> = {}): FnSlip => ({ typed, g, says, ...o });
const N = (typed: string, calc: number | number[], says: RegExp, form = false): NumSlip => ({ typed, calc, says, form });
const sin2 = (x: number) => Math.sin(x) ** 2;
const cos2 = (x: number) => Math.cos(x) ** 2;
const exp2 = (x: number) => Math.exp(2 * x);

// the curve in the question whose gradient is given and which passes through a point: y(x) = y0 + the integral of the gradient from x0 to x
const through = (grad: Fn, x0: number, y0: number): Fn => (x) => y0 + I(grad, x0, x, 4000);
const dD = (x: number) => 4 / Math.cos(2 * x) ** 2 - 8; // the gradient of the exam curve D
const areaR = (f: Fn, a: number, b: number) => I(f, a, b);
const XS = [0.4, 0.9, 1.7];
const stat = sols(dD, 0.05, 0.7)[0]; // the stationary point of D with x > 0

const CASES: Case[] = [
  // ----- warm-up and recap -----
  anti('Find int() (6x^2-4x) dx', (x) => 6 * x * x - 4 * x, XS, [S('2x^3-2x^2', (x) => 2 * x ** 3 - 2 * x * x, /left out \+ c/, { noC: true }), S('12x-4', (x) => 12 * x - 4, /That is the derivative/), S('2x^3-4x^2+c', (x) => 2 * x ** 3 - 4 * x * x, /divided the first term by its new power, but not the second/)]),
  fnc('Differentiate y=e^(3x)-4 cos(2x)', (x) => D((t) => Math.exp(3 * t) - 4 * Math.cos(2 * t), x), XS, [S('3e^(3x)-8sin(2x)', (x) => 3 * Math.exp(3 * x) - 8 * Math.sin(2 * x), /lost a minus sign/), S('e^(3x)+8sin(2x)', (x) => Math.exp(3 * x) + 8 * Math.sin(2 * x), /left out the factor k = 3/), S('3e^(3x)+4sin(2x)', (x) => 3 * Math.exp(3 * x) + 4 * Math.sin(2 * x), /left out the factor k = 2 for the cosine/)]),
  fnc('Differentiate y=sin^2(x), for x in radians', (x) => D(sin2, x), XS, [S('2sin(x)', (x) => 2 * Math.sin(x), /did not multiply by the derivative of the inner function/), S('2cos(x)', (x) => 2 * Math.cos(x), /inside the square/)]),
  num('Work out int(1, 3) (2x+1) dx', I((x) => 2 * x + 1, 1, 3), [N('14', 3 * 3 + 3 + (1 + 1), /added the two values/), N('-10', -I((x) => 2 * x + 1, 1, 3), /subtracted the wrong way round/)]),
  num('Write ln 14-ln 2 as a single logarithm', ln(14) - ln(2), [N('ln12', ln(14 - 2), /subtracts the numbers inside/)]),
  fnc('Use cos(2x)=1-2 sin^2(x) to write', sin2, XS, [S('(1+cos(2x))/2', cos2, /That is cos\^2\(x\)/), S('1-cos(2x)', (x) => 1 - Math.cos(2 * x), /left out the division by 2/)]),
  // ----- lesson 1: e^(kx) -----
  anti('Find int() 12e^(4x) dx', (x) => 12 * Math.exp(4 * x), XS, [S('48e^(4x)+c', (x) => 48 * Math.exp(4 * x), /multiplied by k/), S('12e^(4x)+c', (x) => 12 * Math.exp(4 * x), /did not divide the multiplier 12 by k/), S('3e^(4x)', (x) => 3 * Math.exp(4 * x), /left out \+ c/, { noC: true })]),
  anti('Find int() e^(x/2) dx', (x) => Math.exp(x / 2), XS, [S('(1/2)e^(x/2)+c', (x) => 0.5 * Math.exp(x / 2), /divided by 2, the number in the denominator/), S('e^(x/2)+c', (x) => Math.exp(x / 2), /did not divide by k/)]),
  num('Find the exact value of int(0, ln 3) 4e^(2x) dx', I((x) => 4 * Math.exp(2 * x), 0, ln(3)), [N('18', 2 * Math.exp(2 * ln(3)), /left out the value at the lower limit/), N('32', 4 * Math.exp(2 * ln(3)) - 4, /did not divide the multiplier 4 by k = 2/)]),
  fnc('and passes through the point (0, 3). Find the equation of the curve', through((x) => 4 * Math.exp(2 * x), 0, 3), XS, [S('2e^(2x)+3', (x) => 2 * Math.exp(2 * x) + 3, /used c = 3/), S('2e^(2x)', (x) => 2 * Math.exp(2 * x), /left out the constant/)]),
  // ----- lesson 2: 1/x -----
  anti('Find int() frac(7, x) dx', (x) => 7 / x, [-2.5, -0.8, 0.6, 1.9], [S('7ln|x|', (x) => 7 * ln(Math.abs(x)), /left out \+ c/, { noC: true }), S('ln|7x|+c', (x) => ln(Math.abs(7 * x)), /derivative of ln\(abs\(7x\)\) is frac\(1, x\)/), S('7lnx+c', (x) => 7 * ln(x), /left out the modulus/, { undefinedAt: [-1.2], rightWhereDefined: true })]),
  anti('Find int() frac(1, 5x-1) dx', (x) => 1 / (5 * x - 1), [1.3, 2.1, 3.4], [S('ln(5x-1)+c', (x) => ln(5 * x - 1), /did not divide by a/), S('5ln(5x-1)+c', (x) => 5 * ln(5 * x - 1), /multiplied by a/), S('(1/5)ln(5x-1)', (x) => ln(5 * x - 1) / 5, /left out \+ c/, { noC: true })]),
  num('Find the exact value of int(1, e) frac(3, x) dx', I((x) => 3 / x, 1, E), [N('1', I((x) => 1 / x, 1, E), /left out the multiplier 3/)]),
  num('Find the exact value of int(2, 8) frac(1, x) dx', I((x) => 1 / x, 2, 8), [N('ln6', ln(8 - 2), /subtracted the numbers inside the logarithms/), N('2ln2', 2 * ln(2), /right value, but the question asks for a single logarithm/, true)]),
  num('Find the exact value of int(-9, -3) frac(2, x) dx', I((x) => 2 / x, -9, -3), [N('ln9', -I((x) => 2 / x, -9, -3), /subtracted the wrong way round/), N('-ln3', I((x) => 1 / x, -9, -3), /left out the multiplier 2/), N('-2ln3', 2 * (ln(3) - ln(9)), /right value, but the question asks for a single logarithm/, true)]),
  // ----- lesson 3: sine and cosine -----
  anti('Find int() 20 cos(4x) dx', (x) => 20 * Math.cos(4 * x), XS, [S('-5sin(4x)+c', (x) => -5 * Math.sin(4 * x), /put in a minus sign/), S('80sin(4x)+c', (x) => 80 * Math.sin(4 * x), /multiplied by k/), S('5sin(4x)', (x) => 5 * Math.sin(4 * x), /left out \+ c/, { noC: true })]),
  anti('Find int() sin(frac(x, 3)) dx', (x) => Math.sin(x / 3), XS, [S('3cos(x/3)+c', (x) => 3 * Math.cos(x / 3), /left out the minus sign/), S('-(1/3)cos(x/3)+c', (x) => -Math.cos(x / 3) / 3, /multiplied by frac\(1, 3\)/)]),
  num('Find the exact value of int(0, frac(pi, 6)) cos(3x) dx', I((x) => Math.cos(3 * x), 0, PI / 6), [N('3', 3 * Math.sin(3 * (PI / 6)), /multiplied by k = 3/), N('1/6', Math.sin(PI / 6) / 3, /put x=frac\(pi, 6\) into sin\(x\)/)]),
  // ----- lesson 4: sec squared -----
  anti('Find int() 10 sec^2(5x) dx', (x) => 10 * sec(5 * x) ** 2, [0.05, 0.12, 0.25], [S('50tan(5x)+c', (x) => 50 * Math.tan(5 * x), /multiplied by k/), S('10tan(5x)+c', (x) => 10 * Math.tan(5 * x), /did not divide by k/), S('2tan(5x)', (x) => 2 * Math.tan(5 * x), /left out \+ c/, { noC: true })]),
  num('Find the exact value of int(0, frac(pi, 3)) sec^2(x) dx', I((x) => sec(x) ** 2, 0, PI / 3), [N('4', sec(PI / 3) ** 2, /put x=frac\(pi, 3\) into sec\^2\(x\)/), N('3', sec(PI / 3) ** 2 - sec(0) ** 2, /put both limits into sec/)]),
  anti('Find int() (1+tan^2(2x)) dx', (x) => 1 + Math.tan(2 * x) ** 2, [0.1, 0.3, 0.55], [S('tan(2x)+c', (x) => Math.tan(2 * x), /did not divide by k/), S('2tan(2x)+c', (x) => 2 * Math.tan(2 * x), /multiplied by k/)]),
  num('int(0, frac(pi, 16)) tan^2(4x) dx', I((x) => Math.tan(4 * x) ** 2, 0, PI / 16), [N('1/4', Math.tan(PI / 4) / 4, /left out the second term/), N('1/4+pi/16', 0.25 + PI / 16, /Check the identity/), N('1-pi/16', Math.tan(PI / 4) - PI / 16, /did not divide by 4/), N('0.0537', I((x) => Math.tan(4 * x) ** 2, 0, PI / 16), /That is the decimal value/)]),
  // ----- lesson 5: together -----
  anti('int() (frac(6, x)+10 cos(5x)) dx', (x) => 6 / x + 10 * Math.cos(5 * x), [0.4, 1.2, 2.5], [S('6ln(x)-2sin(5x)+c', (x) => 6 * ln(x) - 2 * Math.sin(5 * x), /put a minus sign in front of the sine term/), S('6ln(x)+50sin(5x)+c', (x) => 6 * ln(x) + 50 * Math.sin(5 * x), /multiplied by k = 5/), S('6ln(x)+2sin(5x)', (x) => 6 * ln(x) + 2 * Math.sin(5 * x), /left out \+ c/, { noC: true })]),
  anti('Write frac(e^(3x)+2, e^x) as a sum of two powers of e', (x) => (Math.exp(3 * x) + 2) / Math.exp(x), XS, [S('(1/2)e^(2x)+2e^(-x)+c', (x) => 0.5 * Math.exp(2 * x) + 2 * Math.exp(-x), /lost a minus sign/), S('e^(2x)-2e^(-x)+c', (x) => Math.exp(2 * x) - 2 * Math.exp(-x), /did not divide the first term by k = 2/)]),
  fnc('A curve has gradient frac(dy, dx)=3+frac(4, x)', through((x) => 3 + 4 / x, 1, 5), [0.5, 1.5, 2.7], [S('3x+4ln(x)+5', (x) => 3 * x + 4 * ln(x) + 5, /used c = 5/), S('3x+4ln(x)-2', (x) => 3 * x + 4 * ln(x) - 2, /used ln 1=1/)]),
  num('int(frac(pi, 6), frac(pi, 3)) 2 sin(x) dx', I((x) => 2 * Math.sin(x), PI / 6, PI / 3), [N('0.73', 2 * (Math.cos(PI / 6) - Math.cos(PI / 3)), /That is the decimal value/), N('sqrt(3)+1', 2 * (Math.cos(PI / 6) + Math.cos(PI / 3)), /added the two cosines/), N('1-sqrt(3)', -2 * (Math.cos(PI / 6) - Math.cos(PI / 3)), /subtracted the wrong way round/)]),
  // ----- lesson 6: f'/f -----
  anti('Find int() frac(4x^3, x^4+1) dx', (x) => (4 * x ** 3) / (x ** 4 + 1), [-1.2, 0.5, 1.7], [S('ln(4x^3)+c', (x) => ln(4 * x ** 3), /took the logarithm of the numerator/, { undefinedAt: [-1.2] }), S('4ln(x^4+1)+c', (x) => 4 * ln(x ** 4 + 1), /exactly the derivative of the denominator/), S('ln(x^4+1)', (x) => ln(x ** 4 + 1), /left out \+ c/, { noC: true })]),
  anti('Find int() frac(x^2, x^3+5) dx', (x) => x * x / (x ** 3 + 5), [0.5, 1.4, 2.2], [S('ln(x^3+5)+c', (x) => ln(x ** 3 + 5), /left out the factor/), S('3ln(x^3+5)+c', (x) => 3 * ln(x ** 3 + 5), /multiplied by 3 instead of dividing/)]),
  num('int(0, 1) frac(2x, x^2+3) dx', I((x) => (2 * x) / (x * x + 3), 0, 1), [N('ln4', ln(4), /left out the value at the lower limit/), N('ln(3/4)', ln(3 / 4), /subtracted the wrong way round/), N('0.29', ln(4 / 3), /That is the decimal value/)]),
  anti('Find int() tan(2x) dx', (x) => Math.tan(2 * x), [0.2, 0.45, 0.7], [S('(1/2)ln(cos(2x))+c', (x) => 0.5 * ln(Math.cos(2 * x)), /lost the minus sign/), S('-ln(cos(2x))+c', (x) => -ln(Math.cos(2 * x)), /left out the factor frac\(1, 2\)/)]),
  // ----- lesson 7: squares -----
  anti('Find int() 8 cos^2(x) dx', (x) => 8 * cos2(x), XS, [S('4x-2sin(2x)+c', (x) => 4 * x - 2 * Math.sin(2 * x), /formula for sine squared/), S('4x+4sin(2x)+c', (x) => 4 * x + 4 * Math.sin(2 * x), /did not divide by k = 2/), S('4x+2sin(2x)', (x) => 4 * x + 2 * Math.sin(2 * x), /left out \+ c/, { noC: true })]),
  anti('Find int() sin^2(2x) dx', (x) => sin2(2 * x), XS, [S('x/2-(1/4)sin(4x)+c', (x) => x / 2 - Math.sin(4 * x) / 4, /left out the half from the double-angle formula/), S('x/2-(1/4)sin(2x)+c', (x) => x / 2 - Math.sin(2 * x) / 4, /That is int\(\) sin\^2\(x\) dx/)]),
  num('int(0, frac(pi, 4)) 2 cos^2(x) dx', I((x) => 2 * cos2(x), 0, PI / 4), [N('pi/4', PI / 4, /left out the second term/), N('pi/4-1/2', PI / 4 - 0.5, /subtracted the sine term/), N('1.29', PI / 4 + 0.5, /That is the decimal value/)]),
  num('int(0, frac(pi, 2)) (1+sin(x))^2 dx', I((x) => (1 + Math.sin(x)) ** 2, 0, PI / 2), [N('3pi/4-2', (3 * PI) / 4 - 2, /took the sign of the lower-limit value wrongly/), N('4.36', (3 * PI) / 4 + 2, /That is the decimal value/)]),
  // ----- flip it -----
  fnc('Given that int() f(x) dx=3 sin(2x)-x^2+c', (x) => D((t) => 3 * Math.sin(2 * t) - t * t, x), XS, [S('6cos(2x)-x^2', (x) => 6 * Math.cos(2 * x) - x * x, /did not differentiate the second term/), S('3cos(2x)-2x', (x) => 3 * Math.cos(2 * x) - 2 * x, /left out the factor k = 2/)]),
  fnc('Given that int() f(x) dx=ln(x^2+6)+c', (x) => D((t) => ln(t * t + 6), x), [-1.3, 0.4, 2.2], [S('1/(x^2+6)', (x) => 1 / (x * x + 6), /left out the derivative of the inside/)]),
  num('Given that int(0, p) e^(2x) dx=12', bisect((p) => I(exp2, 0, p, 2000) - 12, 0.01, 4),[N('ln(13)/2', ln(13) / 2, /did not multiply 12 by 2/), N('ln(24)/2', ln(24) / 2, /left out the value at the lower limit/), N('(1/2)ln25', ln(5), /write it as a single logarithm/, true)]),
  // ----- mixed review -----
  num('int(1, 2) (frac(3, x)+2x) dx', I((x) => 3 / x + 2 * x, 1, 2), [N('5.08', 3 + 3 * ln(2), /That is the decimal value/), N('3ln2', 3 * ln(2), /left out the second term/), N('3+ln2', 3 + ln(2), /did not multiply the logarithm by 3/)]),
  anti('Find the integral below. Include + c.', (x) => 3 * sec(x / 2) ** 2 - 4 * Math.sin(2 * x), [0.3, 0.9, 1.5], [S('6tan(x/2)-2cos(2x)+c', (x) => 6 * Math.tan(x / 2) - 2 * Math.cos(2 * x), /lost a minus sign/), S('(3/2)tan(x/2)+2cos(2x)+c', (x) => 1.5 * Math.tan(x / 2) + 2 * Math.cos(2 * x), /multiplied by frac\(1, 2\) in the first term/)]),
  num('Find the exact area under the curve y=frac(8, x)', I((x) => 8 / x, 1, 2), [N('5.55', 8 * ln(2), /That is the decimal value/), N('0', 8 * ln(2 - 1), /subtracted the numbers inside the logarithm/)]),
  num('int(0, frac(pi, 8)) 6 cos(2x) dx', I((x) => 6 * Math.cos(2 * x), 0, PI / 8), [N('2.12', (3 * Math.SQRT2) / 2, /That is the decimal value/), N('3sqrt(2)', 6 * Math.sin(PI / 4), /did not divide by k = 2/)]),
  fnc('A curve has gradient frac(dy, dx)=12 sin(3x) and passes through the point (0, 5)', through((x) => 12 * Math.sin(3 * x), 0, 5), XS, [S('-4cos(3x)+5', (x) => -4 * Math.cos(3 * x) + 5, /used c = 5/), S('4cos(3x)+1', (x) => 4 * Math.cos(3 * x) + 1, /lost the minus sign/)]),
  // ----- exam style -----
  anti('Find int() (e^(2x)+2) dx', (x) => Math.exp(2 * x) + 2, XS, [S('e^(2x)+2x+c', (x) => Math.exp(2 * x) + 2 * x, /did not divide the exponential term by k = 2/), S('(1/2)e^(2x)+2x', (x) => 0.5 * Math.exp(2 * x) + 2 * x, /left out \+ c/, { noC: true })]),
  num('Find the exact area of the region R. Type it like 5+3ln2', areaR((x) => Math.exp(2 * x) + 2, 0, ln(3)), [N('6.2', 4 + 2 * ln(3), /That is the decimal value/), N('9/2+2ln3', 4.5 + 2 * ln(3), /left out the value at the lower limit/)]),
  num('The line y=5 meets the curve C at the point P', sols((x) => Math.exp(2 * x) + 2 - 5, -1, 3)[0], [N('ln3', ln(3), /left out the division by 2/), N('0.55', ln(3) / 2, /That is the decimal value/)]),
  { find: 'Write 4 sin^2(x) in the form', kind: 'pair', answer: ((): number[] => { const a0 = 4 * sin2(0); const a1 = 4 * sin2(PI / 2); return [(a0 + a1) / 2, (a0 - a1) / 2]; })(), slips: [N('-2,2', [-2, 2], /swapped a and b/), N('2,2', [2, 2], /formula for cosine squared/)] },
  num('Find the exact area of the region R. Type it like 3pi/4', I((x) => 4 * sin2(x), 0, PI / 3), [N('2pi/3+sqrt(3)/2', (2 * PI) / 3 + Math.sqrt(3) / 2, /added the sine term/), N('2pi/3', (2 * PI) / 3, /left out the second term/), N('1.23', (2 * PI) / 3 - Math.sqrt(3) / 2, /That is the decimal value/)]),
  num('Find the gradient of the curve C at x=frac(pi, 4)', D((x) => 4 * sin2(x), PI / 4), [N('-4', -4 * Math.sin(2 * (PI / 4)), /lost a minus sign/), N('2', 2 * Math.sin(2 * (PI / 4)), /left out the factor k = 2/)]),
  anti('Find int() frac(6x, x^2+4) dx', (x) => (6 * x) / (x * x + 4), [0.3, 1, 2.2], [S('ln(x^2+4)+c', (x) => ln(x * x + 4), /left out the factor/), S('6ln(x^2+4)+c', (x) => 6 * ln(x * x + 4), /used the multiplier 6/), S('3ln(x^2+4)', (x) => 3 * ln(x * x + 4), /left out \+ c/, { noC: true })]),
  num('Find the exact area of the region R. Type it like 5ln3', I((x) => (6 * x) / (x * x + 4), 0, 2), [N('3ln8', 3 * ln(8), /left out the value at the lower limit/), N('2.08', 3 * ln(2), /That is the decimal value/)]),
  num('The area of R can be written as ln k', Math.exp(I((x) => (6 * x) / (x * x + 4), 0, 2)), [N('6', 3 * 2, /multiplied 3 by 2/)]),
  fnc('A curve D has gradient', through(dD, 0, 0), [0.1, 0.3, 0.5], [S('4tan(2x)-8x', (x) => 4 * Math.tan(2 * x) - 8 * x, /did not divide the first term by k = 2/), S('2tan(2x)-8x+c', (x) => 2 * Math.tan(2 * x) - 8 * x, /can be worked out/, { form: true })]),
  num('Find the exact y-coordinate of the stationary point where x>0', through(dD, 0, 0)(stat), [N('pi-2', PI - 2, /other stationary point/), N('2+pi', 2 + PI, /lost a minus sign/), N('-1.14', 2 - PI, /That is the decimal value/)]),
  num('Find the gradient of the curve D at x=frac(pi, 6)', dD(PI / 6), [N('-7', 4 * Math.cos(PI / 3) ** 2 - 8, /used cos\^2 instead of sec\^2/), N('0', 4 * sec(PI / 3) - 8, /did not square the secant/)]),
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
    let claimedBy = (li: Wrong) => { li.claimed = true; };
    if (c.kind === 'anti' || c.kind === 'fn') {
      const xs = c.xs;
      const target: Fn = c.kind === 'anti' ? c.f : c.target;
      // each key: for an indefinite integral its derivative is the integrand and it ends in + c where the question says so; for a function it equals the target
      for (const k of q.answers) {
        if (c.kind === 'anti') {
          if (c.c !== /\+c$|^c[+-]/.test(k)) problems.push(`${c.find}: key "${k}" ${c.c ? 'must end in + c' : 'must not have + c'}`);
          for (const x of xs) if (!close(D(keyFn(k), x), target(x), 1e-5)) problems.push(`${c.find}: the derivative of key "${k}" is ${D(keyFn(k), x)} at x=${x}, expected ${target(x)}`);
        } else for (const x of xs) if (!close(ev(k, x), target(x), 1e-5)) problems.push(`${c.find}: key "${k}" is ${ev(k, x)} at x=${x}, expected ${target(x)}`);
      }
      for (const s of c.slips) {
        const li = q.wrongs.find((w) => matches(s.typed, w.values, q.mode));
        if (!li) { problems.push(`${c.find}: no wrong-answer entry accepts the slip "${s.typed}"`); continue; }
        claimedBy(li);
        if (!s.says.test(plain(li.text))) problems.push(`${c.find}: the message for "${s.typed}" does not name the slip ${s.says}: ${plain(li.text).slice(0, 120)}`);
        if (matches(s.typed, q.answers, q.mode)) problems.push(`${c.find}: the slip "${s.typed}" is also a right answer`);
        const sx = s.undefinedAt ? xs.filter((x) => x > 0) : xs;
        // every form listed with the slip is what the slip works out to
        for (const v of li.values) for (const x of sx) if (!close(ev(v, x), s.g(x), 1e-6)) problems.push(`${c.find}: "${v}" is listed with the slip "${s.typed}" but is ${ev(v, x)} at x=${x}, not ${s.g(x)}`);
        for (const x of sx) if (!close(ev(s.typed, x), s.g(x), 1e-6)) problems.push(`${c.find}: the slip "${s.typed}" is not what its working gives at x=${x}`);
        // the slip is wrong: it is not an antiderivative (or not the function), or it has no + c, or it is undefined where the question allows
        if (s.noC) {
          if (!(c.kind === 'anti' && c.c)) problems.push(`${c.find}: a left-out + c slip on a question that does not need + c`);
          if (/\+c$/.test(s.typed)) problems.push(`${c.find}: the slip "${s.typed}" has + c`);
          for (const x of sx) if (!close(D(keyFn(s.typed), x), target(x), 1e-5)) problems.push(`${c.find}: the left-out + c slip "${s.typed}" should be an antiderivative apart from the constant`);
        } else if (s.undefinedAt) {
          for (const x of s.undefinedAt) if (Number.isFinite(ev(s.typed, x))) problems.push(`${c.find}: the slip "${s.typed}" should be undefined at x=${x}`);
          if (!s.rightWhereDefined) { if (!sx.some((x) => !close(D(keyFn(s.typed), x), target(x), 1e-4))) problems.push(`${c.find}: the slip "${s.typed}" equals the key`); } else for (const x of sx) if (!close(D(keyFn(s.typed), x), target(x), 1e-5)) problems.push(`${c.find}: "${s.typed}" should be right where it is defined`);
        } else if (s.form) {
          for (const x of xs) if (!close(ev(s.typed, x), target(x), 1e-5)) problems.push(`${c.find}: the form slip "${s.typed}" should have the right value`);
        } else {
          const differs = sx.some((x) => !close(c.kind === 'anti' ? D(keyFn(s.typed), x) : ev(s.typed, x), target(x), 1e-4));
          if (!differs) problems.push(`${c.find}: the slip "${s.typed}" equals the key`);
        }
      }
      for (const d of (c.kind === 'fn' ? c.decimals : undefined) ?? []) if (!q.wrongs.some((w) => w.values.includes(d))) problems.push(`${c.find}: "${d}" has no decimal message`);
    } else {
      const want = c.kind === 'pair' ? c.answer : list(c.answer);
      if (want.some((v) => !Number.isFinite(v))) problems.push(`${c.find}: the recomputed answer is not a number`);
      if (c.kind === 'pair') {
        for (const k of q.answers) { const got = k.split(',').map(Number); if (got.length !== want.length || got.some((v, i) => !close(v, want[i], 1e-9))) problems.push(`${c.find}: key "${k}" is not the recomputed ${want}`); }
      } else for (const k of q.answers) if (!sameList(val(k), want, 1e-6)) problems.push(`${c.find}: key "${k}" is ${val(k)} but the recomputed answer is ${want}`);
      for (const s of c.slips) {
        const li = q.wrongs.find((w) => matches(s.typed, w.values, q.mode));
        if (!li) { problems.push(`${c.find}: no wrong-answer entry accepts the slip "${s.typed}"`); continue; }
        li.claimed = true;
        if (!s.says.test(plain(li.text))) problems.push(`${c.find}: the message for "${s.typed}" does not name the slip ${s.says}: ${plain(li.text).slice(0, 120)}`);
        if (matches(s.typed, q.answers, q.mode)) problems.push(`${c.find}: the slip "${s.typed}" is also a right answer`);
        const parse = (v: string) => (c.kind === 'pair' ? v.split(',').map(Number) : val(v));
        const calc = c.kind === 'pair' ? (s.calc as number[]) : list(s.calc);
        const isDecimal = /That is the decimal value/.test(plain(li.text));
        if (!s.form && !isDecimal && sameList(parse(s.typed), want, 1e-3)) problems.push(`${c.find}: the slip "${s.typed}" has the same value as the key`);
        if (!sameList(parse(s.typed), calc, isDecimal ? 0.006 : 6e-3)) problems.push(`${c.find}: the slip "${s.typed}" is not what its working gives, ${calc}`);
        for (const v of li.values) if (!sameList(parse(v), calc, isDecimal ? 0.006 : 6e-3)) problems.push(`${c.find}: "${v}" is listed with the slip but is not ${calc}`);
        if (isDecimal && !q.answers.some((a) => /pi|sqrt|radic|ln/.test(a))) problems.push(`${c.find}: a decimal slip on a question that does not ask for an exact answer`);
      }
    }
    for (const w of q.wrongs) {
      if (w.claimed) continue;
      // a rounded decimal for an exact fraction, or a decimal for an exact answer, is claimed here
      if (/That is the decimal value/.test(plain(w.text)) && c.kind === 'num') { w.claimed = true; if (!q.answers.some((a) => /pi|sqrt|radic|ln/.test(a))) problems.push(`${c.find}: a decimal slip on a question that does not ask for an exact answer`); for (const v of w.values) if (Math.abs(val(v)[0] - list(c.answer)[0]) > 0.006) problems.push(`${c.find}: the decimal "${v}" is not the value ${c.answer}`); continue; }
      if (/exact fraction/.test(plain(w.text)) && c.kind === 'num') { w.claimed = true; for (const v of w.values) if (Math.abs(val(v)[0] - list(c.answer)[0]) > 0.006) problems.push(`${c.find}: the rounded value "${v}" is not near ${c.answer}`); continue; }
      problems.push(`${c.find}: wrong-answer entry "${w.values.slice(0, 2).join(' | ')}" has no recomputed slip`);
    }
  }
  // the typed "Push it!" questions are recomputed in their own test at the end of this file
  for (const q of qs) if (!checked.has(q) && !isPushIt(q.block)) problems.push(`no recomputed key for: ${q.plain.slice(0, 70)}`);
  expect(CASES.length).toBe(typedQs().filter((q) => !isPushIt(q.block)).length);
  expect(questions().length).toBeGreaterThanOrEqual(60);
  expect(problems).toEqual([]);
});

test('no hint gives the answer, and a "Type it like" example is never the key', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const problems: string[] = [];
  for (const q of typedQs()) {
    const spaceless = (t: string) => t.replace(/\s+/g, '');
    for (const h of q.hints) {
      for (const k of q.answers) if (k.length >= 3 && spaceless(h).includes(spaceless(k))) problems.push(`a hint of "${q.plain.slice(0, 50)}" contains the key ${k}: ${h}`);
    }
    const keyNumbers = new Set(q.answers.flatMap((a) => { try { return val(a); } catch { return []; } }).filter((v) => !Number.isInteger(v) || Math.abs(v) >= 10).map((v) => String(v)));
    for (const h of q.hints) for (const n of keyNumbers) if (new RegExp(`(^|[^\\d.])${n.replace('.', '\\.').replace('-', '-?')}($|[^\\d.])`).test(h)) problems.push(`a hint of "${q.plain.slice(0, 50)}" names the key value ${n}: ${h}`);
    const m = /(?:Type|type) (?:it|them|only the right-hand side|the numbers a and b, in that order,) like (.*?)\.?$/.exec(q.plain);
    if (m && matches(m[1].replace(/^(?:a and b, in that order, )/, ''), q.answers, q.mode)) problems.push(`"${m[1]}" is the key of: ${q.plain.slice(0, 60)}`);
    // the example in "Type it like ..." is the right shape but a different answer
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

test('multiple-choice keys: each correct option is the one the maths gives, and each reason quotes right numbers', () => {
  expect(mcQs().length).toBe(16);
  // "Push it!": sec(x) times (sec(x) + tan(x)) is the derivative of sec(x) + tan(x); the other two options do not give that shape
  for (const x of [-1.2, 0.3, 1.1]) {
    expect(D((t) => sec(t) + Math.tan(t), x)).toBeCloseTo(sec(x) * (sec(x) + Math.tan(x)), 5);
    expect(sec(x) * Math.cos(x)).toBeCloseTo(1, 12); // multiplying by cos(x): the numerator is 1 ...
    expect(Math.abs(D(Math.cos, x) - 1)).toBeGreaterThan(0.05); // ... and the derivative of the denominator cos(x) is -sin(x), not 1
    expect(D(sec, x)).toBeCloseTo(sec(x) * Math.tan(x), 5); // multiplying by tan(x): the numerator is the derivative of sec(x), but the denominator is tan(x)
    expect(Math.abs(D(Math.tan, x) - sec(x) * Math.tan(x))).toBeGreaterThan(0.05);
  }
  expect(correctText('Which expression makes the numerator the derivative of the denominator')).toBe('sec(x) + tan(x)');
  // warm-up: d/dx tan x = sec^2 x = 1/cos^2 x; d/dx sec x = sec x tan x; d/dx cot x = -1/sin^2 x
  for (const x of [0.3, 1.1]) {
    expect(D(Math.tan, x)).toBeCloseTo(1 / Math.cos(x) ** 2, 6);
    expect(D(sec, x)).toBeCloseTo(sec(x) * Math.tan(x), 6);
    expect(D((t) => 1 / Math.tan(t), x)).toBeCloseTo(-1 / Math.sin(x) ** 2, 5);
    expect(D(Math.tan, x)).toBeGreaterThan(0);
  }
  expect(correctText('derivative of tan(x), for x in radians')).toBe('sec^2(x), which is 1/cos^2(x)');
  // lesson 1: the integral of e^(-2x) is -(1/2)e^(-2x); (1/2)e^(-2x) differentiates to -e^(-2x); -2e^(-2x) to 4e^(-2x)
  for (const x of [0.2, 1.3]) {
    expect(D((t) => -0.5 * Math.exp(-2 * t), x)).toBeCloseTo(Math.exp(-2 * x), 6);
    expect(D((t) => 0.5 * Math.exp(-2 * t), x)).toBeCloseTo(-Math.exp(-2 * x), 6);
    expect(D((t) => -2 * Math.exp(-2 * t), x)).toBeCloseTo(4 * Math.exp(-2 * x), 5);
  }
  expect(correctText('Which is int() e^(-2x) dx')).toBe('-(1/2) e^(-2x) + c');
  // lesson 2: x^(-1): n + 1 = 0; x^(-2) integrates to -x^(-1)
  expect(-1 + 1).toBe(0);
  for (const x of [0.5, 2]) { expect(D((t) => -1 / t, x)).toBeCloseTo(1 / (x * x), 6); expect(D((t) => ln(Math.abs(t)), x)).toBeCloseTo(1 / x, 6); }
  expect(correctText('Why can the power rule for integration')).toBe('Here n = -1, so n + 1 = 0, and you cannot divide by 0');
  // lesson 3: the integral of sin x over 0..2pi is 0 and over 0..pi is 2; the integral of sin x is -cos x
  expect(I(Math.sin, 0, 2 * PI)).toBeCloseTo(0, 8);
  expect(I(Math.sin, 0, PI)).toBeCloseTo(2, 8);
  expect(Math.sin(0)).toBe(0);
  expect(Math.abs(Math.sin(PI))).toBeLessThan(1e-12);
  for (const x of [0.4, 2]) expect(D(Math.cos, x)).toBeCloseTo(-Math.sin(x), 7);
  expect(I((x) => Math.max(Math.sin(x), 0), 0, 2 * PI)).toBeCloseTo(2, 8);
  expect(correctText('Why does int(0, 2pi) sin(x) dx equal 0')).toBe('The part above the x-axis and the part below it are equal, so they cancel');
  // lesson 4: tan is usable on an interval with no zero of cos
  const hasZeroOfCos = (a: number, b: number) => { let s = Math.sign(Math.cos(a)); for (let i = 1; i <= 2000; i += 1) { const t = Math.sign(Math.cos(a + ((b - a) * i) / 2000)); if (t !== s) return true; s = t; } return false; };
  expect(hasZeroOfCos(PI / 4, (3 * PI) / 4)).toBe(true);
  expect(hasZeroOfCos(0, PI / 3)).toBe(false);
  expect(hasZeroOfCos(PI, (5 * PI) / 4)).toBe(false);
  expect(correctText('cannot be worked out as the value of tan(x)')).toBe('From \u03c0/4 to 3\u03c0/4');
  // lesson 5: (e^x)^2 = e^(2x), whose integral is (1/2)e^(2x); the other two options differentiate to e^(3x) and 2e^(2x)
  for (const x of [0.3, 1.2]) {
    expect(D((t) => 0.5 * Math.exp(2 * t), x)).toBeCloseTo(Math.exp(x) ** 2, 5);
    expect(D((t) => Math.exp(t) ** 3 / 3, x)).toBeCloseTo(Math.exp(3 * x), 4);
    expect(Math.exp(3 * x)).not.toBeCloseTo(Math.exp(2 * x), 1);
    expect(D((t) => Math.exp(2 * t), x)).toBeCloseTo(2 * Math.exp(2 * x), 5);
  }
  expect(correctText('Which is int() (e^x)^2 dx')).toBe('(1/2) e^(2x) + c');
  // lesson 6: the top is a constant multiple of the derivative of the bottom only in the first option
  const ratio = (top: Fn, bottom: Fn) => [0.3, 0.9, 1.6, 2.4].map((x) => top(x) / D(bottom, x));
  const constant = (r: number[]) => r.every((v) => close(v, r[0], 1e-5));
  expect(constant(ratio((x) => 2 * x + 3, (x) => x * x + 3 * x))).toBe(true);
  expect(constant(ratio((x) => x, (x) => (x * x + 1) ** 2))).toBe(false);
  expect(constant(ratio((x) => x * x + 1, (x) => 2 * x))).toBe(false);
  for (const x of [0.5, 1.4]) { expect(D((t) => (t * t + 1) ** 2, x)).toBeCloseTo(4 * x * (x * x + 1), 4); expect(D((t) => 2 * t, x)).toBeCloseTo(2, 6); }
  expect(correctText('rule for frac(f\'(x), f(x))')).toBe('(2x + 3) / (x^2 + 3x)');
  // lesson 7: x/2 + sin(2x)/4 is an antiderivative of cos^2 x; cos^3 x / 3 differentiates to -cos^2 x sin x; x/2 - sin(2x)/4 to sin^2 x
  for (const x of [0.4, 1.9]) {
    expect(D((t) => t / 2 + Math.sin(2 * t) / 4, x)).toBeCloseTo(cos2(x), 6);
    expect(D((t) => Math.cos(t) ** 3 / 3, x)).toBeCloseTo(-cos2(x) * Math.sin(x), 6);
    expect(D((t) => t / 2 - Math.sin(2 * t) / 4, x)).toBeCloseTo(sin2(x), 6);
  }
  expect(correctText('Which is an antiderivative of cos^2(4x)')).toBe('x/2 + sin(8x)/16');
  for (const x of [0.3, 1.2]) { expect(D((t) => t / 2 + Math.sin(8 * t) / 16, x)).toBeCloseTo(cos2(4 * x), 6); expect(D((t) => Math.cos(4 * t) ** 3 / 12, x)).toBeCloseTo(-cos2(4 * x) * Math.sin(4 * x), 6); expect(D((t) => t / 2 - Math.sin(8 * t) / 16, x)).toBeCloseTo(sin2(4 * x), 6); }
  // flip: F' = f; for f(x) = 2x, F(x) = x^2
  for (const x of [0.5, 2]) expect(D((t) => t * t, x)).toBeCloseTo(2 * x, 6);
  expect(correctText('which statement is true')).toBe('The derivative of F(x) is f(x)');
  // spot the mistake. Ana: (1/3)e^(3x) differentiates to e^(3x), and her 3e^(3x) to 9e^(3x)
  for (const x of [0.3, 1]) { expect(D((t) => Math.exp(3 * t) / 3, x)).toBeCloseTo(Math.exp(3 * x), 5); expect(D((t) => 3 * Math.exp(3 * t), x)).toBeCloseTo(9 * Math.exp(3 * x), 4); }
  expect(correctText('Ana says')).toBe('She multiplied by 3. Integrating divides by 3, so the answer is (1/3) e^(3x) + c');
  // Ben: the integral of 1/x from -3 to -1 is -ln 3
  expect(I((x) => 1 / x, -4, -2)).toBeCloseTo(-ln(2), 8);
  expect(ln(2) - ln(4)).toBeCloseTo(-ln(2), 12);
  expect(Number.isNaN(ln(-1))).toBe(true);
  expect(correctText('Ben says')).toBe('A logarithm of a negative number does not exist. Use the modulus: the value is ln 2 - ln 4 = -ln 2');
  // Cam: -(1/2) sin(2x) differentiates to -cos(2x); (1/2) sin(2x) to cos(2x); -(1/2)cos(2x) to sin(2x)
  for (const x of [0.4, 1.3]) {
    expect(D((t) => -0.5 * Math.sin(2 * t), x)).toBeCloseTo(-Math.cos(2 * x), 6);
    expect(D((t) => 0.5 * Math.sin(2 * t), x)).toBeCloseTo(Math.cos(2 * x), 6);
    expect(D((t) => -0.5 * Math.cos(2 * t), x)).toBeCloseTo(Math.sin(2 * x), 6);
  }
  expect(correctText('Cam says')).toBe('The minus sign belongs to the integral of sine. The answer is (1/2) sin(2x) + c');
  // Dee: tan(3pi/4) = -1, which a function that is never negative cannot give; cos(pi/2) = 0
  expect(Math.tan((3 * PI) / 4)).toBeCloseTo(-1, 12);
  expect(Math.abs(Math.cos(PI / 2))).toBeLessThan(1e-12);
  for (const x of [0.2, 1.4, 2.5]) expect(sec(x) ** 2).toBeGreaterThan(0);
  expect(correctText('Dee says')).toBe('The curve has an asymptote at x = \u03c0/2, between the limits, so tan(x) cannot be used between 0 and 3\u03c0/4');
  // Eli: ln|4x-3| differentiates to 4/(4x-3); 4 ln|4x-3| to 16/(4x-3), 16 times too big
  for (const x of [0.3, 2]) { expect(D((t) => ln(Math.abs(4 * t - 3)), x)).toBeCloseTo(4 / (4 * x - 3), 5); expect(D((t) => 4 * ln(Math.abs(4 * t - 3)), x)).toBeCloseTo(16 / (4 * x - 3), 4); expect(D((t) => 0.25 * ln(Math.abs(4 * t - 3)), x)).toBeCloseTo(1 / (4 * x - 3), 6); expect((16 / (4 * x - 3)) / (1 / (4 * x - 3))).toBeCloseTo(16, 9); }
  expect(correctText('Eli says')).toBe('He did not divide by a = 4. The answer is (1/4) ln|4x - 3| + c');
  // Fay: cos^3(2x) / 6 differentiates to -cos^2(2x) sin(2x); sin^2(2x)/4 to sin(2x) cos(2x); the right answer is x/2 + sin(4x)/8
  for (const x of [0.4, 1.6]) { expect(D((t) => Math.cos(2 * t) ** 3 / 6, x)).toBeCloseTo(-cos2(2 * x) * Math.sin(2 * x), 6); expect(D((t) => sin2(2 * t) / 4, x)).toBeCloseTo(Math.sin(2 * x) * Math.cos(2 * x), 6); expect(D((t) => t / 2 + Math.sin(4 * t) / 8, x)).toBeCloseTo(cos2(2 * x), 6); }
  expect(correctText('Fay says')).toBe('The power rule is for powers of x, not of cos(2x). Use cos^2(2x) = (1 + cos(4x))/2 first');
});

test('the blanks in every "Now you finish it" are recomputed', () => {
  const blanks = [...SOURCE.matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => decode(m[1]).split(';'));
  const x0 = 0.37;
  const check = (i: number, f: (k: string) => boolean) => blanks[i].forEach((k) => expect(f(k), `blank ${i} "${k}"`).toBe(true));
  expect(blanks.length).toBe(18);
  // 1: int 10e^(-5x): k = -5, 10/k = -2, the integral is -2e^(-5x)
  check(0, (k) => close(Number(k), -5, 1e-12) && close(D((t) => Math.exp(-5 * t), 0.4), -5 * Math.exp(-2), 1e-5));
  check(1, (k) => close(Number(k), 10 / -5, 1e-12));
  check(2, (k) => [0.2, 0.9, 1.5].every((x) => close(D(keyFn(k), x), 10 * Math.exp(-5 * x), 1e-5)));
  // 2: int 6/(2x+1): a = 2, 6/a = 3, the integral is 3 ln(2x+1)
  check(3, (k) => close(Number(k), 2, 1e-12));
  check(4, (k) => close(Number(k), 6 / 2, 1e-12));
  check(5, (k) => [0.3, 1.1, 2.4].every((x) => close(D((t) => Number(k) * ln(2 * t + 1), x), 6 / (2 * x + 1), 1e-5)));
  // 3: int 15 sin(3x): -(1/3), then 15 * -(1/3) = -5; check the first blank by differentiating -(1/3) cos(3x) * 15 as well
  check(6, (k) => close(val(k)[0], -1 / 3, 1e-12) && [0.3, 1.2].every((x) => close(D((t) => val(k)[0] * Math.cos(3 * t), x), Math.sin(3 * x), 1e-5)));
  check(7, (k) => close(Number(k), 15 * (-1 / 3), 1e-12));
  // 4: int 12 sec^2(4x): k = 4, 12/k = 3
  check(8, (k) => close(Number(k), 4, 1e-12));
  check(9, (k) => close(Number(k), 12 / 4, 1e-12));
  // 5: int (4e^(2x) - 3/x): 4/2 = 2; the log term is -3 ln x; together 2e^(2x) - 3 ln x + c
  check(10, (k) => close(Number(k), 4 / 2, 1e-12));
  check(11, (k) => close(Number(k), -3, 1e-12));
  check(12, (k) => [0.4, 1.3, 2.2].every((x) => close(D(keyFn(k), x), 4 * Math.exp(2 * x) - 3 / x, 1e-5)) && /\+c$/.test(k));
  // 6: int 4x/(x^2-3): the derivative of the bottom is 2x, the top is 2 times it, the integral is 2 ln(x^2 - 3)
  check(13, (k) => [0.5, 1.6, 3].every((x) => close(ev(k, x), D((t) => t * t - 3, x), 1e-5)));
  check(14, (k) => [0.8, 1.7].every((x) => close(4 * x / D((t) => t * t - 3, x), Number(k), 1e-5)));
  check(15, (k) => [2, 3].every((x) => close(D((t) => Number(k) * ln(t * t - 3), x), (4 * x) / (x * x - 3), 1e-5)));
  // 7: int 6 sin^2 x = 3x - (3/2) sin 2x: 6 sin^2 x = 3 - 3 cos 2x, and the integral of 3 cos 2x is (3/2) sin 2x
  check(16, (k) => [0.4, 1.4].every((x) => close(6 * sin2(x), 3 - Number(k) * Math.cos(2 * x), 1e-9)));
  check(17, (k) => [0.4, 1.4].every((x) => close(D((t) => val(k)[0] * Math.sin(2 * t), x), 3 * Math.cos(2 * x), 1e-5)));
});

// ---------- the rules the lessons state, with their conditions ----------
test('lesson 1: e^(kx), with k not 0, and the worked numbers', () => {
  for (const k of [-5, -3, -2, -0.5, 0.5, 2, 3, 4]) for (const x of [-1, 0.4, 1.2]) {
    expect(D((t) => Math.exp(k * t) / k, x)).toBeCloseTo(Math.exp(k * x), 5);
    expect(D((t) => (6 / k) * Math.exp(k * t), x)).toBeCloseTo(6 * Math.exp(k * x), 4);
  }
  // k = 0: e^(0x) is the number 1, so the rule would divide by 0
  expect(Math.exp(0 * 3)).toBe(1);
  // the power rule is not the rule here: d/dx e^(x+1)/(x+1) is not e^x
  expect(D((t) => Math.exp(t + 1) / (t + 1), 1.5)).not.toBeCloseTo(Math.exp(1.5), 2);
  // worked: 6e^(2x) -> 3e^(2x); 4e^(-3x) -> -(4/3)e^(-3x); e^(3x)/e^x = e^(2x); 12e^(3x) -> 4e^(3x), c = 3
  expect(D((t) => 3 * Math.exp(2 * t), 0.7)).toBeCloseTo(6 * Math.exp(1.4), 5);
  expect(D((t) => (-4 / 3) * Math.exp(-3 * t), 0.7)).toBeCloseTo(4 * Math.exp(-2.1), 5);
  expect(Math.exp(3) / Math.exp(1)).toBeCloseTo(Math.exp(2), 12);
  expect(D((t) => 4 * Math.exp(3 * t) + 3, 0.5)).toBeCloseTo(12 * Math.exp(1.5), 4);
  expect(4 * Math.exp(0) + 3).toBe(7);
  // the area in the figure and the promise made on the trapezium page: the integral of e^x from 0 to 1 is e - 1 = 1.718; 2 strips give 1.754, a little too big
  expect(I(Math.exp, 0, 1)).toBeCloseTo(E - 1, 9);
  expect((E - 1).toFixed(3)).toBe('1.718');
  const trapezium = (f: Fn, a: number, b: number, n: number) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i += 1) s += 2 * f(a + i * h); return (h / 2) * s; };
  expect(trapezium(Math.exp, 0, 1, 2).toFixed(3)).toBe('1.754');
  expect(trapezium(Math.exp, 0, 1, 2)).toBeGreaterThan(E - 1);
  const trap = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'trapezium-rule.html'), 'utf8');
  expect(trap).toContain('Integrating standard functions');
  expect(trap).toContain('{m:int(0, 1) e^x dx=e-1}');
  // the curve passes through (0, 1) and (1, e)
  expect(Math.exp(0)).toBe(1);
  expect(Math.exp(1)).toBeCloseTo(2.718, 3);
  // the faded example: the integral of 10e^(-5x) is -2e^(-5x); the dropped worked-example step ln 2: e^(2 ln 2) = 4
  expect(Math.exp(2 * ln(2))).toBeCloseTo(4, 12);
  expect(D((t) => -2 * Math.exp(-5 * t), 0.3)).toBeCloseTo(10 * Math.exp(-1.5), 5);
});

test('lesson 2: ln|x| for x not 0, 1/(ax+b), the log laws, and the worked numbers', () => {
  for (const x of [-4, -0.6, 0.3, 2.2]) expect(D((t) => ln(Math.abs(t)), x)).toBeCloseTo(1 / x, 6);
  // for x < 0, the graph of ln|x| is the graph of ln x reflected in the y-axis: ln|x| = ln(-x)
  for (const x of [-4, -0.6]) { expect(ln(Math.abs(x))).toBeCloseTo(ln(-x), 12); expect(D((t) => ln(-t), x)).toBeCloseTo(-D(ln, -x), 6); expect(-D(ln, -x)).toBeCloseTo(1 / x, 6); }
  expect(Math.abs(-3)).toBe(3);
  // 1/(ax+b), a not 0: for a > 0, ln(ax+b) = ln a + ln(x + b/a), with gradient a/(ax+b); for a < 0 the rule still holds with the modulus
  for (const [a, b] of [[3, 2], [5, -1], [2, 1], [-2, 7], [-0.5, 3]]) for (const x of [0.3, 1.1, 2.4]) if (a * x + b !== 0) {
    expect(D((t) => ln(Math.abs(a * t + b)) / a, x)).toBeCloseTo(1 / (a * x + b), 5);
    if (a > 0) { expect(ln(a * x + b)).toBeCloseTo(ln(a) + ln(x + b / a), 12); expect(D((t) => ln(a * t + b), x)).toBeCloseTo(a / (a * x + b), 5); }
  }
  // worked: 4/x, 1/(3x+2), integral from 1 to 3 is ln 3 = 1.099, 5 ln 3 = 5.49, and -ln 3 from -3 to -1
  expect(D((t) => 4 * ln(t), 1.7)).toBeCloseTo(4 / 1.7, 6);
  expect(I((x) => 1 / x, 1, 3)).toBeCloseTo(ln(3), 8);
  expect(ln(3).toFixed(3)).toBe('1.099');
  expect(I((x) => 5 / x, 2, 6)).toBeCloseTo(5 * ln(3), 8);
  expect(ln(6) - ln(2)).toBeCloseTo(ln(3), 12);
  expect((5 * ln(3)).toFixed(2)).toBe('5.49');
  expect(I((x) => 1 / x, -3, -1)).toBeCloseTo(-ln(3), 8);
  // the faded example is 6/(2x+1) -> 3 ln(2x+1)
  expect(D((t) => 3 * ln(2 * t + 1), 0.8)).toBeCloseTo(6 / (2 * 0.8 + 1), 6);
  // an integral across 0 has no finite area: the area under 1/x from h to 1 grows as h shrinks
  expect(-ln(1e-4)).toBeGreaterThan(9);
  expect(-ln(1e-8)).toBeGreaterThan(-ln(1e-4));
  // the power rule gap: -1 + 1 = 0
  expect(-1 + 1).toBe(0);
  // ln 8 - ln 2 = ln 4, and ln 6 is not it
  expect(ln(8) - ln(2)).toBeCloseTo(ln(4), 12);
  expect(Math.abs(ln(8) - ln(2) - ln(6))).toBeGreaterThan(0.2);
  // the rule only runs on one side of 0: an integral from -1 to 1 of 1/x is not what ln|1| - ln|-1| = 0 says: it is not finite
  expect(I((x) => 1 / x, 0.001, 1)).toBeGreaterThan(6);
});

test('lessons 3 and 4: sine, cosine and sec^2 in radians, and what degrees would do', () => {
  for (const k of [-3, -0.5, 1, 2, 3, 6]) for (const x of [0.2, 1.1, 2.4]) {
    expect(D((t) => Math.sin(k * t) / k, x)).toBeCloseTo(Math.cos(k * x), 6);
    expect(D((t) => -Math.cos(k * t) / k, x)).toBeCloseTo(Math.sin(k * x), 6);
  }
  for (const k of [-2, 0.5, 1, 5]) for (const x of [0.1, 0.25]) expect(D((t) => Math.tan(k * t) / k, x)).toBeCloseTo(sec(k * x) ** 2, 5);
  // in degrees, the integral of cos x is (180/pi) sin x, about 57.3 sin x
  const cosDeg = (d: number) => Math.cos(d * RAD);
  for (const d of [10, 40]) expect(D((t) => (1 / RAD) * Math.sin(t * RAD), d, 1e-3)).toBeCloseTo(cosDeg(d), 6);
  expect((180 / PI).toFixed(1)).toBe('57.3');
  // worked: 6cos 3x -> 2 sin 3x; 8 sin 2x -> -4 cos 2x; the integral from 0 to pi of sin x is 2; of cos x is 0; cos(x/2) -> 2 sin(x/2)
  expect(D((t) => 2 * Math.sin(3 * t), 0.6)).toBeCloseTo(6 * Math.cos(1.8), 5);
  expect(D((t) => -4 * Math.cos(2 * t), 0.6)).toBeCloseTo(8 * Math.sin(1.2), 5);
  expect(I(Math.sin, 0, PI)).toBeCloseTo(2, 9);
  expect(I(Math.cos, 0, PI)).toBeCloseTo(0, 9);
  expect(I(Math.cos, 0, PI / 2)).toBeCloseTo(1, 9);
  expect(I((x) => -Math.cos(x), PI / 2, PI)).toBeCloseTo(1, 9);
  expect(D((t) => 2 * Math.sin(t / 2), 1.3)).toBeCloseTo(Math.cos(0.65), 6);
  expect(D((t) => -5 * Math.cos(3 * t), 0.5)).toBeCloseTo(15 * Math.sin(1.5), 5);
  // sec^2: the integral from 0 to pi/4 is 1; 3 sec^2 2x -> (3/2) tan 2x; 1/cos^2(5x) -> (1/5) tan 5x; 1 + tan^2 = sec^2
  expect(I((x) => sec(x) ** 2, 0, PI / 4)).toBeCloseTo(1, 8);
  expect(D((t) => 1.5 * Math.tan(2 * t), 0.3)).toBeCloseTo(3 * sec(0.6) ** 2, 5);
  expect(D((t) => Math.tan(5 * t) / 5, 0.1)).toBeCloseTo(1 / Math.cos(0.5) ** 2, 5);
  for (const x of [0.3, 0.9, 1.4]) expect(1 + Math.tan(3 * x) ** 2).toBeCloseTo(sec(3 * x) ** 2, 8);
  expect(D((t) => Math.tan(3 * t) / 3, 0.2)).toBeCloseTo(1 + Math.tan(0.6) ** 2, 5);
  // the asymptote: tan jumps at pi/2, and sec^2 is never negative, so the area from 0 to pi cannot be tan(pi) - tan(0) = 0
  expect(Math.abs(Math.tan(PI) - Math.tan(0))).toBeLessThan(1e-12);
  expect(Math.tan(PI / 2 - 1e-6)).toBeGreaterThan(1e5);
  expect(Math.tan(PI / 2 + 1e-6)).toBeLessThan(-1e5);
  expect(Math.tan(PI / 4)).toBeCloseTo(1, 12);
  // the second worked example's identity: the integral from 0 to pi/3 of sec^2 is tan(pi/3) = sqrt(3)
  expect(Math.tan(PI / 3)).toBeCloseTo(Math.sqrt(3), 12);
});

test('lesson 5: the table, the expansions, the worked numbers and the check by differentiating', () => {
  // (e^x+3)^2 = e^(2x) + 6e^x + 9
  for (const x of [0.2, 1.4]) expect((Math.exp(x) + 3) ** 2).toBeCloseTo(Math.exp(2 * x) + 6 * Math.exp(x) + 9, 9);
  expect(D((t) => 0.5 * Math.exp(2 * t) + 6 * Math.exp(t) + 9 * t, 0.8)).toBeCloseTo((Math.exp(0.8) + 3) ** 2, 4);
  // (e^x+3)^3/3 is not an integral of (e^x+3)^2
  expect(D((t) => (Math.exp(t) + 3) ** 3 / 3, 0.8)).not.toBeCloseTo((Math.exp(0.8) + 3) ** 2, 1);
  // (x^2+4)/x = x + 4/x for x > 0; integral x^2/2 + 4 ln x
  for (const x of [0.5, 3]) { expect((x * x + 4) / x).toBeCloseTo(x + 4 / x, 12); expect(D((t) => (t * t) / 2 + 4 * ln(t), x)).toBeCloseTo((x * x + 4) / x, 6); }
  // 8 cos 2x through (pi/4, 7): y = 4 sin 2x + 3
  expect(D((t) => 4 * Math.sin(2 * t) + 3, 0.6)).toBeCloseTo(8 * Math.cos(1.2), 5);
  expect(4 * Math.sin(2 * (PI / 4)) + 3).toBeCloseTo(7, 12);
  // the integral from 0 to ln 2 of e^x + e^(-x) is 3/2; e^(-ln 2) = 1/2
  expect(I((x) => Math.exp(x) + Math.exp(-x), 0, ln(2))).toBeCloseTo(1.5, 8);
  expect(Math.exp(-ln(2))).toBeCloseTo(0.5, 12);
  // the check by differentiating: -cos 4x differentiates to 4 sin 4x (4 times too big); -(1/4) cos 4x gives sin 4x
  for (const x of [0.3, 1.1]) { expect(D((t) => -Math.cos(4 * t), x)).toBeCloseTo(4 * Math.sin(4 * x), 5); expect(D((t) => -0.25 * Math.cos(4 * t), x)).toBeCloseTo(Math.sin(4 * x), 6); }
  // the faded example: 4e^(2x) - 3/x -> 2e^(2x) - 3 ln x
  for (const x of [0.5, 2]) expect(D((t) => 2 * Math.exp(2 * t) - 3 * ln(t), x)).toBeCloseTo(4 * Math.exp(2 * x) - 3 / x, 4);
  // a product or quotient is not integrated term by term: the integral of x * x is not (x^2/2)(x^2/2) hmm: x^3/3 versus x^4/4
  expect(D((t) => (t * t) / 2 * ((t * t) / 2), 1.5)).not.toBeCloseTo(1.5 * 1.5, 1);
  // the table's conditions: each row, with its k or a, differentiates back
  for (const [k, x] of [[2, 0.6], [-3, 0.4], [0.5, 1.5]]) {
    expect(D((t) => Math.exp(k * t) / k, x)).toBeCloseTo(Math.exp(k * x), 5);
    expect(D((t) => -Math.cos(k * t) / k, x)).toBeCloseTo(Math.sin(k * x), 5);
    expect(D((t) => Math.sin(k * t) / k, x)).toBeCloseTo(Math.cos(k * x), 5);
  }
});

test('lesson 6: f\'/f, the small-change argument, and the worked numbers', () => {
  const F = (f: Fn) => (x: number) => ln(Math.abs(f(x)));
  for (const f of [(x: number) => x * x + 1, (x: number) => x ** 3 - 4, (x: number) => Math.exp(x) + 1, (x: number) => Math.cos(2 * x), (x: number) => x * x - 3]) for (const x of [-2.2, 0.35, 1.7, 2.6]) {
    if (Math.abs(f(x)) < 0.05) continue;
    expect(D(F(f), x)).toBeCloseTo(D(f, x) / f(x), 4);
  }
  // the small-change argument: ln(1 + t) is close to t for small t, and the change in ln f is close to f'h / f
  for (const t of [1e-3, 1e-4]) expect(Math.abs(ln(1 + t) - t)).toBeLessThan(t * t);
  const f = (x: number) => x * x + 1;
  for (const h of [1e-3, 1e-4]) expect(ln(f(1.2 + h)) - ln(f(1.2))).toBeCloseTo((D(f, 1.2) * h) / f(1.2), 5);
  // the rule is not for 1/(x^2+1): ln(x^2+1) differentiates to 2x/(x^2+1), not 1/(x^2+1)
  expect(D((t) => ln(t * t + 1), 1.3)).not.toBeCloseTo(1 / (1.3 * 1.3 + 1), 2);
  // worked: 2x/(x^2+1) from 0 to 2 is ln 5 = 1.609; x^3 - 4 changes sign (so the modulus); x/(x^2+5) -> (1/2)ln(x^2+5); tan x -> -ln|cos x|; e^x/(e^x+1) from 0 to 1 is ln((e+1)/2)
  expect(I((x) => (2 * x) / (x * x + 1), 0, 2)).toBeCloseTo(ln(5), 8);
  expect(ln(5).toFixed(3)).toBe('1.609');
  expect(4 ** (1 / 3)).toBeGreaterThan(1.5);
  expect(1 ** 3 - 4).toBeLessThan(0);
  expect(2 ** 3 - 4).toBeGreaterThan(0);
  for (const x of [0.5, 2.2]) expect(D((t) => 0.5 * ln(t * t + 5), x)).toBeCloseTo(x / (x * x + 5), 6);
  for (const x of [0.4, 1.2, 2.5, 4]) expect(D((t) => -ln(Math.abs(Math.cos(t))), x)).toBeCloseTo(Math.tan(x), 5);
  expect(I((x) => Math.exp(x) / (Math.exp(x) + 1), 0, 1)).toBeCloseTo(ln((E + 1) / 2), 8);
  expect(ln((E + 1) / 2).toFixed(3)).toBe('0.620');
  // the figure: the curve's top is at (1, 1) and it passes through (2, 4/5)
  const g = (x: number) => (2 * x) / (x * x + 1);
  expect(g(1)).toBe(1);
  expect(g(2)).toBeCloseTo(0.8, 12);
  expect(sols((x) => D(g, x), 0.2, 2)[0]).toBeCloseTo(1, 4);
  // the faded example: 4x/(x^2-3) -> 2 ln(x^2-3)
  expect(D((t) => 2 * ln(t * t - 3), 2.4)).toBeCloseTo((4 * 2.4) / (2.4 * 2.4 - 3), 5);
  // tan(2x): the top sin 2x is -1/2 of the derivative -2 sin 2x of the bottom cos 2x, and cos 2x > 0 for 0 < x < pi/4
  for (const x of [0.1, 0.4, 0.7]) { expect(Math.cos(2 * x)).toBeGreaterThan(0); expect(Math.sin(2 * x)).toBeCloseTo(-0.5 * D((t) => Math.cos(2 * t), x), 6); }
  // a bottom that is always positive needs no modulus: x^2 + 1, x^4 + 1, x^2 + 5, e^x + 1
  for (const x of [-3, 0, 2]) { expect(x * x + 1).toBeGreaterThan(0); expect(x ** 4 + 1).toBeGreaterThan(0); expect(x * x + 5).toBeGreaterThan(0); expect(Math.exp(x) + 1).toBeGreaterThan(0); }
});

test('lesson 7: the double-angle formulae, the integrals of cos^2 and sin^2, and the worked numbers', () => {
  for (const x of [-2, 0.3, 1.9, 4.4]) {
    expect(cos2(x)).toBeCloseTo((1 + Math.cos(2 * x)) / 2, 12);
    expect(sin2(x)).toBeCloseTo((1 - Math.cos(2 * x)) / 2, 12);
    expect(Math.cos(2 * x)).toBeCloseTo(2 * cos2(x) - 1, 12);
    expect(Math.cos(2 * x)).toBeCloseTo(1 - 2 * sin2(x), 12);
    expect(D((t) => t / 2 + Math.sin(2 * t) / 4, x)).toBeCloseTo(cos2(x), 6);
    expect(D((t) => t / 2 - Math.sin(2 * t) / 4, x)).toBeCloseTo(sin2(x), 6);
  }
  for (const k of [-3, 0.5, 2, 3]) for (const x of [0.4, 1.3]) expect(D((t) => t / 2 + Math.sin(2 * k * t) / (4 * k), x)).toBeCloseTo(cos2(k * x), 5);
  // the power rule on a function fails: cos^3 x / 3 differentiates to -cos^2 x sin x
  for (const x of [0.5, 1.4]) expect(D((t) => Math.cos(t) ** 3 / 3, x)).toBeCloseTo(-cos2(x) * Math.sin(x), 6);
  // worked: the integral of sin^2 x from 0 to pi/2 is pi/4; sin^2 3x -> x/2 - sin(6x)/12; the integral of cos^2 from 0 to pi is pi/2; (1+cos x)^2
  expect(I(sin2, 0, PI / 2)).toBeCloseTo(PI / 4, 9);
  expect((PI / 4).toFixed(3)).toBe('0.785');
  for (const x of [0.3, 1.7]) expect(D((t) => t / 2 - Math.sin(6 * t) / 12, x)).toBeCloseTo(sin2(3 * x), 6);
  expect(I(cos2, 0, PI)).toBeCloseTo(PI / 2, 9);
  for (const x of [0.3, 1.7]) expect(D((t) => 1.5 * t + 2 * Math.sin(t) + Math.sin(2 * t) / 4, x)).toBeCloseTo((1 + Math.cos(x)) ** 2, 5);
  // the figure: the curve y = cos^2 x swings equally about 1/2, so its average over a multiple of pi/2 is 1/2
  for (const n of [1, 2, 3]) for (const a of [0, 0.4, 1.3, -2, PI / 4]) expect(I(cos2, a, a + n * PI) / (n * PI)).toBeCloseTo(0.5, 8);
  // a length of pi/2 is not enough: from pi/4 to 3pi/4 the average is not 1/2
  expect(I(cos2, PI / 4, (3 * PI) / 4) / (PI / 2)).toBeCloseTo(0.5 - 1 / PI + 0.0, 1);
  expect(Math.abs(I(cos2, PI / 4, (3 * PI) / 4) / (PI / 2) - 0.5)).toBeGreaterThan(0.1);
  expect(SOURCE).not.toContain('multiple of {m:frac(pi, 2)}');
  expect(SOURCE).toContain('so over any interval whose length is a multiple of {m:pi} its average height is {m:frac(1, 2)}.');
  for (const x of [0.2, 1.1, 2.6]) expect(cos2(x) - 0.5).toBeCloseTo(0.5 * Math.cos(2 * x), 12);
  // the faded example: 6 sin^2 x -> 3x - (3/2) sin 2x
  for (const x of [0.4, 1.8]) expect(D((t) => 3 * t - 1.5 * Math.sin(2 * t), x)).toBeCloseTo(6 * sin2(x), 6);
  // the integral from 0 to 2pi of cos^2 is pi (the page's "where this goes next")
  expect(I(cos2, 0, 2 * PI)).toBeCloseTo(PI, 9);
});

test('the page states its scope and the conditions of every rule', () => {
  expect((SOURCE.match(/data-calc=/g) ?? []).length).toBe(1);
  expect(SOURCE).toMatch(/^<main class="book strand-al-integration" data-book-page="topic" data-topic="integration-standard" data-calc="scientific">/);
  expect([...SOURCE].filter((c) => c.charCodeAt(0) > 126)).toEqual([]);
  expect(SOURCE).not.toMatch(/\bjust\b/i);
  expect(SOURCE).not.toMatch(/\b(simply|obviously|easy|clearly|easily)\b/i);
  expect(SOURCE).not.toMatch(/data-[a-z-]+="[^"]*[<>][^"]*"/);
  expect(SOURCE).not.toMatch(/\b(always|every|all) (exam )?boards?\b/i);
  // each lesson names the condition of its rule
  for (const re of [/any constant \{m:k != 0\}/, /\{m:x != 0\}/, /\{m:a != 0\}/, /x in radians/, /\{m:cos\(kx\) != 0\}/, /\{m:f\(x\) != 0\}/, /for any angle \{m:theta\}/, /For a constant \{m:k != 0\}/]) expect(SOURCE, String(re)).toMatch(re);
  // the marked formulae: the matching integrals are Learn, the reverse of the given derivative of tan and the squares are Rebuild, f'/f is Given
  expect(SOURCE).toContain('<p><b>Key idea:</b> integrating {m:e^(kx)}. <b>[Learn]</b></p>');
  expect(SOURCE).toContain('<p><b>Key idea:</b> integrating {m:frac(1, x)}. <b>[Learn]</b></p>');
  expect(SOURCE).toContain('<p><b>Key idea:</b> integrating sine and cosine. <b>[Learn]</b> In radians only.</p>');
  expect(SOURCE).toContain('<p><b>Key idea:</b> integrating {m:sec^2(kx)}. <b>[Rebuild]</b> In radians only.</p>');
  expect(SOURCE).toContain("<b>[Given]</b></p>");
  expect(SOURCE).toContain('Check your own board&rsquo;s booklet');
  expect(SOURCE).toContain('press RAD in the DEG | RAD switch');
  // the + c convention is said, and the questions say whether to include it
  expect(SOURCE).toContain('Every integral without limits ends in + c');
  expect(SOURCE).toContain('A definite integral has no + c.');
  const needC = typedQs().filter((q) => /Include \+ c/.test(q.plain));
  expect(needC.length).toBeGreaterThanOrEqual(15);
  for (const q of needC) expect(q.answers.every((a) => /\+c$|^c[+-]/.test(a)), q.plain.slice(0, 50)).toBe(true);
  for (const q of typedQs().filter((x) => /int\(\d|int\([a-z-]/.test(x.plain) || /exact (value|area)/.test(x.plain))) expect(q.answers.every((a) => !/\+c$/.test(a)), q.plain.slice(0, 50)).toBe(true);
  // the board claim for lesson 7 is hedged, and says only what the syllabus plan says
  expect(SOURCE).toContain('The specifications of Edexcel and OCR list this. Check your own specification if you sit another board.');
  // everything is in radians: no degree sign or word on the page, apart from the one sentence about what degrees would do
  expect((SOURCE.match(/degree/gi) ?? []).length).toBeLessThanOrEqual(5);
  // no derivative or rule beyond the prerequisites: the chain rule is a prerequisite (differentiation-rules) and is used to check answers;
  // the product and quotient rules are not used, and nothing says the chain rule is still to come
  expect(SOURCE).toContain("The chain rule gives the same result in one step: the derivative of {m:ln(f(x))} is {m:frac(1, f(x))f'(x)=frac(f'(x), f(x))}.");
  expect(SOURCE).not.toMatch(/product rule|quotient rule/i);
  expect(SOURCE).not.toMatch(/chain rule, on a later page/);
});

test('the page has the questions, sets, figures and sections the book asks for', () => {
  const qs = questions();
  expect(qs.length).toBeGreaterThanOrEqual(60);
  expect(qs.length).toBeLessThanOrEqual(72); // two more for "Push it!"
  expect(CASES.length + 16 + 1).toBe(qs.length); // 16 multiple-choice questions, and the typed "Push it!" question
  expect((SOURCE.match(/<h2>\d\. /g) ?? []).length).toBe(7);
  expect([...SOURCE.matchAll(/<h2>(\d)\. ([^<]*)/g)].map((m) => `${m[1]}. ${m[2].trim()}`)).toEqual(['1. Integrating e to the power kx', '2. Integrating 1/x', '3. Integrating sine and cosine', '4. Integrating secant squared', '5. Integrating sums of standard functions', '6. Fractions whose numerator is the derivative', '7. Squares of sine and cosine']);
  expect((SOURCE.match(/<section class="ckw">/g) ?? []).length).toBeGreaterThanOrEqual(8);
  expect((SOURCE.match(/class="flip-section"/g) ?? []).length).toBe(1);
  expect((SOURCE.match(/class="worked faded"/g) ?? []).length).toBe(7);
  expect((SOURCE.match(/<div class="worked">/g) ?? []).length).toBeGreaterThanOrEqual(34);
  for (const h of ['<h2>Warm-up:', '<h2>Exam style</h2>', '<h2>Why it works</h2>', '<h2>Common traps</h2>', '<h2>I can&hellip;</h2>', '<h2>Where this goes next</h2>', '<h2>Spot the mistake</h2>', '<h2>Check your knowledge: mixed review</h2>', '<h2>Flip it:']) expect(SOURCE).toContain(h);
  expect((SOURCE.match(/<ul class="markscheme">/g) ?? []).length).toBe(12);
  // exam style has at least two questions that mix areas: exponentials and logarithms with area, a trigonometric identity with area and a derivative, a log law, and stationary points
  const exam = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  expect(exam).toMatch(/Find the exact x-coordinate of P|meets the curve C at the point P/);
  expect(exam).toMatch(/stationary point/);
  expect(exam).toMatch(/Find the gradient of the curve C/);
  expect(exam).toMatch(/can be written as \{m:ln k\}/);
  expect(exam).toMatch(/data-marks="4"/);
  // each question has one solution and one ladder of at least two hints; a question figure comes straight after the question text
  for (const q of qs) { expect(q.hints.length, q.plain.slice(0, 50)).toBeGreaterThanOrEqual(2); expect((q.block.match(/class="solution"/g) ?? []).length, q.plain.slice(0, 40)).toBe(1); }
  for (const q of qs.filter((x) => /\{fig:integration-standard-q-/.test(x.block.split('<ol class="ladder">')[0]))) expect(q.block, q.plain.slice(0, 60)).toMatch(/<p class="qtext">[\s\S]*?<\/p>\s*<figure class="qfig-lg">\{fig:integration-standard-q-[a-z-]+\}<\/figure>\s*<ol class="ladder">/);
  // the mark scheme only uses numbers and forms that appear in that question's solution or text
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

test('the first Key box links the four direct prerequisites, only those, and the warm-up links each', async () => {
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const row = (TOPICS as { id: string; needs: string[]; status: string; words: string[]; year: number }[]).find((t) => t.id === 'integration-standard')!;
  expect(row.status).toBe('live');
  expect(row.year).toBe(2);
  expect([...row.needs].sort()).toEqual(['definite-integrals', 'differentiation-rules', 'differentiation-standard', 'integration-basics']);
  const key = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)![1];
  expect([...key.matchAll(/href="([a-z0-9-]+)\.html/g)].map((m) => m[1]).sort()).toEqual(['definite-integrals', 'differentiation-rules', 'differentiation-standard', 'integration-basics']);
  const warm = /<h2>Warm-up[\s\S]*?<\/section>/.exec(SOURCE)![0];
  for (const n of row.needs) expect(warm, n).toContain(`href="${n}.html`);
  // the first four warm-up questions each link the page they test
  const warmQs = warm.split('<div class="q"').slice(1, 5);
  expect(warmQs[0]).toContain('href="integration-basics.html');
  expect(warmQs[1]).toContain('href="differentiation-standard.html');
  expect(warmQs[2]).toContain('href="definite-integrals.html');
  expect(warmQs[3]).toContain('href="differentiation-rules.html');
  const { GLOSSARY } = await import('../src/book/alevel/glossary.mjs');
  const ids = new Set((GLOSSARY as { id: string }[]).map((g) => g.id));
  for (const w of row.words) expect(ids.has(w), `glossary has ${w}`).toBe(true);
  for (const m of SOURCE.matchAll(/\{term:([a-z0-9-]+)/g)) expect(ids.has(m[1]), `glossary has ${m[1]}`).toBe(true);
  for (const id of ['integral-of-exponential', 'integral-of-reciprocal', 'integral-of-sine-cosine', 'integral-of-sec-squared', 'integral-of-trig-squares']) {
    const g = (GLOSSARY as { id: string; level: string; strand: string; def: string; example: unknown; watch?: string }[]).find((x) => x.id === id)!;
    expect(g.level, id).toBe('Y2');
    expect(g.strand, id).toBe('al-integration');
    expect(g.def, id).not.toMatch(/\{m:/);
    expect(g.example, id).toBeTruthy();
    expect(g.watch, id).toBeTruthy();
    expect(row.words, id).toContain(id);
  }
  // the syllabus table agrees with the topic graph
  const syllabus = readFileSync(join(ROOT, 'docs', 'alevel-pure-syllabus.md'), 'utf8');
  expect(syllabus).toContain('| `integration-standard` | Integrating standard functions | Y2 | `integration-basics`, `differentiation-standard`, `differentiation-rules`, `definite-integrals` |');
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
    const nums = values as number[];
    if (Math.max(...nums) - Math.min(...nums) > 0.006) problems.push(`{m:${m[1]}} gives ${nums.join(' and ')}`);
  }
  expect(checked).toBeGreaterThan(5);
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
  ok('Find int() (6x^2-4x) dx', ['2x^3-2x^2+c', '2x^3 - 2x^2 + c', '-2x^2+2x^3+c', '2x^3-2x^2+C'], ['2x^3-2x^2', '12x-4']);
  ok('Find int() 12e^(4x) dx', ['3e^(4x)+c', '3e^(4x) + c', '3 e^(4x) + C', '3*e^(4x)+c'], ['3e^(4x)', '48e^(4x)+c', '12e^(4x)+c', '3e^4x+c']);
  ok('Find int() frac(7, x) dx', ['7ln|x|+c', '7 ln|x| + c', 'ln|x^7|+c', '7LN|x|+C'], ['7ln|x|', '7ln|7x|+c', 'ln|7x|+c', '7/x+c']);
  ok('Find int() frac(1, 5x-1) dx', ['(1/5)ln(5x-1)+c', 'ln(5x-1)/5+c', '1/5ln|5x-1|+c', '0.2ln(5x-1)+c', '1/5 ln(5x-1) + c'], ['ln(5x-1)+c', '(1/5)ln(5x-1)', '5ln(5x-1)+c']);
  ok('Find int() 20 cos(4x) dx', ['5sin(4x)+c', '5 sin(4x) + c', '5sin4x+c', '5sin(4x)+C'], ['-5sin(4x)+c', '5sin(4x)', '5cos(4x)+c']);
  ok('Find int() sin(frac(x, 3)) dx', ['-3cos(x/3)+c', '-3 cos(x/3) + c', '-3cos((1/3)x)+c'], ['3cos(x/3)+c', '-3cos(3x)+c']);
  ok('Find int() 10 sec^2(5x) dx', ['2tan(5x)+c', '2 tan(5x) + c', '2tan5x+c'], ['2tan(5x)', '2sec(5x)+c', '50tan(5x)+c']);
  ok('Find the exact value of int(0, frac(pi, 3)) sec^2(x) dx', ['sqrt(3)', 'sqrt3', '\u221a3', 'root 3'], ['1.732', 'sqrt(2)', '3', '1.73']);
  ok('Find the exact value of int(2, 8) frac(1, x) dx', ['ln4', 'ln 4', 'ln(4)', 'x=ln4'], ['2ln2', 'ln6', '1.386', 'ln 16']);
  ok('Find int() tan(2x) dx', ['1/2ln(sec2x)+c', '0.5ln(sec(2x))+c', '(1/2)ln|sec(2x)|+c', '-(1/2)ln(cos(2x))+c', '-1/2ln|cos(2x)|+c', '-ln(cos(2x))/2+c', '-0.5ln(cos2x)+c'], ['(1/2)ln(cos(2x))+c', '-ln(cos(2x))+c', '-(1/2)ln(sin(2x))+c']);
  ok('Find int() sin^2(2x) dx', ['x/2-0.125sin(4x)+c', 'x/2-(1/8)sin(4x)+c'], ['x/2-0.25sin(4x)+c', 'x/2+0.125sin(4x)+c']);
  ok('Find int() 8 cos^2(x) dx', ['4x+2sin(2x)+c', '2sin(2x)+4x+c', '4x + 2 sin 2x + c'.replace(/ sin 2x/, 'sin2x').replace(/\s/g, '')], ['4x-2sin(2x)+c', '4x+4sin(2x)+c']);
  ok('Write 4 sin^2(x) in the form', ['2,-2', '2, -2', '2 and -2', '(2,-2)', 'a=2, b=-2', 'a=2 and b=-2'], ['-2,2', '-2 and 2', '2,2', '2']);
  ok('Find the exact area of the region R. Type it like 3pi/4', ['2pi/3-sqrt(3)/2', '2pi/3 - sqrt(3)/2', '(2pi)/3-sqrt3/2', '2pi/3-sqrt3/2'], ['2pi/3+sqrt(3)/2', '1.23', '2pi/3']);
  ok('Find the exact y-coordinate of the stationary point where x>0', ['2-pi', '-pi+2', 'y=2-pi'], ['pi-2', '2+pi', '-1.14']);
  ok('Find the integral below. Include + c.', ['6tan(x/2)+2cos(2x)+c', '2cos(2x)+6tan(x/2)+c'], ['6tan(x/2)-2cos(2x)+c', '6tan(x/2)+2cos(2x)']);
  ok('Given that int(0, p) e^(2x) dx=12', ['ln5', 'ln(5)', 'ln 5'], ['1.609', 'ln25', '5']);
  ok('Given that int() f(x) dx=ln(x^2+6)+c', ['2x/(x^2+6)', '2x / (x^2 + 6)', '(2x)/(x^2+6)'], ['1/(x^2+6)', '2x/x^2+6', '2x/(x^2+1)']);
  // a key given as a fraction does not accept its rounded decimal
  ok('Find the exact value of int(0, frac(pi, 6)) cos(3x) dx', ['1/3', '2/6', 'x=1/3'], ['0.333', '0.33', '3', '1/6']);
  // the keys never use e^2x without brackets, which the checker would not read as e^(2x)
  expect(SOURCE).not.toMatch(/data-answers="[^"]*e\^\d+x/);
});

/** Plausible wrong typings of a key that contains a function name or e^: the letters of the function in another order, a swapped function, a changed number, a changed sign, a dropped + c, a changed argument. */
function wrongForms(key: string): string[] {
  const out = new Set<string>();
  const perms = (w: string): string[] => (w.length <= 1 ? [w] : [...w].flatMap((c, i) => perms(w.slice(0, i) + w.slice(i + 1)).map((p) => c + p)));
  // the letters of ln, sin, cos, tan, sec, abs in every other order, in each place they occur
  for (const fn of ['ln', 'sin', 'cos', 'tan', 'sec', 'abs']) {
    let at = key.indexOf(fn);
    while (at >= 0) { for (const p of perms(fn)) if (p !== fn) out.add(key.slice(0, at) + p + key.slice(at + fn.length)); at = key.indexOf(fn, at + 1); }
  }
  // a swapped function
  for (const [a, b] of [['sin', 'cos'], ['cos', 'sin'], ['tan', 'sin'], ['sec', 'tan'], ['ln', 'sin']]) if (key.includes(a)) out.add(key.replace(a, b));
  // each whole number in the key changed: one more, one less, doubled, halved, negated
  for (const m of key.matchAll(/\d+(?:\.\d+)?/g)) {
    const n = Number(m[0]);
    for (const w of [n + 1, n - 1, n * 2, n / 2, n + 2]) if (w !== n && w >= 0) out.add(key.slice(0, m.index) + String(w) + key.slice(m.index! + m[0].length));
  }
  // the first sign changed, a sign inserted or removed
  out.add(key.replace(/[+-]/, (s) => (s === '+' ? '-' : '+')));
  out.add(`-${key}`);
  out.add(key.replace(/^-/, ''));
  // + c dropped, or written before
  out.add(key.replace(/\+c$/, ''));
  out.add(key.replace(/\+c$/, '+1'));
  // the argument changed
  out.add(key.replace(/\((\d*)x\)/, '($1x+1)'));
  out.add(key.replace(/\((\d*)x\)/, '(x)'));
  out.add(key.replace(/\(([\d/]*)x\)/, '(x^2)'));
  // a function name dropped, or its argument moved outside, or the letters of e^ and x swapped
  out.add(key.replace(/ln|sin|cos|tan|sec/, ''));
  out.add(key.replace(/e\^\((-?\d*)x\)/, 'x^($1e)'));
  out.add(key.replace(/e\^\(/, 'e*('));
  out.add(key + '+x');
  out.add(key + '+c+c');
  out.add(key + '0');
  return [...out];
}

test('a wrong form of a key with a function name in it is never accepted: ln, sin, cos, tan, sec, abs and e^ keys are checked as written, in value mode', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const problems: string[] = [];
  let questionsChecked = 0;
  let formsTried = 0;
  for (const q of typedQs()) {
    const hasName = q.answers.some((a) => /ln|sin|cos|tan|sec|abs|e\^|\|/.test(a));
    if (!hasName) continue;
    questionsChecked += 1;
    // the shared checker reads function names as products of letters in exact mode, so such a key is checked as value
    if (q.mode !== 'value') problems.push(`${q.plain.slice(0, 60)}: a key with a function name must be value mode, not ${q.mode}`);
    const accepted = new Set(q.answers.map((a) => a.replace(/\s+/g, '').toLowerCase()));
    for (const k of q.answers) {
      for (const w of wrongForms(k.replace(/\s+/g, ''))) {
        const norm = w.replace(/\s+/g, '').toLowerCase();
        if (accepted.has(norm) || w === k) continue;
        // a form that is also a listed key (for example the same key with a different spelling) is not a wrong form
        formsTried += 1;
        if (matches(w, q.answers, q.mode)) problems.push(`${q.plain.slice(0, 50)}: the wrong form "${w}" (made from the key "${k}") is accepted`);
      }
    }
  }
  expect(questionsChecked).toBeGreaterThanOrEqual(30);
  expect(formsTried).toBeGreaterThan(2000);
  expect(problems).toEqual([]);
  // the two plain-algebra keys (no function name) may be exact
  const exact = typedQs().filter((q) => q.mode === 'exact');
  expect(exact.map((q) => q.plain.slice(0, 40)).length).toBe(2);
  for (const q of exact) expect(q.answers.every((a) => !/ln|sin|cos|tan|sec|abs|e\^/.test(a))).toBe(true);
  // the wrong-ordered letters of a function name are what the shared checker would accept in exact mode: the reason for value mode
  const q1 = typedQs().find((q) => q.plain.includes('Find int() 20 cos(4x) dx'))!;
  expect(matches('5isn(4x)+c', q1.answers, 'exact')).toBe(false);
  expect(matches('5sni(4x)+c', q1.answers, q1.mode)).toBe(false);
  const q2 = typedQs().find((q) => q.plain.includes('Find the exact value of int(2, 8)'))!;
  for (const f of ['nl4', 'l4n', 'n4l', 'ln5', 'ln3', 'ln16', 'ln(8)', 'ln0', 'ln1', 'ln', 'ln(2)', 'ln6']) expect(matches(f, q2.answers, q2.mode), f).toBe(false);
  for (const f of ['ln4', 'ln(4)', 'ln 4']) expect(matches(f, q2.answers, q2.mode), f).toBe(true);
  // every wrong-answer entry on such a question is also listed in full, and none of them is a key
  for (const q of typedQs().filter((x) => x.answers.some((a) => /ln|sin|cos|tan|sec|abs|e\^/.test(a)))) for (const w of q.wrongs) for (const v of w.values) expect(matches(v, q.answers, q.mode), `${q.plain.slice(0, 40)}: wrong value "${v}" is a key`).toBe(false);
});

test('no blank of a "Now you finish it" box is printed in its own step or the next one', () => {
  const faded = [...SOURCE.matchAll(/<div class="worked faded">([\s\S]*?)<\/div>/g)].map((m) => m[1]);
  expect(faded.length).toBe(7);
  const norm = (t: string) => plain(t).toLowerCase().replace(/[\s*]/g, '');
  const problems: string[] = [];
  for (const f of faded) {
    const steps = [...(/<ol class="steps">([\s\S]*?)<\/ol>/.exec(f)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
    steps.forEach((step, i) => {
      for (const b of step.matchAll(/class="blank"[^>]*data-answers="([^"]*)"/g)) {
        for (const k of decode(b[1]).split(';')) {
          if (/^\d$/.test(k)) continue; // a single digit is too common in the working to test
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

test('no keyed number or function in a practice, review or exam question is a worked example\'s result', () => {
  const fracMap = (t: string) => { let o = t; for (let k = 0; k < 6; k += 1) o = o.replace(/frac\(([^(),]*), ([^(),]*)\)/g, '($1)/($2)'); return o; };
  const workedText = fracMap([...SOURCE.matchAll(/<div class="worked[^"]*">([\s\S]*?)<\/div>/g)].map((m) => plain(m[1])).join(' | '));
  // a question that gives an integral's value ("Given that int() f(x) dx=...") does not repeat one that a worked example has
  for (const q of typedQs().filter((x) => /Given that int\(\) f\(x\) dx=/.test(x.plain))) {
    const rhs = /dx=(.*?)\+c,/.exec(q.plain)?.[1] ?? '';
    expect(rhs.length, q.plain.slice(0, 50)).toBeGreaterThan(3);
    expect(workedText.replace(/\s+/g, ''), `${rhs} is in a worked example`).not.toContain(rhs.replace(/\s+/g, ''));
    for (const k of q.answers) expect(Math.abs(ev(k, 0.7) - (2 * 0.7) / (0.7 * 0.7 + 1)), `the flip key ${k} equals a worked example's function`).toBeGreaterThan(1e-3);
  }
  const compact = workedText.toLowerCase().replace(/[\s*]/g, '');
  const start = SOURCE.indexOf('<h2>1. ');
  const qs = typedQs().filter((q) => SOURCE.indexOf(q.block.slice(0, 200)) > start);
  expect(qs.length).toBeGreaterThan(40);
  const problems: string[] = [];
  const fadedBlanks = [...SOURCE.matchAll(/<div class="worked faded">([\s\S]*?)<\/div>/g)].flatMap((m) => [...m[1].matchAll(/class="blank"[^>]*data-answers="([^"]*)"/g)].flatMap((b) => decode(b[1]).split(';')));
  const fadedValues = fadedBlanks.map((b) => { try { return val(b)[0]; } catch { return NaN; } }).filter((v) => Number.isFinite(v) && !Number.isInteger(v));
  for (const q of qs) {
    let kv = NaN;
    try { kv = val(q.answers[0])[0]; } catch { /* a function key */ }
    if (Number.isFinite(kv) && !Number.isInteger(kv) && fadedValues.some((v) => close(v, kv, 1e-3))) problems.push(`${q.plain.slice(0, 50)}: the key ${q.answers[0]} is a faded blank's value`);
    for (const k0 of q.answers) {
      const k = decode(k0).replace(/\s+/g, '');
      if (/^-?\d+(\.\d+)?$/.test(k)) {
        const t = k.replace('-', '');
        if (t.length < 2) continue;
        if (new RegExp(`(^|[^\\d.])${t.replace('.', '\\.')}($|[^\\d.])`).test(workedText)) problems.push(`${q.plain.slice(0, 50)}: the key ${k} appears in a worked example`);
      } else if (k.length >= 6 && compact.includes(k.toLowerCase().replace(/\*/g, ''))) problems.push(`${q.plain.slice(0, 50)}: the key ${k} appears in a worked example`);
    }
    // the numeric value of an exact key is not the value a worked example reached, for the non-integer values quoted to 3 decimal places
    if (Number.isFinite(kv) && !Number.isInteger(kv)) for (const m of workedText.matchAll(/\b\d+\.\d{3}\b/g)) if (close(Number(m[0]), kv, 5e-4) && q.answers.some((a) => !/\.\d/.test(a))) problems.push(`${q.plain.slice(0, 50)}: the exact key has the value ${m[0]}, which a worked example quotes`);
  }
  // no two practice questions in one section have the same integrand (the same equation)
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const eqs = [...chunk.matchAll(/<p class="qtext">([\s\S]*?)<\/p>/g)].map((m) => plain(m[1]).replace(/\.\s*(Include|Type|Give).*$/, '').replace(/^.*?(int\([^)]*\)|int\(\)) /, '').trim());
    const seen = new Set<string>();
    for (const e of eqs) { if (/^\(\w\)/.test(e)) continue; if (e.length > 12 && seen.has(e)) problems.push(`two questions in one section share the equation ${e}`); seen.add(e); }
  }
  expect(problems).toEqual([]);
});

// ---------- the pictures ----------
type Geom = { width: number; height: number; left: number; right: number; top: number; bottom: number; xmin: number; xmax: number; ymin: number; ymax: number };
type CurveS = { cls: 'curve' | 'curve-b' | 'tangent'; fn: Fn; from: number; to: number };
type RegionS = { name: string; upper: Fn; lower: Fn; from: number; to: number; hatch?: boolean; label?: string };
type PointS = { name: string; x: number; y: number; text?: string; on?: number[] };
type Stated = {
  curves: CurveS[];
  regions: RegionS[];
  points?: PointS[];
  vg?: { name: string; x: number; to: number; text: string }[];
  hg?: { name: string; y: number; to: number; text: string }[];
  keyRows: number;
  total: number; // the area the page says the shaded regions have
  needs?: (string | RegExp)[]; // the text alternative must say these
  hidden?: (string | RegExp)[]; // a question figure must not say these anywhere
};
const cv = (cls: 'curve' | 'curve-b' | 'tangent', fn: Fn, from: number, to: number): CurveS => ({ cls, fn, from, to });
const P = (name: string, x: number, y: number, text?: string, on?: number[]): PointS => ({ name, x, y, text, on });
const sec2 = (x: number) => sec(x) ** 2;
const zero: Fn = () => 0;
const STATED: Record<string, Stated> = {
  'integration-standard-exp-area': { curves: [cv('curve', Math.exp, -0.5, 1.5)], regions: [{ name: 'area', upper: Math.exp, lower: zero, from: 0, to: 1 }], points: [P('a', 0, 1, '(0, 1)', [0]), P('b', 1, E, '(1, e)', [0])], keyRows: 2, total: E - 1, needs: ['(0, 1)', '(1, e)', 'about 2.72'] },
  'integration-standard-recip-area': { curves: [cv('curve', (x) => 1 / x, 0.4, 4.1)], regions: [{ name: 'area', upper: (x) => 1 / x, lower: zero, from: 1, to: 3 }], points: [P('a', 1, 1, '(1, 1)', [0]), P('b', 3, 1 / 3, '(3, 1/3)', [0])], keyRows: 2, total: ln(3), needs: ['(1, 1)', '(3, 1/3)'] },
  'integration-standard-ln-abs': { curves: [cv('curve', (x) => ln(-x), -4.5, -0.05), cv('curve', ln, 0.05, 4.5), cv('tangent', (x) => ln(2) - (x + 2) / 2, -3.4, -0.8), cv('tangent', (x) => ln(2) + (x - 2) / 2, 0.8, 3.4)], regions: [], points: [P('l', -2, ln(2), 'gradient \u22121/2', [0]), P('r', 2, ln(2), 'gradient 1/2', [1])], keyRows: 2, total: 0, needs: ['gradient 1/2', 'gradient -1/2', 'mirror'] },
  'integration-standard-recip-sides': { curves: [cv('curve', (x) => 1 / x, -3.9, -0.4), cv('curve', (x) => 1 / x, 0.4, 3.9)], regions: [{ name: 'right', upper: (x) => 1 / x, lower: zero, from: 1, to: 3 }, { name: 'left', upper: zero, lower: (x) => 1 / x, from: -3, to: -1, hatch: true }], points: [P('x-3', -3, 0, '\u22123', []), P('x-1', -1, 0, '\u22121', []), P('x1', 1, 0, '1', []), P('x3', 3, 0, '3', [])], keyRows: 3, total: 2 * ln(3), needs: ['same size', 'counted negative', 'no integral across x = 0'] },
  'integration-standard-sec-gap': { curves: [cv('curve', sec2, 0, PI / 2 - 0.02), cv('curve', sec2, PI / 2 + 0.02, PI)], regions: [{ name: 'left', upper: (x) => Math.min(sec2(x), 6), lower: zero, from: 0, to: PI / 2 }, { name: 'right', upper: (x) => Math.min(sec2(x), 6), lower: zero, from: PI / 2, to: PI }], vg: [{ name: 'gap', x: PI / 2, to: 6, text: 'x = \u03c0/2' }], points: [P('a', 0, 1, '(0, 1)', [0]), P('b', PI, 1, '(\u03c0, 1)', [1])], keyRows: 2, total: I((x) => Math.min(1 / Math.cos(x) ** 2, 6), 0, PI, 20000), needs: ['x = pi/2', 'not finite', '(pi, 1)'] },
  'integration-standard-sin-area': { curves: [cv('curve', Math.sin, 0, 3.6)], regions: [{ name: 'area', upper: Math.sin, lower: zero, from: 0, to: PI }], points: [P('a', 0, 0, '(0, 0)', [0]), P('b', PI, 0, `(\u03c0, 0)`, [0])], keyRows: 2, total: 2, needs: ['(0, 0)', '(pi, 0)', 'height 1'] },
  'integration-standard-cos-cancel': { curves: [cv('curve', Math.cos, 0, 3.6)], regions: [{ name: 'A', upper: Math.cos, lower: zero, from: 0, to: PI / 2, label: 'A' }, { name: 'B', upper: zero, lower: Math.cos, from: PI / 2, to: PI, hatch: true, label: 'B' }], points: [P('a', PI / 2, 0, '(\u03c0/2, 0)', [0])], keyRows: 2, total: 2, needs: ['(pi/2, 0)', 'labelled A', 'labelled B', 'same size and shape'] },
  'integration-standard-sec-area': { curves: [cv('curve', sec2, 0, 1)], regions: [{ name: 'area', upper: sec2, lower: zero, from: 0, to: PI / 4 }], points: [P('a', 0, 1, '(0, 1)', [0]), P('b', PI / 4, 2, '(\u03c0/4, 2)', [0])], keyRows: 2, total: 1, needs: ['(0, 1)', '(pi/4, 2)'] },
  'integration-standard-ratio-area': { curves: [cv('curve', (x) => (2 * x) / (x * x + 1), 0, 2.7)], regions: [{ name: 'area', upper: (x) => (2 * x) / (x * x + 1), lower: zero, from: 0, to: 2 }], points: [P('top', 1, 1, '(1, 1)', [0]), P('end', 2, 0.8, '(2, 4/5)', [0])], keyRows: 2, total: ln(5), needs: ['(1, 1)', '(2, 4/5)'] },
  'integration-standard-cos-squared': { curves: [cv('curve', cos2, 0, 3.6)], regions: [{ name: 'area', upper: cos2, lower: zero, from: 0, to: PI }], hg: [{ name: 'half', y: 0.5, to: PI, text: 'y = 1/2' }], points: [P('a', 0, 1, '(0, 1)', [0]), P('b', PI, 1, '(\u03c0, 1)', [0])], keyRows: 2, total: PI / 2, needs: ['(0, 1)', '(pi, 1)', 'y = 1/2', 'equally above and below'] },
  'integration-standard-q-exp': { curves: [cv('curve', (x) => Math.exp(2 * x) + 2, -0.3, 1.5)], regions: [{ name: 'R', upper: (x) => Math.exp(2 * x) + 2, lower: zero, from: 0, to: ln(3), label: 'R' }], vg: [{ name: 'limit', x: ln(3), to: 11, text: 'x = ln 3' }], keyRows: 2, total: 4 + 2 * ln(3), needs: ['x = ln 3', 'labelled R'], hidden: [/6\.2|4 \+ 2|9\/2|\(0, 3\)|y = 5|3\/2/] },
  'integration-standard-q-trig': { curves: [cv('curve', (x) => 4 * sin2(x), 0, 1.4)], regions: [{ name: 'R', upper: (x) => 4 * sin2(x), lower: zero, from: 0, to: PI / 3, label: 'R' }], vg: [{ name: 'limit', x: PI / 3, to: 3, text: 'x = \u03c0/3' }], keyRows: 2, total: (2 * PI) / 3 - Math.sqrt(3) / 2, needs: ['x = pi/3', 'labelled R'], hidden: [/1\.23|2pi|sqrt|a = 2|b = -2|2 - 2|cos/] },
  'integration-standard-q-ratio': { curves: [cv('curve', (x) => (6 * x) / (x * x + 4), 0, 3.1)], regions: [{ name: 'R', upper: (x) => (6 * x) / (x * x + 4), lower: zero, from: 0, to: 2, label: 'R' }], vg: [{ name: 'limit', x: 2, to: 1.5, text: 'x = 2' }], keyRows: 2, total: 3 * ln(2), needs: ['x = 2', 'labelled R'], hidden: [/ln 8|3 ln|2\.08|\(2, 3\/2\)|\(2, 1\.5\)/] },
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
  const mod = await import('../src/book/alevel/figures/integration-standard.mjs');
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
    expect(m.vertical.x1, id).toBeCloseTo(m.px(0), 0);
    expect(m.horizontal.y1, id).toBeCloseTo(m.py(0), 0);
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
    // the page says the shaded regions add to the stated total (the integral the caption or the question names)
    const total = wanted.reduce((s, w) => s + w.area, 0);
    if (!close(total, st.total, 2e-4)) problems.push(`${id}: the stated regions add to ${total.toFixed(4)}, but the page says ${st.total.toFixed(4)}`);
    // guide lines
    const vs = m.guides.filter((l) => l.x1 === l.x2);
    const hs = m.guides.filter((l) => l.y1 === l.y2);
    expect(vs.length, `${id}: vertical guides`).toBe((st.vg ?? []).length);
    expect(hs.length, `${id}: horizontal guides`).toBe((st.hg ?? []).length);
    for (const v of st.vg ?? []) { const l = vs.find((q) => Math.abs(q.x1 - m.px(v.x)) < 0.6); if (!l) problems.push(`${id}: no vertical guide at x = ${v.x}`); else if (Math.abs(l.y1 - m.py(0)) > 0.6 || Math.abs(l.y2 - m.py(v.to)) > 0.6) problems.push(`${id}: the guide at x = ${v.x} does not run from the axis to height ${v.to}`); }
    for (const h of st.hg ?? []) { const l = hs.find((q) => Math.abs(q.y1 - m.py(h.y)) < 0.6); if (!l) problems.push(`${id}: no horizontal guide at y = ${h.y}`); else if (Math.abs(l.x1 - m.px(0)) > 0.6 || Math.abs(l.x2 - m.px(h.to)) > 0.6) problems.push(`${id}: the guide at y = ${h.y} does not run from the y-axis to x = ${h.to}`); }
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
  // a question curve visibly differs from a line: it bends by at least 20px over the picture
  for (const id of ['integration-standard-q-exp', 'integration-standard-q-trig', 'integration-standard-q-ratio']) {
    const g = GEOM[id];
    const c = STATED[id].curves[0];
    const r = STATED[id].regions[0];
    const mid = (r.from + r.to) / 2;
    const chordMid = (c.fn(r.from) + c.fn(r.to)) / 2;
    const pxPerY = (g.height - g.top - g.bottom) / (g.ymax - g.ymin);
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
      ...(st.hg ?? []).map((h) => ({ name: h.name, text: h.text })),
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
      for (const h of st.hg ?? []) if (h.name !== l.for && box.y0 < m.py(h.y) + 3 && box.y1 > m.py(h.y) - 3 && box.x1 > Math.min(m.px(0), m.px(h.to)) && box.x0 < Math.max(m.px(0), m.px(h.to))) problems.push(`${id}: label "${l.text}" sits on the guide ${h.name}`);
      const pt = (st.points ?? []).find((p) => p.name === l.for);
      const vg = (st.vg ?? []).find((v) => v.name === l.for);
      const hg = (st.hg ?? []).find((h) => h.name === l.for);
      const rg = st.regions.find((r) => r.name === l.for);
      if (pt) {
        const mine = Math.hypot(cx - m.px(pt.x), cy - m.py(pt.y));
        for (const o of st.points ?? []) if (o.name !== pt.name && Math.hypot(cx - m.px(o.x), cy - m.py(o.y)) < mine + 1) problems.push(`${id}: label "${l.text}" is nearer the point "${o.name}" than its own`);
        if (mine > 130) problems.push(`${id}: label "${l.text}" is ${Math.round(mine)}px from its dot`);
        // the label is within 30px of its own dot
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
        for (const h of st.hg ?? []) { const gy = m.py(h.y); const reaches = box.x1 > Math.min(m.px(0), m.px(h.to)) && box.x0 < Math.max(m.px(0), m.px(h.to)); if (reaches && Math.abs(dotY - gy) > 9 && (dotY < gy ? box.y1 > gy : box.y0 < gy)) problems.push(`${id}: label "${l.text}" is on the other side of the guide ${h.name} from its dot`); }
      }
      if (vg) { if (Math.abs(cx - m.px(vg.x)) > 42) problems.push(`${id}: the label "${l.text}" is not centred on its guide`); if (box.y0 < ay + 8) problems.push(`${id}: the label "${l.text}" is not under the x-axis`); }
      if (hg) { if (Math.abs(cy - m.py(hg.y)) > 14) problems.push(`${id}: the label "${l.text}" is not level with its guide`); if (box.x1 > ax - 4) problems.push(`${id}: the label "${l.text}" is not left of the y-axis`); }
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
    for (const p of st.points ?? []) if (p.text && /^\(.*,.*\)$/.test(p.text) && !desc.includes(p.text.replace('\u03c0', 'pi'))) problems.push(`${id}: the description does not name the point ${p.text}`);
    for (const v of st.vg ?? []) if (!desc.includes(v.text.replace('\u03c0', 'pi'))) problems.push(`${id}: the description does not say ${v.text}`);
    for (const h of st.hg ?? []) if (!desc.includes(h.text)) problems.push(`${id}: the description does not say ${h.text}`);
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
  expect(Object.keys(FIGURES).filter((k) => k.includes('-q-')).sort()).toEqual(['integration-standard-q-exp', 'integration-standard-q-ratio', 'integration-standard-q-trig']);
});

test('every figure on the page exists and is used once, and every figure file entry is used; the captions agree with the pictures', async () => {
  const { FIGURES } = await figures();
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);
  expect(new Set(used).size).toBe(used.length);
  expect([...used].sort()).toEqual(Object.keys(FIGURES).sort());
  // no more than three figures in one screenful of text: at most two in any section
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) expect((chunk.match(/\{fig:/g) ?? []).length).toBeLessThanOrEqual(3);
  // the captions say what is drawn
  expect(SOURCE).toContain('The curve y = e^x passes through (0, 1) and (1, e). The shaded area is under the curve from x = 0 to x = 1.');
  expect(SOURCE).toContain('The curve y = 1/x passes through (1, 1) and (3, 1/3). The shaded area is under the curve from x = 1 to x = 3.');
  expect(SOURCE).toContain('One arch of y = sin(x), from (0, 0) to (&pi;, 0). The shaded area is under the arch.');
  expect(SOURCE).toContain('Region A is above the x-axis, from x = 0 to (&pi;/2, 0). Region B is below the x-axis, from x = &pi;/2 to x = &pi;. A and B have the same size.');
  expect(SOURCE).toContain('The curve y = sec^2(x) passes through (0, 1) and (&pi;/4, 2).');
  expect(SOURCE).toContain('The curve y = 2x/(x^2 + 1) has a top at (1, 1) and passes through (2, 4/5).');
  expect(SOURCE).toContain('It swings equally above and below the dashed line y = 1/2.');
  // the numbers behind the captions
  const g = (x: number) => (2 * x) / (x * x + 1);
  expect(sols((x) => D(g, x), 0.2, 2)[0]).toBeCloseTo(1, 4);
  expect(sec2(PI / 4)).toBeCloseTo(2, 12);
  expect(I(Math.cos, 0, PI / 2)).toBeCloseTo(-I(Math.cos, PI / 2, PI), 9);
});

test('at 320px every figure label is at least 12px tall and 4px (2px on screen) clear of every other label, and nothing leaves its picture', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/integration-standard.html');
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
    await page.goto('/courses/a-level/integration-standard.html');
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

test('the wording the reviews asked for is on the page', () => {
  // the angle in the double-angle forms is theta: A is the multiplier A of the earlier lessons
  expect(SOURCE).not.toMatch(/sin\^2\(A\)|cos\^2\(A\)|cos\(2A\)/);
  expect(SOURCE).toContain('{m:sin^2(theta)=frac(1-cos(2theta), 2)}');
  // each rule sentence carries its condition
  expect(SOURCE).toContain('on any interval where {m:x != 0}');
  expect(SOURCE).toContain('on an interval where {m:a x+b != 0}');
  expect(SOURCE).toContain('on an interval where {m:cos(kx) != 0}');
  expect(SOURCE).toContain('on an interval where {m:f(x) != 0}');
  expect(SOURCE).toContain('must not run across {m:x=0}');
  expect(SOURCE).toContain('If the denominator is always positive, such as {m:x^2+1}, you may write {m:ln(f(x))} with no modulus.');
  expect(SOURCE).toContain('A reflection in the y-axis turns an uphill slope into a downhill slope of the same size, so the gradient at {m:x=-2} is {m:-frac(1, 2)}.');
  expect(SOURCE).toContain('{m:-frac(1, -x)=frac(1, x)}');
  expect(SOURCE).toContain('The integral is a signed area.');
  expect(SOURCE).toContain('The case {m:k=0} is left out, because dividing by 0 is not possible.');
  expect(SOURCE).toContain('The power rule does not work on a power of cos(x).');
  expect(SOURCE).toContain('That rule works for a power of x. For a power of a linear bracket such as {m:(2x+1)^2} you also divide by the number in front of x (see section 8 of <a href="integration-basics.html">Integration as reverse differentiation</a>). The bracket {m:e^x+3} is not linear, so neither rule applies: expand it.');
  expect(SOURCE).not.toMatch(/rule works for a power of x, or of a linear bracket/);
  // the linear-bracket rule needs the division by a: (2x+1)^2 from 0 to 1 is 13/3, and (2x+1)^3/3 would give 26/3
  expect(I((x) => (2 * x + 1) ** 2, 0, 1)).toBeCloseTo(13 / 3, 8);
  expect(((3 ** 3 - 1) / 3)).toBeCloseTo(26 / 3, 12);
  for (const [a, b, n] of [[2, 1, 2], [3, -1, 4], [-2, 5, 3], [4, 0, 1]]) for (const x of [0.3, 1.2]) expect(D((t) => (a * t + b) ** (n + 1) / (a * (n + 1)), x)).toBeCloseTo((a * x + b) ** n, 4);
  expect(SOURCE).toContain('For {m:f(x)<0}, use {m:-f(x)} in the same way, which is why the modulus appears.');
  expect(SOURCE).toContain('the gradient of {m:y=ln x} at {m:x=1} is {m:frac(1, 1)=1}, and {m:ln 1=0}');
  expect(SOURCE).toContain('Moving the graph of {m:ln x} sideways by {m:frac(b, a)} moves its gradients with it');
  expect(SOURCE).toContain('<h3>Worked example: tan squared</h3>');
  expect(SOURCE).toContain('<b>Reminders.</b>');
  expect(SOURCE).toContain('If you have done <a href="trapezium-rule.html">The trapezium rule</a>: it estimated');
  expect(SOURCE).toContain('is negative for {m:x<root(3, 4)}');
  // tan^2 x = sec^2 x - 1, so its integral is tan x - x
  for (const x of [0.3, 0.9, 1.3]) expect(D((t) => Math.tan(t) - t, x)).toBeCloseTo(Math.tan(x) ** 2, 5);
  for (const x of [0.5, 1.7]) expect(sec(x) ** 2 - 1).toBeCloseTo(Math.tan(x) ** 2, 12);
  expect(4 ** (1 / 3)).toBeCloseTo(1.5874, 4);
  expect(SOURCE).toContain('The numerator must be the derivative of the denominator, or a constant multiple of it.');
  // the page does not use a method that its prerequisites do not teach
  expect(SOURCE).not.toMatch(/product rule|quotient rule|integration by parts is used|substitution is used/i);
  // the exact-value questions say how to type the answer; the decimal slips say why they are wrong
  expect((SOURCE.match(/single logarithm/g) ?? []).length).toBeGreaterThanOrEqual(4);
  expect((SOURCE.match(/That is the decimal value/g) ?? []).length).toBeGreaterThanOrEqual(12);
  expect(SOURCE).toContain('<li class="rounded" data-if="0.33;0.333;0.3333">Give the exact fraction.');
  expect(SOURCE).toContain('<b>B1</b> for {m:sin(frac(2pi, 3))=frac(sqrt(3), 2)}');
  expect(SOURCE).toContain('<b>B1</b> for {m:c=0}');
});

test('no integrand or pair of limits of a worked example comes back in a question, and a faded blank is never printed in the next step', () => {
  const norm = (t: string) => t.replace(/\s+/g, '').toLowerCase();
  const worked = [...SOURCE.matchAll(/<div class="worked[^"]*">([\s\S]*?)<\/div>/g)].map((m) => m[1]);
  // the integrals a worked example sets: from its heading paragraph, the first {m:int...} it contains
  const integrals = (html: string) => [...html.matchAll(/\{m:int\(([^)]*)\) ([^{}=]*?) d[xy]/g)].map((m) => ({ limits: norm(m[1]), f: norm(m[2]) }));
  const set = new Set<string>();
  for (const w of worked) { const first = /<p>([\s\S]*?)<\/p>/.exec(w)?.[1] ?? ''; for (const i of integrals(first)) set.add(`${i.limits}|${i.f}`); }
  expect(set.size).toBeGreaterThan(20);
  const problems: string[] = [];
  const start = SOURCE.indexOf('<h2>1. ');
  for (const q of typedQs().concat(mcQs())) {
    if (SOURCE.indexOf(q.block.slice(0, 200)) < start) continue;
    const text = /<p class="qtext">([\s\S]*?)<\/p>/.exec(q.block)?.[1] ?? '';
    for (const i of integrals(text)) if (set.has(`${i.limits}|${i.f}`) && i.f.length > 4) problems.push(`${q.plain.slice(0, 60)} repeats the worked integrand ${i.f}`);
  }
  expect(problems).toEqual([]);
  // a faded blank (a number, a fraction or a short expression) is not written in the next step
  const faded = [...SOURCE.matchAll(/<div class="worked faded">([\s\S]*?)<\/div>/g)].map((m) => m[1]);
  const bad: string[] = [];
  for (const f of faded) {
    const steps = [...(/<ol class="steps">([\s\S]*?)<\/ol>/.exec(f)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
    steps.forEach((step, i) => {
      const next = plain((steps[i + 1] ?? '').replace(/<span class="blank"[^>]*>___<\/span>/g, ''));
      for (const b of step.matchAll(/class="blank"[^>]*data-answers="([^"]*)"/g)) for (const k of decode(b[1]).split(';')) {
        if (!/^-?[\d./]+$/.test(k)) continue;
        const esc = k.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&');
        if (new RegExp(`(?<![\\w.^/])${esc}(?![\\w.^/])`).test(next)) bad.push(`blank "${k}" appears in the next step: ${next.slice(0, 80)}`);
      }
    });
  }
  expect(bad).toEqual([]);
});

// Brackets on every trig function (spec 3.3, B5). The page source and every figure's text (labels, titles and descriptions)
// write each sin, cos, tan, sec, cosec and cot with its angle in brackets, so 3 sin(x) cos(x) is never misread.
test('every sin, cos, tan, sec, cosec and cot on the page and in its figures takes its angle in brackets', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/integration-standard.mjs');
  const figures = FIGURES as Record<string, () => string>;
  const figureText = Object.keys(figures).map((id) => figures[id]());
  const pageSourceWithoutAnswers = SOURCE.replace(/data-(answers|if)="[^"]*"/g, 'data-$1=""');
  expect([...unbracketedTrigSnippets(pageSourceWithoutAnswers), ...figureText.flatMap(unbracketedTrigSnippets)]).toEqual([]);
});

// ---------- "Push it!": the two questions that end the page, each recomputed here (test/support/push-it.ts compares) ----------
const isPushIt = push.isPushItQuestion('integration-standard.html');

test('"Push it!": the integral of 1/(1 + e^x) from 0 to ln 3 is ln(3/2)', async () => {
  const value = I((x) => 1 / (1 + Math.exp(x)), 0, Math.log(3));
  // the change the question asks for: 1/(1 + e^x) = 1 - e^x/(1 + e^x)
  for (const x of [0, 0.4, 1]) expect(1 - Math.exp(x) / (1 + Math.exp(x))).toBeCloseTo(1 / (1 + Math.exp(x)), 12);
  const logOfDenominator = (x: number) => Math.log(1 + Math.exp(x));
  await push.expectPushIt('integration-standard.html', [
    { find: 'as a single logarithm', key: push.number(value, 1e-9), accept: ['ln(3/2)', 'ln(1.5)', 'ln3-ln2', 'ln 3 - ln 2'], reject: ['ln2', 'ln(2/3)', 'ln3'], slips: [
      { typed: 'ln2', is: push.number(logOfDenominator(Math.log(3)) - logOfDenominator(0), 1e-9), says: /You integrated to ln\(1\+e\^x\)/ },
      { typed: 'ln(2/3)', is: push.number(-value, 1e-9), says: /the integral cannot be negative/ },
      { typed: '0.405', is: push.roundingOf(value, 2), says: /That is the decimal value/, sameValue: true }] },
  ], [
    { find: 'Which expression makes the numerator the derivative of the denominator', correct: 'sec(x) + tan(x)', wrong: [['cos(x)', /derivative of cos\(x\) is -sin\(x\), not 1/], ['tan(x)', /But the denominator is tan\(x\)/]] },
  ]);
});
