import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { unbracketedTrigSnippets } from './support/trig-brackets';
import * as push from './support/push-it';

// Checks for the Parametric equations page that a general test cannot make:
//   - every typed key is RECOMPUTED here from the question's own numbers, by brute force (a curve is sampled and every key is
//     evaluated on it, an equation in t is solved by scanning, a range is found by scanning), and rounded the way the question says;
//   - every wrong-answer value is recomputed from the slip its message names, and the message is checked for that slip;
//   - every multiple-choice key is decided from the maths, never from the option's wording;
//   - every blank in a "Now you finish it" is recomputed, and never printed in its own step or the step after it;
//   - the rules the lessons state (the conditions for eliminating the parameter, the circle, the limits on x, symmetry, the
//     discriminant for a touching line) are checked against a brute-force scan, with the condition each rule needs;
//   - every worked example's numbers are recomputed;
//   - every drawn curve is read back from the SVG path and compared with the two functions x(t), y(t) the page says it is, every
//     marked point is where it is named, every label is nearest its own point, no label sits on a curve, labels keep 4px apart,
//     and no SVG text leaves the picture.
const ROOT = join(__dirname, '..');
const SOURCE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'parametric.html'), 'utf8');
const DEG = String.fromCharCode(0xb0);
const THETA = String.fromCharCode(0x3b8);
const MINUS = String.fromCharCode(0x2212);
const ROOTSIGN = String.fromCharCode(0x221a);
const LE = String.fromCharCode(0x2264);
const PM = String.fromCharCode(0xb1);

type Fn = (x: number) => number;
const close = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const typedList = (xs: number[]) => [...xs].sort((a, b) => a - b).map((v) => String(v + 0)).join(' or ');
const clean = (v: number) => Math.round(v * 1e9) / 1e9 + 0;
const cleanStr = (v: number) => String(clean(v));
const r1 = (v: number) => Math.round(v * 10) / 10 + 0;

// ---------- trigonometry in degrees, written here and not taken from the figure code ----------
const RAD = Math.PI / 180;
const S = (d: number) => Math.sin(d * RAD);
const C = (d: number) => Math.cos(d * RAD);
const T = (d: number) => Math.tan(d * RAD);

// ---------- curves: x(t), y(t) over an interval, sampled and scanned ----------
type Curve = { x: Fn; y: Fn; t0: number; t1: number };
const cv = (x: Fn, y: Fn, t0: number, t1: number): Curve => ({ x, y, t0, t1 });
const grid = (c: Curve, n: number) => Array.from({ length: n + 1 }, (_, i) => c.t0 + ((c.t1 - c.t0) * i) / n);
/** The least and greatest value of x (or y) over the curve's range of t, by a scan of 20001 points. */
function rangeOf(c: Curve, which: 'x' | 'y'): { lo: number; hi: number } {
  const f = which === 'x' ? c.x : c.y;
  let lo = Infinity;
  let hi = -Infinity;
  for (const t of grid(c, 20000)) { const v = f(t); if (v < lo) lo = v; if (v > hi) hi = v; }
  return { lo, hi };
}
/** Every root of f in [lo, hi]: sign changes, exact zeros, and touching roots (a minimum of |f| that reaches 0). */
function roots(f: Fn, lo: number, hi: number): number[] {
  const n = 200000;
  const h = (hi - lo) / n;
  const out: number[] = [];
  const bisect = (a: number, b: number) => {
    let fa = f(a);
    for (let k = 0; k < 80; k += 1) { const m = (a + b) / 2; const fm = f(m); if (Math.sign(fm) === Math.sign(fa)) { a = m; fa = fm; } else b = m; }
    return (a + b) / 2;
  };
  let prevY = f(lo);
  let prevPrevY = NaN;
  if (Math.abs(prevY) < 1e-12) out.push(lo);
  for (let i = 1; i <= n; i += 1) {
    const x = lo + i * h;
    const y = f(x);
    if (Number.isFinite(y) && Number.isFinite(prevY) && Math.sign(y) !== Math.sign(prevY) && Math.abs(y) > 1e-12 && Math.abs(prevY) > 1e-12) out.push(bisect(x - h, x));
    else if (Math.abs(y) <= 1e-12) out.push(x);
    // a touching root: |f| has a local minimum here that is (almost) 0
    if (Number.isFinite(prevPrevY) && Math.abs(prevY) < Math.abs(prevPrevY) && Math.abs(prevY) < Math.abs(y) && Math.abs(prevY) < 1e-5) {
      let a = x - 2 * h;
      let b = x;
      for (let k = 0; k < 80; k += 1) { const m1 = a + (b - a) / 3; const m2 = b - (b - a) / 3; if (Math.abs(f(m1)) < Math.abs(f(m2))) b = m2; else a = m1; }
      const r = (a + b) / 2;
      if (Math.abs(f(r)) < 1e-9) out.push(r);
    }
    prevPrevY = prevY;
    prevY = y;
  }
  const sorted = out.sort((a, b) => a - b);
  return sorted.filter((v, i) => i === 0 || v - sorted[i - 1] > 1e-3);
}
/** The solutions rounded to 1 decimal place, refusing a value too close to a rounding boundary to be safe. */
const roots1 = (f: Fn, lo: number, hi: number) => roots(f, lo, hi).map((v) => {
  if (Math.abs(v * 10 - Math.floor(v * 10) - 0.5) < 0.01) throw new Error(`the solution ${v} is too close to a rounding boundary`);
  return r1(v);
});
/** Solutions that must be exact (whole numbers or halves). */
const rootsExact = (f: Fn, lo: number, hi: number) => roots(f, lo, hi).map((v) => { const r = Math.round(v * 1e4) / 1e4; if (Math.abs(r - v) > 1e-3) throw new Error(`${v} is not exact`); return r + 0; });
/** The greatest value of f over [lo, hi] and where it first happens. */
function peak(f: Fn, lo: number, hi: number, n = 200000): { value: number; at: number } {
  let best = { value: -Infinity, at: lo };
  for (let i = 0; i <= n; i += 1) { const x = lo + ((hi - lo) * i) / n; const y = f(x); if (y > best.value + 1e-12) best = { value: y, at: x }; }
  return best;
}
const trough = (f: Fn, lo: number, hi: number) => { const p = peak((x) => -f(x), lo, hi); return { value: -p.value, at: p.at }; };

// ---------- reading the page's questions ----------
const ENTITIES: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"', minus: '-', ldquo: '"', rdquo: '"', rsquo: "'", nbsp: ' ', times: '*', sup2: '^2', sup3: '^3', sup1: '1', hellip: '...', middot: '.', deg: DEG, le: '<=', ge: '>=', theta: THETA, radic: ROOTSIGN };
const decode = (t: string) => t.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&([a-z0-9]+);/gi, (m, n) => ENTITIES[n] ?? m);
// a "<" inside {m:...} is maths (a<=x), not a tag: protect it before the tags are removed
const plain = (h: string) => decode(h.replace(/\{m:([^}]*)\}/g, (_, t: string) => t.replace(/</g, '&lt;')).replace(/<[^>]+>/g, '').replace(/\{m:/g, '').replace(/\}/g, '')).replace(/\s+/g, ' ').trim();

/** A typed number or a fraction or a root as a number. */
function evalNum(raw: string): number {
  let s = raw.replace(/\s+/g, '').replace(/deg|\u00b0/g, '').replace(new RegExp(ROOTSIGN, 'g'), 'sqrt').replace(new RegExp(MINUS, 'g'), '-');
  s = s.replace(/sqrt\(([^()]*)\)/g, 'Math.sqrt($1)').replace(/sqrt(\d+(?:\.\d+)?)/g, 'Math.sqrt($1)');
  s = s.replace(/(\d|\))(?=Math|\()/g, '$1*');
  if (!/^[\d.+\-*/()Math.sqrtPI]*$/.test(s)) throw new Error(`cannot read "${raw}" (${s})`);
  try { return Function(`"use strict"; return (${s})`)() as number; } catch { throw new Error(`cannot read "${raw}" (${s})`); }
}
/** The numbers in a typed answer: a list ("30 or 150"), a pair ("(11, 18)" or "11,18") or one value. */
function valuesOf(t: string): number[] {
  const s = /,/.test(t) ? t.trim().replace(/^\((.*)\)$/, '$1') : t.trim();
  const parts = /\b(?:or|and)\b/.test(s) ? s.split(/\s*\b(?:or|and)\b\s*/) : /^[^(),]+(?:,[^(),]+)+$/.test(s) ? s.split(/\s*,\s*/) : [s];
  return parts.map(evalNum);
}
function sameValue(x: string, y: string, tol = 1e-9, ordered = false): boolean {
  const a = valuesOf(x);
  const b = valuesOf(y);
  if (!ordered) { a.sort((p, q) => p - q); b.sort((p, q) => p - q); }
  return a.length === b.length && a.every((v, i) => close(v, b[i], tol));
}

// ---------- typed algebra (x^2/9, (x+2)^2/9, 6sint, -3+4sin(t)) and equations (x^2+y^2=49) as functions ----------
/** A typed algebra key as a function of named variables (single letters). sin and cos take degrees. */
function alg(src: string): (v: Record<string, number>) => number {
  const s = decode(src).replace(/\s+/g, '').replace(/\u00b2/g, '^2');
  return (vars) => {
    let i = 0;
    const peek = () => s[i];
    const num = () => { const m = /^\d*\.?\d+/.exec(s.slice(i)); if (!m) throw new Error(`number expected in "${src}" at ${i}`); i += m[0].length; return Number(m[0]); };
    const atom = (): number => {
      const c = peek();
      if (c === '(') { i += 1; const v = sum(); if (peek() !== ')') throw new Error(`bracket in "${src}"`); i += 1; return v; }
      if (/[0-9.]/.test(c ?? '')) return num();
      if (s.startsWith('sin', i) || s.startsWith('cos', i)) {
        const name = s.slice(i, i + 3);
        i += 3;
        let arg: number;
        if (peek() === '(') { i += 1; arg = sum(); if (peek() !== ')') throw new Error(`bracket in "${src}"`); i += 1; } else { arg = vars[peek()!]; i += 1; }
        return name === 'sin' ? S(arg) : C(arg);
      }
      if (/[a-z]/.test(c ?? '')) { i += 1; if (!(c! in vars)) throw new Error(`unknown letter ${c} in "${src}"`); return vars[c!]; }
      throw new Error(`unexpected "${c}" in "${src}"`);
    };
    const power = (): number => {
      const base = atom();
      if (peek() === '^') {
        i += 1;
        const neg = peek() === '-';
        if (neg) i += 1;
        const e = peek() === '(' ? atom() : num();
        return base ** (neg ? -e : e);
      }
      return base;
    };
    const product = (): number => {
      let v = power();
      for (;;) {
        const c = peek();
        if (c === '*') { i += 1; v *= power(); } else if (c === '/') { i += 1; v /= power(); } else if (c !== undefined && (c === '(' || /[a-z0-9.]/.test(c))) v *= power(); else return v;
      }
    };
    const sum = (): number => {
      let neg = false;
      while (peek() === '+' || peek() === '-') { if (peek() === '-') neg = !neg; i += 1; }
      let v = product();
      if (neg) v = -v;
      while (peek() === '+' || peek() === '-') { const sign = peek() === '-' ? -1 : 1; i += 1; v += sign * product(); }
      return v;
    };
    const out = sum();
    if (i !== s.length) throw new Error(`trailing text in "${src}" at ${i}`);
    return out;
  };
}
/** An equation "L=R" as the function L - R of x and y. */
function eqn(src: string): (v: Record<string, number>) => number {
  const sides = decode(src).split('=');
  if (sides.length !== 2) throw new Error(`not an equation: "${src}"`);
  const l = alg(sides[0]);
  const r = alg(sides[1]);
  return (v) => l(v) - r(v);
}
/** The limits in a typed answer such as -3<=x<=5 or 5>=x>=-3: [low, high]. */
function limitsOf(src: string): [number, number] {
  const t = decode(src).replace(/\s+/g, '');
  const a = /^(-?[\d.]+)<=x<=(-?[\d.]+)$/.exec(t);
  if (a) return [Number(a[1]), Number(a[2])];
  const b = /^(-?[\d.]+)>=x>=(-?[\d.]+)$/.exec(t);
  if (b) return [Number(b[2]), Number(b[1])];
  throw new Error(`cannot read the limits "${src}"`);
}

type Wrong = { values: string[]; text: string; claimed: boolean };
type Question = { plain: string; mode: string; answers: string[]; wrongs: Wrong[]; hints: string[]; block: string };
function questions(): Question[] {
  return SOURCE.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"')).map((block) => {
    const attrs = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
    const answers = decode(/data-answers="([^"]*)"/.exec(attrs)?.[1] ?? '').split(';').map((x) => x.trim()).filter(Boolean);
    const wrongList = /<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '';
    const wrongs = [...wrongList.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ values: decode(m[1]).split(';').map((x) => x.trim()).filter(Boolean), text: m[2], claimed: false }));
    const hints = [...(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1]));
    return { plain: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''), mode: /data-mode="([^"]*)"/.exec(attrs)?.[1] ?? 'value', answers, wrongs, hints, block };
  });
}

// ---------- the curves of the page's questions (the numbers are typed here again, from the questions) ----------
const L1a = cv((t) => 2 * t + 1, (t) => t * t - 3, -1, 3); // lesson 1 worked examples
const L1b = cv((t) => 4 * t - 1, (t) => 2 * t * t, -10, 10);
const L1c = cv((t) => 7 - 2 * t, (t) => t * t + 3, -10, 10);
const L1d = cv((t) => 2 * t - 1, (t) => t * t + 1, -10, 10);
const L1e = cv((t) => t + 2, (t) => t * t, -2, 1);
const L1f = cv((t) => t * t - 1, (t) => 2 * t, -5, 5);
const L2a = cv((t) => 3 * t - 2, (t) => t * t, -6, 6);
const L2b = cv((t) => t - 4, (t) => 3 * t + 1, -6, 6);
const L2c = cv((t) => 5 * t, (t) => 2 / t, 0.1, 6);
const L2d = cv((t) => Math.exp(t), (t) => 4 * Math.exp(-t), -3, 3);
const L2e = cv((t) => 5 * t - 2, (t) => t * t, 0, 2);
const L2f = cv((t) => t * t, (t) => 3 * t, -6, 6);
const L2g = cv((t) => t * t - 1, (t) => t + 1, 0, 50);
const L3a = cv((t) => 7 * C(t), (t) => 7 * S(t), 0, 360);
const L3b = cv((t) => 3 + 2 * C(t), (t) => -4 + 2 * S(t), 0, 360);
const L3c = cv((t) => 2 + 5 * S(t), (t) => -3 + 5 * C(t), 0, 360);
const L3d = cv((t) => 3 * S(t), (t) => 9 * C(t) ** 2, 0, 360);
const L3e = cv((t) => C(t) ** 2, (t) => S(t) ** 2, 0, 360);
const L3h = cv((t) => S(t) ** 2, (t) => C(t) ** 2, 0, 360);
const L3f = cv((t) => 4 * C(t), (t) => 4 * S(t), 90, 270);
const L3g = cv((t) => 5 * C(t), (t) => 2 * S(t), 0, 360);
const L4a = cv((t) => t - 4, (t) => t * t - 9, -5, 5);
const L4b = cv((t) => t + 5, (t) => t * t + 2 * t, -6, 2);
const L4c = cv((t) => t * t + 1, (t) => t ** 3, -2, 2);
const L4d = cv((t) => t * t - 1, (t) => t ** 3 - t, -3, 3);
const L4e = cv((t) => t + 2, (t) => t * t, 0, 3);
const L4f = cv((t) => 5 - t, (t) => 2 * t, -5, 5);
const L5a = cv((t) => 3 * t, (t) => t * t + 2, -1, 3);
const L5b = cv((t) => t - 2, (t) => t * t - 5 * t, -20, 20);
const L5c = cv((t) => t, (t) => t * t - 5, -20, 20);
const L5d = cv((t) => 2 * t + 1, (t) => t, -1, 3);
const L5e = cv((t) => t, (t) => t * t - 6, -10, 10);
const L6c = cv((t) => 9 * t, (t) => 20 * t - 5 * t * t, 0, 4);
const L6d = cv((t) => 15 * t, (t) => 30 * t - 5 * t * t, 0, 6);
const L6e = cv((t) => 6 * t, (t) => 40 * t - 5 * t * t, 0, 8);
const WHEEL = cv((t) => 15 * S(10 * t), (t) => 18 - 15 * C(10 * t), 0, 36);
// lesson 7: area under a parametric curve
const L7a = cv((t) => t * t + 1, (t) => 3 * t, 0, 5); // worked example 1
const L7b = cv((t) => 10 - t * t, (t) => 2 * t, 0, 3); // worked example 2: x falls as t grows
const L7c = cv((t) => 2 * t, (t) => t * t + 1, 0, 5); // "Now you finish it"
const L7q1 = cv((t) => t * t + 3, (t) => 6 * t, 0, 5);
const L7q2 = cv((t) => 9 - t * t, (t) => 4 * t, 0, 3);
const L7q3 = cv((t) => t ** 3, (t) => t, 0, 5);
const L7mc = cv((t) => t * t, (t) => t + 2, 0, 5);
/** The integral of f from a to b (Simpson's rule: exact for the cubics and below that the page uses; a < b or a > b both work). */
const integral = (f: Fn, a: number, b: number, n = 2000) => {
  const h = (b - a) / n;
  let sum = f(a) + f(b);
  for (let i = 1; i < n; i += 1) sum += f(a + i * h) * (i % 2 === 0 ? 2 : 4);
  return (sum * h) / 3;
};
const derivative = (f: Fn): Fn => (t) => (f(t + 1e-5) - f(t - 1e-5)) / 2e-5;
/**
 * The area between a curve, the x-axis and the lines x = xa and x = xb, found without the page's formula: the curve is sampled
 * very finely and every piece of it between the two lines adds (height of the piece) x (width of the piece).
 */
const areaBetweenLines = (c: Curve, xa: number, xb: number) => {
  const n = 400000;
  let area = 0;
  let previous: [number, number] | undefined;
  for (const t of grid(c, n)) {
    const here: [number, number] = [c.x(t), c.y(t)];
    if (previous && here[0] >= xa - 1e-12 && here[0] <= xb + 1e-12 && previous[0] >= xa - 1e-12 && previous[0] <= xb + 1e-12) area += ((here[1] + previous[1]) / 2) * Math.abs(here[0] - previous[0]);
    previous = here;
  }
  return Math.round(area * 1e6) / 1e6;
};
/** The page's formula: the integral of y dx/dt from the t where x = xa to the t where x = xb, in that order. */
const areaByFormula = (c: Curve, xa: number, xb: number) => {
  const tAt = (x: number) => roots((t) => c.x(t) - x, c.t0, c.t1)[0];
  return integral((t) => c.y(t) * derivative(c.x)(t), tAt(xa), tAt(xb));
};
const MIX1 = cv((t) => 2 * t - 3, (t) => t * t, -20, 20);
const MIX2 = cv((t) => t * t - 2 * t - 3, (t) => 2 * t + 1, -20, 20);
const MIX3 = cv((t) => 3 * C(t), (t) => 3 * S(t), 0, 360);
const MIX4 = cv((t) => Math.exp(t), (t) => Math.exp(2 * t) + 1, -3, 3);
const MIX5 = cv((t) => t * t - 4 * t, (t) => t, -1, 5);
const EC = cv((t) => 3 * t - 1, (t) => t * t - 4 * t, -2, 5); // exam question 1: the curve C
const ED = cv((t) => 4 + 5 * C(t), (t) => -1 + 5 * S(t), 0, 360);
const EB = cv((t) => 8 * t, (t) => 25 * t - 5 * t * t, 0, 5);
const EE = cv((t) => Math.exp(t) + 1, (t) => 2 - Math.exp(t), -8, 8);
const EW = cv((t) => 12 * S(15 * t), (t) => 14 - 12 * C(15 * t), 0, 24);

