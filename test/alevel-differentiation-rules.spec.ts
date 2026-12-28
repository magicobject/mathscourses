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
const SOURCE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'differentiation-rules.html'), 'utf8');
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
  e = e.replace(/(\d|\))(pi|sqrt|ln)/g, '$1*$2').replace(/\)\(/g, ')*(').replace(/(\d)\(/g, '$1*(');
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
  const s = decode(src).toLowerCase().replace(/\s+/g, '').replace(/^(y|dy\/dx)=/, '').replace(/π/g, 'pi').replace(/½/g, '(1/2)').replace(/[yu]/g, 'x');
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
  const typed = qs.filter((q) => q.answers.length > 0 && !q.plain.includes('x sqrt(x+3)') && !isPushIt(q.block));
  for (const q of typed) if (!checked.has(q)) problems.push(`no recomputed key for: ${q.plain.slice(0, 70)}`);
  expect(problems).toEqual([]);
  expect(NCHECKS.length + ECHECKS.length).toBe(typed.length);
  expect(qs.length).toBeGreaterThanOrEqual(58);
});

const tanLine = (f: (x: number) => number, a: number) => (x: number) => f(a) + D(f, a) * (x - a);
const ex = Math.exp;
const wave = (t: number) => ex(2 * t) * Math.sin(t);
const frac2 = (t: number) => (t + 1) / (t * t + 2);

// derivative keys: the question's own function, differentiated numerically
const ECHECKS: ECheck[] = [
  { find: 'y=(5x+2)^4', f: (x) => D((t) => (5 * t + 2) ** 4, x), slips: [{ typed: '4(5x+2)^3', g: (x) => 4 * (5 * x + 2) ** 3, says: /left out the derivative of the inside/ }, { typed: '20(5x+2)^4', g: (x) => 20 * (5 * x + 2) ** 4, says: /did not lower the power/ }] },
  { find: 'y=ln(x^2+4x)', f: (x) => D((t) => ln(t * t + 4 * t), x), slips: [{ typed: '2x+4', g: (x) => 2 * x + 4, says: /left out the division by the inside/ }, { typed: '1/(x^2+4x)', g: (x) => 1 / (x * x + 4 * x), says: /left out the derivative of the inside/ }] },
  { find: 'y=(ln x)^3', f: (x) => D((t) => ln(t) ** 3, x), slips: [{ typed: '3(ln(x))^2', g: (x) => 3 * ln(x) ** 2, says: /left out the derivative of the inside/ }, { typed: '(ln(x))^2/x', g: (x) => ln(x) ** 2 / x, says: /left out the 3/ }] },
  { find: 'y=x^3 e^(2x)', f: (x) => D((t) => t ** 3 * ex(2 * t), x), slips: [{ typed: '3x^2e^(2x)', g: (x) => 3 * x * x * ex(2 * x), says: /found only one term/ }, { typed: '6x^2e^(2x)', g: (x) => 6 * x * x * ex(2 * x), says: /multiplied the two derivatives/ }] },
  { find: 'y=frac(3x+2, x-1)', f: (x) => D((t) => (3 * t + 2) / (t - 1), x), xs: [2, 3, 4.5, 6], slips: [{ typed: '5/(x-1)^2', g: (x) => 5 / (x - 1) ** 2, says: /swapped the two products/ }, { typed: '-5/(x-1)', g: (x) => -5 / (x - 1), says: /did not square the denominator/ }] },
  { find: 'x=y^3+2y. Find', f: (x) => 1 / D((t) => t ** 3 + 2 * t, x), slips: [{ typed: '3y^2+2', g: (x) => 3 * x * x + 2, says: /That is frac\(dx, dy\)/ }, { typed: '1/(3y^2)', g: (x) => 1 / (3 * x * x), says: /left out the derivative of the term/ }] },
  { find: 'y=2 cosec(3x)', f: (x) => D((t) => 2 * cosec(3 * t), x), xs: [0.3, 0.6, 0.9, 1.2], slips: [{ typed: '6cosec(3x)cot(3x)', g: (x) => 6 * cosec(3 * x) * cot(3 * x), says: /lost the minus sign/ }, { typed: '-2cosec(3x)cot(3x)', g: (x) => -2 * cosec(3 * x) * cot(3 * x), says: /left out the factor k = 3/ }, { typed: '-6cosec^2(3x)', g: (x) => -6 * cosec(3 * x) ** 2, says: /derivative of cot\(3x\)/ }] },
  { find: 'Differentiate y=x e^(-x^2)', f: (x) => D((t) => t * ex(-t * t), x), slips: [{ typed: '(1-2x)e^(-x^2)', g: (x) => (1 - 2 * x) * ex(-x * x), says: /left out the first factor x/ }, { typed: '-2x^2e^(-x^2)', g: (x) => -2 * x * x * ex(-x * x), says: /only one term/ }] },
  { find: '8x(x^2-3)^3. Write', f: (x) => x, slips: [{ typed: '(x^2-3)^3', g: (x) => 6 * x * (x * x - 3) ** 2, says: /power is too low/ }, { typed: '2(x^2-3)^4', g: (x) => 16 * x * (x * x - 3) ** 3, says: /doubles the derivative/ }] },
  { find: '3x^2 e^(x^3). Write', f: (x) => x, slips: [{ typed: 'x^3e^(x^3)', g: (x) => 3 * x * x * ex(x ** 3) + 3 * x ** 5 * ex(x ** 3), says: /product rule/ }] },
  { find: 'y=e^(2x) sin(x), for', f: (x) => D(wave, x), slips: [{ typed: 'e^(2x)(sin(x)+cos(x))', g: (x) => ex(2 * x) * (Math.sin(x) + Math.cos(x)), says: /left out the factor k = 2/ }, { typed: '2e^(2x)cos(x)', g: (x) => 2 * ex(2 * x) * Math.cos(x), says: /multiplied the two derivatives/ }] },
  { find: 'y=frac(x+1, x^2+2). The curve', f: (x) => D(frac2, x), slips: [{ typed: '(x^2+2x-2)/(x^2+2)^2', g: (x) => (x * x + 2 * x - 2) / (x * x + 2) ** 2, says: /swapped the two products/ }, { typed: '(2-2x-x^2)/(x^2+2)', g: (x) => (2 - 2 * x - x * x) / (x * x + 2), says: /did not square the denominator/ }] },
  { find: 'tangent to the curve C at the point P', f: tanLine(frac2, 0), slips: [{ typed: '-x/2+1/2', g: (x) => -x / 2 + 0.5, says: /swapping the two products/ }, { typed: 'x+1/2', g: (x) => x + 0.5, says: /not squaring the denominator/ }] },
  { find: 'x=3e^(2y)-y. Find', f: (x) => 1 / D((t) => 3 * ex(2 * t) - t, x), slips: [{ typed: '6e^(2y)-1', g: (x) => 6 * ex(2 * x) - 1, says: /That is frac\(dx, dy\)/ }, { typed: '1/(3e^(2y)-1)', g: (x) => 1 / (3 * ex(2 * x) - 1), says: /left out the factor 2/ }] },
  { find: 'tangent to the curve D at P', f: (x) => (x - 3) / 5, xs: [0.3, 1, 2, 4], slips: [{ typed: '5x-15', g: (x) => 5 * x - 15, says: /gradient 5/ }, { typed: '(x+3)/5', g: (x) => (x + 3) / 5, says: /wrong sign for the x-coordinate/ }] },
  { find: 'tangent to the curve y=x^2 e^(x-1)', f: tanLine((t) => t * t * Math.exp(t - 1), 1), slips: [{ typed: '2x-1', g: (x) => 2 * x - 1, says: /product rule has two terms/ }, { typed: '3x', g: (x) => 3 * x, says: /passes through the point \(1, 1\)/ }] },
];
// the two "going backwards" keys are checked by differentiating the key itself
const BACKWARDS = new Set(['8x(x^2-3)^3. Write', '3x^2 e^(x^3). Write']);
const TARGET: Record<string, (x: number) => number> = { '8x(x^2-3)^3. Write': (x) => 8 * x * (x * x - 3) ** 3, '3x^2 e^(x^3). Write': (x) => 3 * x * x * ex(x ** 3) };

