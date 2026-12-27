import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { unbracketedTrigSnippets } from './support/trig-brackets';
import * as push from './support/push-it';

const ROOT = join(__dirname, '..');
const SOURCE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'curve-sketching.html'), 'utf8');
const PI = Math.PI;
const RAD = PI / 180;
const E = Math.E;
const close = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

/** The numerical derivative of f at x (central difference). */
const D = (f: (x: number) => number, x: number, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
function sf(v: number, n = 3): number {
  const d = n - 1 - Math.floor(Math.log10(Math.abs(v)));
  const x = v * 10 ** d;
  if (Math.abs(x - Math.floor(x) - 0.5) < 0.02) throw new Error(`${v} is too close to a rounding boundary at ${n} significant figures`);
  return Math.round(x) / 10 ** d + 0;
}
/** Every solution of f(x) = 0 on [lo, hi] by scanning for a sign change. */
function sols(f: (x: number) => number, lo: number, hi: number): number[] {
  const out: number[] = [];
  const n = 200000;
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

// ---------- reading the page ----------
const ENTITIES: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"', minus: '-', ldquo: '"', rdquo: '"', rsquo: "'", nbsp: ' ', times: '*', divide: '/', sup2: '^2', hellip: '...', middot: '.', deg: '\u00b0', le: '<=', ge: '>=', pi: '\u03c0', radic: '\u221a', theta: '\u03b8', frac12: '\u00bd', plusmn: '\u00b1', prime: "'", alpha: '\u03b1' };
const decode = (t: string) => t.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&([a-z0-9]+);/gi, (m, n) => ENTITIES[n] ?? m);
const plain = (h: string) => decode(h.replace(/\{m:([^}]*)\}/g, (_, t: string) => t.replace(/</g, '&lt;')).replace(/<[^>]+>/g, '').replace(/\{m:/g, '').replace(/\}/g, '')).replace(/\s+/g, ' ').trim();

/** The number a typed form stands for: 5pi/6, 4sqrt(3), -3sqrt3/2, ln(7/2), 25ln5, 3ln2, e^5, 0.927. */
function one(s: string): number {
  let e = s.replace(/\s+/g, '').replace(/^[a-z]+=/, '');
  e = e.replace(/root(\d+)/g, 'sqrt($1)').replace(/\u221a(\d+)/g, 'sqrt($1)').replace(/\u03c0/g, 'pi').replace(/sqrt(\d+)/g, 'sqrt($1)');
  e = e.replace(/(\d|\))(pi|sqrt|ln|e(?![a-z]))/g, '$1*$2').replace(/\)\(/g, ')*(').replace(/(\d)\(/g, '$1*(');
  e = e.replace(/ln(\d+\.?\d*)/g, 'ln($1)').replace(/ln/g, 'Math.log').replace(/sqrt/g, 'Math.sqrt').replace(/pi/g, 'Math.PI').replace(/(?<![a-z.])e(?![a-z])/g, 'Math.E').replace(/\^/g, '**');
  if (!/^[\d.+\-*/()]*$/.test(e.replace(/Math\.(sqrt|PI|log|E)/g, ''))) throw new Error(`cannot read "${s}" as a number (${e})`);
  return new Function(`return (${e});`)() as number;
}
const val = (raw: string): number[] => decode(raw).toLowerCase().split(/\s*(?:,|\bor\b|\band\b)\s*/).filter(Boolean).map(one).sort((a, b) => a - b);
const sameList = (a: number[], b: number[], tol = 1e-9) => a.length === b.length && a.every((v, i) => close(v, b[i], tol));
const list = (x: number | number[]) => (Array.isArray(x) ? [...x] : [x]).sort((a, b) => a - b);


const sec = (x: number) => 1 / Math.cos(x);
const cosec = (x: number) => 1 / Math.sin(x);
const cot = (x: number) => 1 / Math.tan(x);
const ln = Math.log;

/** The value at x of a typed expression such as 6e^(2x)+4/x, 3sec^2(5x), -4cosec^2(4x). The letters y and u stand for x too. */
function ev(src: string, x: number): number {
  const s = decode(src).toLowerCase().replace(/\s+/g, '').replace(/^(y|dy\/dx)=/, '').replace(/\u03c0/g, 'pi').replace(/\u00bd/g, '(1/2)').replace(/[yu]/g, 'x');
  let i = 0;
  const peek = () => s[i];
  const FN: Record<string, (v: number) => number> = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sec, cosec, cot, ln: Math.log };
  const num = (): number => { const m = /^\d*\.?\d+/.exec(s.slice(i)); if (!m) throw new Error(`cannot read "${src}" at ${i}`); i += m[0].length; return Number(m[0]); };
  const expo = (): number => {
    if (peek() === '(') { i += 1; const v = expr(); i += 1; return v; }
    if (peek() === '-') { i += 1; return -expo(); }
    return /[d.]/.test(peek() ?? '') ? num() : primary();
  };
  const primary = (): number => {
    if (peek() === '(') { i += 1; const v = expr(); if (peek() !== ')') throw new Error(`bracket in "${src}"`); i += 1; return v; }
    if (/[\d.]/.test(peek() ?? '')) return num();
    const m = /^(cosec|cos|cot|sin|tan|sec|ln|pi|sqrt|x|e|c)/.exec(s.slice(i));
    if (!m) throw new Error(`cannot read "${src}" at ${i}`);
    i += m[0].length;
    if (m[0] === 'x') return x;
    if (m[0] === 'e') return E;
    if (m[0] === 'c') return 0;
    if (m[0] === 'pi') return PI;
    let p = 1;
    if (peek() === '^') { i += 1; p = expo(); }
    let arg: number;
    if (peek() === '(') { i += 1; arg = expr(); i += 1; } else {
      const a = /^\d*\.?\d*x?/.exec(s.slice(i))![0];
      if (!a) throw new Error(`no argument in "${src}"`);
      i += a.length;
      arg = a === 'x' ? x : a.endsWith('x') ? Number(a.slice(0, -1) || 1) * x : Number(a);
    }
    return m[0] === 'sqrt' ? Math.sqrt(arg) ** p : FN[m[0]](arg) ** p;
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
type Wrong = { values: string[]; text: string; claimed: boolean };
type Question = { plain: string; mode: string; answers: string[]; wrongs: Wrong[]; hints: string[]; block: string; solution: string };
function questions(): Question[] {
  return SOURCE.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"')).map((block) => {
    const attrs = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
    const answers = decode(/data-answers="([^"]*)"/.exec(attrs)?.[1] ?? '').split(';').map((x) => x.trim()).filter(Boolean);
    const wrongList = /<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '';
    const wrongs = [...wrongList.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ values: decode(m[1]).split(';').map((x) => x.trim()).filter(Boolean), text: m[2], claimed: false }));
    const hints = [...(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1]));
    return { plain: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''), mode: /data-mode="([^"]*)"/.exec(attrs)?.[1] ?? 'value', answers, wrongs, hints, block, solution: plain(/<div class="solution">([\s\S]*?)<\/div>/.exec(block)?.[1] ?? '') };
  });
}
const XS = [0.4, 0.9, 1.3, 1.9];
// ---------- the key of every typed question ----------
type Slip = { typed: string; calc: number | number[]; says: RegExp; form?: boolean };
type ESlip = { typed: string; g: (x: number) => number; says: RegExp };
type NCheck = { find: string; answer: number | number[]; slips?: Slip[]; tol?: number };
type ECheck = { find: string; f: (x: number) => number; xs?: number[]; slips?: ESlip[]; decimals?: string[] };


// Checks for the Convexity and points of inflection page that a general test cannot make:
//   - every typed key is RECOMPUTED here from the question's own curve: a function key is compared, at several values of x, with a
//     numerical second derivative of the curve in the question; a number is found by differentiating numerically, by scanning for a
//     change of sign, or by evaluating the formula the question asks for; nothing is retyped from the page;
//   - every wrong-answer value is recomputed from the slip its message names, and the message is checked for that slip;
//   - every multiple-choice key is decided from the maths, and every blank in a "Now you finish it" box is recomputed;
//   - every curve, point and unknown the lessons state is checked against the numbers;
//   - every drawn curve and tangent is read back from the SVG, every marked point and label is where the page says, and labels keep clear;
//   - the ways a student types an answer go through the real answer checker.

/** The second derivative of f at x (five-point stencil, so the error is tiny). */
const D2 = (f: (x: number) => number, x: number, h = 1e-2) => (-f(x + 2 * h) + 16 * f(x + h) - 30 * f(x) + 16 * f(x - h) - f(x - 2 * h)) / (12 * h * h);
/** The x in [lo, hi] where |f'(x)| is least: finds a double root, which has no change of sign. */
function touch(f: (x: number) => number, lo: number, hi: number): number {
  let best = lo;
  let least = Infinity;
  for (let i = 0; i <= 400000; i += 1) {
    const x = lo + ((hi - lo) * i) / 400000;
    const v = Math.abs(D(f, x));
    if (v < least) { least = v; best = x; }
  }
  return best;
}
/** The value of a in [lo, hi] where g(a) = 0, by bisection (g changes sign once). */
function bisect(g: (a: number) => number, lo: number, hi: number): number {
  let a = lo;
  let b = hi;
  for (let i = 0; i < 80; i += 1) { const m = (a + b) / 2; if (Math.sign(g(m)) === Math.sign(g(a))) a = m; else b = m; }
  return (a + b) / 2;
}
const second = (f: (x: number) => number) => (x: number) => D2(f, x);
const first = (f: (x: number) => number) => (x: number) => D(f, x);

const ex = Math.exp;
const sinx = Math.sin;
const cubicA = (x: number) => x ** 3 - 3 * x;
// the curves the questions are about
const fWarm = (x: number) => x ** 3 - 6 * x ** 2 + 2 * x;
const fXexp = (x: number) => x * ex(-x);
const fQ12 = (x: number) => x ** 4 - 3 * x ** 2 + 2 * x;
const fConv = (x: number) => 2 * x ** 3 - 9 * x ** 2 + 5;
const fInfl1 = (x: number) => 2 * x ** 3 - 12 * x ** 2 + 7;
const fInfl2 = (x: number) => x ** 3 - 3 * x ** 2 + 5 * x;
const fMin = (x: number) => x ** 4 - 8 * x ** 3;
const fTouch = (x: number) => x ** 3 - 6 * x ** 2 + 12 * x + 1;
const fMax = (x: number) => x ** 3 - 3 * x + 2;
const fQuart = (x: number) => x ** 4 - 2 * x ** 3;
const fHalf = (x: number) => x * ex(-x / 2);
const fLn = (x: number) => x - 2 * Math.log(x);
const fSin2 = (x: number) => sinx(2 * x);
const fFive = (x: number) => x ** 5 - 5 * x ** 4;
const fLn4 = (x: number) => Math.log(x * x + 4);
const fCub11 = (x: number) => x ** 3 - 6 * x ** 2 + 11 * x;
const cExp = (x: number) => (x * x - 3) * ex(-x);
const cWavy = (x: number) => x - 2 * sinx(x);
const lnSq = (x: number) => Math.log(x) / (x * x);
const fF = (p: number, q: number) => (x: number) => x ** 3 + p * x ** 2 + q * x + 2;


const pFlip = bisect((a) => D2((x) => x ** 3 + a * x ** 2 + 5 * x, 4), -40, 40);
const pFlip2 = bisect((p) => D2((x) => x ** 3 + p * x ** 2, 1), -10, 10);
const qFlip2 = bisect((q) => D((x) => x ** 3 + pFlip2 * x ** 2 + q * x, 3), -40, 40);
const pExam = bisect((p) => D2(fF(p, 0), -1), -20, 20);
const qExam = bisect((q) => D(fF(pExam, q), -1) + 15, -60, 60);
const minX = sols(first(fMin), 1, 9).find((x) => D2(fMin, x) > 0)!;
const maxX = sols(first(fMax), -3, 3).find((x) => D2(fMax, x) < 0)!;
const lnMin = sols(first(fLn), 0.5, 5)[0];
const exam1b = sols(second(cExp), 0.5, 8)[0];
const exam1c = sols(first(cExp), -3, 0.5)[0];
const exam3a = sols(first(lnSq), 0.5, 5)[0];
const exam3c = sols(second(lnSq), 0.5, 10)[0];
const exam4c = sols(first(fF(pExam, qExam)), 0.1, 5)[0];

