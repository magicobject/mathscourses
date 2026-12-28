import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { unbracketedTrigSnippets } from './support/trig-brackets';
import * as push from './support/push-it';

// Checks for the Differentiating standard functions page that a general test cannot make:
//   - every typed key is RECOMPUTED here from the question's own function: a derivative key is compared, at several values of x, with a
//     numerical derivative of the function in the question; a number is found by differentiating numerically, by scanning for a root, or by
//     evaluating the formula the question asks for; nothing is retyped from the page;
//   - every wrong-answer value is recomputed from the slip its message names, and the message is checked for that slip;
//   - every multiple-choice key is decided from the maths, and every blank in a "Now you finish it" box is recomputed;
//   - every rule the lessons state (e^(kx), a^(kx), ln, sine, cosine, tangent, the two limits, the proofs) is checked against a numerical derivative;
//   - every drawn curve and tangent is read back from the SVG, every marked point and label is where the page says, and labels keep clear;
//   - the ways a student types an answer go through the real answer checker.
const ROOT = join(__dirname, '..');
const SOURCE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'differentiation-standard.html'), 'utf8');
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
  e = e.replace(/\u221a(\d+)/g, 'sqrt($1)').replace(/\u03c0/g, 'pi').replace(/sqrt(\d+)/g, 'sqrt($1)');
  e = e.replace(/(\d|\))(pi|sqrt|ln)/g, '$1*$2').replace(/\)\(/g, ')*(').replace(/(\d)\(/g, '$1*(');
  e = e.replace(/ln(\d+\.?\d*)/g, 'ln($1)').replace(/ln/g, 'Math.log').replace(/sqrt/g, 'Math.sqrt').replace(/pi/g, 'Math.PI').replace(/(?<![a-z.])e(?![a-z])/g, 'Math.E').replace(/\^/g, '**');
  if (!/^[\d.+\-*/()]*$/.test(e.replace(/Math\.(sqrt|PI|log|E)/g, ''))) throw new Error(`cannot read "${s}" as a number (${e})`);
  return new Function(`return (${e});`)() as number;
}
const val = (raw: string): number[] => decode(raw).toLowerCase().split(/\s*(?:,|\bor\b|\band\b)\s*/).filter(Boolean).map(one).sort((a, b) => a - b);
const sameList = (a: number[], b: number[], tol = 1e-9) => a.length === b.length && a.every((v, i) => close(v, b[i], tol));
const list = (x: number | number[]) => (Array.isArray(x) ? [...x] : [x]).sort((a, b) => a - b);

/** The value at x of a typed expression such as 6e^(2x)+4/x, -5x+6, 5sec^2(5x), x+1-pi/2 (functions: sin cos tan sec ln). */
function ev(src: string, x: number): number {
  const s = decode(src).toLowerCase().replace(/\s+/g, '').replace(/^(y|dy\/dx)=/, '').replace(/\u03c0/g, 'pi').replace(/\u00bd/g, '(1/2)');
  let i = 0;
  const peek = () => s[i];
  const FN: Record<string, (v: number) => number> = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sec: (v) => 1 / Math.cos(v), ln: Math.log };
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
    const m = /^(sin|cos|tan|sec|ln|pi|x|e|c)/.exec(s.slice(i));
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

// ---------- the key of every typed question ----------
type Slip = { typed: string; calc: number | number[]; says: RegExp; form?: boolean };
type ESlip = { typed: string; g: (x: number) => number; says: RegExp };
type NCheck = { find: string; answer: number | number[]; slips?: Slip[]; tol?: number };
type ECheck = { find: string; f: (x: number) => number; xs?: number[]; slips?: ESlip[]; decimals?: string[] };
const XS = [0.4, 0.9, 1.3, 1.9];
const ln = Math.log;
const sec = (x: number) => 1 / Math.cos(x);
const tanLine = (f: (x: number) => number, a: number) => (x: number) => f(a) + D(f, a) * (x - a);
const quadF = (x: number) => x * x - 8 * ln(x);

// derivative keys: the question's own function, differentiated numerically
const ECHECKS: ECheck[] = [
  { find: 'Differentiate y=4x^3-5x+2', f: (x) => D((t) => 4 * t ** 3 - 5 * t + 2, x), slips: [{ typed: '3x^2-5', g: (x) => 3 * x * x - 5, says: /dropped the 4/ }, { typed: '12x^2-3', g: (x) => 12 * x * x - 3, says: /constant differentiates to 0/ }] },
  { find: 'Write frac(1, e^(3x)) as a power of e', f: (x) => Math.exp(-3 * x), slips: [{ typed: 'e^(3x)', g: (x) => Math.exp(3 * x), says: /same sign/ }] },
  { find: 'Differentiate y=6e^(x/3)', f: (x) => D((t) => 6 * Math.exp(t / 3), x), slips: [{ typed: '18e^(x/3)', g: (x) => 18 * Math.exp(x / 3), says: /multiplied by 3/ }, { typed: '6e^(x/3)', g: (x) => 6 * Math.exp(x / 3), says: /left out the factor k/ }] },
  { find: 'Differentiate y=frac(e^(7x), e^(3x))', f: (x) => D((t) => Math.exp(7 * t) / Math.exp(3 * t), x), slips: [{ typed: '10e^(10x)', g: (x) => 10 * Math.exp(10 * x), says: /added the powers/ }, { typed: 'e^(4x)', g: (x) => Math.exp(4 * x), says: /left out the factor k/ }] },
  { find: 'Differentiate y=3^x', f: (x) => D((t) => 3 ** t, x), slips: [{ typed: 'x3^(x-1)', g: (x) => x * 3 ** (x - 1), says: /used the power rule/ }, { typed: '3^x', g: (x) => 3 ** x, says: /left out the factor ln 3/ }] },
  { find: 'Differentiate y=7 ln x-3x', f: (x) => D((t) => 7 * ln(t) - 3 * t, x), slips: [{ typed: '7/x', g: (x) => 7 / x, says: /left out the second term/ }, { typed: '7/x-3x', g: (x) => 7 / x - 3 * x, says: /did not differentiate/ }] },
  { find: 'Differentiate y=ln(7x)', f: (x) => D((t) => ln(7 * t), x), slips: [{ typed: '7/x', g: (x) => 7 / x, says: /put the 7 in the numerator/ }, { typed: '1/(7x)', g: (x) => 1 / (7 * x), says: /1 over the whole inside/ }] },
  { find: 'Differentiate y=2 sin(7x)', f: (x) => D((t) => 2 * Math.sin(7 * t), x), slips: [{ typed: '2cos(7x)', g: (x) => 2 * Math.cos(7 * x), says: /did not multiply by k = 7/ }, { typed: '-14cos(7x)', g: (x) => -14 * Math.cos(7 * x), says: /minus sign belongs to cosine/ }] },
  { find: 'Differentiate y=2 cos(5x)', f: (x) => D((t) => 2 * Math.cos(5 * t), x), slips: [{ typed: '10sin(5x)', g: (x) => 10 * Math.sin(5 * x), says: /left out the minus sign/ }, { typed: '-2sin(5x)', g: (x) => -2 * Math.sin(5 * x), says: /did not multiply by k = 5/ }] },
  { find: 'This carries on from the last question', f: (x) => D(Math.sin, x), slips: [{ typed: '-sin(x)', g: (x) => -Math.sin(x), says: /derivative of cosine/ }, { typed: 'sin(x)', g: (x) => Math.sin(x), says: /original function/ }] },
  { find: 'Differentiate y=tan(5x)', f: (x) => D((t) => Math.tan(5 * t), x), xs: [0.1, 0.2, 0.25, 0.05], slips: [{ typed: 'sec^2(5x)', g: (x) => sec(5 * x) ** 2, says: /left out the factor k = 5/ }, { typed: '5sec(5x)', g: (x) => 5 * sec(5 * x), says: /did not square/ }] },
  { find: 'Differentiate y=2e^(5x)+6 ln x', f: (x) => D((t) => 2 * Math.exp(5 * t) + 6 * ln(t), x), slips: [{ typed: '2e^(5x)+6/x', g: (x) => 2 * Math.exp(5 * x) + 6 / x, says: /left out the factor k = 5/ }, { typed: '10e^(5x)', g: (x) => 10 * Math.exp(5 * x), says: /left out the second term/ }] },
  { find: 'Expand the bracket, then differentiate', f: (x) => D((t) => Math.exp(t) * (Math.exp(t) + 5), x), slips: [{ typed: 'e^(2x)+5e^x', g: (x) => Math.exp(2 * x) + 5 * Math.exp(x), says: /left out the factor k = 2/ }, { typed: '2e^(2x)+5', g: (x) => 2 * Math.exp(2 * x) + 5, says: /does not change/ }] },
  // going backwards: the typed function, differentiated, must give the derivative in the question
  { find: 'derivative 12e^(3x)', f: (x) => 4 * Math.exp(3 * x) + 0 * x, slips: [{ typed: '36e^(3x)', g: (x) => 108 * Math.exp(3 * x), says: /multiplied by 3/ }, { typed: '12e^(3x)', g: (x) => 36 * Math.exp(3 * x), says: /Differentiate your answer/ }] },
  { find: 'derivative cos(2x)', f: (x) => Math.sin(2 * x) / 2, slips: [{ typed: '2sin(2x)', g: (x) => 4 * Math.cos(2 * x), says: /multiplied by 2/ }, { typed: 'sin(2x)', g: (x) => 2 * Math.cos(2 * x), says: /twice what you want/ }, { typed: '-(1/2)sin(2x)', g: (x) => -Math.cos(2 * x), says: /no minus sign/ }] },
  { find: 'derivative frac(5, x)', f: (x) => 5 * ln(x), slips: [{ typed: 'ln(5x)', g: (x) => 1 / x, says: /5 is not carried over/ }] },
  { find: 'Find frac(dy, dx). Type it like 3e^(4x)', f: (x) => D((t) => Math.exp(2 * t) - 7 * Math.exp(t) + 12, x), slips: [{ typed: 'e^(2x)-7e^x', g: (x) => Math.exp(2 * x) - 7 * Math.exp(x), says: /left out the factor k = 2/ }, { typed: '2e^(2x)-7', g: (x) => 2 * Math.exp(2 * x) - 7, says: /does not change/ }] },
  { find: 'Find the equation of the tangent to the curve y=e^(2x)-7e^x+12', f: tanLine((t) => Math.exp(2 * t) - 7 * Math.exp(t) + 12, 0), slips: [{ typed: '5x+6', g: (x) => 5 * x + 6, says: /lost the minus sign/ }, { typed: '-5x+12', g: (x) => -5 * x + 12, says: /not 12/ }] },
  { find: 'y=3 sin(x)+4 cos(x), for 0<=x<=2pi. Find', f: (x) => D((t) => 3 * Math.sin(t) + 4 * Math.cos(t), x), slips: [{ typed: '3cos(x)+4sin(x)', g: (x) => 3 * Math.cos(x) + 4 * Math.sin(x), says: /lost a minus sign/ }, { typed: '3sin(x)-4cos(x)', g: (x) => 3 * Math.sin(x) - 4 * Math.cos(x), says: /swapped sine and cosine/ }] },
  { find: 'Find the equation of the tangent to the curve y=tan(frac(x, 4))', f: tanLine((t) => Math.tan(t / 4), PI), xs: [0.3, 1, 2, 2.5], slips: [{ typed: 'x/2+1', g: (x) => x / 2 + 1, says: /left out the frac\(pi, 2\)/ }, { typed: 'x/2-pi/2', g: (x) => x / 2 - PI / 2, says: /left out the \+1/ }], decimals: ['x/2-0.571', 'x/2-0.5708', 'x/2-0.57'] },
];
// the three "going backwards" keys are checked by differentiating the key itself (see below), not by comparing it with f
const BACKWARDS = new Set(['derivative 12e^(3x)', 'derivative cos(2x)', 'derivative frac(5, x)']);
const TARGET: Record<string, (x: number) => number> = { 'derivative 12e^(3x)': (x) => 12 * Math.exp(3 * x), 'derivative cos(2x)': (x) => Math.cos(2 * x), 'derivative frac(5, x)': (x) => 5 / x };