type Slip = { value: string; says: RegExp; fn?: (v: Record<string, number>) => number; lim?: [number, number] };
/**
 * A check of one typed question. The kinds:
 *   num   the key is a number, a list or a pair, recomputed by `answer`
 *   alg   the key is an expression in the variables `vars`: its value at each point of `pts` is the matching entry of `want`
 *   eq    the key is an equation in x and y that holds at every point of `on` and fails at a point moved off the curve
 *   lim   the key is limits on x: lo <= x <= hi
 */
type Check =
  | { kind: 'num'; find: string; answer: string; ordered?: boolean; slips?: Slip[] }
  | { kind: 'alg'; find: string; vars: string[]; pts: number[][]; want: number[]; slips?: Slip[] }
  | { kind: 'eq'; find: string; on: [number, number][]; slips?: Slip[] }
  | { kind: 'lim'; find: string; lo: number; hi: number; slips?: Slip[] }
  | { kind: 'gt'; find: string; slips?: Slip[] }; // x > b, where b is the whole number just below every value of x(t)

const ts = (c: Curve, n = 13) => grid(c, n);
/** y in terms of x on a curve: x is the variable, y(t) the wanted value. */
const yOfX = (c: Curve, find: string, slips: Slip[] = [], n = 13): Check => ({ kind: 'alg', find, vars: ['x'], pts: ts(c, n).map((t) => [c.x(t)]), want: ts(c, n).map((t) => c.y(t)), slips });
const xOfY = (c: Curve, find: string, slips: Slip[] = [], n = 13): Check => ({ kind: 'alg', find, vars: ['y'], pts: ts(c, n).map((t) => [c.y(t)]), want: ts(c, n).map((t) => c.x(t)), slips });
const onCircle = (c: Curve, find: string, slips: Slip[] = []): Check => ({ kind: 'eq', find, on: ts(c, 24).map((t) => [c.x(t), c.y(t)] as [number, number]), slips });
const num =(find: string, answer: string, slips: Slip[] = [], ordered = false): Check => ({ kind: 'num', find, answer, ordered, slips });

// the unknown of each question of the page: the key is recomputed from the question's own numbers
const CHECKS: Check[] = [
  // ----- warm-up and recap -----
  num('f(t)=t^2-5 has domain', cleanStr(trough((t) => t * t - 5, -1, 4).value), [{ value: cleanStr((-1) ** 2 - 5), says: /That is f\(-1\).*left end/ }]),
  num('cos(t)=0.6. Find sin(t)', cleanStr(Math.sqrt(1 - 0.6 ** 2)), [{ value: cleanStr(1 - 0.6 ** 2), says: /That is sin\^2\(t\)/ }, { value: cleanStr(1 - 0.6), says: /worked out 1-cos\(t\).*squares/ }]),
  num('Solve cos(t)=0.5 for', typedList(rootsExact((t) => C(t) - 0.5, 0, 360)), [{ value: '60', says: /one solution/ }, { value: typedList([60, 180 - 60]), says: /180deg-60deg.*pair for sine/ }]),
  num('Solve t^2-2t-8=0', typedList(rootsExact((t) => t * t - 2 * t - 8, -50, 50)), [{ value: typedList(rootsExact((t) => t * t + 2 * t - 8, -50, 50)), says: /swapped the signs.*t=2.*not 0/ }]),
  { kind: 'alg', find: 'Make t the subject of x=3t-5', vars: ['x'], pts: [-9, -2, 0, 4, 10].map((x) => [x]), want: [-9, -2, 0, 4, 10].map((x) => roots((t) => 3 * t - 5 - x, -50, 50)[0]), slips: [{ value: '(x-5)/3', fn: (v) => (v.x - 5) / 3, says: /subtracted 5 from both sides.*add 5/ }, { value: 'x/3+5', fn: (v) => v.x / 3 + 5, says: /divided only x by 3/ }] },
  // ----- 1. points from a parameter -----
  num('x=4t-1 and y=2t^2. Find the point where t=3', `${L1b.x(3)},${L1b.y(3)}`, [{ value: `${4 * 3 - 1},${(2 * 3) ** 2}`, says: /squared 2t.*only t is squared/ }, { value: `${4 * 3 + 1},${L1b.y(3)}`, says: /added 1 to 4t.*subtract 1/ }], true),
  num('x=7-2t and y=t^2+3. Find the value of y', cleanStr(L1c.y(roots((t) => L1c.x(t) + 5, -50, 50)[0])), [{ value: cleanStr(((-5 + 7) / 2) ** 2 + 3), says: /added 7 to -5 to find t/ }, { value: cleanStr(6 ** 2), says: /left out the \+3/ }]),
  num('x=t+2 and y=t^2 for -2<=t<=1. Find the greatest value of y', cleanStr(peak(L1e.y, -2, 1).value), [{ value: cleanStr(L1e.y(1)), says: /value at the end t=1.*t=-2.*larger y/ }, { value: cleanStr(trough(L1e.y, -2, 1).value), says: /least value of y.*t=0/ }]),
  num('x=t^2-1 and y=2t for -5<=t<=5. How many points of the curve have x=8', String(new Set(roots((t) => L1f.x(t) - 8, -5, 5).map((t) => `${clean(L1f.x(t))},${clean(L1f.y(t))}`)).size), [{ value: '1', says: /only the positive value of t.*negative value.*different point/ }]),
  // ----- 2. eliminating the parameter -----
  yOfX(L2a, 'x=3t-2 and y=t^2. Find y in terms of x', [{ value: '(x-2)^2/9', fn: (v) => ((v.x - 2) / 3) ** 2, says: /t=frac\(x-2, 3\).*add 2 to both sides/ }, { value: '(x+2)^2/3', fn: (v) => (v.x + 2) ** 2 / 3, says: /squared the numerator but not the 3.*3\^2=9/ }]),
  yOfX(L2b, 'x=t-4 and y=3t+1. Find y in terms of x', [{ value: '3x-11', fn: (v) => 3 * (v.x - 4) + 1, says: /t=x-4.*add 4 to both sides to get t=x\+4/ }, { value: '3x+1', fn: (v) => 3 * v.x + 1, says: /put x in place of t.*t=x\+4/ }]),
  yOfX(L2c, 'x=5t and y=frac(2, t)', [{ value: '2/(5x)', fn: (v) => 2 / v.x / 5, says: /t=5x.*t=frac\(x, 5\).*frac\(10, x\)/ }, { value: '2x/5', fn: (v) => (2 * v.x) / 5, says: /That is 2t.*denominator of the fraction/ }]),
  yOfX(L2d, 'x=e^t and y=4 e^(-t)', [{ value: '4x', fn: (v) => 4 * v.x, says: /replaced e\^\(-t\) by x.*reciprocal/ }]),
  { kind: 'lim', find: 'x=5t-2 and y=t^2 for 0<=t<=2. Write the limits on x', lo: rangeOf(L2e, 'x').lo, hi: rangeOf(L2e, 'x').hi, slips: [{ value: '0<=x<=2', lim: [0, 2], says: /limits on t.*Put t=0 and t=2 into x=5t-2/ }] },
  xOfY(L2f, 'x=t^2 and y=3t, for every real t', [{ value: 'y^2/3', fn: (v) => v.y ** 2 / 3, says: /squared y but not the 3/ }]),
  // ----- 3. trigonometric parameters and the circle -----
  onCircle(L3a, 'x=7 cos(t) and y=7 sin(t)', [{ value: 'x^2+y^2=7', fn: (v) => v.x ** 2 + v.y ** 2 - 7, says: /wrote r instead of r\^2.*radius squared/ }]),
  num('x=3+2 cos(t) and y=-4+2 sin(t)', `${clean((rangeOf(L3b, 'x').lo + rangeOf(L3b, 'x').hi) / 2)},${clean((rangeOf(L3b, 'y').lo + rangeOf(L3b, 'y').hi) / 2)}`, [{ value: '-3,4', says: /changed the signs.*x-a\)\^2/ }], true),
  num('x=2+5 sin(t) and y=-3+5 cos(t)', `${clean(L3c.x(0))},${clean(L3c.y(0))}`, [{ value: `${clean(2 + 5 * C(0))},${clean(-3 + 5 * S(0))}`, says: /cos in the equation for x and sin in the equation for y/ }], true),
  yOfX(L3d, 'x=3 sin(t) and y=9 cos^2(t)', [{ value: '9-9x^2', fn: (v) => 9 - 9 * v.x ** 2, says: /sin\(t\)=x.*sin\(t\)=frac\(x, 3\).*sin\^2\(t\)=frac\(x\^2, 9\)/ }, { value: '9+x^2', fn: (v) => 9 + v.x ** 2, says: /cos\^2\(t\)=1-sin\^2\(t\).*minus/ }]),
  yOfX(L3e, 'x=cos^2(t) and y=sin^2(t). Find y in terms of x', [{ value: 'x-1', fn: (v) => v.x - 1, says: /wrong way round.*sin\^2\(t\)=1-cos\^2\(t\).*1 minus x/ }]),
  { kind: 'lim', find: 'Write the limits on x for the curve, for every angle t', lo: rangeOf(L3h, 'x').lo, hi: rangeOf(L3h, 'x').hi, slips: [{ value: '-1<=x<=1', lim: [-1, 1], says: /range of sin\(t\).*a square.*never negative/ }] },
  onCircle(L3g, 'x=5 cos(t) and y=2 sin(t)', [{ value: 'x^2/5+y^2/2=1', fn: (v) => v.x ** 2 / 5 + v.y ** 2 / 2 - 1, says: /did not square the 5 and the 2/ }]),
  // ----- 4. sketching -----
  num('x=t-4 and y=t^2-9 for -5<=t<=5. Find the x-coordinates', typedList(roots(L4a.y, -5, 5).map((t) => clean(L4a.x(t)))), [{ value: typedList(roots(L4a.y, -5, 5)), says: /values of t.*put each t into x=t-4/ }, { value: String(clean(L4a.x(3))), says: /only t=3.*t=-3.*also in the range/ }]),
  num('x=t+5 and y=t^2+2t for -6<=t<=2. Find the y-coordinate', cleanStr(L4b.y(roots(L4b.x, -6, 2)[0])), [{ value: cleanStr(roots(L4b.x, -6, 2)[0]), says: /value of t.*Put it into y/ }, { value: cleanStr(L4b.y(0)), says: /put t=0.*x=5/ }]),
  num('x=t^2-1 and y=t^3-t for -3<=t<=3. For how many values of t', String(roots(L4d.x, -3, 3).filter((t) => Math.abs(L4d.y(t)) < 1e-9).length), [{ value: String(roots(L4d.y, -3, 3).length), says: /counted t=0.*\(-1, 0\).*x is -1.*not the origin/ }]),
  num('x=t+2 and y=t^2 for 0<t<=3. One end of the curve is a closed dot', `${L4e.x(3)},${L4e.y(3)}`, [{ value: `${L4e.x(0)},${L4e.y(0)}`, says: /other end.*t=0.*0<t.*open dot/ }], true),
  // ----- 5. points of intersection -----
  num('x=3t and y=t^2+2 for -1<=t<=3. How many points of the curve are on the line y=6', String(roots((t) => L5a.y(t) - 6, -1, 3).length), [{ value: String(roots((t) => L5a.y(t) - 6, -10, 10).length), says: /both solutions of t\^2=4.*t=-2.*outside the range/ }]),
  num('x=t-2 and y=t^2-5t. It meets the line y=x-3', typedList(roots((t) => L5b.y(t) - (L5b.x(t) - 3), -20, 20)), [{ value: typedList(roots((t) => L5b.y(t) - (L5b.x(t) - 3), -20, 20).map((t) => L5b.x(t))), says: /x-coordinates.*values of t/ }, { value: typedList(roots((t) => L5b.y(t) - (L5b.x(t) - 3), -20, 20).map((t) => -t)), says: /wrong signs in the brackets.*t=-1/ }]),
  num('y=t^2-5 meets the line y=3x+k', cleanStr(trough((t) => L5c.y(t) - 3 * L5c.x(t), -20, 20).value), [{ value: cleanStr(-trough((t) => L5c.y(t) - 3 * L5c.x(t), -20, 20).value), says: /size but not the sign.*t\^2-3t-\(5\+k\)=0.*minus in front of the bracket/ }]),
  num('y=t^2-6 meets the circle', String(new Set(roots((t) => t * t + (t * t - 6) ** 2 - 36, -10, 10).map((t) => clean(L5e.x(t)))).size), [{ value: String(roots((t) => t * t + (t * t - 6) ** 2 - 36, -10, 10).filter((t) => Math.abs(t) > 1e-6).length), says: /divided by t\^2.*loses the solution t=0.*\(0, -6\)/ }]),
  // ----- 6. modelling -----
  num('x=9t and y=20t-5t^2', cleanStr(roots(L6c.y, 0.001, 10)[0]), [{ value: cleanStr(peak(L6c.y, 0, 4).at), says: /time to the highest point.*halfway.*twice/ }, { value: '0', says: /launch.*other solution of y=0/ }]),
  num('x=15t and y=30t-5t^2', cleanStr(L6d.x(roots(L6d.y, 0.001, 10)[0])), [{ value: cleanStr(roots(L6d.y, 0.001, 10)[0]), says: /time of flight.*x, at that time/ }, { value: cleanStr(L6d.x(peak(L6d.y, 0, 6).at)), says: /highest point.*twice that time/ }]),
  num('x=6t and y=40t-5t^2', cleanStr(Math.round(peak(L6e.y, 0, 8).value * 1e6) / 1e6), [{ value: cleanStr(40 * peak(L6e.y, 0, 8).at), says: /left out the -5t\^2 term/ }, { value: '0', says: /height at the landing time.*vertex/ }]),
  num('x=15 sin(10t) and y=18-15 cos(10t), in metres', cleanStr(Math.round(peak(WHEEL.y, 0, 36).value * 1e6) / 1e6), [{ value: '15', says: /radius.*height of the centre plus the radius/ }, { value: cleanStr(Math.round(trough(WHEEL.y, 0, 36).value * 1e6) / 1e6), says: /least height.*cos\(10t\)=1/ }]),
  num('Find the first time, in minutes', cleanStr(Math.round(roots((t) => WHEEL.y(t) - 25.5, 0, 36)[0] * 1e6) / 1e6), [{ value: cleanStr(Math.round(roots((t) => C(10 * t) - 0.5, 0, 36)[0] * 1e6) / 1e6), says: /solved cos\(10t\)=0\.5.*15 cos\(10t\)=-7\.5.*negative/ }]),
  onCircle(WHEEL, 'Find the Cartesian equation of the path of the pod', [{ value: 'x^2+(y+18)^2=225', fn: (v) => v.x ** 2 + (v.y + 18) ** 2 - 225, says: /centre is at height 18.*\(y-18\).*opposite/ }, { value: 'x^2+(y-18)^2=15', fn: (v) => v.x ** 2 + (v.y - 18) ** 2 - 15, says: /wrote r instead of r\^2/ }]),
  // ----- flip it -----
  { kind: 'alg', find: 'A curve has the equation y=x^2-6x', vars: ['t'], pts: [-3, -1, 0, 2, 5].map((t) => [t]), want: [-3, -1, 0, 2, 5].map((t) => (t + 1) ** 2 - 6 * (t + 1)), slips: [{ value: 't^2-4t+1', fn: (v) => (v.t + 1) ** 2 - 6 * v.t, says: /put t in place of x in -6x.*-6\(t\+1\)/ }] },
  { kind: 'alg', find: 'The circle x^2+y^2=36 has x=6 cos(t)', vars: ['t'], pts: [20, 45, 60, 100, 150].map((t) => [t]), want: [20, 45, 60, 100, 150].map((t) => Math.sqrt(36 - (6 * C(t)) ** 2)), slips: [{ value: '36sint', fn: (v) => 36 * S(v.t), says: /used r\^2 where the radius belongs/ }, { value: '6cost', fn: (v) => 6 * C(v.t), says: /equation for x.*also 6 cos\(t\).*part of the line y=x/ }] },
  { kind: 'alg', find: 'The line through (1, 2) with gradient 3', vars: ['t'], pts: [-3, -1, 0, 2, 5].map((t) => [t]), want: [-3, -1, 0, 2, 5].map((t) => 3 * (t + 1) - 1), slips: [{ value: '3t-1', fn: (v) => 3 * v.t - 1, says: /put x=t.*x=t\+1/ }] },
  { kind: 'alg', find: 'The circle (x+2)^2+(y-5)^2=36 has x=-2+6 cos(t)', vars: ['t'], pts: [0, 30, 100, 200, 300].map((t) => [t]), want: [0, 30, 100, 200, 300].map((t) => 5 + 6 * S(t)), slips: [{ value: '-5+6sint', fn: (v) => -5 + 6 * S(v.t), says: /y-coordinate 5.*\(y-5\).*added is 5, not -5/ }, { value: '5+6cost', fn: (v) => 5 + 6 * C(v.t), says: /(4, 11).*not level.*Use sine/ }] },
  // ----- mixed review -----
  num('x=f(t) and y=t^2', cleanStr(MIX1.y(roots((t) => MIX1.x(t) - 7, -50, 50)[0])), [{ value: '49', says: /squared x.*first find t/ }]),
  num('x=t^2-2t-3 and y=2t+1', typedList(roots(MIX2.x, -20, 20).map((t) => MIX2.y(t))), [{ value: typedList(roots(MIX2.x, -20, 20)), says: /values of t.*put each t into y=2t\+1/ }]),
  num('meets the line y=-x', typedList(rootsExact((t) => MIX3.y(t) + MIX3.x(t), 0, 360)), [{ value: '135', says: /one solution.*tangent is negative in two quadrants/ }, { value: typedList(rootsExact((t) => MIX3.y(t) - MIX3.x(t), 0, 360)), says: /line y=x.*tan\(t\)=-1/ }]),
  yOfX(MIX4, 'x=e^t and y=e^(2t)+1', [{ value: '2x+1', fn: (v) => 2 * v.x + 1, says: /e\^\(2t\)=2 e\^t.*\(e\^t\)\^2/ }]),
  num('x=t^2-4t and y=t for -1<=t<=5', cleanStr(Math.round(trough(MIX5.x, -1, 5).value * 1e6) / 1e6), [{ value: cleanStr(peak(MIX5.x, -1, 5).value), says: /greatest value of x.*both ends/ }]),
  // ----- exam style -----
  num('Find the coordinates of the point on C where t=-1', `${EC.x(-1)},${EC.y(-1)}`, [{ value: `${EC.x(-1)},${(-1) ** 2 - 4}`, says: /took -4t as -4 when t=-1.*positive/ }], true),
  yOfX(EC, 'Find the Cartesian equation of C', [{ value: '(x^2-14x+13)/9', fn: (v) => ((v.x - 1) / 3) ** 2 - (4 * (v.x - 1)) / 3, says: /t=frac\(x-1, 3\).*add 1 to both sides to get t=frac\(x\+1, 3\)/ }]),
  { kind: 'lim', find: 'Write the limits on x for the curve C', lo: rangeOf(EC, 'x').lo, hi: rangeOf(EC, 'x').hi, slips: [{ value: '-2<=x<=5', lim: [-2, 5], says: /limits on t.*t=-2 and t=5/ }] },
  num('The line y=x-9 meets C', typedList(roots((t) => EC.y(t) - (EC.x(t) - 9), -2, 5).map((t) => EC.x(t))), [{ value: typedList(roots((t) => EC.y(t) - (EC.x(t) - 9), -2, 5)), says: /values of t.*x-coordinates/ }, { value: String(EC.x(2)), says: /found one point.*two solutions in the range/ }]),
  onCircle(ED, 'A circle D has parametric equations', [{ value: '(x+4)^2+(y-1)^2=25', fn: (v) => (v.x + 4) ** 2 + (v.y - 1) ** 2 - 25, says: /signs of the numbers added.*opposite signs.*\(x-4\)/ }]),
  num('The line y=2 meets D. Find the values of t', typedList(roots1((t) => ED.y(t) - 2, 0, 360)), [{ value: '36.9', says: /one solution.*quadrant 2/ }, { value: typedList([r1(360 - Math.asin(0.6) / RAD), r1(Math.asin(0.6) / RAD)]), says: /360deg-36\.9deg.*pair for cosine.*180deg-36\.9deg/ }]),
  num('Find the x-coordinates of the two points where y=2 meets D', typedList(roots((t) => ED.y(t) - 2, 0, 360).map((t) => clean(ED.x(t)))), [{ value: typedList([4 + 5 * 0.6, 4 - 5 * 0.6]), says: /sin\(t\)=0\.6 in the equation for x.*cos\(t\).*\+-0\.8/ }]),
  num('x=8t and y=25t-5t^2', cleanStr(roots(EB.y, 0.001, 10)[0]), [{ value: cleanStr(peak(EB.y, 0, 5).at), says: /time to the highest point.*twice that time/ }]),
  yOfX(EB, 'Find the path of the ball', [{ value: '25x/8-5x^2/8', fn: (v) => (25 * v.x) / 8 - (5 * v.x ** 2) / 8, says: /squared x but not the 8.*frac\(x\^2, 64\)/ }]),
  num('Find the height of the ball when x=32', cleanStr(EB.y(roots((t) => EB.x(t) - 32, 0, 10)[0])), [{ value: cleanStr(25 * roots((t) => EB.x(t) - 32, 0, 10)[0]), says: /left out the -5t\^2 term/ }]),
  yOfX(EE, 'x=e^t+1, y=2-e^t, for every real t', [{ value: '2-x', fn: (v) => 2 - v.x, says: /e\^t=x.*e\^t=x-1/ }]),
  { kind: 'gt', find: 'Write the values of x that the curve has', slips: [{ value: 'x>0', lim: [0, 0], says: /values of e\^t.*1 more/ }] },
  num('x=12 sin(15t) and y=14-12 cos(15t)', cleanStr(Math.round(peak(EW.y, 0, 24).value * 1e6) / 1e6), [{ value: '12', says: /radius.*height of the centre plus the radius/ }]),
  num('Find the times in the first turn', typedList(roots1((t) => EW.y(t) - 14, 0, 24)), [{ value: '6', says: /one time.*0 at two angles/ }, { value: typedList([90, 270]), says: /values of 15t.*divide by 15/ }]),
  // ----- warm-up recap: circles and definite integrals (lesson 7 and lesson 5 build on them) -----
  num('(x-6)^2+(y+3)^2=49. Find the coordinates of its centre', '6,-3', [{ value: '-6,3', says: /copied the signs from the brackets.*opposite signs/ }, { value: '6,3', says: /reversed the sign for the x bracket but not for the y bracket/ }], true),
  num('Work out int(1, 3) (2t+1) dt', cleanStr(integral((t) => 2 * t + 1, 1, 3)), [{ value: cleanStr(3 * 3 + 3), says: /upper limit only/ }, { value: cleanStr(3 * 3 + 3 + (1 * 1 + 1)), says: /added the two values.*Subtract/ }]),
  // ----- 7. area under a parametric curve (every key is the area found by sampling the curve, not by the page's formula) -----
  num('x=t^2+3 and y=6t', cleanStr(areaBetweenLines(L7q1, 4, 12)), [{ value: cleanStr(integral(L7q1.y, 1, 3)), says: /integrated y with respect to t and left out frac\(dx, dt\)/ }, { value: cleanStr(integral((t) => L7q1.y(t) * derivative(L7q1.x)(t), 4, 12)), says: /4 and 12 as the limits.*values of x/ }]),
  num('x=9-t^2 and y=4t', cleanStr(areaBetweenLines(L7q2, 0, 9)), [{ value: cleanStr(integral((t) => L7q2.y(t) * derivative(L7q2.x)(t), 0, 3)), says: /limits in the order of t.*gives minus the area/ }, { value: cleanStr(Math.abs(integral((t) => L7q2.y(t) * -t, 0, 3))), says: /wrote frac\(dx, dt\) as -t.*2t, not t/ }]),
  num('x=t^3 and y=t, for', cleanStr(areaBetweenLines(L7q3, 1, 27)), [{ value: cleanStr(integral(L7q3.y, 1, 3)), says: /integrated y with respect to t and left out frac\(dx, dt\)/ }, { value: cleanStr(integral((t) => L7q3.y(t) * L7q3.x(t), 1, 3)), says: /multiplied y by x\..*rate of change of x with t/ }]),
];