const ECHECKS: ECheck[] = [
  { find: 'y=x^4-3x^2+2x', f: second(fQ12), slips: [{ typed: '4x^3-6x+2', g: first(fQ12), says: /first derivative only/ }, { typed: '12x^2-6x', g: (x) => 12 * x * x - 6 * x, says: /left the term -6x/ }] },
  { find: 'with equation y=(x^2-3)e^(-x)', f: second(cExp), slips: [{ typed: '(-x^2+2x+3)e^(-x)', g: first(cExp), says: /first derivative/ }, { typed: '(2-2x)e^(-x)', g: (x) => (2 - 2 * x) * ex(-x), says: /second term/ }] },
  { find: 'with equation y=x-2 sin(x)', f: second(cWavy), slips: [{ typed: '1-2cos(x)', g: first(cWavy), says: /first derivative/ }, { typed: '-2sin(x)', g: (x) => -2 * sinx(x), says: /lost a minus sign/ }] },
];

const NCHECKS: NCheck[] = [
  { find: 'y=x^3-6x^2+2x', answer: D2(fWarm, 1), tol: 1e-5, slips: [{ typed: '-7', calc: D(fWarm, 1), says: /first derivative/ }, { typed: '-12', calc: D2(fWarm, 0), says: /x=0 instead of x=1/ }] },
  { find: 'stationary point of y=x e^(-x)', answer: sols(first(fXexp), -3, 4), slips: [{ typed: '-1', calc: -1, says: /lost a minus sign/ }, { typed: '0', calc: 0, says: /solved y=0/ }] },
  { find: 'Solve x^3-3x^2=0', answer: [0, 3], slips: [{ typed: '3', calc: 3, says: /found one solution/ }] },
  { find: 'y=2x^3-9x^2+5', answer: sols(second(fConv), -3, 5), tol: 1e-5, slips: [{ typed: '3', calc: sols(first(fConv), 1, 5)[0], says: /solved frac\(dy, dx\)=0/ }, { typed: '-3/2', calc: -1.5, says: /lost a sign/ }] },
  { find: 'y=2x^3-12x^2+7', answer: sols(second(fInfl1), -3, 6), tol: 1e-5, slips: [{ typed: '4', calc: sols(first(fInfl1), 1, 6)[0], says: /solved frac\(dy, dx\)=0/ }, { typed: '-2', calc: -2, says: /lost a sign/ }] },
  { find: 'y=x^3-3x^2+5x', answer: fInfl2(sols(second(fInfl2), -3, 5)[0]), tol: 1e-5, slips: [{ typed: '1', calc: sols(second(fInfl2), -3, 5)[0], says: /x-coordinate/ }, { typed: '2', calc: D(fInfl2, 1), says: /first derivative/ }] },
  { find: 'minimum point of y=x^4-8x^3', answer: fMin(minX), tol: 1e-5, slips: [{ typed: '6', calc: minX, says: /x-coordinate of the minimum/ }, { typed: '0', calc: fMin(0), says: /stationary point of inflection/ }] },
  { find: 'y=x^3-6x^2+12x+1', answer: fTouch(touch(fTouch, 0, 4)), tol: 1e-5, slips: [{ typed: '2', calc: touch(fTouch, 0, 4), says: /x-coordinate/ }, { typed: '1', calc: fTouch(0), says: /y-intercept/ }] },
  { find: 'maximum point of y=x^3-3x+2', answer: fMax(maxX), tol: 1e-5, slips: [{ typed: '0', calc: fMax(1), says: /minimum point/ }, { typed: '-1', calc: maxX, says: /x-coordinate of the maximum/ }] },
  { find: 'y=x^4-2x^3 has stationary', answer: sols(second(fQuart), -2, 3).filter((x) => Math.abs(D(fQuart, x)) > 1e-3), tol: 1e-5, slips: [{ typed: '0', calc: 0, says: /first derivative is 0 as well/ }, { typed: '3/2', calc: sols(first(fQuart), 0.5, 3)[0], says: /second derivative is 9/ }] },
  { find: 'y=x e^(-frac(x, 2))', answer: sols(second(fHalf), -2, 12), tol: 1e-5, slips: [{ typed: '2', calc: sols(first(fHalf), -2, 12)[0], says: /stationary point/ }, { typed: '-4', calc: -4, says: /lost a sign/ }] },
  { find: 'y=x-2 ln x', answer: sf(fLn(lnMin)), slips: [{ typed: '2', calc: lnMin, says: /x-coordinate of the minimum/ }, { typed: '1.31', calc: lnMin - Math.log(lnMin), says: /wrote 2 ln 2 as ln 2/ }] },
  { find: "f'(x)=x^2-6x+5", answer: sols(first((x) => x * x - 6 * x + 5), -2, 8), tol: 1e-5, slips: [{ typed: '1 or 5', calc: [1, 5], says: /stationary points/ }, { typed: '6', calc: 6, says: /forgot to divide by 2/ }] },
  { find: "f'(x)=x^3-3x^2", answer: sols(first((x) => x ** 3 - 3 * x ** 2), -2, 4), tol: 1e-5, slips: [{ typed: '0 or 3', calc: [0, 3], says: /stationary points/ }, { typed: '2', calc: 2, says: /found one solution/ }] },
  { find: 'y=x^3+a x^2+5x', answer: pFlip, tol: 1e-6, slips: [{ typed: '12', calc: 12, says: /lost a sign/ }, { typed: '-24', calc: -24, says: /did not divide by 2/ }] },
  { find: 'y=x^3+p x^2+q x has', answer: qFlip2, tol: 1e-6, slips: [{ typed: '9', calc: 9, says: /lost a sign/ }, { typed: '-3', calc: pFlip2, says: /value of p/ }] },
  { find: 'y=x^3-6x^2+11x', answer: D(fCub11, sols(second(fCub11), -3, 6)[0]), tol: 1e-5, slips: [{ typed: '2', calc: sols(second(fCub11), -3, 6)[0], says: /x-coordinate of the point of inflection/ }, { typed: '11', calc: D(fCub11, 0), says: /gradient at x=0/ }] },
  { find: 'y=sin(2x)', answer: sols(second(fSin2), 0.1, 3)[0], tol: 1e-5, slips: [{ typed: 'pi/4', calc: sols(first(fSin2), 0.1, 3)[0], says: /first derivative is 0/ }, { typed: 'pi', calc: PI, says: /value of 2x/ }] },
  { find: 'number of points of inflection of the curve y=x^5-5x^4', answer: sols(second(fFive), -5, 6).length, slips: [{ typed: '2', calc: 2, says: /counted both solutions/ }] },
  { find: 'y=ln(x^2+4)', answer: sols(second(fLn4), 0.1, 8)[0], tol: 1e-5, slips: [{ typed: '0', calc: 0, says: /first derivative is 0/ }, { typed: '4', calc: 4, says: /square roots of 4/ }] },
  { find: 'two points of inflection. Find the exact', answer: exam1b, tol: 1e-5, slips: [{ typed: '2-sqrt(5)', calc: 2 - Math.sqrt(5), says: /other solution/ }] },
  { find: 'minimum point to the left of the y-axis', answer: cExp(exam1c), tol: 1e-5, slips: [{ typed: '2e', calc: 2 * E, says: /lost a minus sign/ }, { typed: '-2/e', calc: -2 / E, says: /You put x=1 into/ }] },
  { find: 'one point of inflection, for 0<x<2 pi', answer: sols(second(cWavy), 0.5, 6)[0], tol: 1e-5, slips: [{ typed: '0', calc: 0, says: /end point/ }, { typed: 'pi/3', calc: sols(first(cWavy), 0.5, 3)[0], says: /first derivative is 0/ }] },
  { find: 'Find the gradient of the curve E', answer: D(cWavy, sols(second(cWavy), 0.5, 6)[0]), tol: 1e-5, slips: [{ typed: '-1', calc: -1, says: /You used cos\(pi\)=1/ }, { typed: '2', calc: 2, says: /left out the 1/ }] },
  { find: 'stationary point of D', answer: exam3a, tol: 1e-5, slips: [{ typed: 'e', calc: E, says: /as x=e\./ }, { typed: '1/2', calc: 0.5, says: /value of ln x/ }] },
  { find: 'Find its exact value at the stationary point', answer: D2(lnSq, exam3a), tol: 1e-4, slips: [{ typed: '2/e^2', calc: 2 / E ** 2, says: /lost a minus sign/ }, { typed: '-2/e', calc: -2 / E, says: /used x\^4=e\./ }] },
  { find: 'The curve D has one point of inflection', answer: exam3c, tol: 1e-5, slips: [{ typed: '5/6', calc: 5 / 6, says: /value of ln x/ }, { typed: 'e^(6/5)', calc: E ** 1.2, says: /upside down/ }] },
  { find: 'F has a point of inflection at x=-1', answer: pExam, tol: 1e-6, slips: [{ typed: '-3', calc: -3, says: /lost a sign/ }, { typed: '6', calc: 6, says: /did not divide by 2/ }] },
  { find: 'gradient of F at the point of inflection', answer: qExam, tol: 1e-6, slips: [{ typed: '-24', calc: -24, says: /used 2p x=\+6/ }, { typed: '-9', calc: -15 - 2 * pExam * -1, says: /left out the term 3x\^2/ }] },
  { find: 'stationary point of F for which x>0', answer: exam4c, tol: 1e-5, slips: [{ typed: '-1-sqrt(5)', calc: -1 - Math.sqrt(5), says: /other solution/ }] },
];
// the pair answer is checked on its own
const PAIR = 'y=x^3-6x^2-15x+2';

test('every typed key is recomputed, and every wrong-answer value is tied to the slip its message names', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const qs = questions();
  const problems: string[] = [];
  const checked = new Set<Question>();
  const find = (f: string) => { const found = qs.filter((q) => q.plain.includes(f)); if (found.length !== 1) problems.push(`"${f}" matches ${found.length} questions`); return found[0]; };
  for (const c of NCHECKS) {
    const q = find(c.find);
    if (!q) continue;
    checked.add(q);
    const want = list(c.answer);
    if (want.some((v) => !Number.isFinite(v))) problems.push(`${c.find}: the recomputed answer is not a number`);
    if (q.answers.length === 0) problems.push(`${c.find}: no key`);
    for (const k of q.answers) if (!sameList(val(k), want, c.tol ?? 1e-6)) problems.push(`${c.find}: key "${k}" is ${val(k)} but the recomputed answer is ${want}`);
    for (const s of c.slips ?? []) {
      const li = q.wrongs.find((w) => matches(s.typed, w.values, q.mode));
      if (!li) { problems.push(`${c.find}: no wrong-answer entry accepts the slip "${s.typed}"`); continue; }
      li.claimed = true;
      if (!s.says.test(plain(li.text))) problems.push(`${c.find}: the message for "${s.typed}" does not name the slip ${s.says}: ${plain(li.text).slice(0, 110)}`);
      if (matches(s.typed, q.answers, q.mode)) problems.push(`${c.find}: the slip "${s.typed}" is also a right answer`);
      if (!s.form && sameList(val(s.typed), want, 1e-3)) problems.push(`${c.find}: the slip "${s.typed}" has the same value as the key`);
      const calc = list(s.calc);
      if (!sameList(val(s.typed), calc, 0.006)) problems.push(`${c.find}: the slip "${s.typed}" is not what its working gives, ${calc}`);
      for (const v of li.values) if (!sameList(val(v), calc, 0.006)) problems.push(`${c.find}: "${v}" is listed with the slip but is not ${calc}`);
    }
    for (const w of q.wrongs) {
      if (w.claimed || !/That is the decimal value/.test(plain(w.text))) continue;
      w.claimed = true;
      if (!/exact/.test(q.plain)) problems.push(`${c.find}: a decimal slip on a question that does not ask for an exact answer`);
      for (const v of w.values) if (!sameList(val(v), want, 0.006)) problems.push(`${c.find}: the decimal "${v}" is not the value ${want}`);
    }
    for (const w of q.wrongs) if (!w.claimed) problems.push(`${c.find}: wrong-answer entry "${w.values.slice(0, 2).join(' | ')}" has no recomputed slip`);
  }
  for (const c of ECHECKS) {
    const q = find(c.find);
    if (!q) continue;
    checked.add(q);
    const xs = c.xs ?? XS;
    for (const k of q.answers) for (const x of xs) if (!close(ev(k, x), c.f(x), 1e-4)) problems.push(`${c.find}: key "${k}" is ${ev(k, x)} at x=${x}, expected ${c.f(x)}`);
    for (const s of c.slips ?? []) {
      const li = q.wrongs.find((w) => matches(s.typed, w.values, q.mode));
      if (!li) { problems.push(`${c.find}: no wrong-answer entry accepts the slip "${s.typed}"`); continue; }
      li.claimed = true;
      if (!s.says.test(plain(li.text))) problems.push(`${c.find}: the message for "${s.typed}" does not name the slip ${s.says}: ${plain(li.text).slice(0, 110)}`);
      if (matches(s.typed, q.answers, q.mode)) problems.push(`${c.find}: the slip "${s.typed}" is also a right answer`);
      for (const v of li.values) for (const x of xs) if (!close(ev(v, x), s.g(x), 1e-4)) problems.push(`${c.find}: "${v}" is listed with the slip but is not what its working gives at x=${x}`);
      if (!xs.some((x) => !close(ev(s.typed, x), c.f(x), 1e-4))) problems.push(`${c.find}: the slip "${s.typed}" equals the key`);
    }
    for (const w of q.wrongs) if (!w.claimed) problems.push(`${c.find}: wrong-answer entry "${w.values.slice(0, 2).join(' | ')}" has no recomputed slip`);
  }
  // the two "Push it!" questions are recomputed in their own test at the end of this file
  const typed = qs.filter((q) => q.answers.length > 0 && !q.plain.includes(PAIR) && !isPushIt(q.block));
  for (const q of typed) if (!checked.has(q)) problems.push(`no recomputed key for: ${q.plain.slice(0, 70)}`);
  expect(problems).toEqual([]);
  expect(NCHECKS.length + ECHECKS.length).toBe(typed.length);
  expect(qs.length).toBeGreaterThanOrEqual(30);
});