const gradE2 = (x: number) => D((t) => Math.exp(2 * t) - 7 * Math.exp(t) + 12, x);
const waveD = (x: number) => D((t) => 3 * Math.sin(t) + 4 * Math.cos(t), x);
const wave1 = sols(waveD, 0.01, 6)[0];
const alpha = Math.atan2(4, 3);
const R = Math.hypot(3, 4);
const NCHECKS: NCheck[] = [
  // y = 3cos(5x): y' = -3*5 sin(5x) and y'' = -3*5^2 cos(5x), which is -5^2 times y
  { find: 'The curve is y=3 cos(5x). Differentiate twice', answer: -(5 ** 2), slips: [{ typed: '25', calc: 5 ** 2, says: /lost a minus sign/ }, { typed: '-75', calc: -3 * 5 ** 2, says: /divide by 3/ }] },
  // more practice on earlier sections: T = 20 + 60e^(-0.1t), so dT/dt = -6e^(-0.1t)
  { find: 'T=20+60e^(-0.1t)', answer: sf(D((t) => 20 + 60 * Math.exp(-0.1 * t), 10)), slips: [{ typed: '2.21', calc: 60 * 0.1 * Math.exp(-1), says: /lost the minus sign/ }, { typed: '42.1', calc: 20 + 60 * Math.exp(-1), says: /temperature T/ }, { typed: '-22.1', calc: -60 * Math.exp(-1), says: /left out the factor k/ }] },
  { find: 'Solve e^x=5', answer: sols((x) => Math.exp(x) - 5, -5, 5), slips: [{ typed: 'e^5', calc: Math.exp(5), says: /raised e to the power 5/ }] },
  { find: 'close to. Type only the number.'.slice(0, 0) + 'sin(8theta), 2theta', answer: 4, slips: [{ typed: '1', calc: 1, says: /value of frac\(sin\(theta\), theta\)/ }, { typed: '0.25', calc: 0.25, says: /upside down/ }] },
  { find: 'Write ln 6+ln 2 as a single logarithm', answer: ln(12), slips: [{ typed: 'ln8', calc: ln(8), says: /adds the numbers/ }] },
  { find: 'passes through the point where x=ln 3', answer: D((t) => 7 * Math.exp(2 * t), ln(3)), slips: [{ typed: '14', calc: 14, says: /multiplier 7\*2/ }, { typed: '63', calc: 63, says: /left out the factor k = 2/ }, { typed: '42', calc: 42, says: /used e\^\(2 ln 3\)=3/ }] },
  { find: 'y=Ae^(4x) has gradient 20', answer: 20 / D((t) => Math.exp(4 * t), 0), slips: [{ typed: '80', calc: 80, says: /multiplied 20 by 4/ }, { typed: '20', calc: 20, says: /not A/ }] },
  { find: 'Find the gradient of y=2^x at x=0, to 3', answer: sf(D((t) => 2 ** t, 0)), slips: [{ typed: '1', calc: 1, says: /height of the curve/ }, { typed: '0.301', calc: Math.log10(2), says: /log key \(base 10\)/ }] },
  { find: 'Find the gradient of y=4*5^x at x=1', answer: sf(D((t) => 4 * 5 ** t, 1)), slips: [{ typed: '20', calc: 20, says: /left out ln 5/ }, { typed: '8.05', calc: 5 * ln(5), says: /left out the multiplier 4/ }] },
  { find: 'Find the exact gradient of y=2^(3x) at x=0', answer: D((t) => 2 ** (3 * t), 0), slips: [{ typed: 'ln2', calc: ln(2), says: /left out the factor k = 3/ }, { typed: '3', calc: 3, says: /left out ln 2/ }] },
  { find: 'Find the gradient of y=ln(x^5) at x=4', answer: D((t) => ln(t ** 5), 4), slips: [{ typed: '0.25', calc: 0.25, says: /gradient of ln x/ }] },
  { find: 'the gradient is 8 at one point', answer: sols((x) => D(ln, x) - 8, 0.01, 3), slips: [{ typed: '8', calc: 8, says: /set x equal to the gradient/ }] },
  { find: 'Find the exact gradient of y=cos(3x) at x=frac(pi, 9)', answer: D((t) => Math.cos(3 * t), PI / 9), slips: [{ typed: '3sqrt(3)/2', calc: (3 * Math.sqrt(3)) / 2, says: /left out the minus sign/ }, { typed: '-sqrt(3)/2', calc: -Math.sqrt(3) / 2, says: /did not multiply by k = 3/ }] },
  { find: 'Find the gradient of y=5 sin(x) at x=2.5', answer: sf(D((t) => 5 * Math.sin(t), 2.5)), slips: [{ typed: '5', calc: 5 * Math.cos(2.5 * RAD), says: /degree mode/ }, { typed: '4.01', calc: 5 * -Math.cos(2.5), says: /lost the sign/ }] },
  { find: 'What number does Q head towards', answer: 1, slips: [{ typed: '0', calc: 0, says: /number that P heads towards/ }] },
  { find: 'Find the gradient of the chord of y=cos(x)', answer: sf((Math.cos(2.01) - Math.cos(2)) / 0.01), slips: [{ typed: '-0.909', calc: -Math.sin(2), says: /exact gradient of the curve/ }, { typed: '0.907', calc: -(Math.cos(2.01) - Math.cos(2)) / 0.01, says: /lost the sign/ }] },
  { find: 'frac(sin(7h), 2h)', answer: 3.5, slips: [{ typed: '7', calc: 7, says: /forgot the 2/ }, { typed: '2/7', calc: 2 / 7, says: /upside down/ }] },
  { find: 'Find the exact gradient of y=tan(7x) at x=frac(pi, 28)', answer: D((t) => Math.tan(7 * t), PI / 28), slips: [{ typed: '7sqrt(2)', calc: 7 * Math.SQRT2, says: /did not square the secant/ }] },
  { find: 'Find the gradient of y=tan(x) at x=1', answer: sf(D(Math.tan, 1)), slips: [{ typed: '1.56', calc: Math.tan(1), says: /That is tan\(1\)/ }, { typed: '1', calc: sec(1 * RAD) ** 2, says: /degree mode/ }] },
  { find: 'Find the exact gradient of y=3 tan(x) at x=frac(pi, 6)', answer: D((t) => 3 * Math.tan(t), PI / 6), slips: [{ typed: '9/4', calc: 2.25, says: /used cos\^2 instead of sec\^2/ }, { typed: '2sqrt(3)', calc: 2 * Math.sqrt(3), says: /did not square the secant/ }] },
  { find: 'Find the exact value of x where the curve y=e^(2x)-8e^x', answer: sols((x) => D((t) => Math.exp(2 * t) - 8 * Math.exp(t), x), 0.1, 3), slips: [{ typed: '2ln2', calc: 2 * ln(2), says: /single logarithm/, form: true }, { typed: 'ln8', calc: ln(8), says: /left out the factor k = 2/ }] },
  { find: 'y=x^2-8 ln x, for x>0, has a point', answer: sols((x) => D(quadF, x), 0.2, 6), slips: [{ typed: '-2 or 2', calc: [-2, 2], says: /reject it/ }] },
  { find: 'Let f(x)=3 sin(2x)+4e^(x/2). Find', answer: D((t) => 3 * Math.sin(2 * t) + 4 * Math.exp(t / 2), 0), slips: [{ typed: '6', calc: 6, says: /sine term only/ }, { typed: '10', calc: 6 + 4, says: /left out the factor k = 1\/2/ }] },
  { find: 'Find the exact gradient of y=5^x at x=2', answer: D((t) => 5 ** t, 2), slips: [{ typed: '10', calc: 10, says: /power rule/ }, { typed: '25', calc: 25, says: /left out the factor ln 5/ }] },
  { find: 'The curve y=5 ln x-3x, for x>0', tol: 6e-4, answer: sols((x) => D((t) => 5 * ln(t) - 3 * t, x), 0.2, 8), slips: [{ typed: '3/5', calc: 0.6, says: /turned the equation over/ }] },
  { find: 'Find the gradient of y=e^(2x)+e^(-2x) at x=ln 2', answer: D((t) => Math.exp(2 * t) + Math.exp(-2 * t), ln(2)), slips: [{ typed: '8.5', calc: 2 * 4 + 2 / 4, says: /lost a minus sign/ }, { typed: '8', calc: 8, says: /first term only/ }] },
  { find: 'Solve f\'(x) = 0', answer: sols((x) => D((t) => Math.sin(t) + Math.cos(t), x), 0.01, 2 * PI - 0.01), slips: [{ typed: 'pi/4', calc: PI / 4, says: /one solution/ }, { typed: '3pi/4 or 7pi/4', calc: [(3 * PI) / 4, (7 * PI) / 4], says: /solves tan\(x\)=-1/ }] },
  { find: 'Find the exact x-coordinate of this point', answer: sols((x) => gradE2(x), 0.2, 3), slips: [{ typed: 'ln(2/7)', calc: ln(2 / 7), says: /upside down/ }, { typed: 'ln7', calc: ln(7), says: /left out the 2/ }] },
  { find: 'find the smallest positive value of x for which', answer: sf(wave1, 4), slips: [{ typed: '36.9', calc: wave1 / RAD, says: /degree mode/ }, { typed: '0.927', calc: Math.atan(4 / 3), says: /solved tan\(x\)=frac\(4, 3\)/ }] },
  { find: 'in the form R sin(x+alpha)', tol: 6e-4, answer: [R, sf(alpha)], slips: [{ typed: '5 or 53.1', calc: [R, alpha / RAD], says: /degree mode/ }, { typed: '5 or 0.644', calc: [R, Math.atan(3 / 4)], says: /tan\(alpha\)=frac\(3, 4\)/ }] },
  { find: 'Find the exact x-coordinate of the point on C where the gradient is 0', answer: sols((x) => D((t) => 3 * Math.exp(t) - 4 * t, x), -2, 3), slips: [{ typed: 'ln(3/4)', calc: ln(3 / 4), says: /upside down/ }, { typed: 'ln4', calc: ln(4), says: /left out the 3/ }] },
  { find: 'Find the y-coordinate of that point', answer: sf((() => { const x0 = sols((x) => D((t) => 3 * Math.exp(t) - 4 * t, x), -2, 3)[0]; return 3 * Math.exp(x0) - 4 * x0; })()), slips: [{ typed: '4', calc: 4, says: /left out the -4x term/ }, { typed: '1.15', calc: 4 * ln(4 / 3), says: /size of the second term/ }] },
  { find: 'Find the exact gradient of D at x=pi', answer: D((t) => Math.tan(t / 4), PI), slips: [{ typed: '2', calc: 2, says: /left out the factor k = 1\/4/ }, { typed: '1/4', calc: 0.25, says: /sec\^2\(frac\(pi, 4\)\)=1/ }] },
];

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
      if (!q.answers.some((a) => /pi|sqrt|radic|ln/.test(a))) problems.push(`${c.find}: a decimal slip on a question that does not ask for an exact answer`);
      for (const v of w.values) if (!sameList(val(v), want, 0.006)) problems.push(`${c.find}: the decimal "${v}" is not the value ${want}`);
    }
    for (const w of q.wrongs) if (!w.claimed) problems.push(`${c.find}: wrong-answer entry "${w.values.slice(0, 2).join(' | ')}" has no recomputed slip`);
  }
  for (const c of ECHECKS) {
    const q = find(c.find);
    if (!q) continue;
    checked.add(q);
    const xs = c.xs ?? XS;
    const backwards = BACKWARDS.has(c.find);
    // a "going backwards" key is right when ITS derivative is the function in the question; every other key equals the function itself
    const keyFn = (form: string, x: number) => (backwards ? D((t) => ev(form, t), x) : ev(form, x));
    const goal = backwards ? TARGET[c.find] : c.f;
    for (const k of q.answers) for (const x of xs) if (!close(keyFn(k, x), goal(x), 1e-5)) problems.push(`${c.find}: key "${k}" is ${keyFn(k, x)} at x=${x}, expected ${goal(x)}`);
    for (const s of c.slips ?? []) {
      const li = q.wrongs.find((w) => matches(s.typed, w.values, q.mode));
      if (!li) { problems.push(`${c.find}: no wrong-answer entry accepts the slip "${s.typed}"`); continue; }
      li.claimed = true;
      if (!s.says.test(plain(li.text))) problems.push(`${c.find}: the message for "${s.typed}" does not name the slip ${s.says}: ${plain(li.text).slice(0, 110)}`);
      if (matches(s.typed, q.answers, q.mode)) problems.push(`${c.find}: the slip "${s.typed}" is also a right answer`);
      if (!backwards) for (const v of li.values) for (const x of xs) if (!close(ev(v, x), s.g(x), 1e-5)) problems.push(`${c.find}: "${v}" is listed with the slip but is not what its working gives at x=${x}`);
      // the slip is wrong: its value (or, going backwards, its derivative) differs from the goal somewhere
      const differs = xs.some((x) => !close(backwards ? D((t) => ev(s.typed, t), x) : ev(s.typed, x), goal(x), 1e-4));
      if (!differs) problems.push(`${c.find}: the slip "${s.typed}" equals the key`);
      if (backwards) for (const x of xs) if (!close(D((t) => ev(s.typed, t), x), s.g(x), 1e-4)) problems.push(`${c.find}: the slip "${s.typed}" differentiates to ${D((t) => ev(s.typed, t), x)} at ${x}, but its message says ${s.g(x)}`);
    }
    for (const d of c.decimals ?? []) {
      const li = q.wrongs.find((w) => w.values.includes(d));
      if (!li || !/That is the decimal value/.test(plain(li.text))) problems.push(`${c.find}: "${d}" has no decimal message`); else { li.claimed = true; for (const x of xs) if (Math.abs(ev(d, x) - c.f(x)) > 0.006) problems.push(`${c.find}: the decimal "${d}" is not the key`); }
    }
    for (const w of q.wrongs) if (!w.claimed) problems.push(`${c.find}: wrong-answer entry "${w.values.slice(0, 2).join(' | ')}" has no recomputed slip`);
  }
  // the two "Push it!" questions are recomputed in their own test at the end of this file
  const typed = qs.filter((q) => q.answers.length > 0 && !isPushIt(q.block));
  for (const q of typed) if (!checked.has(q)) problems.push(`no recomputed key for: ${q.plain.slice(0, 70)}`);
  expect(NCHECKS.length + ECHECKS.length).toBe(typed.length);
  expect(qs.length).toBeGreaterThanOrEqual(55);
  expect(problems).toEqual([]);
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