const SAMPLE_XY: [number, number][] = [[1, 2], [3, -1], [-2, 5], [4, 4], [0.5, -3], [-3.5, 0.7]];
/** Whether a typed string is the same written form as another once spaces are removed. */
const sameForm = (a: string, b: string) => a.replace(/\s+/g, '') === b.replace(/\s+/g, '');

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
    const entryFor = (s: Slip, ordered = false): Wrong | undefined => q.wrongs.find((w) => w.values.some((v) => {
      if (c.kind === 'num') { try { return sameValue(v, s.value, 0.01, ordered); } catch { return false; } }
      return sameForm(v, s.value);
    }));
    if (c.kind === 'num') {
      if (q.mode !== 'exact' && !matches(c.answer, q.answers, q.mode)) problems.push(`${c.find}: the key does not accept the recomputed answer "${c.answer}" (keys: ${q.answers.join(' | ')})`);
      for (const k of q.answers) if (!sameValue(k, c.answer, 1e-9, c.ordered)) problems.push(`${c.find}: key "${k}" is not the recomputed answer "${c.answer}"`);
    } else if (c.kind === 'alg') {
      for (const k of q.answers) {
        const f = alg(k);
        c.pts.forEach((p, i) => { const got = f(Object.fromEntries(c.vars.map((n, j) => [n, p[j]]))); if (!close(got, c.want[i], 1e-9)) problems.push(`${c.find}: key "${k}" at ${c.vars}=${p} is ${got}, not ${c.want[i]}`); });
      }
    } else if (c.kind === 'eq') {
      for (const k of q.answers) {
        const f = eqn(k);
        let off = 0;
        for (const [x, y] of c.on) {
          if (Math.abs(f({ x, y })) > 1e-8) problems.push(`${c.find}: key "${k}" is not true at (${x}, ${y}) on the curve`);
          if (Math.abs(f({ x: x + 0.9, y: y - 0.4 })) > 1e-6) off += 1;
        }
        if (off < c.on.length * 0.8) problems.push(`${c.find}: key "${k}" is also true off the curve`);
      }
    } else if (c.kind === 'lim') {
      for (const k of q.answers) { const [lo, hi] = limitsOf(k); if (!close(lo, c.lo, 1e-9) || !close(hi, c.hi, 1e-9)) problems.push(`${c.find}: key "${k}" gives ${lo}..${hi}, not ${c.lo}..${c.hi}`); }
    } else {
      // x > b: b is the whole number just below every x(t) (the curve gets as close to it as the scan allows, and never reaches it)
      const xs = grid(EE, 20000).map(EE.x);
      const b = Math.floor(Math.min(...xs) - 1e-9);
      if (!(Math.min(...xs) > b) || Math.min(...xs) - b > 0.01) problems.push(`the bound ${b} is not the greatest lower bound`);
      for (const v of [1.5, 2, 3.7, 10, 100]) if (!xs.some((x) => Math.abs(x - v) < 0.05 * v) && v < 100) problems.push(`x never gets near ${v}`);
      for (const k of q.answers) {
        const m = /^x>(-?[\d.]+)$/.exec(k.replace(/\s+/g, '')) ?? /^(-?[\d.]+)<x$/.exec(k.replace(/\s+/g, ''));
        if (!m || Number(m[1]) !== b) problems.push(`${c.find}: key "${k}" is not x>${b}`);
      }
    }
    for (const s of c.slips ?? []) {
      const li = entryFor(s, c.kind === 'num' ? c.ordered : false);
      if (!li) { problems.push(`${c.find}: no wrong-answer entry accepts the slip value "${s.value}" (entries: ${q.wrongs.map((w) => w.values.join(' | ')).join(' / ')})`); continue; }
      li.claimed = true;
      if (!s.says.test(plain(li.text))) problems.push(`${c.find}: the message for "${s.value}" does not name the slip ${s.says}: ${plain(li.text).slice(0, 120)}`);
      for (const v of li.values) {
        if (matches(v, q.answers, q.mode)) problems.push(`${c.find}: the slip "${v}" is accepted as a right answer`);
        if (!matches(v, li.values, q.mode)) problems.push(`${c.find}: "${v}" does not match its own entry`);
        if (c.kind === 'num') {
          if (!sameValue(v, s.value, 0.01, c.ordered)) problems.push(`${c.find}: "${v}" is listed with the slip but is not the slip value "${s.value}"`);
          if (sameValue(v, c.answer, 1e-9, c.ordered)) problems.push(`${c.find}: the slip "${v}" is also the right answer`);
        } else if (c.kind === 'alg') {
          const f = alg(v);
          let differs = false;
          c.pts.forEach((p, i) => {
            const vars = Object.fromEntries(c.vars.map((n, j) => [n, p[j]]));
            if (!close(f(vars), s.fn!(vars), 1e-9)) problems.push(`${c.find}: "${v}" is not the slip value that the message names (at ${p})`);
            if (!close(f(vars), c.want[i], 1e-9)) differs = true;
          });
          if (!differs) problems.push(`${c.find}: the slip "${v}" is also right`);
        } else if (c.kind === 'eq') {
          const f = eqn(v);
          for (const [x, y] of SAMPLE_XY) if (!close(Math.abs(f({ x, y })), Math.abs(s.fn!({ x, y })), 1e-9)) problems.push(`${c.find}: "${v}" is not the slip equation that the message names (at ${x}, ${y})`);
          if (c.on.every(([x, y]) => Math.abs(f({ x, y })) < 1e-8)) problems.push(`${c.find}: the slip "${v}" is also right`);
        } else if (c.kind === 'lim') {
          const [lo, hi] = limitsOf(v);
          if (!close(lo, s.lim![0]) || !close(hi, s.lim![1])) problems.push(`${c.find}: "${v}" is not the limits ${s.lim} of the slip`);
          if (close(lo, c.lo) && close(hi, c.hi)) problems.push(`${c.find}: the slip "${v}" is also right`);
        } else {
          const m = /^x>(-?[\d.]+)$/.exec(v.replace(/\s+/g, '')) ?? /^(-?[\d.]+)<x$/.exec(v.replace(/\s+/g, ''));
          if (!m || Number(m[1]) !== s.lim![0]) problems.push(`${c.find}: "${v}" is not x>${s.lim![0]}`);
        }
      }
    }
    for (const w of q.wrongs) if (!w.claimed) problems.push(`${c.find}: wrong-answer entry "${w.values.join(' | ')}" has no recomputed slip`);
  }
  // the two "Push it!" questions are recomputed in their own test at the end of this file
  const typed = qs.filter((q) => q.answers.length > 0 && !isPushIt(q.block));
  for (const q of typed) if (!checked.has(q)) problems.push(`no recomputed key for: ${q.plain.slice(0, 70)}`);
  expect(CHECKS.length).toBe(typed.length);
  expect(problems).toEqual([]);
});

test('no hint gives the answer, and a "Type it like" example is never the key', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const problems: string[] = [];
  for (const q of questions()) {
    if (q.answers.length === 0) continue;
    // a hint that names a key number as a whole word gives the answer away (small whole numbers are too common in the working to test)
    const keyNumbers = new Set(q.answers.flatMap((a) => { try { return valuesOf(a); } catch { return []; } }).filter((v) => !Number.isInteger(v) || Math.abs(v) >= 10).map((v) => String(v)));
    for (const h of q.hints) {
      for (const n of keyNumbers) if (new RegExp(`(^|[^\\d.])${n.replace('.', '\\.').replace('-', '-?')}($|[^\\d.])`).test(h)) problems.push(`a hint of "${q.plain.slice(0, 50)}" names the key value ${n}: ${h}`);
      // a hint never writes the key out as a typed answer either
      for (const a of q.answers) if (a.length > 3 && h.replace(/\s+/g, '').includes(a.replace(/\s+/g, ''))) problems.push(`a hint of "${q.plain.slice(0, 50)}" contains the key "${a}"`);
    }
    const m = /(?:Type|type) (?:it|them|your answers?|only(?: the equation,)?) like (.*?)\.?$/.exec(q.plain);
    if (m && matches(m[1], q.answers, q.mode)) problems.push(`"${m[1]}" is the key of: ${q.plain.slice(0, 60)}`);
    // the numbers of the example are not the numbers of any key (an example with the key's numbers gives the answer away)
    const nums = (t: string) => (t.match(/\d+(?:\.\d+)?/g) ?? []).sort().join(',');
    if (m && q.answers.some((a) => nums(a) !== '' && nums(a) === nums(m[1]))) problems.push(`the example "${m[1]}" uses the numbers of a key: ${q.plain.slice(0, 60)}`);
  }
  expect(problems).toEqual([]);
});

// ---------- multiple-choice keys, decided from the maths ----------
const options = (find: string) => {
  const q = questions().find((x) => x.plain.includes(find));
  expect(q, find).toBeTruthy();
  return [...(q as Question).block.matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].filter((m) => m[1]).map((m) => ({ correct: m[1] === ' data-correct', why: decode(m[2] ?? ''), text: plain(m[3]) }));
};
const correctText = (find: string) => options(find).find((o) => o.correct)?.text;
const whyOf = (find: string, startsWith: string) => options(find).find((o) => o.text.startsWith(startsWith))?.why ?? '';
/** Whether the point (px, py) is on the curve: some t in the range gives both coordinates. */
const onCurve = (c: Curve, px: number, py: number) => roots((t) => c.x(t) - px, c.t0, c.t1).some((t) => Math.abs(c.y(t) - py) < 1e-9);

test('multiple-choice keys: each correct option is the one the maths gives, and each reason quotes right numbers', () => {
  // which point is on x = 2t - 1, y = t^2 + 1: (3, 5) is (t = 2); (3, 4) needs y = 5 at t = 2; (5, 5): t = 3 gives y = 10
  expect([onCurve(L1d, 3, 5), onCurve(L1d, 3, 4), onCurve(L1d, 5, 5)]).toEqual([true, false, false]);
  expect(correctText('Which of these points is on the curve')).toBe('(3, 5)');
  expect(whyOf('Which of these points is on the curve', '(3, 4)')).toContain('Then y = 2^2 + 1 = 5, not 4');
  expect([L1d.y(2), L1d.y(-2), L1d.x(3), L1d.y(3)]).toEqual([5, 5, 5, 10]);
  expect(whyOf('Which of these points is on the curve', '(5, 5)')).toContain('y = 5 is given by t = 2 and by t = -2, but x = 5 needs t = 3, and t = 3 gives y = 10');
  // x = t^2 - 1, y = t + 1 for t >= 0: the least y is 1, and y = 0 would need t = -1
  expect(rangeOf(L2g, 'y').lo).toBe(1);
  expect(roots((t) => t + 1, -5, 5)[0]).toBeCloseTo(-1, 9);
  expect(correctText('Which values of y does the curve have')).toBe('y >= 1');
  expect(whyOf('Which values of y does the curve have', 'y >= 0')).toContain('y = 0 would need t = -1');
  // the curve x = 4 cos(t), y = 4 sin(t) for 90..270: x <= 0 throughout, and y = 4 at the first point, so it is the left half
  expect(grid(L3f, 4000).every((t) => L3f.x(t) <= 1e-9)).toBe(true);
  expect(L3f.y(90)).toBeCloseTo(4, 9);
  expect(grid(L3f, 4000).some((t) => L3f.y(t) > 1)).toBe(true);
  expect(L3f.t1 - L3f.t0).toBe(180);
  expect(correctText('Which part of the circle x^2+y^2=16')).toBe('the left half, where x <= 0');
  // x = t^2 + 1, y = t^3 on -2..2: (x, -y) is on the curve whenever (x, y) is; no point has x < 1, so no reflection in the y-axis
  expect(grid(L4c, 400).every((t) => Math.abs(L4c.x(-t) - L4c.x(t)) < 1e-9 && Math.abs(L4c.y(-t) + L4c.y(t)) < 1e-9)).toBe(true);
  expect(rangeOf(L4c, 'x').lo).toBe(1);
  expect(correctText('In which line is the curve symmetric')).toBe('the x-axis');
  expect(whyOf('In which line is the curve symmetric', 'the y-axis')).toContain('x = t^2 + 1 is at least 1');
  // x = 5 - t, y = 2t: x falls and y rises as t grows
  expect(grid(L4f, 100).every((t, i, a) => i === 0 || (L4f.x(t) < L4f.x(a[i - 1]) && L4f.y(t) > L4f.y(a[i - 1])))).toBe(true);
  expect(correctText('in which direction does the point move')).toBe('up and to the left');
  // t = -2 and t = 1 against -1 <= t <= 3: one is in range
  expect([-2, 1].filter((t) => t >= -1 && t <= 3).length).toBe(1);
  expect(correctText('gets t=-2 and t=1. How many points')).toBe('1');
  // the ball: x = 12t grows by 12 every second, and the ground is y = 0
  for (const t of [0, 0.7, 1.9, 3]) expect(12 * (t + 1) - 12 * t).toBeCloseTo(12, 9);
  expect(correctText('Which of these is an assumption of the model')).toBe('air resistance is ignored');
  // which pair gives y = 2x + 1: (x = t, y = 2t + 1); the others give y = x + 1 and y = 2x - 1
  const pairA = cv((t) => t, (t) => 2 * t + 1, -5, 5);
  const pairB = cv((t) => 2 * t, (t) => 2 * t + 1, -5, 5);
  const pairC = cv((t) => t + 1, (t) => 2 * t + 1, -5, 5);
  for (const t of [-2, 0, 1.5, 4]) {
    expect(pairA.y(t)).toBeCloseTo(2 * pairA.x(t) + 1, 12); // the pair that gives the line
    expect(pairB.y(t)).toBeCloseTo(pairB.x(t) + 1, 12); // this one gives y = x + 1
    expect(2 * pairB.x(t) + 1).toBeCloseTo(4 * t + 1, 12);
    expect(pairC.y(t)).toBeCloseTo(2 * pairC.x(t) - 1, 12); // this one gives y = 2x - 1
    expect(2 * pairC.x(t) + 1).toBeCloseTo(2 * t + 3, 12);
  }
  expect([pairB, pairC].map((c) => Math.abs(c.y(1) - (2 * c.x(1) + 1)) > 1e-9)).toEqual([true, true]);
  expect(correctText('Which pair of parametric equations gives')).toBe('x = t, y = 2t + 1');
  expect(whyOf('Which pair of parametric equations gives', 'x = 2t')).toContain('2x + 1 = 4t + 1, but y = 2t + 1');
  expect(whyOf('Which pair of parametric equations gives', 'x = t + 1')).toContain('2x + 1 = 2t + 3, but y = 2t + 1');
  // Fay: x = t - 1 gives t = x + 1: at t = 3, x = 2, Fay's t is 1
  expect(roots((t) => t - 1 - 2, -10, 10)[0]).toBe(3);
  expect(2 - 1).toBe(1);
  expect(correctText('Fay says')).toBe('From x = t - 1, add 1 to both sides: t = x + 1, so y = (x + 1)^2');
  // Gus: x = 3 cos(t), y = 3 sin(t) gives x^2 + y^2 = 9, and at t = 0 the point is (3, 0)
  for (const t of [0, 25, 90, 200, 333]) expect((3 * C(t)) ** 2 + (3 * S(t)) ** 2).toBeCloseTo(9, 12);
  expect([3 * C(0), 3 * S(0)]).toEqual([3, 0]);
  expect(correctText('Gus says')).toBe('9cos^2(t) + 9sin^2(t) = 9, so the right-hand side is 9, the radius squared');
  // Hana: x = cos(t), y = 2 cos(t) is the line y = 2x, but only for -1 <= x <= 1: (5, 10) is on the line and not on the curve
  const hana = cv((t) => C(t), (t) => 2 * C(t), 0, 360);
  expect(rangeOf(hana, 'x').lo).toBeCloseTo(-1, 6);
  expect(rangeOf(hana, 'x').hi).toBeCloseTo(1, 6);
  expect(onCurve(hana, 5, 10)).toBe(false);
  expect(10).toBe(2 * 5);
  expect(correctText('Hana says')).toBe('cos(t) is between -1 and 1, so x is too: only the part of the line with -1 <= x <= 1');
  // Ivo: x = t + 1, y = t^2 - 4 for 0..3: y = 0 at t = 2 and -2, and only t = 2 is in range, so only x = 3
  const ivo = cv((t) => t + 1, (t) => t * t - 4, 0, 3);
  expect(roots(ivo.y, -10, 10).map(Math.round)).toEqual([-2, 2]);
  expect(roots(ivo.y, ivo.t0, ivo.t1).map((t) => ivo.x(t))).toEqual([3]);
  expect(correctText('Ivo says')).toBe('t = -2 is outside the range 0 <= t <= 3, so only x = 3 is on the curve');
  // Jo: x = t^2 - 9, y = t^3 - 9t: t = 0, 3, -3 give three values of t but two points, (-9, 0) and (0, 0)
  const jo = cv((t) => t * t - 9, (t) => t ** 3 - 9 * t, -4, 4);
  expect(roots(jo.y, -4, 4).map((v) => Math.round(v) + 0)).toEqual([-3, 0, 3]);
  expect(new Set(roots(jo.y, -4, 4).map((t) => `${Math.round(jo.x(t))},${Math.round(jo.y(t) + 0)}`)).size).toBe(2);
  expect(correctText('Jo says')).toBe('t = 3 and t = -3 both give the point (0, 0), so there are two different points');
  // the ball with x = 8t, y = 25t - 5t^2 lands at t = 5, where x = 40; air resistance slows the ball, so the real range is shorter
  expect(EB.x(roots(EB.y, 0.001, 10)[0])).toBe(40);
  expect(correctText('What effect would including air resistance')).toBe("The real range would be shorter than the model's 40 metres");
});