test('the pair answer of the point-of-inflection question is read through the checker', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const q = questions().find((x) => x.plain.includes(PAIR))!;
  const xi = sols(second((x) => x ** 3 - 6 * x ** 2 - 15 * x + 2), -5, 8)[0];
  const yi = xi ** 3 - 6 * xi ** 2 - 15 * xi + 2;
  expect([Math.round(xi), Math.round(yi)]).toEqual([2, -44]);
  const want = `${Math.round(xi)},${Math.round(yi)}`;
  for (const t of [`(${want})`, `(${Math.round(xi)}, ${Math.round(yi)})`, want, 'x=2, y=-44', '2 -44']) expect(matches(t, q.answers, q.mode), t).toBe(true);
  for (const t of ['(2,44)', '(-44,2)', '2', '(2,-4)', '(-2,-44)', '(2,-27)']) expect(matches(t, q.answers, q.mode), t).toBe(false);
  // the turning points are at x = -1 and x = 5, and the inflection is halfway between them
  expect(sols(first((x) => x ** 3 - 6 * x ** 2 - 15 * x + 2), -5, 8).map((x) => Math.round(x))).toEqual([-1, 5]);
  for (const s of [{ t: '(2,-27)', re: /first derivative/, v: D((x) => x ** 3 - 6 * x ** 2 - 15 * x + 2, 2) }, { t: '(-44,2)', re: /wrong way round/, v: -44 }]) {
    const li = q.wrongs.find((w) => matches(s.t, w.values, q.mode));
    expect(li, s.t).toBeTruthy();
    expect(s.re.test(plain(li!.text)), s.t).toBe(true);
    expect(s.v).toBeCloseTo(Math.round(s.v), 6);
  }
});

test('no hint gives the answer, and a "Type it like" example is never the key', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const problems: string[] = [];
  for (const q of questions()) {
    if (q.answers.length === 0) continue;
    const keyNumbers = new Set(q.answers.flatMap((a) => { try { return val(a); } catch { return []; } }).filter((v) => !Number.isInteger(v) || Math.abs(v) >= 10).map((v) => String(v)));
    for (const h of q.hints) {
      for (const n of keyNumbers) if (new RegExp(`(^|[^\\d.])${n.replace('.', '\\.').replace('-', '-?')}($|[^\\d.])`).test(h)) problems.push(`a hint of "${q.plain.slice(0, 50)}" names the key value ${n}: ${h}`);
      for (const a of q.answers) if (/[a-z]/.test(a) && a.length > 3 && h.replace(/\s+/g, '').includes(a.replace(/\s+/g, ''))) problems.push(`a hint of "${q.plain.slice(0, 50)}" contains the key ${a}`);
    }
    const m = /(?:Type|type) (?:it|them|your answers?|only|the two numbers) (?:like|as a fraction like) (.*?)\.?$/.exec(q.plain);
    if (m && matches(m[1], q.answers, q.mode)) problems.push(`"${m[1]}" is the key of: ${q.plain.slice(0, 60)}`);
  }
  expect(problems).toEqual([]);
});