const wave1 = sols((x) => D(wave, x), 0.1, 3.1)[0];
const e2 = Math.exp(2);
const NCHECKS: NCheck[] = [
  { find: 'y=4e^(3x) at x=0', answer: D((t) => 4 * ex(3 * t), 0), slips: [{ typed: '4', calc: 4, says: /left out the factor k = 3/ }, { typed: '3', calc: 3, says: /left out the multiplier 4/ }] },
  { find: 'y=6 ln x at x=2', answer: D((t) => 6 * ln(t), 2), slips: [{ typed: '12', calc: 12, says: /multiplied 6 by x/ }, { typed: '6', calc: 6, says: /multiplier 6 and stopped/ }] },
  { find: 'y=cos(2x) at x=frac(pi, 4)', answer: D((t) => Math.cos(2 * t), PI / 4), slips: [{ typed: '2', calc: 2, says: /lost the minus sign/ }, { typed: '-1', calc: -1, says: /left out the factor k = 2/ }] },
  { find: 'Find fg(2)', answer: ((x) => x * x)(3 * 2 + 1), slips: [{ typed: '13', calc: 3 * 4 + 1, says: /gf\(2\)/ }] },
  { find: 'y=e^(x^2-x) passes through', answer: sf(D((t) => ex(t * t - t), 2)), slips: [{ typed: '7.39', calc: e2, says: /left out the derivative of the inside/ }, { typed: '29.6', calc: 4 * e2, says: /used 2x for the derivative/ }] },
  { find: 'y=frac(3, (2x+1)^2) at x=1', tol: 6e-4, answer: D((t) => 3 / (2 * t + 1) ** 2, 1), slips: [{ typed: '-2/9', calc: -2 / 9, says: /left out the derivative of the inside/ }, { typed: '4/9', calc: 4 / 9, says: /lost the minus sign/ }] },
  { find: 'y=cos(x^2) at x=1.5', answer: sf(D((t) => Math.cos(t * t), 1.5)), slips: [{ typed: '-0.118', calc: -3 * Math.sin(2.25 * RAD), says: /degree mode/ }, { typed: '-0.778', calc: -Math.sin(2.25), says: /left out the derivative of the inside/ }, { typed: '2.33', calc: -D((t) => Math.cos(t * t), 1.5), says: /lost the minus sign/ }] },
  { find: 'y=x^3 ln x at x=2', answer: sf(D((t) => t ** 3 * ln(t), 2)), slips: [{ typed: '8.32', calc: 12 * ln(2), says: /found only the first term/ }, { typed: '4', calc: 4, says: /found only the second term/ }, { typed: '6', calc: 6, says: /multiplied the two derivatives/ }] },
  { find: 'y=x e^(-2x) has one point', answer: sols((x) => D((t) => t * ex(-2 * t), x), -3, 3), slips: [{ typed: '1', calc: 1, says: /left out the factor 2/ }, { typed: '-1/2', calc: -0.5, says: /lost the minus sign/ }] },
  { find: 'y=frac(e^x, x+2) at x=1', answer: sf(D((t) => ex(t) / (t + 2), 1)), slips: [{ typed: '1.81', calc: (2 * E) / 3, says: /did not square the denominator/ }, { typed: '-0.604', calc: -D((t) => ex(t) / (t + 2), 1), says: /swapped the two products/ }] },
  { find: 'y=frac(x, x^2+4) has two points', answer: sols((x) => D((t) => t / (t * t + 4), x), -5, 5), slips: [{ typed: '2', calc: 2, says: /one of the two solutions/ }, { typed: '-2', calc: -2, says: /one of the two solutions/ }, { typed: '4', calc: 4, says: /found x\^2/ }] },
  { find: 'y=cosec(x) at x=frac(pi, 6)', answer: D(cosec, PI / 6), slips: [{ typed: '2sqrt(3)', calc: 2 * Math.sqrt(3), says: /lost the minus sign/ }, { typed: '-2', calc: -2, says: /used cot\(frac\(pi, 6\)\)=1/ }] },
  { find: 'y=2 cot(frac(x, 2)) at x=frac(pi, 2)', answer: D((t) => 2 * cot(t / 2), PI / 2), slips: [{ typed: '-4', calc: -4, says: /left out the factor k = 1\/2/ }, { typed: '2', calc: 2, says: /lost the minus sign/ }, { typed: '-1', calc: -1, says: /cosec\^2\(frac\(pi, 4\)\)=1/ }] },
  { find: 'x=e^(2y)+y', tol: 6e-4, answer: 1 / D((t) => ex(2 * t) + t, 0), slips: [{ typed: '3', calc: 3, says: /frac\(dx, dy\) at the point/ }, { typed: '1/2', calc: 0.5, says: /left out the derivative of the term y/ }] },
  { find: 'x=2y+sin(y)', answer: 1 / D((t) => 2 * t + Math.sin(t), PI / 3), slips: [{ typed: '5/2', calc: 2.5, says: /frac\(dx, dy\) at the point/ }, { typed: '1/2', calc: 0.5, says: /left out the derivative of sin\(y\)/ }, { typed: '0.333', calc: 1 / (2 + Math.cos((PI / 3) * RAD)), says: /degree mode/ }] },
  { find: 'S=4 pi r^2', answer: sf(D((t) => 4 * PI * t * t, 10) * 0.5), slips: [{ typed: '251', calc: 80 * PI, says: /did not multiply by/ }, { typed: '31.4', calc: 2 * PI * 10 * 0.5, says: /derivative of the area of a circle/ }] },
  { find: 'y=5 ln x. Its', answer: D((t) => 5 * ln(t), 2) * 3, slips: [{ typed: '2.5', calc: 2.5, says: /did not multiply by/ }, { typed: '0.833', calc: 5 / 6, says: /divided by/ }] },
  { find: 'A=pi r^2. The area increases', answer: sf(6 / D((t) => PI * t * t, 3)), slips: [{ typed: '1', calc: 1, says: /used 2r/ }, { typed: '113', calc: 36 * PI, says: /multiplied by/ }] },
  { find: 'y=frac(sin(2x), x) at x=1', answer: sf(D((t) => Math.sin(2 * t) / t, 1)), slips: [{ typed: '1.74', calc: -D((t) => Math.sin(2 * t) / t, 1), says: /swapped the two products/ }, { typed: '1.96', calc: 2 * Math.cos(2 * RAD) - Math.sin(2 * RAD), says: /degree mode/ }, { typed: '-1.33', calc: Math.cos(2) - Math.sin(2), says: /left out the derivative of the inside/ }] },
  { find: 'y=sqrt(x) e^x at x=1', answer: sf(D((t) => Math.sqrt(t) * ex(t), 1)), slips: [{ typed: '2.72', calc: E, says: /only the term sqrt\(x\)e\^x/ }, { typed: '1.36', calc: E / 2, says: /only the term from differentiating/ }] },
  { find: 'y=ln(sin(x)) at x=1', answer: sf(D((t) => ln(Math.sin(t)), 1)), slips: [{ typed: '57.3', calc: cot(RAD), says: /degree mode/ }, { typed: '0.54', calc: Math.cos(1), says: /left out the division by sin\(x\)/ }] },
  { find: 'y=frac(x, sqrt(x+1)) at x=3', tol: 6e-4, answer: D((t) => t / Math.sqrt(t + 1), 3), slips: [{ typed: '1/8', calc: 0.125, says: /used frac\(1, sqrt\(x\+1\)\)/ }, { typed: '-1/4', calc: -0.25, says: /used 1 for the derivative/ }] },
  { find: 'y=frac(e^x, x^3), for x>0', answer: sols((x) => D((t) => ex(t) / t ** 3, x), 0.3, 8), slips: [{ typed: '1', calc: 1, says: /used x\^2 for the derivative of x\^3/ }, { typed: '0', calc: 0, says: /does not exist at x=0/ }] },
  { find: 'has one highest point', answer: sf(wave1), slips: [{ typed: '-0.464', calc: Math.atan(-0.5), says: /calculator/ }, { typed: '0.464', calc: Math.atan(0.5), says: /tan\(x\)=frac\(1, 2\)/ }, { typed: '153', calc: wave1 / RAD, says: /degree mode/ }] },
  { find: 'the point where x>0', answer: sf(sols((x) => D(frac2, x), 0.1, 5)[0]), slips: [{ typed: '1.46', calc: -2 + Math.sqrt(12), says: /did not divide by 2/ }, { typed: '2.73', calc: 1 + Math.sqrt(3), says: /x\^2-2x-2=0/ }] },
  { find: 'The point P(3, 0) lies on the curve D', tol: 1e-6, answer: 1 / D((t) => 3 * ex(2 * t) - t, 0), slips: [{ typed: '5', calc: 5, says: /frac\(dx, dy\) at P/ }, { typed: '1/2', calc: 0.5, says: /left out the factor 2/ }] },
  { find: 'Find frac(dV, dh) when h=10', answer: sf(D((t) => (PI / 12) * t ** 3, 10)), slips: [{ typed: '785', calc: (PI / 12) * 3 * 1000, says: /did not lower the power/ }, { typed: '26.2', calc: (PI / 12) * 100, says: /left out the 3/ }] },
  { find: 'rate at which the depth is increasing', answer: sf(20 / D((t) => (PI / 12) * t ** 3, 10)), slips: [{ typed: '1570', calc: 20 * D((t) => (PI / 12) * t ** 3, 10), says: /multiplied by/ }] },
  { find: 'gradient of E is 0', answer: sols((x) => D((t) => 2 * sec(t) - Math.tan(t), x), 0.1, 1.5), slips: [{ typed: '5pi/6', calc: (5 * PI) / 6, says: /outside the interval/ }, { typed: '30', calc: 30, says: /in degrees/ }] },
  { find: 'exact y-coordinate of the point on E', answer: 2 * sec(PI / 6) - Math.tan(PI / 6), slips: [{ typed: '3/sqrt(3)', calc: Math.sqrt(3), says: /not simplified/, form: true }] },
];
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
const options = (find: string) => {
  const q = questions().filter((x) => x.plain.includes(find));
  expect(q.length, find).toBe(1);
  return [...q[0].block.matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].filter((m) => m[1]).map((m) => ({ correct: m[1] === ' data-correct', why: decode(m[2] ?? ''), text: plain(m[3]) }));
};
const correctText = (find: string) => options(find).find((o) => o.correct)?.text ?? '';