test('the blanks in every "Now you finish it" are recomputed', () => {
  const blanks = [...SOURCE.matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => decode(m[1]).split(';'));
  const F2 = cv((t) => 4 * t + 3, (t) => t * t, -1, 2);
  const F3 = cv((t) => -2 + 5 * C(t), (t) => 3 + 5 * S(t), 0, 360);
  const F4 = cv((t) => 2 * t - 4, (t) => t * t - 1, -2, 3);
  const F5 = cv((t) => t - 3, (t) => t * t, -4, 4);
  const F6 = cv((t) => 7 * t, (t) => 15 * t - 5 * t * t, 0, 10);
  const tGrid = grid(F2, 12);
  // [the key as a number, or as an expression in one letter with its sample points and wanted values]
  const expected: ({ value: number } | { vars: string; pts: number[]; want: number[] })[] = [
    // 1. 3t - 1 = 11, then y = t^2 + 1
    { value: roots((t) => 3 * t + 2 - 14, 0, 5)[0] }, { value: ((roots((t) => 3 * t + 2 - 14, 0, 5)[0]) ** 2) + 1 },
    // 2. x = 4t + 3: t in terms of x, y in terms of x, and x at t = 2
    { vars: 'x', pts: tGrid.map(F2.x), want: tGrid }, { vars: 'x', pts: tGrid.map(F2.x), want: tGrid.map(F2.y) }, { value: F2.x(2) },
    // 3. the circle: sin(t) in terms of y, (x - 3)^2 + (y + 1)^2, the radius
    { vars: 'y', pts: grid(F3, 12).map(F3.y), want: grid(F3, 12).map(S) }, { value: (F3.x(70) + 2) ** 2 + (F3.y(70) - 3) ** 2 }, { value: Math.sqrt((F3.x(250) + 2) ** 2 + (F3.y(250) - 3) ** 2) },
    // 4. x = 2t - 4 = 0, then y, then x at t = -1
    { value: roots(F4.x, -2, 3)[0] }, { value: F4.y(roots(F4.x, -2, 3)[0]) }, { value: F4.x(-1) },
    // 5. the second solution of t^2 = 2t, then x and y there
    { value: roots((t) => F5.y(t) - (2 * F5.x(t) + 6), -4, 4)[1] }, { value: F5.x(roots((t) => F5.y(t) - (2 * F5.x(t) + 6), -4, 4)[1]) }, { value: F5.y(roots((t) => F5.y(t) - (2 * F5.x(t) + 6), -4, 4)[1]) },
    // 6. the time of flight, then the range
    { value: roots(F6.y, 0.001, 10)[0] }, { value: F6.x(roots(F6.y, 0.001, 10)[0]) },
    // 7. x = 6 gives t, then the area under the curve between x = 0 and x = 6
    { value: roots((t) => L7c.x(t) - 6, 0, 5)[0] }, { value: areaBetweenLines(L7c, 0, 6) },
  ];
  expect(blanks.length).toBe(expected.length);
  blanks.forEach((keys, i) => {
    const want = expected[i];
    for (const k of keys) {
      if ('value' in want) expect(alg(k)({}), `blank ${i} "${k}"`).toBeCloseTo(want.value, 6);
      else { const f = alg(k); want.pts.forEach((p, j) => expect(f({ [want.vars]: p }), `blank ${i} "${k}" at ${p}`).toBeCloseTo(want.want[j], 9)); }
    }
  });
  // the second solution of t(t - 2) = 0 is 2, and the line meets the curve at (-3, 0) and (-1, 4)
  expect(roots((t) => F5.y(t) - (2 * F5.x(t) + 6), -4, 4).map((t) => `${clean(F5.x(t))},${clean(F5.y(t))}`)).toEqual(['-3,0', '-1,4']);
});