test('no correct multiple-choice option repeats a worked example', () => {
  const workedText = [...SOURCE.matchAll(/<div class="worked[^"]*">([\s\S]*?)<\/div>/g)].map((m) => plain(m[1])).join(' | ');
  const compact = (x: string) => x.toLowerCase().replace(/[\s*]/g, '');
  const hay = compact(workedText);
  const problems: string[] = [];
  for (const q of questions().filter((x) => /data-type="mc"/.test(x.block))) {
    const right = /<li data-correct>([\s\S]*?)<\/li>/.exec(q.block)?.[1];
    if (!right) continue;
    const k = compact(plain(right));
    if (k.length >= 6 && hay.includes(k)) problems.push(`${q.plain.slice(0, 50)}: the correct option "${k}" is in a worked example`);
  }
  expect(problems).toEqual([]);
});

// ---------- multiple-choice keys, decided from the maths ----------
const optionsIn = (block: string) => [...block.matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].filter((m) => m[1]).map((m) => ({ correct: m[1] === ' data-correct', why: decode(m[2] ?? ''), text: plain(m[3]) }));
const options = (find: string) => {
  const q = questions().filter((x) => x.plain.includes(find));
  expect(q.length, find).toBe(1);
  return optionsIn(q[0].block);
};
const correctText = (find: string) => options(find).find((o) => o.correct)?.text ?? '';
const rnd = (v: number) => Math.round(v * 1e6) / 1e6 + 0;
const signAt = (f: (x: number) => number, x: number) => Math.sign(Math.round(f(x) * 1e6) / 1e6);

test('multiple-choice keys: each correct option is the one the maths gives, and each reason quotes right numbers', () => {
  const xs = [0.3, 0.8, 1.4, 2.5];
  // every multiple-choice question has three options and exactly one correct
  const mcs = questions().filter((q) => /data-type="mc"/.test(q.block));
  expect(mcs.length).toBe(20);
  for (const q of mcs) {
    const o = optionsIn(q.block);
    expect(o.length, q.plain.slice(0, 50)).toBe(3);
    expect(o.filter((x) => x.correct).length, q.plain.slice(0, 50)).toBe(1);
  }
  // warm-up: a stationary point is where the gradient is 0; a negative second derivative at it is a maximum
  expect(correctText('At a point on a curve, frac(dy, dx)=0')).toBe('It is a stationary point');
  const model = (x: number) => -2 * x * x;
  expect(D(model, 0)).toBeCloseTo(0, 6);
  expect(D2(model, 0)).toBeCloseTo(-4, 4);
  expect(model(0)).toBeGreaterThan(model(0.1));
  expect(correctText('=-4. What is the point')).toBe('A maximum point');
  // (x-1)(x+3) is positive for x < -3 or x > 1 and negative between
  const quad = (x: number) => (x - 1) * (x + 3);
  expect([-5, -3.5, 1.5, 4].map((x) => quad(x) > 0)).toEqual([true, true, true, true]);
  expect([-2.5, -1, 0, 0.5].map((x) => quad(x) < 0)).toEqual([true, true, true, true]);
  expect(correctText('For which values of x is (x-1)(x+3) positive')).toBe('x is less than -3, or x is greater than 1');
  // lesson 1: y = 5 - x^2 is concave; of x^3, e^(2x), 4 - x^2 only e^(2x) is convex everywhere
  for (const x of xs) {
    expect(D2((t) => 5 - t * t, x)).toBeCloseTo(-2, 4);
    expect(D2((t) => ex(2 * t), x)).toBeGreaterThan(0);
    expect(D2((t) => ex(2 * t), x)).toBeCloseTo(4 * ex(2 * x), 2);
    expect(D2((t) => 4 - t * t, x)).toBeLessThan(0);
  }
  expect(D2((t) => t ** 3, -1)).toBeCloseTo(-6, 4);
  expect(D2((t) => t ** 3, 1)).toBeCloseTo(6, 4);
  expect(D((t) => 5 - t * t, -1)).toBeGreaterThan(0); // rising for x < 0 while still concave
  expect(D((t) => 5 - t * t, 1)).toBeLessThan(0);
  expect(correctText('For the curve y=5-x^2')).toBe('The curve bends downwards at every point');
  expect(correctText('Which of these curves is convex for every x')).toBe('y = e^(2x)');
  // lesson 2: y = x^6 has f'' = 30x^4, which is 0 at 0 and positive on both sides
  for (const x of [-0.5, -0.1, 0.1, 0.5]) { expect(D2((t) => t ** 6, x, 1e-3) / 30 / x ** 4).toBeCloseTo(1, 2); expect(D2((t) => t ** 6, x, 1e-3)).toBeGreaterThan(0); }
  expect(correctText('Is the origin a point of inflection')).toBe('No: the second derivative is positive on both sides of 0');
  // f'' = (x-1)(x+3) changes sign at both 1 and -3
  expect([signAt(quad, 0.9), signAt(quad, 1.1), signAt(quad, -3.1), signAt(quad, -2.9)]).toEqual([-1, 1, 1, -1]);
  expect(correctText('frac(d^2y, dx^2)=(x-1)(x+3). How many')).toBe('Two');
  // lesson 3: y = x^5 - 5x^4, stationary at the origin, gradient + then -
  expect(D(fFive, 0)).toBeCloseTo(0, 6);
  expect(D2(fFive, 0)).toBeCloseTo(0, 4);
  for (const x of [-0.5, -0.1, 0.1, 0.5, 2, 5]) expect(D(fFive, x)).toBeCloseTo(5 * x ** 3 * (x - 4), 4);
  expect([-0.2, -0.05].map((x) => D(fFive, x) > 0)).toEqual([true, true]);
  expect([0.05, 0.2].map((x) => D(fFive, x) < 0)).toEqual([true, true]);
  expect(correctText('has a stationary point at the origin. Its gradient')).toBe('A maximum point');
  // negative then positive gradient: the lowest point of y = x^4
  expect(D((t) => t ** 4, -0.2)).toBeLessThan(0);
  expect(D((t) => t ** 4, 0.2)).toBeGreaterThan(0);
  expect(correctText('The gradient is negative immediately before')).toBe('A turning point that is a minimum');
  // lesson 4: -x^3 + 3x for large negative x; the reason quotes x = -10 giving 970
  const cubicNeg = (x: number) => -(x ** 3) + 3 * x;
  expect(cubicNeg(-10)).toBe(970);
  expect(cubicNeg(-100)).toBeGreaterThan(cubicNeg(-10));
  expect(options('As x becomes large and negative').find((o) => o.correct)!.text).toBe('y becomes large and positive');
  expect(options('As x becomes large and negative').some((o) => /970/.test(o.why))).toBe(true);
  // lesson 5: x e^(-x) tends to 0, its greatest value is 1/e at x = 1
  expect(fXexp(10)).toBeLessThan(1e-3);
  expect(fXexp(30)).toBeLessThan(fXexp(10));
  expect(fXexp(1)).toBeCloseTo(1 / E, 12);
  expect(fXexp(10)).toBeLessThan(fXexp(1));
  expect(correctText('as x becomes very large and positive')).toBe('y tends to 0');
  expect(10 * ex(-10)).toBeCloseTo(0.000454, 5);
  // y = ln x has f'' = -1/x^2, never 0 and always negative
  for (const x of [0.2, 0.7, 1, 1.5, 4]) expect(D2(Math.log, x, 1e-3)).toBeCloseTo(-1 / (x * x), 3);
  expect(correctText('Which statement about y=ln x is true')).toBe('The curve is concave for every x greater than 0');
  // lesson 6: a gradient graph crossing the axis upwards, and one with a highest point of height 4
  const fMinModel = (x: number) => (x - 2) ** 2 / 2; // f'(x) = x - 2
  expect(D(fMinModel, 1.9)).toBeLessThan(0);
  expect(D(fMinModel, 2.1)).toBeGreaterThan(0);
  expect(correctText('crosses the x-axis from below to above at x=2')).toBe('A turning point that is a minimum');
  const fModel = (x: number) => 4 * x - (x - 1) ** 3 / 3; // f'(x) = 4 - (x-1)^2, highest at x = 1 with value 4
  expect(D(fModel, 1)).toBeCloseTo(4, 6);
  expect(D2(fModel, 0.8)).toBeGreaterThan(0);
  expect(D2(fModel, 1.2)).toBeLessThan(0);
  expect(correctText('has a highest point at x=1')).toBe('It has a point of inflection, and the gradient there is 4');
  // flip: a cubic has one point of inflection, at x = -b/(3a), for any a not 0
  for (const [a, b, c, d] of [[1, -6, 9, 0], [-2, 5, 1, 3], [0.5, 1, -4, 2]]) {
    const cubic = (x: number) => a * x ** 3 + b * x ** 2 + c * x + d;
    expect(sols(second(cubic), -50, 50).length).toBe(1);
    expect(sols(second(cubic), -50, 50)[0]).toBeCloseTo(-b / (3 * a), 4);
    for (const x of [0.4, 1.7]) expect(D2(cubic, x)).toBeCloseTo(6 * a * x + 2 * b, 3);
  }
  expect(correctText('where a is not 0, has how many points')).toBe('Exactly one, for every choice of the numbers');
  // spot the mistake
  for (const x of [-1.2, -0.4, 0.5, 1.6]) expect(D2((t) => t ** 4, x)).toBeCloseTo(12 * x * x, 3);
  expect(D2((t) => t ** 4, 0, 1e-3)).toBeCloseTo(0, 6);
  expect(correctText('Ana says')).toBe('The second derivative does not change sign at 0: it is positive on both sides');
  const f36 = (x: number) => x ** 3 - 6 * x ** 2;
  expect(D2(f36, 0)).toBeCloseTo(-12, 4);
  expect(D2(f36, 2)).toBeCloseTo(0, 4);
  expect(D2(f36, 3)).toBeCloseTo(6, 4);
  expect(correctText('Ben says')).toBe('The curve is convex where the second derivative is positive, which is for x greater than 2');
  const three = [(x: number) => x ** 4, (x: number) => -(x ** 4), (x: number) => x ** 3];
  const natures = three.map((f) => `${Math.sign(D(f, -0.1))}${Math.sign(D(f, 0.1))}`);
  expect(three.map((f) => Math.abs(D(f, 0)) < 1e-6 && Math.abs(D2(f, 0, 1e-3)) < 1e-4)).toEqual([true, true, true]);
  expect(natures).toEqual(['-1' + '1', '1' + '-1', '11']); // minimum, maximum, stationary point of inflection
  expect(correctText('Cam says')).toBe("When f'' is 0 the point could be a maximum, a minimum or an inflection: the sign of f' on each side must be checked");
  for (const x of xs) { expect(D((t) => ex(-t), x)).toBeLessThan(0); expect(D2((t) => ex(-t), x, 1e-3)).toBeGreaterThan(0); }
  expect(correctText('Dee says')).toBe('Concave depends on the second derivative, which is positive here, so the curve is convex');
  for (const x of [-1, 0.5, 2, 3.5]) expect(D2(fXexp, x)).toBeCloseTo((x - 2) * ex(-x), 3);
  expect(ex(-5)).toBeGreaterThan(0);
  expect([signAt((x) => (x - 2) * ex(-x), 1.9), signAt((x) => (x - 2) * ex(-x), 2.1)]).toEqual([-1, 1]);
  expect(correctText('Eli says')).toBe('The exponential is never 0, so there is only one solution, x = 2');
});

test('the blanks in every "Now you finish it" are recomputed', () => {
  const blanks = [...SOURCE.matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => decode(m[1]).split(';'));
  const x0 = 0.37;
  const check = (i: number, f: (k: string) => boolean) => blanks[i].forEach((k) => expect(f(k), `blank ${i} "${k}"`).toBe(true));
  expect(blanks.length).toBe(18);
  const f1 = (x: number) => x ** 3 - 6 * x ** 2;
  // 1: y = x^3 - 6x^2: second derivative, and where it is 0
  check(0, (k) => close(ev(k, x0), D2(f1, x0), 1e-4));
  check(1, (k) => close(Number(k), sols(second(f1), -5, 5)[0], 1e-6));
  // 2: y = x^3 - 12x^2 + 7x: second derivative, x of the inflection, y of the inflection
  const f2 = (x: number) => x ** 3 - 12 * x ** 2 + 7 * x;
  check(2, (k) => close(ev(k, x0), D2(f2, x0), 1e-4));
  check(3, (k) => close(Number(k), sols(second(f2), -5, 9)[0], 1e-6));
  check(4, (k) => close(Number(k), f2(sols(second(f2), -5, 9)[0]), 1e-6));
  // 3: y = (x-2)^4: first derivative, and f' at 1 and at 3
  const f3 = (x: number) => (x - 2) ** 4;
  check(5, (k) => close(ev(k, x0), D(f3, x0), 1e-4));
  check(6, (k) => close(Number(k), D(f3, 1), 1e-4));
  check(7, (k) => close(Number(k), D(f3, 3), 1e-4));
  // 4: y = x^3 - 3x^2 + 4
  const f4 = (x: number) => x ** 3 - 3 * x ** 2 + 4;
  check(8, (k) => close(Number(k), f4(0), 1e-9));
  check(9, (k) => close(ev(k, x0), D2(f4, x0), 1e-4));
  check(10, (k) => close(Number(k), sols(second(f4), -3, 4)[0], 1e-6));
  check(11, (k) => close(Number(k), f4(1), 1e-9));
  // 5: y = x e^(2x)
  const f5 = (x: number) => x * ex(2 * x);
  check(12, (k) => close(ev(k, x0), D(f5, x0), 1e-4));
  check(13, (k) => close(ev(k, x0), D2(f5, x0), 1e-4));
  check(14, (k) => close(Number(k), sols(second(f5), -4, 2)[0], 1e-6));
  // 6: f'(x) = x^2 - 4x
  const g6 = (x: number) => x * x - 4 * x;
  check(15, (k) => close(ev(k, x0), D(g6, x0), 1e-4));
  check(16, (k) => close(Number(k), sols(first(g6), -3, 6)[0], 1e-6));
  check(17, (k) => close(Number(k), g6(2), 1e-9));
});

test('the curves, points and unknowns the lessons state, with the worked numbers', () => {
  const xs = [0.3, 0.8, 1.4, 2.5, -0.6, -1.7];
  // lesson 1 and 2: y = x^3 - 3x
  for (const x of xs) expect(D2(cubicA, x)).toBeCloseTo(6 * x, 3);
  expect(sols(second(cubicA), -3, 3)).toEqual([expect.closeTo(0, 6)]);
  expect(D(cubicA, 0)).toBeCloseTo(-3, 6);
  expect(cubicA(0.1)).toBeGreaterThan(-3 * 0.1); // above its tangent on the right
  expect(cubicA(-0.1)).toBeLessThan(-3 * -0.1); // below it on the left
  for (const x of xs) { expect(D2((t) => t * t - 4 * t, x)).toBeCloseTo(2, 4); expect(D(cubicA, x)).toBeCloseTo(3 * x * x - 3, 5); }
  for (const x of xs) { expect(D2((t) => ex(-t), x, 1e-3)).toBeCloseTo(ex(-x), 3); expect(D((t) => ex(-t), x)).toBeCloseTo(-ex(-x), 5); }
  // y = x^3 - 6x^2: convex for x > 2
  for (const x of [-1, 1, 1.9]) expect(D2((t) => t ** 3 - 6 * t ** 2, x)).toBeLessThan(0);
  for (const x of [2.1, 3, 5]) expect(D2((t) => t ** 3 - 6 * t ** 2, x)).toBeGreaterThan(0);
  // y = x^4 - 6x^2: f'' = 12(x-1)(x+1), points (-1, -5) and (1, -5)
  const q6 = (x: number) => x ** 4 - 6 * x ** 2;
  expect(sols(second(q6), -3, 3).map((x) => rnd(x))).toEqual([-1, 1]);
  expect(q6(1)).toBe(-5);
  expect(q6(-1)).toBe(-5);
  expect([signAt(second(q6), -1.5), signAt(second(q6), 0), signAt(second(q6), 1.5)]).toEqual([1, -1, 1]);
  // y = sin x on (0, 2 pi): f'' = -sin x, zero at pi with a change of sign
  expect(sols(second(sinx), 0.5, 6)[0]).toBeCloseTo(PI, 5);
  expect([signAt(second(sinx), 3), signAt(second(sinx), 3.3)]).toEqual([-1, 1]);
  // lesson 3: y = x^4 - 4x^3
  const q4 = (x: number) => x ** 4 - 4 * x ** 3;
  expect(sols(first(q4), -2, 5).map((x) => Math.round(x))).toEqual([3]);
  expect(Math.abs(D(q4, 0))).toBeLessThan(1e-6);
  expect(D2(q4, 3)).toBeCloseTo(36, 3);
  expect(q4(3)).toBe(-27);
  expect(D(q4, -1)).toBeCloseTo(-16, 4);
  expect(D(q4, 1)).toBeCloseTo(-8, 4);
  expect(D2(q4, 0, 1e-3)).toBeCloseTo(0, 4);
  expect(sols(second(q4), -2, 5).map((x) => rnd(x))).toEqual([0, 2]);
  expect([signAt(second(q4), 1), signAt(second(q4), 3)]).toEqual([-1, 1]);
  expect(q4(2)).toBe(-16);
  expect(D(q4, 2)).toBeCloseTo(-16, 4);
  // y = x^4 and y = -x^4: minimum and maximum at the origin although f'' = 0
  expect([Math.sign(D((t) => t ** 4, -0.1)), Math.sign(D((t) => t ** 4, 0.1))]).toEqual([-1, 1]);
  expect([Math.sign(D((t) => -(t ** 4), -0.1)), Math.sign(D((t) => -(t ** 4), 0.1))]).toEqual([1, -1]);
  // y = x^3 - 3x^2 + 3x: gradient 3(x-1)^2, stationary inflection at (1, 1)
  const t3 = (x: number) => x ** 3 - 3 * x ** 2 + 3 * x;
  for (const x of xs) expect(D(t3, x)).toBeCloseTo(3 * (x - 1) ** 2, 5);
  expect(t3(1)).toBe(1);
  expect(sols(second(t3), -3, 4)[0]).toBeCloseTo(1, 5);
  // y = x^3 + x: gradient at least 1, inflection at the origin with gradient 1
  for (const x of xs) expect(D((t) => t ** 3 + t, x)).toBeGreaterThanOrEqual(1);
  expect(D((t) => t ** 3 + t, 0)).toBeCloseTo(1, 6);
  // lesson 4: y = x(x-3)^2
  const c4 = (x: number) => x * (x - 3) ** 2;
  expect(sols(first(c4), -1, 5).map((x) => rnd(x))).toEqual([1, 3]);
  expect([c4(1), c4(3), c4(2)]).toEqual([4, 0, 2]);
  expect([D2(c4, 1), D2(c4, 3)].map((v) => Math.round(v))).toEqual([-6, 6]);
  expect(sols(second(c4), -1, 5)[0]).toBeCloseTo(2, 5);
  expect(D(c4, 2)).toBeCloseTo(3 * 4 - 24 + 9, 5);
  for (const x of xs) expect(c4(x)).toBeCloseTo(x ** 3 - 6 * x ** 2 + 9 * x, 9);
  // y = x^2 (x-2)^2: minima (0,0) and (2,0), maximum (1,1), inflections at 1 +- sqrt(3)/3 at height 4/9
  const w4 = (x: number) => x * x * (x - 2) ** 2;
  expect(sols(first(w4), -1, 3).map((x) => rnd(x))).toEqual([0, 1, 2]);
  expect([D2(w4, 0), D2(w4, 1), D2(w4, 2)].map((v) => Math.round(v))).toEqual([8, -4, 8]);
  expect(w4(1)).toBe(1);
  const wInfl = sols(second(w4), -1, 3);
  expect(wInfl[0]).toBeCloseTo(1 - Math.sqrt(3) / 3, 5);
  expect(wInfl[1]).toBeCloseTo(1 + Math.sqrt(3) / 3, 5);
  for (const x of wInfl) expect(w4(x)).toBeCloseTo(4 / 9, 6);
  for (const x of xs) expect(w4(x)).toBeCloseTo(x ** 4 - 4 * x ** 3 + 4 * x ** 2, 9);
  // y = x^3 + 3x: always rising, gradient 3 at the origin
  for (const x of xs) expect(D((t) => t ** 3 + 3 * t, x)).toBeGreaterThanOrEqual(3 - 1e-9);
  // y = x^3 - 3x^2 + 4: maximum (0, 4), minimum (2, 0), inflection (1, 2) halfway between
  const k4 = (x: number) => x ** 3 - 3 * x ** 2 + 4;
  expect([k4(0), k4(2), k4(1)]).toEqual([4, 0, 2]);
  expect(sols(first(k4), -1, 3).map((x) => rnd(x))).toEqual([0, 2]);
  expect([D2(k4, 0), D2(k4, 2)].map((v) => Math.round(v))).toEqual([-6, 6]);
  // y = x^4 - 2x^3
  expect(sols(first(fQuart), -1, 3).map((x) => rnd(x))).toEqual([1.5]);
  expect(D2(fQuart, 1.5)).toBeCloseTo(9, 3);
  expect(D(fQuart, 1)).toBeCloseTo(-2, 5);
  for (const x of xs) expect(D2(fQuart, x)).toBeCloseTo(12 * x * (x - 1), 3);
  // lesson 5: y = x e^(-x)
  expect(sols(first(fXexp), -3, 5)[0]).toBeCloseTo(1, 6);
  expect(fXexp(1)).toBeCloseTo(1 / E, 12);
  expect(D2(fXexp, 1)).toBeCloseTo(-1 / E, 4);
  expect(sols(second(fXexp), -3, 8)[0]).toBeCloseTo(2, 5);
  expect(fXexp(2)).toBeCloseTo(2 / E ** 2, 12);
  for (const x of xs) expect(D(fXexp, x)).toBeCloseTo((1 - x) * ex(-x), 5);
  // y = ln x / x^2
  const L = lnSq;
  expect(L(1)).toBe(0);
  expect(sols(first(L), 0.3, 6)[0]).toBeCloseTo(Math.sqrt(E), 5);
  expect(L(Math.sqrt(E))).toBeCloseTo(1 / (2 * E), 12);
  expect(D2(L, Math.sqrt(E))).toBeCloseTo(-2 / (E * E), 4);
  expect(sols(second(L), 0.5, 10)[0]).toBeCloseTo(Math.exp(5 / 6), 4);
  expect(L(Math.exp(5 / 6))).toBeCloseTo((5 / 6) * Math.exp(-5 / 3), 10);
  expect([L(Math.sqrt(E)), L(Math.exp(5 / 6))].map((v) => Math.round(v * 100) / 100)).toEqual([0.18, 0.16]);
  expect([Math.sqrt(E), Math.exp(5 / 6)].map((v) => Math.round(v * 100) / 100)).toEqual([1.65, 2.3]);
  for (const x of [0.6, 1.3, 2.2, 4]) { expect(D(L, x)).toBeCloseTo((1 - 2 * Math.log(x)) / x ** 3, 5); expect(D2(L, x)).toBeCloseTo((6 * Math.log(x) - 5) / x ** 4, 3); }
  expect(L(1e-3)).toBeLessThan(-1000);
  expect(L(1e3)).toBeLessThan(1e-4);
  expect(L(1e3)).toBeGreaterThan(0);
  // y = e^(-x^2): inflections at x = +- sqrt(2)/2, height e^(-1/2) = 0.61
  const bell = (x: number) => ex(-x * x);
  for (const x of xs) { expect(D(bell, x)).toBeCloseTo(-2 * x * bell(x), 5); expect(D2(bell, x)).toBeCloseTo((4 * x * x - 2) * bell(x), 3); }
  expect(sols(second(bell), -3, 3).map((x) => x.toFixed(4))).toEqual([(-Math.SQRT2 / 2).toFixed(4), (Math.SQRT2 / 2).toFixed(4)]);
  expect(bell(Math.SQRT2 / 2)).toBeCloseTo(ex(-0.5), 12);
  expect(ex(-0.5)).toBeCloseTo(0.61, 2);
  // y = x e^(2x): f' = (1+2x)e^(2x), f'' = (4+4x)e^(2x), inflection at (-1, -e^(-2))
  const x2 = (x: number) => x * ex(2 * x);
  for (const x of xs) { expect(D(x2, x)).toBeCloseTo((1 + 2 * x) * ex(2 * x), 4); expect(D2(x2, x)).toBeCloseTo((4 + 4 * x) * ex(2 * x), 3); }
  expect(x2(-1)).toBeCloseTo(-ex(-2), 12);
  // y = x e^(-x/2): f'' = (x/4 - 1) e^(-x/2)
  for (const x of xs) { expect(D(fHalf, x)).toBeCloseTo((1 - x / 2) * ex(-x / 2), 5); expect(D2(fHalf, x)).toBeCloseTo((x / 4 - 1) * ex(-x / 2), 3); }
  // y = x - 2 ln x: minimum at x = 2, value 2 - 2 ln 2
  expect(lnMin).toBeCloseTo(2, 6);
  expect(D2(fLn, 2)).toBeCloseTo(0.5, 4);
  expect(fLn(2)).toBeCloseTo(2 - 2 * Math.log(2), 12);
  // lesson 6: f'(x) = x^3 - 3x + 2 = (x-1)^2 (x+2)
  const g = (x: number) => x ** 3 - 3 * x + 2;
  for (const x of xs) expect(g(x)).toBeCloseTo((x - 1) ** 2 * (x + 2), 9);
  expect(sols(g, -4, 0.5)).toEqual([expect.closeTo(-2, 6)]);
  expect(Math.abs(g(1))).toBe(0);
  expect(sols(first(g), -3, 3).map((x) => rnd(x))).toEqual([-1, 1]);
  expect(g(-1)).toBe(4);
  expect([signAt(g, -3), signAt(g, 0), signAt(g, 3)]).toEqual([-1, 1, 1]);
  expect([signAt(first(g), -2), signAt(first(g), 0), signAt(first(g), 2)]).toEqual([1, -1, 1]);
  // f'(x) = 3x^2 - 12x + 9: maximum at 1, minimum at 3, inflection at 2 where f' = -3
  const g2 = (x: number) => 3 * x * x - 12 * x + 9;
  expect(sols(g2, -1, 5).map((x) => rnd(x))).toEqual([1, 3]);
  expect([D(g2, 1), D(g2, 3)].map((v) => Math.round(v))).toEqual([-6, 6]);
  expect(sols(first(g2), -1, 5)[0]).toBeCloseTo(2, 6);
  expect(g2(2)).toBe(-3);
  // f' = x^2 - 4x and its inflection value
  expect(sols(first(g6x), -3, 6)[0]).toBeCloseTo(2, 6);
  expect(g6x(2)).toBe(-4);
  // a maximum at 0, a minimum at 4 and an inflection at 2: f' = a x (x-4) with a > 0 has these features
  const gd = (x: number) => x * (x - 4);
  expect([signAt(gd, -1), signAt(gd, 2), signAt(gd, 5)]).toEqual([1, -1, 1]);
  expect(sols(first(gd), -1, 5)[0]).toBeCloseTo(2, 6);
  expect(D(gd, 2)).toBeCloseTo(0, 6);
  expect(D2(gd, 2)).toBeGreaterThan(0); // f' has a minimum at x = 2
  // flip it: the unknowns
  expect(pFlip).toBeCloseTo(-12, 6);
  const aWorked = bisect((a) => D2((x) => x ** 3 + a * x ** 2 + 9 * x, 2), -30, 30);
  expect(aWorked).toBeCloseTo(-6, 6);
  const pW = bisect((p) => D2((x) => x ** 3 + p * x ** 2, 3), -30, 30);
  const qW = bisect((q) => D((x) => x ** 3 + pW * x ** 2 + q * x, 1), -60, 60);
  expect([pW, qW].map((v) => Math.round(v * 1e6) / 1e6)).toEqual([-9, 15]);
  expect(pFlip2).toBeCloseTo(-3, 6);
  expect(qFlip2).toBeCloseTo(-9, 6);
  // a cubic's inflection lies halfway between its turning points: roots of f' are 1 and 3, inflection at 2
  expect(sols(first((x) => x ** 3 - 6 * x ** 2 + 9 * x), 0, 4).map((x) => rnd(x))).toEqual([1, 3]);
  expect(sols(second((x) => x ** 3 - 6 * x ** 2 + 9 * x), 0, 4)[0]).toBeCloseTo(2, 6);
  // review and exam keys the text quotes
  expect(D(fCub11, 2)).toBeCloseTo(12 - 24 + 11, 5);
  for (const x of xs) { expect(D2(fSin2, x)).toBeCloseTo(-4 * sinx(2 * x), 3); expect(D2(fLn4, x)).toBeCloseTo((8 - 2 * x * x) / (x * x + 4) ** 2, 4); }
  for (const x of [0.3, 1.1, 2.4, 5]) {
    expect(D(cExp, x)).toBeCloseTo((-x * x + 2 * x + 3) * ex(-x), 4);
    expect(D2(cExp, x)).toBeCloseTo((x * x - 4 * x - 1) * ex(-x), 3);
    expect(D(cWavy, x)).toBeCloseTo(1 - 2 * Math.cos(x), 5);
    expect(D2(cWavy, x)).toBeCloseTo(2 * sinx(x), 3);
  }
  expect(D2(cExp, -1)).toBeCloseTo(4 * E, 3);
  expect(cExp(-1)).toBeCloseTo(-2 * E, 12);
  expect(sols(first(cExp), -3, 5)).toEqual([expect.closeTo(-1, 6), expect.closeTo(3, 6)]);
  expect(sols(second(cExp), -3, 6)).toEqual([expect.closeTo(2 - Math.sqrt(5), 5), expect.closeTo(2 + Math.sqrt(5), 5)]);
  expect(sols(first(cWavy), 0.1, 6)).toEqual([expect.closeTo(PI / 3, 5), expect.closeTo((5 * PI) / 3, 5)]);
  expect(D(cWavy, PI)).toBeCloseTo(3, 6);
  expect([signAt(second(cWavy), 3), signAt(second(cWavy), 3.3)]).toEqual([1, -1]);
  expect(D2(lnSq, Math.sqrt(E))).toBeCloseTo(-2 / E ** 2, 4);
  expect(pExam).toBeCloseTo(3, 6);
  expect(qExam).toBeCloseTo(-12, 6);
  expect(D(fF(pExam, qExam), -1)).toBeCloseTo(-15, 6);
  expect(exam4c).toBeCloseTo(-1 + Math.sqrt(5), 5);
  expect(sols(first(fF(pExam, qExam)), -5, 5)).toEqual([expect.closeTo(-1 - Math.sqrt(5), 5), expect.closeTo(-1 + Math.sqrt(5), 5)]);
});
const g6x = (x: number) => x * x - 4 * x;

// ---------- the answer checker: the usual written forms are right, the plausible wrong forms are refused ----------
test('the typed keys accept the usual written forms, and the plausible wrong forms are refused', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const qs = questions();
  for (const c of ECHECKS) {
    const q = qs.find((x) => x.plain.includes(c.find))!;
    for (const k of q.answers) expect(matches(k, q.answers, q.mode), `${c.find}: own key "${k}"`).toBe(true);
  }
  for (const c of NCHECKS) {
    const q = qs.find((x) => x.plain.includes(c.find))!;
    for (const k of q.answers) expect(matches(k, q.answers, q.mode), `${c.find}: own key "${k}"`).toBe(true);
  }
  const find = (f: string) => { const m = qs.filter((x) => x.plain.includes(f)); expect(m.length, f).toBe(1); return m[0]; };
  const ok = (f: string, typed: string[], no: string[] = []) => { const q = find(f); for (const t of typed) expect(matches(t, q.answers, q.mode), `${f}: "${t}" right`).toBe(true); for (const t of no) expect(matches(t, q.answers, q.mode), `${f}: "${t}" wrong`).toBe(false); };
  ok('y=x^4-3x^2+2x', ['12x^2-6', '-6+12x^2', '12x^2 - 6'], ['4x^3-6x+2', '12x^2-6x', '12x^2', '6', '12x^2+6', '12x-6']);
  ok('with equation y=(x^2-3)e^(-x)', ['(x^2-4x-1)e^(-x)', 'e^(-x)(x^2-4x-1)', '(x^2-4x-1)*e^(-x)', 'e^(-x)(-1-4x+x^2)'], ['(-x^2+2x+3)e^(-x)', '(x^2-4x+1)e^(-x)', '(x^2-4x-1)e^x', 'x^2-4x-1', '(x^2+4x-1)e^(-x)', '(2-2x)e^(-x)']);
  ok('with equation y=x-2 sin(x)', ['2sin(x)', '2sinx', '2 sin x'], ['2cos(x)', '-2sin(x)', 'sin(x)', '2sin(2x)', '1-2cos(x)']);
  ok('two points of inflection. Find the exact', ['2+sqrt(5)', 'sqrt(5)+2', '2+sqrt5'], ['2-sqrt(5)', '4.24', '4.236', '2+sqrt(3)', 'sqrt(5)', '2+sqrt(6)']);
  ok('minimum point to the left of the y-axis', ['-2e', '-2*e'], ['2e', '-2/e', '-5.44', '-2', '-e']);
  ok('stationary point of D', ['sqrt(e)', 'e^(1/2)', 'e^(0.5)'], ['e', '1/2', 'sqrt(3)', 'e^2', '2e']);
  ok('Find its exact value at the stationary point', ['-2/e^2', '-2e^(-2)', '-2e^-2', '-2*e^(-2)'], ['2/e^2', '-2/e', '-2e^2', '-1/e^2', '-2/e^3']);
  ok('The curve D has one point of inflection', ['e^(5/6)'], ['5/6', 'e^(6/5)', 'e^5/6', 'e^(5/3)', 'e']);
  ok('stationary point of F for which x>0', ['-1+sqrt(5)', 'sqrt(5)-1', '-1+sqrt5', 'sqrt5-1'], ['-1-sqrt(5)', '1.24', '1+sqrt(5)', 'sqrt(5)', '1-sqrt(5)']);
  ok('y=sin(2x)', ['pi/2', '1/2pi', '(1/2)pi'], ['pi', 'pi/4', 'pi/3', '2pi']);
  ok('one point of inflection, for 0<x<2 pi', ['pi'], ['0', 'pi/3', '2pi', 'pi/2']);
  ok("f'(x)=x^3-3x^2", ['0 or 2', '2 or 0', '0, 2', '0 and 2'], ['0', '2', '0 or 3', '3']);
  ok("f'(x)=x^2-6x+5", ['3'], ['1 or 5', '6', '-3', '3 or 5']);
  ok('Solve x^3-3x^2=0', ['0 or 3', '3 or 0', '0, 3'], ['3', '0', '0 or 2']);
  ok('y=x^3-3x^2+5x', ['3'], ['1', '2', '5']);
  ok('y=x-2 ln x', ['0.614'], ['2', '1.31', '0.61', '0.6']);
});

