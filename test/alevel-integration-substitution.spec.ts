import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { unbracketedTrigSnippets } from './support/trig-brackets';
import * as push from './support/push-it';

// Checks for the Integration by substitution page that a general test cannot make:
//   - every typed key is RECOMPUTED here from the question's own integrand or equation: an indefinite integral is right when ITS
//     derivative (found numerically) is the integrand; a definite integral is found by numerical integration; an expression is
//     compared at several values of its letter. Nothing is retyped from the page;
//   - every wrong-answer value is recomputed from the slip its message names, and the message is checked for that slip;
//   - the shared checker compares typed algebra only in "exact" mode, so every key with a number-and-logarithm form is "value" mode and
//     lists its forms in full; plausible WRONG forms are tried and every one must be refused;
//   - every multiple-choice key is decided from the maths, and every blank in a "Now you finish it" box is recomputed;
//   - every worked example is recomputed (the stated antiderivative is differentiated; each definite value is integrated);
//   - every figure is read back from its code: each curve, each shaded region (by its area), each marked point.
const ROOT = join(__dirname, '..');
const SOURCE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'integration-substitution.html'), 'utf8');
const PI = Math.PI;
const E = Math.E;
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

// ---------- reading the page ----------
const ENTITIES: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"', minus: '-', ldquo: '"', rdquo: '"', rsquo: "'", nbsp: ' ', times: '*', divide: '/', hellip: '...', middot: '.', radic: 'sqrt', sup2: '^2', sup3: '^3' };
const decode = (t: string) => t.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&([a-z0-9]+);/gi, (m, n) => ENTITIES[n] ?? m);
const plain = (h: string) => decode(h.replace(/\{m:([^}]*)\}/g, (_, t: string) => t.replace(/</g, '&lt;')).replace(/<[^>]+>/g, '').replace(/\{m:/g, '').replace(/\}/g, '')).replace(/\s+/g, ' ').trim();

/**
 * The value of a typed expression such as (x^2+3)^5/5+c, -cos^5(x)/5+c, 2ln(1+sin(x))+c or (1/3)ln4 at v, where the letter is
 * `letter` (x or u). The letter c counts as 0. Functions: ln, sin, cos, tan, sqrt, abs. e is 2.718..., pi is 3.14...
 */
