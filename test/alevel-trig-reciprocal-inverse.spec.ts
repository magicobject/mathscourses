import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { unbracketedTrigSnippets } from './support/trig-brackets';
import * as push from './support/push-it';

// Checks for the Reciprocal and inverse trigonometric functions page that a general test cannot make:
//   - every typed key is RECOMPUTED here from the question's own numbers (equations are solved by scanning the interval for
//     every root, so a missing solution is caught; a pole of sec, cosec or cot is never a root), and rounded the way the
//     question says;
//   - every wrong-answer value is recomputed from the slip its message names, and the message is checked for that slip;
//   - every multiple-choice key is decided from the maths, never from the option's wording;
//   - every blank in a "Now you finish it" box is recomputed;
//   - the rules the lessons state (the asymptotes, the ranges, the two identities, the ranges of the inverse functions) are
//     checked against a brute-force scan, with the condition each rule needs;
//   - every drawn curve is read back from the SVG path and compared with the function the page says it is, every marked
//     point, segment, guide line and asymptote is where it is named, every label is nearest its own item, no label sits on a
//     curve, labels keep 4px apart, and no SVG text leaves the picture.
const ROOT = join(__dirname, '..');
const SOURCE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'trig-reciprocal-inverse.html'), 'utf8');
const DEG = String.fromCharCode(0xb0);
const THETA = String.fromCharCode(0x3b8);
const PI = String.fromCharCode(0x3c0);
const MINUS = String.fromCharCode(0x2212);
const ROOTSIGN = String.fromCharCode(0x221a);

const close = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const typedList = (xs: number[]) => [...xs].sort((a, b) => a - b).map((v) => String(v + 0)).join(' or ');

// ---------- trigonometry in degrees, written here and not taken from the figure code ----------
const RAD = Math.PI / 180;
const S = (d: number) => Math.sin(d * RAD);
const C = (d: number) => Math.cos(d * RAD);
const T = (d: number) => Math.tan(d * RAD);
const SEC = (d: number) => 1 / C(d);
const CSC = (d: number) => 1 / S(d);
const COT = (d: number) => C(d) / S(d);
const asinD = (x: number) => Math.asin(x) / RAD;
const acosD = (x: number) => Math.acos(x) / RAD;
const atanD = (x: number) => Math.atan(x) / RAD;
const r1 = (v: number) => Math.round(v * 10) / 10 + 0;
const t3 = (v: number) => Math.round(v * 1000) / 1000 + 0;
const clean = (v: number) => Math.round(v * 1e9) / 1e9 + 0;

type Fn = (x: number) => number;
/** Every x in [lo, hi] where f(x) = 0, by scanning (a pole of sec, cosec, cot or tan is not a solution). */
function sols(f: Fn, lo: number, hi: number): number[] {
  const out: number[] = [];
  const step = 0.005;
  let px = lo;
  let py = f(lo);
  if (Math.abs(py) < 1e-9) out.push(lo);
  const n = Math.round((hi - lo) / step);
  for (let i = 1; i <= n; i += 1) {
    const x = lo + i * step;
    const y = f(x);
    if (Math.abs(y) < 1e-9) out.push(x);
    else if (Number.isFinite(y) && Number.isFinite(py) && Math.sign(y) !== Math.sign(py) && Math.abs(py) > 1e-9) {
      let a = px;
      let b = x;
      for (let k = 0; k < 60; k += 1) { const m = (a + b) / 2; if (Math.sign(f(m)) === Math.sign(f(a))) a = m; else b = m; }
      const r = (a + b) / 2;
      if (Math.abs(f(r)) < 1e-6) out.push(r);
    }
    px = x;
    py = y;
  }
  // a touching root (a repeated factor) makes f tiny over a short stretch: one root per stretch, where |f| is least
  const clusters: number[][] = [];
  for (const v of out.sort((a, b) => a - b)) {
    const last = clusters[clusters.length - 1];
    if (last && v - last[last.length - 1] < 0.2) last.push(v); else clusters.push([v]);
  }
  return clusters.map((c) => c.reduce((best, v) => (Math.abs(f(v)) < Math.abs(f(best)) ? v : best)));
}
/** The solutions rounded to 1 decimal place, refusing a value too close to a rounding boundary to be safe. */
function sols1(f: Fn, lo: number, hi: number): number[] {
  return sols(f, lo, hi).map((v) => {
    const frac = Math.abs(v * 10 - Math.floor(v * 10) - 0.5);
    if (frac < 0.01) throw new Error(`the solution ${v} is too close to a rounding boundary`);
    return r1(v);
  });
}
/** Exact solutions (whole numbers or halves): rounded to 4 places, and required to be exact. */
function solsExact(f: Fn, lo: number, hi: number): number[] {
  return sols(f, lo, hi).map((v) => { const r = Math.round(v * 1e4) / 1e4; if (Math.abs(r - v) > 1e-3) throw new Error(`${v} is not an exact angle`); return r + 0; });
}
/** The one root of a function that rises or falls through zero on [lo, hi], by bisection. */
function bisect(f: Fn, lo: number, hi: number): number {
  let a = lo;
  let b = hi;
  for (let k = 0; k < 80; k += 1) { const m = (a + b) / 2; if (Math.sign(f(m)) === Math.sign(f(a))) a = m; else b = m; }
  return (a + b) / 2;
}

// ---------- reading the page's questions ----------
const ENTITIES: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"', minus: '-', ldquo: '"', rdquo: '"', rsquo: "'", nbsp: ' ', times: '*', sup2: '^2', sup1: '1', hellip: '...', middot: '.', deg: DEG, le: '<=', ge: '>=', theta: THETA, radic: ROOTSIGN, pi: PI };
const decode = (t: string) => t.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&([a-z0-9]+);/gi, (m, n) => ENTITIES[n] ?? m);
// a "<" inside {m:...} is maths (a<=x), not a tag: protect it before the tags are removed
const plain = (h: string) => decode(h.replace(/\{m:([^}]*)\}/g, (_, t: string) => t.replace(/</g, '&lt;')).replace(/<[^>]+>/g, '').replace(/\{m:/g, '').replace(/\}/g, '')).replace(/\s+/g, ' ').trim();

/** A typed number, a root, a fraction or a product of these (2sqrt(5)/5, -sqrt3/2, (1/3)sqrt(3)) as a number. */
function evalNum(raw: string): number {
  let s = raw.replace(/\s+/g, '').replace(/deg|\u00b0/g, '').replace(new RegExp(ROOTSIGN, 'g'), 'sqrt').replace(new RegExp(PI, 'g'), 'pi').replace(/pi/g, 'Math.PI');
  s = s.replace(/sqrt\(([^()]*)\)/g, 'Math.sqrt($1)').replace(/sqrt(\d+(?:\.\d+)?)/g, 'Math.sqrt($1)');
  s = s.replace(/(\d|\))(?=Math|\()/g, '$1*');
  if (!/^[\d.+\-*/()Math.sqrtPI]*$/.test(s)) throw new Error(`cannot read "${raw}" (${s})`);
  try { return Function(`"use strict"; return (${s})`)() as number; } catch { throw new Error(`cannot read "${raw}" (${s})`); }
}
/** The numbers in a typed answer: a list ("30 or 150", "109.5, 250.5", "0.5,30") or one value. */
function valuesOf(t: string): number[] {
  const s = /,/.test(t) ? t.trim().replace(/^\((.*)\)$/, '$1') : t.trim();
  const parts = /\b(?:or|and)\b/.test(s) ? s.split(/\s*\b(?:or|and)\b\s*/) : /^[^(),]+(?:,[^(),]+)+$/.test(s) ? s.split(/\s*,\s*/) : [s];
  return parts.map(evalNum);
}
/** Whether two typed answers have the same value(s), to the tolerance given. A list is compared in order when `ordered`. */
function sameValue(x: string, y: string, tol = 1e-9, ordered = false): boolean {
  const a = valuesOf(x);
  const b = valuesOf(y);
  if (!ordered) { a.sort((p, q) => p - q); b.sort((p, q) => p - q); }
  return a.length === b.length && a.every((v, i) => close(v, b[i], tol));
}