test('multiple-choice keys: each correct option is the one the maths gives, and each reason quotes right numbers', () => {
  const xs = [0.3, 0.8, 1.4];
  // tan(3x) -> 3 sec^2(3x)
  for (const x of [0.1, 0.3]) expect(D((t) => Math.tan(3 * t), x)).toBeCloseTo(3 * sec(3 * x) ** 2, 5);
  expect(correctText('derivative of y=tan(3x)')).toBe('3 sec^2(3x)');
  expect(correctText('equal to sec(x)')).toBe('1 / cos(x)');
  // sqrt(4x+1)
  for (const x of xs) {
    expect(D((t) => Math.sqrt(4 * t + 1), x)).toBeCloseTo(2 / Math.sqrt(4 * x + 1), 6);
    expect(D((t) => Math.sqrt(4 * t + 1), x)).not.toBeCloseTo(1 / (2 * Math.sqrt(4 * x + 1)), 2);
    expect(D((t) => Math.sqrt(4 * t + 1), x)).not.toBeCloseTo(4 / Math.sqrt(4 * x + 1), 2);
  }
  expect(correctText('derivative of y=sqrt(4x+1)')).toBe('2 / √(4x + 1)');
  // sin^2 x
  for (const x of xs) {
    expect(D((t) => Math.sin(t) ** 2, x)).toBeCloseTo(2 * Math.sin(x) * Math.cos(x), 6);
    expect(D((t) => Math.sin(t) ** 2, x)).not.toBeCloseTo(2 * Math.sin(x), 2);
    expect(D((t) => Math.sin(t) ** 2, x)).not.toBeCloseTo(Math.cos(x) ** 2, 2);
  }
  expect(correctText('derivative of y=sin^2(x)')).toBe('2 sin(x) cos(x)');
  // x sin x: gradient at pi is -pi; the options give -1 and +pi there
  for (const x of xs) expect(D((t) => t * Math.sin(t), x)).toBeCloseTo(Math.sin(x) + x * Math.cos(x), 6);
  expect(D((t) => t * Math.sin(t), PI)).toBeCloseTo(-PI, 6);
  expect(Math.cos(PI)).toBe(-1);
  expect(Math.sin(PI) - PI * Math.cos(PI)).toBeCloseTo(PI, 12);
  expect(correctText('derivative of y=x sin(x)')).toBe('sin(x) + x cos(x)');
  // cos x / x
  for (const x of xs) expect(D((t) => Math.cos(t) / t, x)).toBeCloseTo(-(x * Math.sin(x) + Math.cos(x)) / (x * x), 6);
  expect(D((t) => Math.cos(t) / t, PI / 2)).toBeCloseTo(-2 / PI, 6);
  expect(correctText('derivative of y=frac(cos(x), x)')).toBe('-(x sin(x) + cos(x)) / x^2');
  // cot x
  for (const x of xs) {
    expect(D(cot, x)).toBeCloseTo(-(cosec(x) ** 2), 5);
    expect(D((t) => cot(3 * t), x)).toBeCloseTo(-3 * cosec(3 * x) ** 2, 4);
    expect(D((t) => cot(3 * t), x)).not.toBeCloseTo(-(cosec(3 * x) ** 2), 1);
    expect(D((t) => cot(3 * t), x)).not.toBeCloseTo(3 * cosec(3 * x) ** 2, 1);
  }
  expect(correctText('derivative of y=cot(3x)')).toBe('-3 cosec^2(3x)');
  // vertical tangent, chain rule for rates
  expect(correctText('vertical tangent at one point')).toBe('dx/dy = 0');
  expect(correctText('rate at which V changes with time')).toBe('dV/dh * dh/dt');
  expect(correctText('differentiation of y=sin(x^2) cos(x)')).toBe('The product rule, with the chain rule to differentiate sin(x^2)');
  // 2x/(x^2+1) is the derivative of ln(x^2+1)
  for (const x of xs) {
    expect(D((t) => ln(t * t + 1), x)).toBeCloseTo((2 * x) / (x * x + 1), 6);
    expect(D((t) => 2 * ln(t * t + 1), x)).toBeCloseTo((4 * x) / (x * x + 1), 6);
    expect(D((t) => ln(t * t + 5), x)).toBeCloseTo((2 * x) / (x * x + 5), 6);
    expect(D((t) => 2 * ln(t * t + 5), x)).toBeCloseTo((4 * x) / (x * x + 5), 6);
    expect(D((t) => 1 / (t * t + 5), x)).toBeCloseTo((-2 * x) / (x * x + 5) ** 2, 6);
  }
  expect(correctText('has the derivative frac(2x, x^2+5)')).toBe('ln(x^2 + 5)');
  // Ana: (2x+3)^4
  expect(D((t) => (2 * t + 3) ** 4, 0)).toBeCloseTo(216, 3);
  expect(8 * 27).toBe(216);
  expect(4 * 27).toBe(108);
  expect(correctText('Ana says')).toBe('She left out the derivative of the inside, 2. The answer is 8(2x+3)^3');
  // Ben: x^3 cos x at pi is -3 pi^2; his -3x^2 sin x gives 0 there
  for (const x of xs) expect(D((t) => t ** 3 * Math.cos(t), x)).toBeCloseTo(3 * x * x * Math.cos(x) - x ** 3 * Math.sin(x), 5);
  expect(D((t) => t ** 3 * Math.cos(t), PI)).toBeCloseTo(-3 * PI * PI, 4);
  expect((-3 * PI * PI).toFixed(1)).toBe('-29.6');
  expect(-3 * PI * PI * 0 + -3 * PI ** 2 * Math.sin(PI)).toBeCloseTo(0, 9);
  expect(correctText('Ben says')).toBe('He multiplied the two derivatives. The product rule gives 3x^2 cos(x) - x^3 sin(x)');
  // Cam: x/(x+1) is rising: y(0) = 0, y(1) = 0.5, gradient 1/(x+1)^2
  for (const x of xs) expect(D((t) => t / (t + 1), x)).toBeCloseTo(1 / (x + 1) ** 2, 6);
  expect(1 / 2).toBe(0.5);
  expect(correctText('Cam says')).toBe('He put the products in the wrong order. The denominator comes first, and the answer is 1/(x+1)^2');
  // Dee: ln(x^3+2) has gradient 3x^2/(x^3+2): 1 at x = 1, where her answer gives 1/3
  for (const x of xs) expect(D((t) => ln(t ** 3 + 2), x)).toBeCloseTo((3 * x * x) / (x ** 3 + 2), 6);
  expect(D((t) => ln(t ** 3 + 2), 1)).toBeCloseTo(1, 6);
  expect(1 / (1 + 2)).toBeCloseTo(1 / 3, 12);
  expect(correctText('Dee says')).toBe('She left out the derivative of the inside. The answer is 3x^2/(x^3+2)');
  // Fay: x = y^4 + 2y: the point (3, 1) is on it, the gradient there is 1/6 and her answer gives 6
  expect(1 ** 4 + 2 * 1).toBe(3);
  expect(1 / D((t) => t ** 4 + 2 * t, 1)).toBeCloseTo(1 / 6, 6);
  expect(4 * 1 ** 3 + 2).toBe(6);
  expect(correctText('Fay says')).toBe('She found dx/dy. The inverse rule turns it upside down: dy/dx = 1/(4y^3 + 2)');
  // the why-reasons quote these numbers
  const whys = (f: string) => options(f).map((o) => o.why).join(' ');
  expect(whys('Ana says')).toContain('216');
  expect(whys('Ana says')).toContain('108');
  expect(whys('Ben says')).toContain('-29.6');
  expect(whys('Fay says')).toContain('1/6');
  expect(whys('Dee says')).toContain('1/3');
  expect(whys('derivative of y=x sin(x)')).toContain('-pi');
  expect(whys('derivative of y=frac(cos(x), x)')).toContain('-2/pi');
});