function ev(src: string, v = 0, letter = 'x'): number {
  let bars = 0;
  const s = decode(src).toLowerCase().replace(/\s+/g, '').replace(/root(\d)/g, 'sqrt($1)').replace(/^(y|dy\/dx)=/, '').replace(/\|/g, () => { bars += 1; return bars % 2 ? '(abs(' : '))'; });
  let i = 0;
  const peek = () => s[i];
  const FN: Record<string, (t: number) => number> = { ln, abs: Math.abs, sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt };
  const number = (): number => { const m = /^\d*\.?\d+/.exec(s.slice(i)); if (!m) throw new Error(`cannot read "${src}" at ${i}`); i += m[0].length; return Number(m[0]); };
  const expo = (): number => {
    if (peek() === '(') { i += 1; const t = expr(); i += 1; return t; }
    if (peek() === '-') { i += 1; return -expo(); }
    return number();
  };
  const primary = (): number => {
    if (peek() === '(') { i += 1; const t = expr(); if (peek() !== ')') throw new Error(`bracket in "${src}"`); i += 1; return t; }
    if (/[\d.]/.test(peek() ?? '')) return number();
    const m = /^(sqrt|sin|cos|tan|ln|abs|pi|e|c|x|u)/.exec(s.slice(i));
    if (!m) throw new Error(`cannot read "${src}" at ${i}: ${s.slice(i)}`);
    i += m[0].length;
    const name = m[0];
    if (name === letter) return v;
    if (name === 'c') return 0;
    if (name === 'pi') return PI;
    if (name === 'e') return E;
    if (!FN[name]) throw new Error(`unknown letter ${name} in "${src}"`);
    let power = 1;
    if (peek() === '^') { i += 1; power = expo(); } // cos^5(x) means (cos x)^5
    let arg: number;
    if (peek() === '(') { i += 1; arg = expr(); i += 1; } else {
      const a = /^(\d*\.?\d*)(x|u)?/.exec(s.slice(i))!;
      if (!a[0]) throw new Error(`no argument in "${src}"`);
      i += a[0].length;
      arg = a[2] ? Number(a[1] || 1) * v : Number(a[1]);
    }
    return FN[name](arg) ** power;
  };
  const power = (): number => { const b = primary(); if (peek() === '^') { i += 1; return b ** expo(); } return b; };
  const unary = (): number => { if (peek() === '-') { i += 1; return -unary(); } if (peek() === '+') { i += 1; return unary(); } return power(); };
  const term = (): number => {
    let t = unary();
    for (;;) {
      const c = peek();
      if (c === '*') { i += 1; t *= unary(); } else if (c === '/') { i += 1; t /= unary(); } else if (c !== undefined && /[\d.(a-z]/.test(c)) t *= unary(); else return t;
    }
  };
  function expr(): number {
    let t = term();
    while (peek() === '+' || peek() === '-') { const o = s[i]; i += 1; const r = term(); t = o === '+' ? t + r : t - r; }
    return t;
  }
  const out = expr();
  if (i !== s.length) throw new Error(`trailing text in "${src}" at ${i}`);
  return out;
}
const fnOf = (src: string, letter = 'x'): Fn => (v) => ev(src, v, letter);
const val = (raw: string) => ev(raw);

type Wrong = { values: string[]; text: string; claimed: boolean };
type Question = { plain: string; mode: string; type: string; answers: string[]; wrongs: Wrong[]; hints: string[]; block: string; solution: string };
function questions(): Question[] {
  return SOURCE.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"')).map((block) => {
    const attrs = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
    const answers = decode(/data-answers="([^"]*)"/.exec(attrs)?.[1] ?? '').split(';').map((x) => x.trim()).filter(Boolean);
    const wrongList = /<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '';
    const wrongs = [...wrongList.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ values: decode(m[1]).split(';').map((x) => x.trim()).filter(Boolean), text: m[2], claimed: false }));
    const hints = [...(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1]));
    return { plain: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''), mode: /data-mode="([^"]*)"/.exec(attrs)?.[1] ?? 'value', type: /data-type="([^"]*)"/.exec(attrs)?.[1] ?? '', answers, wrongs, hints, block, solution: plain(/<div class="solution">([\s\S]*?)<\/div>\s*<\/div>/.exec(block)?.[1] ?? '') };
  });
}
const typedQs = () => questions().filter((q) => q.type !== 'mc');
const mcQs = () => questions().filter((q) => q.type === 'mc').map((q) => {
  const options = [...q.block.matchAll(/<li( data-correct| data-why="[^"]*")?>([\s\S]*?)<\/li>/g)].filter((m) => m[1]).map((m) => ({ correct: m[1].trim() === 'data-correct', text: plain(m[2]), why: /data-why="([^"]*)"/.exec(m[1])?.[1] ?? '' }));
  return { ...q, options };
});

// ---------- the recomputed cases ----------
type Slip = { typed: string; g?: Fn; calc?: number; says: RegExp };
type Case =
  | { kind: 'anti'; find: string; f: Fn; xs: number[]; slips: Slip[] }
  | { kind: 'fn'; find: string; target: Fn; xs: number[]; letter?: string; slips: Slip[] }
  | { kind: 'num'; find: string; answer: number; slips: Slip[] };

const pw = (b: number, n: number) => b ** n;
const CASES: Case[] = [
  // ----- warm-up -----
  { kind: 'fn', find: 'Differentiate y=(x^2+1)^4.', target: (x) => 8 * x * pw(x * x + 1, 3), xs: [0.3, 1, 1.7], slips: [
    { typed: '4(x^2+1)^3', g: (x) => 4 * pw(x * x + 1, 3), says: /left out the derivative of the inside/ },
    { typed: '4x(x^2+1)^3', g: (x) => 4 * x * pw(x * x + 1, 3), says: /2x, not/ },
  ] },
  { kind: 'anti', find: 'Find int() (3x+1)^5 dx', f: (x) => pw(3 * x + 1, 5), xs: [0, 0.5, 1], slips: [
    { typed: '(3x+1)^6/6+c', g: (x) => pw(3 * x + 1, 6) / 6, says: /did not divide by 3/ },
    { typed: '(3x+1)^6/2+c', g: (x) => pw(3 * x + 1, 6) / 2, says: /multiplied by 3/ },
  ] },
  { kind: 'anti', find: 'Find int() frac(2x, x^2+4) dx', f: (x) => (2 * x) / (x * x + 4), xs: [0, 1, 2.5], slips: [
    { typed: '(1/2)ln(x^2+4)+c', g: (x) => 0.5 * ln(x * x + 4), says: /divided by 2/ },
    { typed: '2ln(x^2+4)+c', g: (x) => 2 * ln(x * x + 4), says: /multiplied by 2/ },
  ] },
  { kind: 'anti', find: 'Find int() cos(3x) dx', f: (x) => Math.cos(3 * x), xs: [0, 0.4, 1], slips: [
    { typed: '3sin(3x)+c', g: (x) => 3 * Math.sin(3 * x), says: /multiplied by 3/ },
    { typed: '-(1/3)sin(3x)+c', g: (x) => -Math.sin(3 * x) / 3, says: /minus sign/ },
  ] },
  { kind: 'num', find: 'Find the value of int(0, 2) 3x^2 dx', answer: I((x) => 3 * x * x, 0, 2), slips: [{ typed: '12', calc: 3 * 4, says: /put the limit 2 into/ }] },
  // ----- lesson 1 -----
  { kind: 'anti', find: 'Find int() 2x(x^2+3)^4 dx', f: (x) => 2 * x * pw(x * x + 3, 4), xs: [0, 0.7, 1.5], slips: [
    { typed: '8x(x^2+3)^3+c', g: (x) => 8 * x * pw(x * x + 3, 3), says: /differentiated/ },
    { typed: '(x^2+3)^5+c', g: (x) => pw(x * x + 3, 5), says: /did not divide by the new power 5/ },
  ] },
  { kind: 'anti', find: 'Find int() x(x^2+3)^4 dx', f: (x) => x * pw(x * x + 3, 4), xs: [0, 0.7, 1.5], slips: [
    { typed: '(x^2+3)^5/5+c', g: (x) => pw(x * x + 3, 5) / 5, says: /did not allow for the front/ },
    { typed: '2(x^2+3)^5/5+c', g: (x) => (2 * pw(x * x + 3, 5)) / 5, says: /doubled instead of halving/ },
  ] },
  { kind: 'anti', find: 'Find int() 12x^2(x^3-1)^3 dx', f: (x) => 12 * x * x * pw(x ** 3 - 1, 3), xs: [0, 0.7, 1.5], slips: [
    { typed: '(x^3-1)^4/4+c', g: (x) => pw(x ** 3 - 1, 4) / 4, says: /left out the factor 4/ },
    { typed: '4(x^3-1)^4+c', g: (x) => 4 * pw(x ** 3 - 1, 4), says: /did not divide by the new power 4/ },
  ] },
  { kind: 'num', find: 'Find the value of int(0, 1) 6x^2(x^3+1)^2 dx', answer: I((x) => 6 * x * x * pw(x ** 3 + 1, 2), 0, 1), slips: [
    { typed: '7/3', calc: I((x) => 3 * x * x * pw(x ** 3 + 1, 2), 0, 1), says: /left out the factor 2/ },
    { typed: '16/3', calc: (2 * 8) / 3, says: /only the upper limit/ },
  ] },
  // ----- lesson 2 -----
  { kind: 'anti', find: 'Find int() x^2 e^(x^3) dx', f: (x) => x * x * Math.exp(x ** 3), xs: [0, 0.5, 1], slips: [
    { typed: 'e^(x^3)+c', g: (x) => Math.exp(x ** 3), says: /left out the factor/ },
    { typed: '3e^(x^3)+c', g: (x) => 3 * Math.exp(x ** 3), says: /multiplied by 3/ },
  ] },
  { kind: 'anti', find: 'Find int() sin(x) cos^4(x) dx', f: (x) => Math.sin(x) * pw(Math.cos(x), 4), xs: [0.2, 1, 2], slips: [
    { typed: 'cos^5(x)/5+c', g: (x) => pw(Math.cos(x), 5) / 5, says: /lost the minus sign/ },
    { typed: '-cos^4(x)/4+c', g: (x) => -pw(Math.cos(x), 4) / 4, says: /wrong power/ },
  ] },
  { kind: 'anti', find: 'Find int() 5x^2 sqrt(x^3+4) dx', f: (x) => 5 * x * x * Math.sqrt(x ** 3 + 4), xs: [0, 0.8, 2], slips: [
    { typed: '(10/3)(x^3+4)^(3/2)+c', g: (x) => (10 / 3) * (x ** 3 + 4) ** 1.5, says: /did not divide by 3/ },
    { typed: '(5/3)(x^3+4)^(3/2)+c', g: (x) => (5 / 3) * (x ** 3 + 4) ** 1.5, says: /did not integrate the power/ },
  ] },
  // ----- lesson 3 -----
  { kind: 'anti', find: 'Find int() x(x+2)^3 dx, with u=x+2', f: (x) => x * pw(x + 2, 3), xs: [0, 0.5, 2], slips: [
    { typed: '(x+2)^5/5+(x+2)^4/2+c', g: (x) => pw(x + 2, 5) / 5 + pw(x + 2, 4) / 2, says: /took x=u\+2/ },
    { typed: '(x+2)^5/5-(x+2)^4/4+c', g: (x) => pw(x + 2, 5) / 5 - pw(x + 2, 4) / 4, says: /left out the 2/ },
  ] },
  { kind: 'anti', find: 'Find int() x sqrt(x-1) dx', f: (x) => x * Math.sqrt(x - 1), xs: [1.5, 2, 3.2], slips: [
    { typed: '(2/5)(x-1)^(5/2)-(2/3)(x-1)^(3/2)+c', g: (x) => 0.4 * (x - 1) ** 2.5 - (2 / 3) * (x - 1) ** 1.5, says: /took x=u-1/ },
    { typed: '(2/3)(x-1)^(3/2)+c', g: (x) => (2 / 3) * (x - 1) ** 1.5, says: /replaced the front x by 1/ },
  ] },
  { kind: 'anti', find: 'Find int() frac(2x, sqrt(x+4)) dx', f: (x) => (2 * x) / Math.sqrt(x + 4), xs: [0, 1, 3], slips: [
    { typed: '(2/3)(x+4)^(3/2)-8(x+4)^(1/2)+c', g: (x) => (2 / 3) * (x + 4) ** 1.5 - 8 * (x + 4) ** 0.5, says: /left out the factor 2/ },
    { typed: '(4/3)(x+4)^(3/2)+16(x+4)^(1/2)+c', g: (x) => (4 / 3) * (x + 4) ** 1.5 + 16 * (x + 4) ** 0.5, says: /lost a minus sign/ },
  ] },
  // ----- lesson 4 -----
  { kind: 'num', find: 'Find the value of int(1, 2) x(x^2-1)^3 dx', answer: I((x) => x * pw(x * x - 1, 3), 1, 2), slips: [
    { typed: '15/8', calc: 0.5 * (pw(2, 4) - 1) / 4, says: /did not change the limits/ },
    { typed: '81/4', calc: 81 / 4, says: /left out the factor/ },
  ] },
  { kind: 'num', find: 'Find the value of int(0, pi/2) cos(x) sin^2(x) dx', answer: I((x) => Math.cos(x) * Math.sin(x) ** 2, 0, PI / 2), slips: [
    { typed: 'pi^3/24', calc: pw(PI / 2, 3) / 3, says: /did not change the limits/ },
  ] },
  { kind: 'num', find: 'Find the exact value of int(0, 3) frac(x^2, x^3+9) dx', answer: I((x) => (x * x) / (x ** 3 + 9), 0, 3), slips: [
    { typed: 'ln4', calc: ln(4), says: /left out the factor/ },
    { typed: '(1/3)ln27', calc: ln(36 - 9) / 3, says: /subtracted the numbers/ },
  ] },
  { kind: 'num', find: 'Find the value of int(0, 3) x sqrt(x+1) dx', answer: I((x) => x * Math.sqrt(x + 1), 0, 3), slips: [
    { typed: '112/15', calc: 0.4 * pw(4, 2.5) - (2 / 3) * pw(4, 1.5), says: /only the upper limit/ },
  ] },
  // ----- lesson 5 -----
  { kind: 'anti', find: 'Find int() frac(e^(2x), e^(2x)+1) dx', f: (x) => Math.exp(2 * x) / (Math.exp(2 * x) + 1), xs: [0, 0.4, 1], slips: [
    { typed: 'ln(e^(2x)+1)+c', g: (x) => ln(Math.exp(2 * x) + 1), says: /left out the factor/ },
  ] },
  { kind: 'anti', find: 'Find int() frac((ln(x))^2, x) dx', f: (x) => ln(x) ** 2 / x, xs: [1.5, 2, 4], slips: [
    { typed: '(ln(x))^3+c', g: (x) => ln(x) ** 3, says: /did not divide by the new power 3/ },
    { typed: '(ln(x))^3/(3x)+c', g: (x) => ln(x) ** 3 / (3 * x), says: /changed back wrongly/ },
  ] },
  { kind: 'num', find: 'Find the exact value of int(1, e) frac(ln(x), x) dx', answer: I((x) => ln(x) / x, 1, E), slips: [{ typed: '(e^2-1)/2', calc: (E * E - 1) / 2, says: /did not change the limits/ }] },
  { kind: 'num', find: 'Use u=1+sqrt(x) to find the exact value of int(0, 1)', answer: I((x) => 1 / (1 + Math.sqrt(x)), 0, 1), slips: [
    { typed: 'ln2', calc: ln(2), says: /wrote dx as du/ },
    { typed: '2+2ln2', calc: 2 + 2 * ln(2), says: /lost a minus sign/ },
  ] },
  // ----- flip it -----
  { kind: 'fn', find: 'find f(x). Type it like x(x^2+1)^2', target: (x) => x * Math.sqrt(x * x + 4), xs: [0, 1, 2.4], slips: [
    { typed: '(1/2)sqrt(x^2+4)', g: (x) => 0.5 * Math.sqrt(x * x + 4), says: /left out the derivative of the inside/ },
    { typed: '3x*sqrt(x^2+4)', g: (x) => 3 * x * Math.sqrt(x * x + 4), says: /left out the factor/ },
  ] },
  { kind: 'num', find: "find the value of F'(1)", answer: D((x) => pw(x * x + 1, 4) / 8, 1), slips: [
    { typed: '4', calc: 0.5 * 8, says: /left out the derivative of the inside/ },
    { typed: '64', calc: 4 * 8 * 2, says: /did not divide by 8/ },
  ] },
  // ----- mixed review -----
  { kind: 'anti', find: 'Find int() 4x(x^2+5)^3 dx', f: (x) => 4 * x * pw(x * x + 5, 3), xs: [0, 0.8, 2], slips: [
    { typed: '(x^2+5)^4/4+c', g: (x) => pw(x * x + 5, 4) / 4, says: /left out the factor 2/ },
    { typed: '(x^2+5)^4/8+c', g: (x) => pw(x * x + 5, 4) / 8, says: /halved/ },
  ] },
  { kind: 'num', find: 'Find the exact value of int(0, 1) frac(x^2, x^3+1) dx', answer: I((x) => (x * x) / (x ** 3 + 1), 0, 1), slips: [{ typed: 'ln2', calc: ln(2), says: /left out the factor/ }] },
  { kind: 'anti', find: 'Find int() frac(2cos(x), 1+sin(x)) dx', f: (x) => (2 * Math.cos(x)) / (1 + Math.sin(x)), xs: [-1, 0, 0.7], slips: [
    { typed: 'ln(1+sin(x))+c', g: (x) => ln(1 + Math.sin(x)), says: /left out the factor 2/ },
  ] },
  { kind: 'num', find: 'Find the value of int(1, 5) x sqrt(2x-1) dx', answer: I((x) => x * Math.sqrt(2 * x - 1), 1, 5), slips: [{ typed: '856/15', calc: 2 * I((x) => x * Math.sqrt(2 * x - 1), 1, 5), says: /left out the factor/ }] },
  // ----- exam style -----
  { kind: 'num', find: 'y=frac(x, sqrt(2x+1)), for x>=0', answer: I((x) => x / Math.sqrt(2 * x + 1), 0, 4), slips: [{ typed: '20/3', calc: 2 * I((x) => x / Math.sqrt(2 * x + 1), 0, 4), says: /one of the two factors/ }] },
  { kind: 'num', find: 'Find the gradient of the curve C in part (a)', answer: D((x) => x / Math.sqrt(2 * x + 1), 4), slips: [
    { typed: '1/3', calc: 1 / Math.sqrt(9), says: /second term/ },
    { typed: '13/27', calc: 1 / 3 + 4 / 27, says: /lost a minus sign/ },
  ] },
  { kind: 'num', find: 'y=frac(6x, 3x^2+1), for x>=0', answer: I((x) => (6 * x) / (3 * x * x + 1), 0, 2), slips: [{ typed: 'ln12', calc: ln(13 - 1), says: /subtracted the numbers/ }] },
  { kind: 'num', find: 'Given that int(0, a) frac(6x, 3x^2+1) dx=ln 7', answer: bisect((a) => I((x) => (6 * x) / (3 * x * x + 1), 0, a, 4000) - ln(7), 0.1, 5), slips: [{ typed: '2', calc: 2, says: /found a\^2/ }] },
  { kind: 'fn', find: 'to write frac(x, sqrt(x-2)) in terms of u', letter: 'u', target: (u) => (u + 2) / Math.sqrt(u), xs: [1, 2.5, 4], slips: [{ typed: '(u-2)/sqrt(u)', g: (u) => (u - 2) / Math.sqrt(u), says: /took x=u-2/ }] },
  { kind: 'num', find: 'Hence find the exact value of int(3, 6) frac(x, sqrt(x-2)) dx', answer: I((x) => x / Math.sqrt(x - 2), 3, 6), slips: [{ typed: '40/3', calc: (2 / 3) * 8 + 8, says: /only the upper limit/ }] },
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
    if (c.kind === 'num') {
      if (!Number.isFinite(c.answer)) problems.push(`${c.find}: the recomputed answer is not a number`);
      for (const k of q.answers) if (!close(val(k), c.answer, 1e-6)) problems.push(`${c.find}: key "${k}" is ${val(k)} but the recomputed answer is ${c.answer}`);
    } else {
      const letter = c.kind === 'fn' ? c.letter ?? 'x' : 'x';
      const target: Fn = c.kind === 'anti' ? c.f : c.target;
      for (const k of q.answers) {
        if (c.kind === 'anti') {
          if (!/\+c$/.test(k)) problems.push(`${c.find}: key "${k}" must end + c`);
          for (const x of c.xs) if (!close(D(fnOf(k), x), target(x), 1e-5)) problems.push(`${c.find}: the derivative of key "${k}" is ${D(fnOf(k), x)} at x=${x}, expected ${target(x)}`);
        } else for (const x of c.xs) if (!close(ev(k, x, letter), target(x), 1e-6)) problems.push(`${c.find}: key "${k}" is ${ev(k, x, letter)} at ${letter}=${x}, expected ${target(x)}`);
      }
    }
    for (const s of c.slips) {
      const li = q.wrongs.find((w) => matches(s.typed, w.values, q.mode));
      if (!li) { problems.push(`${c.find}: no wrong-answer entry accepts the slip "${s.typed}"`); continue; }
      li.claimed = true;
      if (!s.says.test(plain(li.text))) problems.push(`${c.find}: the message for "${s.typed}" does not name the slip ${s.says}: ${plain(li.text).slice(0, 120)}`);
      if (matches(s.typed, q.answers, q.mode)) problems.push(`${c.find}: the slip "${s.typed}" is also a right answer`);
      if (c.kind === 'num') {
        const calc = s.calc as number;
        if (close(val(s.typed), c.answer, 1e-3)) problems.push(`${c.find}: the slip "${s.typed}" has the same value as the key`);
        if (!close(val(s.typed), calc, 6e-3)) problems.push(`${c.find}: the slip "${s.typed}" is not what its working gives, ${calc}`);
        for (const v of li.values) if (!close(val(v), calc, 6e-3)) problems.push(`${c.find}: "${v}" is listed with the slip but is not ${calc}`);
      } else {
        const letter = c.kind === 'fn' ? c.letter ?? 'x' : 'x';
        const g = s.g as Fn;
        const xs = c.xs;
        for (const v of li.values) for (const x of xs) if (!close(ev(v, x, letter), g(x), 1e-6)) problems.push(`${c.find}: "${v}" is listed with the slip "${s.typed}" but is ${ev(v, x, letter)} at ${letter}=${x}, not ${g(x)}`);
        // a slip must differ from the key (in the derivative, for an integral)
        const target: Fn = c.kind === 'anti' ? c.f : c.target;
        const same = xs.every((x) => close(c.kind === 'anti' ? D(fnOf(s.typed), x) : ev(s.typed, x, letter), target(x), 1e-4));
        if (same) problems.push(`${c.find}: the slip "${s.typed}" equals the key`);
      }
    }
    // an indefinite integral also has the "left out + c" entry, listing the key without + c
    if (c.kind === 'anti') {
      const noC = q.wrongs.find((w) => /left out \+ c/.test(plain(w.text)));
      if (!noC) problems.push(`${c.find}: no "left out + c" entry`);
      else {
        noC.claimed = true;
        for (const v of noC.values) {
          if (/\+c$/.test(v)) problems.push(`${c.find}: the left-out + c entry lists "${v}", which has + c`);
          for (const x of c.xs) if (!close(D(fnOf(v), x), c.f(x), 1e-5)) problems.push(`${c.find}: the left-out + c entry "${v}" should be an antiderivative apart from the constant`);
          if (matches(v, q.answers, q.mode)) problems.push(`${c.find}: "${v}" without + c is accepted as right`);
        }
        if (noC.values.length !== q.answers.length) problems.push(`${c.find}: the left-out + c entry lists ${noC.values.length} forms but the key has ${q.answers.length}`);
      }
    }
    for (const w of q.wrongs) if (!w.claimed) problems.push(`${c.find}: wrong-answer entry "${w.values.slice(0, 2).join(' | ')}" has no recomputed slip`);
  }
  // the typed "Push it!" questions are recomputed in their own test at the end of this file
  for (const q of qs) if (!checked.has(q) && !isPushIt(q.block)) problems.push(`no recomputed key for: ${q.plain.slice(0, 70)}`);
  expect(CASES.length).toBe(typedQs().filter((q) => !isPushIt(q.block)).length);
  expect(questions().length).toBe(47); // 45 and the two "Push it!" questions
  expect(problems).toEqual([]);
});