test('no blank in a "Now you finish it" is printed in its own step or the step after it', () => {
  const problems: string[] = [];
  for (const box of SOURCE.split('<div class="worked faded">').slice(1)) {
    const body = box.split('</details>')[0];
    const steps = [...(/<ol class="steps">([\s\S]*?)<\/ol>/.exec(body)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
    steps.forEach((step, i) => {
      for (const b of step.matchAll(/class="blank" data-answers="([^"]*)"/g)) {
        const token = decode(b[1]).split(';')[0];
        // only a value that could be read straight off the page is tested: a letter, a small whole number or a bare expression is too common to be a giveaway
        if (!/^-?\d+(?:\.\d+)?(?:\/\d+)?$/.test(token) || (Number.isInteger(Number(token)) && Math.abs(Number(token)) < 10)) continue;
        const bare = token.replace(/^-/, '');
        for (const j of [i, i + 1]) {
          const text = plain((steps[j] ?? '').replace(/<span class="blank"[^>]*>___<\/span>/g, ' _ '));
          const re = new RegExp(`(?<![\\d.])${token.startsWith('-') ? '-\\s?' : ''}${bare.replace(/[./]/g, '\\$&')}(?![\\d])`);
          if (re.test(text)) problems.push(`the blank ${token} is printed in step ${j + 1}: ${text.slice(0, 90)}`);
        }
      }
    });
  }
  expect(problems).toEqual([]);
  // the algebra blanks of the lesson 2 box (t in terms of x, then y) are not in the steps either
  const box = SOURCE.split('<div class="worked faded">')[2].split('</details>')[0];
  const stepsText = /<ol class="steps">([\s\S]*?)<\/ol>/.exec(box)![1].replace(/<span class="blank"[^>]*>___<\/span>/g, ' _ ');
  expect(stepsText).not.toMatch(/frac\(x-3, 4\)|frac\(\(x-3\)\^2, 16\)/);
});

// ---------- the rules the lessons state, checked by brute force, with the condition each needs ----------
const pageText = () => plain(SOURCE.replace(/<!--[\s\S]*?-->/g, ' '));
const pointsOf = (c: Curve, ts2: number[]) => ts2.map((t) => `${clean(c.x(t))},${clean(c.y(t))}`);

test('lesson 1: the table, whether a point is on the curve, and a value of y that comes from two values of t', () => {
  // x = 2t + 1, y = t^2 - 3 for -1 <= t <= 3
  expect(pointsOf(L1a, [-1, 0, 1, 2, 3])).toEqual(['-1,-2', '1,-3', '3,-2', '5,1', '7,6']);
  // (5, 1): x = 5 gives t = 2 only, which is in the range, and the same t gives y = 1
  const tFor5 = roots((t) => L1a.x(t) - 5, -10, 10);
  expect(tFor5).toHaveLength(1);
  expect(close(tFor5[0], 2)).toBe(true);
  expect(L1a.y(tFor5[0])).toBeCloseTo(1, 9);
  expect(onCurve(L1a, 5, 1)).toBe(true);
  // (3, 0): x = 3 gives t = 1 only (a linear x has one solution), and that t gives y = -2
  const tFor3 = roots((t) => L1a.x(t) - 3, -10, 10);
  expect(tFor3).toHaveLength(1);
  expect(close(tFor3[0], 1)).toBe(true);
  expect(L1a.y(1)).toBe(-2);
  expect(onCurve(L1a, 3, 0)).toBe(false);
  // y = 6 gives t = 3 and t = -3; only t = 3 is in the range; the point is (7, 6)
  expect(roots((t) => L1a.y(t) - 6, -10, 10).map(Math.round)).toEqual([-3, 3]);
  expect(roots((t) => L1a.y(t) - 6, L1a.t0, L1a.t1).map(Math.round)).toEqual([3]);
  expect([L1a.x(3), L1a.y(3)]).toEqual([7, 6]);
  // the rule: for x = ct + d with c != 0, one value of x gives one value of t (checked for several c and d)
  for (const [c, d] of [[2, 1], [-3, 4], [0.5, -2], [7, 0], [-1, -1]]) for (const x of [-4, 0, 2.5, 9]) expect(roots((t) => c * t + d - x, -100, 100)).toHaveLength(1);
  // a squared t gives two values of t for one value (so solving y = b can give two values to check against the range)
  expect(roots((t) => t * t - 9, -10, 10)).toHaveLength(2);
  const text = pageText();
  expect(text).toContain('The point is on the curve only if both are true for one value of t, and that t is allowed.');
  expect(text).toContain('If no range is given, t can be any real number.');
});

test('lesson 2: eliminating the parameter, and the limits it gives, with the conditions the page states', () => {
  // x = ct + d with c != 0 gives t = (x - d) / c
  for (const [c, d] of [[2, 1], [-3, 4], [0.5, -2], [4, 3]]) for (const t of [-3, -0.5, 0, 1, 6]) expect((c * t + d - d) / c).toBeCloseTo(t, 12);
  // worked 1: y = (x - 1)^2/4 - 3 on x = 2t + 1, y = t^2 - 3, and the limits -1..7 (x only increases)
  for (const t of grid(L1a, 40)) expect(L1a.y(t)).toBeCloseTo(((L1a.x(t) - 1) ** 2) / 4 - 3, 12);
  expect(rangeOf(L1a, 'x')).toEqual({ lo: -1, hi: 7 });
  expect(grid(L1a, 400).every((t, i, a) => i === 0 || L1a.x(t) > L1a.x(a[i - 1]))).toBe(true);
  // worked 2: x = t^2, y = 2t for 0 <= t <= 3 is x = y^2/4 for 0 <= y <= 6; the dotted part (t < 0) has y < 0
  const P = cv((t) => t * t, (t) => 2 * t, 0, 3);
  for (const t of grid(P, 40)) expect(P.x(t)).toBeCloseTo(P.y(t) ** 2 / 4, 12);
  expect(rangeOf(P, 'y')).toEqual({ lo: 0, hi: 6 });
  expect(rangeOf(P, 'x')).toEqual({ lo: 0, hi: 9 });
  expect(grid(cv(P.x, P.y, -3, -0.001), 100).every((t) => P.y(t) < 0)).toBe(true);
  // a squared t has two signs: x = 4 comes from t = 2 and t = -2
  expect(roots((t) => t * t - 4, -10, 10).map(Math.round)).toEqual([-2, 2]);
  // the least value of x = t^2 over -2 <= t <= 3 is at t = 0, which is not an end: the ends give 4 and 9
  const sq = cv((t) => t * t, (t) => t, -2, 3);
  expect(trough(sq.x, -2, 3)).toEqual({ value: 0, at: 0 });
  expect([sq.x(-2), sq.x(3)]).toEqual([4, 9]);
  // worked 3: x = 2t, y = 3/t, t != 0 gives y = 6/x and neither x nor y is 0
  for (const t of [-6, -1, -0.25, 0.5, 2, 9]) { expect(3 / t).toBeCloseTo(6 / (2 * t), 12); expect(2 * t).not.toBe(0); expect(3 / t).not.toBe(0); }
  // worked 4: x = e^t, y = 3e^(-t): y = 3/x, x > 0, and every positive x comes from some t
  for (const t of [-4, -1, 0, 0.3, 5]) { expect(3 * Math.exp(-t)).toBeCloseTo(3 / Math.exp(t), 12); expect(Math.exp(t)).toBeGreaterThan(0); }
  for (const v of [0.001, 0.5, 1, 7, 300]) expect(Math.exp(Math.log(v))).toBeCloseTo(v, 9);
  const text = pageText();
  expect(text).toContain('If t cannot be 0, because it is in the denominator of a fraction, a value of x or y that comes only from t=0 is also missing. For x=2t, the value x=0 comes only from t=0, so x != 0.');
  expect(text).toContain('If x(t) turns round between the ends, such as t^2 at t=0, put that value in too.');
  expect(text).toContain('The exponential e^t is greater than 0 for every real t. So if x=e^t with no limit on t, the curve has x>0.');
});

test('lesson 3: the identity, the circle, the direction, the arc, the limits and the ellipse', () => {
  // sin^2 + cos^2 = 1 for every angle (a wide grid, positive and negative)
  for (let d = -720; d <= 720; d += 13) expect(S(d) ** 2 + C(d) ** 2).toBeCloseTo(1, 12);
  // x = a + r cos(t), y = b + r sin(t) (r > 0) is the circle (x - a)^2 + (y - b)^2 = r^2; t = 0 gives (a + r, b)
  for (const [a, b, r] of [[0, 0, 7], [3, -4, 2], [-1, 5, 0.5], [2, 1, 3], [4, -1, 5]]) {
    const circ = cv((t) => a + r * C(t), (t) => b + r * S(t), 0, 360);
    for (const t of grid(circ, 72)) expect((circ.x(t) - a) ** 2 + (circ.y(t) - b) ** 2).toBeCloseTo(r * r, 9);
    expect([circ.x(0), circ.y(0)]).toEqual([a + r, b]);
    // anticlockwise: the cross product of the position from the centre with the next step is positive
    for (const t of [10, 100, 200, 300]) expect((circ.x(t) - a) * (circ.y(t + 1) - circ.y(t)) - (circ.y(t) - b) * (circ.x(t + 1) - circ.x(t))).toBeGreaterThan(0);
    // the point is back at the start after 360 degrees, and no two points of [0, 360) are the same
    expect(circ.x(360)).toBeCloseTo(circ.x(0), 9);
    expect(circ.y(360)).toBeCloseTo(circ.y(0), 9);
    const seen = new Set(grid(cv(circ.x, circ.y, 0, 359), 359).map((t) => `${circ.x(t).toFixed(6)},${circ.y(t).toFixed(6)}`));
    expect(seen.size).toBe(360);
    // x = a + r sin(t), y = b + r cos(t) starts at the top, moves clockwise, and is the same circle
    const swapped = cv((t) => a + r * S(t), (t) => b + r * C(t), 0, 360);
    expect([swapped.x(0), swapped.y(0)]).toEqual([a, b + r]);
    for (const t of [10, 100, 200, 300]) expect((swapped.x(t) - a) * (swapped.y(t + 1) - swapped.y(t)) - (swapped.y(t) - b) * (swapped.x(t + 1) - swapped.x(t))).toBeLessThan(0);
    for (const t of grid(swapped, 72)) expect((swapped.x(t) - a) ** 2 + (swapped.y(t) - b) ** 2).toBeCloseTo(r * r, 9);
    // for 0 <= t <= 180 the points have y >= b; the rest of the circle has some y < b
    expect(grid(cv(circ.x, circ.y, 0, 180), 360).every((t) => circ.y(t) >= b - 1e-9)).toBe(true);
    expect(grid(cv(circ.x, circ.y, 181, 359), 100).some((t) => circ.y(t) < b)).toBe(true);
  }
  // worked 1 and the faded example: the circles with their centres and radii
  expect(grid(L3b, 360).map((t) => (3 + 2 * C(t) - 3) ** 2 + (-4 + 2 * S(t) + 4) ** 2).every((v) => Math.abs(v - 4) < 1e-9)).toBe(true);
  expect([2 + 3 * C(0), 1 + 3 * S(0)]).toEqual([5, 1]);
  expect([2 + 3 * C(90), 1 + 3 * S(90)].map(clean)).toEqual([2, 4]);
  // worked 2: x = 1 + 4 sin(t), y = -2 + 4 cos(t) starts at (1, 2)
  expect([1 + 4 * S(0), -2 + 4 * C(0)]).toEqual([1, 2]);
  // worked 3: x = 2 sin(t), y = 4cos^2 t is y = 4 - x^2 for -2 <= x <= 2, and every x in that interval is reached
  const par = cv((t) => 2 * S(t), (t) => 4 * C(t) ** 2, 0, 360);
  for (const t of grid(par, 72)) expect(par.y(t)).toBeCloseTo(4 - par.x(t) ** 2, 12);
  expect([clean(rangeOf(par, 'x').lo), clean(rangeOf(par, 'x').hi)]).toEqual([-2, 2]);
  for (const x of [-2, -1.3, 0, 0.9, 2]) expect(2 * S((Math.asin(x / 2) / RAD))).toBeCloseTo(x, 9);
  // worked 4: x = 5 cos(t), y = 5 sin(t) for 0..180 is the upper half, from (5, 0) to (-5, 0)
  const half = cv((t) => 5 * C(t), (t) => 5 * S(t), 0, 180);
  expect(grid(half, 360).every((t) => half.y(t) >= -1e-9)).toBe(true);
  expect([clean(half.x(0)), clean(half.y(0)), clean(half.x(180)), clean(half.y(180))]).toEqual([5, 0, -5, 0]);
  // the cosine and sine stay between -1 and 1; x = cos^2(t), y = sin^2(t) is y = 1 - x for 0 <= x <= 1 and every such x is reached
  expect([clean(rangeOf(cv(C, S, 0, 360), 'x').lo), clean(rangeOf(cv(C, S, 0, 360), 'x').hi)]).toEqual([-1, 1]);
  for (const t of grid(L3e, 72)) expect(L3e.y(t)).toBeCloseTo(1 - L3e.x(t), 12);
  expect([clean(rangeOf(L3e, 'x').lo), clean(rangeOf(L3e, 'x').hi)]).toEqual([0, 1]);
  for (const x of [0, 0.2, 0.77, 1]) expect(C(Math.acos(Math.sqrt(x)) / RAD) ** 2).toBeCloseTo(x, 9);
  // tan(t) = sin(t) / cos(t) where cos(t) is not 0
  for (const d of [20, 100, 215, 300]) expect(T(d)).toBeCloseTo(S(d) / C(d), 9);
  expect(Math.abs(C(90))).toBeLessThan(1e-12);
  // the ellipse (Extra): x = p cos(t), y = q sin(t) gives x^2/p^2 + y^2/q^2 = 1, and p = q is a circle of radius p
  for (const [p, q] of [[4, 3], [5, 2], [2, 7], [3, 3]]) for (const d of [0, 33, 90, 150, 270]) expect((p * C(d)) ** 2 / p ** 2 + (q * S(d)) ** 2 / q ** 2).toBeCloseTo(1, 12);
  for (const d of [0, 40, 120, 250]) expect((3 * C(d)) ** 2 + (3 * S(d)) ** 2).toBeCloseTo(9, 12);
  expect([4 * C(0), 3 * S(0)].map(clean)).toEqual([4, 0]);
  expect([4 * C(90), 3 * S(90)].map(clean)).toEqual([0, 3]);
  const text = pageText();
  expect(text).toContain('For r>0, the equations x=a+r cos(t) and y=b+r sin(t) give the circle with centre (a, b) and radius r.');
  expect(text).toContain('For r>0, sin(t)>=0 when 0deg<=t<=180deg, so those points have y>=b: the upper half of the circle.');
  expect(text).toContain('Where you need tan(t), use tan(t)=frac(sin(t), cos(t)), which holds when cos(t) != 0.');
  expect(text).toContain('For p>0 and q>0, x=p cos(t) and y=q sin(t) give');
});

test('lesson 4: the table, the axes, the loop, the open end and the symmetry rule with its conditions', () => {
  // worked 1: x = 3 - t, y = t^2 - 4 for -3 <= t <= 3
  const sk = cv((t) => 3 - t, (t) => t * t - 4, -3, 3);
  expect(pointsOf(sk, [-3, -2, -1, 0, 1, 2, 3])).toEqual(['6,5', '5,0', '4,-3', '3,-4', '2,-3', '1,0', '0,5']);
  expect(roots(sk.y, -3, 3).map((t) => sk.x(t)).sort((a, b) => a - b).map(Math.round)).toEqual([1, 5]);
  expect(roots(sk.x, -3, 3).map((t) => sk.y(t))).toEqual([5]);
  expect(roots(sk.x, -3, 3).map(Math.round)).toEqual([3]);
  expect(trough(sk.y, -3, 3)).toEqual({ value: -4, at: 0 });
  expect(grid(sk, 100).every((t, i, a) => i === 0 || sk.x(t) < sk.x(a[i - 1]))).toBe(true);
  // worked 2: the loop x = t^2 - 4, y = t^3 - 4t
  const lp = cv((t) => t * t - 4, (t) => t ** 3 - 4 * t, -3, 3);
  expect(roots(lp.x, -3, 3).map(Math.round)).toEqual([-2, 2]);
  expect(roots(lp.x, -3, 3).map((t) => clean(lp.y(t)))).toEqual([0, 0]);
  expect(roots(lp.y, -3, 3).map((v) => Math.round(v) + 0)).toEqual([-2, 0, 2]);
  expect(roots(lp.y, -3, 3).map((t) => `${clean(lp.x(t))},${clean(lp.y(t))}`)).toEqual(['0,0', '-4,0', '0,0']);
  expect([lp.x(-2) === lp.x(2), lp.y(-2) === -lp.y(2), lp.y(2)]).toEqual([true, true, 0]);
  // the symmetry rule: x even and y odd (range the same either side of 0) means (x, -y) is on the curve; x odd and y even means (-x, y)
  for (const c of [lp, L4c, cv((t) => t * t, (t) => 2 * t, -4, 4)]) for (const t of grid(c, 200)) expect(onCurve(c, c.x(t), -c.y(t))).toBe(true);
  const odd = cv((t) => t ** 3, (t) => t * t + 1, -2, 2);
  for (const t of grid(odd, 60)) { expect(odd.x(-t)).toBeCloseTo(-odd.x(t), 12); expect(odd.y(-t)).toBeCloseTo(odd.y(t), 12); expect(-t >= odd.t0 && -t <= odd.t1).toBe(true); }
  // the condition matters: with the range -1 to 3, x = t^2, y = t^3 does not have (x, -y) for t = 3, because t = -3 is outside the range
  const lopsided = cv((t) => t * t, (t) => t ** 3, -1, 3);
  expect(onCurve(lopsided, lopsided.x(3), -lopsided.y(3))).toBe(false);
  // worked 3: x = 2t, y = 8 - t^2 for 0 <= t < 3: closed at t = 0, open at t = 3; the x-axis is met at t = 2 sqrt(2) = 2.83 < 3, at x = 4 sqrt(2)
  const open = cv((t) => 2 * t, (t) => 8 - t * t, 0, 3);
  expect([open.x(0), open.y(0), open.x(3), open.y(3)]).toEqual([0, 8, 6, -1]);
  expect(roots(open.y, -10, 10).map((t) => t.toFixed(2))).toEqual(['-2.83', '2.83']);
  expect(2 * Math.SQRT2).toBeLessThan(3);
  expect(open.x(2 * Math.SQRT2)).toBeCloseTo(4 * Math.SQRT2, 12);
  // the faded example and the loop cross the axes where the page says
  expect(roots((t) => 2 * t - 4, -2, 3)).toEqual([2]);
  const text = pageText();
  expect(text).toContain('If this happens for every t, so that x(-t)=x(t) and y(-t)=-y(t), and the range of t is the same either side of 0, the curve is symmetric in the x-axis.');
  // the example before the rule: x = t^2-4, y = t^3-4t at t = 1 and t = -1
  expect(text).toContain('At t=1 the point is (-3, -3), and at t=-1 it is (-3, 3)');
  expect([1 - 4, 1 - 4, 1 - 4, -1 + 4]).toEqual([-3, -3, -3, 3]);
  expect(text).toContain('A curve crosses itself where two different values of t give the same x and the same y.');
});

test('lesson 5: points of intersection, the range, the repeated solution, and counting points not values of t', () => {
  // worked 1: x = 2t + 1, y = t^2 - 3 for -1 <= t <= 3 meets y = 1 at t = 2 only: (5, 1)
  expect(roots((t) => L1a.y(t) - 1, -10, 10).map(Math.round)).toEqual([-2, 2]);
  expect(roots((t) => L1a.y(t) - 1, L1a.t0, L1a.t1).map((t) => `${L1a.x(t)},${L1a.y(t)}`)).toEqual(['5,1']);
  // worked 2: x = 2t, y = t^2 meets x^2 + y^2 = 12 where t^4 + 4t^2 - 12 = 0, i.e. (t^2 + 6)(t^2 - 2) = 0
  const par = cv((t) => 2 * t, (t) => t * t, -4, 4);
  for (const t of [-3, -1, 0, 0.7, 2]) expect(par.x(t) ** 2 + par.y(t) ** 2 - 12).toBeCloseTo((t * t + 6) * (t * t - 2), 9);
  expect(roots((t) => par.x(t) ** 2 + par.y(t) ** 2 - 12, -4, 4).map((t) => `${par.x(t).toFixed(4)},${par.y(t).toFixed(4)}`)).toEqual([`${(-2 * Math.SQRT2).toFixed(4)},2.0000`, `${(2 * Math.SQRT2).toFixed(4)},2.0000`]);
  for (const t of [-5, 0, 3]) expect(t * t + 6).toBeGreaterThan(0);
  // worked 3: the circle x = 2 + 3 cos(t), y = 1 + 3 sin(t) meets y = x - 1 at 45 and 225 degrees; cos(t) = 0 is never a solution
  const circ = cv((t) => 2 + 3 * C(t), (t) => 1 + 3 * S(t), 0, 360);
  const meet = roots((t) => circ.y(t) - (circ.x(t) - 1), 0, 360);
  expect(meet.map(Math.round)).toEqual([45, 225]);
  expect(meet.map((t) => `${circ.x(t).toFixed(2)},${circ.y(t).toFixed(2)}`)).toEqual(['4.12,3.12', '-0.12,-1.12']);
  expect(Math.abs(S(90) - C(90))).toBeGreaterThan(0.99);
  expect(Math.abs(S(270) - C(270))).toBeGreaterThan(0.99);
  // worked 4: x = t, y = t^2 - 4 meets y = 2x + k once, for k = -5, at (1, -3): k is the least value of y - 2x
  const tg = cv((t) => t, (t) => t * t - 4, -20, 20);
  expect(trough((t) => tg.y(t) - 2 * tg.x(t), -20, 20)).toEqual({ value: -5, at: 1 });
  expect(roots((t) => tg.y(t) - (2 * tg.x(t) - 5), -20, 20).map((t) => `${clean(tg.x(t))},${clean(tg.y(t))}`)).toEqual(['1,-3']);
  // the rule, for x = ct + d (c != 0) and y a quadratic in t, and a line y = mx + k: the line touches (one repeated solution, discriminant 0)
  // exactly when k is the least or greatest value of y - mx; one side of it there are two solutions, the other side none
  for (const [c, d, a, b, e, m] of [[1, 0, 1, 0, -4, 2], [2, 1, 1, 0, -3, 1], [-1, 3, -2, 1, 5, 0.5], [3, -2, 0.5, 2, 1, -1], [1, 0, 1, 0, -5, 3]]) {
    const g = (t: number) => (a * t * t + b * t + e) - m * (c * t + d); // y - mx, a quadratic in t with a != 0
    const kExt = a > 0 ? trough(g, -60, 60).value : peak(g, -60, 60).value;
    const disc = (k: number) => (b - m * c) ** 2 - 4 * a * (e - m * d - k);
    expect(Math.abs(disc(kExt))).toBeLessThan(1e-6);
    expect(roots((t) => g(t) - kExt, -60, 60)).toHaveLength(1);
    const inside = kExt + (a > 0 ? 1 : -1) * 3;
    const outside = kExt - (a > 0 ? 1 : -1) * 3;
    expect(roots((t) => g(t) - inside, -60, 60)).toHaveLength(2);
    expect(roots((t) => g(t) - outside, -60, 60)).toHaveLength(0);
    expect(disc(inside)).toBeGreaterThan(0);
    expect(disc(outside)).toBeLessThan(0);
    // different values of t give different values of x, so different points
    const xs = grid(cv((t) => c * t + d, g, -5, 5), 50).map((t) => c * t + d);
    expect(new Set(xs.map((v) => v.toFixed(9))).size).toBe(xs.length);
  }
  // count points, not values of t: the loop meets the x-axis at three values of t but two points
  const lp = cv((t) => t * t - 4, (t) => t ** 3 - 4 * t, -3, 3);
  const hits = roots(lp.y, -3, 3);
  expect(hits).toHaveLength(3);
  expect(new Set(hits.map((t) => `${Math.round(lp.x(t))},${Math.round(lp.y(t) + 0)}`)).size).toBe(2);
  const text = pageText();
  expect(text).toContain('For a curve with x=ct+d, c != 0, and y a quadratic in t, a line y=mx+k meets the curve where a quadratic in t is 0. A repeated solution, with discriminant 0, means the line touches the curve at one point.');
  expect(text).toContain('If x=ct+d with c != 0, different values of t give different values of x, so different points.');
});

test('lesson 6: the path of the ball, the wall, the wheel and the period', () => {
  const ball = cv((t) => 12 * t, (t) => 16 * t - 5 * t * t, 0, 3.2);
  // the ball lands at t = 3.2 (the other root is the launch), the range is 38.4, the greatest height is 12.8 at t = 1.6 (halfway between the roots)
  expect(roots((t) => ball.y(t), -1, 10).map((t) => clean(t))).toEqual([0, 3.2]);
  expect(clean(ball.x(3.2))).toBe(38.4);
  const top = peak(ball.y, 0, 3.2);
  expect(top.value).toBeCloseTo(12.8, 9);
  expect(top.at).toBeCloseTo(1.6, 3);
  expect(clean(ball.x(1.6))).toBe(19.2);
  expect((0 + 3.2) / 2).toBe(1.6);
  // the path y = 4x/3 - 5x^2/144 for 0 <= x <= 38.4
  for (const t of grid(ball, 64)) expect(ball.y(t)).toBeCloseTo((4 / 3) * ball.x(t) - (5 / 144) * ball.x(t) ** 2, 9);
  expect((4 / 3) * 38.4 - (5 / 144) * 38.4 ** 2).toBeCloseTo(0, 9);
  expect(51.2).toBeCloseTo((4 / 3) * 38.4, 9);
  // the wall 36 metres away, 10 metres high: x = 36 at t = 3, y = 3, which is less than 10; the wall is inside the range of x
  expect(roots((t) => ball.x(t) - 36, 0, 3.2).map(clean)).toEqual([3]);
  expect(ball.y(3)).toBe(3);
  expect(3).toBeLessThan(10);
  expect(36).toBeLessThan(38.4);
  expect((4 / 3) * 36 - (5 / 144) * 36 * 36).toBeCloseTo(3, 9);
  // x = 12t grows by 12 every second
  for (const t of [0, 0.4, 1.7, 3]) expect(ball.x(t + 1) - ball.x(t)).toBeCloseTo(12, 9);
  // the formulas still give numbers after the landing time: y is negative there
  expect(ball.y(4)).toBeLessThan(0);
  // the wheel x = 20 sin(12t), y = 25 - 20 cos(12t): one turn in 30 minutes, greatest height 45 at t = 15, circle x^2 + (y - 25)^2 = 400, height 35 at t = 10 and 20
  const w = cv((t) => 20 * S(12 * t), (t) => 25 - 20 * C(12 * t), 0, 30);
  expect([w.x(30), w.y(30)].map(clean)).toEqual([w.x(0), w.y(0)].map(clean));
  for (const t of [5, 12, 29]) expect([w.x(t), w.y(t)].map((v) => clean(v)).join()).not.toBe([w.x(0), w.y(0)].map(clean).join());
  const high = peak(w.y, 0, 30);
  expect(high.value).toBeCloseTo(45, 9);
  expect(high.at).toBeCloseTo(15, 3);
  for (const t of grid(w, 90)) expect(w.x(t) ** 2 + (w.y(t) - 25) ** 2).toBeCloseTo(400, 9);
  expect(roots((t) => w.y(t) - 35, 0, 30).map((t) => clean(Math.round(t * 1e6) / 1e6))).toEqual([10, 20]);
  expect([w.x(0), w.y(0)].map(clean)).toEqual([0, 5]);
  // the period is 360 / k when the angle is kt in degrees: k = 12, 10, 15 give 30, 36, 24
  for (const [k, period] of [[12, 30], [10, 36], [15, 24]]) {
    expect(360 / k).toBe(period);
    for (const t of [0, 1.3, 7]) expect(S(k * (t + period))).toBeCloseTo(S(k * t), 9);
  }
  // the wheel is turned ANTICLOCKWISE: the cross product of the position from the centre with the next step is positive
  for (const t of [3, 10, 17, 26]) expect(w.x(t) * (w.y(t + 0.1) - w.y(t)) - (w.y(t) - 25) * (w.x(t + 0.1) - w.x(t))).toBeGreaterThan(0);
  const wheelCaption = /Look at the wheel[^<]*/.exec(SOURCE)![0];
  expect(plain(wheelCaption)).toContain('The pod starts at the bottom, at (0, 5), and moves anticlockwise.');
  expect(plain(wheelCaption)).not.toMatch(/(?<!anti)clockwise/);
  const text = pageText();
  expect(text).toContain('A ball is in the air from t=0 until its height is 0 again.');
  expect(text).toContain('The vertex is halfway between the two times when y=0.');
});

test('every calculation {m:a=b=c} on the page is right', () => {
  const frac = (s: string): string => {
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
  };
  const evalPiece = (raw: string): number | null => {
    let s = raw.trim();
    if (!s) return null;
    s = frac(s);
    s = s.replace(/sqrt\(/g, 'Math.sqrt(').replace(/\^/g, '**').replace(/\)\s*(?=[\d(M])/g, ')*').replace(/(\d)\s*(?=\(|M)/g, '$1*');
    if (!/^[\d\s.+\-*/()Math.sqrt]*$/.test(s)) return null;
    try { return new Function(`return (${s});`)() as number; } catch { return null; }
  };
  const problems: string[] = [];
  let checked = 0;
  for (const m of SOURCE.matchAll(/\{m:([^}]*)\}/g)) {
    if (!/=/.test(m[1])) continue;
    const pieces = m[1].split(/~=|=/).map((p) => p.trim());
    if (/^[a-z]$/.test(pieces[0])) pieces.shift(); // "y=frac(6, 2)=3": the name of the unknown is not a number
    if (pieces.length < 2) continue;
    const values = pieces.map(evalPiece);
    if (values.some((v) => v === null || !Number.isFinite(v))) continue;
    checked += 1;
    const nums = values as number[];
    if (Math.max(...nums) - Math.min(...nums) > 0.006) problems.push(`{m:${m[1]}} gives ${nums.join(' and ')}`);
  }
  expect(checked).toBeGreaterThan(25);
  expect(problems).toEqual([]);
});

test('every calculator value, exact value and rounded value the page quotes is right', () => {
  // [how it is written on the page, the true value, the value the page quotes, the decimal places it is quoted to]
  const quotes: [string, number, number, number][] = [
    ['sin^(-1)(0.6)=36.87deg', Math.asin(0.6) / RAD, 36.87, 2], ['t=180deg-36.87deg=143.13deg', 180 - Math.asin(0.6) / RAD, 143.13, 2], ['{m:143.1deg}', 180 - Math.asin(0.6) / RAD, 143.1, 1], ['{m:36.9deg}', Math.asin(0.6) / RAD, 36.9, 1],
    ['(4.12, 3.12)', 2 + 3 * C(45), 4.12, 2], ['(4.12, 3.12)', 1 + 3 * S(45), 3.12, 2], ['(-0.12, -1.12)', 2 + 3 * C(225), -0.12, 2], ['(-0.12, -1.12)', 1 + 3 * S(225), -1.12, 2],
    ['2.83 to 2 decimal places', 2 * Math.SQRT2, 2.83, 2],
  ];
  for (const [name, v, quoted, places] of quotes) {
    expect(SOURCE.includes(name), name).toBe(true);
    expect(Math.abs(v - quoted), name).toBeLessThanOrEqual(0.5 * 10 ** -places + 1e-9);
  }
  expect(Math.round(Math.sqrt(0.64) * 10) / 10).toBe(0.8);
  expect(Math.hypot(3, 4)).toBe(5);
  expect(Math.round(0.6 ** 2 * 100) / 100 + Math.round(0.8 ** 2 * 100) / 100).toBe(1);
});

// ---------- the pictures ----------
type Geom = { width: number; height: number; left: number; right: number; top: number; bottom: number; xmin: number; xmax: number; ymin: number; ymax: number };
type Pt = [number, number];
type FCurve = { cls: string; fx: Fn; fy: Fn; t0: number; t1: number };
/** What each picture is meant to show, written here from the page's own numbers (not read from the figure code). */
type Stated = {
  curves: FCurve[];
  points: Record<string, Pt>;
  labels: Record<string, string>; // what each marked point is labelled
  desc: Record<string, string>; // what the text alternative says for each marked point (its coordinates)
  on: Record<string, number[]>; // the curves each marked point lies on
  equal?: boolean; // the same scale on both axes
};
const TAU = 2 * Math.PI;
const ID = 'parametric';
const sqrt2 = Math.SQRT2;
const STATED: Record<string, Stated> = {
  [`${ID}-points`]: {
    curves: [{ cls: 'curve', fx: (t) => 2 * t + 1, fy: (t) => t * t - 3, t0: -1, t1: 3 }],
    points: { 't-1': [-1, -2], t0: [1, -3], t1: [3, -2], t2: [5, 1], t3: [7, 6] },
    labels: { 't-1': 't = -1', t0: 't = 0', t1: 't = 1', t2: 't = 2', t3: 't = 3' },
    desc: { 't-1': '(-1, -2)', t0: '(1, -3)', t1: '(3, -2)', t2: '(5, 1)', t3: '(7, 6)' },
    on: { 't-1': [0], t0: [0], t1: [0], t2: [0], t3: [0] },
  },
  [`${ID}-part`]: {
    curves: [{ cls: 'curve', fx: (t) => t * t, fy: (t) => 2 * t, t0: 0, t1: 3 }, { cls: 'curve-c', fx: (t) => t * t, fy: (t) => 2 * t, t0: -3, t1: 0 }],
    points: { start: [0, 0], end: [9, 6] }, labels: { start: '(0, 0)', end: '(9, 6)' }, desc: { start: '(0, 0)', end: '(9, 6)' }, on: { start: [0, 1], end: [0] },
  },
  [`${ID}-circle`]: {
    curves: [{ cls: 'curve', fx: (t) => 2 + 3 * Math.cos(t), fy: (t) => 1 + 3 * Math.sin(t), t0: 0, t1: TAU }],
    points: { t0: [5, 1], t90: [2, 4], t180: [-1, 1], t270: [2, -2], centre: [2, 1] },
    labels: { t0: `0${DEG}`, t90: `90${DEG}`, t180: `180${DEG}`, t270: `270${DEG}`, centre: '(2, 1)' },
    desc: { t0: '(5, 1)', t90: '(2, 4)', t180: '(-1, 1)', t270: '(2, -2)', centre: '(2, 1)' },
    on: { t0: [0], t90: [0], t180: [0], t270: [0], centre: [] }, equal: true,
  },
  [`${ID}-clockwise`]: {
    curves: [{ cls: 'curve', fx: (t) => 1 + 4 * Math.sin(t), fy: (t) => -2 + 4 * Math.cos(t), t0: 0, t1: TAU }],
    points: { t0: [1, 2], t90: [5, -2], t180: [1, -6], t270: [-3, -2], centre: [1, -2] },
    labels: { t0: `0${DEG}`, t90: `90${DEG}`, t180: `180${DEG}`, t270: `270${DEG}`, centre: '(1, -2)' },
    desc: { t0: '(1, 2)', t90: '(5, -2)', t180: '(1, -6)', t270: '(-3, -2)', centre: '(1, -2)' },
    on: { t0: [0], t90: [0], t180: [0], t270: [0], centre: [] }, equal: true,
  },
  [`${ID}-ends`]: {
    curves: [{ cls: 'curve', fx: (t) => 2 * t, fy: (t) => 8 - t * t, t0: 0, t1: 3 }],
    points: { closed: [0, 8], open: [6, -1] }, labels: { closed: '(0, 8)', open: '(6, -1)' }, desc: { closed: '(0, 8)', open: '(6, -1)' }, on: { closed: [0], open: [0] },
  },
  [`${ID}-angle`]: {
    curves: [{ cls: 'curve', fx: (t) => 2 + 3 * Math.cos(t), fy: (t) => 1 + 3 * Math.sin(t), t0: 0, t1: TAU }],
    points: { P: [2 + 3 * C(65), 1 + 3 * S(65)], centre: [2, 1] },
    labels: { P: 'P', centre: '(2, 1)' }, desc: { P: 'P is a marked point', centre: '(2, 1)' },
    on: { P: [0], centre: [] }, equal: true,
  },
  [`${ID}-area-strip`]: {
    curves: [{ cls: 'curve', fx: (t) => t * t + 1, fy: (t) => 3 * t, t0: 0, t1: 3.2 }],
    points: { start: [2, 3], end: [10, 9] }, labels: { start: 't = 1', end: 't = 3' }, desc: { start: '(2, 3)', end: '(10, 9)' }, on: { start: [0], end: [0] },
  },
  [`${ID}-area-check`]: {
    curves: [{ cls: 'curve', fx: (t) => t * t + 1, fy: (t) => 3 * t, t0: 0, t1: 3.2 }],
    points: { start: [2, 3], end: [10, 9] }, labels: { start: '3', end: '9' }, desc: { start: '(2, 3)', end: '(10, 9)' }, on: { start: [0], end: [0] },
  },
  [`${ID}-area-backwards`]: {
    curves: [{ cls: 'curve', fx: (t) => 10 - t * t, fy: (t) => 2 * t, t0: 0, t1: 3 }],
    points: { start: [10, 0], end: [1, 6] }, labels: { start: 't = 0', end: 't = 3' }, desc: { start: '(10, 0)', end: '(1, 6)' }, on: { start: [0], end: [0] },
  },
  [`${ID}-sketch`]: {
    curves: [{ cls: 'curve', fx: (t) => 3 - t, fy: (t) => t * t - 4, t0: -3, t1: 3 }],
    points: { start: [6, 5], end: [0, 5], x1: [1, 0], x2: [5, 0], low: [3, -4] },
    labels: { start: 't = -3', end: 't = 3', x1: '(1, 0)', x2: '(5, 0)', low: '(3, -4)' },
    desc: { start: '(6, 5)', end: '(0, 5)', x1: '(1, 0)', x2: '(5, 0)', low: '(3, -4)' },
    on: { start: [0], end: [0], x1: [0], x2: [0], low: [0] },
  },
  [`${ID}-loop`]: {
    curves: [{ cls: 'curve', fx: (t) => t * t - 4, fy: (t) => t ** 3 - 4 * t, t0: -3, t1: 3 }],
    points: { cross: [0, 0], left: [-4, 0], top: [5, 15], bottom: [5, -15] },
    labels: { cross: `${PM}2`, left: '0', top: '3', bottom: '-3' },
    desc: { cross: '(0, 0)', left: '(-4, 0)', top: '(5, 15)', bottom: '(5, -15)' },
    on: { cross: [0], left: [0], top: [0], bottom: [0] },
  },
  [`${ID}-intersect`]: {
    curves: [{ cls: 'curve', fx: (t) => 2 * t, fy: (t) => t * t, t0: -3, t1: 3 }, { cls: 'curve-b', fx: (t) => Math.sqrt(12) * Math.cos(t), fy: (t) => Math.sqrt(12) * Math.sin(t), t0: 0, t1: TAU }],
    points: { right: [2 * sqrt2, 2], left: [-2 * sqrt2, 2] },
    labels: { right: `(2${ROOTSIGN}2, 2)`, left: `(-2${ROOTSIGN}2, 2)` }, desc: { right: `(2${ROOTSIGN}2, 2)`, left: `(-2${ROOTSIGN}2, 2)` },
    on: { right: [0, 1], left: [0, 1] }, equal: true,
  },
  [`${ID}-wall`]: {
    curves: [{ cls: 'curve', fx: (t) => 12 * t, fy: (t) => 16 * t - 5 * t * t, t0: 0, t1: 3.2 }],
    points: { launch: [0, 0] },
    labels: { launch: '(0, 0)' },
    desc: { launch: '(0, 0)' },
    on: { launch: [0] },
    equal: true,
  },
  [`${ID}-projectile`]: {
    curves: [{ cls: 'curve', fx: (t) => 12 * t, fy: (t) => 16 * t - 5 * t * t, t0: 0, t1: 3.2 }],
    points: { launch: [0, 0], top: [19.2, 12.8], land: [38.4, 0] },
    labels: { launch: '(0, 0)', top: '(19.2, 12.8)', land: '(38.4, 0)' }, desc: { launch: '(0, 0)', top: '(19.2, 12.8)', land: '(38.4, 0)' },
    on: { launch: [0], top: [0], land: [0] }, equal: true,
  },
  [`${ID}-wheel`]: {
    curves: [{ cls: 'curve', fx: (t) => 20 * S(12 * t), fy: (t) => 25 - 20 * C(12 * t), t0: 0, t1: 30 }],
    points: { t0: [0, 5], 't7.5': [20, 25], t15: [0, 45], 't22.5': [-20, 25] },
    labels: { t0: '0', 't7.5': '7.5', t15: '15', 't22.5': '22.5' },
    desc: { t0: '(0, 5)', 't7.5': '(20, 25)', t15: '(0, 45)', 't22.5': '(-20, 25)' },
    on: { t0: [0], 't7.5': [0], t15: [0], 't22.5': [0] }, equal: true,
  },
  [`${ID}-ellipse`]: {
    curves: [{ cls: 'curve', fx: (t) => 4 * C(t), fy: (t) => 3 * S(t), t0: 0, t1: 360 }],
    points: { t0: [4, 0], t90: [0, 3], t180: [-4, 0], t270: [0, -3] },
    labels: { t0: `0${DEG}`, t90: `90${DEG}`, t180: `180${DEG}`, t270: `270${DEG}` },
    desc: { t0: '(4, 0)', t90: '(0, 3)', t180: '(-4, 0)', t270: '(0, -3)' },
    on: { t0: [0], t90: [0], t180: [0], t270: [0] }, equal: true,
  },
  [`${ID}-q-curve`]: {
    curves: [{ cls: 'curve', fx: (t) => 3 * t - 1, fy: (t) => t * t - 4 * t, t0: -2, t1: 5 }, { cls: 'curve-b', fx: (t) => t, fy: (t) => t - 9, t0: -3, t1: 17 }],
    points: {}, labels: {}, desc: {}, on: {},
  },
};

/** Read the drawn geometry back from a figure's SVG: pixels to graph units by the axes the picture draws. */
function measure(svg: string, g: Geom) {
  const lines = [...svg.matchAll(/<line class="axis" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"\/>/g)].map((m) => ({ x1: +m[1], y1: +m[2], x2: +m[3], y2: +m[4] }));
  const horizontal = lines.find((l) => l.y1 === l.y2)!;
  const vertical = lines.find((l) => l.x1 === l.x2)!;
  const px = (x: number) => horizontal.x1 + ((x - g.xmin) / (g.xmax - g.xmin)) * (horizontal.x2 - horizontal.x1);
  const py = (y: number) => vertical.y1 + ((y - g.ymin) / (g.ymax - g.ymin)) * (vertical.y2 - vertical.y1);
  const paths = [...svg.matchAll(/<path class="([^"]*)" d="([^"]*)"\/>/g)].map((m) => ({ cls: m[1], pts: [...m[2].matchAll(/[ML]([\d.-]+) ([\d.-]+)/g)].map((p) => [+p[1], +p[2]] as Pt) }));
  const circles = [...svg.matchAll(/<circle class="pt(?:-open)?" data-name="([^"]*)" cx="([\d.-]+)" cy="([\d.-]+)" r="7"\/>/g)].map((m) => ({ name: m[1], px: +m[2], py: +m[3] }));
  const labels = [...svg.matchAll(/<text[^>]*data-for="([^"]*)" x="([\d.-]+)" y="([\d.-]+)" text-anchor="(\w+)">([\s\S]*?)<\/text>/g)].map((m) => ({ for: m[1], x: +m[2], y: +m[3], anchor: m[4], text: m[5].replace(/<[^>]+>/g, '').replace(/\u200b/g, '').replace(new RegExp(MINUS, 'g'), '-') }));
  return { horizontal, vertical, px, py, paths, circles, labels };
}
const norm = (s: string) => s.replace(new RegExp(MINUS, 'g'), '-');
const sampleCurve = (c: FCurve, n: number) => Array.from({ length: n + 1 }, (_, i) => c.t0 + ((c.t1 - c.t0) * i) / n);
/** The distance from a pixel to the polyline through `pts`. */
function distToPolyline(qx: number, qy: number, pts: Pt[]): number {
  let best = Infinity;
  for (let i = 0; i + 1 < pts.length; i += 1) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    const dx = bx - ax;
    const dy = by - ay;
    const len = dx * dx + dy * dy;
    const t = len === 0 ? 0 : Math.max(0, Math.min(1, ((qx - ax) * dx + (qy - ay) * dy) / len));
    best = Math.min(best, Math.hypot(qx - (ax + t * dx), qy - (ay + t * dy)));
  }
  return best;
}

test('every curve is read back from its drawn path and is the pair of functions x(t), y(t) the page says it is', async () => {
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/parametric.mjs');
  expect(Object.keys(FIGURES).sort()).toEqual(Object.keys(STATED).sort());
  const problems: string[] = [];
  let points = 0;
  for (const [id, make] of Object.entries(FIGURES) as [string, () => string][]) {
    const svg = make();
    const g = (GEOM as Record<string, Geom>)[id];
    const st = STATED[id];
    const m = measure(svg, g);
    // the axes reach the edges of the picture, and they cross at the origin
    expect(m.horizontal.x1, id).toBeCloseTo(g.left, 0);
    expect(m.horizontal.x2, id).toBeCloseTo(g.width - g.right, 0);
    expect(m.vertical.y1, id).toBeCloseTo(g.height - g.bottom, 0);
    expect(m.vertical.y2, id).toBeCloseTo(g.top, 0);
    expect(m.vertical.x1, id).toBeCloseTo(m.px(0), 0);
    expect(m.horizontal.y1, id).toBeCloseTo(m.py(0), 0);
    // a picture with the same scale on both axes: one unit is the same length across and up
    const sx = (g.width - g.left - g.right) / (g.xmax - g.xmin);
    const sy = (g.height - g.top - g.bottom) / (g.ymax - g.ymin);
    if (st.equal) expect(Math.abs(sx - sy), `${id}: equal scale`).toBeLessThan(0.5);
    expect(m.paths.map((p) => p.cls), `${id}: the curves, in order`).toEqual(st.curves.map((c) => c.cls));
    m.paths.forEach((p, i) => {
      const c = st.curves[i];
      const truePx = sampleCurve(c, 6000).map((t) => [m.px(c.fx(t)), m.py(c.fy(t))] as Pt);
      if (p.pts.length < 100) problems.push(`${id}: curve ${i} has only ${p.pts.length} points`);
      // every drawn point is on the curve: within 1.2px of the true curve
      for (const [qx, qy] of p.pts) if (distToPolyline(qx, qy, truePx) > 1.2) { problems.push(`${id}: curve ${i} has a drawn point (${qx}, ${qy}) that is not on x(t), y(t)`); break; }
      // the curve fills its interval: wherever the true curve is, the drawn path is within 1.5px, from the first point to the last
      for (let k = 0; k < truePx.length; k += 5) if (distToPolyline(truePx[k][0], truePx[k][1], p.pts) > 1.5) { problems.push(`${id}: curve ${i} is not drawn near t = ${(c.t0 + ((c.t1 - c.t0) * k) / 6000).toFixed(3)}`); break; }
      // the ends: the path starts and ends at the points the functions give for t0 and t1
      if (Math.hypot(p.pts[0][0] - m.px(c.fx(c.t0)), p.pts[0][1] - m.py(c.fy(c.t0))) > 0.6) problems.push(`${id}: curve ${i} does not start at t0`);
      const last = p.pts[p.pts.length - 1];
      if (Math.hypot(last[0] - m.px(c.fx(c.t1)), last[1] - m.py(c.fy(c.t1))) > 0.6) problems.push(`${id}: curve ${i} does not end at t1`);
    });
    // marked points: where the table says, and on the curves the table says
    expect(m.circles.map((c) => c.name).sort(), `${id}: marked points`).toEqual(Object.keys(st.points).sort());
    for (const c of m.circles) {
      points += 1;
      const [wx, wy] = st.points[c.name];
      if (Math.abs(c.px - m.px(wx)) > 0.6 || Math.abs(c.py - m.py(wy)) > 0.6) problems.push(`${id}/${c.name}: drawn at the wrong place, not at (${wx}, ${wy})`);
      for (const k of st.on[c.name]) {
        const cc = st.curves[k];
        const d = Math.min(...sampleCurve(cc, 20000).map((t) => Math.hypot(cc.fx(t) - wx, cc.fy(t) - wy)));
        if (d > 0.01) problems.push(`${id}/${c.name}: (${wx}, ${wy}) is not on curve ${k} (${d.toFixed(4)} away)`);
      }
    }
    expect(m.paths.length, `${id}: curves`).toBe(st.curves.length);
  }
  expect(points).toBeGreaterThanOrEqual(30);
  expect(problems).toEqual([]);
});

test('the pictures say what the lessons say: where the points are, the circle, the loop, the ball and the wheel', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/parametric.mjs');
  const F = FIGURES as Record<string, () => string>;
  const descOf = (id: string) => /<desc id="[^"]*">([^<]*)<\/desc>/.exec(F[`${ID}-${id}`]())?.[1] ?? '';
  // the points of lesson 1 are the table of worked example 1, in the order of t
  expect(pointsOf(L1a, [-1, 0, 1, 2, 3])).toEqual(['-1,-2', '1,-3', '3,-2', '5,1', '7,6']);
  // the circle of lesson 3: centre (2, 1), radius 3, and the four points are at 0, 90, 180 and 270 degrees
  for (const d of [0, 90, 180, 270]) expect(Math.hypot(2 + 3 * C(d) - 2, 1 + 3 * S(d) - 1)).toBeCloseTo(3, 12);
  expect([0, 90, 180, 270].map((d) => `${clean(2 + 3 * C(d))},${clean(1 + 3 * S(d))}`)).toEqual(['5,1', '2,4', '-1,1', '2,-2']);
  expect(descOf('circle')).toContain('centre is the marked point (2, 1) and its radius is 3');
  // the ellipse is 8 wide and 6 tall
  expect([4 * C(0) - 4 * C(180), 3 * S(90) - 3 * S(270)].map(clean)).toEqual([8, 6]);
  expect(descOf('ellipse')).toContain('8 wide and 6 tall');
  // the loop crosses itself at the origin for t = -2 and t = 2
  expect(descOf('loop')).toContain('reached when t = -2 and when t = 2');
  // the circle of the intersection picture has radius sqrt(12) and the two meeting points are on both curves
  expect((2 * sqrt2) ** 2 + 2 ** 2).toBeCloseTo(12, 12);
  expect(descOf('intersect')).toContain(`radius ${ROOTSIGN}12`);
  // the ball: launched at (0, 0), highest at (19.2, 12.8), lands at (38.4, 0)
  expect([12 * 1.6, 16 * 1.6 - 5 * 1.6 ** 2, 12 * 3.2, 16 * 3.2 - 5 * 3.2 ** 2].map(clean)).toEqual([19.2, 12.8, 38.4, 0]);
  // the wheel: radius 20, centre (0, 25), the pod at the bottom (0, 5) at t = 0
  expect(descOf('wheel')).toContain('radius 20 with its centre at (0, 25)');
  expect(descOf('wheel')).toContain('moves anticlockwise');
  expect(descOf('wheel')).not.toMatch(/(?<!anti)clockwise/);
  expect([W_(0)[0], W_(0)[1], W_(7.5)[0], W_(7.5)[1], W_(15)[0], W_(15)[1], W_(22.5)[0], W_(22.5)[1]].map(clean)).toEqual([0, 5, 20, 25, 0, 45, -20, 25]);
  // the key rows of the pictures with a key
  expect(F[`${ID}-part`]()).toContain('the rest, for');
  expect(F[`${ID}-circle`]()).toContain('cos(t), y = 1 + 3 sin(t)');
});
/** The point of the wheel at time t (minutes), written here from the page. */
function W_(t: number): Pt { return [20 * S(12 * t), 25 - 20 * C(12 * t)]; }

test('the end that is included has a closed dot and the end that is not has an open dot', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/parametric.mjs');
  const svg = (FIGURES as Record<string, () => string>)[`${ID}-ends`]();
  expect(svg).toMatch(/<circle class="pt" data-name="closed"/);
  expect(svg).toMatch(/<circle class="pt-open" data-name="open"/);
});