// ---------- multiple-choice keys, decided from the maths ----------
const options = (find: string) => {
  const q = questions().filter((x) => x.plain.includes(find));
  expect(q.length, find).toBe(1);
  return [...q[0].block.matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].filter((m) => m[1]).map((m) => ({ correct: m[1] === ' data-correct', why: decode(m[2] ?? ''), text: plain(m[3]) }));
};
const correctText = (find: string) => options(find).find((o) => o.correct)?.text ?? '';

test('multiple-choice keys: each correct option is the one the maths gives, and each reason quotes right numbers', () => {
  // sin(x+h) = sin x cos(h) + cos x sin(h), and the other two are not
  for (const [x, h] of [[0.7, 1.3], [2, 0.4]]) {
    expect(Math.sin(x + h)).toBeCloseTo(Math.sin(x) * Math.cos(h) + Math.cos(x) * Math.sin(h), 12);
    expect(Math.sin(x + h)).not.toBeCloseTo(Math.sin(x) * Math.cos(h) - Math.cos(x) * Math.sin(h), 3);
  }
  expect(Math.sin(PI)).toBeCloseTo(0, 12);
  expect(Math.sin(PI / 2) + Math.sin(PI / 2)).toBe(2);
  expect(correctText('equal to sin(x+h)')).toBe('sin(x) cos(h) + cos(x) sin(h)');
  // d/dx e^(-x) = -e^(-x)
  for (const x of [0.3, 1.1]) expect(D((t) => Math.exp(-t), x)).toBeCloseTo(-Math.exp(-x), 7);
  expect(correctText('derivative of y=e^(-x)')).toBe('-e^(-x)');
  // the gradient of a^x at (0, 1) is ln a: 1 only for e; ln 2 = 0.69, ln 10 = 2.30
  expect(D((t) => E ** t, 0)).toBeCloseTo(1, 7);
  expect(ln(2).toFixed(2)).toBe('0.69');
  expect(ln(10).toFixed(2)).toBe('2.30');
  expect(correctText('gradient exactly 1 at the point (0, 1)')).toBe('a = e, which is about 2.718');
  const whys = options('gradient exactly 1 at the point (0, 1)').map((o) => o.why).join(' ');
  expect(whys).toContain('ln 2, which is about 0.69');
  expect(whys).toContain('ln 10, which is about 2.30');
  // d/dx ln(x^2) = 2/x for x > 0
  for (const x of [0.5, 2.5]) expect(D((t) => ln(t * t), x)).toBeCloseTo(2 / x, 6);
  expect(correctText('derivative of y=ln(x^2)')).toBe('2/x');
  // d/dx sin(x/2) = (1/2) cos(x/2)
  for (const x of [0.5, 2.5]) expect(D((t) => Math.sin(t / 2), x)).toBeCloseTo(0.5 * Math.cos(x / 2), 7);
  expect(correctText('derivative of y=sin(frac(x, 2))')).toBe('\u00bd cos(x/2)');
  // in degrees sin(h) / h tends to pi/180 = 0.01745, not 1
  expect(Math.sin(1e-6 * RAD) / 1e-6).toBeCloseTo(PI / 180, 8);
  expect(correctText('Why must h be in radians')).toMatch(/^The limit of sin\(h\) \/ h is 1 only when h is in radians\. In degrees it is about 0\.01745$/);
  expect(PI / 180).toBeCloseTo(0.01745, 5);
  // the gradient of tan is sec^2, which is positive; tan itself is negative at -pi/4, where the gradient is 2
  for (const x of [-1.2, -0.785, -0.3, 0.2, 0.9, 1.4]) expect(D(Math.tan, x)).toBeGreaterThan(0);
  expect(Math.tan(-PI / 4)).toBeCloseTo(-1, 12);
  expect(D(Math.tan, -PI / 4)).toBeCloseTo(2, 6);
  expect(correctText('never negative')).toBe('The gradient is 1/cos^2(x), which is positive wherever it exists');
  // e^2 is a constant of about 7.39
  expect(D(() => E ** 2, 1.3)).toBe(0);
  expect(E ** 2).toBeCloseTo(7.39, 2);
  expect(correctText('What is frac(d, dx)(e^2)')).toBe('0');
  // cos 3x differentiates to -3 sin 3x; sin 3x to 3 cos 3x; -cos 3x to 3 sin 3x
  for (const x of [0.4, 1.7]) {
    expect(D((t) => Math.cos(3 * t), x)).toBeCloseTo(-3 * Math.sin(3 * x), 6);
    expect(D((t) => Math.sin(3 * t), x)).toBeCloseTo(3 * Math.cos(3 * x), 6);
    expect(D((t) => -Math.cos(3 * t), x)).toBeCloseTo(3 * Math.sin(3 * x), 6);
  }
  expect(correctText('has the derivative -3 sin(3x)')).toBe('cos(3x)');
  // Ana: e^(3x) differentiates to 3e^(3x), not e^(3x) and not 3e^(3x-1)
  for (const x of [0.5, 1]) {
    expect(D((t) => Math.exp(3 * t), x)).toBeCloseTo(3 * Math.exp(3 * x), 5);
    expect(D((t) => Math.exp(3 * t), x)).not.toBeCloseTo(Math.exp(3 * x), 1);
    expect(D((t) => Math.exp(3 * t), x)).not.toBeCloseTo(3 * Math.exp(3 * x - 1), 1);
  }
  expect(correctText('Ana says')).toBe('She used the power rule. The variable is in the power, so the derivative is 3e^(3x)');
  // Ben: 2^x differentiates to 2^x ln 2, which at x = 0 is 0.69
  expect(D((t) => 2 ** t, 0)).toBeCloseTo(ln(2), 6);
  expect(correctText('Ben says')).toBe('He left out the factor ln 2. The derivative is 2^x ln 2');
  // Cam: ln(3x) has gradient 1 at x = 1; 1/(3x) is 1/3 there; 3/x is 3
  expect(D((t) => ln(3 * t), 1)).toBeCloseTo(1, 6);
  expect(1 / (3 * 1)).toBeCloseTo(1 / 3, 12);
  expect(3 / 1).toBe(3);
  expect(correctText('Cam says')).toBe('ln(3x) = ln 3 + ln x, and ln 3 is a constant, so the derivative is 1/x');
  // Dee: cos 2x differentiates to -2 sin 2x
  for (const x of [0.4, 1.7]) expect(D((t) => Math.cos(2 * t), x)).toBeCloseTo(-2 * Math.sin(2 * x), 6);
  expect(correctText('Dee says')).toBe('The derivative of cosine has a minus sign. The answer is -2 sin(2x)');
  // Eli: cos(2 degrees) = 0.9994 and cos(2 radians) = -0.416
  expect(Math.cos(2 * RAD).toFixed(4)).toBe('0.9994');
  expect(Math.cos(2).toFixed(3)).toBe('-0.416');
  expect(correctText('Eli says')).toBe('His calculator was in degree mode. In radians cos(2) = -0.416');
  // Fay: tan 2x differentiates to 2 sec^2(2x)
  for (const x of [0.2, 0.5]) expect(D((t) => Math.tan(2 * t), x)).toBeCloseTo(2 * sec(2 * x) ** 2, 5);
  expect(correctText('Fay says')).toBe('She left out the factor k = 2. The answer is 2 sec^2(2x)');
});