test('no hint gives the answer, and a "Type it like" example is never the key', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const problems: string[] = [];
  for (const q of typedQs()) {
    for (const key of q.answers) {
      const squash = (t: string) => t.replace(/\s+/g, '');
      if (key.length >= 4) for (const h of q.hints) if (squash(h).includes(squash(key))) problems.push(`${q.plain.slice(0, 50)}: a hint contains the key "${key}"`);
    }
    const like = /Type it like (.*?)\.(?:\s|$)/.exec(q.plain);
    if (like && matches(like[1], q.answers, q.mode)) problems.push(`${q.plain.slice(0, 50)}: the "Type it like" example "${like[1]}" is a right answer`);
  }
  expect(problems).toEqual([]);
});

// ---------- multiple choice: the key is decided from the maths ----------
type McCase = { find: string; correct: RegExp; verify: () => boolean };
const MC_CASES: McCase[] = [
  // "Push it!": the integral is positive (it is pi/2), and u = 1/x has no value at x = 0, which is between the limits
  { find: 'Noor puts u=frac(1, x)', correct: /1\/x has no value at x = 0, inside the range/, verify: () => close(I((x) => 1 / (1 + x * x), -1, 1), Math.PI / 2, 1e-9) && !Number.isFinite(1 / 0) && -1 < 0 && 0 < 1
    && [0.5, 2].every((x) => close(D((t) => 1 / t, x), -1 / (x * x), 1e-6)) && 1 / -1 === -1 && 1 / 1 === 1 },
  { find: 'Which is the derivative of ln(x^2+1)', correct: /^2x\/\(x\^2 \+ 1\)$/, verify: () => [0.5, 1, 2].every((x) => close(D((t) => ln(t * t + 1), x), (2 * x) / (x * x + 1), 1e-6)) },
  // front / derivative of the inside is a constant only for the first option
  { find: 'Which of these can you integrate by the reverse chain rule', correct: /3x\^2 \(x\^3 \+ 2\)\^5/, verify: () => {
    const constant = (front: Fn, inside: Fn) => { const r = [0.5, 1, 2, 3].map((x) => front(x) / D(inside, x)); return r.every((v) => close(v, r[0], 1e-6)); };
    return constant((x) => 3 * x * x, (x) => x ** 3 + 2) && !constant((x) => x * x, (x) => x * x + 2) && !constant((x) => 3 * x, (x) => x ** 3 + 2);
  } },
  // with u = x^3 + 1, the top x^2 is a constant multiple of du/dx; with u = x^2 or u = x it is not (or nothing is simplified)
  { find: 'Which substitution makes', correct: /^u = x\^3 \+ 1$/, verify: () => {
    const constant = (front: Fn, inside: Fn) => { const r = [0.5, 1, 2, 3].map((x) => front(x) / D(inside, x)); return r.every((v) => close(v, r[0], 1e-6)); };
    return constant((x) => x * x, (x) => x ** 3 + 1) && !constant((x) => x * x, (x) => x * x);
  } },
  { find: 'what replaces the x in front', correct: /^u - 1$/, verify: () => { const x = 3; const u = x + 1; return u - 1 === x && u + 1 !== x; } },
  { find: 'what are the limits in u', correct: /from 2 to 10/, verify: () => { const g = (x: number) => x * x + 1; return g(1) === 2 && g(3) === 10 && g(1) !== 1 && g(3) !== 9; } },
  { find: 'cannot be done by a substitution', correct: /x e\^x/, verify: () => {
    const constant = (front: Fn, inside: Fn) => { const r = [0.5, 1, 2, 3].map((x) => front(x) / D(inside, x)); return r.every((v) => close(v, r[0], 1e-6)); };
    // the integrand with the inside's derivative divided out must be a function of the inside alone: x e^(x^2) has front x = (1/2)(2x); e^x/(e^x+1) has front e^x = (e^x)'; x e^x has a leftover x
    return constant((x) => x, (x) => x * x) && constant((x) => Math.exp(x), (x) => Math.exp(x) + 1) && !constant((x) => x, (x) => Math.exp(x));
  } },
  { find: 'Which integral has the answer ln(x^2+5)+c', correct: /2x\/\(x\^2 \+ 5\)/, verify: () => [0, 1, 2].every((x) => close(D((t) => ln(t * t + 5), x), (2 * x) / (x * x + 5), 1e-6)) },
  { find: 'int(0, 1) x(x^2+1)^3 dx=frac(1, 2) int(0, 1) u^3 du=frac(1, 8)', correct: /did not change the limits.*15\/8/, verify: () => close(I((x) => x * pw(x * x + 1, 3), 0, 1), 15 / 8, 1e-9) && close(0.5 * I((u) => u ** 3, 0, 1), 1 / 8, 1e-9) },
  { find: 'int() x(3x^2+1)^2 dx=int() u^2 du', correct: /\(3x\^2 \+ 1\)\^3 \/ 18/, verify: () => [0, 0.5, 1.2].every((x) => close(D((t) => pw(3 * t * t + 1, 3) / 18, x), x * pw(3 * x * x + 1, 2), 1e-5)) },
  { find: 'int() x sqrt(x+1) dx=int() x u^(1/2) du', correct: /Write x as u - 1/, verify: () => [0.5, 1, 2].every((x) => close(D((t) => 0.4 * (t + 1) ** 2.5 - (2 / 3) * (t + 1) ** 1.5, x), x * Math.sqrt(x + 1), 1e-5)) },
];

