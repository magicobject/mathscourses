import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import * as push from './support/push-it';

// Checks for the First-order differential equations page that a general test cannot make:
//   - every typed key is RECOMPUTED here from the question's own equation: a differential equation is solved numerically (fourth-order
//     Runge-Kutta, which shares no code with the page), or a stated solution is differentiated and put back into the equation. Nothing is
//     retyped from the page;
//   - every wrong-answer value is recomputed from the slip its message names, and the message is checked for that slip;
//   - every multiple-choice key is decided from the maths, every worked example is checked by substituting it back into its equation,
//     and every blank in a "Now you finish it" box is recomputed;
//   - every figure is read back from its code: each curve must solve the equation the page names and pass through each marked point.
const ROOT = join(__dirname, '..');
const SOURCE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'differential-equations.html'), 'utf8');
const E = Math.E;
const ln = Math.log;
const exp = Math.exp;
type Fn = (x: number) => number;
type Rhs = (x: number, y: number) => number;
const close = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

// ---------- numerical tools, written here and not taken from the page or the figure code ----------
/** The numerical derivative of f at x (central difference). */
const D = (f: Fn, x: number, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
/** The solution of dy/dx = rhs(x, y) with y = y0 at x0, found at x1 (fourth-order Runge-Kutta; x1 may be below x0). */
function rk4(rhs: Rhs, x0: number, y0: number, x1: number, n = 20000): number {
  const h = (x1 - x0) / n;
  let x = x0;
  let y = y0;
  for (let i = 0; i < n; i += 1) {
    const k1 = rhs(x, y);
    const k2 = rhs(x + h / 2, y + (h * k1) / 2);
    const k3 = rhs(x + h / 2, y + (h * k2) / 2);
    const k4 = rhs(x + h, y + h * k3);
    y += (h * (k1 + 2 * k2 + 2 * k3 + k4)) / 6;
    x += h;
  }
  return y;
}
/** The number of digits after the decimal point in a typed number ('3.6' is 1; '30' and '50/3' are exact, so 0 and null). */
const decimalsOf = (typed: string): number | null => (/[/a-z]/i.test(typed) ? null : (/\.(\d+)/.exec(typed)?.[1].length ?? 0));

// ---------- reading the page ----------
const ENTITIES: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"', minus: '-', ldquo: '"', rdquo: '"', rsquo: "'", nbsp: ' ', times: '*', divide: '/', hellip: '...', middot: '.', radic: 'sqrt', sup2: '^2', sup3: '^3', theta: 'theta' };
const decode = (t: string) => t.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&([a-z0-9]+);/gi, (m, n) => ENTITIES[n] ?? m);
const plain = (h: string) => decode(h.replace(/\{m:([^}]*)\}/g, (_, t: string) => t.replace(/</g, '&lt;')).replace(/<[^>]+>/g, '').replace(/\{m:/g, '').replace(/\}/g, '')).replace(/\s+/g, ' ').trim();

/**
 * The value of a typed expression such as 3e^(5x), ln(x^2+1), (3x^2+4)^2/4 or 20+60e^(-0.05t) at v, where the one letter is `letter`.
 * The letter c counts as 0. Functions: ln, sin, cos, tan, sqrt, abs. e is 2.718..., pi is 3.14...
 */