test('every label says its own point, is nearest its own point and no more than 30px from it, and is 4px clear of every other label and every curve', async () => {
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/parametric.mjs');
  const problems: string[] = [];
  let labelled = 0;
  for (const [id, make] of Object.entries(FIGURES) as [string, () => string][]) {
    const svg = make();
    const g = (GEOM as Record<string, Geom>)[id];
    const st = STATED[id];
    const m = measure(svg, g);
    const items = m.circles.map((c) => ({ name: c.name, at: (qx: number, qy: number) => Math.hypot(qx - c.px, qy - c.py) }));
    const boxes: { name: string; x0: number; x1: number; y0: number; y1: number }[] = [];
    const curvesPx = st.curves.map((c) => sampleCurve(c, 6000).map((t) => [m.px(c.fx(t)), m.py(c.fy(t))] as Pt));
    for (const l of m.labels) {
      labelled += 1;
      const width = l.text.length * 13;
      const cx = l.x + (l.anchor === 'start' ? width / 2 : l.anchor === 'end' ? -width / 2 : 0);
      const cy = l.y - 8;
      const own = items.find((it) => it.name === l.for);
      if (!own) { problems.push(`${id}: label "${l.text}" names no point "${l.for}"`); continue; }
      const mine = own.at(cx, cy);
      for (const other of items) if (other !== own && other.at(cx, cy) < mine) problems.push(`${id}: label "${l.text}" is ${Math.round(other.at(cx, cy))}px from "${other.name}" but ${Math.round(mine)}px from its own "${own.name}"`);
      const box = { name: l.text, x0: cx - width / 2, x1: cx + width / 2, y0: l.y - 26, y1: l.y + 8 };
      boxes.push(box);
      const c = m.circles.find((v) => v.name === own.name)!;
      const gap = Math.hypot(Math.max(box.x0 - c.px, 0, c.px - box.x1), Math.max(box.y0 - c.py, 0, c.py - box.y1));
      if (gap > 30) problems.push(`${id}: label "${l.text}" is ${Math.round(gap)}px from its dot`);
      // what the label says
      if (norm(l.text) !== norm(st.labels[l.for])) problems.push(`${id}: the label "${l.text}" is not "${st.labels[l.for]}" for "${l.for}"`);
      // a label never sits on a curve: no drawn point of any curve is in its box
      curvesPx.forEach((pts, k) => { for (const [qx, qy] of pts) if (qx > box.x0 - 4 && qx < box.x1 + 4 && qy > box.y0 - 4 && qy < box.y1 + 4) { problems.push(`${id}: label "${l.text}" sits on curve ${k}`); break; } });
      // and never on another marked point
      for (const o of m.circles) if (o.name !== l.for && o.px > box.x0 - 11 && o.px < box.x1 + 11 && o.py > box.y0 - 11 && o.py < box.y1 + 11) problems.push(`${id}: label "${l.text}" covers the marked point "${o.name}"`);
    }
    for (let i = 0; i < boxes.length; i += 1) {
      for (let j = i + 1; j < boxes.length; j += 1) {
        const a = boxes[i];
        const b = boxes[j];
        if (Math.max(a.x0 - b.x1, b.x0 - a.x1) < 4 && Math.max(a.y0 - b.y1, b.y0 - a.y1) < 4) problems.push(`${id}: labels "${a.name}" and "${b.name}" are closer than 4px`);
      }
    }
    for (const name of Object.keys(st.labels)) if (!m.labels.some((l) => l.for === name)) problems.push(`${id}: "${name}" has no label`);
    expect(m.labels.length, `${id}: number of labels`).toBe(Object.keys(st.labels).length);
  }
  expect(labelled).toBeGreaterThan(30);
  expect(problems).toEqual([]);
});