test('multiple-choice keys: each correct option is the one the maths gives, and each reason quotes right facts', () => {
  const mcs = mcQs();
  expect(mcs.length).toBe(MC_CASES.length);
  const problems: string[] = [];
  for (const c of MC_CASES) {
    const found = mcs.filter((q) => q.plain.includes(c.find));
    if (found.length !== 1) { problems.push(`"${c.find}" matches ${found.length} multiple-choice questions`); continue; }
    const q = found[0];
    const right = q.options.filter((o) => o.correct);
    if (right.length !== 1) problems.push(`${c.find}: ${right.length} correct options`);
    else if (!c.correct.test(right[0].text)) problems.push(`${c.find}: the correct option is "${right[0].text}", expected ${c.correct}`);
    if (q.options.length !== 3) problems.push(`${c.find}: ${q.options.length} options`);
    if (!c.verify()) problems.push(`${c.find}: the maths check failed`);
  }
  // facts quoted in reasons
  const why = (find: string, needle: RegExp) => { const q = mcs.find((m) => m.plain.includes(find))!; expect(q.options.some((o) => needle.test(o.why)), `${find}: ${needle}`).toBe(true); };
  why('what are the limits in u', /x = 1 gives 2, and x = 3 gives 10/);
  why('what replaces the x in front', /x = u - 1/);
  expect(1 ** 2 + 1).toBe(2);
  expect(3 ** 2 + 1).toBe(10);
  expect(problems).toEqual([]);
});