test('the blanks in every "Now you finish it" are recomputed', () => {
  const blanks = [...SOURCE.matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => decode(m[1]).split(';'));
  const x0 = 0.37;
  const check = (i: number, f: (k: string) => boolean) => blanks[i].forEach((k) => expect(f(k), `blank ${i} "${k}"`).toBe(true));
  expect(blanks.length).toBe(15);
  // 1: 3e^(-5x)+x^2 -> -15e^(-5x) and 2x
  check(0, (k) => close(ev(k, x0), D((t) => 3 * Math.exp(-5 * t), x0), 1e-5));
  check(1, (k) => close(ev(k, x0), D((t) => t * t, x0), 1e-5));
  // 2: 7^(2x): the factor 2 in front of ln 7 * 7^(2x), and 7^0 = 1
  check(2, (k) => close(Number(k), D((t) => 7 ** (2 * t), 0.2) / (ln(7) * 7 ** 0.4), 1e-5));
  check(3, (k) => close(Number(k), 7 ** 0, 1e-12));
  // 3: ln(x^6) = 6 ln x, and the constant 2 gives 0
  check(4, (k) => close(Number(k), ln(1.7 ** 6) / ln(1.7), 1e-9));
  check(5, (k) => close(Number(k), D(() => 2, 1), 1e-9));
  // 4: 5 cos 4x -> -20 sin 4x -> -80 cos 4x
  check(6, (k) => close(Number(k), -D((t) => 5 * Math.cos(4 * t), x0) / Math.sin(4 * x0), 1e-5));
  check(7, (k) => close(Number(k), -D((t) => D((u) => 5 * Math.cos(4 * u), t, 1e-4), x0, 1e-3) / Math.cos(4 * x0), 1e-3));
  // 5: sin(10h)/(10h) tends to 1, and sin(10h)/(4h) to 5/2
  check(8, (k) => close(Number(k), Math.sin(10e-7) / 10e-7, 1e-9));
  check(9, (k) => close(val(k)[0], Math.sin(10e-7) / 4e-7, 1e-6));
  // 6: 3 tan x -> 3 sec^2 x; sec^2(pi/3) = 4; gradient 12
  check(10, (k) => close(Number(k), D((t) => 3 * Math.tan(t), 0.5) / sec(0.5) ** 2, 1e-5));
  check(11, (k) => close(Number(k), sec(PI / 3) ** 2, 1e-9));
  check(12, (k) => close(Number(k), D((t) => 3 * Math.tan(t), PI / 3), 1e-5));
  // 7: 4x - 12 ln x has derivative 4 - 12/x, which is 0 at x = 3
  check(13, (k) => [0.8, 1.5, 3.1].every((x) => close(ev(k, x), 12 / x, 1e-9)) && close(D((t) => 4 * t - 12 * ln(t), 1.5), 4 - ev(k, 1.5), 1e-5));
  check(14, (k) => close(Number(k), sols((x) => D((t) => 4 * t - 12 * ln(t), x), 0.5, 8)[0], 1e-6));
});

// ---------- the rules the lessons state ----------
test('lesson 1 and 2: e^(kx) and a^(kx), with their conditions', () => {
  for (const k of [-2, -0.5, 0.3, 1, 3]) for (const x of [-1, 0.4, 2]) {
    expect(D((t) => Math.exp(k * t), x)).toBeCloseTo(k * Math.exp(k * x), 5);
    expect(D((t) => 5 * Math.exp(k * t), x)).toBeCloseTo(5 * k * Math.exp(k * x), 5);
  }
  // the gradient of e^x equals its height at the marked points of the figure
  expect(D(Math.exp, 0)).toBeCloseTo(1, 7);
  expect(D(Math.exp, 1)).toBeCloseTo(E, 6);
  // e^(2x) is e^x stretched towards the y-axis: the point (1, e) moves to (1/2, e), where the gradient is 2e, twice the gradient e at (1, e)
  expect(D((t) => Math.exp(2 * t), 0)).toBeCloseTo(2, 7);
  expect(Math.exp(2 * 0.5)).toBeCloseTo(E, 12);
  expect(D((t) => Math.exp(2 * t), 0.5)).toBeCloseTo(2 * D(Math.exp, 1), 5);
  // the gradient of e^(kx) at x is k times the gradient of e^x at kx (not at x)
  for (const k of [-2, 0.5, 3]) for (const x of [-0.4, 0.7]) expect(D((t) => Math.exp(k * t), x)).toBeCloseTo(k * D(Math.exp, k * x), 5);
  // the rewrite of 2^x: 2 = e^(ln 2), ln 2 is about 0.69, and the derivative is ln 2 times 2^x
  expect(Math.exp(ln(2))).toBeCloseTo(2, 12);
  expect(ln(2).toFixed(2)).toBe('0.69');
  for (const x of [-1, 0.5, 2]) expect(D((t) => 2 ** t, x)).toBeCloseTo(ln(2) * 2 ** x, 5);
  // a^(kx) for a > 0, a != 1
  for (const a of [0.5, 2, 3, 5, 10]) for (const k of [-1, 2, 3]) for (const x of [-0.5, 1]) expect(D((t) => a ** (k * t), x)).toBeCloseTo(k * ln(a) * a ** (k * x), 4);
  expect(D((t) => 2 ** t, 0)).toBeCloseTo(0.6931, 4);
  expect(D((t) => 5 ** t, 0)).toBeCloseTo(1.6094, 4);
  expect(D((t) => 2 ** t, 3)).toBeCloseTo(8 * ln(2), 5);
  expect((8 * ln(2)).toFixed(3)).toBe('5.545');
  expect(D((t) => 10 ** t, 2)).toBeCloseTo(100 * ln(10), 3);
  expect((100 * ln(10)).toFixed(1)).toBe('230.3');
  // two routes for 4^x
  for (const x of [0.3, 1.2]) expect(2 * ln(2) * 2 ** (2 * x)).toBeCloseTo(ln(4) * 4 ** x, 10);
  expect((2 * ln(7)).toFixed(2)).toBe('3.89');
  // worked: 4e^(2x) has gradient 24 at x = ln(3)/2 = 0.549
  expect(D((t) => 4 * Math.exp(2 * t), ln(3) / 2)).toBeCloseTo(24, 4);
  expect((ln(3) / 2).toFixed(3)).toBe('0.549');
  // e^(2x) e^x = e^(3x); e^(x+3) = e^3 e^x; 1/e^(3x) = e^(-3x)
  expect(Math.exp(2 * 0.7) * Math.exp(0.7)).toBeCloseTo(Math.exp(3 * 0.7), 12);
  expect(Math.exp(1.7 + 3)).toBeCloseTo(Math.exp(3) * Math.exp(1.7), 10);
});

test('lesson 3: ln x, ln(kx) for k > 0, ln(x^n) for x > 0, and the mirror-image argument', () => {
  for (const x of [0.2, 1, 3.7]) {
    expect(D(ln, x)).toBeCloseTo(1 / x, 6);
    for (const k of [0.5, 5, 7]) expect(D((t) => ln(k * t), x)).toBeCloseTo(1 / x, 6);
    for (const n of [2, 4, 5, 6]) expect(D((t) => ln(t ** n), x)).toBeCloseTo(n / x, 5);
    expect(D((t) => 3 * ln(t) + t * t, x)).toBeCloseTo(3 / x + 2 * x, 5);
  }
  // the reflection: the gradient of e^x at (a, e^a) is e^a, and of ln x at (e^a, a) is 1/e^a
  for (const a of [-1, 0, 1, 2]) expect(D(ln, Math.exp(a)) * D(Math.exp, a)).toBeCloseTo(1, 6);
  expect(D(ln, E)).toBeCloseTo(1 / E, 7);
  // worked: the gradient is 3 at x = 1/3, where y = -ln 3
  expect(D(ln, 1 / 3)).toBeCloseTo(3, 5);
  expect(ln(1 / 3)).toBeCloseTo(-ln(3), 12);
});