test('the blanks in every "Now you finish it" are recomputed', () => {
  const blanks = [...SOURCE.matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => decode(m[1]).split(';'));
  const x0 = 0.37;
  const check = (i: number, f: (k: string) => boolean) => blanks[i].forEach((k) => expect(f(k), `blank ${i} "${k}"`).toBe(true));
  expect(blanks.length).toBe(21);
  // 1: y=(1-4x)^3: dy/du = 3u^2, du/dx = -4, answer -12(1-4x)^2
  check(0, (k) => close(ev(k, 0.8), D((t) => t ** 3, 0.8), 1e-5));
  check(1, (k) => close(Number(k), D((t) => 1 - 4 * t, x0), 1e-6));
  check(2, (k) => close(ev(k, x0), D((t) => (1 - 4 * t) ** 3, x0), 1e-5));
  // 2: y=e^(cos 2x)
  check(3, (k) => close(ev(k, x0), D((t) => Math.cos(2 * t), x0), 1e-5));
  check(4, (k) => close(ev(k, x0), D((t) => ex(Math.cos(2 * t)), x0), 1e-5));
  // 3: y=x cos 5x
  check(5, (k) => close(Number(k), D((t) => t, x0), 1e-6));
  check(6, (k) => close(ev(k, x0), D((t) => Math.cos(5 * t), x0), 1e-5));
  check(7, (k) => close(ev(k, x0), D((t) => t * Math.cos(5 * t), x0), 1e-5));
  // 4: y=e^x/x
  check(8, (k) => close(ev(k, x0), D(ex, x0), 1e-5));
  check(9, (k) => close(Number(k), D((t) => t, x0), 1e-6));
  check(10, (k) => close(ev(k, x0), x0 * ex(x0) - ex(x0), 1e-9));
  // 5: y=cot 4x
  check(11, (k) => close(Number(k), D((t) => 4 * t, x0), 1e-6));
  check(12, (k) => close(ev(k, x0), D((t) => cot(4 * t), x0), 1e-5));
  // 6: x=y^5+3y at (4, 1)
  check(13, (k) => close(ev(k, x0), D((t) => t ** 5 + 3 * t, x0), 1e-5));
  check(14, (k) => close(ev(k, x0), 1 / D((t) => t ** 5 + 3 * t, x0), 1e-5));
  expect(1 ** 5 + 3 * 1).toBe(4);
  check(15, (k) => close(val(k)[0], 1 / D((t) => t ** 5 + 3 * t, 1), 1e-6));
  // 7: cube with surface area 6x^2, dx/dt = 0.3, x = 4
  check(16, (k) => close(ev(k, x0), D((t) => 6 * t * t, x0), 1e-5));
  check(17, (k) => close(Number(k), D((t) => 6 * t * t, 4) * 0.3, 1e-9));
  // 8: y=x^2 sin 3x
  check(18, (k) => close(ev(k, x0), D((t) => t * t, x0), 1e-5));
  check(19, (k) => close(ev(k, x0), D((t) => Math.sin(3 * t), x0), 1e-5));
  check(20, (k) => close(ev(k, x0), D((t) => t * t * Math.sin(3 * t), x0), 1e-5));
});