// ---------- worked examples ----------
test('every integral a worked example states is the one whose derivative is the integrand, and the page states it', () => {
  const plainPage = SOURCE;
  type W = { f: Fn; F: Fn; xs: number[]; says: string };
  const list: W[] = [
    { f: (x) => 2 * x * pw(x * x + 1, 3), F: (x) => pw(x * x + 1, 4) / 4, xs: [0, 0.5, 1.4], says: 'frac((x^2+1)^4, 4)+c' },
    { f: (x) => x * pw(x * x + 1, 3), F: (x) => pw(x * x + 1, 4) / 8, xs: [0, 0.5, 1.4], says: 'frac((x^2+1)^4, 8)+c' },
    { f: (x) => 6 * x * x * pw(x ** 3 - 2, 4), F: (x) => (2 * pw(x ** 3 - 2, 5)) / 5, xs: [0, 0.5, 1.4], says: 'frac(2(x^3-2)^5, 5)+c' },
    { f: (x) => x * pw(x * x + 5, 2), F: (x) => pw(x * x + 5, 3) / 6, xs: [0, 0.5, 1.4], says: 'frac((x^2+5)^3, 6)+c' },
    { f: (x) => x * Math.exp(x * x), F: (x) => 0.5 * Math.exp(x * x), xs: [0, 0.5, 1.4], says: 'frac(1, 2) e^(x^2)+c' },
    { f: (x) => Math.cos(x) * Math.sin(x) ** 3, F: (x) => Math.sin(x) ** 4 / 4, xs: [0.2, 0.9, 1.4], says: 'frac(sin^4(x), 4)+c' },
    { f: (x) => x * x * Math.sqrt(x ** 3 + 1), F: (x) => (2 / 9) * (x ** 3 + 1) ** 1.5, xs: [0, 0.5, 1.4], says: 'frac(2, 9)(x^3+1)^(3/2)+c' },
    { f: (x) => 4 * x * pw(2 * x * x + 1, 3), F: (x) => pw(2 * x * x + 1, 4) / 4, xs: [0, 0.5, 1.4], says: 'frac((2x^2+1)^4, 4)+c' },
    { f: (x) => x * Math.sqrt(x + 1), F: (x) => 0.4 * (x + 1) ** 2.5 - (2 / 3) * (x + 1) ** 1.5, xs: [0, 0.5, 2], says: 'frac(2, 5)(x+1)^(5/2)-frac(2, 3)(x+1)^(3/2)+c' },
    { f: (x) => x * pw(x + 3, 4), F: (x) => pw(x + 3, 6) / 6 - (3 * pw(x + 3, 5)) / 5, xs: [0, 0.5, 2], says: 'frac((x+3)^6, 6)-frac(3(x+3)^5, 5)+c' },
    { f: (x) => x / Math.sqrt(2 * x + 1), F: (x) => (1 / 6) * (2 * x + 1) ** 1.5 - 0.5 * (2 * x + 1) ** 0.5, xs: [0, 0.5, 2], says: 'frac(1, 6)(2x+1)^(3/2)-frac(1, 2)(2x+1)^(1/2)+c' },
    { f: (x) => x * pw(x + 2, 3), F: (x) => pw(x + 2, 5) / 5 - pw(x + 2, 4) / 2, xs: [0, 0.5, 2], says: 'frac((x+2)^5, 5)-frac((x+2)^4, 2)+c' },
    { f: (x) => Math.exp(x) / (Math.exp(x) + 2), F: (x) => ln(Math.exp(x) + 2), xs: [0, 0.5, 2], says: 'ln(e^x+2)+c' },
    { f: (x) => Math.tan(x), F: (x) => -ln(Math.cos(x)), xs: [0.3, 1, 1.4], says: '-ln(cos(x))+c' },
    { f: (x) => Math.exp(2 * x) / (Math.exp(2 * x) + 1), F: (x) => 0.5 * ln(Math.exp(2 * x) + 1), xs: [0, 0.5, 2], says: 'frac(1, 2) ln(e^(2x)+1)+c' },
    { f: (x) => (4 * pw(x * x + 1, 3) * 2 * x) / 8, F: (x) => pw(x * x + 1, 4) / 8, xs: [0, 0.5, 2], says: 'frac(4(x^2+1)^3*2x, 8)=x(x^2+1)^3' },
  ];
  const problems: string[] = [];
  for (const w of list) {
    for (const x of w.xs) if (!close(D(w.F, x), w.f(x), 1e-5)) problems.push(`the stated answer "${w.says}" differentiates to ${D(w.F, x)}, not ${w.f(x)}, at x=${x}`);
    if (!plainPage.includes(w.says)) problems.push(`the page does not state "${w.says}"`);
  }
  expect(problems).toEqual([]);
});

test('every definite value a worked example states is right', () => {
  const sq = (x: number) => x * x;
  const checks: { value: number; expected: number; says: string[] }[] = [
    { value: I((x) => x * pw(x * x + 1, 3), 0, 1), expected: 15 / 8, says: ['frac(15, 8)'] },
    { value: I((x) => x * Math.exp(sq(x)), 0, 1), expected: (E - 1) / 2, says: ['frac(e-1, 2)', 'This is about 0.859'] },
    { value: I((x) => x / (sq(x) + 1), 0, 2), expected: 0.5 * ln(5), says: ['frac(1, 2) ln 5', 'This is about 0.805'] },
    { value: I((x) => x / Math.sqrt(x + 1), 0, 3), expected: 8 / 3, says: ['frac(8, 3)'] },
    { value: I((x) => 1 / (1 + Math.sqrt(x)), 0, 4), expected: 4 - 2 * ln(3), says: ['4-2 ln 3', 'This is about 1.80'] },
    { value: I((x) => 6 * x * pw(sq(x) + 1, 2), 0, 1), expected: 7, says: ['=7}'] },
    { value: I((x) => 2 * x * pw(sq(x) + 1, 3), 0, 1), expected: 15 / 4, says: [] }, // the glossary's example, "changing the limits of a definite integral"
  ];
  const problems: string[] = [];
  for (const c of checks) {
    if (!close(c.value, c.expected, 1e-6)) problems.push(`integral is ${c.value}, the page says ${c.expected} (${c.says.join(' ')})`);
    for (const s of c.says) if (!SOURCE.includes(s)) problems.push(`the page does not say "${s}"`);
  }
  expect((E - 1) / 2).toBeCloseTo(0.859, 3);
  expect(0.5 * ln(5)).toBeCloseTo(0.805, 3);
  expect(4 - 2 * ln(3)).toBeCloseTo(1.80, 2);
  // intermediate values quoted in the root example: G(u) = (2/3)u^(3/2) - 2u^(1/2)
  const G = (u: number) => (2 / 3) * u ** 1.5 - 2 * u ** 0.5;
  expect(G(4)).toBeCloseTo(4 / 3, 9);
  expect(G(1)).toBeCloseTo(-4 / 3, 9);
  // and in the lesson 1 example: F(1) = 2, F(0) = 1/8
  expect(pw(2, 4) / 8).toBe(2);
  expect(1 / 8).toBeCloseTo(0.125, 9);
  expect(problems).toEqual([]);
});