// ---------- figures: read back from the SVG ----------
type Fig = { curves: { cls: string; fn: (x: number) => number; from?: number; to?: number }[]; points: [string, number, number][]; segs: [number, number, number][]; desc: string[]; notDesc?: string[] };
const FIG: Record<string, Fig> = {
  'curve-sketching-bends': { curves: [{ cls: 'curve', fn: cubicA, to: 0 }, { cls: 'curve', fn: cubicA, from: 0, to: 1.25 }, { cls: 'curve', fn: cubicA, from: 1.25 }], points: [], segs: [], desc: ['concave', 'convex', 'x^3 - 3x'] },
  'curve-sketching-inflection': { curves: [{ cls: 'curve', fn: cubicA }], points: [['o', 0, 0]], segs: [[0, 0, -3]], desc: ['(0, 0)', 'gradient -3', 'crosses the curve'] },
  'curve-sketching-quartic': { curves: [{ cls: 'curve', fn: (x) => x ** 4 - 4 * x ** 3 }], points: [['o', 0, 0], ['i', 2, -16], ['m', 3, -27]], segs: [[0, 0, 0], [2, -16, -16], [3, -27, 0]], desc: ['(0, 0)', '(2, -16)', '(3, -27)', 'gradient -16', 'gradient 0'] },
  'curve-sketching-cubic-sketch': { curves: [{ cls: 'curve', fn: (x) => x * (x - 3) ** 2 }], points: [['o', 0, 0], ['top', 1, 4], ['infl', 2, 2], ['low', 3, 0]], segs: [[2, 2, -3]], desc: ['(0, 0)', '(1, 4)', '(2, 2)', '(3, 0)', 'gradient -3'] },
  'curve-sketching-w-quartic': { curves: [{ cls: 'curve', fn: (x) => x * x * (x - 2) ** 2, to: 1 - Math.sqrt(3) / 3 }, { cls: 'curve-b', fn: (x) => x * x * (x - 2) ** 2, from: 1 - Math.sqrt(3) / 3, to: 1 + Math.sqrt(3) / 3 }, { cls: 'curve', fn: (x) => x * x * (x - 2) ** 2, from: 1 + Math.sqrt(3) / 3 }], points: [['o', 0, 0], ['top', 1, 1], ['end', 2, 0], ['infl1', 1 - Math.sqrt(3) / 3, 4 / 9], ['infl2', 1 + Math.sqrt(3) / 3, 4 / 9]], segs: [[1 - Math.sqrt(3) / 3, 4 / 9, 0]], desc: ['(0, 0)', '(1, 1)', '(2, 0)', '4/9', 'convex', 'concave', 'W-shaped'] },
  'curve-sketching-chord': { curves: [{ cls: 'curve', fn: (x) => x * x }], points: [['a', 0, 0], ['b', 2, 4], ['on-line', 1, 2], ['on-curve', 1, 1]], segs: [], desc: ['x^2', '(0, 0)', '(2, 4)', '(1, 2)', '(1, 1)', 'above the curve'] },
  'curve-sketching-falling-convex': { curves: [{ cls: 'curve', fn: (x) => Math.exp(-x) }], points: [['p', -1, E], ['q', 0, 1], ['r', 1, 1 / E]], segs: [[-1, E, -2.71828], [0, 1, -1], [1, 1 / E, -0.36788]], desc: ['-2.72', '-1', '-0.37', 'convex'] },
  'curve-sketching-flat-bowl': { curves: [{ cls: 'curve', fn: (x) => x ** 4, to: 0 }, { cls: 'curve', fn: (x) => x ** 4, from: 0 }], points: [['o', 0, 0]], segs: [], desc: ['x^4', 'second derivative is 0', 'convex'] },
  'curve-sketching-signs-min': { curves: [{ cls: 'curve', fn: (x) => x ** 4 }], points: [['point', 0, 0]], segs: [[-0.75, 0.75 ** 4, -4 * 0.75 ** 3], [0, 0, 0], [0.75, 0.75 ** 4, 4 * 0.75 ** 3]], desc: ['x^4', 'negative', 'positive', 'flat'] },
  'curve-sketching-signs-max': { curves: [{ cls: 'curve', fn: (x) => -(x ** 4) }], points: [['point', 0, 0]], segs: [[-0.75, -(0.75 ** 4), 4 * 0.75 ** 3], [0, 0, 0], [0.75, -(0.75 ** 4), -4 * 0.75 ** 3]], desc: ['-x^4', 'negative', 'positive', 'flat'] },
  'curve-sketching-signs-neither': { curves: [{ cls: 'curve', fn: (x) => (x - 1) ** 3 + 1 }], points: [['point', 1, 1]], segs: [[0.3, 1 - 0.343, 1.47], [1, 1, 0], [1.7, 1.343, 1.47]], desc: ['(x - 1)^3 + 1', '(1, 1)', 'positive', 'flat'] },
  'curve-sketching-cubic-axes': { curves: [{ cls: 'curve', fn: (x) => x * (x - 3) ** 2, from: -0.08, to: 0.1 }, { cls: 'curve', fn: (x) => x * (x - 3) ** 2, from: 2.66, to: 3.34 }], points: [['o', 0, 0], ['low', 3, 0]], segs: [], desc: ['(0, 0)', '(3, 0)', 'touches'] },
  'curve-sketching-cubic-ends': { curves: [{ cls: 'curve', fn: (x) => x * (x - 3) ** 2, from: -0.22, to: 0.1 }, { cls: 'curve', fn: (x) => x * (x - 3) ** 2, from: 2.66, to: 3.34 }, { cls: 'curve', fn: (x) => x * (x - 3) ** 2, from: 3.34, to: 4.14 }], points: [['o', 0, 0], ['low', 3, 0]], segs: [], desc: ['(0, 0)', '(3, 0)', 'goes up', 'goes down'] },
  'curve-sketching-cubic-turns': { curves: [{ cls: 'curve', fn: (x) => x * (x - 3) ** 2, from: -0.22, to: 0.1 }, { cls: 'curve', fn: (x) => x * (x - 3) ** 2, from: 0.72, to: 1.32 }, { cls: 'curve', fn: (x) => x * (x - 3) ** 2, from: 2.66, to: 3.34 }, { cls: 'curve', fn: (x) => x * (x - 3) ** 2, from: 3.34, to: 4.14 }], points: [['o', 0, 0], ['top', 1, 4], ['low', 3, 0]], segs: [[1, 4, 0], [3, 0, 0]], desc: ['(1, 4)', '(3, 0)', 'maximum', 'minimum'] },
  'curve-sketching-bell': { curves: [{ cls: 'curve', fn: (x) => Math.exp(-x * x), to: -Math.SQRT1_2 }, { cls: 'curve-b', fn: (x) => Math.exp(-x * x), from: -Math.SQRT1_2, to: Math.SQRT1_2 }, { cls: 'curve', fn: (x) => Math.exp(-x * x), from: Math.SQRT1_2 }], points: [['top', 0, 1], ['i1', -Math.SQRT1_2, Math.exp(-0.5)], ['i2', Math.SQRT1_2, Math.exp(-0.5)]], segs: [], desc: ['e^(-x^2)', '(0, 1)', 'root 2 over 2', 'concave', 'convex', 'asymptote'] },
  'curve-sketching-x-exp': { curves: [{ cls: 'curve', fn: fXexp }], points: [['top', 1, 1 / E], ['infl', 2, 2 / E ** 2]], segs: [], desc: ['(1, 1/e)', '(2, 2/e^2)', 'x-axis'] },
  'curve-sketching-ln-square': { curves: [{ cls: 'curve', fn: lnSq, from: 0.05 }], points: [['root', 1, 0], ['top', Math.sqrt(E), 1 / (2 * E)], ['infl', Math.exp(5 / 6), (5 / 6) * Math.exp(-5 / 3)]], segs: [], desc: ['(1, 0)', '1.65', '0.18', '2.30', '0.16', 'vertical asymptote'] },
  'curve-sketching-gradient-graph': { curves: [{ cls: 'curve', fn: (x) => x ** 3 - 3 * x + 2 }], points: [['zero', -2, 0], ['top', -1, 4], ['touch', 1, 0]], segs: [], desc: ['(-2, 0)', '(-1, 4)', '(1, 0)'] },
  'curve-sketching-q-exp': { curves: [{ cls: 'curve', fn: cExp }], points: [], segs: [], desc: ['curve C'], notDesc: ['-2e', '2 + sqrt', '(x^2', 'e^(-x)', '4.24', '-1', 'x = 2'] },
  'curve-sketching-q-wavy': { curves: [{ cls: 'curve', fn: cWavy, from: 0, to: 2 * PI }], points: [], segs: [], desc: ['2 pi'], notDesc: ['pi/3', '3 pi', 'x = pi', '(pi', 'sin', '= 3'] },
};
// Two graphs in one picture, so it has its own test (below) and is not in FIG.
const STACKED_PAIR_ID = 'curve-sketching-stacked-pair';
async function figures() {
  const { FIGURES, GEOM, ITEMS } = await import('../src/book/alevel/figures/curve-sketching.mjs');
  return { FIGURES: FIGURES as Record<string, () => string>, GEOM: GEOM as Record<string, { width: number; height: number; left: number; right: number; top: number; bottom: number; xmin: number; xmax: number; ymin: number; ymax: number }>, ITEMS: ITEMS as Record<string, { name: string; kind: string; x?: number; y?: number; text?: string }[]> };
}
const gx = (g: { left: number; right: number; width: number; xmin: number; xmax: number }, px: number) => g.xmin + ((px - g.left) / (g.width - g.left - g.right)) * (g.xmax - g.xmin);
const gy = (g: { top: number; bottom: number; height: number; ymin: number; ymax: number }, py: number) => g.ymin + (1 - (py - g.top) / (g.height - g.top - g.bottom)) * (g.ymax - g.ymin);