test('the rules the lessons state, with their conditions, and the worked numbers', () => {
  for (const x of [0.3, 1.1, 1.9]) {
    // chain rule patterns
    for (const n of [-2, 0.5, 3]) expect(D((t) => (t * t + 1) ** n, x)).toBeCloseTo(n * (x * x + 1) ** (n - 1) * 2 * x, 4);
    expect(D((t) => ex(t * t), x)).toBeCloseTo(2 * x * ex(x * x), 4);
    expect(D((t) => ln(t * t + 1), x)).toBeCloseTo((2 * x) / (x * x + 1), 6);
    expect(D((t) => Math.sin(t * t), x)).toBeCloseTo(2 * x * Math.cos(x * x), 6);
    expect(D((t) => Math.cos(t ** 3), x)).toBeCloseTo(-3 * x * x * Math.sin(x ** 3), 6);
    expect(D((t) => Math.tan(t * t / 3), x)).toBeCloseTo((2 * x / 3) * sec((x * x) / 3) ** 2, 5);
    expect(D((t) => ex(Math.sin(t)), x)).toBeCloseTo(Math.cos(x) * ex(Math.sin(x)), 5);
    expect(D((t) => Math.sin(3 * t) ** 2, x)).toBeCloseTo(6 * Math.sin(3 * x) * Math.cos(3 * x), 5);
    expect(6 * Math.sin(3 * x) * Math.cos(3 * x)).toBeCloseTo(3 * Math.sin(6 * x), 12);
    expect(Math.sin(3 * x) ** 2).toBeCloseTo((1 - Math.cos(6 * x)) / 2, 12);
    expect(D((t) => (3 * t + 1) ** 5, x)).toBeCloseTo(15 * (3 * x + 1) ** 4, 3);
    expect(D((t) => Math.sqrt(5 - 2 * t), x)).toBeCloseTo(-1 / Math.sqrt(5 - 2 * x), 6);
    // product rule, and the counterexample that the derivative of a product is not the product of the derivatives
    expect(D((t) => t * ex(t), x)).toBeCloseTo((x + 1) * ex(x), 5);
    expect(D((t) => t * t * Math.sin(t), x)).toBeCloseTo(x * x * Math.cos(x) + 2 * x * Math.sin(x), 6);
    expect(D((t) => t * ln(t), x)).toBeCloseTo(1 + ln(x), 6);
    expect(D((t) => t * t * (2 * t + 1) ** 3, x)).toBeCloseTo(2 * x * (2 * x + 1) ** 2 * (5 * x + 1), 4);
    expect(D((t) => t * t, x)).not.toBeCloseTo(1 * 1, 1);
    expect(D((t) => t * Math.cos(5 * t), x)).toBeCloseTo(Math.cos(5 * x) - 5 * x * Math.sin(5 * x), 5);
    // quotient rule
    expect(D((t) => (t * t) / (t + 3), x)).toBeCloseTo((x * x + 6 * x) / (x + 3) ** 2, 6);
    expect(D((t) => ln(t) / t, x)).toBeCloseTo((1 - ln(x)) / (x * x), 6);
    expect(D((t) => (2 * t + 1) / (3 * t - 2), x)).toBeCloseTo(-7 / (3 * x - 2) ** 2, 5);
    expect(D((t) => (t * t + 3 * t) / t, x)).toBeCloseTo(1, 6);
    expect(D((t) => ex(t) / t, x)).toBeCloseTo(((x - 1) * ex(x)) / (x * x), 5);
    expect(D((t) => t * t / t, x)).not.toBeCloseTo((2 * x) / 1, 1);
    // sec, cosec, cot (radians) and the kx forms
    expect(D(sec, x)).toBeCloseTo(sec(x) * Math.tan(x), 5);
    expect(D(cosec, x)).toBeCloseTo(-cosec(x) * cot(x), 5);
    expect(D(cot, x)).toBeCloseTo(-(cosec(x) ** 2), 5);
    for (const k of [2, 3, -1]) {
      expect(D((t) => sec(k * t), x)).toBeCloseTo(k * sec(k * x) * Math.tan(k * x), 4);
      expect(D((t) => cosec(k * t), x)).toBeCloseTo(-k * cosec(k * x) * cot(k * x), 4);
      expect(D((t) => cot(k * t), x)).toBeCloseTo(-k * (cosec(k * x) ** 2), 4);
    }
    expect(D((t) => cosec(t * t), x)).toBeCloseTo(-2 * x * cosec(x * x) * cot(x * x), 4);
    expect(D((t) => 3 * sec(2 * t), x)).toBeCloseTo(6 * sec(2 * x) * Math.tan(2 * x), 4);
    // the quotient-rule derivation of cot, and the chain-rule derivation of sec
    expect((-Math.sin(x) * Math.sin(x) - Math.cos(x) * Math.cos(x)) / Math.sin(x) ** 2).toBeCloseTo(-(cosec(x) ** 2), 12);
    expect(Math.sin(x) / Math.cos(x) ** 2).toBeCloseTo(sec(x) * Math.tan(x), 12);
    // the inverse rule for x = y^3 + y, x = e^y, x = y^3, x = y^2 + 2y
    expect(1 / D((t) => t ** 3 + t, x)).toBeCloseTo(1 / (3 * x * x + 1), 6);
    expect(D(ln, x)).toBeCloseTo(1 / ex(ln(x)), 6);
    expect(D((t) => t ** (1 / 3), x)).toBeCloseTo(1 / (3 * (x ** (1 / 3)) ** 2), 6);
    expect(D((t) => t ** (1 / 3), x)).toBeCloseTo((1 / 3) * x ** (-2 / 3), 6);
  }
  // the figures' numbers
  expect(D((t) => ex(t * t), 1)).toBeCloseTo(2 * E, 4);
  expect((2 * E).toFixed(2)).toBe('5.44');
  expect(D((t) => ln(t * t + 1), 1)).toBeCloseTo(1, 6);
  expect(sols((x) => D((t) => t * ex(t), x), -3, 3)[0]).toBeCloseTo(-1, 6);
  expect(-ex(-1)).toBeCloseTo(-1 / E, 12);
  expect((-1 / E).toFixed(2)).toBe('-0.37');
  expect(sols((x) => D((t) => ln(t) / t, x), 0.5, 6)[0]).toBeCloseTo(E, 5);
  expect(ln(E) / E).toBeCloseTo(1 / E, 12);
  expect(sec(PI / 4)).toBeCloseTo(Math.SQRT2, 12);
  expect(D(sec, PI / 4)).toBeCloseTo(Math.SQRT2, 6);
  expect(Math.SQRT2.toFixed(2)).toBe('1.41');
  expect(D((t) => t ** 3 + t, 1)).toBeCloseTo(4, 6);
  expect(1 / D((t) => t ** 3 + t, 1)).toBeCloseTo(0.25, 6);
  expect(1 ** 3 + 1).toBe(2);
  expect(2 ** 3 / 8 + 0).toBe(1);
  expect(D((t) => PI * t * t, 3)).toBeCloseTo(6 * PI, 5);
  expect((6 * PI).toFixed(1)).toBe('18.8');
  expect((9 * PI).toFixed(1)).toBe('28.3');
  const gp = (x: number) => D((t) => t * t * ex(-t), x);
  expect(sols(gp, 0.5, 5)[0]).toBeCloseTo(2, 5);
  expect(4 * ex(-2)).toBeCloseTo(0.5413, 4);
  expect((4 * ex(-2)).toFixed(2)).toBe('0.54');
  // worked numbers
  expect(D((t) => (2 * t - 1) ** 4, 2)).toBeCloseTo(216, 3);
  expect(sec(PI / 4) * Math.tan(PI / 4) * 6).toBeCloseTo(6 * Math.SQRT2, 12);
  expect((6 * Math.SQRT2).toFixed(2)).toBe('8.49');
  expect(D((t) => Math.sqrt(1 - t * t) * t, 0.3)).toBeCloseTo((1 - 2 * 0.09) / Math.sqrt(1 - 0.09), 5);
  expect(D((t) => ln(t) / (t * t), 1.7)).toBeCloseTo((1 - 2 * ln(1.7)) / 1.7 ** 3, 6);
  for (const x of [0.6, 2.2]) expect(ln(x * x * ex(3 * x))).toBeCloseTo(2 * ln(x) + 3 * x, 12);
  expect(D((t) => ln(t * t * ex(3 * t)), 1.3)).toBeCloseTo(2 / 1.3 + 3, 5);
  expect(D((t) => t * ln(t), E)).toBeCloseTo(2, 6);
  expect(E * ln(E)).toBeCloseTo(E, 12);
  expect(D((t) => t * t * Math.sin(3 * t), 0.7)).toBeCloseTo(3 * 0.49 * Math.cos(2.1) + 1.4 * Math.sin(2.1), 6);
  // the vertical tangent of x = y^2 + 2y is at (-1, -1)
  expect(D((t) => t * t + 2 * t, -1)).toBeCloseTo(0, 6);
  expect((-1) ** 2 + 2 * -1).toBe(-1);
  // connected rates: worked numbers
  expect((9.6 * PI).toFixed(1)).toBe('30.2');
  expect(3 * 25 * 0.8).toBeCloseTo(60, 12);
  expect(20 / (4 * PI * 4)).toBeCloseTo(0.398, 3);
  expect(6 * 9).toBe(54);
  expect(12 * 4 * 0.3).toBeCloseTo(14.4, 12);
  // the formulae behind the exam question: a cone of radius h/2 has volume pi h^3 / 12
  for (const h of [3, 10]) expect((1 / 3) * PI * (h / 2) ** 2 * h).toBeCloseTo((PI / 12) * h ** 3, 9);
  // sin x tan x: 2 sec x tan x - sec^2 x = 0 at pi/6
  expect(D((t) => 2 * sec(t) - Math.tan(t), PI / 6)).toBeCloseTo(0, 6);
  expect(2 * sec(PI / 6) - Math.tan(PI / 6)).toBeCloseTo(Math.sqrt(3), 12);
  // the stationary point of y = x sqrt(x+3) is (-2, -2)
  expect(sols((x) => D((t) => t * Math.sqrt(t + 3), x), -2.9, 3)[0]).toBeCloseTo(-2, 5);
  expect(-2 * Math.sqrt(1)).toBe(-2);
  // the stationary x of the second quotient: x/(x^2+4) at -2 and 2
  expect(sols((x) => D((t) => t / (t * t + 4), x), -5, 5).map((v) => Math.round(v))).toEqual([-2, 2]);
});

test('the pair answer of the stationary-point question is read through the checker', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const q = questions().find((x) => x.plain.includes('x sqrt(x+3)'))!;
  const x0 = sols((x) => D((t) => t * Math.sqrt(t + 3), x), -2.9, 3)[0];
  const want = `${Math.round(x0)},${Math.round(x0 * Math.sqrt(x0 + 3))}`;
  expect(want).toBe('-2,-2');
  for (const t of ['(-2,-2)', '(-2, -2)', '-2,-2', 'x=-2, y=-2', '-2 -2']) expect(matches(t, q.answers, q.mode), t).toBe(true);
  for (const t of ['(-3,0)', '(-2,2)', '(2,-2)', '-2', '(-2,-1)']) expect(matches(t, q.answers, q.mode), t).toBe(false);
  for (const s of [{ t: '(-3,0)', re: /does not exist there/ }, { t: '(-2,2)', re: /lost the sign of y/ }]) {
    const li = q.wrongs.find((w) => matches(s.t, w.values, q.mode));
    expect(li, s.t).toBeTruthy();
    expect(s.re.test(plain(li!.text)), s.t).toBe(true);
  }
  expect(Math.sqrt(-3 + 3)).toBe(0);
});