test('the rules the lessons state are true', () => {
  // the reverse chain rule: d/dx of [f]^(n+1)/(n+1) is f' f^n, for several inside functions and powers
  for (const [f, fp] of [[(x: number) => x * x + 1, (x: number) => 2 * x], [(x: number) => x ** 3 - 2, (x: number) => 3 * x * x], [(x: number) => Math.sin(x) + 2, (x: number) => Math.cos(x)]] as [Fn, Fn][]) {
    for (const n of [2, 3, 4, 5]) for (const x of [0.3, 1, 1.6]) expect(D((t) => f(t) ** (n + 1) / (n + 1), x)).toBeCloseTo(fp(x) * f(x) ** n, 5);
  }
  // changing the limits: the integral in x equals the integral in u between g(a) and g(b)
  const cases: { f: Fn; g: Fn; gp: Fn; a: number; b: number }[] = [
    { f: (u) => u ** 3, g: (x) => x * x + 1, gp: (x) => 2 * x, a: 0, b: 1 },
    { f: (u) => 1 / u, g: (x) => x * x + 1, gp: (x) => 2 * x, a: 0, b: 2 },
    { f: (u) => u ** 2, g: Math.sin, gp: Math.cos, a: 0, b: PI / 2 },
    { f: (u) => 1 / u, g: Math.log, gp: (x) => 1 / x, a: 1.2, b: E },
  ];
  for (const c of cases) expect(I((x) => c.f(c.g(x)) * c.gp(x), c.a, c.b)).toBeCloseTo(I(c.f, c.g(c.a), c.g(c.b)), 6);
  // the dx rules quoted: u = x + a gives x = u - a; u = 2x + 1 gives x = (u - 1)/2 and dx = du/2; u = 1 + sqrt(x) gives x = (u - 1)^2 and dx = 2(u - 1) du
  expect(((1 + 3 * 1) - 1) / 2).toBe(1.5);
  for (const x of [0.5, 2, 5]) { const u = 1 + Math.sqrt(x); expect((u - 1) ** 2).toBeCloseTo(x, 9); expect(D((t) => (t - 1) ** 2, u)).toBeCloseTo(2 * (u - 1), 5); }
  // u = 1 + sin x: 1 + sin x > 0 on (-pi/2, pi/2); tan x = -ln(cos x) integral also equals ln(sec x)
  for (const x of [0.3, 1, 1.4]) expect(-ln(Math.cos(x))).toBeCloseTo(ln(1 / Math.cos(x)), 9);
  // the u-substitution identity for the flip box: d/dx (x^2+1)^4/8 = x(x^2+1)^3
  for (const x of [0.2, 1, 2]) expect(D((t) => pw(t * t + 1, 4) / 8, x)).toBeCloseTo(x * pw(x * x + 1, 3), 5);
  // the glossary entry for du and dx: u = x^2 + 1 gives du = 2x dx
  expect(D((x) => x * x + 1, 1.5)).toBeCloseTo(3, 5);
});

test('the blanks in every "Now you finish it" box are recomputed', () => {
  const boxes = [...SOURCE.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>\s*<\/div>/g)].map((m) => m[1]);
  expect(boxes.length).toBe(5);
  const blanks = boxes.map((b) => [...b.matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((m) => decode(m[1]).split(';').map((s) => s.trim())));
  const f1: Fn = (x) => x * pw(x * x + 5, 2);
  // box 1: the derivative of the inside, the fraction, the divisor
  expect(blanks[0].length).toBe(3);
  for (const x of [0.5, 1.5]) expect(ev(blanks[0][0][0], x)).toBeCloseTo(D((t) => t * t + 5, x), 5);
  for (const x of [0.5, 1.5]) expect(f1(x) / pw(x * x + 5, 2) / D((t) => t * t + 5, x)).toBeCloseTo(0.5, 9);
  for (const a of blanks[0][1]) if (/^[\d./]+$/.test(a)) expect(ev(a)).toBeCloseTo(0.5, 9);
  for (const x of [0.5, 1.5]) expect(D((t) => pw(t * t + 5, 3) / ev(blanks[0][2][0]), x)).toBeCloseTo(f1(x), 5);
  // box 2: du/dx, the integrand in u, the divisor
  expect(blanks[1].length).toBe(3);
  for (const x of [0.5, 1.5]) expect(ev(blanks[1][0][0], x)).toBeCloseTo(D((t) => 2 * t * t + 1, x), 5);
  for (const u of [1.5, 3]) expect(ev(blanks[1][1][0], u, 'u')).toBeCloseTo(u ** 3, 9);
  for (const x of [0.5, 1.5]) expect(D((t) => pw(2 * t * t + 1, 4) / ev(blanks[1][2][0]), x)).toBeCloseTo(4 * x * pw(2 * x * x + 1, 3), 5);
  // box 3: x in terms of u, the second term, the divisor
  expect(blanks[2].length).toBe(3);
  for (const u of [1.5, 3]) { expect(ev(blanks[2][0][0], u, 'u')).toBeCloseTo(u - 2, 9); expect((u - 2) * u ** 3).toBeCloseTo(u ** 4 - ev(blanks[2][1][0], u, 'u'), 9); }
  for (const u of [1.5, 3]) expect(D((t) => t ** 4 / ev(blanks[2][2][0]), u)).toBeCloseTo(2 * u ** 3, 5);
  // box 4: the two u-limits, the factor, the value
  expect(blanks[3].length).toBe(4);
  expect(ev(blanks[3][0][0])).toBe(0 ** 2 + 1);
  expect(ev(blanks[3][1][0])).toBe(1 ** 2 + 1);
  for (const x of [0.5, 1.5]) expect((6 * x) / D((t) => t * t + 1, x)).toBeCloseTo(ev(blanks[3][2][0]), 9);
  expect(ev(blanks[3][3][0])).toBeCloseTo(I((x) => 6 * x * pw(x * x + 1, 2), 0, 1), 6);
  // box 5: du, then the divisor
  expect(blanks[4].length).toBe(2);
  for (const x of [0.5, 1.5]) { expect(ev(blanks[4][0][0].replace(/\*?dx$/, ''), x)).toBeCloseTo(D((t) => Math.exp(2 * t) + 1, x), 5); expect(Math.exp(2 * x) / D((t) => Math.exp(2 * t) + 1, x)).toBeCloseTo(1 / ev(blanks[4][1][0]), 9); }
});