test('every curve and every tangent is read back from its drawn SVG and is what the page says', async () => {
  const { FIGURES, GEOM } = await figures();
  for (const [id, spec] of Object.entries(FIG)) {
    const svg = FIGURES[id]();
    const g = GEOM[id];
    const paths = [...svg.matchAll(/<path class="([^"]*)" d="([^"]*)"\/>/g)].map((m) => ({ cls: m[1], pieces: m[2].split('M').filter(Boolean).map((p) => p.split('L').map((q) => { const [a, b] = q.trim().split(' ').map(Number); return [gx(g, a), gy(g, b)] as [number, number]; })) }));
    expect(paths.map((p) => p.cls), id).toEqual(spec.curves.map((c) => c.cls));
    spec.curves.forEach((c, i) => {
      const pts = paths[i].pieces.flat();
      expect(pts.length, `${id} curve ${i}`).toBeGreaterThan(20);
      for (const [x, y] of pts) expect(Math.abs(y - c.fn(x)), `${id} curve ${i} at x=${x}`).toBeLessThan(0.012 * (g.ymax - g.ymin));
      if (c.from !== undefined) expect(Math.min(...pts.map((p) => p[0])), id).toBeGreaterThanOrEqual(c.from - 0.05);
      if (c.to !== undefined) expect(Math.max(...pts.map((p) => p[0])), id).toBeLessThanOrEqual(c.to + 0.05);
    });
    // straight pieces: tangents (class tangent or line) with the gradient the page says, through the marked point
    const lines = [...svg.matchAll(/<line class="(tangent|line|guide)" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"\/>/g)].map((m) => ({ cls: m[1], a: [gx(g, +m[2]), gy(g, +m[3])], b: [gx(g, +m[4]), gy(g, +m[5])] }));
    const drawn = lines.filter((l) => Math.abs(l.b[0] - l.a[0]) > 1e-6).map((l) => ({ ...l, m: (l.b[1] - l.a[1]) / (l.b[0] - l.a[0]) }));
    expect(drawn.length, `${id}: no stray straight pieces`).toBe(spec.segs.length);
    for (const [x0, y0, m] of spec.segs) {
      const hit = drawn.find((l) => Math.abs(l.m - m) < 0.02 * Math.max(1, Math.abs(m)) && Math.abs(l.a[1] + l.m * (x0 - l.a[0]) - y0) < 0.02 * (g.ymax - g.ymin));
      expect(hit, `${id}: a line of gradient ${m} through (${x0}, ${y0})`).toBeTruthy();
    }
    // every marked dot is where the page says
    const dots = [...svg.matchAll(/<circle class="(pt|pt-open)" data-name="([^"]*)" cx="([\d.-]+)" cy="([\d.-]+)" r="7"\/>/g)].map((m) => ({ name: m[2], x: gx(g, +m[3]), y: gy(g, +m[4]) }));
    expect(dots.map((d) => d.name).sort(), id).toEqual(spec.points.map((p) => p[0]).sort());
    for (const [name, x, y] of spec.points) { const d = dots.find((q) => q.name === name)!; expect(Math.abs(d.x - x), `${id} ${name} x`).toBeLessThan(0.01 * (g.xmax - g.xmin)); expect(Math.abs(d.y - y), `${id} ${name} y`).toBeLessThan(0.01 * (g.ymax - g.ymin)); }
    // the text alternative states every coordinate and label, and a question figure does not give the answer
    const desc = decode(/<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)![1]);
    for (const s of spec.desc) expect(desc, `${id} desc`).toContain(s);
    for (const s of spec.notDesc ?? []) expect(desc, `${id} desc must not contain "${s}"`).not.toContain(s);
  }
  // the points marked on the page are the stationary points and inflections the maths gives
  const tangents = [[0, 0], [2, -16], [3, 0]];
  for (const [x, m] of tangents) expect(D((t) => t ** 4 - 4 * t ** 3, x)).toBeCloseTo(m, 4);
  // a question curve visibly differs from a straight line: it strays by at least 20px from its chord
  for (const id of ['curve-sketching-q-exp', 'curve-sketching-q-wavy']) {
    const g = GEOM[id];
    const c = FIG[id].curves[0];
    const a = c.from ?? g.xmin;
    const b = c.to ?? g.xmax;
    const pxPerY = (g.height - g.top - g.bottom) / (g.ymax - g.ymin);
    let widest = 0;
    for (let i = 1; i < 20; i += 1) { const x = a + ((b - a) * i) / 20; widest = Math.max(widest, Math.abs(c.fn(x) - (c.fn(a) + ((c.fn(b) - c.fn(a)) * (x - a)) / (b - a)))); }
    expect(widest * pxPerY, id).toBeGreaterThan(20);
  }
});

test('the stacked pair: the lower curve has the gradient the upper graph shows, and the joined points line up', async () => {
  const { FIGURES, STACKED_PAIR: g } = await import('../src/book/alevel/figures/curve-sketching.mjs');
  const svg = (FIGURES as Record<string, () => string>)[STACKED_PAIR_ID]();
  type Band = { top: number; bottom: number; ymin: number; ymax: number };
  const fromPixels = (band: Band, px: number, py: number): [number, number] => [g.xmin + ((px - g.left) / (g.width - g.left - g.right)) * (g.xmax - g.xmin), band.ymin + ((band.bottom - py) / (band.bottom - band.top)) * (band.ymax - band.ymin)];
  const gradientGraph = (x: number) => x ** 3 - 3 * x + 2; // the page's f'(x)
  const paths = [...svg.matchAll(/<path class="([^"]*)" d="([^"]*)"\/>/g)].map((m) => ({ cls: m[1], pixels: [...m[2].matchAll(/[ML]([\d.-]+) ([\d.-]+)/g)].map((q) => [+q[1], +q[2]] as [number, number]) }));
  expect(paths.map((p) => p.cls)).toEqual(['curve', 'curve', 'curve-b', 'curve']);
  for (const [px, py] of paths[0].pixels) { const [x, y] = fromPixels(g.upper, px, py); expect(Math.abs(y - gradientGraph(x)), `upper graph at x = ${x}`).toBeLessThan(0.15); }
  const lowerPieces = paths.slice(1).map((p) => p.pixels.map(([px, py]) => fromPixels(g.lower, px, py)));
  for (const [x, y] of lowerPieces.flat()) expect(Math.abs(y - g.lowerFn(x)), `lower graph at x = ${x}`).toBeLessThan(0.1);
  for (const x of [-2.5, -2, -1, 0, 1, 1.8]) expect(D(g.lowerFn, x), `the gradient of f at ${x}`).toBeCloseTo(gradientGraph(x), 4);
  // solid where convex, dashed where concave: the pieces meet at the points of inflection
  expect(lowerPieces[1][0][0]).toBeCloseTo(-1, 1);
  expect(lowerPieces[1][lowerPieces[1].length - 1][0]).toBeCloseTo(1, 1);
  const dots = [...svg.matchAll(/<circle class="pt" data-panel="(upper|lower)" data-x="(-?\d)" cx="([\d.-]+)" cy="([\d.-]+)"/g)];
  expect(dots.map((d) => `${d[1]} ${d[2]}`)).toEqual(['upper -2', 'upper -1', 'upper 1', 'lower -2', 'lower -1', 'lower 1']);
  for (const [, panel, atX, cx, cy] of dots) {
    const [x, y] = fromPixels(panel === 'upper' ? g.upper : g.lower, +cx, +cy);
    expect(x).toBeCloseTo(+atX, 1);
    expect(y).toBeCloseTo(panel === 'upper' ? gradientGraph(+atX) : g.lowerFn(+atX), 1);
  }
});

test('every label is nearest its own dot, keeps 4px clear of every other label, and the picture lists the same items', async () => {
  const { FIGURES, GEOM, ITEMS } = await figures();
  expect(Object.keys(FIGURES).filter((id) => id !== STACKED_PAIR_ID).sort()).toEqual(Object.keys(FIG).sort());
  for (const [id, spec] of Object.entries(FIG)) {
    const svg = FIGURES[id]();
    const g = GEOM[id];
    const dots = [...svg.matchAll(/<circle class="(?:pt|pt-open)" data-name="([^"]*)" cx="([\d.-]+)" cy="([\d.-]+)"/g)].map((m) => ({ name: m[1], x: +m[2], y: +m[3] }));
    const labels = [...svg.matchAll(/<text[^>]*data-for="([^"]*)" x="([\d.-]+)" y="([\d.-]+)" text-anchor="(\w+)">([\s\S]*?)<\/text>/g)].map((m) => {
      const text = m[5].replace(/<[^>]+>/g, '').replace(/\u200b/g, '');
      const w = text.length * 13;
      const x0 = m[4] === 'start' ? +m[2] : m[4] === 'end' ? +m[2] - w : +m[2] - w / 2;
      return { name: m[1], text, x0, x1: x0 + w, y0: +m[3] - 24, y1: +m[3] + 8 };
    });
    for (const l of labels) {
      expect(l.x0, `${id} ${l.name} inside`).toBeGreaterThanOrEqual(0);
      expect(l.x1, `${id} ${l.name} inside`).toBeLessThanOrEqual(g.width);
      expect(l.y0).toBeGreaterThanOrEqual(0);
      expect(l.y1).toBeLessThanOrEqual(g.height);
    }
    for (let i = 0; i < labels.length; i += 1) for (let j = i + 1; j < labels.length; j += 1) {
      const a = labels[i];
      const b = labels[j];
      const gap = Math.max(Math.max(a.x0 - b.x1, b.x0 - a.x1), Math.max(a.y0 - b.y1, b.y0 - a.y1));
      expect(gap, `${id}: "${a.text}" and "${b.text}"`).toBeGreaterThanOrEqual(4);
    }
    const dist = (l: { x0: number; x1: number; y0: number; y1: number }, d: { x: number; y: number }) => Math.hypot(Math.max(l.x0 - d.x, 0, d.x - l.x1), Math.max(l.y0 - d.y, 0, d.y - l.y1));
    // a label keeps clear of every dot but its own, and no label sits on a dot
    for (const l of labels) for (const d of dots) expect(dist(l, d), `${id}: "${l.text}" clear of dot ${d.name}`).toBeGreaterThan(7);
    for (const d of dots) {
      const l = labels.find((q) => q.name === d.name);
      const want = ITEMS[id].find((i) => i.name === d.name)!.text;
      if (!want) { expect(l, `${id} ${d.name} has no label`).toBeUndefined(); continue; }
      expect(l, `${id} ${d.name} label`).toBeTruthy();
      expect(l!.text.replace(/\u2212/g, '-'), `${id} ${d.name} text`).toBe(want.replace(/\^/g, ''));
      expect(dist(l!, d) - 7, `${id} ${d.name} within 30px of its dot`).toBeLessThanOrEqual(30);
      for (const o of dots) if (o !== d) expect(dist(l!, o), `${id} ${d.name} nearer its own dot than ${o.name}`).toBeGreaterThan(dist(l!, d));
    }
    expect(ITEMS[id].filter((i) => i.kind === 'point').length, id).toBe(spec.points.length);
    // every curve name on the picture is written beside the curve it names
    expect(labels.length, `${id} labels`).toBe(ITEMS[id].filter((i) => i.text).length);
  }
});