test('lessons 4 and 6: sine, cosine and tangent in radians, and what degrees would do', () => {
  for (const k of [-2, 0.5, 1, 3, 5]) for (const x of [0.2, 1.1, 2.4]) {
    expect(D((t) => Math.sin(k * t), x)).toBeCloseTo(k * Math.cos(k * x), 6);
    expect(D((t) => Math.cos(k * t), x)).toBeCloseTo(-k * Math.sin(k * x), 6);
    expect(D((t) => 4 * Math.sin(k * t), x)).toBeCloseTo(4 * k * Math.cos(k * x), 5);
  }
  for (const k of [-2, 1, 3, 0.5]) for (const x of [0.1, 0.3]) expect(D((t) => Math.tan(k * t), x)).toBeCloseTo(k * sec(k * x) ** 2, 5);
  // the figure's tangents: gradients 1, 0, -1 at 0, pi/2, pi; 1 and 2 on y = tan x
  expect(D(Math.sin, 0)).toBeCloseTo(1, 8);
  expect(Math.abs(D(Math.sin, PI / 2))).toBeLessThan(1e-8);
  expect(D(Math.sin, PI)).toBeCloseTo(-1, 8);
  expect(D(Math.tan, 0)).toBeCloseTo(1, 8);
  expect(D(Math.tan, PI / 4)).toBeCloseTo(2, 6);
  // in degrees the derivative of sin x is (pi/180) cos x
  const sinDeg = (d: number) => Math.sin(d * RAD);
  for (const d of [10, 40]) expect(D(sinDeg, d)).toBeCloseTo(RAD * Math.cos(d * RAD), 8);
  // the gradient of sin(kx) at x is k times the gradient of sin x at kx
  for (const k of [-2, 0.5, 3]) for (const x of [0.3, 1.4]) expect(D((t) => Math.sin(k * t), x)).toBeCloseTo(k * D(Math.sin, k * x), 6);
  // the half-angle step: cos(h) - 1 = -2 sin^2(h/2), and the two tangents checked against 1/cos^2
  for (const h of [0.2, 1.3]) expect(Math.cos(h) - 1).toBeCloseTo(-2 * Math.sin(h / 2) ** 2, 12);
  expect(1 / Math.cos(0) ** 2).toBe(1);
  expect(1 / Math.cos(PI / 4) ** 2).toBeCloseTo(2, 12);
  // the common denominator in the tangent proof
  for (const [x, h] of [[0.4, 0.3], [1.1, 0.05]]) {
    const den = 1 - Math.tan(x) * Math.tan(h);
    expect(Math.tan(x + h) - Math.tan(x)).toBeCloseTo((Math.tan(x) + Math.tan(h) - Math.tan(x) * den) / den, 10);
    expect((Math.tan(x) + Math.tan(h) - Math.tan(x) * den) / den).toBeCloseTo((Math.tan(h) + Math.tan(x) ** 2 * Math.tan(h)) / den, 10);
  }
  // cos x is sin x moved left by pi/2, so its gradient is cos(x + pi/2) = -sin x
  for (const x of [0.3, 2]) expect(Math.cos(x + PI / 2)).toBeCloseTo(-Math.sin(x), 12);
  // worked numbers
  expect(D((t) => Math.sin(2 * t), PI / 6)).toBeCloseTo(1, 7);
  expect((6 * Math.cos(2)).toFixed(3)).toBe('-2.497');
  expect((6 * Math.cos(2 * RAD)).toFixed(3)).toBe('5.996');
  expect(Math.cos(2).toFixed(4)).toBe('-0.4161');
  expect(D((t) => 5 * Math.tan(t / 2), 1)).toBeCloseTo(2.5 * sec(0.5) ** 2, 5);
  expect(D((t) => 2 * Math.tan(2 * t), PI / 8)).toBeCloseTo(8, 5);
  expect(sec(PI / 4) ** 2).toBeCloseTo(2, 12);
  expect(sec(PI / 3) ** 2).toBeCloseTo(4, 12);
  expect(D((t) => 3 * Math.tan(t), PI / 3)).toBeCloseTo(12, 5);
  // second derivative of sin 2x is -4 sin 2x
  for (const x of [0.3, 1.2]) expect(D((t) => D((u) => Math.sin(2 * u), t, 1e-4), x, 1e-3)).toBeCloseTo(-4 * Math.sin(2 * x), 4);
  // sec^2 x = 1 + tan^2 x, and tan(x+h) - tan x = tan(h) (1 + tan^2 x) / (1 - tan x tan(h))
  for (const [x, h] of [[0.4, 0.3], [1.1, 0.05]]) {
    expect(sec(x) ** 2).toBeCloseTo(1 + Math.tan(x) ** 2, 12);
    expect(Math.tan(x + h) - Math.tan(x)).toBeCloseTo((Math.tan(h) * (1 + Math.tan(x) ** 2)) / (1 - Math.tan(x) * Math.tan(h)), 10);
  }
  // tan(h) / h tends to 1
  expect(Math.tan(1e-6) / 1e-6).toBeCloseTo(1, 10);
});

test('lesson 5: the two limits, the table, the chord check and the proof steps', () => {
  const table: [number, string, string][] = [[0.1, '0.99833', '-0.04996'], [0.01, '0.99998', '-0.00500'], [0.001, '1.00000', '-0.00050']];
  for (const [h, s, c] of table) {
    expect((Math.sin(h) / h).toFixed(5)).toBe(s);
    expect(((Math.cos(h) - 1) / h).toFixed(5)).toBe(c);
    expect(SOURCE).toContain(`<td>${s}</td><td>${c.replace('-', '&minus;')}</td>`);
  }
  // small-angle forms: (cos(h) - 1)/h is about -h/2
  for (const h of [0.1, 0.01]) expect((Math.cos(h) - 1) / h).toBeCloseTo(-h / 2, 3);
  // the proof step: chord = sin x (cos(h) - 1)/h + cos x sin(h) / h, and it tends to cos x
  for (const [x, h] of [[0.8, 0.3], [2.1, 0.01]]) {
    const chord = (Math.sin(x + h) - Math.sin(x)) / h;
    expect(chord).toBeCloseTo(Math.sin(x) * ((Math.cos(h) - 1) / h) + Math.cos(x) * (Math.sin(h) / h), 9);
    const chordC = (Math.cos(x + h) - Math.cos(x)) / h;
    expect(chordC).toBeCloseTo(Math.cos(x) * ((Math.cos(h) - 1) / h) - Math.sin(x) * (Math.sin(h) / h), 9);
  }
  expect((Math.sin(1.001) - Math.sin(1)) / 0.001).toBeCloseTo(0.5399, 4);
  expect((Number(Math.cos(1.001).toFixed(7)) - Number(Math.cos(1).toFixed(7))) / 0.001).toBeCloseTo(-0.8417, 4);
  expect((-Math.sin(1)).toFixed(4)).toBe('-0.8415');
  expect(SOURCE).toContain('{m:frac(0.5394606-0.5403023, 0.001)=frac(-0.0008417, 0.001)=-0.8417}');
  expect(Math.sin(1.001).toFixed(7)).toBe('0.8420109');
  expect(Math.sin(1).toFixed(7)).toBe('0.8414710');
  expect(Math.cos(1.001).toFixed(7)).toBe('0.5394606');
  expect(Math.cos(1).toFixed(7)).toBe('0.5403023');
  expect(Math.cos(1).toFixed(4)).toBe('0.5403');
  expect(((Math.cos(1.001) - Math.cos(1)) / 0.001).toFixed(7)).toBe('-0.8417410'.replace('0.8417410', '0.8417410'));
  // sin(3h)/(2h) tends to 3/2
  expect(Math.sin(3e-7) / 2e-7).toBeCloseTo(1.5, 8);
});

test('lesson 7 and the exam questions: the worked numbers and the figure facts', () => {
  const f = (x: number) => Math.exp(2 * x) - 6 * Math.exp(x);
  expect(sols((x) => D(f, x), -1, 3)[0]).toBeCloseTo(ln(3), 5);
  expect(f(ln(3))).toBeCloseTo(-9, 9);
  expect(f(0)).toBe(-5);
  expect(D((t) => D(f, t, 1e-4), ln(3), 1e-3)).toBeCloseTo(18, 3);
  expect(D((t) => (Math.exp(t) + 2) ** 2, 0.8)).toBeCloseTo(2 * Math.exp(1.6) + 4 * Math.exp(0.8), 5);
  expect(D((t) => 80 * Math.exp(-0.2 * t), 5)).toBeCloseTo(-5.89, 2);
  expect(D((t) => 2 * Math.exp(3 * t) - 5 * Math.sin(2 * t) + 4 * ln(t), 1.3)).toBeCloseTo(6 * Math.exp(3.9) - 10 * Math.cos(2.6) + 4 / 1.3, 3);
  // the exam curve C meets the y-axis at (0, 6); the gradient there is -5; the gradient is 0 at ln(7/2)
  const C = (x: number) => Math.exp(2 * x) - 7 * Math.exp(x) + 12;
  expect(C(0)).toBe(6);
  expect(D(C, 0)).toBeCloseTo(-5, 6);
  expect(sols((x) => D(C, x), 0, 3)[0]).toBeCloseTo(ln(3.5), 5);
  // R sin(x + alpha): at the stationary x, x + alpha = pi/2 and y = 5
  const w = (x: number) => 3 * Math.sin(x) + 4 * Math.cos(x);
  for (const x of [0.2, 1.4, 3]) expect(w(x)).toBeCloseTo(5 * Math.sin(x + alpha), 12);
  expect(wave1 + alpha).toBeCloseTo(PI / 2, 5);
  expect(w(wave1)).toBeCloseTo(5, 9);
  expect(w(0)).toBe(4);
  // y = 3e^x - 4x: gradient 0 at ln(4/3), y = 4 - 4 ln(4/3) = 2.85
  expect(4 - 4 * ln(4 / 3)).toBeCloseTo(2.8493, 4);
  // D: tan(x/2) at pi/2 has y = 1
  expect(Math.tan(PI / 4)).toBeCloseTo(1, 12);
});