// ---------- the answer checker: wrong forms are refused ----------
const mutants = (k: string): string[] => {
  const out = new Set<string>();
  for (const m of k.matchAll(/\d+/g)) for (const v of [Number(m[0]) + 1, Number(m[0]) - 1, Number(m[0]) * 2]) if (v > 0) out.add(k.slice(0, m.index) + v + k.slice(m.index! + m[0].length));
  for (const m of k.matchAll(/[+-]/g)) out.add(k.slice(0, m.index) + (m[0] === '+' ? '-' : '+') + k.slice(m.index! + 1));
  out.add(k.startsWith('-') ? k.slice(1) : `-${k}`);
  for (const [a, b] of [['ln', 'nl'], ['sin', 'sni'], ['cos', 'cso'], ['cosec', 'cosce'], ['cot', 'cto'], ['sec', 'sce'], ['tan', 'tna'], ['x', 'xx'], ['e^', 'e']] as const) if (k.includes(a)) out.add(k.replace(a, b));
  for (const m of k.matchAll(/\^/g)) out.add(k.slice(0, m.index) + k.slice(m.index! + 1));
  out.delete(k);
  return [...out];
};
// plausible wrong forms for the keys that contain a function name (the checker reads ln, sin, ... as letters)
const WRONG: Record<string, string[]> = {
  'y=(ln x)^3': ['3ln(x^2)/x', '3(ln(x))^2x', '3(lnx)^2x', '3/x(ln(x))^3', '3ln(x)^2/x', '3xln(x)^2', '3(nl(x))^2/x', '(ln(x))^2/3x', 'ln(x)^3/x', '3(ln(x)^2)/x', '3/(x(ln(x))^2)', '3(ln(3x))^2/x', '3(ln(x))^2/x^2', '3(ln(x))^2+x'],
  'y=2 cosec(3x)': ['-6cosec(3x)cot(x)', '-6cosec(3x)cot(3x)x', '-6cos(3x)cot(3x)', '-6sec(3x)tan(3x)', '-6cosec(3x)tan(3x)', '-6ecosec(3x)cot(3x)', '-6cosec(3x)cot3', '-6cosec(x)cot(3x)', '-6cosec(3x)cot(3x)cot(3x)', '-6cosec(3x)/cot(3x)', '-6cosec(3x)+cot(3x)', '-cosec(6x)cot(6x)'],
  'y=e^(2x) sin(x), for': ['e^(2x)(2sin(x)-cos(x))', 'e^(2x)(2cos(x)+sin(x))', 'e^(2x)(2sin(2x)+cos(x))', 'e^(2x)sin(x)(2+cos(x))', 'e^(2x)(2sin(x)+cos(x))x', 'e^(2x)(2nis(x)+cos(x))', 'e^(2x)(2sin(x)cos(x))', '2e^(2x)sin(x)cos(x)', 'e^(2x)(2sin(x)+cos(x))+1', 'e^(x)(2sin(x)+cos(x))', 'e^(2x)(sin(x)+2cos(x))'],
};
const NOTEQUAL_OK = new Set<string>();

test('the typed derivative keys accept the usual written forms, and every plausible wrong form is refused', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const qs = questions();
  const problems: string[] = [];
  let tried = 0;
  for (const c of ECHECKS) {
    if (BACKWARDS.has(c.find)) continue;
    const q = qs.filter((x) => x.plain.includes(c.find))[0];
    const xs = c.xs ?? XS;
    const same = (m: string) => { try { return xs.every((x) => close(ev(m, x), c.f(x), 1e-6)); } catch { return false; } };
    for (const k of q.answers) if (!matches(k, q.answers, q.mode)) problems.push(`${c.find}: own key "${k}" refused`);
    const forms = [...mutants(q.answers[0]), ...(WRONG[c.find] ?? [])];
    for (const m of forms) {
      if (same(m)) { NOTEQUAL_OK.add(m); continue; }
      tried += 1;
      if (matches(m, q.answers, q.mode)) problems.push(`${c.find}: the wrong form "${m}" is accepted`);
    }
    // the keys containing a function name are checked as written (value mode), so reordered letters cannot match
    if (/ln|sin|cos|tan|sec|cot/.test(q.answers.join(' ').replace(/e\^/g, ''))) expect(q.mode, c.find).toBe('value');
  }
  // the keys with only x and e (no function name) are algebra: equal forms in any order are right
  expect(tried).toBeGreaterThan(150);
  expect(problems).toEqual([]);
  const find = (f: string) => qs.find((x) => x.plain.includes(f))!;
  const ok = (f: string, typed: string[], no: string[] = []) => { const q = find(f); for (const t of typed) expect(matches(t, q.answers, q.mode), `${f}: "${t}" right`).toBe(true); for (const t of no) expect(matches(t, q.answers, q.mode), `${f}: "${t}" wrong`).toBe(false); };
  ok('y=(5x+2)^4', ['20(5x+2)^3', '4(5x+2)^3*5', '5*4(5x+2)^3', '20 (5x+2)^3'], ['4(5x+2)^3', '20(5x+2)^4', '20x^3']);
  ok('y=x^3 e^(2x)', ['3x^2e^(2x)+2x^3e^(2x)', 'x^2e^(2x)(2x+3)', 'e^(2x)(2x^3+3x^2)'], ['3x^2e^(2x)', '6x^2e^(2x)', 'x^3e^(2x)(2x+3)']);
  ok('y=frac(3x+2, x-1)', ['-5/(x-1)^2', '-5(x-1)^(-2)', '-5/(1-x)^2'], ['5/(x-1)^2', '-5/(x-1)', '-5']);
  ok('y=2 cosec(3x)', ['-6cosec(3x)cot(3x)', '-6 cosec(3x) cot(3x)', '-6cot(3x)cosec(3x)', '-6cosec3xcot3x'], ['6cosec(3x)cot(3x)', '-6cosec^2(3x)']);
  ok('y=(ln x)^3', ['3(ln(x))^2/x', '3(ln x)^2/x', '3(lnx)^2/x', '3ln^2(x)/x', '(3/x)(ln(x))^2', '(3(lnx)^2)/x'], ['3/x(ln(x))^2', '3/x(lnx)^2', '3ln(x)^2/x', '3(ln(x))^2', '3ln(x^2)/x']);
  ok('x=3e^(2y)-y. Find', ['1/(6e^(2y)-1)', '1/(-1+6e^(2y))'], ['6e^(2y)-1', '1/(3e^(2y)-1)']);
  ok('tangent to the curve C at the point P', ['y=x/2+1/2', '(x+1)/2', '0.5x+0.5', '1/2(x+1)', 'y=0.5x+1/2'], ['x/2', 'y=x+1/2', '0.5x']);
  ok('tangent to the curve D at P', ['y=(x-3)/5', 'x/5-3/5', '0.2x-0.6', '1/5(x-3)'], ['y=5x-15', '(x+3)/5', 'x/5']);
  ok('gradient of E is 0', ['pi/6', 'π/6', '1/6pi', '(1/6)pi'], ['5pi/6', '0.524', 'pi/3', 'pi/4']);
  ok('exact y-coordinate of the point on E', ['sqrt(3)', 'sqrt3', '√3'], ['1.732', '3/sqrt(3)', '2sqrt(3)']);
  ok('y=cosec(x) at x=frac(pi, 6)', ['-2sqrt(3)', '-2sqrt3', '-2√3', '-sqrt(12)'], ['2sqrt(3)', '-3.46', '-2', '-3sqrt(2)']);
  ok('x=y^3+2y', ['1/(3y^2+2)', '1/(2+3y^2)', '1 / (3y^2+2)', '(3y^2+2)^-1', '(3y^2+2)^(-1)'], ['3y^2+2', '1/(3y^2)', '1/3y^2+2']);
  ok('y=frac(x, x^2+4) has two points', ['-2 or 2', '2 or -2', '-2, 2', '2, -2', '-2 and 2'], ['2', '-2', '4', '-2 or 3']);
  ok('Find fg(2)', ['49'], ['13']);
  // a decimal typed where several digits are allowed: only the keyed ones
  ok('y=frac(3, (2x+1)^2) at x=1', ['-4/9', '-0.444', '-0.4444'], ['-0.44', '-4/3']);
  ok('x=e^(2y)+y', ['1/3', '0.333', '0.3333'], ['0.33', '3']);
  expect(NOTEQUAL_OK.size).toBeGreaterThan(0);
});