test('every figure states every marked coordinate in its text alternative, and a question figure does not give the answer', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/parametric.mjs');
  const problems: string[] = [];
  for (const [id, make] of Object.entries(FIGURES) as [string, () => string][]) {
    const svg = make();
    const title = /<title id="[^"]*">([^<]*)<\/title>/.exec(svg)?.[1] ?? '';
    const desc = /<desc id="[^"]*">([^<]*)<\/desc>/.exec(svg)?.[1] ?? '';
    const st = STATED[id];
    for (const [name, text] of Object.entries(st.desc)) if (!desc.includes(text)) problems.push(`${id}: the description does not name the point ${name} ${text}`);
    if (desc.length < 80) problems.push(`${id}: the description is too short`);
    if (title.length < 20) problems.push(`${id}: the title is too short`);
    if (id.includes('-q-')) {
      expect(SOURCE, id).toContain(`{fig:${id}}`);
      // the picture shows the curve and the line only: no coordinate pair, no count of crossings, no value of the answer
      expect(`${title} ${desc}`, id).not.toMatch(/\(\s*-?\d+(\.\d+)?,\s*-?\d+(\.\d+)?\s*\)|answer|solution|two points|at two|x = 5|x = 14|t = 2|t = 5/i);
    }
  }
  expect(Object.keys(FIGURES).filter((k) => k.includes('-q-')).sort()).toEqual([`${ID}-q-curve`]);
  expect(problems).toEqual([]);
});

test('the question figure shows the curve clearly different from the line: at least 20px between the crossings', async () => {
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/parametric.mjs');
  (FIGURES as Record<string, () => string>)[`${ID}-q-curve`]();
  const g = (GEOM as Record<string, Geom>)[`${ID}-q-curve`];
  const pxPerUnit = (g.height - g.top - g.bottom) / (g.ymax - g.ymin);
  // the curve meets the line y = x - 9 where t^2 - 4t = (3t - 1) - 9, at t = 2 and t = 5 (the end): between them the curve is below the line
  const crossings = roots((t) => EC.y(t) - (EC.x(t) - 9), -2, 5);
  expect(crossings.map(Math.round)).toEqual([2, 5]);
  const edges = [-2, ...crossings, 5].filter((v, i, a) => i === 0 || v > a[i - 1] + 1e-6);
  for (let i = 0; i + 1 < edges.length; i += 1) {
    let far = 0;
    for (let t = edges[i]; t <= edges[i + 1]; t += 0.01) far = Math.max(far, Math.abs(EC.y(t) - (EC.x(t) - 9)));
    expect(far * pxPerUnit, `between t = ${edges[i]} and ${edges[i + 1]}`).toBeGreaterThanOrEqual(20);
  }
});

test('at 320px every figure label is at least 12px tall', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/parametric.html');
  const small = await page.evaluate(() => [...document.querySelectorAll('main svg.graph-svg text')].map((t) => ({ s: t.textContent, h: t.getBoundingClientRect().height })).filter((t) => t.h > 0 && t.h < 12).map((t) => t.s + ' ' + t.h.toFixed(1)));
  expect(small).toEqual([]);
});

test('at 320px every figure label is clear of every other label', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/parametric.html');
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

test('every figure on the page exists, is used once, and every figure file entry is used', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/parametric.mjs');
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);
  expect(new Set(used).size).toBe(used.length);
  expect([...used].sort()).toEqual(Object.keys(FIGURES).sort());
});

test('no figure text leaves its picture', async ({ page }) => {
  await page.goto('/courses/a-level/parametric.html');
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

// ---------- the page's shape and wording ----------
test('lesson 7: the area formula, the limits in t, the sign when x falls, and every number of the examples', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const lesson = /<h2>7\. Area under a parametric curve<\/h2>[\s\S]*?<\/section>/.exec(SOURCE)![0];
  const text = plain(lesson.replace(/<!--[\s\S]*?-->/g, ' '));
  // the lesson is marked [Rebuild], not [Learn], and the Formula sheet box says so
  expect(text).toContain('Key idea: the area under a parametric curve. [Rebuild]');
  expect(lesson).not.toContain('[Learn]');
  expect(plain(SOURCE)).toContain('The area formula in lesson 7 is marked [Rebuild]');
  // the formula: area = integral of y dx/dt dt, with the t-values of the two x-values, equals the area found by sampling the curve
  for (const [c, xa, xb] of [[L7a, 2, 10], [L7b, 1, 10], [L7c, 0, 6], [L7q1, 4, 12], [L7q2, 0, 9], [L7q3, 1, 27], [L7mc, 1, 4]] as [Curve, number, number][]) {
    const sampled = areaBetweenLines(c, xa, xb);
    expect(Math.abs(Math.abs(areaByFormula(c, xa, xb)) - sampled), `${xa}..${xb}`).toBeLessThan(1e-4);
  }
  // worked example 1: dx/dt = 2t, the limits t = 1 and 3, the integrand 6t^2, the area 52, and the size check 24 < 52 < 72
  expect([1, 2, 3].map((t) => clean(derivative(L7a.x)(t)))).toEqual([2, 4, 6]);
  expect([L7a.x(1), L7a.x(3)]).toEqual([2, 10]);
  expect(clean(integral((t) => L7a.y(t) * derivative(L7a.x)(t), 1, 3))).toBe(52);
  expect(clean(areaBetweenLines(L7a, 2, 10))).toBe(52);
  expect([L7a.y(1), L7a.y(3), 10 - 2, 8 * 3, 8 * 9]).toEqual([3, 9, 8, 24, 72]);
  expect(text).toContain('So the area is between 8*3=24 and 8*9=72, and 52 is between them');
  // worked example 2: dx/dt = -2t, x = 1 at t = 3 and x = 10 at t = 0; the integral from 3 to 0 is 36 and from 0 to 3 is minus 36
  expect([1, 2, 3].map((t) => clean(derivative(L7b.x)(t)))).toEqual([-2, -4, -6]);
  expect([L7b.x(3), L7b.x(0)]).toEqual([1, 10]);
  const fall = (t: number) => L7b.y(t) * derivative(L7b.x)(t);
  expect(clean(integral(fall, 3, 0))).toBe(36);
  expect(clean(integral(fall, 0, 3))).toBe(-36);
  expect(clean(areaBetweenLines(L7b, 1, 10))).toBe(36);
  expect(clean(-(4 * 27) / 3)).toBe(-36);
  expect(text).toContain('you would get minus 36');
  // "Now you finish it": x = 6 at t = 3, the area 24, and both blanks are in the order the steps ask for
  expect(L7c.x(3)).toBe(6);
  expect(clean(areaBetweenLines(L7c, 0, 6))).toBe(24);
  expect((2 * 27) / 3 + 2 * 3).toBe(24);
  // the rule for the sign: the integral in the order of t is minus the area exactly when x falls as t grows, and it is the area when x rises
  const sign = (c: Curve) => Math.sign(integral((t) => c.y(t) * derivative(c.x)(t), c.t0 + 0.5, c.t0 + 2.5));
  expect([sign(L7a), sign(L7b)]).toEqual([1, -1]);
  // the multiple-choice question: the right integral, and why each of the others is not
  expect(roots((t) => L7mc.x(t) - 1, 0, 5)[0]).toBeCloseTo(1, 9);
  expect(roots((t) => L7mc.x(t) - 4, 0, 5)[0]).toBeCloseTo(2, 9);
  const rightIntegral = integral((t) => (t + 2) * 2 * t, 1, 2);
  expect(rightIntegral).toBeCloseTo(areaBetweenLines(L7mc, 1, 4), 4);
  expect(integral((t) => (t + 2) * 2 * t, 1, 4)).not.toBeCloseTo(rightIntegral, 1);
  expect(integral((t) => t + 2, 1, 2)).not.toBeCloseTo(rightIntegral, 1);
  expect(correctText('Which integral gives the area')).toBe('integrate (t + 2)(2t) from t = 1 to t = 2');
  expect(whyOf('Which integral gives the area', 'integrate (t + 2)(2t) from t = 1 to t = 4')).toContain('x = t^2 gives t = 1 when x = 1 and t = 2 when x = 4');
  expect(whyOf('Which integral gives the area', 'integrate (t + 2) from')).toContain('x = t^2 gives dx = 2t dt');
  // the keys that are typed: each is accepted, and the area is the one found by sampling
  const keyOf = (find: string) => questions().find((q) => q.plain.includes(find))!;
  expect(matches('104', keyOf('x=t^2+3 and y=6t').answers, 'value')).toBe(true);
  expect(matches('72', keyOf('x=9-t^2 and y=4t').answers, 'value')).toBe(true);
  expect(matches('-72', keyOf('x=9-t^2 and y=4t').answers, 'value')).toBe(false);
  expect(matches('60', keyOf('x=t^3 and y=t, for').answers, 'value')).toBe(true);
  // lesson 7 is where the area is taught: the sections that point to it say so
  expect(plain(SOURCE)).toContain('find the area under a parametric curve, change the limits to values of t');
});

test('the page keeps to its scope: calculus only in lesson 7 and the recap that prepares for it, no other trigonometry, radians only in the one bridging sentence', () => {
  const text = plain(SOURCE.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<p class="where-use">[\s\S]*?<\/p>/, ' ').replace(/<h2>Where this goes next<\/h2>\s*<p>[\s\S]*?<\/p>/, ' ')
    // lesson 7 and its check set are the one place for calculus, and the recap question and the links that prepare for it
    .replace(/<section>\s*<div class="wrap narrow">\s*<h2>7\.[\s\S]*?<\/section>\s*<section class="ckw">[\s\S]*?<\/section>/, ' ')
    .replace(/<div class="q"[^>]*>\s*<p class="qtext">Work out[\s\S]*?<div class="solution">[\s\S]*?<\/div>\s*<\/div>/, ' ')
    .replace(/<a href="definite-integrals\.html">[^<]*<\/a>/g, ' '));
  expect(text.match(/differentiat|derivative|integrat|integral|rate of change|maclaurin|dy\/dx/i)?.[0]).toBeUndefined();
  // only the topics this one needs: no reciprocal functions, no addition or double-angle formulae
  expect(text.match(/\bsec\b|cosec|\bcot\b|double-angle|addition formula|R-form/i)?.[0]).toBeUndefined();
  expect((plain(SOURCE).match(/radian/gi) ?? []).length).toBeLessThanOrEqual(3);
  expect(text).toContain('Angles are in degrees on this page. If your course uses radians, write each angle in radians instead (for example 360deg is 2 pi and 90deg is frac(pi, 2)). The methods are the same.');
  expect((plain(SOURCE).match(/\bpi\b/g) ?? []).length).toBe(2);
});

test('the page has seven numbered lessons in order, each with a Key idea, worked examples and a faded example', () => {
  const lessons = SOURCE.split('<section').filter((sec) => /<h2>\d+\./.test(sec));
  expect(lessons.length).toBe(7);
  expect(lessons.map((sec) => /<h2>(\d)\./.exec(sec)![1]).join('')).toBe('1234567');
  for (const sec of lessons) {
    const name = /<h2>([^<]*)<\/h2>/.exec(sec)?.[1];
    expect(sec, `${name}: a Key idea box`).toContain('class="key"');
    expect((sec.match(/class="worked"/g) ?? []).length, `${name}: worked examples`).toBeGreaterThanOrEqual(2);
    expect(sec, `${name}: a faded example`).toContain('class="worked faded"');
  }
  expect(SOURCE.startsWith('<main class="book strand-al-coordinate" data-book-page="topic" data-topic="parametric" data-calc="scientific">')).toBe(true);
  expect((SOURCE.match(/data-calc=/g) ?? []).length).toBe(1);
});

test('the skip link goes to the first lesson heading (heading ids are cut at 40 characters)', () => {
  const first = /<h2>(1\.[^<]*)<\/h2>/.exec(SOURCE)![1];
  const id = `s-${plain(first).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}`;
  expect(SOURCE).toContain(`href="#${id}"`);
});

test('the page has at least 55 questions, one ladder and one solution on each, mixed-area exam questions, and a "Where this goes next" paragraph', () => {
  const qs = questions();
  expect(qs.length).toBeGreaterThanOrEqual(55);
  for (const q of qs) {
    expect(q.block.match(/<ol class="ladder">/g)?.length ?? 0, q.plain.slice(0, 50)).toBeGreaterThanOrEqual(1);
    expect(q.block, q.plain.slice(0, 50)).toContain('class="solution"');
  }
  const exam = /<section class="exam-section">([\s\S]*?)<\/section>/.exec(SOURCE)![1];
  expect((exam.match(/<div class="q"/g) ?? []).length).toBeGreaterThanOrEqual(8);
  // at least two mixed-area questions: quadratics and straight lines (a line meeting the curve), trigonometry (a circle and sin(t) = 0.6), exponentials (e^t), modelling (the ball and the wheel)
  expect(exam).toContain('The line {m:y=x-9} meets C');
  expect(exam).toContain('A circle D has parametric equations');
  expect(exam).toContain('{m:x=e^t+1}');
  expect(exam).toContain('A ball is hit from the ground');
  expect(exam).toContain('The pod of a big wheel');
  expect(SOURCE).toMatch(/<h2>Where this goes next<\/h2>\s*<p>[\s\S]*Further Pure and at university[\s\S]*<\/p>/);
  expect((SOURCE.match(/<section class="ckw">/g) ?? []).length).toBeGreaterThanOrEqual(7);
  expect((SOURCE.match(/<section class="flip-section">/g) ?? []).length).toBe(1);
  for (const heading of ['Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps']) expect(SOURCE).toContain(`<h2>${heading}</h2>`);
});

test('the page builds on Functions, Trigonometric identities, Circles and Definite integrals, links each in the first Key box and the warm-up, and the title and words match the topic graph', async () => {
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const { GLOSSARY } = await import('../src/book/alevel/glossary.mjs');
  const t = (TOPICS as { id: string; title: string; needs: string[]; words: string[]; status: string; year: number; strand: string }[]).find((x) => x.id === 'parametric')!;
  expect(t.status).toBe('live');
  expect(t.year).toBe(2);
  expect(t.strand).toBe('al-coordinate');
  expect(t.needs).toEqual(['functions', 'trig-identities', 'circles', 'definite-integrals']);
  expect(t.title).toBe('Parametric equations');
  expect(SOURCE).toContain('<h1>Parametric equations</h1>');
  const key = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)![1];
  for (const need of t.needs) expect(key, `the first Key box links ${need}`).toContain(`href="${need}.html"`);
  const warm = /<h2>Warm-up[\s\S]*?<\/section>/.exec(SOURCE)![0];
  for (const need of t.needs) expect(warm, `the warm-up links ${need}`).toContain(`href="${need}.html`);
  // every direct need has a warm-up question that sends the student to its page (a question whose hint links it)
  for (const need of t.needs) expect(warm.split('<div class="q"').some((b) => /<ol class="ladder">[\s\S]*<\/ol>/.exec(b)?.[0].includes(`href="${need}.html`)), `a warm-up hint links ${need}`).toBe(true);
  // the page uses nothing outside what the topic needs: every page it links in the first Key box is a prerequisite, direct or not
  const byId = new Map((TOPICS as { id: string; needs: string[] }[]).map((x) => [x.id, x]));
  const all = new Set<string>();
  const walk = (id: string) => { for (const n of byId.get(id)!.needs) if (!all.has(n)) { all.add(n); walk(n); } };
  walk('parametric');
  for (const m of key.matchAll(/href="([a-z0-9-]+)\.html"/g)) expect(all.has(m[1]), `${m[1]} is a prerequisite`).toBe(true);
  // the words strip and every {term:} are in the glossary, and the new terms are Year 2 in the coordinate area
  const ids = new Set((GLOSSARY as { id: string }[]).map((g) => g.id));
  for (const w of t.words) expect(ids.has(w), `the word ${w}`).toBe(true);
  for (const m of SOURCE.matchAll(/\{term:([a-z0-9-]+)(?:\|[^}]*)?\}/g)) expect(ids.has(m[1]), `{term:${m[1]}}`).toBe(true);
  for (const id of ['parameter-range', 'self-intersection', 'ellipse', 'trajectory']) {
    const g = (GLOSSARY as { id: string; level: string; strand: string; def: string }[]).find((x) => x.id === id)!;
    expect(g.level).toBe('Y2');
    expect(g.strand).toBe('al-coordinate');
    expect(g.def).not.toContain('{m:');
    expect(t.words, id).toContain(id);
  }
  expect(t.words.length).toBeGreaterThan(8);
});