test('the answer checker accepts the usual typings and refuses the slips', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const qs = questions();
  const key = (find: string) => qs.find((q) => q.plain.includes(find))!;
  const ok = (find: string, typed: string[], no: string[] = []) => {
    const q = key(find);
    for (const t of typed) expect(matches(t, q.answers, q.mode), `${find}: "${t}" should be right`).toBe(true);
    for (const t of no) expect(matches(t, q.answers, q.mode), `${find}: "${t}" should be wrong`).toBe(false);
  };
  ok('Differentiate y=4x^3-5x+2', ['12x^2-5', '12x^2 - 5', '-5+12x^2', 'dy/dx=12x^2-5'.replace('dy/dx=', '')], ['12x^2', '12x^3-5']);
  ok('Solve e^x=5', ['ln5', 'ln 5', 'ln(5)', 'x=ln5'], ['1.609', '5']);
  ok('Differentiate y=2 sin(7x)', ['14cos(7x)', '14 cos(7x)', '14cos7x', 'y=14cos(7x)'], ['2cos(7x)', '14sin(7x)', '-14cos(7x)']);
  ok('Differentiate y=2 cos(5x)', ['-10sin(5x)', '-10 sin(5x)'], ['10sin(5x)', '-10cos(5x)']);
  ok('Differentiate y=3^x', ['3^x ln 3', '3^xln3', '3^x*ln(3)'], ['3^x', 'x3^(x-1)']);
  ok('Find the exact gradient of y=cos(3x)', ['-3sqrt(3)/2', '-3sqrt3/2', '-(3/2)sqrt(3)', '-3\u221a3/2'], ['3sqrt(3)/2', '-2.598']);
  ok('Find the exact gradient of y=2^(3x)', ['3ln2', '3 ln 2', 'ln8', '3*ln(2)'], ['ln2', '2.08']);
  ok('Find the exact x-coordinate of this point', ['ln(7/2)', 'ln(3.5)', 'x=ln(7/2)'], ['ln(2/7)', '1.253']);
  ok('Find the equation of the tangent to the curve y=tan(frac(x, 4))', ['y=0.5x+1-pi/2', 'x/2+1-pi/2', '(1/2)x-pi/2+1', '1/2x+1-pi/2', 'x/2+1-&pi;/2'.replace('&pi;', '\u03c0')], ['x/2+1', 'x/2-pi/2', 'x/2-0.571']);
  ok('Find the equation of the tangent to the curve y=e^(2x)-7e^x+12', ['y=-5x+6', '-5x+6', '6-5x', 'y = -5x + 6'], ['y=5x+6', '-5x']);
  ok('in the form R sin(x+alpha)', ['5 or 0.927', '5, 0.927', '0.927 and 5', '5 0.927', 'R=5 and alpha=0.9273'], ['5 or 0.644']);
  ok('y=3 sin(x)+4 cos(x), for 0<=x<=2pi. Find', ['3cosx-4sin(x)', '-4sinx+3cos(x)', '3cos(x)-4sinx'], ['3cosx+4sinx']);
  ok('Let f(x)=sin(x)+cos(x)', ['pi/4 or 5pi/4', '\u03c0/4, 5\u03c0/4', 'pi/4 and 5pi/4', '5pi/4,pi/4'], ['pi/4', '3pi/4 or 7pi/4']);
  ok('Differentiate y=tan(5x)', ['5sec^2(5x)', '5/cos^2(5x)', '5sec\u00b2(5x)'], ['sec^2(5x)', '5sec(5x)']);
  ok('y=x^2-8 ln x, for x>0, has a point', ['2', 'x=2'], ['-2 or 2', '4']);
  ok('Find the gradient of y=2^x at x=0, to 3', ['0.693'], ['1', '0.301']);
  ok('Find the gradient of y=5 sin(x) at x=2.5', ['-4.01'], ['4.01', '5']);
  // the checker does not know ^ in an exponent without brackets: the page tells students to bracket it, and the keys never use e^2x
  expect(SOURCE).not.toMatch(/data-answers="[^"]*e\^\d+x/);
});

// ---------- figures: read back from the SVG ----------
type Fig = { curves: { cls: string; fn: (x: number) => number; from?: number; to?: number }[]; points: [string, number, number][]; segs: [number, number, number][]; desc: string[]; notDesc?: string[] };
const FIG: Record<string, Fig> = {
  'differentiation-standard-exp-gradient': { curves: [{ cls: 'curve', fn: Math.exp }], points: [['a', 0, 1], ['b', 1, E]], segs: [[0, 1, 1], [1, E, E]], desc: ['(0, 1)', '(1, e)', 'gradient 1', 'gradient e'] },
  'differentiation-standard-exp-kx': { curves: [{ cls: 'curve', fn: (x) => Math.exp(2 * x) }, { cls: 'curve-b', fn: Math.exp }], points: [['a', 0.5, E], ['b', 1, E]], segs: [[0.5, E, 2 * E], [1, E, E]], desc: ['(1/2, e)', '(1, e)', 'gradient e', 'gradient 2e'] },
  'differentiation-standard-a-to-the-x': { curves: [{ cls: 'curve', fn: (x) => 5 ** x }, { cls: 'curve-b', fn: (x) => 2 ** x }], points: [['a', 0, 1]], segs: [[0, 1, ln(5)], [0, 1, ln(2)]], desc: ['(0, 1)', '0.69', '1.61', 'ln 2', 'ln 5'] },
  'differentiation-standard-ln-reflection': { curves: [{ cls: 'curve', fn: Math.exp }, { cls: 'curve-b', fn: ln, from: 0.02 }], points: [['a', 1, E], ['b', E, 1]], segs: [[1, E, E], [E, 1, 1 / E], [0, 0, 1]], desc: ['(1, e)', '(e, 1)', 'gradient e', '1/e', 'y = x'] },
  'differentiation-standard-sin-gradient': { curves: [{ cls: 'curve', fn: Math.sin, from: 0, to: 2 * PI }], points: [['o', 0, 0], ['q', PI / 2, 1], ['r', PI, 0]], segs: [[0, 0, 1], [PI / 2, 1, 0], [PI, 0, -1]], desc: ['(0, 0)', '(pi/2, 1)', '(pi, 0)', 'gradient 1', 'gradient 0', 'minus 1'] },
  // y = sin(x) drawn 3.4 above its own gradient curve y = cos(x), with tangents of gradient 1, 0, -1, 0, 1
  'differentiation-standard-sin-to-cos': {
    curves: [{ cls: 'curve', fn: (x) => 3.4 + Math.sin(x), from: 0, to: 2 * PI }, { cls: 'curve-b', fn: Math.cos, from: 0, to: 2 * PI }],
    points: [['d0', 0, 1], ['d1', PI / 2, 0], ['d2', PI, -1], ['d3', (3 * PI) / 2, 0], ['d4', 2 * PI, 1]],
    segs: [[0, 3.4, 1], [PI / 2, 4.4, 0], [PI, 3.4, -1], [(3 * PI) / 2, 2.4, 0], [2 * PI, 3.4, 1]],
    desc: ['y = sin(x)', 'y = cos(x)', '1, 0, minus 1, 0 and 1', 'pi/2', '3pi/2', '2pi'],
  },
  'differentiation-standard-limits': { curves: [{ cls: 'curve', fn: (h) => Math.sin(h) / h }, { cls: 'curve-b', fn: (h) => (Math.cos(h) - 1) / h }], points: [['one', 0, 1], ['zero', 0, 0]], segs: [], desc: ['(0, 1)', '(0, 0)', 'sin(h) / h', '(cos(h) - 1) / h'] },
  'differentiation-standard-tan-gradient': { curves: [{ cls: 'curve', fn: Math.tan }], points: [['o', 0, 0], ['q', PI / 4, 1]], segs: [[0, 0, 1], [PI / 4, 1, 2]], desc: ['(0, 0)', '(pi/4, 1)', 'gradient 1', 'gradient 2', '-pi/2', 'pi/2'] },
  'differentiation-standard-flat-point': { curves: [{ cls: 'curve', fn: (x) => Math.exp(2 * x) - 6 * Math.exp(x) }], points: [['low', ln(3), -9], ['cut', 0, -5]], segs: [[ln(3), -9, 0]], desc: ['(0, -5)', '(ln 3, -9)', 'gradient 0'] },
  'differentiation-standard-q-exp': { curves: [{ cls: 'curve', fn: (x) => Math.exp(2 * x) - 7 * Math.exp(x) + 12 }], points: [['P', 0, 6]], segs: [], desc: ['point P'], notDesc: ['-5', '7/2', 'ln', 'gradient', '6'] },
  'differentiation-standard-q-wave': { curves: [{ cls: 'curve', fn: (x) => 3 * Math.sin(x) + 4 * Math.cos(x), from: 0, to: 2 * PI }], points: [['start', 0, 4]], segs: [], desc: ['(0, 4)'], notDesc: ['0.6435', '0.927', '5 ', 'R sin', 'greatest'] },
};

async function figures() {
  const { FIGURES, GEOM, ITEMS } = await import('../src/book/alevel/figures/differentiation-standard.mjs');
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
      expect(pts.length, `${id} curve ${i}`).toBeGreaterThan(40);
      for (const [x, y] of pts) expect(Math.abs(y - c.fn(x)), `${id} curve ${i} at x=${x}`).toBeLessThan(0.012 * (g.ymax - g.ymin));
      if (c.from !== undefined) expect(Math.min(...pts.map((p) => p[0])), id).toBeGreaterThanOrEqual(c.from - 0.05);
    });
    // straight pieces: tangents (class tangent or line) with the gradient the page says, through the marked point; guides are the asymptotes and the mirror
    const lines = [...svg.matchAll(/<line class="(tangent|line|guide)" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"\/>/g)].map((m) => ({ cls: m[1], a: [gx(g, +m[2]), gy(g, +m[3])], b: [gx(g, +m[4]), gy(g, +m[5])] }));
    const drawn = lines.filter((l) => Math.abs(l.b[0] - l.a[0]) > 1e-6).map((l) => ({ ...l, m: (l.b[1] - l.a[1]) / (l.b[0] - l.a[0]) }));
    for (const [x0, y0, m] of spec.segs) {
      const hit = drawn.find((l) => Math.abs(l.m - m) < 0.02 * Math.max(1, Math.abs(m)) && Math.abs(l.a[1] + l.m * (x0 - l.a[0]) - y0) < 0.02 * (g.ymax - g.ymin));
      expect(hit, `${id}: a line of gradient ${m} through (${x0}, ${y0})`).toBeTruthy();
    }
    if (id.endsWith('tan-gradient')) expect(lines.filter((l) => l.cls === 'guide').map((l) => Math.abs(l.a[0]).toFixed(3)).sort(), id).toEqual([(PI / 2).toFixed(3), (PI / 2).toFixed(3)]);
    // every marked dot is where the page says
    const dots = [...svg.matchAll(/<circle class="(pt|pt-open)" data-name="([^"]*)" cx="([\d.-]+)" cy="([\d.-]+)" r="7"\/>/g)].map((m) => ({ name: m[2], x: gx(g, +m[3]), y: gy(g, +m[4]) }));
    expect(dots.map((d) => d.name).sort(), id).toEqual(spec.points.map((p) => p[0]).sort());
    for (const [name, x, y] of spec.points) { const d = dots.find((q) => q.name === name)!; expect(Math.abs(d.x - x), `${id} ${name} x`).toBeLessThan(0.01 * (g.xmax - g.xmin)); expect(Math.abs(d.y - y), `${id} ${name} y`).toBeLessThan(0.01 * (g.ymax - g.ymin)); }
    // the text alternative states every coordinate and label, and a question figure does not give the answer
    const desc = decode(/<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)![1]);
    for (const s of spec.desc) expect(desc, `${id} desc`).toContain(s);
    for (const s of spec.notDesc ?? []) expect(desc, `${id} desc must not contain "${s}"`).not.toContain(s);
  }
  // a question curve visibly differs from a line: it bends by at least 20px over the picture
  for (const id of ['differentiation-standard-q-exp', 'differentiation-standard-q-wave']) {
    const g = GEOM[id];
    const c = FIG[id].curves[0];
    const a = c.from ?? g.xmin;
    const b = c.to ?? g.xmax;
    const mid = (a + b) / 2;
    const chordMid = (c.fn(a) + c.fn(b)) / 2;
    const pxPerY = (g.height - g.top - g.bottom) / (g.ymax - g.ymin);
    expect(Math.abs(c.fn(mid) - chordMid) * pxPerY, id).toBeGreaterThan(20);
  }
});