// ---------- figures: read back from the SVG ----------
type Fig = { curves: { cls: string; fn: (x: number) => number; from?: number; to?: number }[]; points: [string, number, number][]; segs: [number, number, number][]; desc: string[]; notDesc?: string[] };
const cubeInv = (x: number) => { let lo = -4; let hi = 4; for (let i = 0; i < 80; i += 1) { const m = (lo + hi) / 2; if (m ** 3 + m < x) lo = m; else hi = m; } return (lo + hi) / 2; };
const FIG: Record<string, Fig> = {
  'differentiation-rules-chain-gradient': { curves: [{ cls: 'curve', fn: (x) => ex(x * x) }], points: [['a', 0, 1], ['b', 1, E]], segs: [[0, 1, 0], [1, E, 2 * E]], desc: ['(0, 1)', '(1, e)', 'gradient 0', 'gradient 2e'] },
  'differentiation-rules-chain-ln': { curves: [{ cls: 'curve', fn: (x) => ln(x * x + 1) }], points: [['a', 1, ln(2)]], segs: [[1, ln(2), 1]], desc: ['(1, ln 2)', 'gradient 1'] },
  'differentiation-rules-product-area': { curves: [], points: [], segs: [], desc: ['u wide and v tall', 'area uv'] },
  'differentiation-rules-product-area-grown': { curves: [], points: [], segs: [], desc: ['v Δu', 'u Δv', 'Δu Δv', 'tiny'] },
  'differentiation-rules-product-gradient': { curves: [{ cls: 'curve', fn: (x) => x * ex(x) }], points: [['low', -1, -1 / E]], segs: [[-1, -1 / E, 0]], desc: ['(-1, -1/e)', 'gradient 0'] },
  'differentiation-rules-quotient-gradient': { curves: [{ cls: 'curve', fn: (x) => ln(x) / x, from: 0.05 }], points: [['top', E, 1 / E]], segs: [[E, 1 / E, 0]], desc: ['(e, 1/e)', 'gradient 0', '(1, 0)'] },
  'differentiation-rules-sec-gradient': { curves: [{ cls: 'curve', fn: sec, from: -1.55, to: 1.55 }], points: [['q', PI / 4, Math.SQRT2]], segs: [[PI / 4, Math.SQRT2, Math.SQRT2]], desc: ['(pi/4, root 2)', 'gradient root 2', '-pi/2', 'pi/2'] },
  'differentiation-rules-inverse-reflection': { curves: [{ cls: 'curve', fn: (x) => x ** 3 + x }, { cls: 'curve-b', fn: cubeInv }], points: [['a', 1, 2], ['b', 2, 1]], segs: [[1, 2, 4], [2, 1, 0.25], [0, 0, 1]], desc: ['(1, 2)', '(2, 1)', 'gradient 4', 'gradient 1/4', 'y = x'] },
  'differentiation-rules-rates-area': { curves: [{ cls: 'curve', fn: (r) => PI * r * r, from: 0, to: 5.3 }], points: [['a', 3, 9 * PI]], segs: [[3, 9 * PI, 6 * PI]], desc: ['(3, 9pi)', 'gradient 6pi'] },
  'differentiation-rules-combine-stationary': { curves: [{ cls: 'curve', fn: (x) => x * x * ex(-x), from: -1 }], points: [['o', 0, 0], ['m', 2, 4 / E ** 2]], segs: [[0, 0, 0], [2, 4 / E ** 2, 0]], desc: ['(0, 0)', '(2, 0.54)', 'gradient 0'] },
  // pictures drawn from shapes: no curve, dot or tangent, only what the text alternative must say
  'differentiation-rules-chain-links': { curves: [], points: [], segs: [], desc: ['du/dx = 3', 'dy/du = 5u^4', 'u = 3x + 1', 'y = u^5', 'dy/dx'] },
  'differentiation-rules-ripple-ring': { curves: [], points: [], segs: [], desc: ['radius r', 'area about 2\u03c0r \u0394r', '0.6 cm per second'], notDesc: ['1.2', '9.6', '30.2'] },
  'differentiation-rules-q-cone': { curves: [], points: [], segs: [], desc: ['point at the bottom', 'labelled h'], notDesc: ['20', '10', '78.5', '0.255'] },
  'differentiation-rules-q-wave': { curves: [{ cls: 'curve', fn: wave, from: 0, to: PI }], points: [], segs: [], desc: ['x = pi'], notDesc: ['2.68', '2.678', '-1/2', 'e^(2x)'] },
  'differentiation-rules-q-fraction': { curves: [{ cls: 'curve', fn: frac2 }], points: [['P', 0, 0.5]], segs: [], desc: ['point P'], notDesc: ['0.732', '1/2', 'x + 1'] },
};
async function figures() {
  const { FIGURES, GEOM, ITEMS } = await import('../src/book/alevel/figures/differentiation-rules.mjs');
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
    const lines = [...svg.matchAll(/<line class="(tangent|line|guide|guide-dot)" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"\/>/g)].map((m) => ({ cls: m[1], a: [gx(g, +m[2]), gy(g, +m[3])], b: [gx(g, +m[4]), gy(g, +m[5])] }));
    const drawn = lines.filter((l) => Math.abs(l.b[0] - l.a[0]) > 1e-6).map((l) => ({ ...l, m: (l.b[1] - l.a[1]) / (l.b[0] - l.a[0]) }));
    for (const [x0, y0, m] of spec.segs) {
      const hit = drawn.find((l) => Math.abs(l.m - m) < 0.02 * Math.max(1, Math.abs(m)) && Math.abs(l.a[1] + l.m * (x0 - l.a[0]) - y0) < 0.02 * (g.ymax - g.ymin));
      expect(hit, `${id}: a line of gradient ${m} through (${x0}, ${y0})`).toBeTruthy();
    }
    if (id.endsWith('sec-gradient')) expect(lines.filter((l) => l.cls === 'guide').map((l) => Math.abs(l.a[0]).toFixed(3)).sort(), id).toEqual([(PI / 2).toFixed(3), (PI / 2).toFixed(3)]);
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
  for (const id of ['differentiation-rules-q-wave', 'differentiation-rules-q-fraction']) {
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
  expect(SOURCE).toMatch(/<\/p>\r?\n      <figure class="qfig-lg">\{fig:differentiation-rules-q-wave\}/);
  expect(SOURCE).toMatch(/<\/p>\r?\n      <figure class="qfig-lg">\{fig:differentiation-rules-q-fraction\}/);
  expect(SOURCE).toMatch(/<\/p>\r?\n      <figure class="qfig-lg">\{fig:differentiation-rules-q-cone\}/);
});

test('at 320px every figure label is at least 12px tall and nothing leaves its picture', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/differentiation-rules.html');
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
  expect(SOURCE).toMatch(/<main class="book strand-al-differentiation" data-book-page="topic" data-topic="differentiation-rules" data-calc="scientific">/);
  expect((SOURCE.match(/data-calc=/g) ?? []).length).toBe(1);
  expect([...SOURCE].filter((c) => c.charCodeAt(0) > 126)).toEqual([]);
  expect(SOURCE).not.toMatch(/\bjust\b/i);
  expect(SOURCE).not.toMatch(/\b(simply|obviously|easy|clearly)\b/i);
  expect(SOURCE).not.toMatch(/data-[a-z-]+="[^"]*[<>][^"]*"/);
  expect(SOURCE).not.toMatch(/\b(always|every|all) (exam )?boards?\b/i);
  expect(SOURCE).not.toMatch(/\{m:[^}]*'/); // the maths shorthand has no prime sign
  const qs = questions();
  expect(qs.length).toBeGreaterThanOrEqual(58);
  expect(qs.filter((q) => /data-type="mc"/.test(q.block)).length).toBe(16);
  for (const q of qs) {
    expect((q.block.match(/class="solution"/g) ?? []).length, q.plain.slice(0, 40)).toBe(1);
    expect((q.block.match(/class="ladder"/g) ?? []).length, q.plain.slice(0, 40)).toBe(1);
  }
  for (const m of SOURCE.matchAll(/<li data-correct>([\s\S]*?)<\/li>|<li data-why="[^"]*">([\s\S]*?)<\/li>/g)) expect(m[1] ?? m[2], m[1] ?? m[2]).not.toMatch(/\{m:|over|root/);
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const row = (TOPICS as { id: string; needs: string[]; status: string; words: string[]; year: number }[]).find((t) => t.id === 'differentiation-rules')!;
  expect(row.status).toBe('live');
  expect(row.year).toBe(2);
  expect(row.needs).toEqual(['differentiation-standard']);
  const first = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)![1];
  const warm = /<h2>Warm-up[\s\S]*?<\/section>/.exec(SOURCE)![0];
  for (const n of row.needs) { expect(first, n).toContain(`href="${n}.html"`); expect(warm, n).toContain(`href="${n}.html"`); }
  const { GLOSSARY } = await import('../src/book/alevel/glossary.mjs');
  const ids = new Set((GLOSSARY as { id: string }[]).map((g) => g.id));
  for (const w of row.words) expect(ids.has(w), w).toBe(true);
  for (const m of SOURCE.matchAll(/\{term:([a-z0-9-]+)/g)) expect(ids.has(m[1]), m[1]).toBe(true);
  const h1 = /<h2>(1\.[^<]*)<\/h2>/.exec(SOURCE)![1];
  expect(SOURCE).toContain(`href="#s-${plain(h1).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}"`);
  for (const mark of ['<b>[Learn]</b>', '<b>[Given]</b>', '<b>[Rebuild]</b>']) expect(SOURCE).toContain(mark);
  expect(SOURCE).toContain('Check your own board&rsquo;s booklet');
  expect(SOURCE).toContain('press RAD in the DEG | RAD switch');
  expect((SOURCE.match(/class="flip-section"/g) ?? []).length).toBe(1);
  expect(SOURCE).toContain('<h2>Where this goes next</h2>');
  expect((SOURCE.match(/<h2>\d+\. /g) ?? []).length).toBe(8);
  // the Exam style section has at least two mixed-area questions (trigonometric equations, a quadratic, a tangent line, a cone)
  expect(SOURCE).toMatch(/tan\(x\)=-frac\(1, 2\)/);
  expect(SOURCE).toMatch(/quadratic formula/);
  expect(SOURCE).toMatch(/equation of the tangent/);
  // each rule states its condition
  for (const re of [/v != 0/, /x>0/, /cos\(x\) != 0/, /sin\(x\) != 0/, /dx, dy\) != 0/, /u in radians/, /both derivatives exist/i, /if n is not a whole number/i]) expect(SOURCE, String(re)).toMatch(re);
  // the markers match the syllabus: product and chain [Learn], quotient and sec/cosec/cot [Given], inverse and rates [Rebuild]
  expect(SOURCE).toContain('the {term:chain-rule|chain rule}. <b>[Learn]</b>');
  expect(SOURCE).toContain('the {term:product-rule|product rule}. <b>[Learn]</b>');
  expect(SOURCE).toContain('the {term:quotient-rule|quotient rule}. <b>[Given]</b>');
  expect(SOURCE).toContain('<b>[Given]</b></p>');
  expect(SOURCE).toContain('the {term:derivative-of-inverse|inverse rule}. <b>[Rebuild]</b>');
  expect(SOURCE).not.toContain('inverse rule}. <b>[Learn]</b>');
  expect(SOURCE).toContain('The OCR, Edexcel and MEI specifications expect you to use this relation; check your own specification.');
  expect(SOURCE).toContain('Simplify the numerator. Type it like (3-x)/(x^2+1)^2.');
  expect(SOURCE).toContain('Write down one such function as a single power of a bracket, with no constant added.');
  expect(SOURCE).toContain('Write down one such function as a single power of e, with no constant added.');
  expect(SOURCE).toContain('The booklet gives these for x.');
  expect(SOURCE).toContain('because {m:frac(du, dx)=3}');
  expect(SOURCE).toContain('{m:tan(x)} repeats every {m:pi}');
  expect(SOURCE).toContain('Every derivative of a trigonometric function on this page needs radians.');
  expect(SOURCE).toContain('which is {m:frac(1, tan(x))} wherever {m:tan(x)} is defined and not 0');
  expect(SOURCE).toContain('Type it like 4(ln(x))^2/x^2.');
  expect(SOURCE).toContain('{m:20=25 pi*frac(dh, dt)}');
  expect(SOURCE).toContain('or an equivalent form');
  expect(SOURCE).toContain('{m:y-frac(1, 2)=m(x-0)} with your gradient m');
  expect(SOURCE).toContain('and adding {m:pi} to the calculator&rsquo;s value');
  expect(SOURCE).toContain('The derivative of {m:(6x+5)^3} is {m:18(6x+5)^2}');
  expect(SOURCE).not.toMatch(/data-answers="[^"]*2x\(x\+1\)\)\//);
  expect(SOURCE).toContain("so the 'co' names do not line up.");
  expect(SOURCE).toContain('connected rates of change. <b>[Rebuild]</b>');
});

test('the glossary entries this page adds are Year 2 differentiation terms', async () => {
  const { GLOSSARY } = await import('../src/book/alevel/glossary.mjs');
  for (const id of ['inner-and-outer-function', 'derivative-of-sec-cosec-cot', 'derivative-of-inverse']) {
    const g = (GLOSSARY as { id: string; level: string; strand: string; def: string; example: unknown }[]).find((x) => x.id === id)!;
    expect(g, id).toBeTruthy();
    expect(g.level).toBe('Y2');
    expect(g.strand).toBe('al-differentiation');
    expect(g.def).not.toMatch(/\{m:/);
  }
});
test('no blank of a "Now you finish it" box is printed in its own step or the next one', () => {
  const faded = [...SOURCE.matchAll(/<div class="worked faded">([\s\S]*?)<\/div>/g)].map((m) => m[1]);
  expect(faded.length).toBe(8);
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
      } else if (k.length >= 6 && compact.includes(k.toLowerCase().replace(/\*/g, ''))) problems.push(`${q.plain.slice(0, 50)}: the key ${k} appears in a worked example`);
    }
  }
  expect(problems).toEqual([]);
});