// ---------- the page, its words and its place in the topic graph ----------
test('the page is a live Year 2 topic after its two prerequisites, with every word in the glossary', async () => {
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const row = (TOPICS as { id: string; needs: string[]; status: string; words: string[]; year: number }[]).find((t) => t.id === 'integration-substitution')!;
  expect(row.status).toBe('live');
  expect(row.year).toBe(2);
  expect([...row.needs].sort()).toEqual(['differentiation-rules', 'integration-standard']);
  const key = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)![1];
  expect([...key.matchAll(/href="([a-z0-9-]+)\.html/g)].map((m) => m[1]).sort()).toEqual(['differentiation-rules', 'integration-standard']);
  const warm = /<h2>Warm-up[\s\S]*?<\/section>/.exec(SOURCE)![0];
  for (const n of row.needs) expect(warm, n).toContain(`href="${n}.html`);
  const warmQs = warm.split('<div class="q"').slice(1);
  expect(warmQs[0]).toContain('href="differentiation-rules.html');
  expect(warmQs[1]).toContain('href="differentiation-rules.html');
  expect(warmQs[2]).toContain('href="integration-standard.html');
  expect(warmQs[3]).toContain('href="integration-standard.html');
  const { GLOSSARY } = await import('../src/book/alevel/glossary.mjs');
  const entries = GLOSSARY as { id: string; level: string; strand: string; def: string; example: unknown; watch?: string; flip?: string }[];
  const ids = new Set(entries.map((g) => g.id));
  for (const w of row.words) expect(ids.has(w), `glossary has ${w}`).toBe(true);
  for (const m of SOURCE.matchAll(/\{term:([a-z0-9-]+)/g)) expect(ids.has(m[1]), `glossary has ${m[1]}`).toBe(true);
  const g = entries.find((x) => x.id === 'du-and-dx')!;
  expect(g.level).toBe('Y2');
  expect(g.strand).toBe('al-integration');
  expect(g.def).not.toMatch(/\{m:/);
  expect(g.example && g.watch && g.flip).toBeTruthy();
  expect(row.words).toContain('du-and-dx');
  const syllabus = readFileSync(join(ROOT, 'docs', 'alevel-pure-syllabus.md'), 'utf8');
  expect(syllabus).toContain('| `integration-substitution` | Integration by substitution | Y2 | `integration-standard`, `differentiation-rules` |');
  // the glossary examples are true: du = 2x dx for u = x^2 + 1, and 6x dx gives x dx = du/6
  expect(D((x) => x * x + 1, 1)).toBeCloseTo(2, 5);
});

test('the page has the questions, sets, figures and sections the book asks for', () => {
  expect(questions().length).toBeGreaterThanOrEqual(30);
  expect((SOURCE.match(/<section class="ckw">/g) ?? []).length).toBeGreaterThanOrEqual(6);
  expect((SOURCE.match(/class="flip-section"/g) ?? []).length).toBe(1);
  expect((SOURCE.match(/class="solution"/g) ?? []).length).toBe(questions().length);
  expect((SOURCE.match(/<ol class="ladder">/g) ?? []).length).toBe(questions().length);
  expect((SOURCE.match(/<h2>\d\. /g) ?? []).length).toBe(5);
  expect((SOURCE.match(/data-marks="/g) ?? []).length).toBe(6);
  // every exam question has a mark scheme, and the marks add up to the question's marks
  for (const q of questions().filter((x) => /data-marks/.test(x.block))) {
    const marks = Number(/data-marks="(\d+)"/.exec(q.block)![1]);
    const scheme = [...q.block.matchAll(/<li><b>([MAB])1<\/b>/g)].length;
    expect(scheme, q.plain.slice(0, 40)).toBe(marks);
  }
  expect(SOURCE).not.toMatch(/data-say|Listen/);
});

test('the answer checker accepts the usual typings and refuses the usual slips', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const qs = typedQs();
  const key = (find: string) => { const f = qs.filter((q) => q.plain.includes(find)); expect(f.length, find).toBe(1); return f[0]; };
  const ok = (find: string, typed: string[], no: string[] = []) => {
    const q = key(find);
    for (const t of typed) expect(matches(t, q.answers, q.mode), `${find}: "${t}" should be right`).toBe(true);
    for (const t of no) expect(matches(t, q.answers, q.mode), `${find}: "${t}" should be wrong`).toBe(false);
  };
  ok('Find int() 2x(x^2+3)^4 dx', ['(x^2+3)^5/5+c', '(1/5)(x^2+3)^5+c', 'c+(x^2+3)^5/5', '0.2(x^2+3)^5+c', '(x^2+3)^5 / 5 + c'], ['(x^2+3)^5/5', '(x^2+3)^5/10+c', '(x^2+3)^4/4+c']);
  ok('Find int() x(x^2+3)^4 dx', ['(x^2+3)^5/10+c', '(1/10)(x^2+3)^5+c'], ['(x^2+3)^5/5+c', '(x^2+3)^5/10']);
  ok('Find int() frac(2x, x^2+4) dx', ['ln(x^2+4)+c', 'ln|x^2+4|+c', 'c+ln(x^2+4)'], ['ln(x^2+4)', '2ln(x^2+4)+c', '(1/2)ln(x^2+4)+c', 'ln(x^2+4)/2+c']);
  ok('Find int() sin(x) cos^4(x) dx', ['-cos^5(x)/5+c', '-(1/5)cos^5(x)+c', '-(cos(x))^5/5+c'], ['cos^5(x)/5+c', '-cos^5(x)/5']);
  ok('Find int() 5x^2 sqrt(x^3+4) dx', ['(10/9)(x^3+4)^(3/2)+c', '10(x^3+4)^(3/2)/9+c', '(10/9)(x^3+4)^1.5+c'], ['(10/3)(x^3+4)^(3/2)+c', '(10/9)(x^3+4)^(3/2)']);
  ok('Find the exact value of int(0, 3) frac(x^2, x^3+9) dx', ['(1/3)ln4', '(2/3)ln2', 'ln4/3', '(1/3)ln(4)'], ['ln4', '(1/3)ln27', '0.462', '(1/3)ln3', '(2/3)ln4']);
  ok('Use u=1+sqrt(x) to find the exact value of int(0, 1)', ['2-2ln2', '2-2ln(2)', '-2ln2+2', '2 - 2 ln 2'], ['2+2ln2', '2-ln2', '0.614', 'ln2', '2-4ln2']);
  ok('Find the exact value of int(1, e) frac(ln(x), x) dx', ['1/2', '0.5'], ['1', '(e^2-1)/2', '2']);
  ok('Find the value of int(1, 5) x sqrt(2x-1) dx', ['428/15'], ['856/15', '28', '428/5']);
  ok('Given that int(0, a) frac(6x, 3x^2+1) dx=ln 7', ['sqrt(2)', 'sqrt2'], ['2', '1.5', 'sqrt(3)']);
  ok('y=frac(6x, 3x^2+1), for x>=0', ['ln13', 'ln(13)', 'ln 13'], ['ln12', '13', '2.56']);
  ok('to write frac(x, sqrt(x-2)) in terms of u', ['(u+2)/sqrt(u)', 'u^(1/2)+2u^(-1/2)', '(u+2)u^(-1/2)', '(2+u)/sqrt(u)'], ['(u-2)/sqrt(u)', 'u+2', 'x/sqrt(u)']);
  ok('Hence find the exact value of int(3, 6) frac(x, sqrt(x-2)) dx', ['26/3'], ['40/3', '14/3', '8']);
});

// ---------- the figures ----------
const DESC: Record<string, { fn: Fn; from: number; to: number; area: number; points: [number, number][]; labels: string[] }> = {
  'integration-substitution-inspection-area': { fn: (x) => x * pw(x * x + 1, 3), from: 0, to: 1, area: 15 / 8, points: [[1, 8]], labels: ['(1, 8)'] },
  'integration-substitution-xe-area': { fn: (x) => x * Math.exp(x * x), from: 0, to: 1, area: (E - 1) / 2, points: [[1, E]], labels: ['(1, e)'] },
  'integration-substitution-limits-area': { fn: (x) => x / (x * x + 1), from: 0, to: 2, area: 0.5 * ln(5), points: [[1, 0.5], [2, 0.4]], labels: ['(1, 1/2)', '(2, 2/5)', 'x = 0', 'x = 2'] },
  'integration-substitution-limits-u': { fn: (x) => 1 / (2 * x), from: 1, to: 5, area: 0.5 * ln(5), points: [], labels: ['u = 1', 'u = 5', 'from x = 0', 'from x = 2'] },
  'integration-substitution-root-area': { fn: (x) => x / Math.sqrt(x + 1), from: 0, to: 3, area: 8 / 3, points: [[3, 1.5]], labels: ['(3, 3/2)'] },
  'integration-substitution-given-area': { fn: (x) => 1 / (1 + Math.sqrt(x)), from: 0, to: 4, area: 4 - 2 * ln(3), points: [[0, 1], [4, 1 / 3]], labels: ['(0, 1)', '(4, 1/3)'] },
  'integration-substitution-q-region-a': { fn: (x) => x / Math.sqrt(2 * x + 1), from: 0, to: 4, area: 10 / 3, points: [], labels: ['x = 4', 'R'] },
  'integration-substitution-q-region-b': { fn: (x) => (6 * x) / (3 * x * x + 1), from: 0, to: 2, area: ln(13), points: [], labels: ['x = 2', 'R'] },
};

test('every figure is the one the page says: the curve, the shaded region (by area) and each marked point are where they are named', async () => {
  const mod = await import('../src/book/alevel/figures/integration-substitution.mjs');
  const { FIGURES, CURVES, ITEMS } = mod as unknown as { FIGURES: Record<string, () => string>; CURVES: Record<string, { name: string; fn: Fn; from: number; to: number }[]>; ITEMS: Record<string, { name: string; kind: string; x?: number; y?: number; from?: number; to?: number; text: string }[]> };
  expect(Object.keys(FIGURES).sort()).toEqual([...Object.keys(DESC), 'integration-substitution-u-falls'].sort()); // the last has no shaded area: its own test is below
  const problems: string[] = [];
  for (const [id, want] of Object.entries(DESC)) {
    const svg = FIGURES[id]();
    const curves = CURVES[id];
    if (curves.length !== 1) { problems.push(`${id}: ${curves.length} curves`); continue; }
    for (const x of [0.1, 0.5, 1, 1.9]) if (x >= want.from && x <= want.to && !close(curves[0].fn(x), want.fn(x), 1e-9)) problems.push(`${id}: the drawn curve is ${curves[0].fn(x)} at x=${x}, expected ${want.fn(x)}`);
    const region = ITEMS[id].find((i) => i.kind === 'region');
    if (!region || region.from !== want.from || region.to !== want.to) problems.push(`${id}: the shaded region is not from ${want.from} to ${want.to}`);
    else if (!close(I(curves[0].fn, region.from!, region.to!), want.area, 1e-6)) problems.push(`${id}: the shaded area is ${I(curves[0].fn, region.from!, region.to!)}, expected ${want.area}`);
    const points = ITEMS[id].filter((i) => i.kind === 'point');
    if (points.length !== want.points.length) problems.push(`${id}: ${points.length} marked points`);
    for (const [px, py] of want.points) if (!points.some((p) => close(p.x!, px, 1e-9) && close(p.y!, py, 1e-9))) problems.push(`${id}: no marked point (${px}, ${py})`);
    for (const p of points) if (!close(curves[0].fn(p.x!), p.y!, 1e-9)) problems.push(`${id}: the marked point (${p.x}, ${p.y}) is not on the curve`);
    for (const l of want.labels) if (!svg.includes(l.replace('x = ', 'x = ')) && !svg.includes(`>${l}<`)) problems.push(`${id}: no label "${l}"`);
    // the text alternative states every marked coordinate
    const desc = /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)?.[1] ?? '';
    for (const l of want.labels.filter((x) => x.startsWith('('))) if (!desc.includes(l)) problems.push(`${id}: the text alternative does not state ${l}`);
  }
  expect(problems).toEqual([]);
});

test('the picture of u = 1 - x^2 runs from (0, 1) down to (1, 0), with its arrowhead pointing the way u falls', async () => {
  const mod = await import('../src/book/alevel/figures/integration-substitution.mjs');
  const { FIGURES, CURVES, ITEMS } = mod as unknown as { FIGURES: Record<string, () => string>; CURVES: Record<string, { fn: Fn; from: number; to: number }[]>; ITEMS: Record<string, { kind: string; x?: number; y?: number; text: string }[]> };
  const id = 'integration-substitution-u-falls';
  const svg = FIGURES[id]();
  const [curve] = CURVES[id];
  expect([curve.from, curve.to]).toEqual([0, 1]);
  for (const x of [0, 0.25, 0.6, 1]) expect(curve.fn(x)).toBeCloseTo(1 - x * x, 12);
  expect(ITEMS[id].map((i) => [i.kind, i.x, i.y, i.text])).toEqual([['point', 0, 1, '(0, 1)'], ['point', 1, 0, '(1, 0)']]);
  const corners = /class="arrowhead direction"[^>]*points="([^"]*)"/.exec(svg)![1].split(' ').map((c) => c.split(',').map(Number));
  // on the screen u falling is downwards (a larger y), and x grows to the right
  expect(corners[0][0]).toBeGreaterThan((corners[1][0] + corners[2][0]) / 2);
  expect(corners[0][1]).toBeGreaterThan((corners[1][1] + corners[2][1]) / 2);
});

test('every figure on the page exists and is used once, and no question figure gives its answer', async () => {
  const { FIGURES } = (await import('../src/book/alevel/figures/integration-substitution.mjs')) as unknown as { FIGURES: Record<string, () => string> };
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);
  expect([...used].sort()).toEqual(Object.keys(FIGURES).sort());
  expect(new Set(used).size).toBe(used.length);
  for (const id of ['integration-substitution-q-region-a', 'integration-substitution-q-region-b']) {
    const svg = [...FIGURES[id]().matchAll(/<(?:title|desc|text)[^>]*>([\s\S]*?)<\/(?:title|desc|text)>/g)].map((m) => m[1]).join(' '); // the words of the picture, not its coordinates
    expect(SOURCE, id).toMatch(new RegExp(`class="qfig-lg">\\{fig:${id}\\}`));
    for (const secret of ['10/3', 'ln 13', 'ln13', '26/3', '5/27', 'sqrt(2)', '3.33', '2.56']) expect(svg, `${id}: ${secret}`).not.toContain(secret);
  }
  // the lesson captions agree with the pictures
  const cap = (id: string) => new RegExp(`\\{fig:${id}\\}<figcaption>([^<]*(?:<sup>[^<]*</sup>[^<]*)*)</figcaption>`).exec(SOURCE)![1];
  expect(cap('integration-substitution-inspection-area')).toContain('(1, 8)');
  expect(cap('integration-substitution-given-area')).toContain('(4, 1/3)');
  expect(cap('integration-substitution-limits-area')).toContain('x = 0 to x = 2');
  expect(cap('integration-substitution-xe-area')).toContain('(1, e)');
});

// Brackets on every trig function (spec 3.3, B5). The page source and every figure's text (labels, titles and descriptions)
// write each sin, cos, tan, sec, cosec and cot with its angle in brackets, so the page cannot slip back to sin x.
test('every sin, cos, tan, sec, cosec and cot on the page and in its figures takes its angle in brackets', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/integration-substitution.mjs');
  const figures = FIGURES as Record<string, () => string>;
  const figureText = Object.keys(figures).map((id) => figures[id]());
  const pageSourceWithoutAnswers = SOURCE.replace(/data-(answers|if)="[^"]*"/g, 'data-$1=""');
  expect([...unbracketedTrigSnippets(pageSourceWithoutAnswers), ...figureText.flatMap(unbracketedTrigSnippets)]).toEqual([]);
});

// ---------- "Push it!": the two questions that end the page, each recomputed here (test/support/push-it.ts compares) ----------
const isPushIt = push.isPushItQuestion('integration-substitution.html');

test('"Push it!": the integral of 1/(x(1 + x^5)) from 1/3 to 3 is ln 3', async () => {
  const integrand = (x: number) => 1 / (x * (1 + x ** 5));
  const value = I(integrand, 1 / 3, 3, 200000);
  // u = 1/x turns the integral into the integral of u^4/(1 + u^5) between the same limits, and the two add up to the integral of 1/x
  const partner = I((u) => u ** 4 / (1 + u ** 5), 1 / 3, 3, 200000);
  expect(partner).toBeCloseTo(value, 8);
  for (const x of [0.4, 1.3, 2.8]) expect(integrand(x) + x ** 4 / (1 + x ** 5)).toBeCloseTo(1 / x, 10);
  await push.expectPushIt('integration-substitution.html', [
    { find: 'Partial fractions would need 1+x^5 to be factorised', key: push.number(value, 1e-8), accept: ['ln3', 'ln(3)', 'ln 3'], reject: ['ln9', '-ln3', '5ln3', '1.10'], slips: [
      { typed: '-ln3', is: push.number(-value, 1e-8), says: /order of the limits/ },
      { typed: '5ln3', is: push.number(5 * value, 1e-8), says: /factor of frac\(1, 5\)/ }] },
  ], [
    { find: 'Noor puts u=frac(1, x)', correct: 'The substitution itself: 1/x has no value at x = 0, inside the range', wrong: [['The derivative: du/dx should be 1 over x squared, with no minus sign', /so the minus sign is right/], ['The limits: they should change from -1 and 1 to 1 and -1', /so they stay as they are/]] },
  ]);
});

test('the picture drawn in u follows the steps of the fraction worked example of lesson 4', () => {
  const page = readFileSync(join(__dirname, '..', 'src', 'pages', 'courses', 'a-level', 'integration-substitution.html'), 'utf8');
  const heading = page.indexOf('<h3>Worked example: a fraction</h3>');
  const picture = page.indexOf('{fig:integration-substitution-limits-u}');
  expect(heading).toBeGreaterThan(-1);
  expect(picture).toBeGreaterThan(page.indexOf('</ol>', heading));
  expect(picture).toBeLessThan(page.indexOf('<h3>', heading + 4));
});