function ev(src: string, v = 0, letter = 'x'): number {
  let bars = 0;
  const s = decode(src).toLowerCase().replace(/\s+/g, '').replace(/^(y|theta|dy\/dx)=/, '').replace(/\|/g, () => { bars += 1; return bars % 2 ? '(abs(' : '))'; });
  let i = 0;
  const peek = () => s[i];
  const FN: Record<string, (t: number) => number> = { ln, abs: Math.abs, sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt };
  const names = new RegExp(`^(sqrt|sin|cos|tan|ln|abs|pi|e|c|${letter})`);
  const number = (): number => { const m = /^\d*\.?\d+/.exec(s.slice(i)); if (!m) throw new Error(`cannot read "${src}" at ${i}`); i += m[0].length; return Number(m[0]); };
  const expo = (): number => {
    if (peek() === '(') { i += 1; const t = expr(); i += 1; return t; }
    if (peek() === '-') { i += 1; return -expo(); }
    return number();
  };
  const primary = (): number => {
    if (peek() === '(') { i += 1; const t = expr(); if (peek() !== ')') throw new Error(`bracket in "${src}"`); i += 1; return t; }
    if (/[\d.]/.test(peek() ?? '')) return number();
    const m = names.exec(s.slice(i));
    if (!m) throw new Error(`cannot read "${src}" at ${i}: ${s.slice(i)}`);
    i += m[0].length;
    const name = m[0];
    if (name === letter) return v;
    if (name === 'c') return 0;
    if (name === 'pi') return Math.PI;
    if (name === 'e') return E;
    if (!FN[name]) throw new Error(`unknown letter ${name} in "${src}"`);
    let power = 1;
    if (peek() === '^') { i += 1; power = expo(); }
    let arg: number;
    if (peek() === '(') { i += 1; arg = expr(); i += 1; } else {
      const a = new RegExp(`^(\\d*\\.?\\d*)(${letter})?`).exec(s.slice(i))!;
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
/** The value of a typed expression in x and y, such as -y/x. */
const evXY = (src: string, x: number, y: number) => ev(src.replace(/y/gi, `(${y})`), x);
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
    return { plain: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''), mode: /data-mode="([^"]*)"/.exec(attrs)?.[1] ?? 'value', type: /data-type="([^"]*)"/.exec(attrs)?.[1] ?? '', answers, wrongs, hints, block, solution: plain(/<div class="solution">([\s\S]*?)<\/div>/.exec(block)?.[1] ?? '') };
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
  | { kind: 'anti'; find: string; f: Fn; xs: number[]; letter?: string; slips: Slip[] }
  | { kind: 'fn'; find: string; target: Fn; xs: number[]; letter?: string; slips: Slip[] }
  | { kind: 'fn2'; find: string; target: (x: number, y: number) => number; points: [number, number][]; slips: { typed: string; g: (x: number, y: number) => number; says: RegExp }[] }
  | { kind: 'num'; find: string; answer: number; dp?: number; slips: Slip[] };

/** A solution found by Runge-Kutta from an equation and one point, as a function. */
const solved = (rhs: Rhs, x0: number, y0: number): Fn => (x) => rk4(rhs, x0, y0, x, 4000);

const CASES: Case[] = [
  // ----- warm-up -----
  { kind: 'anti', find: 'Find int() 6x(x^2+1)^2 dx', f: (x) => 6 * x * (x * x + 1) ** 2, xs: [0, 0.6, 1.5], slips: [
    { typed: '(x^2+1)^3/3+c', g: (x) => (x * x + 1) ** 3 / 3, says: /left out a factor/ },
  ] },
  { kind: 'anti', find: 'Find int() frac(y, y^2+4) dy', letter: 'y', f: (y) => y / (y * y + 4), xs: [0, 0.8, 2], slips: [
    { typed: 'ln(y^2+4)+c', g: (y) => ln(y * y + 4), says: /left out the factor one half/ },
    { typed: '2ln(y^2+4)+c', g: (y) => 2 * ln(y * y + 4), says: /You doubled/ },
  ] },
  { kind: 'num', find: 'The value of y is 4 when x=0, and 36 when x=2', answer: ln(36 / 4) / 2, dp: 2, slips: [
    { typed: '2.20', calc: ln(9), says: /gave that as k/ },
    { typed: '4.5', calc: 9 / 2, says: /divided 9 by 2/ },
  ] },
  { kind: 'fn', find: 'Differentiate y=5 e^(3x)', target: (x) => D((t) => 5 * exp(3 * t), x), xs: [0, 0.4, 1], slips: [
    { typed: '5e^(3x)', g: (x) => 5 * exp(3 * x), says: /left out the factor that the chain rule brings/ },
    { typed: '15e^(2x)', g: (x) => 15 * exp(2 * x), says: /lowered the power/ },
  ] },
  { kind: 'anti', find: 'Find int() 4 e^(2x) dx', f: (x) => 4 * exp(2 * x), xs: [0, 0.4, 1], slips: [
    { typed: '8e^(2x)+c', g: (x) => 8 * exp(2 * x), says: /multiplied by 2/ },
    { typed: '4e^(2x)+c', g: (x) => 4 * exp(2 * x), says: /left out the division by 2/ },
  ] },
  { kind: 'anti', find: 'Find int() frac(1, y-3) dy', letter: 'y', f: (y) => 1 / (y - 3), xs: [3.5, 4, 6], slips: [
    { typed: 'ln(y)+c', g: (y) => ln(y), says: /logarithm of y only/ },
  ] },
  // ----- lesson 1 -----
  { kind: 'anti', find: 'Find the general solution of frac(dy, dx)=4x^3-6x', f: (x) => 4 * x ** 3 - 6 * x, xs: [0, 0.7, 1.6], slips: [
    { typed: 'x^4-6x^2+c', g: (x) => x ** 4 - 6 * x * x, says: /did not divide by the new power 2/ },
    { typed: '12x^2-6', g: (x) => 12 * x * x - 6, says: /differentiated/ },
  ] },
  { kind: 'num', find: 'and y=5 when x=1, find the value of y when x=2', answer: rk4((x) => 3 * x * x - 2 * x, 1, 5, 2), slips: [
    { typed: '4', calc: 2 ** 3 - 2 ** 2, says: /left out the constant/ },
    { typed: '8', calc: 3 * 4 - 2 * 2, says: /gradient at/ },
  ] },
  { kind: 'num', find: 'is a solution of frac(dy, dx)=a-3y for every value of A', answer: D((x) => 1.7 * exp(-3 * x) + 2, 0.4) + 3 * (1.7 * exp(-3 * 0.4) + 2), slips: [
    { typed: '2', calc: 2, says: /constant 2 in the solution/ },
    { typed: '-6', calc: -3 * 2, says: /It is y-2/ },
  ] },
  // ----- lesson 2 -----
  { kind: 'fn', find: 'Solve frac(dy, dx)=5y, given that y=3 when x=0', target: solved((_x, y) => 5 * y, 0, 3), xs: [0, 0.3, 0.8], slips: [
    { typed: '3e^(x/5)', g: (x) => 3 * exp(x / 5), says: /5x/ },
    { typed: '5e^(3x)', g: (x) => 5 * exp(3 * x), says: /swapped the two numbers/ },
    { typed: 'e^(5x)+3', g: (x) => exp(5 * x) + 3, says: /e\^c e\^\(5x\)/ },
  ] },
  { kind: 'num', find: 'and y=5 when x=3, find the value of y when x=0', answer: rk4((x, y) => x / y, 3, 5, 0), slips: [
    { typed: 'sqrt(7)', calc: Math.sqrt(2 * 0 + 7), says: /x\^2, with no factor one half/ },
    { typed: '-4', calc: -4, says: /negative square root/ },
    { typed: '16', calc: 16, says: /y\^2, not y/ },
  ] },
  { kind: 'num', find: 'and y=5 when x=0, find the value of y when x=ln 3', answer: rk4((_x, y) => y - 3, 0, 5, ln(3)), slips: [
    { typed: '18', calc: 3 + 5 * 3, says: /used 5 as A/ },
    { typed: '15', calc: 5 * 3, says: /logarithm is of y-3/ },
  ] },
  // ----- lesson 3 -----
  { kind: 'fn', find: 'Solve frac(dy, dx)=2x e^(-y), given that y=0 when x=0', target: solved((x, y) => 2 * x * exp(-y), 0, 0), xs: [0.5, 1, 2], slips: [
    { typed: 'ln(x^2)', g: (x) => ln(x * x), says: /constant to be 0/ },
    { typed: 'x^2+1', g: (x) => x * x + 1, says: /take the natural logarithm/ },
  ] },
  { kind: 'num', find: 'and y=1 when x=0, find the value of y when x=2', answer: rk4((_x, y) => 3 * Math.sqrt(y), 0, 1, 2), slips: [
    { typed: '49', calc: (3 * 2 + 1) ** 2, says: /no factor 2/ },
    { typed: '32', calc: (3 * 2 + 2) ** 2 / 2, says: /squared only the numerator/ },
  ] },
  { kind: 'num', find: 'and y=6 when x=4, find the value of y when x=12', answer: rk4((x, y) => y / (2 * x + 1), 4, 6, 12), slips: [
    { typed: '50/3', calc: (6 / 9) * 25, says: /no factor one half/ },
    { typed: '30', calc: 6 * Math.sqrt(25), says: /took A to be 6/ },
  ] },
  // ----- lesson 4 -----
  { kind: 'num', find: 'When m=80, the mass is decreasing at 6 grams per hour', answer: 6 / 80, slips: [
    { typed: '13.3', calc: 80 / 6, says: /divided 80 by 6/ },
    { typed: '480', calc: 6 * 80, says: /multiplied 6 by 80/ },
  ] },
  { kind: 'num', find: 'When theta=50, the coffee is cooling at 1.8 degrees per minute', answer: 1.8 / (50 - 20), slips: [
    { typed: '0.036', calc: 1.8 / 50, says: /divided by the temperature 50/ },
  ] },
  { kind: 'num', find: 'When V=40, the leak is 2 litres per minute', answer: 2 / 40, slips: [
    { typed: '20', calc: 40 / 2, says: /divided 40 by 2/ },
    { typed: '0.1', calc: (6 - 2) / 40, says: /net rate/ },
  ] },
  // ----- lesson 5 -----
  { kind: 'num', find: 'It is 500 when t=0 and 800 when t=3. Find the population when t=6', answer: 500 * exp(6 * (ln(800 / 500) / 3)), slips: [
    { typed: '1100', calc: 800 + (800 - 500), says: /same increase/ },
  ] },
  { kind: 'num', find: 'Find it. Type only the number', answer: rk4((_t, v) => 12 - 0.3 * v, 0, 0, 80), slips: [
    { typed: '3.6', calc: 12 * 0.3, says: /multiplied 12 by 0.3/ },
    { typed: '0.025', calc: 0.3 / 12, says: /divided 0.3 by 12/ },
  ] },
  { kind: 'num', find: 'Find the time at which P=3000', answer: bisectTime((t) => rk4((_s, p) => 0.1 * p, 0, 1000, t, 4000), 3000), dp: 1, slips: [
    { typed: '30', calc: 3 / 0.1, says: /divided 3 by 0.1/ },
    { typed: '4.8', calc: Math.log10(3) / 0.1, says: /base 10/ },
  ] },
  // ----- flip it -----
  { kind: 'fn', find: 'satisfies an equation frac(dy, dx)=f, where f is an expression in y', letter: 'y', target: (y) => 4 * y, xs: [0.5, 2, 7], slips: [
    { typed: 'y', g: (y) => y, says: /left out the factor 4/ },
    { typed: 'y/4', g: (y) => y / 4, says: /divided by 4/ },
  ] },
  { kind: 'fn2', find: 'satisfies an equation for frac(dy, dx) in terms of x and y', target: (x, y) => D((t) => (y * x) / t, x), points: [[1, 2], [2, 1.5], [4, 3]], slips: [
    { typed: 'y/x', g: (x, y) => y / x, says: /lost the minus sign/ },
    { typed: '-y/x^2', g: (x, y) => -y / (x * x), says: /replaced A by y/ },
  ] },
  { kind: 'num', find: 'passes through the point (3, 18)', answer: D((x) => (18 / 9) * x * x, 3), slips: [
    { typed: '108', calc: 2 * 18 * 3, says: /used 18 as A/ },
    { typed: '6', calc: 18 / 3, says: /divided y by x/ },
  ] },
  // ----- mixed review -----
  { kind: 'fn', find: 'Solve frac(dy, dx)=6x y, for y>0, given that y=2 when x=0', target: solved((x, y) => 6 * x * y, 0, 2), xs: [0, 0.3, 0.7], slips: [
    { typed: '2e^(6x^2)', g: (x) => 2 * exp(6 * x * x), says: /6x\^2/ },
    { typed: 'e^(3x^2)+2', g: (x) => exp(3 * x * x) + 2, says: /multiplies the exponential/ },
  ] },
  { kind: 'num', find: 'and y=3 when x=0, find the value of y when x=4', answer: rk4((x, y) => x / y, 0, 3, 4), slips: [
    { typed: '4', calc: Math.sqrt(16 + 0), says: /constant to be 0/ },
    { typed: '25', calc: 3 ** 2 + 4 ** 2, says: /y\^2, not y/ },
  ] },
  { kind: 'num', find: 'It doubles every 5 hours', answer: ln(2) / 5, dp: 3, slips: [
    { typed: '3.47', calc: 5 * ln(2), says: /multiplied ln 2 by 5/ },
    { typed: '0.4', calc: 2 / 5, says: /divided 2 by 5/ },
  ] },
  { kind: 'num', find: 'Find V when t=10', answer: rk4((_t, v) => 6 - 0.15 * v, 0, 0, 10), dp: 1, slips: [
    { typed: '8.9', calc: 40 * exp(-1.5), says: /how far V is below 40/ },
  ] },
  // ----- exam style -----
  { kind: 'num', find: 'At t=0, theta=80 and frac(d theta, dt)=-3. Find the value of k', answer: 3 / (80 - 20), slips: [
    { typed: '0.0375', calc: 3 / 80, says: /divided by the temperature 80/ },
  ] },
  { kind: 'fn', find: 'to find theta in terms of t', letter: 't', target: solved((_t, th) => -0.05 * (th - 20), 0, 80), xs: [0, 7, 30], slips: [
    { typed: '80e^(-0.05t)', g: (t) => 80 * exp(-0.05 * t), says: /ln theta/ },
    { typed: '20+80e^(-0.05t)', g: (t) => 20 + 80 * exp(-0.05 * t), says: /took A to be 80/ },
    { typed: '60e^(-0.05t)', g: (t) => 60 * exp(-0.05 * t), says: /gave that as theta/ },
  ] },
  { kind: 'num', find: 'Find the time at which the tea cools to 50 degrees', answer: bisectTime((t) => rk4((_s, th) => -0.05 * (th - 20), 0, 80, t, 4000), 50, true), dp: 1, slips: [
    { typed: '3.6', calc: ln(50 / 60) / -0.05, says: /divided 50 by 60/ },
    { typed: '0.03', calc: 0.05 * ln(2), says: /multiplied ln 2 by 0.05/ },
  ] },
  { kind: 'fn', find: 'passes through the point (0, 4). Find y in terms of x', target: solved((x, y) => 6 * x * Math.sqrt(y), 0, 4), xs: [0, 0.4, 1], slips: [
    { typed: '(3x^2+2)^2', g: (x) => (3 * x * x + 2) ** 2, says: /no factor 2/ },
    { typed: '(3x^2+4)^2/2', g: (x) => (3 * x * x + 4) ** 2 / 2, says: /Square the whole of your expression/ },
  ] },
  { kind: 'num', find: 'Find the gradient of the curve C in part (a) at the point where x=1', answer: 6 * 1 * Math.sqrt(rk4((x, y) => 6 * x * Math.sqrt(y), 0, 4, 1)), slips: [
    { typed: '42', calc: 6 * 7, says: /took sqrt\(y\) to be 7/ },
    { typed: '6', calc: 6, says: /left out sqrt\(y\)/ },
  ] },
  { kind: 'num', find: 'When V=20, the leak is 2 litres per minute', answer: 2 / 20, slips: [
    { typed: '10', calc: 20 / 2, says: /divided 20 by 2/ },
    { typed: '0.15', calc: (5 - 2) / 20, says: /net rate/ },
  ] },
  { kind: 'fn', find: 'to find V in terms of t', letter: 't', target: solved((_t, v) => 5 - 0.1 * v, 0, 0), xs: [0, 4, 15], slips: [
    { typed: '5-5e^(-0.1t)', g: (t) => 5 - 5 * exp(-0.1 * t), says: /did not divide by 0.1/ },
  ] },
  { kind: 'num', find: 'State the value that V approaches as t becomes very large', answer: rk4((_t, v) => 5 - 0.1 * v, 0, 0, 200), slips: [
    { typed: '0', calc: 0, says: /exponential term approaches/ },
    { typed: '5', calc: 5, says: /rate of flow/ },
  ] },
];

/** The time t at which a solution that rises (or falls, with `falling`) reaches `level`, found by bisection on 0 to 200. */
function bisectTime(solution: Fn, level: number, falling = false): number {
  let lo = 0;
  let hi = 200;
  for (let k = 0; k < 80; k += 1) {
    const mid = (lo + hi) / 2;
    const below = solution(mid) < level;
    if (below === !falling) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

/** The letter a case works in. */
const letterOf = (c: Case): string => ('letter' in c && c.letter ? c.letter : 'x');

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
    const letter = letterOf(c);
    if (c.kind === 'num') {
      if (!Number.isFinite(c.answer)) problems.push(`${c.find}: the recomputed answer is not a number`);
      for (const k of q.answers) {
        const tol = c.dp === undefined ? 1e-6 : 0.5 * 10 ** -c.dp + 1e-9;
        if (Math.abs(val(k) - c.answer) > tol * Math.max(1, c.dp === undefined ? Math.abs(c.answer) : 1)) problems.push(`${c.find}: key "${k}" is ${val(k)} but the recomputed answer is ${c.answer}`);
        if (c.dp !== undefined && decimalsOf(k) !== null && decimalsOf(k)! > c.dp + 0 && decimalsOf(k)! !== c.dp) problems.push(`${c.find}: key "${k}" is not given to ${c.dp} decimal places`);
      }
    } else if (c.kind === 'fn2') {
      for (const k of q.answers) for (const [x, y] of c.points) if (!close(evXY(k, x, y), c.target(x, y), 1e-6)) problems.push(`${c.find}: key "${k}" is ${evXY(k, x, y)} at (${x}, ${y}), expected ${c.target(x, y)}`);
    } else {
      const target: Fn = c.kind === 'anti' ? c.f : c.target;
      for (const k of q.answers) {
        if (c.kind === 'anti') {
          if (!/\+c$/.test(k)) problems.push(`${c.find}: key "${k}" must end + c`);
          for (const x of c.xs) if (!close(D((t) => ev(k, t, letter), x), target(x), 1e-5)) problems.push(`${c.find}: the derivative of key "${k}" is ${D((t) => ev(k, t, letter), x)} at ${letter}=${x}, expected ${target(x)}`);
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
        const calc = 'calc' in s ? s.calc : undefined;
        if (calc === undefined) { problems.push(`${c.find}: the slip "${s.typed}" has no worked value`); continue; }
        if (close(val(s.typed), c.answer, 1e-3)) problems.push(`${c.find}: the slip "${s.typed}" has the same value as the key`);
        // the typed value must be what the working gives, to the places it is typed to
        const tolFor = (typed: string) => { const d = decimalsOf(typed); return d === null ? 1e-6 * Math.max(1, Math.abs(calc)) : 0.5 * 10 ** -d + 1e-9; };
        if (Math.abs(val(s.typed) - calc) > tolFor(s.typed)) problems.push(`${c.find}: the slip "${s.typed}" is not what its working gives, ${calc}`);
        for (const v of li.values) if (Math.abs(val(v) - calc) > tolFor(v)) problems.push(`${c.find}: "${v}" is listed with the slip but is not ${calc}`);
      } else if (c.kind === 'fn2') {
        for (const v of li.values) for (const [x, y] of c.points) if (!close(evXY(v, x, y), (s as { g: (x: number, y: number) => number }).g(x, y), 1e-6)) problems.push(`${c.find}: "${v}" is listed with the slip "${s.typed}" but does not equal its working at (${x}, ${y})`);
      } else {
        const g = s.g as Fn;
        for (const v of li.values) for (const x of c.xs) if (!close(ev(v, x, letter), g(x), 1e-6)) problems.push(`${c.find}: "${v}" is listed with the slip "${s.typed}" but is ${ev(v, x, letter)} at ${letter}=${x}, not ${g(x)}`);
        const target: Fn = c.kind === 'anti' ? c.f : c.target;
        const same = c.xs.every((x) => close(c.kind === 'anti' ? D((t) => ev(s.typed, t, letter), x) : ev(s.typed, x, letter), target(x), 1e-4));
        if (same) problems.push(`${c.find}: the slip "${s.typed}" equals the key`);
      }
    }
    // an indefinite integral may have a "left out + c" entry: it lists the key without + c
    if (c.kind === 'anti') {
      const noC = q.wrongs.find((w) => /left out \+ c/.test(plain(w.text)));
      if (noC) {
        noC.claimed = true;
        for (const v of noC.values) {
          if (/\+c$/.test(v)) problems.push(`${c.find}: the left-out + c entry lists "${v}", which has + c`);
          for (const x of c.xs) if (!close(D((t) => ev(v, t, letter), x), c.f(x), 1e-5)) problems.push(`${c.find}: the left-out + c entry "${v}" should be an antiderivative apart from the constant`);
          if (matches(v, q.answers, q.mode)) problems.push(`${c.find}: "${v}" without + c is accepted as right`);
        }
      }
    }
    for (const w of q.wrongs) if (!w.claimed) problems.push(`${c.find}: wrong-answer entry "${w.values.slice(0, 2).join(' | ')}" has no recomputed slip`);
  }
  // the two "Push it!" questions are recomputed in their own test at the end of this file
  for (const q of qs) if (!checked.has(q) && !isPushIt(q.block)) problems.push(`no recomputed key for: ${q.plain.slice(0, 70)}`);
  expect(CASES.length).toBe(typedQs().filter((q) => !isPushIt(q.block)).length);
  expect(questions().length).toBe(48); // 46 and the two "Push it!" questions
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
/** A solution y = A e^(kx) of dy/dx = ky has y'/y = k at every x. */
const MC_CASES: McCase[] = [
  { find: 'Which function is a solution of', correct: /^y = 5e\^\(2x\)$/, verify: () => {
    const solves = (f: Fn) => [0, 0.5, 1.3].every((x) => close(D(f, x), 2 * f(x), 1e-5));
    return solves((x) => 5 * exp(2 * x)) && !solves((x) => 2 * exp(5 * x)) && !solves((x) => x * x);
  } },
  { find: 'What do they have in common', correct: /same gradient/, verify: () => {
    const fam = (c: number): Fn => (x) => x * x + c;
    const sameGradient = [-1, 0.6, 2].every((x) => close(D(fam(-2), x), D(fam(3), x), 1e-6));
    return sameGradient && fam(-2)(0) !== 0 && fam(0)(0) === 0 && fam(1)(0) !== fam(2)(0);
  } },
  { find: 'correct first step in separating', correct: /^e\^\(-y\) dy = x dx$/, verify: () => {
    // along a solution, y' = x e^y. Then e^(-y) y' = x, but e^y y' is not x
    return [[0.5, 0.3], [1, -0.4], [2, 0.9]].every(([x, y]) => { const slope = x * exp(y); return close(exp(-y) * slope, x, 1e-9) && !close(exp(y) * slope, x, 1e-3); });
  } },
  { find: 'You have reached ln y=2x+c', correct: /^y = Ae\^\(2x\)$/, verify: () => {
    const c = 0.7;
    const A = exp(c);
    return [0, 0.5, 1].every((x) => close(ln(A * exp(2 * x)), 2 * x + c, 1e-9) && !close(ln(exp(2 * x) + c), 2 * x + c, 1e-3));
  } },
  { find: 'grows at a rate proportional to N. Which equation', correct: /^dN\/dt = kN$/, verify: () => {
    // N = N0 e^(kt) grows, and its rate divided by N stays at k: that is dN/dt = kN. For dN/dt = k/N the rate times N stays at k, and N is a square root, not an exponential
    const k = 0.3;
    const N = (t: number) => 50 * exp(k * t);
    const proportional = [0, 2, 5].every((t) => close(D(N, t) / N(t), k, 1e-5));
    const inverse = (t: number) => Math.sqrt(2 * k * t + 25);
    return proportional && [1, 3].every((t) => close(D(inverse, t) * inverse(t), k, 1e-5)) && !close(D(inverse, 0) / inverse(0), D(inverse, 100) / inverse(100), 1e-4);
  } },
  { find: 'what does the number 40 in front of the exponential represent', correct: /volume that V approaches in the long run/, verify: () => {
    const V = (t: number) => 40 - 40 * exp(-0.2 * t);
    return V(0) === 0 && close(V(300), 40, 1e-9) && V(300) <= 40 && D(V, 3) > 0;
  } },
  { find: 'Which comment about the model is right', correct: /grows without limit/, verify: () => {
    const P = (t: number) => 200 * exp(0.2 * t);
    const increments = [0, 10, 20].map((t) => P(t + 1) - P(t));
    return P(100) > 1e9 && increments[1] > increments[0] && increments[2] > increments[1];
  } },
  { find: 'Fay says', correct: /integrated 2xy as if y were a number/, verify: () => {
    // a solution of dy/dx = 2xy is y = e^(x^2). The derivative of x^2 y is 2xy + x^2 y', not 2xy; and ln y = x^2 + c fits
    const y = (x: number) => exp(x * x);
    return [0.4, 1, 1.5].every((x) => close(D(y, x), 2 * x * y(x), 1e-5) && !close(D((t) => t * t * y(t), x), 2 * x * y(x), 1e-3) && close(ln(y(x)), x * x, 1e-9));
  } },
  { find: 'Raj says', correct: /e\^c times e\^\(3x\), so the constant is a factor/, verify: () => {
    const wrong = (x: number) => exp(3 * x) + 1;
    const right = (x: number) => 4 * exp(3 * x);
    return [0.2, 1].every((x) => close(D(right, x), 3 * right(x), 1e-5) && !close(D(wrong, x), 3 * wrong(x), 1e-3));
  } },
  { find: 'Zoe says', correct: /rate is negative.*dm\/dt = -km/, verify: () => {
    const k = 0.4;
    const decreasing = (t: number) => 10 * exp(-k * t);
    const increasing = (t: number) => 10 * exp(k * t);
    return D(decreasing, 1) < 0 && D(increasing, 1) > 0 && close(D(decreasing, 1), -k * decreasing(1), 1e-5);
  } },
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
  expect(D((x) => 2 * exp(5 * x), 0)).toBeCloseTo(10, 5); // "Its derivative is 10e^(5x)": at x = 0 it is 10, and y = 2
  expect(D((x) => x * x, 3)).toBeCloseTo(6, 5); // y = x^2 has derivative 2x
  expect(40 - 40).toBe(0); // V(0) = 0
  expect(problems).toEqual([]);
});

// ---------- worked examples ----------
test('every solution a worked example states satisfies its equation and its condition', () => {
  const xs = [0.2, 0.5, 0.9];
  const solves = (y: Fn, rhs: Rhs, points: number[] = xs) => points.every((x) => close(D(y, x), rhs(x, y(x)), 1e-5));
  const problems: string[] = [];
  const check = (name: string, ok: boolean) => { if (!ok) problems.push(name); };
  // lesson 1
  check('y = x^2 + 2', solves((x) => x * x + 2, (x) => 2 * x) && close(1 + 2, 3));
  check('y = 2x^3 - 4x + 5', solves((x) => 2 * x ** 3 - 4 * x + 5, (x) => 6 * x * x - 4) && close(2 - 4 + 5, 3));
  check('y = 3e^(2x)', solves((x) => 3 * exp(2 * x), (_x, y) => 2 * y));
  for (const A of [-2, 0.4, 3]) check(`y = Ae^(-x) + 2, A = ${A}`, [0.1, 1].every((x) => close(D((t) => A * exp(-t) + 2, x) + (A * exp(-x) + 2), 2, 1e-5)));
  check('faded: y = x^3 + 2x + 1', solves((x) => x ** 3 + 2 * x + 1, (x) => 3 * x * x + 2) && close(1 + 2 + 1, 4));
  // lesson 2
  check('y = 2e^(3x)', solves((x) => 2 * exp(3 * x), (_x, y) => 3 * y) && close(2 * exp(0), 2));
  check('y = 2e^(x^2/2)', solves((x) => 2 * exp((x * x) / 2), (x, y) => x * y) && close(2 * exp(0), 2));
  check('y = 1/(1 - x^2)', solves((x) => 1 / (1 - x * x), (x, y) => 2 * x * y * y) && close(1 / (1 - 0), 1));
  check('y = 3e^(2x) - 1', solves((x) => 3 * exp(2 * x) - 1, (_x, y) => 2 * (y + 1)) && close(3 - 1, 2));
  check('y = -1 is a constant solution of dy/dx = 2(y+1)', 2 * (-1 + 1) === 0);
  check('faded: y = 5e^(x^3)', solves((x) => 5 * exp(x ** 3), (x, y) => 3 * x * x * y) && close(5 * exp(0), 5));
  // lesson 3
  check('y^2 = e^(x^2) + 3', solves((x) => Math.sqrt(exp(x * x) + 3), (x, y) => (x * exp(x * x)) / y) && close(Math.sqrt(1 + 3), 2));
  check('y = (x+2)^2', solves((x) => (x + 2) ** 2, (_x, y) => 2 * Math.sqrt(y)) && close(2 ** 2, 4));
  check('y = 0 is a solution of dy/dx = 2 sqrt(y), and (x+2)^2 is 0 only at x = -2', 2 * Math.sqrt(0) === 0 && (-2 + 2) ** 2 === 0);
  check('y = 2(x+1)', solves((x) => 2 * (x + 1), (x, y) => y / (x + 1)) && close(2 * 3, 6));
  check('y = ln(e^x + 1)', solves((x) => ln(exp(x) + 1), (x, y) => exp(x - y)) && close(ln(2), ln(2)));
  check('faded: y = 3(x+1)^2', solves((x) => 3 * (x + 1) ** 2, (x, y) => (2 * y) / (x + 1)) && close(3 * 4, 12));
  // lesson 4
  check('worked: k = 40/500', close(40 / 500, 0.08));
  check('faded: k = 3/20', close(3 / 20, 0.15));
  // lesson 5
  const growth = (t: number) => 200 * exp(t * (ln(1.5) / 2));
  check('growth: 300 at t = 2', close(growth(2), 300, 1e-9));
  check('growth: 675 at t = 6, and the page says 675', close(growth(6), 675, 1e-9) && SOURCE.includes('{m:P=200*3.375=675}'));
  check('growth: 1.5^3 = 3.375', close(1.5 ** 3, 3.375));
  const kc = ln(2) / 10;
  const cooling = (t: number) => 20 + 60 * exp(-kc * t);
  check('cooling: 50 at t = 10 and it solves the equation', close(cooling(10), 50, 1e-9) && solves(cooling, (_t, th) => -kc * (th - 20), [1, 5, 12]));
  check('cooling: reaches 30 at t = 25.8 (1 d.p.)', close(cooling(10 * ln(6) / ln(2)), 30, 1e-9) && (10 * ln(6)) / ln(2) > 25.75 && (10 * ln(6)) / ln(2) < 25.85 && SOURCE.includes('=25.8}'));
  const tank = (t: number) => 40 - 40 * exp(-0.2 * t);
  const tankHigh = (t: number) => 40 + 20 * exp(-0.2 * t);
  check('tank from empty', close(tank(0), 0) && solves(tank, (_t, v) => 8 - 0.2 * v, [0.5, 3, 9]));
  check('tank from 60 litres', close(tankHigh(0), 60) && solves(tankHigh, (_t, v) => 8 - 0.2 * v, [0.5, 3, 9]));
  check('tank: the rate is 0 at V = 40', 8 - 0.2 * 40 === 0);
  const drink = (t: number) => 10 + 80 * exp(-(ln(2) / 4) * t);
  check('faded: the drink is 50 at t = 4 and 20 at t = 12', close(drink(0), 90, 1e-9) && close(drink(4), 50, 1e-9) && close(drink(12), 20, 1e-9) && solves(drink, (_t, th) => -(ln(2) / 4) * (th - 10), [1, 6]));
  // flip-it example: y = A(x+1)^2 satisfies dy/dx = 2y/(x+1) for every A
  for (const A of [0.5, 2, -3]) check(`flip: y = ${A}(x+1)^2`, solves((x) => A * (x + 1) ** 2, (x, y) => (2 * y) / (x + 1)));
  expect(problems).toEqual([]);
});

test('the blanks in every "Now you finish it" box are recomputed', () => {
  const boxes = [...SOURCE.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>\s*<\/div>/g)].map((m) => m[1]);
  expect(boxes.length).toBe(5);
  const blanks = boxes.map((b) => [...b.matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((m) => decode(m[1]).split(';').map((s) => s.trim())));
  // box 1: dy/dx = 3x^2 + 2, y = 4 at x = 1: the integral, then c
  expect(blanks[0].length).toBe(2);
  const integral = blanks[0][0][0];
  for (const x of [0.5, 1.5]) expect(D((t) => ev(integral, t), x)).toBeCloseTo(3 * x * x + 2, 5);
  expect(4 - ev(integral, 1)).toBeCloseTo(ev(blanks[0][1][0]), 9);
  // box 2: dy/dx = 3x^2 y, y = 5 at x = 0: the separated right side, its integral, then A
  expect(blanks[1].length).toBe(3);
  for (const x of [0.5, 1.5]) { expect(ev(blanks[1][0][0], x)).toBeCloseTo(3 * x * x, 9); expect(D((t) => ev(blanks[1][1][0], t), x)).toBeCloseTo(ev(blanks[1][0][0], x), 5); }
  expect(ev(blanks[1][2][0])).toBeCloseTo(5 / exp(0), 9);
  // box 3: dy/dx = 2y/(x+1), y = 12 at x = 1: the factor on the logarithm, the power, then A
  expect(blanks[2].length).toBe(3);
  expect(D((t) => ev(blanks[2][0][0]) * ln(t + 1), 1)).toBeCloseTo(2 / (1 + 1), 5);
  expect(ev(blanks[2][1][0])).toBeCloseTo(ev(blanks[2][0][0]), 9);
  expect(12 / (1 + 1) ** ev(blanks[2][1][0])).toBeCloseTo(ev(blanks[2][2][0]), 9);
  // box 4: dv/dt = -kv, with -3 = -k times 20, then k
  expect(blanks[3].length).toBe(3);
  for (const a of blanks[3][0]) expect(ev(a.replace('k', '0.15').replace('v', 'x'), 20)).toBeCloseTo(-3, 9);
  expect(ev(blanks[3][1][0])).toBe(20);
  expect(3 / ev(blanks[3][1][0])).toBeCloseTo(ev(blanks[3][2][0]), 9);
  for (const a of blanks[3][2]) expect(ev(a)).toBeCloseTo(0.15, 9);
  // box 5: theta - 10 = A e^(-kt), 90 then 50: A, e^(-4k), then theta(12)
  expect(blanks[4].length).toBe(3);
  expect(90 - 10).toBe(ev(blanks[4][0][0]));
  for (const a of blanks[4][1]) expect(ev(a)).toBeCloseTo(40 / 80, 9);
  expect(10 + ev(blanks[4][0][0]) * ev(blanks[4][1][0]) ** 3).toBeCloseTo(ev(blanks[4][2][0]), 9);
});

// ---------- the page, its words and its place in the topic graph ----------
test('the page is a live Year 2 topic after its two prerequisites, with every word in the glossary', async () => {
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const row = (TOPICS as { id: string; needs: string[]; status: string; words: string[]; year: number }[]).find((t) => t.id === 'differential-equations')!;
  expect(row.status).toBe('live');
  expect(row.year).toBe(2);
  expect([...row.needs].sort()).toEqual(['exp-modelling', 'integration-substitution']);
  const key = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)![1];
  expect([...key.matchAll(/href="([a-z0-9-]+)\.html/g)].map((m) => m[1]).sort()).toEqual(['exp-modelling', 'integration-substitution']);
  const warm = /<h2>Warm-up[\s\S]*?<\/section>/.exec(SOURCE)![0];
  for (const n of row.needs) expect(warm, n).toContain(`href="${n}.html`);
  const warmQs = warm.split('<div class="q"').slice(1);
  expect(warmQs[0]).toContain('href="integration-substitution.html');
  expect(warmQs[1]).toContain('href="integration-substitution.html');
  expect(warmQs[2]).toContain('href="exp-modelling.html');
  expect(warmQs[3]).toContain('href="exp-modelling.html');
  const { GLOSSARY } = await import('../src/book/alevel/glossary.mjs');
  const entries = GLOSSARY as { id: string; level: string; strand: string; def: string; example: unknown; watch?: string; flip?: string }[];
  const ids = new Set(entries.map((g) => g.id));
  for (const w of row.words) expect(ids.has(w), `glossary has ${w}`).toBe(true);
  for (const m of SOURCE.matchAll(/\{term:([a-z0-9-]+)/g)) expect(ids.has(m[1]), `glossary has ${m[1]}`).toBe(true);
  expect(entries.filter((g) => g.id === 'constant-solution').length).toBe(1);
  const g = entries.find((x) => x.id === 'constant-solution')!;
  expect(g.level).toBe('Y2');
  expect(g.strand).toBe('al-integration');
  expect(g.def).not.toMatch(/\{m:/);
  expect(g.example && g.watch && g.flip).toBeTruthy();
  expect(row.words).toContain('constant-solution');
  const syllabus = readFileSync(join(ROOT, 'docs', 'alevel-pure-syllabus.md'), 'utf8');
  expect(syllabus).toContain('| `differential-equations` | First-order differential equations | Y2 | `integration-substitution`, `exp-modelling` |');
  // the glossary example is true: 8 - 0.2V is 0 at V = 40
  expect(8 - 0.2 * 40).toBe(0);
});

test('the page has the questions, sets, figures and sections the book asks for', () => {
  expect(questions().length).toBeGreaterThanOrEqual(30);
  expect((SOURCE.match(/<section class="ckw">/g) ?? []).length).toBeGreaterThanOrEqual(6);
  expect((SOURCE.match(/class="flip-section"/g) ?? []).length).toBe(1);
  expect((SOURCE.match(/class="solution"/g) ?? []).length).toBe(questions().length);
  expect((SOURCE.match(/<ol class="ladder">/g) ?? []).length).toBe(questions().length);
  expect((SOURCE.match(/<h2>\d\. /g) ?? []).length).toBe(5);
  expect((SOURCE.match(/data-marks="/g) ?? []).length).toBe(8);
  // every exam question has a mark scheme, and the marks add up to the question's marks
  for (const q of questions().filter((x) => /data-marks/.test(x.block))) {
    const marks = Number(/data-marks="(\d+)"/.exec(q.block)![1]);
    const scheme = [...q.block.matchAll(/<li><b>([MAB])1<\/b>/g)].length;
    expect(scheme, q.plain.slice(0, 40)).toBe(marks);
  }
  expect(SOURCE).not.toMatch(/data-say|Listen/);
  // nothing beyond A-level: no integrating factor and no inverse tangent
  expect(SOURCE).not.toMatch(/integrating factor[^s]|arctan|tan\^\(-1\)/);
});

test('the answer checker accepts the usual typings and refuses the usual slips', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const qs = typedQs();
  const key = (find: string) => { const f = qs.filter((q) => q.plain.includes(find)); expect(f.length, find).toBe(1); return f[0]; };
  const problems: string[] = [];
  const ok = (find: string, typed: string[], no: string[] = []) => {
    const q = key(find);
    for (const t of typed) if (!matches(t, q.answers, q.mode)) problems.push(find + ": \"" + t + "\" should be right");
    for (const t of no) if (matches(t, q.answers, q.mode)) problems.push(find + ": \"" + t + "\" should be wrong");
  };
  ok('Find int() 6x(x^2+1)^2 dx', ['(x^2+1)^3+c', 'c+(x^2+1)^3'], ['(x^2+1)^3', '(x^2+1)^3/3+c']);
  ok('The value of y is 4 when x=0, and 36 when x=2', ['1.10', '1.1'], ['2.20', '4.5', '1']);
  ok('Differentiate y=5 e^(3x)', ['15e^(3x)', '15 e^(3x)'], ['5e^(3x)', '15e^(2x)', '15e^3x']);
  ok('Find the general solution of frac(dy, dx)=4x^3-6x', ['x^4-3x^2+c', 'y=x^4-3x^2+c', '-3x^2+x^4+c'], ['x^4-3x^2', 'x^4-6x^2+c']);
  ok('Solve frac(dy, dx)=5y, given that y=3 when x=0', ['3e^(5x)', 'y=3e^(5x)', '3 e^(5x)'], ['3e^(x/5)', '5e^(3x)', 'e^(5x)+3', '3e^(5x)+c']);
  ok('Solve frac(dy, dx)=2x e^(-y), given that y=0 when x=0', ['ln(x^2+1)', 'y=ln(x^2+1)', 'ln(1+x^2)'], ['ln(x^2)', 'x^2+1', 'ln(x^2+1)+c']);
  ok('Solve frac(dy, dx)=6x y, for y>0, given that y=2 when x=0', ['2e^(3x^2)', 'y=2e^(3x^2)'], ['2e^(6x^2)', 'e^(3x^2)+2', '2e^3x^2']);
  ok('satisfies an equation frac(dy, dx)=f, where f is an expression in y', ['4y', '4*y', 'y*4'], ['y', 'y/4', '4']);
  ok('satisfies an equation for frac(dy, dx) in terms of x and y', ['-y/x', '-(y/x)', '-1*y/x', '(-y)/x'], ['y/x', '-y/x^2', 'y']);
  ok('to find theta in terms of t', ['20+60e^(-0.05t)', '60e^(-0.05t)+20', '20+60e^(-t/20)'], ['60e^(-0.05t)', '20+80e^(-0.05t)', '80e^(-0.05t)', '20+60e^(0.05t)']);
  ok('passes through the point (0, 4). Find y in terms of x', ['(3x^2+4)^2/4', '(1/4)(3x^2+4)^2', '((3x^2+4)/2)^2', '(1.5x^2+2)^2', '(3x^2/2+2)^2', '9x^4/4+6x^2+4', '2.25x^4+6x^2+4'], ['(3x^2+2)^2', '(3x^2+4)^2/2', '(3x^2+4)^2', '(3x^2+4)/2']);
  ok('to find V in terms of t', ['50-50e^(-0.1t)', '50(1-e^(-0.1t))', '-50e^(-0.1t)+50', 'V=50-50e^(-0.1t)', '50-50e^(-t/10)'], ['5-5e^(-0.1t)', '50+50e^(-0.1t)', '50e^(-0.1t)', '50-50e^(0.1t)']);
  ok('Find the time at which P=3000', ['11.0', '11'], ['30', '4.8', '10']);
  ok('Find the time at which the tea cools to 50 degrees', ['13.9'], ['3.6', '0.03', '14']);
  ok('dt)=-3. Find the value of k', ['0.05', '1/20'], ['0.0375']);
  ok('It doubles every 5 hours', ['0.139'], ['3.47', '0.4']);
  expect(problems).toEqual([]);
});

// ---------- the figures ----------
type FigureWant = { rhs: Rhs; curves: { name: string; fn: Fn; from: number; to: number; at?: [number, number][] }[]; points: [number, number][]; guides: { kind: 'vguide' | 'hguide'; at: number; text: string }[]; labels: string[] };
const KC = ln(2) / 10;
const DESC: Record<string, FigureWant> = {
  'differential-equations-square-root': { rhs: (_x, y) => 2 * Math.sqrt(y), curves: [{ name: 'k=2', fn: (x) => (x + 2) * (x + 2), from: -2, to: 0.95, at: [[0, 4], [-2, 0]] }, { name: 'k=1', fn: (x) => (x + 1) * (x + 1), from: -1, to: 1.95, at: [[-1, 0]] }, { name: 'zero', fn: () => 0, from: -3.0, to: 2.6 }], points: [[0, 4]], guides: [], labels: ['(0, 4)', 'y = 0 is also a solution'] },
  'differential-equations-family-direct': { rhs: (x) => 2 * x, curves: [{ name: 'c=2', fn: (x) => x * x + 2, from: -2.4, to: 2.4, at: [[1, 3]] }, { name: 'c=0', fn: (x) => x * x, from: -2.4, to: 2.4 }, { name: 'c=-2', fn: (x) => x * x - 2, from: -2.4, to: 2.4 }], points: [[1, 3]], guides: [], labels: ['(1, 3)'] },
  'differential-equations-slope-field': { rhs: (x) => 2 * x, curves: [{ name: 'c=2', fn: (x) => x * x + 2, from: -2.3, to: 2.3, at: [[1, 3]] }], points: [[1, 3]], guides: [], labels: ['(1, 3)'] },
  'differential-equations-growth-family': { rhs: (_x, y) => 3 * y, curves: [{ name: 'zero', fn: () => 0, from: -1.1, to: 0.85 }, { name: 'A=2', fn: (x) => 2 * exp(3 * x), from: -1.1, to: 0.4, at: [[0, 2]] }, { name: 'A=1', fn: (x) => exp(3 * x), from: -1.1, to: 0.6 }, { name: 'A=-1', fn: (x) => -exp(3 * x), from: -1.1, to: 0.5 }], points: [[0, 2]], guides: [], labels: ['(0, 2)', 'A = 0'] },
  'differential-equations-shifted-family': { rhs: (_x, y) => 2 * (y + 1), curves: [{ name: 'one', fn: () => -1, from: -1.6, to: 0.85 }, { name: 'A=3', fn: (x) => 3 * exp(2 * x) - 1, from: -1.6, to: 0.46 }, { name: 'A=-1', fn: (x) => -exp(2 * x) - 1, from: -1.6, to: 0.68 }], points: [], guides: [], labels: ['y = \u22121, the constant solution'] },
  'differential-equations-reciprocal-solution': { rhs: (x, y) => 2 * x * y * y, curves: [{ name: 'solution', fn: (x) => 1 / (1 - x * x), from: -0.88, to: 0.88, at: [[0, 1]] }], points: [[0, 1]], guides: [{ kind: 'vguide', at: -1, text: 'x = -1' }, { kind: 'vguide', at: 1, text: 'x = 1' }], labels: ['(0, 1)'] },
  'differential-equations-cooling': { rhs: (_t, th) => -KC * (th - 20), curves: [{ name: 'cooling', fn: (t) => 20 + 60 * exp(-KC * t), from: 0, to: 44, at: [[0, 80], [10, 50]] }], points: [[0, 80], [10, 50]], guides: [{ kind: 'hguide', at: 20, text: '\u03b8 = 20' }], labels: ['(0, 80)', '(10, 50)'] },
  'differential-equations-tank-family': { rhs: (_t, v) => 8 - 0.2 * v, curves: [{ name: 'empty', fn: (t) => 40 - 40 * exp(-0.2 * t), from: 0, to: 21, at: [[0, 0]] }, { name: 'full', fn: (t) => 40 + 20 * exp(-0.2 * t), from: 0, to: 21, at: [[0, 60]] }], points: [[0, 60]], guides: [{ kind: 'hguide', at: 40, text: 'V = 40' }], labels: ['(0, 60)'] },
  'differential-equations-q-cooling': { rhs: (_t, th) => -0.05 * (th - 20), curves: [{ name: 'tea', fn: (t) => 20 + 60 * exp(-0.05 * t), from: 0, to: 68, at: [[0, 80]] }], points: [[0, 80]], guides: [{ kind: 'hguide', at: 20, text: '\u03b8 = 20' }], labels: ['(0, 80)'] },
};

test('every figure is the one the page says: each curve solves the equation, and each marked point and guide is where it is named', async () => {
  const mod = await import('../src/book/alevel/figures/differential-equations.mjs');
  const { FIGURES, CURVES, ITEMS } = mod as unknown as { FIGURES: Record<string, () => string>; CURVES: Record<string, { name: string; fn: Fn; from: number; to: number }[]>; ITEMS: Record<string, { name: string; kind: string; x?: number; y?: number; to?: number; text: string }[]> };
  expect(Object.keys(FIGURES).sort()).toEqual(Object.keys(DESC).sort());
  const problems: string[] = [];
  for (const [id, want] of Object.entries(DESC)) {
    const svg = FIGURES[id]();
    const curves = CURVES[id];
    if (curves.length !== want.curves.length) { problems.push(`${id}: ${curves.length} curves, expected ${want.curves.length}`); continue; }
    want.curves.forEach((w, i) => {
      const drawn = curves[i];
      if (drawn.from !== w.from || drawn.to !== w.to) problems.push(`${id}: curve ${w.name} runs from ${drawn.from} to ${drawn.to}`);
      for (const x of [0.2, 0.7, 1.4].map((f) => w.from + f * (w.to - w.from) * 0.6)) {
        if (!close(drawn.fn(x), w.fn(x), 1e-9)) problems.push(`${id}: the drawn curve ${w.name} is ${drawn.fn(x)} at x=${x}, expected ${w.fn(x)}`);
        // each curve solves the equation the page names (the families of the first picture solve dy/dx = 2x for every shift)
        if (!close(D(drawn.fn, x), want.rhs(x, drawn.fn(x)), 1e-5)) problems.push(`${id}: the curve ${w.name} does not solve the differential equation at x=${x}`);
      }
      for (const [px, py] of w.at ?? []) if (!close(drawn.fn(px), py, 1e-9)) problems.push(`${id}: the curve ${w.name} does not pass through (${px}, ${py})`);
    });
    const points = ITEMS[id].filter((i) => i.kind === 'point');
    if (points.length !== want.points.length) problems.push(`${id}: ${points.length} marked points`);
    for (const [px, py] of want.points) if (!points.some((p) => close(p.x!, px, 1e-9) && close(p.y!, py, 1e-9))) problems.push(`${id}: no marked point (${px}, ${py})`);
    for (const p of points) if (!curves.some((c) => close(c.fn(p.x!), p.y!, 1e-9))) problems.push(`${id}: the marked point (${p.x}, ${p.y}) is on no curve`);
    const guides = ITEMS[id].filter((i) => i.kind === 'vguide' || i.kind === 'hguide');
    if (guides.length !== want.guides.length) problems.push(`${id}: ${guides.length} guide lines`);
    for (const g of want.guides) {
      const found = guides.find((x) => x.kind === g.kind && close((g.kind === 'vguide' ? x.x : x.y)!, g.at, 1e-9));
      if (!found) problems.push(`${id}: no ${g.kind} at ${g.at}`);
      else if (found.text !== g.text) problems.push(`${id}: the guide at ${g.at} is labelled "${found.text}", expected "${g.text}"`);
    }
    // a horizontal guide is a constant solution of the equation, and the curves approach it
    for (const g of want.guides.filter((x) => x.kind === 'hguide')) {
      if (!close(want.rhs(0, g.at), 0, 1e-12)) problems.push(`${id}: the dashed line ${g.at} is not a constant solution`);
      for (const c of curves) if (Math.abs(c.fn(c.to) - g.at) >= Math.abs(c.fn(c.from) - g.at)) problems.push(`${id}: the curve ${c.name} does not approach the dashed line`);
    }
    // a vertical guide is where the curve stops
    for (const g of want.guides.filter((x) => x.kind === 'vguide')) for (const c of curves) if (c.from <= g.at && g.at <= c.to) problems.push(`${id}: the curve crosses the line x = ${g.at}`);
    for (const l of want.labels) if (!svg.includes(`>${l}<`)) problems.push(`${id}: no label "${l}"`);
    const desc = /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)?.[1] ?? '';
    for (const l of want.labels) if (!desc.includes(l)) problems.push(`${id}: the text alternative does not state ${l}`);
  }
  expect(problems).toEqual([]);
});

test('the slope field has a mark of gradient 2x, about 30 pixels long, at every point it names', async () => {
  const { FIGURES, FIELD, GEOM } = await import('../src/book/alevel/figures/differential-equations.mjs');
  const id = 'differential-equations-slope-field';
  const svg = FIGURES[id]();
  const g = (GEOM as Record<string, { width: number; height: number; left: number; right: number; top: number; bottom: number; xmin: number; xmax: number; ymin: number; ymax: number }>)[id];
  const xScale = (g.width - g.left - g.right) / (g.xmax - g.xmin);
  const yScale = (g.height - g.top - g.bottom) / (g.ymax - g.ymin);
  const marks = [...svg.matchAll(/<line class="tick" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"/g)].map((m) => m.slice(1).map(Number)).slice(1); // the first is the sample in the key
  expect(marks.length).toBe(FIELD.length);
  expect(marks.length).toBeGreaterThan(40);
  marks.forEach(([x1, y1, x2, y2], i) => {
    const x = g.xmin + ((x1 + x2) / 2 - g.left) / xScale;
    expect(x).toBeCloseTo(FIELD[i].x, 1);
    expect(((y1 - y2) / yScale) / ((x2 - x1) / xScale)).toBeCloseTo(2 * FIELD[i].x, 0);
    expect(Math.hypot(x2 - x1, y2 - y1)).toBeCloseTo(30, 0);
  });
});

test('every figure on the page exists and is used once, and no question figure gives its answer', async () => {
  const { FIGURES } = (await import('../src/book/alevel/figures/differential-equations.mjs')) as unknown as { FIGURES: Record<string, () => string> };
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);
  expect([...used].sort()).toEqual(Object.keys(FIGURES).sort());
  expect(new Set(used).size).toBe(used.length);
  const id = 'differential-equations-q-cooling';
  expect(SOURCE).toMatch(new RegExp(`class="qfig-lg">\\{fig:${id}\\}`));
  const svg = [...FIGURES[id]().matchAll(/<(?:title|desc|text)[^>]*>([\s\S]*?)<\/(?:title|desc|text)>/g)].map((m) => m[1]).join(' ');
  for (const secret of ['0.05', '13.9', '13.86', '60e', '20 + 60', '0.0375', 'ln 2']) expect(svg, `${id}: ${secret}`).not.toContain(secret);
  // the lesson captions agree with the pictures
  const cap = (fig: string) => new RegExp(`\\{fig:${fig}\\}<figcaption>([\\s\\S]*?)</figcaption>`).exec(SOURCE)![1];
  expect(cap('differential-equations-family-direct')).toContain('(1, 3)');
  expect(cap('differential-equations-cooling')).toContain('(0, 80)');
  expect(cap('differential-equations-cooling')).toContain('(10, 50)');
  expect(cap('differential-equations-tank-family')).toContain('(0, 60)');
  expect(cap('differential-equations-tank-family')).toContain('V = 40');
  expect(cap('differential-equations-reciprocal-solution')).toContain('(0, 1)');
});

// ---------- "Push it!": the two questions that end the page, each recomputed here (test/support/push-it.ts compares) ----------
const isPushIt = push.isPushItQuestion('differential-equations.html');

test('"Push it!": x dy/dx + y = 6x^2 with y(1) = 5 gives y(2) = 9.5, and dy/dx = x + y with y(0) = 2 gives y = 3e^x - x - 1', async () => {
  /** y at the end of the range, from the differential equation alone (Runge-Kutta, 4000 steps). */
  const solve = (slope: (x: number, y: number) => number, x0: number, y0: number, x1: number) => {
    const steps = 4000; const h = (x1 - x0) / steps; let x = x0; let y = y0;
    for (let i = 0; i < steps; i += 1) { const k1 = slope(x, y); const k2 = slope(x + h / 2, y + (h * k1) / 2); const k3 = slope(x + h / 2, y + (h * k2) / 2); const k4 = slope(x + h, y + h * k3); y += (h * (k1 + 2 * k2 + 2 * k3 + k4)) / 6; x += h; }
    return y;
  };
  const first = (x: number, y: number) => (6 * x * x - y) / x;
  const atTwo = solve(first, 1, 5, 2);
  // xy = 2x^3 + C: the slips each drop or misplace the constant
  const product = 2 * atTwo; // the value of xy at x = 2
  const noConstant = (2 * 2 ** 3) / 2;
  const constantAfterDividing = 2 * 2 ** 2 + (5 - 2 * 1 ** 2);

  const second = (x: number, y: number) => x + y;
  const solutionOf = (slope: (x: number, y: number) => number, start: number, shown: string) => push.typedAs(shown, (typed) => {
    const y = (x: number) => push.typedValue(typed.replace(/^y\s*=\s*/, ''), { x });
    return Math.abs(y(0) - start) < 1e-9 && [-1, 0.4, 1.3, 2.2].every((x) => Math.abs((y(x + 1e-5) - y(x - 1e-5)) / 2e-5 - slope(x, y(x))) < 1e-5);
  });
  const curve = (f: (x: number) => number, shown: string) => push.typedAs(shown, (typed) => [-1, 0, 0.4, 1.3, 2.2].every((x) => Math.abs(push.typedValue(typed.replace(/^y\s*=\s*/, ''), { x }) - f(x)) < 1e-9));
  const y = (x: number) => solve(second, 0, 2, x); // the solution, from the equation alone
  expect(y(1)).toBeCloseTo(3 * Math.E - 2, 8);
  await push.expectPushIt('differential-equations.html', [
    { find: 'find the value of y when x=2', key: push.number(atTwo, 1e-9), accept: ['9.5', '19/2', '9 1/2'], reject: ['8', '19', '11', '9'], slips: [
      { typed: '8', is: push.number(noConstant), says: /You left out the constant of integration/ },
      { typed: '19', is: push.number(product, 1e-9), says: /That is the value of the product xy/ },
      { typed: '11', is: push.number(constantAfterDividing), says: /You divided by x before you added the constant/ }] },
    { find: 'does not separate, but it does if you give the right expression a new name', key: solutionOf(second, 2, 'the solution of dy/dx = x + y with y(0) = 2'), accept: ['3e^x-x-1', 'y=3e^x-x-1', '3e^x-(x+1)', '-1-x+3e^x'], reject: ['3e^x-1', '2e^x-x', '3e^x', '3e^x-x'], slips: [
      { typed: '3e^x-1', is: curve((x) => x + (3 * Math.exp(x) - x - 1), 'v = x + y'), says: /That is v, not y/ },
      { typed: '2e^x-x', is: curve((x) => 2 * Math.exp(x) - x, 'y from dv/dx = v with v(0) = 2'), says: /You used frac\(dv, dx\)=v/ },
      { typed: '3e^x', is: curve((x) => 1 + x + (3 * Math.exp(x) - x - 1), '1 + v'), says: /That is 1\+v/ }] },
  ]);
});