test('the syllabus notes say which boards expect the inverse rule, and the markers match them', async () => {
  const doc = readFileSync(join(ROOT, 'docs', 'alevel-pure-syllabus.md'), 'utf8');
  expect(doc).toContain('the product and chain rules;');
  expect(doc).not.toContain('the product and chain rules; dy/dx');
  expect(doc).toContain('OCR H240 1.07r, Edexcel 7.4 and MEI c15 expect the relation');
  expect(SOURCE).toContain('{m:frac(1, frac(dx, dy))} <b>[Rebuild]</b>');
});

// Brackets on every trig function (spec 3.3, B5; section 6, Q3 and Q4). The page source and every figure's text
// (labels, titles and descriptions) write each sin, cos, tan, sec, cosec, cot and their inverses with the angle in
// brackets, so 3 sin(t) cos(t) is never misread.
test('every sin, cos, tan, sec, cosec, cot and inverse on the page and in its figures takes its angle in brackets', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/differentiation-rules.mjs');
  const figures = FIGURES as Record<string, () => string>;
  const figureText = Object.keys(figures).map((id) => figures[id]());
  const pageSourceWithoutAnswers = SOURCE.replace(/data-(answers|if)="[^"]*"/g, 'data-$1=""');
  expect([...unbracketedTrigSnippets(pageSourceWithoutAnswers), ...figureText.flatMap(unbracketedTrigSnippets)]).toEqual([]);
});

// ---------- "Push it!": the two questions that end the page, each recomputed here (test/support/push-it.ts compares) ----------
const isPushIt = push.isPushItQuestion('differentiation-rules.html');

test('"Push it!": the wrong product rule is right for e^(4x) e^(bx) when b = 4/3, and the least value of x^x is 0.692', async () => {
  const derivative = (f: (x: number) => number, x: number) => (f(x + 1e-6) - f(x - 1e-6)) / 2e-6;
  const u = (x: number) => Math.exp(4 * x);
  // the true derivative of uv minus the student's u'v', at a fixed x: 0 when the student's rule happens to work
  const mismatch = (b: number) => { const v = (x: number) => Math.exp(b * x); return derivative((x) => u(x) * v(x), 0.1) - derivative(u, 0.1) * derivative(v, 0.1); };
  let low = 0.5; let high = 3; // one change of sign between these
  expect(mismatch(low) * mismatch(high)).toBeLessThan(0);
  for (let i = 0; i < 60; i += 1) { const middle = (low + high) / 2; if (mismatch(low) * mismatch(middle) <= 0) high = middle; else low = middle; }
  const b = (low + high) / 2;
  // "if b = 4 the true derivative is 8e^(8x), but the student writes 16e^(8x)"
  const sameAsU = (x: number) => Math.exp(4 * x);
  expect(derivative((x) => u(x) * sameAsU(x), 0) / Math.exp(0)).toBeCloseTo(8, 4);
  expect(derivative(u, 0) * derivative(sameAsU, 0)).toBeCloseTo(16, 4);

  // the least value of x^x for x > 0: a fine scan, then narrowed
  const curve = (x: number) => x ** x;
  let lowestX = 0.001;
  for (let x = 0.001; x < 5; x += 0.001) if (curve(x) < curve(lowestX)) lowestX = x;
  let left = lowestX - 0.001; let right = lowestX + 0.001;
  for (let i = 0; i < 80; i += 1) { const a = left + (right - left) / 3; const c = right - (right - left) / 3; if (curve(a) < curve(c)) right = c; else left = a; }
  lowestX = (left + right) / 2;
  await push.expectPushIt('differentiation-rules.html', [
    { find: 'Find the value of b for which it does', key: push.number(b, 1e-6), accept: ['4/3', '1 1/3'], reject: ['3/4', '4', '1.3'], slips: [
      { typed: '4/5', is: push.number(4 / (4 + 1)), says: /sign wrong in 4b=4\+b/ }, // 4b = 4 - b
      { typed: '4', is: push.number(4), says: /true derivative is 8e\^\(8x\), but the student writes 16e\^\(8x\)/ }] },
    { find: 'Find the least value of y, to 3 significant figures', key: push.number(push.toSignificantFigures(curve(lowestX), 3)), accept: ['0.692', '.692'], reject: ['0.69', '0.7', '0.368'], slips: [
      { typed: '0.368', is: push.roundingOf(lowestX, 3), says: /x-coordinate of the lowest point/ },
      { typed: '1', is: push.number(curve(1)), says: /rule for a\^x/ }] }, // x^x ln(x) = 0 at x = 1, where y = 1
  ]);
});