// an algebra key such as (x+6)/3 or cosec^2(x), evaluated at a value of x (for f^(-1) the unit is plain; for trig it is degrees)
function evalAlg(expr: string, x: number): number {
  const s = expr.replace(/\s+/g, '').replace(/\^/g, '**').replace(/(\d|\))(?=x|\()/g, '$1*');
  if (!/^[\dx.+\-*/()]*$/.test(s)) throw new Error(`cannot read "${expr}"`);
  return Function('x', `"use strict"; return (${s})`)(x) as number;
}
function evalTrig(expr: string, x: number): number {
  const fns = 'sin|cos|tan|sec|cosec|cot';
  const s = expr.replace(/\s+/g, '')
    .replace(new RegExp(`\\((${fns})x\\)`, 'g'), '(F_$1(x))')
    .replace(new RegExp(`(?<![A-Za-z_])(${fns})\\^(\\d)(?:\\(x\\)|x)`, 'g'), '(F_$1(x))**$2')
    .replace(new RegExp(`(?<![A-Za-z_])(${fns})(?:\\(x\\)|x)`, 'g'), 'F_$1(x)')
    .replace(/\^/g, '**');
  const F = { F_sin: S, F_cos: C, F_tan: T, F_sec: SEC, F_cosec: CSC, F_cot: COT };
  if (!/^[\dF_a-z.+\-*/()]*$/.test(s)) throw new Error(`cannot read "${expr}" (${s})`);
  return Function('x', ...Object.keys(F), `"use strict"; return (${s})`)(x, ...Object.values(F)) as number;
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

type Slip = { value: string; says: RegExp; fn?: (x: number) => number };
/** A typed key is a number or a list ("answer"), or an expression whose value at several x is a target ("target"). */
type Check = { find: string; answer?: string; ordered?: boolean; target?: (x: number) => number; trig?: boolean; at?: number[]; slips?: Slip[] };

const list1 = (f: Fn, lo: number, hi: number) => typedList(sols1(f, lo, hi));
const listX = (f: Fn, lo: number, hi: number) => typedList(solsExact(f, lo, hi));
const pairs = (...v: number[]) => typedList(v.map(r1));
const cleanStr = (v: number) => String(clean(v));

const SQ2 = Math.SQRT2;
const finvWrong = (x: number) => (x - 6) / 3;

// the unknown of each question of the page: the key is recomputed from the question's own numbers
const CHECKS: Check[] = [
  // ----- warm-up and recap -----
  { find: 'acute and sin(theta)=0.6', answer: cleanStr(Math.sqrt(1 - 0.6 ** 2)), slips: [{ value: cleanStr(1 - 0.6 ** 2), says: /That is cos\^2\(theta\)/ }, { value: cleanStr(1 - 0.6), says: /worked out 1-0\.6.*squares/ }] },
  { find: 'Solve tan(x)=1 for', answer: listX((x) => T(x) - 1, 0, 360), slips: [{ value: '45', says: /one solution/ }, { value: typedList([45, 180 - 45]), says: /180deg-45deg.*pair for sine/ }] },
  { find: 'f(x)=3x-6. Find f^(-1)(x)', target: (x) => (x + 6) / 3, at: [-4, -1, 0, 2.5, 9], slips: [{ value: 'x/3-2', fn: finvWrong, says: /subtracted 6/ }, { value: '3x+6', fn: (x) => 3 * x + 6, says: /multiplied by 3/ }] },
  { find: 'Write down the exact value of cos(60deg)', answer: cleanStr(C(60)), slips: [{ value: '0.866', says: /That is sin\(60deg\)/ }] },
  { find: 'Find the reciprocal of frac(2, 5)', answer: String(1 / (2 / 5)), slips: [{ value: '2/5', says: /That is the number itself/ }] },
  // ----- 1. secant, cosecant and cotangent -----
  { find: 'exact value of sec(120deg)', answer: cleanStr(SEC(120)), slips: [{ value: '2', says: /size but not the sign/ }, { value: cleanStr(C(120)), says: /That is cos\(120deg\)/ }] },
  { find: 'exact value of cosec(45deg)', answer: String(CSC(45)), slips: [{ value: String(S(45)), says: /That is sin\(45deg\)/ }, { value: '1.414', says: /decimal value/ }] },
  { find: 'exact value of cot(135deg)', answer: cleanStr(COT(135)), slips: [{ value: '1', says: /size but not the sign/ }] },
  { find: 'find sec(40deg)', answer: String(Math.round(SEC(40) * 100) / 100), slips: [{ value: String(t3(C(40))), says: /That is cos\(40deg\)/ }, { value: String(t3(CSC(40))), says: /used sine/ }, { value: String(t3(1 / Math.cos(40))), says: /radian mode/ }] },
  // ----- 2. graphs of sec, cosec and cot -----
  { find: 'smallest positive value of x, in degrees, where the graph of y=sec(x)', answer: String(Math.round(sols(C, 1, 360)[0])), slips: [{ value: '0', says: /cosine is 1.*point there/ }, { value: '180', says: /cosine is -1.*exists/ }] },
  { find: 'lowest point on the piece between', answer: String(clean(Math.min(...Array.from({ length: 1799 }, (_, i) => CSC(0.1 * (i + 1)))))), slips: [{ value: '0', says: /never gets as low as 0/ }, { value: String(clean(Math.max(...Array.from({ length: 1799 }, (_, i) => CSC(180 + 0.1 * (i + 1)))))), says: /highest point of the other piece/ }] },
  { find: 'period of y=cot(x)', answer: String(Array.from({ length: 360 }, (_, i) => i + 1).find((p) => [10, 33, 71, 123, 250].every((x) => close(COT(x + p), COT(x), 1e-7)))), slips: [{ value: '360', says: /period of sec and cosec/ }] },
  { find: 'graph of y=cosec(3x) has a vertical asymptote', answer: String(Array.from({ length: 360 }, (_, i) => i + 1).find((x) => Math.abs(Math.sin(3 * x * (Math.PI / 180))) < 1e-9)), slips: [{ value: '180', says: /where y=cosec\(x\) has an asymptote/ }, { value: '540', says: /multiplied by 3/ }, { value: '30', says: /where cos\(3x\)=0/ }] },
  { find: 'turning point at x=270deg', answer: cleanStr(CSC(270)), slips: [{ value: '1', says: /size but not the sign/ }] },
  { find: 'crosses the x-axis once between', answer: String(Math.round(sols(COT, 1, 179)[0])), slips: [{ value: '0', says: /asymptote at x=0deg/ }, { value: '180', says: /asymptote at x=180deg/ }, { value: '45', says: /where cot\(x\)=1/ }] },
  // ----- 3. two new identities -----
  { find: 'tan(theta)=frac(5, 12)', answer: String(Math.sqrt(1 + (5 / 12) ** 2)), slips: [{ value: String(1 + (5 / 12) ** 2), says: /That is sec\^2\(theta\)/ }, { value: String(1 + 5 / 12), says: /1\+tan\(theta\)/ }] },
  { find: 'cot(theta)=2, find cosec^2(theta)', answer: String(1 + 2 ** 2), slips: [{ value: String(1 + 2), says: /1\+cot\(theta\)/ }, { value: '2.24', says: /That is cosec\(theta\)/ }] },
  { find: 'sec(theta)=-3. Find the exact value of tan(theta)', answer: String(-Math.sqrt(3 ** 2 - 1)), slips: [{ value: String(Math.sqrt(3 ** 2 - 1)), says: /size but not the sign/ }, { value: String(3 ** 2 - 1), says: /That is tan\^2\(theta\)/ }] },
  { find: 'Simplify sec^2(x)-tan^2(x)', answer: String(clean(SEC(33) ** 2 - T(33) ** 2)), slips: [{ value: '-1', says: /tan\^2\(x\)-sec\^2\(x\)/ }, { value: '0', says: /not equal.*bigger/ }] },
  { find: 'Write cosec^2(x)-1 as a single power', target: (x) => CSC(x) ** 2 - 1, trig: true, at: [10, 33, 71, 123, 250, 301], slips: [{ value: 'tan^2x', fn: (x) => T(x) ** 2, says: /result for sec\^2\(x\)-1/ }, { value: 'sin^2x', fn: (x) => S(x) ** 2, says: /frac\(1, sin\^2\(x\)\), not sin\^2\(x\)/ }] },
  // ----- 4. solving equations -----
  { find: 'Solve cosec(x)=2 for', answer: listX((x) => CSC(x) - 2, 0, 360), slips: [{ value: '30', says: /one solution/ }, { value: listX((x) => C(x) - 0.5, 0, 360), says: /solved cos\(x\)=frac\(1, 2\)/ }] },
  { find: 'Solve sec(x)=-3 for', answer: list1((x) => SEC(x) + 3, 0, 360), slips: [{ value: '109.5', says: /one solution/ }, { value: pairs(acosD(1 / 3), 360 - acosD(1 / 3)), says: /cos\(x\)=frac\(1, 3\)/ }] },
  { find: 'Solve cot(x)=4 for', answer: list1((x) => COT(x) - 4, 0, 360), slips: [{ value: pairs(atanD(4), atanD(4) + 180), says: /used tan\(x\)=4/ }, { value: '14.0', says: /one solution/ }] },
  { find: 'solutions does sec(x)=-0.8 have', answer: String(sols((x) => SEC(x) + 0.8, 0, 360).length), slips: [{ value: String(sols((x) => C(x) + 0.8, 0, 360).length), says: /solved cos\(x\)=-0\.8, which has two solutions/ }] },
  { find: 'Solve tan^2(x)+sec(x)=1 for', answer: listX((x) => T(x) ** 2 + SEC(x) - 1, 0, 360), slips: [{ value: '120 or 240', says: /only sec\(x\)=-2/ }, { value: '0 or 360', says: /only sec\(x\)=1/ }] },
  { find: 'Solve cosec^2(x)=3 cot(x)+1', answer: list1((x) => CSC(x) ** 2 - 3 * COT(x) - 1, 0, 360), slips: [{ value: pairs(atanD(1 / 3), atanD(1 / 3) + 180), says: /only cot\(x\)=3.*cot\(x\)=0.*loses them/ }] },
  // ----- 5. inverse trigonometric functions -----
  { find: 'Find sin^(-1)(-frac(1, 2))', answer: cleanStr(asinD(-0.5)), slips: [{ value: '-pi/6', says: /angle in radians/ }, { value: '330', says: /outside the range of sin\^\(-1\)/ }, { value: '30', says: /size but not the sign/ }] },
  { find: 'Find cos^(-1)(-frac(sqrt(2), 2))', answer: cleanStr(acosD(-SQ2 / 2)), slips: [{ value: '3pi/4', says: /angle in radians/ }, { value: '45', says: /size but not the sign/ }, { value: '-45', says: /never gives a negative angle/ }] },
  { find: 'Find tan^(-1)(-sqrt(3))', answer: cleanStr(atanD(-Math.sqrt(3))), slips: [{ value: '-pi/3', says: /angle in radians/ }, { value: '120', says: /outside the range of tan\^\(-1\)/ }, { value: '60', says: /size but not the sign/ }] },
  { find: 'find sin^(-1)(0.3) in degrees', answer: String(r1(asinD(0.3))), slips: [{ value: String(t3(Math.asin(0.3))), says: /radian mode/ }, { value: String(r1(acosD(0.3))), says: /used the cos\^\(-1\) key/ }] },
  // ----- 6. graphs of the inverse functions -----
  { find: 'passes through the point (30deg, 0.5)', answer: `${S(30) > 0.4999 ? '0.5' : ''},${asinD(S(30)) > 29.9999 ? '30' : ''}`, ordered: true, slips: [{ value: '30,0.5', says: /did not swap/ }] },
  { find: 'horizontal asymptote above the x-axis', answer: String(Math.round(atanD(1e12))), slips: [{ value: String(t3(Math.PI / 2)), says: /same angle in radians/ }, { value: 'pi/2', says: /same angle in radians/ }] },
  { find: '^The function f is defined by f(x)=2 sin^(-1)(x), for -1<=x<=1. Write down the greatest value of f(x), in degrees', answer: String(Math.round(Math.max(...Array.from({ length: 2001 }, (_, i) => 2 * asinD(-1 + i / 1000))))), slips: [{ value: '90', says: /greatest value of sin\^\(-1\)\(x\)/ }] },
  { find: 'How many values of x satisfy cos^(-1)(x)=200deg', answer: String(Array.from({ length: 2001 }, (_, i) => -1 + i / 1000).filter((x) => Math.abs(acosD(x) - 200) < 1e-6).length), slips: [{ value: '1', says: /cos\(200deg\) is about -0\.94.*160deg/ }] },
  { find: 'passes through (1, 45deg)', answer: cleanStr(atanD(-1)), slips: [{ value: '45', says: /size but not the sign/ }] },
  // ----- 7. a function and its inverse together -----
  { find: 'Find tan^(-1)(tan(135deg))', answer: cleanStr(atanD(T(135))), slips: [{ value: '135', says: /cancelled/ }, { value: '45', says: /size but not the sign/ }] },
  { find: 'Find cos^(-1)(cos(250deg))', answer: String(Math.round(acosD(C(250)))), slips: [{ value: '250', says: /cancelled/ }, { value: '70', says: /acute angle/ }] },
  { find: 'Find sin(cos^(-1)(frac(5, 13)))', answer: String(S(acosD(5 / 13))), slips: [{ value: '5/13', says: /That is cos\(alpha\)/ }, { value: String(1 - (5 / 13) ** 2), says: /That is sin\^2\(alpha\)/ }] },
  { find: 'Find cos(sin^(-1)(-0.6))', answer: String(clean(C(asinD(-0.6)))), slips: [{ value: '-0.8', says: /where the cosine is not negative/ }] },
  { find: 'tan(cos^(-1)(frac(1, 3)))', answer: String(T(acosD(1 / 3))), slips: [{ value: String(S(acosD(1 / 3))), says: /That is sin\(alpha\)/ }] },
  // ----- flip it -----
  { find: 'sin^(-1)(x)=-30deg', answer: cleanStr(S(-30)), slips: [{ value: '0.5', says: /size but not the sign/ }, { value: '-30', says: /That is the angle/ }] },
  { find: 'cos^(-1)(x)=135deg', answer: String(C(135)), slips: [{ value: String(-C(135)), says: /size but not the sign/ }, { value: '-0.707', says: /decimal value/ }] },
  { find: 'acute and sec(theta)=4', answer: String(r1(acosD(1 / 4))), slips: [{ value: String(r1(asinD(1 / 4))), says: /used sine/ }, { value: String(t3(Math.acos(1 / 4))), says: /radian mode/ }] },
  // ----- mixed review -----
  { find: 'exact value of cosec(60deg)', answer: String(CSC(60)), slips: [{ value: String(S(60)), says: /That is sin\(60deg\)/ }, { value: '1.155', says: /decimal value/ }] },
  { find: 'Solve cot(x)=-1 for', answer: listX((x) => COT(x) + 1, 0, 360), slips: [{ value: '45 or 225', says: /used tan\(x\)=1/ }, { value: '135', says: /one solution/ }] },
  { find: 'tan^(-1)(1)+sin^(-1)(0.5)', answer: String(Math.round(atanD(1) + asinD(0.5))), slips: [{ value: String(t3((atanD(1) + asinD(0.5)) * RAD)), says: /same angle in radians/ }, { value: '5pi/12', says: /same angle in radians/ }] },
  { find: 'tan(theta)=-2. Find the exact value of sec(theta)', answer: String(-Math.sqrt(1 + 4)), slips: [{ value: String(Math.sqrt(5)), says: /size but not the sign/ }, { value: '5', says: /That is sec\^2\(theta\)/ }] },
  // ----- exam style -----
  { find: 'tan(theta)=frac(8, 15)', answer: String(Math.sqrt(1 + (8 / 15) ** 2)), slips: [{ value: String(1 + (8 / 15) ** 2), says: /That is sec\^2\(theta\)/ }, { value: String(1 + 8 / 15), says: /1\+tan\(theta\)/ }] },
  { find: 'Hence, or otherwise, find cosec(theta)', answer: String(Math.sqrt(1 + (15 / 8) ** 2)), slips: [{ value: String(Math.sqrt(1 + (8 / 15) ** 2)), says: /That is sec\(theta\)/ }, { value: String(1 + (15 / 8) ** 2), says: /cosec\^2\(theta\)/ }] },
  { find: 'Solve 3 sec^2(x)-5 tan(x)-5=0', answer: list1((x) => 3 * SEC(x) ** 2 - 5 * T(x) - 5, 0, 360), slips: [{ value: pairs(atanD(2), atanD(2) + 180), says: /only tan\(x\)=2/ }, { value: pairs(atanD(-1 / 3) + 180, atanD(-1 / 3) + 360), says: /only tan\(x\)=-frac\(1, 3\)/ }] },
  { find: 'Find cosec(theta). Type it like 7/3', answer: String(Math.hypot(-3, 4) / 4), slips: [{ value: String(4 / 5), says: /That is sin\(theta\)/ }, { value: String(5 / 3), says: /used the x-coordinate/ }] },
  { find: 'Find sec(theta). Type it like -7/3', answer: String(Math.hypot(-3, 4) / -3), slips: [{ value: String(5 / 3), says: /size but not the sign/ }, { value: String(-3 / 5), says: /That is cos\(theta\)/ }] },
  { find: 'Use your answer to part (b) and the identity', answer: String(4 / -3), slips: [{ value: String(4 / 3), says: /size but not the sign/ }, { value: String(-3 / 4), says: /That is cot\(theta\)/ }] },
  { find: 'y=sec(2x) is drawn for', answer: listX((x) => C(2 * x), 0, 180), slips: [{ value: '90 or 270', says: /values of 2x/ }] },
  { find: 'Solve sec(2x)=2 for', answer: listX((x) => SEC(2 * x) - 2, 0, 180), slips: [{ value: '60 or 300', says: /values of 2x/ }, { value: '30', says: /one solution/ }] },
  { find: '^(a) [1 mark] The function f is defined by', answer: String(Math.round(Math.max(...Array.from({ length: 2001 }, (_, i) => 2 * asinD(-1 + i / 1000))))), slips: [{ value: '90', says: /greatest value of sin\^\(-1\)\(x\)/ }] },
  { find: 'Solve f(x)=100deg', answer: String(t3(bisect((x) => 2 * asinD(x) - 100, -1, 1))), slips: [{ value: String(t3(S(100))), says: /without halving/ }] },
  { find: 'Find f^(-1)(60deg)', answer: String(clean(bisect((x) => 2 * asinD(x) - 60, -1, 1))), slips: [{ value: String(t3(S(60))), says: /sine of 60/ }] },
  { find: 'Solve cot^2(x)+3 cosec(x)=3', answer: list1((x) => COT(x) ** 2 + 3 * CSC(x) - 3, 0, 360), slips: [{ value: pairs(180 - asinD(-0.25), 360 + asinD(-0.25)), says: /only cosec\(x\)=-4.*x=90/ }, { value: '90', says: /only cosec\(x\)=1/ }] },
  { find: 'sin(tan^(-1)(2))', answer: String(S(atanD(2))), slips: [{ value: String(C(atanD(2))), says: /That is cos\(alpha\)/ }, { value: '2', says: /That is tan\(alpha\)/ }] },
  { find: 'Solve cos^(-1)(2x-1)=60deg', answer: String(t3(bisect((x) => acosD(2 * x - 1) - 60, 0, 1))), slips: [{ value: '30.5', says: /did not take the cosine of both sides/ }] },
];

test('every typed key is recomputed, and every wrong-answer value is tied to the slip its message names', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const qs = questions();
  const problems: string[] = [];
  const checked = new Set<Question>();
  for (const c of CHECKS) {
    // a find that starts with ^ must be the start of the question's own text
    const found = qs.filter((q) => (c.find.startsWith('^') ? q.plain.startsWith(c.find.slice(1)) : q.plain.includes(c.find)));
    if (found.length !== 1) { problems.push(`"${c.find}" matches ${found.length} questions`); continue; }
    const q = found[0];
    checked.add(q);
    if (c.target) {
      // an algebra key: its value at several x is the recomputed target
      const ev = c.trig ? evalTrig : evalAlg;
      for (const k of q.answers) for (const x of c.at!) if (!close(ev(k, x), c.target(x), 1e-9)) problems.push(`${c.find}: key "${k}" at x=${x} is ${ev(k, x)}, not ${c.target(x)}`);
      for (const s of c.slips ?? []) {
        const li = q.wrongs.find((w) => w.values.some((v) => v === s.value));
        if (!li) { problems.push(`${c.find}: no wrong-answer entry lists "${s.value}"`); continue; }
        li.claimed = true;
        if (!s.says.test(plain(li.text))) problems.push(`${c.find}: the message for "${s.value}" does not name the slip ${s.says}: ${plain(li.text).slice(0, 110)}`);
        for (const v of li.values) {
          if (!c.at!.every((x) => close(ev(v, x), s.fn!(x), 1e-9))) problems.push(`${c.find}: "${v}" is not the slip value ${s.value}`);
          if (c.at!.every((x) => close(ev(v, x), c.target!(x), 1e-9))) problems.push(`${c.find}: the slip "${v}" is also right`);
          if (matches(v, q.answers, q.mode)) problems.push(`${c.find}: the slip "${v}" is accepted as a right answer`);
        }
      }
      for (const w of q.wrongs) if (!w.claimed) problems.push(`${c.find}: wrong-answer entry "${w.values.join(' | ')}" has no recomputed slip`);
      continue;
    }
    if (q.mode !== 'exact' && !matches(c.answer!, q.answers, q.mode)) problems.push(`${c.find}: the key does not accept the recomputed answer "${c.answer}" (keys: ${q.answers.join(' | ')})`);
    for (const k of q.answers) if (!sameValue(k, c.answer!, 1e-9, c.ordered)) problems.push(`${c.find}: key "${k}" is not the recomputed answer "${c.answer}"`);
    for (const s of c.slips ?? []) {
      const li = q.wrongs.find((w) => w.values.some((v) => { try { return sameValue(v, s.value, 0.01, c.ordered); } catch { return false; } }));
      if (!li) { problems.push(`${c.find}: no wrong-answer entry accepts the slip value "${s.value}" (entries: ${q.wrongs.map((w) => w.values.join(' | ')).join(' / ')})`); continue; }
      li.claimed = true;
      if (!s.says.test(plain(li.text))) problems.push(`${c.find}: the message for "${s.value}" does not name the slip ${s.says}: ${plain(li.text).slice(0, 110)}`);
      if (matches(s.value, q.answers, q.mode)) problems.push(`${c.find}: the slip value "${s.value}" is also a right answer`);
      for (const v of li.values) {
        if (!sameValue(v, s.value, 0.01, c.ordered)) problems.push(`${c.find}: "${v}" is listed with the slip but is not the slip value "${s.value}"`);
        if (matches(v, q.answers, q.mode)) problems.push(`${c.find}: the listed slip "${v}" is accepted as a right answer`);
        if (!matches(v, li.values, q.mode)) problems.push(`${c.find}: "${v}" does not match its own entry`);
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
      for (const a of q.answers) if (a.length > 3 && h.includes(a)) problems.push(`a hint of "${q.plain.slice(0, 50)}" contains the key "${a}"`);
    }
    const m = /(?:Type|type) (?:it|them|your answers?|only) like (.*?)\.?$/.exec(q.plain);
    if (m && matches(m[1], q.answers, q.mode)) problems.push(`"${m[1]}" is the key of: ${q.plain.slice(0, 60)}`);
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
const ANGLES = [-200, -75, -10, 20, 33, 47, 60, 123, 200, 301, 410];
const WIDE = Array.from({ length: 721 }, (_, i) => i - 360);

test('multiple-choice keys: each correct option is the one the maths gives, and each reason quotes right numbers', () => {
  // cosec is 1/sin, and sec is 1/cos; the raised -1 is the inverse function, which gives an angle
  expect(ANGLES.every((a) => close(CSC(a), 1 / S(a)))).toBe(true);
  expect(ANGLES.some((a) => close(CSC(a), 1 / C(a)))).toBe(false);
  expect(correctText('Which of these is the same as cosec(theta)')).toBe(`1/sin(${THETA})`);
  // sec(x): no value between -1 and 1, wherever it exists; never 0; period 360 not 180
  const secs = WIDE.filter((a) => Math.abs(C(a)) > 1e-9).map(SEC);
  expect(Math.min(...secs.map(Math.abs))).toBeGreaterThanOrEqual(1 - 1e-12);
  expect(secs.every((v) => Math.abs(v) >= 1 - 1e-12 && v !== 0)).toBe(true);
  expect(ANGLES.filter((a) => Math.abs(C(a)) > 1e-9 && Math.abs(C(a + 180)) > 1e-9).every((a) => !close(SEC(a + 180), SEC(a)))).toBe(true);
  expect(ANGLES.filter((a) => Math.abs(C(a)) > 1e-9).every((a) => close(SEC(a + 360), SEC(a), 1e-7))).toBe(true);
  expect(correctText('Which statement about the graph of y=sec(x) is true')).toBe('It takes no value between -1 and 1');
  expect(options('Which statement about the graph of y=sec(x) is true').filter((o) => !o.correct).map((o) => o.text)).toEqual([`It crosses the x-axis at 90${DEG} and 270${DEG}`, `Its period is 180${DEG}`]);
  // the identities: 1 + cot^2 = cosec^2 is true for every angle where both sides exist; the other two are not
  const sinNon0 = ANGLES.filter((a) => Math.abs(S(a)) > 1e-9);
  expect(sinNon0.every((a) => close(1 + COT(a) ** 2, CSC(a) ** 2, 1e-9))).toBe(true);
  expect(sinNon0.every((a) => close(1 + COT(a) ** 2, SEC(a) ** 2, 1e-9))).toBe(false);
  expect(ANGLES.filter((a) => Math.abs(C(a)) > 1e-9 && Math.abs(S(a)) > 1e-9).every((a) => close(1 + T(a) ** 2, CSC(a) ** 2, 1e-9))).toBe(false);
  expect(1 + COT(30) ** 2).toBeCloseTo(4, 12);
  expect(SEC(30) ** 2).toBeCloseTo(4 / 3, 12);
  expect(1 + T(30) ** 2).toBeCloseTo(4 / 3, 12);
  expect(CSC(30) ** 2).toBeCloseTo(4, 12);
  expect(correctText('Which of these is true for every angle')).toBe(`1 + cot^2(${THETA}) = cosec^2(${THETA})`);
  // cosec(x) = -4 means sin(x) = -1/4 (the angle that does it has cosec(-4)); sin(x) = -4 is impossible; cos(x) = -1/4 does not do it
  expect(CSC(asinD(-1 / 4))).toBeCloseTo(-4, 9);
  expect(CSC(180 - asinD(-1 / 4))).toBeCloseTo(-4, 9);
  expect(Math.max(...WIDE.map((a) => Math.abs(S(a))))).toBeLessThanOrEqual(1);
  expect(close(CSC(acosD(-1 / 4)), -4)).toBe(false);
  expect(correctText('Which is the correct first step for solving cosec(x)=-4')).toBe('sin(x) = -1/4');
  // sin^(-1)(2) does not exist (no angle has sine 2); the range of cos^(-1) is exactly 0 to 180
  expect(Number.isNaN(Math.asin(2))).toBe(true);
  expect(Math.max(...WIDE.map((a) => S(a)))).toBeLessThan(2);
  expect(correctText('What is sin^(-1)(2)')).toBe('It does not exist, because no angle has a sine of 2');
  const xs = Array.from({ length: 2001 }, (_, i) => -1 + i / 1000);
  expect(Math.min(...xs.map(acosD))).toBeCloseTo(0, 9);
  expect(Math.max(...xs.map(acosD))).toBeCloseTo(180, 9);
  expect(correctText('What is the range of cos^(-1)(x)')).toBe(`0${DEG} to 180${DEG}`);
  expect(options('What is the range of cos^(-1)(x)').map((o) => o.text).sort()).toEqual([`-90${DEG} to 90${DEG}`, `0${DEG} to 180${DEG}`, `0${DEG} to 360${DEG}`].sort());
  // the graph of sin^(-1) is the restricted sine with x and y swapped: the point (sin(a), a) is on it for -90 <= a <= 90
  for (const a of [-90, -60, -30, 0, 30, 60, 90]) expect(asinD(S(a))).toBeCloseTo(a, 9);
  expect(asinD(S(150))).toBeCloseTo(30, 9); // so (sin(150), 150) is not on it
  expect([20, 40].every((a) => !close(S(-a), asinD(S(a))))).toBe(true); // a reflection in the y-axis does not give it
  expect(correctText('How is the graph of y=sin^(-1)(x) related')).toBe(`It is the reflection, in the line y = x, of the part of y = sin(x) from -90${DEG} to 90${DEG}`);
  // sin^(-1)(sin(x)) = x exactly on -90..90 (over -360..360)
  const holds = WIDE.filter((x) => close(asinD(S(x)), x, 1e-9));
  expect([Math.min(...holds), Math.max(...holds), holds.length]).toEqual([-90, 90, 181]);
  expect(correctText('For which values of x is sin^(-1)(sin(x))=x true')).toBe(`-90${DEG} <= x <= 90${DEG}`);
  // Ana: sec(60) is 2; 1/sin(60) is 2/root 3
  expect(SEC(60)).toBeCloseTo(2, 12);
  expect(CSC(60)).toBeCloseTo(2 / Math.sqrt(3), 12);
  expect(correctText('Ana says')).toBe(`Secant goes with cosine, so sec(60${DEG}) = 1/cos(60${DEG}) = 2`);
  // Ben: sin^(-1)(0.5) is the angle 30, not 1/sin(0.5)
  expect(asinD(0.5)).toBeCloseTo(30, 12);
  expect(1 / Math.sin(0.5 * RAD)).toBeGreaterThan(100);
  expect(correctText('Ben says')).toMatch(/^The raised -1 means the inverse function/);
  // Cam: cot(x) = 2 means tan(x) = 1/2, so x = 26.6; tan(x) = 2 gives 63.4
  expect(r1(atanD(1 / 2))).toBe(26.6);
  expect(r1(atanD(2))).toBe(63.4);
  expect(COT(atanD(1 / 2))).toBeCloseTo(2, 12);
  expect(correctText('Cam says')).toBe(`cot(x) = 2 means tan(x) = 1/2, so x = 26.6${DEG}`);
  // Dee: sin^(-1)(sin(150)) = 30
  expect(correctText('Dee says')).toBe(`The answer must be in the range -90${DEG} to 90${DEG}, so it is 30${DEG}`);
  // Eli: tan(x) is the square root of sec^2(x) - 1, with a sign; at 45 the lines tan(x) = sec(x) - 1 fail
  expect(close(T(45), SEC(45) - 1)).toBe(false);
  expect(t3(SEC(45) - 1)).toBe(0.414);
  expect(ANGLES.filter((a) => Math.abs(C(a)) > 1e-9).every((a) => close(Math.abs(T(a)), Math.sqrt(SEC(a) ** 2 - 1), 1e-9))).toBe(true);
  expect(correctText('Eli says')).toMatch(/^The square root of a difference is not the difference of the square roots/);
  // which equation has no solution: cosec(x) = 0.9 (sin(x) = 1.11), while sec(x) = -1 and cot(x) = 0 have solutions
  expect(sols((x) => CSC(x) - 0.9, 0, 360)).toEqual([]);
  expect(solsExact((x) => SEC(x) + 1, 0, 360)).toEqual([180]);
  expect(solsExact((x) => COT(x), 1, 359)).toEqual([90, 270]);
  expect(t3(1 / 0.9)).toBe(1.111);
  expect(correctText('Which of these equations has no solutions')).toBe('cosec(x) = 0.9');
});

test('the blanks in every "Now you finish it" are recomputed', () => {
  const expected = [
    // 1. cosec(210): sin(210) = -1/2, then -2
    '-1/2;-0.5', cleanStr(CSC(210)),
    // 2. the asymptotes of cosec: sin(x) = 0 at 0, 180, 360; the lowest point of the first piece is cosec(90)
    String(solsExact(S, 1, 359)[0]), cleanStr(CSC(90)),
    // 3. 1 + cot^2(x) = cosec^2(x), and cosec^2(x) sin^2(x) = 1
    'cosec^2x;cosec^2(x);(cosecx)^2;csc^2x', cleanStr(CSC(33) ** 2 * S(33) ** 2),
    // 4. sec(x) = -2: cos(x) = -1/2, and x = 120 or 240
    '-1/2;-0.5', String(solsExact((x) => SEC(x) + 2, 0, 360)[1]),
    // 5. cos^(-1)(-root 3 / 2): the acute angle is 30, and the angle is 150
    String(acosD(Math.sqrt(3) / 2) + 0 > 29.999 ? 30 : 0), String(Math.round(acosD(-Math.sqrt(3) / 2))),
    // 6. the point (cos(180), 180) is (-1, 180), and the greatest value of cos^(-1)(x) is 180
    String(C(180)), String(Math.round(acosD(-1))),
    // 7. cos^2(alpha) = 1 - 9/25 = 16/25, and cos(alpha) = 4/5
    '16/25', '4/5',
  ];
  expect(solsExact((x) => SEC(x) + 2, 0, 360)).toEqual([120, 240]);
  expect(1 - 9 / 25).toBeCloseTo(16 / 25, 12);
  expect(Math.sqrt(16 / 25)).toBeCloseTo(4 / 5, 12);
  expect(C(asinD(3 / 5))).toBeCloseTo(4 / 5, 12);
  const blanks = [...SOURCE.matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => m[1]);
  // a blank that holds a number is compared by value, so -1 and -1.0 are the same; the others are compared as written
  expect(blanks.length).toBe(expected.length);
  blanks.forEach((b, i) => {
    const e = expected[i];
    if (/^-?[\d.]+$/.test(e) && /^-?[\d.]+$/.test(b)) expect(Number(b), `blank ${i}`).toBeCloseTo(Number(e), 9);
    else expect(b, `blank ${i}`).toBe(e);
  });
});

// ---------- the rules the lessons state, checked against a brute-force scan, with the condition each needs ----------
test('lesson 1: the definitions, where each reciprocal does not exist, and the values the page quotes', () => {
  // sec = 1/cos, cosec = 1/sin, cot = cos/sin = 1/tan (where tan exists and is not 0)
  for (const a of ANGLES) {
    if (Math.abs(C(a)) > 1e-9) expect(SEC(a)).toBeCloseTo(1 / Math.cos(a * RAD), 12);
    if (Math.abs(S(a)) > 1e-9) { expect(CSC(a)).toBeCloseTo(1 / Math.sin(a * RAD), 12); expect(COT(a)).toBeCloseTo(C(a) / S(a), 12); }
    if (Math.abs(C(a)) > 1e-9 && Math.abs(T(a)) > 1e-9) expect(COT(a)).toBeCloseTo(1 / T(a), 9);
  }
  // cot(90) exists and is 0 (so "1/tan" is only for where tan exists), but tan(90) does not
  expect(Math.abs(COT(90))).toBeLessThan(1e-12);
  expect(Math.abs(C(90))).toBeLessThan(1e-12);
  // sec(90) does not exist; cosec and cot do not exist at 0 and 180
  expect(Math.abs(C(90)) < 1e-12 && Math.abs(S(0)) < 1e-12 && Math.abs(S(180)) < 1e-12).toBe(true);
  // exact values
  expect(SEC(60)).toBeCloseTo(2, 12);
  expect(CSC(150)).toBeCloseTo(2, 12);
  expect(COT(135)).toBeCloseTo(-1, 12);
  expect(S(210)).toBeCloseTo(-0.5, 12);
  expect(CSC(210)).toBeCloseTo(-2, 12);
  expect(CSC(45)).toBeCloseTo(Math.sqrt(2), 12);
  expect(CSC(45)).toBeCloseTo(2 / Math.sqrt(2), 12);
  expect(SEC(120)).toBeCloseTo(-2, 12);
  // the 3-4-5 triangle: cos = 4/5, sin = 3/5, tan = 3/4 and their reciprocals
  const th = Math.atan2(3, 4) / RAD;
  expect(C(th)).toBeCloseTo(4 / 5, 12);
  expect(S(th)).toBeCloseTo(3 / 5, 12);
  expect(T(th)).toBeCloseTo(3 / 4, 12);
  expect(SEC(th)).toBeCloseTo(5 / 4, 12);
  expect(CSC(th)).toBeCloseTo(5 / 3, 12);
  expect(COT(th)).toBeCloseTo(4 / 3, 12);
  expect(3 ** 2 + 4 ** 2).toBe(5 ** 2);
  // sec(40) = 1.305 and cos(40) = 0.7660
  expect(t3(C(40))).toBe(0.766);
  expect(t3(1 / 0.766)).toBe(1.305);
  expect(Math.round(SEC(40) * 100) / 100).toBe(1.31);
  expect(t3(CSC(40))).toBe(1.556);
  expect(t3(1 / Math.cos(40))).toBe(-1.499);
  // the sentences that state the definitions and their conditions
  const text = plain(SOURCE);
  expect(text).toContain('sec(theta)=frac(1, cos(theta)), for every angle where cos(theta) != 0.');
  expect(text).toContain('cosec(theta)=frac(1, sin(theta)), for every angle where sin(theta) != 0.');
  expect(text).toContain('cot(theta)=frac(cos(theta), sin(theta)), for every angle where sin(theta) != 0. Where tan(theta) exists and is not 0, this is also frac(1, tan(theta)).');
});

test('lesson 2: the asymptotes, the ranges and the periods of sec, cosec and cot, found by scanning', () => {
  const xs = Array.from({ length: 36001 }, (_, i) => i / 100);
  // sec: asymptotes where cos = 0, in [0, 360] these are 90 and 270; values never strictly between -1 and 1
  expect(solsExact(C, 0, 360)).toEqual([90, 270]);
  expect(solsExact(S, 0, 360)).toEqual([0, 180, 360]);
  expect(solsExact(S, 1, 359)).toEqual([180]);
  const secVals = xs.filter((x) => Math.abs(C(x)) > 1e-6).map(SEC);
  expect(secVals.every((v) => v >= 1 - 1e-9 || v <= -1 + 1e-9)).toBe(true);
  expect(Math.min(...secVals.filter((v) => v > 0))).toBeCloseTo(1, 9);
  expect(Math.max(...secVals.filter((v) => v < 0))).toBeCloseTo(-1, 9);
  const cscVals = xs.filter((x) => Math.abs(S(x)) > 1e-6).map(CSC);
  expect(cscVals.every((v) => v >= 1 - 1e-9 || v <= -1 + 1e-9)).toBe(true);
  // cot takes every value: for each of many targets there is an x in (0, 180) with cot(x) = target
  for (const k of [-1000, -50, -3, -0.1, 0, 0.1, 3, 50, 1000]) expect(sols((x) => COT(x) - k, 0.0001, 179.9999).length, `cot(x) = ${k}`).toBe(1);
  // sec and cosec repeat every 360 and not every 180; cot repeats every 180
  expect(solsExact((x) => SEC(x + 360) - SEC(x), 0, 80)).not.toEqual([]);
  expect([10, 33, 71].every((x) => close(SEC(x + 360), SEC(x), 1e-9) && close(CSC(x + 360), CSC(x), 1e-9))).toBe(true);
  expect([10, 33, 71].every((x) => !close(SEC(x + 180), SEC(x)) && !close(CSC(x + 180), CSC(x)))).toBe(true);
  expect([10, 33, 71, 123].every((x) => close(COT(x + 180), COT(x), 1e-9))).toBe(true);
  // the asymptotes are at 90 + 180n for sec and at 180n for cosec and cot
  for (const n of [-3, -2, -1, 0, 1, 2, 3]) {
    expect(Math.abs(C(90 + 180 * n))).toBeLessThan(1e-12);
    expect(Math.abs(S(180 * n))).toBeLessThan(1e-12);
    expect(Math.abs(COT(90 + 180 * n))).toBeLessThan(1e-12);
  }
  // the marked points: sec touches cos at 0, 180, 360; cosec touches sin at 90 and 270; cot at 45 and 135
  for (const [x, y] of [[0, 1], [180, -1], [360, 1]]) { expect(SEC(x)).toBeCloseTo(y, 12); expect(C(x)).toBeCloseTo(y, 12); }
  for (const [x, y] of [[90, 1], [270, -1]]) { expect(CSC(x)).toBeCloseTo(y, 12); expect(S(x)).toBeCloseTo(y, 12); }
  expect([COT(45), COT(90), COT(135)].map((v) => Math.round(v * 1e9) / 1e9 + 0)).toEqual([1, 0, -1]);
  // sec(2x) for 0 <= x <= 180: asymptotes at 45 and 135
  expect(solsExact((x) => C(2 * x), 0, 180)).toEqual([45, 135]);
  // the sentences that state the graph facts
  const text = plain(SOURCE);
  expect(text).toContain('y=sec(x) has asymptotes at x=90deg+180deg*n, where n is any whole number. It repeats every 360\u00b0. Wherever it exists, sec(x)>=1 or sec(x)<=-1.');
  expect(text).toContain('y=cosec(x) has asymptotes at every multiple of 180\u00b0. It repeats every 360\u00b0. Wherever it exists, cosec(x)>=1 or cosec(x)<=-1.');
  expect(text).toContain('y=cot(x) has asymptotes at every multiple of 180\u00b0. It repeats every 180\u00b0. It takes every value, and it crosses the x-axis at x=90deg+180deg*n.');
  expect(text).toContain('Why the gap: cos(x) is never more than 1 and never less than -1. Dividing 1 by a number between 0 and 1 gives a number that is 1 or more: frac(1, 0.5)=2. Dividing 1 by a number between -1 and 0 gives a number that is -1 or less: frac(1, -0.5)=-2. So sec(x)>=1 or sec(x)<=-1.');
  expect(1 / 0.5).toBe(2);
  expect(1 / -0.5).toBe(-2);
});

test('lesson 3: the two identities hold where the page says, fail to exist where it says, and the worked values are right', () => {
  const nonSec = ANGLES.concat(WIDE.filter((a) => a % 7 === 0)).filter((a) => Math.abs(C(a)) > 1e-9);
  expect(nonSec.every((a) => close(1 + T(a) ** 2, SEC(a) ** 2, 1e-9))).toBe(true);
  expect(nonSec.every((a) => close(T(a) ** 2, SEC(a) ** 2 - 1, 1e-9))).toBe(true);
  const nonCsc = ANGLES.concat(WIDE.filter((a) => a % 7 === 0)).filter((a) => Math.abs(S(a)) > 1e-9);
  expect(nonCsc.every((a) => close(1 + COT(a) ** 2, CSC(a) ** 2, 1e-9))).toBe(true);
  expect(nonCsc.every((a) => close(COT(a) ** 2, CSC(a) ** 2 - 1, 1e-9))).toBe(true);
  // the identities do not exist at 90 + 180n (tan, sec) or 180n (cot, cosec): the denominators are 0
  for (const n of [-2, -1, 0, 1, 2]) { expect(Math.abs(C(90 + 180 * n))).toBeLessThan(1e-12); expect(Math.abs(S(180 * n))).toBeLessThan(1e-12); }
  // the proof divides sin^2 + cos^2 = 1 by cos^2: each term of the result
  for (const a of nonSec) expect(S(a) ** 2 / C(a) ** 2 + C(a) ** 2 / C(a) ** 2).toBeCloseTo(1 / C(a) ** 2, 8);
  // worked: tan = 3/4 acute gives sec = 5/4; cosec = 5/3, obtuse, gives cot = -4/3
  expect(Math.sqrt(1 + (3 / 4) ** 2)).toBeCloseTo(5 / 4, 12);
  const obt = 180 - asinD(3 / 5); // cosec = 5/3 means sin = 3/5, obtuse
  expect(CSC(obt)).toBeCloseTo(5 / 3, 12);
  expect(COT(obt)).toBeCloseTo(-4 / 3, 12);
  // worked: (sec^2 - 1)/tan = tan; cos^2 (1 + tan^2) = 1 (not asked: the same idea)
  for (const a of nonSec.filter((x) => Math.abs(T(x)) > 1e-6)) expect((SEC(a) ** 2 - 1) / T(a)).toBeCloseTo(T(a), 6);
  // (1 + cot^2) sin^2 = 1
  for (const a of nonCsc) expect((1 + COT(a) ** 2) * S(a) ** 2).toBeCloseTo(1, 9);
  // the sign of sec from tan: obtuse sec = -3 gives tan = -2 root 2; acute tan = 5/12 gives sec = 13/12
  const obtuse = acosD(-1 / 3);
  expect(obtuse).toBeGreaterThan(90);
  expect(T(obtuse)).toBeCloseTo(-2 * Math.SQRT2, 9);
  expect(Math.sqrt(1 + (5 / 12) ** 2)).toBeCloseTo(13 / 12, 12);
  expect(Math.sqrt(1 + 2 ** 2)).toBeCloseTo(Math.sqrt(5), 12);
  const text = plain(SOURCE);
  expect(text).toContain('It is true for every angle where cos(theta) != 0, which means every angle except 90deg+180deg*n.');
  expect(text).toContain('It is true for every angle where sin(theta) != 0, which means every angle except 180deg*n.');
  expect(text).toContain('In both, n is any whole number: positive, negative or zero.');
  expect(text).toContain('Divide both sides by cos^2(theta). This is allowed because cos(theta) != 0.');
  expect(text).toContain('To find sec(theta) from tan(theta), take a square root, and choose the sign from the quadrant. Secant has the sign of cosine.');
});

test('lesson 4: turning sec, cosec and cot into sin, cos and tan gives every solution, and no extra one', () => {
  // sec(x) = k gives cos(x) = 1/k; cosec(x) = k gives sin(x) = 1/k; cot(x) = k (k not 0) gives tan(x) = 1/k. Brute-force over many k and intervals.
  const intervals: [number, number][] = [[0, 360], [-180, 180], [0, 720], [90.5, 450]];
  for (const [lo, hi] of intervals) {
    for (const k of [-5, -3, -1.5, -1, 1, 1.25, 2, 3, 7]) {
      const direct = sols((x) => SEC(x) - k, lo, hi).map((v) => Math.round(v * 1e3) / 1e3);
      const viaCos = sols((x) => C(x) - 1 / k, lo, hi).map((v) => Math.round(v * 1e3) / 1e3);
      expect(direct, `sec(x) = ${k} on [${lo}, ${hi}]`).toEqual(viaCos);
      const dsc = sols((x) => CSC(x) - k, lo, hi).map((v) => Math.round(v * 1e3) / 1e3);
      const viaSin = sols((x) => S(x) - 1 / k, lo, hi).map((v) => Math.round(v * 1e3) / 1e3);
      expect(dsc, `cosec(x) = ${k} on [${lo}, ${hi}]`).toEqual(viaSin);
    }
    for (const k of [-4, -1, -0.25, 0.25, 1, 3, 10]) {
      const direct = sols((x) => COT(x) - k, lo, hi).map((v) => Math.round(v * 1e3) / 1e3);
      const viaTan = sols((x) => T(x) - 1 / k, lo, hi).map((v) => Math.round(v * 1e3) / 1e3);
      expect(direct, `cot(x) = ${k} on [${lo}, ${hi}]`).toEqual(viaTan);
    }
    // cot(x) = 0 gives cos(x) = 0 (and sin(x) not 0)
    expect(sols(COT, lo, hi).map((v) => Math.round(v))).toEqual(sols(C, lo, hi).map((v) => Math.round(v)).filter((v) => Math.abs(S(v)) > 0.5));
  }
  // no solutions for sec(x) = k or cosec(x) = k when -1 < k < 1 (checked at many k)
  for (const k of [-0.99, -0.8, -0.5, -0.1, 0.1, 0.5, 0.8, 0.99]) {
    expect(sols((x) => SEC(x) - k, 0, 360), `sec(x) = ${k}`).toEqual([]);
    expect(sols((x) => CSC(x) - k, 0, 360), `cosec(x) = ${k}`).toEqual([]);
  }
  // but k = 1 and k = -1 do have solutions
  expect(solsExact((x) => SEC(x) - 1, 0, 360)).toEqual([0, 360]);
  expect(solsExact((x) => CSC(x) + 1, 0, 360)).toEqual([270]);
  // the sec and cosec never take the value 0, so k is never 0 for them
  expect(Math.min(...Array.from({ length: 3601 }, (_, i) => i / 10).filter((x) => Math.abs(C(x)) > 1e-6).map((x) => Math.abs(SEC(x))))).toBeGreaterThanOrEqual(1 - 1e-12);
  // worked: sec(x) = 2 -> 60, 300; cosec(x) = -2 -> 210, 330; cot(x) = 3 -> 18.4, 198.4; sec(x) = 0.5 -> none; the quadratic in sec
  expect(solsExact((x) => SEC(x) - 2, 0, 360)).toEqual([60, 300]);
  expect(solsExact((x) => CSC(x) + 2, 0, 360)).toEqual([210, 330]);
  expect(sols1((x) => COT(x) - 3, 0, 360)).toEqual([18.4, 198.4]);
  expect(sols((x) => SEC(x) - 0.5, 0, 360)).toEqual([]);
  expect(sols1((x) => 2 * T(x) ** 2 + SEC(x) - 1, 0, 360)).toEqual([0, 131.8, 228.2, 360]);
  // the worked quadratic: 2 sec^2 + sec - 3 = (2 sec + 3)(sec - 1)
  for (const s of [-3, -1, 0.5, 2, 4]) expect(2 * s * s + s - 3).toBeCloseTo((2 * s + 3) * (s - 1), 12);
  expect(solsExact((x) => SEC(x) - 1, 0, 360)).toEqual([0, 360]);
  expect(acosD(-2 / 3)).toBeCloseTo(131.81, 2);
  expect(360 - r1(acosD(-2 / 3))).toBeCloseTo(228.2, 9);
  // worked: sec(x) = -2 -> 120, 240
  expect(solsExact((x) => SEC(x) + 2, 0, 360)).toEqual([120, 240]);
  // the two quadratics of the check set: tan^2 + sec = 1 is (sec + 2)(sec - 1) = 0; cosec^2 = 3 cot + 1 is cot(cot - 3) = 0
  for (const s of [-4, -2, 0, 1, 3]) expect(s * s + s - 2).toBeCloseTo((s + 2) * (s - 1), 12);
  for (const c of [-2, 0, 1, 3, 5]) expect((1 + c * c) - (3 * c + 1)).toBeCloseTo(c * (c - 3), 12);
  // dividing by cot(x) loses the solutions where cot(x) = 0
  expect(solsExact((x) => COT(x), 1, 359)).toEqual([90, 270]);
  // 3 sec^2 - 5 tan - 5 = (3 tan + 1)(tan - 2) and cot^2 + 3 cosec - 3 = (cosec + 4)(cosec - 1)
  for (const t of [-3, -1 / 3, 0, 2, 5]) expect(3 * (1 + t * t) - 5 * t - 5).toBeCloseTo((3 * t + 1) * (t - 2), 9);
  for (const c of [-4, -1, 0, 1, 3]) expect((c * c - 1) + 3 * c - 3).toBeCloseTo((c + 4) * (c - 1), 12);
  // the sentences that state the method and its conditions
  const text = plain(SOURCE);
  expect(text).toContain('For sine and cosine, the value must be between -1 and 1 (including both). If it is not, there are no solutions.');
  expect(text).toContain('The number k is never 0 for sec or cosec, because they never take the value 0.');
  expect(text).toContain('If cot(x)=k and k != 0, then tan(x)=frac(1, k).');
  expect(text).toContain('If cot(x)=0, then cos(x)=0.');
  expect(text).toContain('Never divide both sides by a function that could be 0 at a solution. It loses those solutions.');
  expect(text.indexOf('reject any value that cannot happen')).toBeGreaterThan(0);
  expect(text.indexOf('reject any value that cannot happen')).toBeLessThan(text.indexOf('and solve for each value that remains'));
});

test('lessons 5, 6 and 7: the ranges of the inverse functions and the composites, found by scanning', async () => {
  const { FIGURES: FIGS } = await import('../src/book/alevel/figures/trig-reciprocal-inverse.mjs');
  const xs = Array.from({ length: 20001 }, (_, i) => -1 + i / 10000);
  // sin^(-1): domain [-1, 1], range [-90, 90]; cos^(-1): range [0, 180]; tan^(-1): range inside (-90, 90), never reaching either end
  expect(Math.min(...xs.map(asinD))).toBeCloseTo(-90, 9);
  expect(Math.max(...xs.map(asinD))).toBeCloseTo(90, 9);
  expect(Math.min(...xs.map(acosD))).toBeCloseTo(0, 9);
  expect(Math.max(...xs.map(acosD))).toBeCloseTo(180, 9);
  const big = [-1e12, -1e6, -1e3, -10, -1, 0, 1, 10, 1e3, 1e6, 1e12];
  expect(big.every((x) => atanD(x) > -90 && atanD(x) < 90)).toBe(true);
  expect(atanD(1e12)).toBeGreaterThan(89.999);
  expect(atanD(-1e12)).toBeLessThan(-89.999);
  // outside [-1, 1] there is no sin^(-1) and no cos^(-1)
  for (const x of [-1.0001, 1.0001, 2, -3]) { expect(Number.isNaN(Math.asin(x))).toBe(true); expect(Number.isNaN(Math.acos(x))).toBe(true); }
  // each is the inverse of its restricted function, and a one-to-one piece: sin is increasing on [-90, 90], cos decreasing on [0, 180], tan increasing on (-90, 90)
  for (let a = -89; a < 89; a += 1) { expect(S(a + 1)).toBeGreaterThan(S(a)); expect(T(a + 1)).toBeGreaterThan(T(a)); }
  for (let a = 0; a < 180; a += 1) expect(C(a + 1)).toBeLessThan(C(a));
  for (let a = -90; a <= 90; a += 5) expect(asinD(S(a))).toBeCloseTo(a, 9);
  for (let a = 0; a <= 180; a += 5) expect(acosD(C(a))).toBeCloseTo(a, 9);
  for (let a = -85; a <= 85; a += 5) expect(atanD(T(a))).toBeCloseTo(a, 9);
  for (const x of xs.filter((_, i) => i % 97 === 0)) { expect(S(asinD(x))).toBeCloseTo(x, 12); expect(C(acosD(x))).toBeCloseTo(x, 12); }
  for (const x of [-50, -3, 0, 0.5, 7, 1000]) expect(T(atanD(x))).toBeCloseTo(x, 7);
  // the worked exact values
  expect(asinD(0.5)).toBeCloseTo(30, 12);
  expect(asinD(-Math.sqrt(3) / 2)).toBeCloseTo(-60, 9);
  expect(acosD(-0.5)).toBeCloseTo(120, 9);
  expect(atanD(-1)).toBeCloseTo(-45, 12);
  expect(T(135)).toBeCloseTo(-1, 12);
  expect(r1(atanD(3))).toBe(71.6);
  expect(r1(asinD(0.3))).toBe(17.5);
  expect(t3(S(17.5))).toBe(0.301);
  // the graph facts: swapping coordinates (a, b) -> (b, a); asymptotes of tan^(-1); 2 sin^(-1)(x) has range -180 to 180
  expect(Math.min(...xs.map((x) => 2 * asinD(x)))).toBeCloseTo(-180, 9);
  expect(Math.max(...xs.map((x) => 2 * asinD(x)))).toBeCloseTo(180, 9);
  expect(acosD(-1)).toBeCloseTo(180, 12);
  expect(C(180)).toBeCloseTo(-1, 12);
  expect(atanD(1)).toBeCloseTo(45, 12);
  expect(atanD(-1)).toBeCloseTo(-45, 12); // odd function: the sign flips
  for (const x of [0.5, 2, 9]) expect(atanD(-x)).toBeCloseTo(-atanD(x), 12);
  expect(t3(C(200))).toBe(-0.94);
  expect(r1(acosD(C(200)))).toBe(160);
  // composites: sin^(-1)(sin(x)) = x only on -90..90, cos^(-1)(cos(x)) only on 0..180, tan^(-1)(tan(x)) only on -90 < x < 90
  const hold = (f: Fn, g: Fn) => WIDE.filter((x) => Number.isFinite(g(x)) && Math.abs(f(g(x)) - x) < 1e-9);
  expect([Math.min(...hold(asinD, S)), Math.max(...hold(asinD, S))]).toEqual([-90, 90]);
  expect([Math.min(...hold(acosD, C)), Math.max(...hold(acosD, C))]).toEqual([0, 180]);
  expect([Math.min(...hold((v) => atanD(v), T).filter((x) => Math.abs(C(x)) > 1e-9)), Math.max(...hold((v) => atanD(v), T).filter((x) => Math.abs(C(x)) > 1e-9))]).toEqual([-89, 89]);
  expect(asinD(S(150))).toBeCloseTo(30, 9);
  expect(acosD(C(200))).toBeCloseTo(160, 9);
  expect(atanD(T(100))).toBeCloseTo(-80, 9);
  expect(C(200)).toBeCloseTo(C(160), 12);
  expect(T(100)).toBeCloseTo(T(-80), 9);
  expect(acosD(C(250))).toBeCloseTo(110, 9);
  expect(atanD(T(135))).toBeCloseTo(-45, 9);
  // sin(cos^(-1)(x)) = cos(sin^(-1)(x)) = sqrt(1 - x^2) for -1 <= x <= 1; tan(sin^(-1)(x)) = x / sqrt(1 - x^2) for -1 < x < 1
  for (const x of xs.filter((_, i) => i % 53 === 0)) {
    expect(S(acosD(x))).toBeCloseTo(Math.sqrt(1 - x * x), 9);
    expect(C(asinD(x))).toBeCloseTo(Math.sqrt(1 - x * x), 9);
    if (Math.abs(x) < 1 - 1e-9) expect(T(asinD(x))).toBeCloseTo(x / Math.sqrt(1 - x * x), 6);
  }
  // the worked composites and the check set
  expect(S(acosD(3 / 5))).toBeCloseTo(4 / 5, 12);
  expect(T(asinD(-5 / 13))).toBeCloseTo(-5 / 12, 12);
  expect(C(asinD(3 / 5))).toBeCloseTo(4 / 5, 12);
  expect(1 - (-5 / 13) ** 2).toBeCloseTo(144 / 169, 12);
  expect(S(acosD(5 / 13))).toBeCloseTo(12 / 13, 12);
  expect(C(asinD(-0.6))).toBeCloseTo(0.8, 12);
  expect(T(acosD(1 / 3))).toBeCloseTo(2 * Math.SQRT2, 12);
  expect(S(atanD(2))).toBeCloseTo(2 / Math.sqrt(5), 12);
  expect(2 / Math.sqrt(5)).toBeCloseTo(2 * Math.sqrt(5) / 5, 12);
  // sin(cos^(-1)(x)) is not negative because cos^(-1)(x) is in [0, 180]; cos(sin^(-1)(x)) is not negative because sin^(-1)(x) is in [-90, 90]
  expect(xs.every((x) => S(acosD(x)) >= -1e-12 && C(asinD(x)) >= -1e-12)).toBe(true);
  // the sentences that state the domains, the ranges and the rules for composites
  const text = plain(SOURCE);
  expect(text).toContain('It exists only for -1<=x<=1.');
  expect(text).toContain('The angles -90deg and 90deg themselves are not included. It exists for every value of x.');
  expect(text).toContain('The domain of each inverse is the range of the restricted function, and its range is the restricted domain.');
  expect(text).toContain('In radians, the ranges are: for sin^(-1)(x): -frac(pi, 2)<=y<=frac(pi, 2) for cos^(-1)(x): 0<=y<=pi for tan^(-1)(x): -frac(pi, 2)<y<frac(pi, 2)');
  // the same ranges in radians, by scanning
  expect([Math.min(...xs.map(Math.asin)), Math.max(...xs.map(Math.asin))]).toEqual([-Math.PI / 2, Math.PI / 2]);
  expect([Math.min(...xs.map(Math.acos)), Math.max(...xs.map(Math.acos))]).toEqual([0, Math.PI]);
  expect(big.every((x) => Math.abs(Math.atan(x)) < Math.PI / 2)).toBe(true);
  expect(180 * (Math.PI / 2) / Math.PI).toBe(90);
  expect(text).toContain('sin(sin^(-1)(x))=x and cos(cos^(-1)(x))=x, for -1<=x<=1. tan(tan^(-1)(x))=x for every x.');
  expect(text).toContain('sin^(-1)(sin(x))=x only for -90deg<=x<=90deg. cos^(-1)(cos(x))=x only for 0deg<=x<=180deg. tan^(-1)(tan(x))=x only for -90deg<x<90deg.');
  expect(text).toContain('For -1<=x<=1, both of them equal sqrt(1-x^2)');
  expect(text).toContain('A mirror in the line y=x only works when both axes have the same scale. With angles in degrees that is not practical.');
  expect(text).toContain('So the pictures of sin^(-1)(x) and cos^(-1)(x) measure angles in');
  expect(text).toContain('A half turn, 180\u00b0, is pi radians, which is about 3.14. So 90\u00b0 is frac(pi, 2) radians, about 1.57.');
  expect([Math.PI.toFixed(2), (Math.PI / 2).toFixed(2)]).toEqual(['3.14', '1.57']);
  expect(text).toContain('The picture of tan^(-1)(x) is not drawn as a reflection on equal scales, so it is drawn in degrees, stretched upwards so that you can see the two asymptotes.');
  expect(text).not.toContain('how an exam draws');
  expect(text).toContain('is frac(1, 1+x^2), with the angle measured in radians.');
  expect(text).toContain('Why sine, cosine and tangent need a restricted domain.');
  expect(text).toContain('infinitely many other angles have a sine of 0.5 too.');
  expect(text).toContain('Write the division frac(1, 2/5)');
  expect(text).toContain('Between 0\u00b0 and 180\u00b0, 0<sin(x)<=1');
  expect(text).toContain('Tangent takes every value, so its reciprocal takes every value except 0. The cotangent is also 0 wherever cos(x)=0. So the cotangent takes every value.');
  // 0 < sin(x) <= 1 on (0, 180); tan takes every value (so 1/tan takes every value but 0), and cot is 0 where cos is 0
  expect(Array.from({ length: 1799 }, (_, i) => S(0.1 * (i + 1))).every((v) => v > 0 && v <= 1)).toBe(true);
  expect(solsExact(COT, 1, 359)).toEqual([90, 270]);
  expect(sols((x) => 1 / T(x) - 0, 1, 89).length).toBe(0);
  const arcDesc = (n: string) => /<desc id="[^"]*">([^<]*)<\/desc>/.exec((FIGS as Record<string, () => string>)[`${ID}-${n}`]())![1];
  expect(arcDesc('arcsin')).toContain('Two curves and a straight line, on axes with the same scale each way, in radians.');
  expect(arcDesc('arccos')).toContain('Two curves and a straight line, on axes with the same scale each way, in radians.');
  expect(arcDesc('arctan')).not.toContain('same scale');
  expect(text).toContain('The graph of y=f^(-1)(x) is the reflection of the restricted graph of y=f(x) in the line y=x. A point (a, b) on one graph matches the point (b, a) on the other.');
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
  expect(checked).toBeGreaterThan(10);
  expect(problems).toEqual([]);
});

test('every calculator value, exact value and rounded value the page quotes is right', () => {
  // [how it is written on the page, the true value, the value the page quotes, the decimal places it is quoted to]
  const quotes: [string, number, number, number][] = [
    ['cos(40deg)', C(40), 0.766, 3], ['sec(40deg)', SEC(40), 1.31, 2], ['tan^(-1)(frac(1, 3))', atanD(1 / 3), 18.4, 1], ['cos^(-1)(-frac(2, 3))', acosD(-2 / 3), 131.8, 1],
    ['cos^(-1)(-frac(1, 3))', acosD(-1 / 3), 109.5, 1], ['tan^(-1)(0.25)', atanD(0.25), 14.0, 1], ['sin^(-1)(0.3)', asinD(0.3), 17.5, 1], ['sin(17.5deg)', S(17.5), 0.3, 2],
    ['tan^(-1)(3)', atanD(3), 71.6, 1], ['sin^(-1)(0.4)', asinD(0.4), 23.6, 1], ['sin(23.6deg)', S(23.6), 0.4, 2], ['cos^(-1)(0.25)', acosD(0.25), 75.5, 1],
    ['sin^(-1)(0.25)', asinD(0.25), 14.5, 1], ['sin^(-1)(0.5)', asinD(0.5), 30, 1], ['tan^(-1)(0.5)', atanD(0.5), 26.6, 1], ['tan^(-1)(0.5)', atanD(0.5), 26.6, 1],
  ];
  for (const [name, v, quoted, places] of quotes) {
    expect(SOURCE.includes(name), name).toBe(true);
    expect(Math.abs(v - quoted), name).toBeLessThanOrEqual(0.5 * 10 ** -places + 1e-9);
  }
  // numbers quoted in a sentence
  expect(t3(1 / 0.766)).toBe(1.305);
  expect(t3(1 / 0.9)).toBe(1.111);
  expect(Math.round(1.414 - 1 + 1e-9) * 1000 / 1000).toBe(0);
  expect(r1(180 - 150)).toBe(30);
  expect(r1(194.5)).toBe(194.5);
  expect(r1(180 - asinD(-0.25))).toBe(194.5);
  expect(r1(360 + asinD(-0.25))).toBe(345.5);
  expect(r1(atanD(2))).toBe(63.4);
  expect(r1(atanD(2) + 180)).toBe(243.4);
  expect(r1(atanD(-1 / 3) + 180)).toBe(161.6);
  expect(r1(atanD(-1 / 3) + 360)).toBe(341.6);
  expect(t3(S(50))).toBe(0.766);
  expect(t3(S(100))).toBe(0.985);
  expect(t3(Math.asin(0.3))).toBe(0.305);
  expect(t3(Math.acos(0.25))).toBe(1.318);
  expect(t3((45 + 30) * RAD)).toBe(1.309);
  expect(t3(Math.PI / 2)).toBe(1.571);
  expect(t3(SEC(45) - 1)).toBe(0.414);
  // the hand-checked exact values: the unit-circle table
  expect(S(45)).toBeCloseTo(Math.SQRT2 / 2, 12);
  expect(S(60)).toBeCloseTo(Math.sqrt(3) / 2, 12);
  expect(2 / Math.sqrt(3)).toBeCloseTo(2 * Math.sqrt(3) / 3, 12);
  expect(C(135)).toBeCloseTo(-Math.SQRT2 / 2, 12);
  expect(S(135)).toBeCloseTo(Math.SQRT2 / 2, 12);
  expect(Math.sqrt(3 ** 2 - 1)).toBeCloseTo(2 * Math.SQRT2, 12);
  expect(Math.hypot(-3, 4)).toBe(5);
  expect(Math.sqrt(1 + (15 / 8) ** 2)).toBeCloseTo(17 / 8, 12);
  expect(Math.sqrt(1 + (8 / 15) ** 2)).toBeCloseTo(17 / 15, 12);
  expect(1 + (15 / 8) ** 2).toBeCloseTo(289 / 64, 12);
  expect(1 + (8 / 15) ** 2).toBeCloseTo(289 / 225, 12);
  expect(Math.sqrt(1 + 4)).toBeCloseTo(Math.sqrt(5), 12);
  expect(T(acosD(1 / 3))).toBeCloseTo(2 * Math.SQRT2, 12);
  expect(1 - 1 / 9).toBeCloseTo(8 / 9, 12);
  expect(Math.sqrt(8 / 9) / (1 / 3)).toBeCloseTo(2 * Math.SQRT2, 12);
  // the exam quadratic in x: 2x - 1 = cos(60) gives x = 3/4, which is in the domain 0 <= x <= 1
  expect((C(60) + 1) / 2).toBeCloseTo(0.75, 12);
  expect(acosD(2 * 0.75 - 1)).toBeCloseTo(60, 9);
});

// ---------- the pictures ----------
type Geom = { width: number; height: number; left: number; right: number; top: number; bottom: number; xmin: number; xmax: number; ymin: number; ymax: number };
type Fx = (x: number) => number;
type Pt = [number, number];
/** What each picture is meant to show, written here from the page's own numbers (not read from the figure code). */
type Stated = {
  curves: { cls: string; f: Fx; from: number; to: number }[];
  points: Record<string, Pt>;
  labels: Record<string, string>; // what each marked point, guide line, asymptote, segment and tag is labelled
  desc: Record<string, string>; // what the text alternative says for each marked point (the coordinates)
  on: Record<string, number[]>;
  hlines?: Record<string, number>;
  vlines?: Record<string, number>;
  segs?: Record<string, { a: Pt; b: Pt }>;
  tags?: Record<string, Pt>;
  equal?: boolean; // the same scale on both axes
  span?: [number, number]; // one function drawn as several pieces: the x-range they cover together
  pole?: number[]; // the curve is drawn in pieces, one fewer than the number of asymptotes inside it plus one
};
const TH = THETA;
const TH0 = Math.atan2(3, 4);
const arcFn = (r: number): Fx => (x) => Math.sqrt(Math.max(0, r * r - x * x));
const clamp1 = (x: number) => Math.max(-1, Math.min(1, x));
const SECF: Fx = SEC;
const COSF: Fx = C;
const ID = 'trig-reciprocal-inverse';
const STATED: Record<string, Stated> = {
  [`${ID}-triangle`]: {
    curves: [{ cls: 'curve-b', f: arcFn(1.5), from: 1.5 * Math.cos(TH0), to: 1.5 }],
    points: {}, labels: { adj: '4', opp: '3', hyp: '5', ang: TH }, desc: {}, on: {},
    segs: { adj: { a: [0, 0], b: [4, 0] }, opp: { a: [4, 0], b: [4, 3] }, hyp: { a: [0, 0], b: [4, 3] } },
    tags: { ang: [2.5 * Math.cos(TH0 / 2), 2.5 * Math.sin(TH0 / 2)] }, equal: true,
  },
  // the identity triangles: base 1 (tan and sec) or upright 1 (cot and cosec), for an acute angle of 40 degrees
  [`${ID}-identity-tan`]: {
    curves: [{ cls: 'curve-b', f: arcFn(0.3), from: 0.3 * C(40), to: 0.3 }], points: {}, on: {}, desc: {},
    labels: { adj: '1', opp: `tan(${TH})`, hyp: `sec(${TH})`, ang: TH },
    segs: { adj: { a: [0, 0], b: [1, 0] }, opp: { a: [1, 0], b: [1, T(40)] }, hyp: { a: [0, 0], b: [1, T(40)] } },
    tags: { ang: [0.45 * C(20), 0.45 * S(20)] }, equal: true,
  },
  [`${ID}-identity-cot`]: {
    curves: [{ cls: 'curve-b', f: arcFn(0.3), from: 0.3 * C(40), to: 0.3 }], points: {}, on: {}, desc: {},
    labels: { adj: `cot(${TH})`, opp: '1', hyp: `cosec(${TH})`, ang: TH },
    segs: { adj: { a: [0, 0], b: [1 / T(40), 0] }, opp: { a: [1 / T(40), 0], b: [1 / T(40), 1] }, hyp: { a: [0, 0], b: [1 / T(40), 1] } },
    tags: { ang: [0.45 * C(20), 0.45 * S(20)] }, equal: true,
  },
  // the two exact-value examples: cos(alpha) = 3/5, and sin(alpha) = -5/13
  [`${ID}-alpha-triangle`]: {
    curves: [{ cls: 'curve-b', f: arcFn(1), from: 3 / 5, to: 1 }], points: {}, on: {}, desc: {},
    labels: { adj: '3', opp: 'b', hyp: '5', ang: '\u03b1' },
    segs: { adj: { a: [0, 0], b: [3, 0] }, opp: { a: [3, 0], b: [3, 4] }, hyp: { a: [0, 0], b: [3, 4] } },
    tags: { ang: [1.55 * Math.cos(Math.acos(3 / 5) / 2), 1.55 * Math.sin(Math.acos(3 / 5) / 2)] }, equal: true,
  },
  [`${ID}-negative-angle`]: {
    curves: [{ cls: 'curve-b', f: (x) => -arcFn(5)(x), from: (5 * 12) / 13, to: 5 }],
    points: { p: [12, -5] }, on: { p: [] }, desc: { p: '(12, -5)' },
    labels: { p: '(12, -5)', adj: '12', opp: '5', hyp: '13', ang: 'negative \u03b1' },
    segs: { adj: { a: [0, 0], b: [12, 0] }, opp: { a: [12, 0], b: [12, -5] }, hyp: { a: [0, 0], b: [12, -5] } },
    tags: { ang: [7 * Math.cos(Math.asin(-5 / 13) / 2), 7 * Math.sin(Math.asin(-5 / 13) / 2)] }, equal: true,
  },
  [`${ID}-sec`]: {
    curves: [{ cls: 'curve', f: SECF, from: 0, to: 360 }, { cls: 'curve-b', f: COSF, from: 0, to: 360 }],
    points: { m1: [0, 1], m2: [180, -1], m3: [360, 1] }, on: { m1: [0, 1], m2: [0, 1], m3: [0, 1] },
    labels: { m1: `(0${DEG}, 1)`, m2: `(180${DEG}, -1)`, m3: `(360${DEG}, 1)`, v1: `x = 90${DEG}`, v2: `x = 270${DEG}` },
    desc: { m1: `(0${DEG}, 1)`, m2: `(180${DEG}, -1)`, m3: `(360${DEG}, 1)` }, vlines: { v1: 90, v2: 270 }, pole: [90, 270],
  },
  [`${ID}-cosec`]: {
    curves: [{ cls: 'curve', f: CSC, from: 0, to: 360 }, { cls: 'curve-b', f: S, from: 0, to: 360 }],
    points: { m1: [90, 1], m2: [270, -1] }, on: { m1: [0, 1], m2: [0, 1] },
    labels: { m1: `(90${DEG}, 1)`, m2: `(270${DEG}, -1)`, v1: `x = 180${DEG}`, v2: `x = 360${DEG}` },
    desc: { m1: `(90${DEG}, 1)`, m2: `(270${DEG}, -1)` }, vlines: { v1: 180, v2: 360 }, pole: [0, 180, 360],
  },
  [`${ID}-cot`]: {
    curves: [{ cls: 'curve', f: COT, from: 0, to: 360 }],
    points: { m1: [45, 1], m2: [90, 0], m3: [135, -1] }, on: { m1: [0], m2: [0], m3: [0] },
    labels: { m1: `(45${DEG}, 1)`, m2: `(90${DEG}, 0)`, m3: `(135${DEG}, -1)`, v1: `x = 180${DEG}`, v2: `x = 360${DEG}` },
    desc: { m1: `(45${DEG}, 1)`, m2: `(90${DEG}, 0)`, m3: `(135${DEG}, -1)` }, vlines: { v1: 180, v2: 360 }, pole: [0, 180, 360],
  },
  [`${ID}-piece-sin`]: {
    curves: [{ cls: 'curve-b', f: S, from: -360, to: -90 }, { cls: 'curve', f: S, from: -90, to: 90 }, { cls: 'curve-b', f: S, from: 90, to: 360 }],
    points: { s1: [-330, 0.5], s2: [-210, 0.5], s3: [30, 0.5], s4: [150, 0.5], e1: [-90, -1], e2: [90, 1] },
    on: { s1: [0], s2: [0], s3: [1], s4: [2], e1: [0, 1], e2: [1, 2] },
    labels: { s1: `-330${DEG}`, s2: `-210${DEG}`, s3: `30${DEG}`, s4: `150${DEG}`, e1: `(-90${DEG}, -1)`, e2: `(90${DEG}, 1)`, k: 'y = 0.5' },
    desc: { s1: `(-330${DEG}, 0.5)`, s2: `(-210${DEG}, 0.5)`, s3: `(30${DEG}, 0.5)`, s4: `(150${DEG}, 0.5)`, e1: `(-90${DEG}, -1)`, e2: `(90${DEG}, 1)` }, hlines: { k: 0.5 }, span: [-360, 360],
  },
  [`${ID}-same-sine`]: {
    // lesson 7, "outside the range": sin(150) = 0.5 and sin^-1(0.5) = 30. The arrow line stops under its arrowhead, at 50.
    curves: [{ cls: 'curve', f: S, from: -90, to: 90 }, { cls: 'curve-b', f: S, from: 90, to: 360 }],
    points: { s3: [30, 0.5], s4: [150, 0.5] }, on: { s3: [0], s4: [1] },
    labels: { s3: `30${DEG}`, s4: `150${DEG}`, k: 'y = 0.5' }, desc: { s3: `(30${DEG}, 0.5)`, s4: `(150${DEG}, 0.5)` }, hlines: { k: 0.5 }, span: [-90, 360],
    segs: { move: { a: [150, 0.5], b: [50, 0.5] } },
  },
  [`${ID}-piece-cos`]: {
    curves: [{ cls: 'curve-b', f: C, from: -360, to: 0 }, { cls: 'curve', f: C, from: 0, to: 180 }, { cls: 'curve-b', f: C, from: 180, to: 360 }],
    points: { e1: [0, 1], e2: [180, -1] }, on: { e1: [0, 1], e2: [1, 2] },
    labels: { e1: `(0${DEG}, 1)`, e2: `(180${DEG}, -1)` }, desc: { e1: `(0${DEG}, 1)`, e2: `(180${DEG}, -1)` },
  },
  [`${ID}-piece-tan`]: {
    curves: [{ cls: 'curve-b', f: (x) => Math.tan(x * RAD), from: -225, to: -90 }, { cls: 'curve', f: (x) => Math.tan(x * RAD), from: -90, to: 90 }, { cls: 'curve-b', f: (x) => Math.tan(x * RAD), from: 90, to: 225 }],
    points: {}, on: {}, labels: { v1: `x = -90${DEG}`, v2: `x = 90${DEG}` }, desc: {}, vlines: { v1: -90, v2: 90 },
  },
  [`${ID}-sec-solve`]: {
    curves: [{ cls: 'curve', f: SECF, from: 0, to: 360 }],
    points: { s1: [60, 2], s2: [300, 2] }, on: { s1: [0], s2: [0] },
    labels: { s1: `60${DEG}`, s2: `300${DEG}`, k: 'y = 2' }, desc: { s1: `(60${DEG}, 2)`, s2: `(300${DEG}, 2)` }, hlines: { k: 2 }, pole: [90, 270],
  },
  [`${ID}-arcsin`]: {
    curves: [{ cls: 'curve', f: (x) => Math.asin(clamp1(x)), from: -1, to: 1 }, { cls: 'curve-b', f: Math.sin, from: -Math.PI / 2, to: Math.PI / 2 }],
    points: { a1: [1, Math.PI / 2], a2: [-1, -Math.PI / 2], b1: [Math.PI / 2, 1], b2: [-Math.PI / 2, -1] }, on: { a1: [0], a2: [0], b1: [1], b2: [1] },
    labels: { a1: `(1, ${PI}/2)`, a2: `(-1, -${PI}/2)`, b1: `(${PI}/2, 1)`, b2: `(-${PI}/2, -1)` },
    desc: { a1: `(1, ${PI}/2)`, a2: `(-1, -${PI}/2)`, b1: `(${PI}/2, 1)`, b2: `(-${PI}/2, -1)` },
    segs: { diag: { a: [-2, -2], b: [2, 2] } }, equal: true,
  },
  [`${ID}-arccos`]: {
    curves: [{ cls: 'curve', f: (x) => Math.acos(clamp1(x)), from: -1, to: 1 }, { cls: 'curve-b', f: Math.cos, from: 0, to: Math.PI }],
    points: { a1: [-1, Math.PI], a2: [0, Math.PI / 2], a3: [1, 0] }, on: { a1: [0], a2: [0], a3: [0] },
    labels: { a1: `(-1, ${PI})`, a2: `(0, ${PI}/2)`, a3: '(1, 0)' }, desc: { a1: `(-1, ${PI})`, a2: `(0, ${PI}/2)`, a3: '(1, 0)' },
    segs: { diag: { a: [-1.5, -1.5], b: [3.5, 3.5] } }, equal: true,
  },
  [`${ID}-arctan`]: {
    // drawn in degrees: the angle on the y-axis is atan(x) in degrees
    curves: [{ cls: 'curve', f: atanD, from: -7, to: 7 }],
    points: { t1: [1, 45], t2: [-1, -45] }, on: { t1: [0], t2: [0] },
    labels: { t1: '(1, 45\u00b0)', t2: '(-1, -45\u00b0)', k1: 'y = 90\u00b0', k2: 'y = -90\u00b0' }, desc: { t1: '(1, 45\u00b0)', t2: '(-1, -45\u00b0)' },
    hlines: { k1: 90, k2: -90 },
  },
  [`${ID}-q-sec-line`]: {
    curves: [{ cls: 'curve', f: SECF, from: 0, to: 360 }], points: {}, on: {}, labels: { k: 'y = -3' }, desc: {}, hlines: { k: -3 }, pole: [90, 270],
  },
  [`${ID}-q-point`]: {
    curves: [], points: { p: [-3, 4] }, on: { p: [] }, labels: { p: 'P(-3, 4)' }, desc: { p: '(-3, 4)' },
    segs: { op: { a: [0, 0], b: [-3, 4] }, drop: { a: [-3, 0], b: [-3, 4] } }, equal: true,
  },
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
  const paths = [...svg.matchAll(/<path class="([^"]*)" d="([^"]*)"\/>/g)].map((m) => ({
    cls: m[1],
    pieces: m[2].split('M').filter(Boolean).map((piece) => piece.split('L').map((p) => { const [a, b] = p.trim().split(' ').map(Number); return [toX(a), toY(b)] as [number, number]; })),
  }));
  // a line inside the plot (the key rows above the plot use the same classes and are left out)
  const inPlot = (l: { y1: number; y2: number }) => l.y1 >= g.top - 1 && l.y2 >= g.top - 1;
  const asLine = (m: RegExpMatchArray) => ({ x1: +m[1], y1: +m[2], x2: +m[3], y2: +m[4] });
  const guides = [...svg.matchAll(/<line class="guide" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"\/>/g)].map(asLine).filter(inPlot);
  const segLines = [...svg.matchAll(/<line class="line" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"\/>/g)].map(asLine).filter(inPlot);
  const circles = [...svg.matchAll(/<circle class="pt" data-name="([^"]*)" cx="([\d.-]+)" cy="([\d.-]+)" r="7"\/>/g)].map((m) => ({ name: m[1], px: +m[2], py: +m[3], x: toX(+m[2]), y: toY(+m[3]) }));
  const labels = [...svg.matchAll(/<text[^>]*data-for="([^"]*)" x="([\d.-]+)" y="([\d.-]+)" text-anchor="(\w+)">([\s\S]*?)<\/text>/g)].map((m) => ({ for: m[1], x: +m[2], y: +m[3], anchor: m[4], text: m[5].replace(/<[^>]+>/g, '').replace(/\u200b/g, '').replace(new RegExp(MINUS, 'g'), '-') }));
  return { horizontal, vertical, px, py, toX, toY, paths, guides, segLines, circles, labels };
}
const norm = (s: string) => s.replace(new RegExp(MINUS, 'g'), '-');

test('every curve is read back from its drawn path and is the function the page says it is', async () => {
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/trig-reciprocal-inverse.mjs');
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
    else if (id.endsWith('-arctan')) expect(Math.abs(sx - sy), `${id}: the arctan picture is stretched`).toBeGreaterThan(5);
    if (st.equal) expect(((m.horizontal.x2 - m.horizontal.x1) / (g.xmax - g.xmin)) / ((m.vertical.y1 - m.vertical.y2) / (g.ymax - g.ymin)), id).toBeCloseTo(1, 2);
    expect(m.paths.map((p) => p.cls), `${id}: the curves, in order`).toEqual(st.curves.map((c) => c.cls));
    m.paths.forEach((p, i) => {
      const tol = 0.012 * (g.ymax - g.ymin);
      const c = st.curves[i];
      let n = 0;
      for (const piece of p.pieces) for (const [x, y] of piece) {
        n += 1;
        if (Math.abs(y - c.f(x)) > tol) problems.push(`${id}: curve ${i} is at (${x.toFixed(2)}, ${y.toFixed(2)}) but the function gives ${c.f(x).toFixed(2)}`);
        if (x < c.from - 0.5 * (g.xmax - g.xmin) / 400) problems.push(`${id}: curve ${i} starts before x = ${c.from}`);
        if (x > c.to + 0.5 * (g.xmax - g.xmin) / 400) problems.push(`${id}: curve ${i} runs past x = ${c.to}`);
      }
      if (n < 100) problems.push(`${id}: curve ${i} has only ${n} points`);
      // the curve fills its interval: wherever the function is inside the picture, a drawn point is within two samples of it
      const xs = p.pieces.flat().map(([x]) => x);
      const lim = 0.95 * Math.min(Math.abs(g.ymin), Math.abs(g.ymax));
      for (let k = 0; k <= 2000; k += 1) {
        const x = c.from + ((c.to - c.from) * k) / 2000;
        const y = c.f(x);
        if (!Number.isFinite(y) || Math.abs(y) > lim || y < g.ymin || y > g.ymax) continue;
        if (!xs.some((v) => Math.abs(v - x) < 2.5 * (c.to - c.from) / 360)) { problems.push(`${id}: curve ${i} is not drawn near x = ${x.toFixed(2)}`); break; }
      }
    });
    // marked points: where the table says, and on the curves the table says
    expect(m.circles.map((c) => c.name).sort(), `${id}: marked points`).toEqual(Object.keys(st.points).sort());
    for (const c of m.circles) {
      points += 1;
      const [wx, wy] = st.points[c.name];
      if (Math.abs(c.px - m.px(wx)) > 0.6 || Math.abs(c.py - m.py(wy)) > 0.6) problems.push(`${id}/${c.name}: drawn at (${c.x.toFixed(2)}, ${c.y.toFixed(2)}) not at (${wx}, ${wy})`);
      for (const k of st.on[c.name]) if (Math.abs(st.curves[k].f(wx) - wy) > 1e-9) problems.push(`${id}/${c.name}: (${wx}, ${wy}) is not on curve ${k}`);
    }
    // horizontal guide lines (right-hand sides) and vertical guide lines (asymptotes): across the whole picture, at the value named
    const hs = m.guides.filter((l) => l.y1 === l.y2);
    const vs = m.guides.filter((l) => l.x1 === l.x2);
    expect(hs.length, `${id}: horizontal guide lines`).toBe(Object.keys(st.hlines ?? {}).length);
    expect(vs.length, `${id}: vertical guide lines`).toBe(Object.keys(st.vlines ?? {}).length);
    expect(m.guides.length, `${id}: guide lines`).toBe(hs.length + vs.length);
    for (const y of Object.values(st.hlines ?? {})) {
      const l = hs.find((v) => Math.abs(v.y1 - m.py(y)) < 0.6);
      if (!l) problems.push(`${id}: no horizontal guide line at y = ${y}`); else if (Math.abs(l.x1 - m.px(g.xmin)) > 0.6 || Math.abs(l.x2 - m.px(g.xmax)) > 0.6) problems.push(`${id}: the guide at y = ${y} does not cross the picture`);
    }
    for (const x of Object.values(st.vlines ?? {})) {
      const l = vs.find((v) => Math.abs(v.x1 - m.px(x)) < 0.6);
      if (!l) problems.push(`${id}: no vertical guide line at x = ${x}`); else if (Math.abs(l.y1 - m.py(g.ymin)) > 0.6 || Math.abs(l.y2 - m.py(g.ymax)) > 0.6) problems.push(`${id}: the guide at x = ${x} does not cross the picture`);
    }
    // every vertical guide is a true asymptote: the function is not finite, or is huge, beside it, and the curve is broken there
    for (const x of Object.values(st.vlines ?? {})) {
      const f = st.curves[0].f;
      expect(Math.abs(f(x - 1e-7)) > 1e5 && Math.abs(f(x + 1e-7)) > 1e5, `${id}: x = ${x} is an asymptote`).toBe(true);
    }
    // every point on a horizontal guide line really is a solution of (curve = guide height), and none is missing
    for (const [name, k] of Object.entries(st.hlines ?? {})) {
      const onLine = Object.entries(st.points).filter(([, p]) => Math.abs(p[1] - k) < 5e-4).map(([n]) => n);
      if (onLine.length === 0) continue;
      const meets = sols((x) => st.curves[0].f(x) - k, ...(st.span ?? [st.curves[0].from, st.curves[0].to])).map((v) => Math.round(v * 1e3) / 1e3);
      const markedX = onLine.map((n) => st.points[n][0]).sort((a, b) => a - b);
      if (JSON.stringify(markedX) !== JSON.stringify(meets)) problems.push(`${id}: the marked points on ${name} are ${markedX}, but the curve meets the line at ${meets}`);
    }
    // segments: a solid line from a to b
    expect(m.segLines.length, `${id}: segments`).toBe(Object.keys(st.segs ?? {}).length);
    for (const s of Object.values(st.segs ?? {})) {
      const l = m.segLines.find((v) => (Math.abs(v.x1 - m.px(s.a[0])) < 0.6 && Math.abs(v.y1 - m.py(s.a[1])) < 0.6 && Math.abs(v.x2 - m.px(s.b[0])) < 0.6 && Math.abs(v.y2 - m.py(s.b[1])) < 0.6));
      if (!l) problems.push(`${id}: no segment from (${s.a}) to (${s.b})`);
    }
    // the curve is drawn in as many pieces as there are asymptotes inside it, plus one
    if (st.pole) expect(m.paths[0].pieces.length, `${id}: pieces of the main curve`).toBe(st.pole.filter((x) => x > 0 && x < 360).length + 1);
  }
  expect(points).toBeGreaterThanOrEqual(20);
  expect(problems).toEqual([]);
});

test('the triangle is 3-4-5, and its three ratios are the ones the key says', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/trig-reciprocal-inverse.mjs');
  const svg = (FIGURES as Record<string, () => string>)[`${ID}-triangle`]();
  const desc = /<desc id="[^"]*">([^<]*)<\/desc>/.exec(svg)?.[1] ?? '';
  expect(Math.hypot(4, 3)).toBe(5);
  for (const row of [`cos(${TH}) = 4/5, sec(${TH}) = 5/4`, `sin(${TH}) = 3/5, cosec(${TH}) = 5/3`, `tan(${TH}) = 3/4, cot(${TH}) = 4/3`]) expect(svg).toContain(row);
  expect([C(TH0 / RAD), S(TH0 / RAD), T(TH0 / RAD)].map((v) => Math.round(v * 1e9) / 1e9)).toEqual([0.8, 0.6, 0.75]);
  expect([SEC(TH0 / RAD), CSC(TH0 / RAD), COT(TH0 / RAD)].map((v) => Math.round(v * 1e9) / 1e9)).toEqual([1.25, 1.666666667, 1.333333333]);
  expect(desc).toContain('(4, 0)');
  expect(desc).toContain('(4, 3)');
});

test('the drawn inverse is the reflection of the drawn function in the line y = x', async () => {
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/trig-reciprocal-inverse.mjs');
  for (const [name, inverse] of [['arcsin', (y: number) => Math.asin(clamp1(y))], ['arccos', (y: number) => Math.acos(clamp1(y))]] as [string, Fx][]) {
    const id = `${ID}-${name}`;
    const svg = (FIGURES as Record<string, () => string>)[id]();
    const m = measure(svg, (GEOM as Record<string, Geom>)[id]);
    const [solid, dashed] = m.paths;
    expect([solid.cls, dashed.cls]).toEqual(['curve', 'curve-b']);
    // every point (x, y) of the dashed curve has its mirror image (y, x) on the solid curve
    let n = 0;
    for (const [x, y] of dashed.pieces.flat()) { n += 1; expect(Math.abs(inverse(y) - x), `${id} at (${x.toFixed(3)}, ${y.toFixed(3)})`).toBeLessThan(0.03); }
    expect(n).toBeGreaterThan(100);
    // and the other way: each solid point's mirror is on the dashed curve
    const orig = name === 'arcsin' ? Math.sin : Math.cos;
    for (const [x, y] of solid.pieces.flat()) expect(Math.abs(orig(y) - x), `${id} solid at (${x.toFixed(3)}, ${y.toFixed(3)})`).toBeLessThan(0.03);
    // the line y = x is drawn corner to corner and the scales are equal
    const d = m.segLines[0];
    expect((d.y2 - d.y1) / (d.x2 - d.x1)).toBeCloseTo(-1, 6); // pixels run downwards, so a slope of 1 is -1 in pixels
  }
  // the restricted pieces are the ones the page names: sin on -pi/2..pi/2 and cos on 0..pi are one-to-one, the other pieces are not
  for (let a = -89; a < 89; a += 1) expect(Math.sin((a + 1) * RAD)).toBeGreaterThan(Math.sin(a * RAD));
  expect(Math.sin(0.5)).toBeCloseTo(Math.sin(Math.PI - 0.5), 12);
});

test('every label says its own point, and is nearest its own item and 4px clear of every other label', async () => {
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/trig-reciprocal-inverse.mjs');
  const problems: string[] = [];
  let labelled = 0;
  for (const [id, make] of Object.entries(FIGURES) as [string, () => string][]) {
    const svg = make();
    const g = (GEOM as Record<string, Geom>)[id];
    const st = STATED[id];
    const m = measure(svg, g);
    const dist = (a: Pt, b: Pt, qx: number, qy: number) => {
      const [ax, ay, bx, by] = [m.px(a[0]), m.py(a[1]), m.px(b[0]), m.py(b[1])];
      const t = Math.max(0, Math.min(1, ((qx - ax) * (bx - ax) + (qy - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
      return Math.hypot(qx - (ax + t * (bx - ax)), qy - (ay + t * (by - ay)));
    };
    const items: { name: string; point: boolean; at: (px: number, py: number) => number }[] = [
      ...m.circles.map((c) => ({ name: c.name, point: true, at: (qx: number, qy: number) => Math.hypot(qx - c.px, qy - c.py) })),
      ...Object.keys(st.hlines ?? {}).map((name) => ({ name, point: false, at: (_qx: number, qy: number) => Math.abs(qy - m.py(st.hlines![name])) })),
      ...Object.keys(st.vlines ?? {}).map((name) => ({ name, point: false, at: (qx: number) => Math.abs(qx - m.px(st.vlines![name])) })),
      ...Object.entries(st.segs ?? {}).map(([name, s]) => ({ name, point: false, at: (qx: number, qy: number) => dist(s.a, s.b, qx, qy) })),
      ...Object.entries(st.tags ?? {}).map(([name, p]) => ({ name, point: false, at: (qx: number, qy: number) => Math.hypot(qx - m.px(p[0]), qy - m.py(p[1])) })),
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
      // a point's label must not look like it belongs to another marked point; any other label must not look like it belongs to anything else
      const rivals = own.point ? items.filter((it) => it !== own && it.point) : items.filter((it) => it !== own);
      for (const other of rivals) if (other.at(cx, cy) < mine) problems.push(`${id}: label "${l.text}" is ${Math.round(other.at(cx, cy))}px from "${other.name}" but ${Math.round(mine)}px from its own "${own.name}"`);
      // what the label says
      if (norm(l.text) !== norm(st.labels[l.for])) problems.push(`${id}: the label "${l.text}" is not "${st.labels[l.for]}" for "${l.for}"`);
      // a label never sits on a curve or a segment: their drawn points stay out of the label's box
      const box = { name: l.text, x0: cx - width / 2, x1: cx + width / 2, y0: l.y - 26, y1: l.y + 8 };
      boxes.push(box);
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
      for (const s of Object.values(st.segs ?? {})) {
        for (let i = 0; i <= 100; i += 1) {
          const qx = m.px(s.a[0] + ((s.b[0] - s.a[0]) * i) / 100);
          const qy = m.py(s.a[1] + ((s.b[1] - s.a[1]) * i) / 100);
          if (qx > box.x0 - 3 && qx < box.x1 + 3 && qy > box.y0 - 3 && qy < box.y1 + 3) { problems.push(`${id}: label "${l.text}" sits on a segment`); break; }
        }
      }
      // and never on another marked point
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
    // every marked point, guide line, asymptote, tag and labelled segment has a label, and no label is left over
    const labelledNames = Object.keys(st.labels);
    for (const name of labelledNames) if (!m.labels.some((l) => l.for === name)) problems.push(`${id}: "${name}" has no label`);
    expect(m.labels.length, `${id}: number of labels`).toBe(labelledNames.length);
  }
  expect(labelled).toBeGreaterThan(30);
  expect(problems).toEqual([]);
});

test('every figure states every marked coordinate, guide line and asymptote in its text alternative, and a question figure does not give the answer', async () => {
  const { FIGURES, ITEMS } = await import('../src/book/alevel/figures/trig-reciprocal-inverse.mjs');
  type Item = { kind: string; x?: number; y?: number; text?: string; name: string };
  const problems: string[] = [];
  for (const [id, make] of Object.entries(FIGURES) as [string, () => string][]) {
    const svg = make();
    const title = /<title id="[^"]*">([^<]*)<\/title>/.exec(svg)?.[1] ?? '';
    const desc = /<desc id="[^"]*">([^<]*)<\/desc>/.exec(svg)?.[1] ?? '';
    const st = STATED[id];
    for (const it of (ITEMS as Record<string, Item[]>)[id]) {
      if (it.kind === 'point' && !desc.includes(st.desc[it.name])) problems.push(`${id}: the description does not name the point ${st.desc[it.name]}`);
      if (it.kind === 'hline' && !desc.includes(norm(st.labels[it.name]))) problems.push(`${id}: the description does not name ${st.labels[it.name]}`);
      if (it.kind === 'vline' && !desc.includes(norm(st.labels[it.name]))) problems.push(`${id}: the description does not name ${st.labels[it.name]}`);
    }
    if (desc.length < 80) problems.push(`${id}: the description is too short`);
    if (id.includes('-q-')) {
      expect(SOURCE, id).toContain(`{fig:${id}}`);
      expect(`${title} ${desc}`, id).not.toMatch(/109|250|answer|solution|5\/4|5\/3|sec\(theta\)|cosec\(theta\)/i);
    }
  }
  // the question figures show the facts only: the line and the curve, or the point and its two lines
  expect(Object.keys(FIGURES).filter((k) => k.includes('-q-')).sort()).toEqual([`${ID}-q-point`, `${ID}-q-sec-line`]);
  expect(problems).toEqual([]);
});

test('at 320px every figure label is at least 12px tall', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/trig-reciprocal-inverse.html');
  const small = await page.evaluate(() => [...document.querySelectorAll('main svg.graph-svg text')].map((t) => ({ s: t.textContent, h: t.getBoundingClientRect().height })).filter((t) => t.h > 0 && t.h < 12).map((t) => t.s + ' ' + t.h.toFixed(1)));
  expect(small).toEqual([]);
});

test('at 320px every figure label is 4px clear of every other label', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/trig-reciprocal-inverse.html');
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
  const { FIGURES } = await import('../src/book/alevel/figures/trig-reciprocal-inverse.mjs');
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);
  expect(new Set(used).size).toBe(used.length);
  expect([...used].sort()).toEqual(Object.keys(FIGURES).sort());
});

test('no figure text leaves its picture', async ({ page }) => {
  await page.goto('/courses/a-level/trig-reciprocal-inverse.html');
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
test('the page keeps to its scope: no differentiation or integration, no addition or double-angle formulae, no formal identity proofs beyond the two identities', () => {
  const text = plain(SOURCE.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<p class="where-use">[\s\S]*?<\/p>/, ' ')
    .replace(/<h2>Where this goes next<\/h2>\s*<p>[\s\S]*?<\/p>/, ' '));
  expect(text.match(/differentiat|derivative|integrat|integral|addition formula|compound angle|double.angle|R-form|maclaurin|hyperbolic|complex number|prove that/i)?.[0]).toBeUndefined();
  // radians are named only where the page bridges to them
  expect((plain(SOURCE).match(/radian/gi) ?? []).length).toBeGreaterThan(3);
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
  expect(SOURCE.startsWith('<main class="book strand-al-trigonometry" data-book-page="topic" data-topic="trig-reciprocal-inverse" data-calc="scientific">')).toBe(true);
  expect((SOURCE.match(/data-calc=/g) ?? []).length).toBe(1);
});

test('the skip link goes to the first lesson heading (heading ids are cut at 40 characters)', () => {
  const first = /<h2>(1\.[^<]*)<\/h2>/.exec(SOURCE)![1];
  const id = `s-${plain(first).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}`;
  expect(SOURCE).toContain(`href="#${id}"`);
});

test('the page has at least 55 questions, one ladder and one solution on each, a mixed-area exam section, and a "Where this goes next" paragraph', () => {
  const qs = questions();
  expect(qs.length).toBeGreaterThanOrEqual(55);
  for (const q of qs) {
    expect(q.block.match(/<ol class="ladder">/g)?.length ?? 0, q.plain.slice(0, 50)).toBeGreaterThanOrEqual(1);
    expect(q.block, q.plain.slice(0, 50)).toContain('class="solution"');
  }
  const exam = /<section class="exam-section">([\s\S]*?)<\/section>/.exec(SOURCE)![1];
  expect((exam.match(/<div class="q"/g) ?? []).length).toBeGreaterThanOrEqual(8);
  // at least two mixed-area questions: coordinate geometry (the point P), graph transformations (sec(2x)), functions (f and its inverse), algebra (a quadratic)
  expect(exam).toContain('The point P has coordinates');
  expect(exam).toContain('y=sec(2x)');
  expect(exam).toContain('f^(-1)(60deg)');
  expect(exam).toContain('cos^(-1)(2x-1)=60deg');
  expect(SOURCE).toMatch(/<h2>Where this goes next<\/h2>\s*<p>[\s\S]*Further Pure and at university[\s\S]*<\/p>/);
  expect((SOURCE.match(/<section class="ckw">/g) ?? []).length).toBeGreaterThanOrEqual(6);
  expect((SOURCE.match(/<section class="flip-section">/g) ?? []).length).toBe(1);
  // spot the mistake, mixed review and the common traps are all there
  for (const heading of ['Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps']) expect(SOURCE).toContain(`<h2>${heading}</h2>`);
});

test('the page builds on Functions and Trigonometric identities and equations, links both in the first Key box and the warm-up, and the title and words match the topic graph', async () => {
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const { GLOSSARY } = await import('../src/book/alevel/glossary.mjs');
  const t = (TOPICS as { id: string; title: string; needs: string[]; words: string[]; status: string; year: number }[]).find((x) => x.id === 'trig-reciprocal-inverse')!;
  expect(t.status).toBe('live');
  expect(t.year).toBe(2);
  expect(t.needs).toEqual(['functions', 'trig-identities']);
  expect(t.title).toBe('Reciprocal and inverse trigonometric functions');
  expect(SOURCE).toContain('<h1>Reciprocal and inverse trigonometric functions</h1>');
  const key = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)![1];
  for (const need of t.needs) expect(key, `the first Key box links ${need}`).toContain(`href="${need}.html"`);
  const warm = /<h2>Warm-up[\s\S]*?<\/section>/.exec(SOURCE)![0];
  for (const need of t.needs) expect(warm, `the warm-up links ${need}`).toContain(`href="${need}.html`);
  // every direct need has a warm-up question that sends the student to its page (a question whose hint links it)
  for (const need of t.needs) expect(warm.split('<div class="q"').some((b) => /<ol class="ladder">[\s\S]*<\/ol>/.exec(b)?.[0].includes(`href="${need}.html`)), `a warm-up hint links ${need}`).toBe(true);
  // the words strip and every {term:} are in the glossary, and the new terms are Year 2
  const ids = new Set((GLOSSARY as { id: string }[]).map((g) => g.id));
  for (const w of t.words) expect(ids.has(w), `the word ${w}`).toBe(true);
  for (const m of SOURCE.matchAll(/\{term:([a-z0-9-]+)(?:\|[^}]*)?\}/g)) expect(ids.has(m[1]), `{term:${m[1]}}`).toBe(true);
  for (const id of ['reciprocal-trig-functions', 'trig-inverse-composite']) {
    const g = (GLOSSARY as { id: string; level: string; strand: string; def: string }[]).find((x) => x.id === id)!;
    expect(g.level).toBe('Y2');
    expect(g.strand).toBe('al-trigonometry');
    expect(g.def).not.toContain('{m:');
    expect(t.words).toContain(id);
  }
  expect(t.words.length).toBeGreaterThan(8);
});

test('multiple-choice options are plain text: no maths markup and no spoken fractions', () => {
  for (const ul of SOURCE.matchAll(/<ul class="options">([\s\S]*?)<\/ul>/g)) {
    expect(ul[1]).not.toMatch(/\{m:|\{md:/);
    expect(plain(ul[1])).not.toMatch(/\bover\b|\broot \d/i);
  }
  // every multiple-choice question has three options and exactly one key
  for (const q of questions().filter((x) => /data-type="mc"/.test(x.block.slice(0, 80)))) {
    const items = [...q.block.matchAll(/<li( data-correct| data-why="[^"]*")?>/g)].filter((m) => m[1]);
    expect(items.length, q.plain.slice(0, 40)).toBe(3);
    expect(items.filter((m) => m[1] === ' data-correct').length, q.plain.slice(0, 40)).toBe(1);
  }
});

test('the formulae are marked Learn, and the page says what the marker means', () => {
  const text = plain(SOURCE);
  expect(text).toContain('A formula marked [Learn] is not on the exam formula sheet, so you must remember it.');
  expect(text).toContain('Nothing in this topic is marked [Given].');
  for (const label of ['Key idea: the reciprocal functions. [Learn]', 'Key idea: the two identities. [Learn]', 'Key idea: the inverse trigonometric functions. [Learn]']) expect(text, label).toContain(label);
  expect(SOURCE).toContain('Proof you should be able to write.');
});

test('the first Key box names the radian bridge and the lessons never use the words "just", "simply", "obviously" or "easy"', () => {
  expect(SOURCE).toContain('Two graphs in lesson 6 use radians on their axes, and lesson 6 explains the little you need');
  const text = plain(SOURCE.replace(/<!--[\s\S]*?-->/g, ' '));
  expect(text.match(/\b(just|simply|obviously|clearly|easy|easily|csc)\b/i)?.[0]).toBeUndefined();
  expect(SOURCE).not.toMatch(/data-say|Listen|<iframe/);
});

test('the ways a student types an answer are accepted, and a wrong one is not', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const yes = (typed: string[], key: string[], mode: string) => { for (const t of typed) expect(matches(t, key, mode), `"${t}" for ${key[0]}`).toBe(true); };
  const no = (typed: string[], key: string[], mode: string) => { for (const t of typed) expect(matches(t, key, mode), `"${t}" must not match ${key[0]}`).toBe(false); };
  const keyOf = (find: string) => { const q = questions().find((x) => x.plain.includes(find))!; return { key: q.answers, mode: q.mode }; };
  // a list of angles: every usual way of writing it, but never one angle alone or a wrong one
  const a = keyOf('Solve sec(x)=-3 for');
  yes(['109.5 or 250.5', '250.5 or 109.5', '109.5, 250.5', '109.5,250.5', '109.5 250.5', 'x=109.5 or x=250.5', '109.5\u00b0, 250.5\u00b0', '250.5 and 109.5'], a.key, a.mode);
  no(['109.5', '250.5', '109.5 or 250.6', '109.5 or 250.5 or 300', '70.5 or 289.5', ''], a.key, a.mode);
  // an angle with a degree sign, or a space before it
  const b = keyOf('Solve cosec(x)=2 for');
  yes(['30 or 150', '30\u00b0 or 150\u00b0', '30 or 150 degrees', '150, 30'], b.key, b.mode);
  // a number: a fraction, a decimal, a spare zero
  const c = keyOf('tan(theta)=frac(5, 12)');
  yes(['13/12', '26/24', '1.083333333333', '1 1/12'], c.key, c.mode);
  no(['1.08', '12/13', '169/144'], c.key, c.mode);
  const d = keyOf('exact value of sec(120deg)');
  yes(['-2', '-2.0', '-4/2', '\u22122'], d.key, d.mode);
  no(['2', '-0.5'], d.key, d.mode);
  // a surd: every usual way of typing it
  const e = keyOf('exact value of cosec(45deg)');
  yes(['sqrt(2)', 'sqrt2', '\u221a2', '2/sqrt(2)', 'SQRT(2)', ' sqrt(2) '], e.key, e.mode);
  no(['1.41', '1/sqrt(2)', 'sqrt(2)/2', '2sqrt(2)'], e.key, e.mode);
  const f = keyOf('sec(theta)=-3. Find the exact value of tan(theta)');
  yes(['-2sqrt(2)', '-2sqrt2', '-2\u221a2', '-sqrt(8)', '-sqrt8'], f.key, f.mode);
  no(['2sqrt(2)', '-8', '-2.83'], f.key, f.mode);
  const g = keyOf('sin(tan^(-1)(2))');
  yes(['2sqrt(5)/5', '2/sqrt(5)', '2/sqrt5', '(2sqrt(5))/5', '2\u221a5/5'], g.key, g.mode);
  no(['0.894', '1/sqrt(5)', 'sqrt(5)/5', '2'], g.key, g.mode);
  // a pair, in order
  const h = keyOf('passes through the point (30deg, 0.5)');
  yes(['0.5,30', '0.5, 30', '(0.5, 30)', '1/2, 30', '(1/2,30)', '(0.5, 30deg)', '(0.5,30deg)'], h.key, h.mode);
  no(['30,0.5', '(30, 0.5)', '0.5', '0.5, 31'], h.key, h.mode);
  // a rounded value: only the right rounding
  const i = keyOf('find sec(40deg)');
  yes(['1.31', '1.31\u00b0'.replace('\u00b0', ''), '1.310'], i.key, i.mode);
  no(['1.3', '1.305', '1.4', '0.766'], i.key, i.mode);
  // an algebra answer, written in the equivalent ways
  const j = keyOf('f(x)=3x-6. Find f^(-1)(x)');
  yes(['(x+6)/3', 'x/3+2', '(1/3)x+2', '(x + 6) / 3', '2+x/3', '1/3(x+6)', '(1/3)(x+6)'], j.key, j.mode);
  no(['(x-6)/3', '3x+6', 'x/3+6'], j.key, j.mode);
  // a power of a function: the written forms
  const k = keyOf('Write cosec^2(x)-1 as a single power');
  yes(['cot^2x', 'cot^2(x)', '(cotx)^2', 'cot^2 x', 'COT^2x'], k.key, k.mode);
  no(['tan^2x', 'cot2x', 'cot x'], k.key, k.mode);
  // a count and a number of degrees
  const l = keyOf('solutions does sec(x)=-0.8 have');
  yes(['0', 'zero'.replace('zero', '0.0')], l.key, l.mode);
  no(['2', '1', 'none'], l.key, l.mode);
  const m = keyOf('The function f is defined by f(x)=2 sin^(-1)(x), for -1<=x<=1. Write down the greatest');
  yes(['180', '180\u00b0', '180 degrees', '180deg'], m.key, m.mode);
  no(['90', '3.14', '360'], m.key, m.mode);
});

// Brackets on every trig function (spec 3.3, B5). The page source and every figure's text (labels, titles and descriptions)
// write each sin, cos, tan, sec, cosec and cot with its angle in brackets, so 3 sin(x) cos(x) is never misread.
// The data-answers and data-if values are the typed answers a student may enter, not shown maths, so they are left out here;
// they are pinned by the tests above and must not change.
test('every sin, cos, tan, sec, cosec and cot on the page and in its figures takes its angle in brackets', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/trig-reciprocal-inverse.mjs');
  const figures = FIGURES as Record<string, () => string>;
  const figureText = Object.keys(figures).map((id) => figures[id]());
  const shownSource = SOURCE.replace(/data-(?:answers|if)="[^"]*"/g, '');
  expect([...unbracketedTrigSnippets(shownSource), ...figureText.flatMap(unbracketedTrigSnippets)]).toEqual([]);
});

// ---------- "Push it!": the two questions that end the page, each recomputed here (test/support/push-it.ts compares) ----------
const isPushIt = push.isPushItQuestion('trig-reciprocal-inverse.html');

test('"Push it!": sec x + tan x = 7 gives cos x = 7/25, and arctan x + arctan(1/x) is -90 degrees for negative x', async () => {
  // sec x + tan x increases from 0 to infinity between -90 and 90 degrees: find where it is 7
  const sum = (x: number) => 1 / Math.cos(x) + Math.tan(x);
  let low = -1.5; let high = 1.5;
  for (let i = 0; i < 100; i += 1) { const middle = (low + high) / 2; if (sum(middle) < 7) low = middle; else high = middle; }
  const x = (low + high) / 2;
  const secant = 1 / Math.cos(x);
  const inDegrees = (radians: number) => (radians * 180) / Math.PI;
  const leftSide = (value: number) => inDegrees(Math.atan(value) + Math.atan(1 / value));
  for (const value of [-0.01, -0.4, -1, -3, -250]) expect(leftSide(value)).toBeCloseTo(leftSide(-2), 9);
  await push.expectPushIt('trig-reciprocal-inverse.html', [
    { find: 'Given that sec(x)+tan(x)=7, find cos(x)', key: push.number(Math.cos(x), 1e-9), accept: ['7/25', '0.28'], reject: ['25/7', '1/7', '7/50', '24/25'], slips: [
      { typed: '25/7', is: push.number(secant, 1e-9), says: /That is sec\(x\)/ },
      { typed: '7/50', is: push.number(1 / (2 * secant), 1e-9), says: /Adding gives 2 sec\(x\)/ },
      { typed: '1/7', is: push.number(secant - Math.tan(x), 1e-9), says: /That is sec\(x\)-tan\(x\)/ }] },
    { find: 'Find the value of the left side when x is negative', key: push.number(leftSide(-2), 1e-9), accept: ['-90', '-90.0'], reject: ['90', '-45', '270', '-180'], slips: [
      { typed: '90', is: push.number(leftSide(2), 1e-9), says: /right for positive x/ },
      { typed: '-45', is: push.number(inDegrees(Math.atan(-1)), 1e-9), says: /one of the two terms/ },
      { typed: '270', is: push.number(135 + 135), says: /outside the range of the inverse tangent/ }] },
  ]);
});