test('multiple-choice options are plain text: no maths markup and no spoken fractions or roots', () => {
  for (const ul of SOURCE.matchAll(/<ul class="options">([\s\S]*?)<\/ul>/g)) {
    expect(ul[1]).not.toMatch(/\{m:|\{md:/);
    expect(plain(ul[1])).not.toMatch(/\bover\b|\broot \d/i);
    for (const why of ul[1].matchAll(/data-why="([^"]*)"/g)) expect(decode(why[1])).not.toMatch(/\bover\b|\broot \d|\{m:/i);
  }
  for (const q of questions().filter((x) => /data-type="mc"/.test(x.block.slice(0, 80)))) {
    const items = [...q.block.matchAll(/<li( data-correct| data-why="[^"]*")?>/g)].filter((m) => m[1]);
    expect(items.length, q.plain.slice(0, 40)).toBe(3);
    expect(items.filter((m) => m[1] === ' data-correct').length, q.plain.slice(0, 40)).toBe(1);
  }
  // no raw < or > inside a data attribute value
  for (const m of SOURCE.matchAll(/data-[a-z-]+="([^"]*)"/g)) expect(m[1], m[0].slice(0, 60)).not.toMatch(/[<>]/);
});

test('the formulae are marked Learn, the Extra is marked, and the page says what the markers mean', () => {
  const text = plain(SOURCE);
  expect(text).toContain('A formula marked [Learn] is not on the exam formula sheet, so you must remember it.');
  expect(text).toContain('The only formula to learn on this page is the identity sin^2(t)+cos^2(t)=1, which is [Learn].');
  expect(text).toContain('Key idea: the circle in parametric form. [Learn] sin^2(t)+cos^2(t)=1, for every angle t.');
  expect(text).toContain('Extra: the ellipse. Edexcel and MEI name the circle in parametric form, and no board names the ellipse, so this part is an Extra. The method with sin^2(t)+cos^2(t)=1 is the same as for the circle. Skip it if you are short of time.');
  expect(text).toContain('Extra worked example: an ellipse');
  expect(SOURCE).not.toMatch(/\[Given\]/);
});

test('the lessons never use the words "just", "simply", "obviously" or "easy", and there is no audio or embed', () => {
  const text = plain(SOURCE.replace(/<!--[\s\S]*?-->/g, ' '));
  expect(text.match(/\b(just|simply|obviously|clearly|easy|easily|csc)\b/i)?.[0]).toBeUndefined();
  expect(SOURCE).not.toMatch(/data-say|Listen|<iframe/);
  for (const m of SOURCE.matchAll(/data-why="([^"]*)"/g)) expect(m[1]).not.toMatch(/\b(just|simply|obviously|clearly|easy|easily)\b/i);
  // a rule is never stated with "always" or "every" without its condition, except where it is a fact about every angle or every real number
  for (const m of text.matchAll(/[^.]*\b(?:always|all boards|every board)\b[^.]*\./gi)) throw new Error(`an unqualified "always": ${m[0]}`);
});

test('the ways a student types an answer are accepted, and a wrong one is not', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const yes = (typed: string[], key: string[], mode: string) => { for (const t of typed) expect(matches(t, key, mode), `"${t}" for ${key[0]}`).toBe(true); };
  const no = (typed: string[], key: string[], mode: string) => { for (const t of typed) expect(matches(t, key, mode), `"${t}" must not match ${key[0]}`).toBe(false); };
  const keyOf = (find: string) => { const q = questions().find((x) => x.plain.includes(find))!; return { key: q.answers, mode: q.mode }; };
  // a point: with or without brackets and spaces, or with the letters
  const a = keyOf('x=4t-1 and y=2t^2. Find the point where t=3');
  yes(['(11, 18)', '(11,18)', '11,18', '11, 18', '11 18', 'x=11, y=18', '(x=11, y=18)'], a.key, a.mode);
  no(['(18, 11)', '(11, 36)', '11', '(11, 18, 0)', ''], a.key, a.mode);
  // a list of numbers in any order and with the usual separators
  const b = keyOf('x=t-4 and y=t^2-9 for -5<=t<=5. Find the x-coordinates');
  yes(['-7 or -1', '-1 or -7', '-7, -1', '-7,-1', '-7 -1', 'x=-7 or x=-1', '-1 and -7'], b.key, b.mode);
  no(['-7', '-1', '3 or -3', '-7 or 1', ''], b.key, b.mode);
  const c = keyOf('The line y=2 meets D. Find the values of t');
  yes(['36.9 or 143.1', '143.1 or 36.9', '36.9, 143.1', '36.9\u00b0 or 143.1\u00b0', '36.9 degrees or 143.1 degrees', 't=36.9 or t=143.1'], c.key, c.mode);
  no(['36.9', '37 or 143', '36.9 or 323.1', '36.87 or 143.13'], c.key, c.mode);
  // an algebra answer written in the equivalent ways, with or without "y="
  const d = keyOf('x=3t-2 and y=t^2. Find y in terms of x');
  yes(['(x+2)^2/9', 'y=(x+2)^2/9', '((x+2)/3)^2', '(x^2+4x+4)/9', 'y = (x + 2)^2 / 9', '(x+2)\u00b2/9', '(X+2)^2/9'], d.key, d.mode);
  no(['(x-2)^2/9', '(x+2)^2/3', 'x^2/9', '(x+2)^2', 'x+2'], d.key, d.mode);
  const e = keyOf('x=t-4 and y=3t+1. Find y in terms of x');
  yes(['3x+13', '13+3x', 'y=3x+13', '3*x+13', '3 x + 13'], e.key, e.mode);
  no(['3x-11', '3x+1', 'x+13', '3x'], e.key, e.mode);
  const f = keyOf('x=5t and y=frac(2, t)');
  yes(['10/x', 'y=10/x', '10 / x'], f.key, f.mode);
  no(['2/(5x)', '2x/5', '10x', '5/x'], f.key, f.mode);
  const g = keyOf('x=3 sin(t) and y=9 cos^2(t)');
  yes(['9-x^2', '-x^2+9', 'y=9-x^2', '9-x\u00b2'], g.key, g.mode);
  no(['9+x^2', '9-9x^2', 'x^2-9', '9'], g.key, g.mode);
  const h = keyOf('x=cos^2(t) and y=sin^2(t). Find y in terms of x');
  yes(['1-x', '-x+1', 'y=1-x'], h.key, h.mode);
  no(['x-1', '1+x', 'x', '1'], h.key, h.mode);
  // an equation of a circle: either side first, with spaces, with a power sign
  const i = keyOf('x=7 cos(t) and y=7 sin(t)');
  yes(['x^2+y^2=49', 'y^2+x^2=49', '49=x^2+y^2', 'x^2 + y^2 = 49', 'x\u00b2+y\u00b2=49'], i.key, i.mode);
  no(['x^2+y^2=7', 'x^2-y^2=49', 'x^2+y^2=14', 'x+y=49'], i.key, i.mode);
  const j = keyOf('A circle D has parametric equations');
  yes(['(x-4)^2+(y+1)^2=25', '(y+1)^2+(x-4)^2=25', '25=(x-4)^2+(y+1)^2', '(x - 4)^2 + (y + 1)^2 = 25'], j.key, j.mode);
  no(['(x+4)^2+(y-1)^2=25', '(x-4)^2+(y+1)^2=5', '(x-4)^2+(y-1)^2=25'], j.key, j.mode);
  const k = keyOf('Find the Cartesian equation of the path of the pod');
  yes(['x^2+(y-18)^2=225', '(y-18)^2+x^2=225', 'x^2+(18-y)^2=225', '(18-y)^2+x^2=225', 'x^2+(y-18)^2=15^2'], k.key, k.mode);
  no(['x^2+(y+18)^2=225', 'x^2+(y-18)^2=15', 'x^2+y^2=225'], k.key, k.mode);
  // limits on x: the usual ways of writing an interval
  const l = keyOf('x=5t-2 and y=t^2 for 0<=t<=2. Write the limits on x');
  yes(['-2<=x<=8', '-2 <= x <= 8', '-2\u2264x\u22648', '8>=x>=-2', 'x>=-2 and x<=8'], l.key, l.mode);
  no(['-2<x<8', '0<=x<=2', '-2<=x<=7', 'x>=-2', '-2<=x'], l.key, l.mode);
  const m = keyOf('Write the values of x that the curve has');
  yes(['x>1', 'x > 1', '1<x'], m.key, m.mode);
  no(['x>=1', 'x>0', 'x<1', 'x>2'], m.key, m.mode);
  // a trigonometric answer in t: the usual ways of writing it
  const n = keyOf('The circle x^2+y^2=36 has x=6 cos(t)');
  yes(['6sint', '6sin(t)', '6 sin t', '6sin t', 'y=6sin t', '6SIN(T)'], n.key, n.mode);
  no(['6cost', '36sint', 'sint', '6sin2t'], n.key, n.mode);
  const o = keyOf('The circle (x+2)^2+(y-5)^2=36 has x=-2+6 cos(t)');
  yes(['5+6sint', '6sint+5', '5+6sin(t)', '6 sin t + 5', 'y=5+6sin t'], o.key, o.mode);
  no(['-5+6sint', '5+6cost', '6sint', '5-6sint'], o.key, o.mode);
  // counts and numbers with units
  const p = keyOf('How many points of the curve are on the line y=6');
  yes(['1', '1.0', 'one point'.replace('one point', '1')], p.key, p.mode);
  no(['2', '0', 'one'], p.key, p.mode);
  const q = keyOf('x=9t and y=20t-5t^2');
  yes(['4', '4 seconds', '4s', '4 s', '4.0', '4 secs'], q.key, q.mode);
  no(['2', '0', '4.5', '40'], q.key, q.mode);
  const r = keyOf('x=15t and y=30t-5t^2');
  yes(['90', '90 m', '90 metres', '90m', '90.0'], r.key, r.mode);
  no(['6', '45', '9', '900'], r.key, r.mode);
  const s = keyOf('x=15 sin(10t) and y=18-15 cos(10t), in metres');
  yes(['33', '33 m', '33 metres'], s.key, s.mode);
  no(['15', '3', '48', '33.5'], s.key, s.mode);
  // an exact negative fraction, and the same value as a decimal
  const u = keyOf('y=t^2-5 meets the line y=3x+k');
  yes(['-29/4', '-7.25', '\u221229/4', '-58/8', 'k=-29/4'], u.key, u.mode);
  no(['29/4', '-7', '-29/3', '-7.5'], u.key, u.mode);
  // a negative point and a pair in the exam
  const v = keyOf('Find the coordinates of the point on C where t=-1');
  yes(['(-4, 5)', '(-4,5)', '-4,5', 'x=-4, y=5'], v.key, v.mode);
  no(['(4, 5)', '(-4, -3)', '(5, -4)'], v.key, v.mode);
  // an algebra path of the ball
  const w = keyOf('Find the path of the ball');
  yes(['25x/8-5x^2/64', 'y=25x/8-5x^2/64', '(25/8)x-(5/64)x^2', '25x/8 - 5x^2/64'], w.key, w.mode);
  no(['25x/8-5x^2/8', '25x/8', '5x^2/64-25x/8', '25x-5x^2'], w.key, w.mode);
});

test('a slip message that says positive or negative is about a pair whose sign it gets right, and no check question repeats a worked example', () => {
  // every message that names a sign is a size-but-not-the-sign slip: the key and the slip value differ only in sign
  for (const qq of questions()) {
    for (const w of qq.wrongs) {
      if (!/size but not the sign/.test(plain(w.text)) || qq.answers.length === 0) continue;
      let key: number[] = [];
      try { key = valuesOf(qq.answers[0]); } catch { continue; }
      for (const v of w.values) {
        let val: number[] = [];
        try { val = valuesOf(v); } catch { continue; }
        if (val.length === 1 && key.length === 1 && Math.abs(Math.abs(val[0]) - Math.abs(key[0])) > 1e-6 * Math.max(1, Math.abs(key[0])) && Math.abs(val[0]) > 1e-9) throw new Error(`"${v}" is not the key with its sign changed: ${qq.plain.slice(0, 60)}`);
      }
    }
  }
  // no non-whole number or fraction that is the key of a check or exam question appears in the steps of a worked example
  const workedText = [...SOURCE.matchAll(/<div class="worked">([\s\S]*?)<\/div>/g)].map((m) => plain(m[1])).join(' ');
  const problems: string[] = [];
  const sections = SOURCE.split(/(?=<section)/).filter((sec) => /class="ckw"|class="exam-section"/.test(sec.slice(0, 40)) && !/Warm-up/.test(sec));
  for (const sec of sections) {
    const qs = [...sec.matchAll(/<div class="q"[^>]*data-answers="([^"]*)"/g)].map((m) => decode(m[1]).split(';')[0]);
    for (const k of qs) {
      let vals: number[] = [];
      try { vals = valuesOf(k); } catch { continue; }
      for (const [i, v] of vals.entries()) {
        const written = /\//.test(k) ? k.split(/\s+or\s+|,/)[i]?.trim() : String(Math.abs(v));
        if (!written) continue;
        const frac = /^(-?)(\d+)\/(\d+)$/.exec(written);
        const forms = frac ? (written === '1/2' || written === '-1/2' ? [] : [`frac(${frac[2]}, ${frac[3]})`]) : Number.isInteger(v) ? [] : [String(Math.abs(v))];
        for (const f of forms) if (new RegExp(`(?<![\\d.])${f.replace(/[().]/g, '\\$&')}(?![\\d])`).test(workedText)) problems.push(`the key ${k} (${f}) of a check or exam question is in a worked example`);
      }
    }
  }
  expect(problems).toEqual([]);
});

test('every fraction in an exam mark scheme is in the question or its solution, and no two questions in one section repeat an equation', () => {
  const exam = /<section class="exam-section">([\s\S]*?)<\/section>/.exec(SOURCE)![1];
  const problems: string[] = [];
  for (const block of exam.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"'))) {
    const mark = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '';
    const rest = block.replace(/<ul class="markscheme">[\s\S]*?<\/ul>/, '');
    for (const m of mark.matchAll(/frac\((\d+), (\d+)\)/g)) if (!rest.includes(m[0])) problems.push(`mark scheme has ${m[0]} but the question and solution do not: ${plain(block).slice(0, 50)}`);
    // a mark scheme gives one mark for one thing: no two bullets are the same
    const bullets = [...mark.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1]));
    if (new Set(bullets).size !== bullets.length) problems.push(`the mark scheme repeats a mark: ${plain(block).slice(0, 50)}`);
    // the marks in the text add up to the marks in the scheme
    const total = [...mark.matchAll(/<b>[MAB]1<\/b>/g)].length;
    const asked = Number(/data-marks="(\d+)"/.exec(block.slice(0, 160))?.[1] ?? total);
    if (total !== asked) problems.push(`the scheme has ${total} marks but the question says ${asked}: ${plain(block).slice(0, 50)}`);
  }
  // no two questions in a section have the same equation (an {m:...} with an equals sign) in their text
  for (const sec of SOURCE.split(/(?=<section)/)) {
    const seen = new Map<string, string>();
    for (const q of [...sec.matchAll(/<p class="qtext">([\s\S]*?)<\/p>/g)].map((x) => x[1])) {
      for (const e of [...q.matchAll(/\{m:([^}]*=[^}]*)\}/g)].map((x) => x[1].replace(/\s+/g, '')).filter((x) => x.length > 6 && !x.includes("<=") && !x.startsWith("x=15sin(10t)") && !x.startsWith("y=18-15cos(10t)") && !/^(?:t|x|y)=-?\d+(?:\.\d+)?$/.test(x))) {
        if (seen.has(e)) problems.push(`two questions in one section share "${e}": ${seen.get(e)} and ${plain(q).slice(0, 40)}`);
        seen.set(e, plain(q).slice(0, 40));
      }
    }
  }
  expect(problems).toEqual([]);
});

// Brackets on every trig function (spec 3.3, B5). The page source and every figure's text (labels, titles and descriptions)
// write each sin, cos, tan, sec, cosec and cot with its angle in brackets, so 3 sin(t) cos(t) is never misread.
test('every sin, cos, tan, sec, cosec and cot on the page and in its figures takes its angle in brackets', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/parametric.mjs');
  const figures = FIGURES as Record<string, () => string>;
  const figureText = Object.keys(figures).map((id) => figures[id]());
  const pageSourceWithoutAnswers = SOURCE.replace(/data-(answers|if)="[^"]*"/g, 'data-$1=""');
  expect([...unbracketedTrigSnippets(pageSourceWithoutAnswers), ...figureText.flatMap(unbracketedTrigSnippets)]).toEqual([]);
});

// ---------- "Push it!": the two questions that end the page, each recomputed here (test/support/push-it.ts compares) ----------
const isPushIt = push.isPushItQuestion('parametric.html');

test('"Push it!": x = t + 1/t, y = t^2 + 1/t^2 is y = x^2 - 2, and the line of gradient 2/5 through (-1, 0) meets the unit circle at (21/29, 20/29)', async () => {
  const parameters = [-4, -1.5, -0.3, 0.2, 0.8, 1, 2.7, 9];
  /** A typed expression in x that gives f(t) at x = t + 1/t, for every t tried. */
  const onTheCurve = (f: (t: number) => number, shown: string) => push.typedAs(shown, (typed) => parameters.every((t) => Math.abs(push.typedValue(typed.replace(/^y\s*=\s*/, ''), { x: t + 1 / t }) - f(t)) < 1e-9));
  const y = (t: number) => t * t + 1 / (t * t);

  // the line through (-1, 0) with gradient t is the points (-1 + s, ts): find the s, not 0, that puts the point on the circle
  const secondPoint = (t: number): [number, number] => {
    const offCircle = (s: number) => (-1 + s) ** 2 + (t * s) ** 2 - 1;
    let low = 1e-6; let high = 3; // negative close to s = 0, positive at s = 3
    for (let i = 0; i < 100; i += 1) { const middle = (low + high) / 2; if (offCircle(middle) < 0) low = middle; else high = middle; }
    return [-1 + (low + high) / 2, t * ((low + high) / 2)];
  };
  const gradient = 2 / 5;
  const P = secondPoint(gradient);
  expect(P[0] ** 2 + P[1] ** 2).toBeCloseTo(1, 12);
  // the sign slip in x - 1 + t^2 (x + 1) = 0: x with the wrong sign, then y from the line
  const wrongSignX = -P[0];
  await push.expectPushIt('parametric.html', [
    { find: 'Find y in terms of x another way', key: onTheCurve(y, 'y in terms of x'), accept: ['x^2-2', 'y=x^2-2', 'y = x^2 - 2'], reject: ['x^2', 'x^2+2', 't^2+1/t^2'], slips: [
      { typed: 'x^2', is: onTheCurve((t) => (t + 1 / t) ** 2, 'x squared'), says: /there is a middle term/ },
      { typed: 'x^2+2', is: onTheCurve((t) => (t + 1 / t) ** 2 + 2 * t * (1 / t), 'the middle term added'), says: /check its sign/ }] },
    { find: 'Find P when t=frac(2, 5)', key: push.numbersInOrder(P), accept: ['(21/29,20/29)', '(21/29, 20/29)'], reject: ['(20/29,21/29)', '(-1,0)', '(0.72,0.69)'], slips: [
      { typed: '(20/29,21/29)', is: push.numbersInOrder([P[1], P[0]]), says: /wrong way round/ },
      { typed: '(-21/29,16/145)', is: push.numbersInOrder([wrongSignX, gradient * (wrongSignX + 1)]), says: /Check the sign when you solve/ },
      { typed: '(-1,0)', is: push.numbersInOrder([-1, 0]), says: /point the line starts from/ }] },
  ]);
});