test('every figure on the page exists, is used once, and every figure file entry is used', async () => {
  const { FIGURES } = await figures();
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);
  expect(new Set(used).size).toBe(used.length);
  expect([...used].sort()).toEqual(Object.keys(FIGURES).sort());
  // the question figures sit in a question, straight after the question text
  expect(SOURCE).toMatch(/<\/p>\r?\n      <figure class="qfig-lg">\{fig:curve-sketching-q-exp\}/);
  expect(SOURCE).toMatch(/<\/p>\r?\n      <figure class="qfig-lg">\{fig:curve-sketching-q-wavy\}/);
  // every concept lesson has a figure: lessons 1 to 6 each show at least one
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    if (/<h2>\d+\. /.test(chunk)) expect(chunk, chunk.slice(0, 80)).toMatch(/\{fig:curve-sketching-[a-z-]+\}/);
  }
});

test('at 320px every figure label is at least 12px tall and nothing leaves its picture', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/curve-sketching.html');
  const small = await page.evaluate(() => [...document.querySelectorAll('main svg.graph-svg text')].map((t) => ({ s: t.textContent, h: t.getBoundingClientRect().height })).filter((t) => t.h > 0 && t.h < 12).map((t) => t.s + ' ' + t.h.toFixed(1)));
  expect(small).toEqual([]);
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
});