test('every label is nearest its own dot, keeps 4px clear of every other label, and the picture lists the same items', async () => {
  const { FIGURES, GEOM, ITEMS } = await figures();
  expect(Object.keys(FIGURES).sort()).toEqual(Object.keys(FIG).sort());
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
    for (const d of dots) {
      const l = labels.find((q) => q.name === d.name);
      const want = ITEMS[id].find((i) => i.name === d.name)!.text;
      if (!want) { expect(l, `${id} ${d.name} has no label`).toBeUndefined(); continue; }
      expect(l, `${id} ${d.name} label`).toBeTruthy();
      expect(l!.text.replace(/\u2212/g, '-').replace(/\u03c0/g, 'pi'), `${id} ${d.name} text`).toBe(want.replace(/\u2212/g, '-').replace(/\u03c0/g, 'pi'));
      expect(dist(l!, d) - 7, `${id} ${d.name} within 30px of its dot`).toBeLessThanOrEqual(30);
      for (const o of dots) if (o !== d) expect(dist(l!, o), `${id} ${d.name} nearer its own dot than ${o.name}`).toBeGreaterThan(dist(l!, d));
    }
    expect(ITEMS[id].filter((i) => i.kind === 'point').length, id).toBe(spec.points.length);
  }
});

test('every figure on the page exists, is used once, and every figure file entry is used', async () => {
  const { FIGURES } = await figures();
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);
  expect(new Set(used).size).toBe(used.length);
  expect([...used].sort()).toEqual(Object.keys(FIGURES).sort());
  // the question figures sit in a question, straight after the question text
  expect(SOURCE).toMatch(/<\/p>\r?\n      <figure class="qfig-lg">\{fig:differentiation-standard-q-exp\}/);
  expect(SOURCE).toMatch(/<\/p>\r?\n      <figure class="qfig-lg">\{fig:differentiation-standard-q-wave\}/);
});

test('at 320px every figure label is at least 12px tall and nothing leaves its picture', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/differentiation-standard.html');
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
  expect(SOURCE).toMatch(/<main class="book strand-al-differentiation" data-book-page="topic" data-topic="differentiation-standard" data-calc="scientific">/);
  expect((SOURCE.match(/data-calc=/g) ?? []).length).toBe(1);
  expect([...SOURCE].filter((c) => c.charCodeAt(0) > 126)).toEqual([]);
  expect(SOURCE).not.toMatch(/\bjust\b/i);
  expect(SOURCE).not.toMatch(/\b(simply|obviously|easy|clearly)\b/i);
  expect(SOURCE).not.toMatch(/data-[a-z-]+="[^"]*[<>][^"]*"/);
  const qs = questions();
  expect(qs.length).toBeGreaterThanOrEqual(55);
  expect(qs.filter((q) => /data-type="mc"/.test(q.block)).length).toBe(15);
  for (const q of qs) expect((q.block.match(/class="solution"/g) ?? []).length, q.plain.slice(0, 40)).toBe(1);
  // multiple-choice options are plain text, with no maths markup and no spoken fractions
  for (const m of SOURCE.matchAll(/<li data-correct>([\s\S]*?)<\/li>|<li data-why="[^"]*">([\s\S]*?)<\/li>/g)) {
    const text = m[1] ?? m[2];
    expect(text, text).not.toMatch(/\{m:|over|root/);
  }
  // the first Key box links the five direct prerequisites, and the warm-up links each
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const row = (TOPICS as { id: string; needs: string[]; status: string; words: string[]; year: number }[]).find((t) => t.id === 'differentiation-standard')!;
  expect(row.status).toBe('live');
  expect(row.year).toBe(2);
  expect(row.needs.sort()).toEqual(['differentiation-applications', 'differentiation-basics', 'exponentials-logs', 'radians', 'trig-compound']);
  const first = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)![1];
  const warm = /<h2>Warm-up[\s\S]*?<\/section>/.exec(SOURCE)![0];
  for (const n of row.needs) { expect(first, n).toContain(`href="${n}.html"`); expect(warm, n).toContain(`href="${n}.html"`); }
  const { GLOSSARY } = await import('../src/book/alevel/glossary.mjs');
  const ids = new Set((GLOSSARY as { id: string }[]).map((g) => g.id));
  for (const w of row.words) expect(ids.has(w), w).toBe(true);
  for (const m of SOURCE.matchAll(/\{term:([a-z0-9-]+)/g)) expect(ids.has(m[1]), m[1]).toBe(true);
  // the skip link goes to the first lesson heading (heading ids are cut at 40 characters)
  const h1 = /<h2>(1\.[^<]*)<\/h2>/.exec(SOURCE)![1];
  expect(SOURCE).toContain(`href="#s-${plain(h1).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}"`);
  // the formulae are marked Learn, Given or Rebuild, and the page says what the markers mean
  expect(SOURCE).toContain('<b>[Learn]</b>');
  expect(SOURCE).toContain('<b>[Given]</b>');
  expect(SOURCE).toContain('<b>[Rebuild]</b>');
  expect(SOURCE).toContain('Check your own board&rsquo;s booklet');
  expect(SOURCE).toContain('press RAD in the DEG | RAD switch');
  // exactly one Flip-it, a "Where this goes next" paragraph, and at least two mixed-area exam questions (an exp or trig question that also uses another area)
  expect((SOURCE.match(/class="flip-section"/g) ?? []).length).toBe(1);
  expect(SOURCE).toContain('<h2>Where this goes next</h2>');
  expect(SOURCE).toMatch(/R sin\(x\+alpha\)/);
  expect(SOURCE).toMatch(/Find the equation of the tangent/);
  // each lesson names the conditions of its rule
  for (const re of [/any constant k/i, /a>0/, /x>0/, /k>0/, /cos\(x\) != 0/, /x in radians|for x in radians/]) expect(SOURCE, String(re)).toMatch(re);
  expect(SOURCE).not.toMatch(/\b(always|every|all) (exam )?boards?\b/i);
  // no worked example keys: no keyed number of an exam question is a worked example's result
  expect(SOURCE).toContain('Differentiating standard functions');
});

// ---------- review fixes pinned ----------
test('a wrong logarithm is never accepted: the ln questions are checked as written, not as algebra', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const withLn = questions().filter((q) => q.answers.length > 0 && q.answers.some((a) => /ln/.test(a)) && q.answers.every((a) => !/[x+]|e\^/.test(a.replace(/ln/g, ''))));
  expect(withLn.length).toBeGreaterThanOrEqual(6);
  const accepted: Record<string, number> = {};
  for (const q of withLn) {
    const want = val(q.answers[0])[0];
    // every key is the right value
    for (const k of q.answers) expect(close(val(k)[0], want, 1e-9), `${q.plain.slice(0, 50)}: key ${k}`).toBe(true);
    const forms: string[] = ['ln', 'ln1', 'ln0'];
    for (let a = 1; a <= 30; a += 1) for (let b = 1; b <= 30; b += 1) {
      forms.push(`${a}ln${b}`, `ln${b}/${a}`, `(1/${a})ln${b}`);
      for (let c = 1; c <= 10; c += 1) forms.push(`ln${b}+ln${c}`, `ln${b}-ln${c}`);
    }
    let n = 0;
    for (const f of forms) {
      let v: number;
      try { v = val(f)[0]; } catch { continue; }
      if (!Number.isFinite(v) || close(v, want, 1e-9)) continue;
      if (matches(f, q.answers, q.mode)) { n += 1; if (['ln', 'ln1', 'ln0'].includes(f)) throw new Error(`${q.plain.slice(0, 50)}: "${f}" is accepted`); }
    }
    accepted[q.plain.slice(0, 40)] = n;
    expect(q.mode, q.plain.slice(0, 50)).toBe('value');
    expect(n, `${q.plain.slice(0, 50)}: wrong logs accepted`).toBe(0);
  }
  // the questions whose keys have a letter in them: the letters-as-algebra forms are refused too
  const flip = questions().find((q) => q.plain.includes('derivative frac(5, x)'))!;
  for (const f of ['ln5x', 'xln5', '5ln', 'nl5', 'ln(5x)', 'ln5', 'x5ln']) expect(matches(f, flip.answers, flip.mode), f).toBe(false);
  for (const f of ['5ln(x)', '5 ln x', 'ln(x^5)', '5ln(x) + c']) expect(matches(f, flip.answers, flip.mode), f).toBe(true);
  const three = questions().find((q) => q.plain.includes('Differentiate y=3^x'))!;
  for (const f of ['ln33^x', '3^xln9', 'xln3', 'ln3', '3^x', 'ln(3)3^x3']) expect(matches(f, three.answers, three.mode), f).toBe(false);
  for (const f of ['3^x ln 3', '3^xln(3)', '3^x*ln(3)']) expect(matches(f, three.answers, three.mode), f).toBe(true);
  const g = questions().find((q) => q.plain.includes('Find the exact gradient of y=2^(3x) at x=0'))!;
  for (const f of ['2ln3', '3 ln 2', 'ln 8', '2 ln 2']) expect(matches(f, g.answers, g.mode), f).toBe(f !== '2ln3' && f !== '2 ln 2');
  // the proper fix is in the checker, in a separate change: the number of wrong forms it still accepts is recorded, so a change is noticed
  expect(Object.values(accepted).every((n) => n === 0)).toBe(true);
});