// ---------- the page itself ----------
test('the page follows the book rules: calculator, links, markers, language, counts', async () => {
  expect(SOURCE).toMatch(/<main class="book strand-al-differentiation" data-book-page="topic" data-topic="curve-sketching" data-calc="scientific">/);
  expect((SOURCE.match(/data-calc=/g) ?? []).length).toBe(1);
  expect([...SOURCE].filter((c) => c.charCodeAt(0) > 126)).toEqual([]);
  expect(SOURCE).not.toMatch(/\b(just|simply|obviously|easy|easily|clearly)\b/i);
  expect(SOURCE).not.toMatch(/data-[a-z-]+="[^"]*[<>][^"]*"/);
  expect(SOURCE).not.toMatch(/\b(always|every|all) (exam )?boards?\b/i);
  expect(SOURCE).not.toMatch(/\{m:[^}]*&[a-z]+;/); // no entity inside the maths shorthand
  const qs = questions();
  expect(qs.length).toBeGreaterThanOrEqual(30);
  expect(qs.length).toBe(56); // 54 and the two "Push it!" questions
  expect(qs.filter((q) => /data-type="mc"/.test(q.block)).length).toBe(20);
  for (const q of qs) {
    expect((q.block.match(/class="solution"/g) ?? []).length, q.plain.slice(0, 40)).toBe(1);
    expect((q.block.match(/class="ladder"/g) ?? []).length, q.plain.slice(0, 40)).toBe(1);
    expect(q.hints.length, q.plain.slice(0, 40)).toBeGreaterThanOrEqual(2);
  }
  // no option of a multiple-choice question is made only of maths markup, and none contains an HTML tag
  for (const m of SOURCE.matchAll(/<li data-correct>([\s\S]*?)<\/li>|<li data-why="[^"]*">([\s\S]*?)<\/li>/g)) expect(m[1] ?? m[2], m[1] ?? m[2]).not.toMatch(/\{m:|over|root|</);
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const row = (TOPICS as { id: string; needs: string[]; status: string; words: string[]; year: number; strand: string }[]).find((t) => t.id === 'curve-sketching')!;
  expect(row.status).toBe('live');
  expect(row.year).toBe(2);
  expect(row.needs).toEqual(['differentiation-rules']);
  const first = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)![1];
  const warm = /<h2>Warm-up[\s\S]*?<\/section>/.exec(SOURCE)![0];
  for (const n of row.needs) { expect(first, n).toContain(`href="${n}.html"`); expect(warm, n).toContain(`href="${n}.html"`); }
  const { GLOSSARY } = await import('../src/book/alevel/glossary.mjs');
  const ids = new Set((GLOSSARY as { id: string }[]).map((g) => g.id));
  for (const w of row.words) expect(ids.has(w), w).toBe(true);
  for (const m of SOURCE.matchAll(/\{term:([a-z0-9-]+)/g)) expect(ids.has(m[1]), m[1]).toBe(true);
  // every glossary word in the strip is used on the page as a {term:...}, or is one the lessons teach
  for (const w of ['convex', 'concave', 'point-of-inflection', 'stationary-point-of-inflection', 'inflection-test', 'second-derivative', 'stationary-point', 'nature-of-stationary-point', 'sketch', 'end-behaviour', 'asymptote']) expect(SOURCE, w).toContain(`{term:${w}`);
  const h1 = /<h2>(1\.[^<]*)<\/h2>/.exec(SOURCE)![1];
  expect(SOURCE).toContain(`href="#s-${plain(h1).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}"`);
  expect(SOURCE).toContain('Check your own board&rsquo;s booklet');
  expect(SOURCE).toContain('press RAD in the DEG | RAD switch');
  expect((SOURCE.match(/class="flip-section"/g) ?? []).length).toBe(1);
  expect(SOURCE).toContain('<h2>Where this goes next</h2>');
  expect((SOURCE.match(/<h2>\d+\. /g) ?? []).length).toBe(6);
  expect((SOURCE.match(/<section class="ckw">/g) ?? []).length).toBeGreaterThanOrEqual(6);
  // the syllabus row has no board tag, so no board marker appears, and no formula is marked as one to learn
  expect(SOURCE).not.toMatch(/\[(AQA|Edx|OCR|MEI)\]/);
  // every definition the lessons give states its condition
  for (const re of [/changes sign/, /not enough/, /exist/, /immediately before and immediately after/, /x>0/, /never 0/, /Convex and concave are about the bend/]) expect(SOURCE, String(re)).toMatch(re);
  // the Exam style section has at least two mixed-area questions (quadratic formula, trigonometry, logarithms, exponentials)
  const exam = SOURCE.slice(SOURCE.indexOf('<section class="exam-section">'), SOURCE.indexOf('<section class="section-alt">'));
  for (const re of [/quadratic formula/, /sin\(x\)/, /ln x/, /e\^\(-x\)/]) expect(exam, String(re)).toMatch(re);
  // each exam part states its marks, and the mark scheme adds up to them
  const parts = exam.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"'));
  expect(parts.length).toBe(12);
  for (const p of parts) {
    const marks = Number(/data-marks="(\d+)"/.exec(p)![1]);
    expect(p, 'marks in the text').toContain(`[${marks} marks]`);
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(p)![1];
    expect([...scheme.matchAll(/<b>[MAB]1<\/b>/g)].length, plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(p)![1]).slice(0, 50)).toBe(marks);
  }
  // the wording the review fixed
  expect(SOURCE).toContain('Convex and concave are about the bend, not about whether the curve goes up or down.');
  expect(SOURCE).toContain('This course uses the shorter words.');
  expect(SOURCE).toContain('Every derivative of a trigonometric function on this page needs radians.');
  expect(SOURCE).toContain('Type it like (x^2+2x)e^(-x).');
  expect(SOURCE).toContain('Type it like 3+sqrt(2).');
  expect(SOURCE).toContain('Type it like sqrt(3).');
  expect(SOURCE).toContain('Type it like e^(2/3).');
  expect(SOURCE).toContain('Give your answer in terms of pi. Type it like pi/5.');
});

test('the glossary entries this page adds are Year 2 differentiation terms, and the Year 1 point of inflection stays Year 1', async () => {
  const { GLOSSARY } = await import('../src/book/alevel/glossary.mjs');
  type Entry = { id: string; level: string; strand: string; def: string; example: unknown; see?: string[] };
  const entry = (id: string) => (GLOSSARY as Entry[]).find((x) => x.id === id)!;
  for (const id of ['stationary-point-of-inflection', 'inflection-test']) {
    const g = entry(id);
    expect(g, id).toBeTruthy();
    expect(g.level).toBe('Y2');
    expect(g.strand).toBe('al-differentiation');
    expect(g.def).not.toMatch(/\{m:/);
    expect(g.example).toBeTruthy();
    for (const s of g.see ?? []) expect(entry(s), `${id} see ${s}`).toBeTruthy();
  }
  const infl = entry('point-of-inflection');
  expect(infl.level).toBe('Y1');
  expect(infl.def).toMatch(/convex to concave/);
  expect(infl.def).not.toMatch(/Year 2 gives/);
  for (const s of infl.see ?? []) expect(entry(s), `point-of-inflection see ${s}`).toBeTruthy();
});

test('no blank of a "Now you finish it" box is printed in its own step or the next one', () => {
  const faded = [...SOURCE.matchAll(/<div class="worked faded">([\s\S]*?)<\/div>/g)].map((m) => m[1]);
  expect(faded.length).toBe(6);
  const norm = (t: string) => plain(t).toLowerCase().replace(/[\s*]/g, '');
  const problems: string[] = [];
  for (const f of faded) {
    const steps = [...(/<ol class="steps">([\s\S]*?)<\/ol>/.exec(f)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
    steps.forEach((step, i) => {
      for (const b of step.matchAll(/class="blank" data-answers="([^"]*)"/g)) {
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

test('no keyed number or function in a practice, review or exam question is a worked example\'s result', () => {
  const workedText = [...SOURCE.matchAll(/<div class="worked[^"]*">([\s\S]*?)<\/div>/g)].map((m) => plain(m[1])).join(' | ');
  const compact = workedText.toLowerCase().replace(/[\s*]/g, '');
  const start = SOURCE.indexOf('<h2>1. ');
  const qs = questions().filter((q) => SOURCE.indexOf(q.block.slice(0, 200)) > start && q.answers.length > 0);
  expect(qs.length).toBeGreaterThan(25);
  const problems: string[] = [];
  for (const q of qs) {
    for (const k0 of q.answers) {
      const k = decode(k0).replace(/\s+/g, '');
      if (/^-?\d+(\.\d+)?$/.test(k)) {
        const t = k.replace('-', '');
        if (t.length < 3) continue; // a number of one or two digits turns up in any working
        if (new RegExp(`(^|[^\\d.])${t.replace('.', '\\.')}($|[^\\d.])`).test(workedText)) problems.push(`${q.plain.slice(0, 50)}: the key ${k} appears in a worked example`);
      } else if (k.length >= 8 && compact.includes(k.toLowerCase().replace(/\*/g, ''))) problems.push(`${q.plain.slice(0, 50)}: the key ${k} appears in a worked example`);
    }
  }
  expect(problems).toEqual([]);
});

test('the syllabus row for this topic is untagged, so the page carries no board marker, and the notes about points of inflection hold', () => {
  const doc = readFileSync(join(ROOT, 'docs', 'alevel-pure-syllabus.md'), 'utf8');
  const row = /\| `curve-sketching` \|([^\n]*)/.exec(doc)![1];
  expect(row).not.toMatch(/\[(AQA|Edx|OCR|MEI)\]/);
  expect(row).toContain('points of inflection, stationary and not');
  expect(doc).toContain('Convexity, concavity and the second-derivative test for inflection stay in Year 2, in `curve-sketching`.');
});

// Brackets on every trig function (spec 3.3, B5). The page source and the figure text write each sin, cos, tan, sec,
// cosec and cot with its angle in brackets, so 2 sin(x) cos(x) is never misread.
test('every sin, cos, tan, sec, cosec and cot on the page and in its figures takes its angle in brackets', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/curve-sketching.mjs');
  const figures = FIGURES as Record<string, () => string>;
  const figureText = Object.keys(figures).map((id) => figures[id]());
  const pageSourceWithoutAnswers = SOURCE.replace(/data-(answers|if)="[^"]*"/g, 'data-$1=""');
  expect([...unbracketedTrigSnippets(pageSourceWithoutAnswers), ...figureText.flatMap(unbracketedTrigSnippets)]).toEqual([]);
});

// ---------- "Push it!": the two questions that end the page, each recomputed here (test/support/push-it.ts compares) ----------
const isPushIt = push.isPushItQuestion('curve-sketching.html');

test('"Push it!": y = x^4 + 4x^3 + cx^2 has no point of inflection for c >= 6, and 2^4 = 4^2 is the only whole-number pair', async () => {
  // the second derivative, from the curve itself, changes sign somewhere or it does not
  const secondDerivative = (c: number) => (x: number) => { const y = (t: number) => t ** 4 + 4 * t ** 3 + c * t * t; const h = 1e-3; return (y(x + h) - 2 * y(x) + y(x - h)) / (h * h); };
  for (const x of [-2, 0.5, 3]) expect(secondDerivative(4)(x)).toBeCloseTo(12 * x * x + 24 * x + 8, 4);
  const exactSecond = (c: number) => (x: number) => 12 * x * x + 24 * x + 2 * c;
  // a million times the second derivative at x = step/1000, in whole numbers, so that a value of exactly 0 is not lost to rounding
  const scaledSecond = (c: number, step: number) => 12 * step * step + 24000 * step + Math.round(2 * c * 1e6);
  for (const step of [-2500, 0, 1700]) expect(scaledSecond(5.9, step) / 1e6).toBeCloseTo(exactSecond(5.9)(step / 1000), 9);
  // a change of sign is from the last value that was not 0 to the next one that is not 0 (a root can fall exactly on a step)
  const hasNoInflection = (c: number) => {
    let lastSign = 0;
    for (let step = -20000; step <= 20000; step += 1) { const sign = Math.sign(scaledSecond(c, step)); if (sign !== 0 && lastSign !== 0 && sign !== lastSign) return false; if (sign !== 0) lastSign = sign; }
    return true;
  };
  const samples = [-4, 0, 5, 5.9, 5.99, 6, 6.01, 7, 30];
  expect(exactSecond(6)(-1)).toBe(0); // at c = 6 the second derivative is 0 at one point, and does not change sign
  const below = samples.filter((c) => c < 6);
  const above = samples.filter((c) => c > 6);
  const wrongDirection = push.typedAs('c below 6 (with or without 6)', (typed) => below.every((c) => push.typedInequalityHolds(typed, 'c', c)) && above.every((c) => !push.typedInequalityHolds(typed, 'c', c)));

  // a^b = b^a for whole numbers 1 <= a < b <= 200, exactly
  const equalPairs: number[][] = [];
  const nearMisses: number[][] = [];
  for (let a = 1n; a <= 200n; a += 1n) for (let b = a + 1n; b <= 200n; b += 1n) {
    const gap = a ** b - b ** a;
    if (gap === 0n) equalPairs.push([Number(a), Number(b)]);
    if (a > 1n && (gap === 1n || gap === -1n)) nearMisses.push([Number(a), Number(b)]);
  }
  expect(equalPairs).toHaveLength(1);
  expect(nearMisses).toEqual([[2, 3]]);
  await push.expectPushIt('curve-sketching.html', [
    { find: 'has no point of inflection', key: push.inequality(hasNoInflection, 'c', samples), accept: ['c>=6', '6<=c', 'c >= 6'], reject: ['c>6', 'c<=6', 'c=6', 'c>=5'], slips: [
      { typed: 'c>6', is: push.inequality((c) => hasNoInflection(c) && c !== 6, 'c', samples), says: /Test c=6/ },
      { typed: 'c<=6', is: wrongDirection, says: /Check the direction/ }] },
    { find: 'There is only one such pair', key: push.numbersInOrder(equalPairs[0]), accept: ['2,4', 'a=2,b=4', '2, 4'], reject: ['4,2', '2,3', '2,2'], slips: [
      { typed: '2,3', is: push.numbersInOrder(nearMisses[0]), says: /They are close, but they are not equal/ },
      { typed: '4,2', is: push.numbersInOrder([...equalPairs[0]].reverse()), says: /right numbers in the wrong order/ }] },
  ]);
});