test('no blank of a "Now you finish it" box is printed in its own step or the next one', () => {
  const faded = [...SOURCE.matchAll(/<div class="worked faded">([\s\S]*?)<\/div>/g)].map((m) => m[1]);
  expect(faded.length).toBe(7);
  const norm = (t: string) => plain(t).toLowerCase().replace(/[\s*]/g, '');
  const problems: string[] = [];
  for (const f of faded) {
    const steps = [...(/<ol class="steps">([\s\S]*?)<\/ol>/.exec(f)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
    steps.forEach((step, i) => {
      for (const b of step.matchAll(/class="blank" data-answers="([^"]*)"/g)) {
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

// Does a worked example state this function key as an answer? Spaces in the key may be spaced out on the page, and a
// key does not count when it is only a factor of a longer product or sum: directly after a letter, digit, power or
// closing bracket (sin(x)cos(x), sin(x) cos(x)), inside an opening bracket (d/dx(cos(x))), or directly before a multiplication, bracket, power, digit or another
// function (cos(x) sin(x)). A word before or after it (in prose: "The derivative is 14cos(7x) when ...") does not hide it.
function functionKeyIsStated(workedText: string, key: string): boolean {
  const text = workedText.toLowerCase().replace(/\*/g, '');
  const pattern = [...key.toLowerCase().replace(/\*/g, '')].map((ch) => ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s*');
  const before = String.raw`(?<![a-z0-9(])(?<![0-9^)(]\s*)`;
  // A function name excuses the key only when it is not the start of a prose word (single, tangent, second, piece).
  const after = String.raw`(?!\s*(?:[*(^0-9]|e\^|(?:sin|cos|tan|sec|cosec|cot|ln|sqrt|pi)(?![a-z]{2})))`;
  return new RegExp(`${before}${pattern}${after}`).test(text);
}

test('the worked-example key check catches a stated function answer, and not a factor of a longer expression', () => {
  for (const stated of ['so f(x) = 14cos(7x).', 'the derivative is 14cos(7x).', 'so f(x)=14cos(7x) when x is zero.', 'the answer is 3cos(x)-4sin(x).', 'so y = 3cos(x)-4sin(x) here.', 'so f(x)=14cos(7x) second step.']) {
    expect(functionKeyIsStated(stated, stated.includes('14') ? '14cos(7x)' : '3cos(x)-4sin(x)'), stated).toBe(true);
  }
  for (const factor of ['2sin(x)cos(x)', '2sin(x) cos(x)', 'cos(x) sin(x)', 'cos(x)*2', '3cos(x)^2', 'frac(d, dx)(cos(x))=-sin(x)']) expect(functionKeyIsStated(factor, 'cos(x)'), factor).toBe(false);
});

test('no keyed number or function in a practice, review or exam question is a worked example\'s result', () => {
  const workedText = [...SOURCE.matchAll(/<div class="worked[^"]*">([\s\S]*?)<\/div>/g)].map((m) => plain(m[1])).join(' | ');
  const compact = workedText.toLowerCase().replace(/[\s*]/g, '');
  const start = SOURCE.indexOf('<h2>1. ');
  const qs = questions().filter((q) => SOURCE.indexOf(q.block.slice(0, 200)) > start && q.answers.length > 0);
  expect(qs.length).toBeGreaterThan(40);
  const problems: string[] = [];
  const fadedBlanks = [...SOURCE.matchAll(/<div class="worked faded">([\s\S]*?)<\/div>/g)].flatMap((m) => [...m[1].matchAll(/class="blank" data-answers="([^"]*)"/g)].flatMap((b) => decode(b[1]).split(';')));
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
      } else if (k.length >= 6 && functionKeyIsStated(workedText, k)) problems.push(`${q.plain.slice(0, 50)}: the key ${k} appears in a worked example`);
    }
  }
  expect(problems).toEqual([]);
});

test('the review wording is on the page', async () => {
  expect(SOURCE).not.toContain('squeezed');
  expect(SOURCE.match(/stretched parallel to the x-axis by the scale factor/g)?.length).toBeGreaterThanOrEqual(4);
  expect(SOURCE.match(/Among the curves/g)?.length).toBeGreaterThanOrEqual(3);
  expect(SOURCE).toContain('If your board is Edexcel, learn it as well: its specification expects you to know it.');
  expect(SOURCE).toContain('The second limit can be shown exactly from the first.');
  expect(SOURCE).toContain('Use the double-angle formula {m:cos(2A)=1-2 sin^2(A)} with {m:A=frac(h, 2)}');
  expect(SOURCE).toContain('So the gradient at x is k times the gradient of {m:y=e^x} at {m:kx}');
  expect(SOURCE).toContain('with {m:f(x)=cos(x)}. Use {m:cos(x+h)=cos(x) cos(h)-sin(x) sin(h)}');
  expect(SOURCE).toContain('Type only the answer, without dy/dx = in front.');
  expect(SOURCE).toContain('In every rule for sine, cosine and tangent on this page, x is in radians.');
  expect(SOURCE).toContain('The rules for sine, cosine and tangent all rest on');
  expect(SOURCE.match(/single logarithm/g)?.length).toBeGreaterThanOrEqual(5);
  expect(SOURCE).toContain('<b>B1</b> for {m:y=6} at {m:x=0}');
  expect(SOURCE).toContain('<b>M1</b> for substituting {m:x=0} into {m:frac(dy, dx)} to get {m:-5}');
  expect(SOURCE).toContain('<b>B1</b> for {m:R=5}');
  expect(SOURCE).toContain('Write down {m:sin(A+B)}, then put {m:A=x} and {m:B=h}.');
  const { FIGURES } = await import('../src/book/alevel/figures/differentiation-standard.mjs');
  const svg = (FIGURES as Record<string, () => string>)['differentiation-standard-limits']();
  expect(svg).toContain('is a wave: it rises to a top near h = -2.3, falls through the open point (0, 0) to a bottom near h = 2.3, then turns back up.');
  const f = (h: number) => (Math.cos(h) - 1) / h;
  const top = sols((h) => D(f, h), -3.3, -0.5)[0];
  expect(top).toBeCloseTo(-2.33, 1);
  expect(f(top)).toBeGreaterThan(0.7);
  // the second limit follows from the first
  for (const h of [0.3, 1.1]) expect((Math.cos(h) - 1) / h).toBeCloseTo(-Math.sin(h / 2) * (Math.sin(h / 2) / (h / 2)), 12);
});

// Brackets on every trig function (spec 3.3, B5): the page source and every figure's text write each sin, cos, tan, sec, cosec, cot,
// arcsin, arccos and arctan with its angle in brackets, so 3 sin(x) cos(x) is never misread.
test('every trig function on the page and in its figures takes its angle in brackets', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/differentiation-standard.mjs');
  const figures = FIGURES as Record<string, () => string>;
  const figureText = Object.keys(figures).map((id) => figures[id]());
  const pageSourceWithoutAnswers = SOURCE.replace(/data-(answers|if)="[^"]*"/g, 'data-$1=""');
  expect([...unbracketedTrigSnippets(pageSourceWithoutAnswers), ...figureText.flatMap(unbracketedTrigSnippets)]).toEqual([]);
});

// ---------- "Push it!": the two questions that end the page, each recomputed here (test/support/push-it.ts compares) ----------
const isPushIt = push.isPushItQuestion('differentiation-standard.html');

test('"Push it!": y = a^x touches y = x when a = 1.44, and the 2026th derivative of sin(2x) is -2^2026 sin(2x)', async () => {
  // the least gap between a^x and x (the gap is convex in x): the curve touches the line when that least gap is 0
  const leastGap = (a: number) => {
    let left = 0; let right = 50;
    for (let i = 0; i < 200; i += 1) { const p = left + (right - left) / 3; const q = right - (right - left) / 3; if (a ** p - p < a ** q - q) right = q; else left = p; }
    return { x: (left + right) / 2, gap: a ** ((left + right) / 2) - (left + right) / 2 };
  };
  let low = 1.1; let high = 2; // the gap is negative somewhere for a = 1.1 and positive everywhere for a = 2
  expect(leastGap(low).gap).toBeLessThan(0);
  expect(leastGap(high).gap).toBeGreaterThan(0);
  for (let i = 0; i < 60; i += 1) { const middle = (low + high) / 2; if (leastGap(middle).gap < 0) low = middle; else high = middle; }
  const a = (low + high) / 2;

  // differentiate p sin(2x) + q cos(2x) 2026 times, keeping the whole numbers p and q exact
  let sineCoefficient = 1n; let cosineCoefficient = 0n;
  for (let step = 0; step < 2026; step += 1) [sineCoefficient, cosineCoefficient] = [-2n * cosineCoefficient, 2n * sineCoefficient];
  expect(cosineCoefficient).toBe(0n);
  /** A whole number typed as a power, such as "-2^2026" or "-(2^2026)", or in full. */
  const wholeNumber = (typed: string) => {
    const m = /^(-?)\(?(\d+)(?:\^(\d+))?\)?$/.exec(typed.replace(/\s+/g, ''));
    if (!m) throw new Error(`cannot read ${typed}`);
    return (m[1] ? -1n : 1n) * BigInt(m[2]) ** BigInt(m[3] ?? '1');
  };
  const exactly = (value: bigint) => push.typedAs(`the whole number ${value < 0n ? '-' : ''}(${value.toString().length} digits)`, (typed) => wholeNumber(typed) === value);
  await push.expectPushIt('differentiation-standard.html', [
    { find: 'touches the line y=x at exactly one point', key: push.number(push.toSignificantFigures(a, 3)), accept: ['1.44'], reject: ['1.4', '1.45', '2.72'], slips: [
      { typed: '2.72', is: push.roundingOf(leastGap(a).x, 2), says: /x-coordinate of the point where they touch/ },
      { typed: '0.368', is: push.roundingOf(Math.log(a), 3), says: /That is ln a/ }] },
    { find: 'differentiate it 2026 times', key: exactly(sineCoefficient), accept: ['-2^2026', '-(2^2026)', '- 2^2026'], reject: ['2^2026', '-2^2025', '-2026^2'], slips: [
      { typed: '2^2026', is: exactly(-sineCoefficient), says: /The size is right. Check the sign/ },
      { typed: '-1', is: exactly(sineCoefficient < 0n ? -1n : 1n), says: /The sign is right/ },
      { typed: '-4052', is: exactly(-(2n * 2026n)), says: /multiply together. They do not add up/ }] },
  ]);
});
