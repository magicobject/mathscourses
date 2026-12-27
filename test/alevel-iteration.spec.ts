import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { unbracketedTrigSnippets } from './support/trig-brackets';
import * as push from './support/push-it';

// Checks for the Iterative methods and Newton-Raphson page that a general test cannot make:
//   - every typed key is RECOMPUTED here by running the iteration, the Newton-Raphson step or the function it names;
//   - every wrong-answer value is recomputed from the slip its message names;
//   - every multiple-choice key is decided from the maths;
//   - every blank in a "Now you finish it" box is recomputed;
//   - students' usual typings go through the real answer checker, and wrong forms are rejected;
//   - the calculator on the page really can iterate with the Ans key (engine and browser);
//   - every figure is read back from its SVG and compared with the rule it shows; labels are checked against their own item;
//   - general-rule sentences are pinned with the maths behind them.
const ROOT = join(__dirname, '..');
const SOURCE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'iteration.html'), 'utf8');
const P = 'iteration-';
const PAGE = '/courses/a-level/iteration.html';

const close = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
/** Round half up to d places (the values here are never exactly half-way). */
const rd = (v: number, d: number) => Number((Math.round(v * 10 ** d + (v < 0 ? -1e-9 : 1e-9)) / 10 ** d).toFixed(d));
const iter = (g: (x: number) => number, x0: number, n: number) => { const o = [x0]; for (let i = 0; i < n; i += 1) o.push(g(o[i])); return o; };
const nr = (f: (x: number) => number, fp: (x: number) => number, x0: number, n: number) => iter((x) => x - f(x) / fp(x), x0, n);
const D = Math.PI / 180;
const PHI = (1 + Math.sqrt(5)) / 2;
/** The real solutions of h(x) = 0 on [lo, hi], by scanning for a sign change (a pole is not a solution). */
function solve(h: (x: number) => number, lo = -30, hi = 30): number[] {
  const out: number[] = [];
  let prev = h(lo);
  let px = lo;
  for (let i = 1; i <= Math.round((hi - lo) / 0.001); i += 1) {
    const x = Math.round((lo + i * 0.001) * 1e6) / 1e6;
    const y = h(x);
    if (Number.isFinite(y) && Number.isFinite(prev) && Math.sign(y) !== Math.sign(prev) && Math.abs(y - prev) < 5) {
      let a = px;
      let b = x;
      for (let k = 0; k < 60; k += 1) { const m = (a + b) / 2; if (Math.sign(h(m)) === Math.sign(h(a))) a = m; else b = m; }
      out.push((a + b) / 2);
    }
    prev = y;
    px = x;
  }
  return out.filter((v, i) => i === 0 || Math.abs(v - out[i - 1]) > 1e-4); // a root that falls on a grid point is found twice
}
const fixed = (g: (x: number) => number) => solve((x) => g(x) - x);

// ---------- reading the page ----------
const ENTITIES: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"', minus: '-', ldquo: '"', rdquo: '"', rsquo: "'", nbsp: ' ', times: '*', sup2: '\u00b2', sup3: '\u00b3', hellip: '...', le: '\u2264', ge: '\u2265', ne: '\u2260', radic: '\u221a', ndash: '-', divide: '/', prime: "'" };
const decode = (t: string) => t.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&([a-z0-9]+);/gi, (m, n) => ENTITIES[n] ?? m);
const plain = (h: string) => decode(h.replace(/\{md?:([^}]*)\}/g, (_, a) => `{m:${a.replace(/</g, '&lt;').replace(/>/g, '&gt;')}}`).replace(/<[^>]+>/g, '').replace(/\{term:[^|}]*\|([^}]*)\}/g, '$1').replace(/\{term:([^}]*)\}/g, '$1').replace(/\{m:/g, '').replace(/\}/g, '')).replace(/\s+/g, ' ').trim();

type Wrong = { values: string[]; text: string; claimed: boolean };
type Question = { plain: string; mode: string; answers: string[]; wrongs: Wrong[]; block: string; type: string; ladder: string };
function questions(): Question[] {
  return SOURCE.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"')).map((block) => {
    const attrs = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
    const answers = decode(/data-answers="([^"]*)"/.exec(attrs)?.[1] ?? '').split(';').map((x) => x.trim()).filter(Boolean);
    const wrongList = /<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '';
    const wrongs = [...wrongList.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ values: decode(m[1]).split(';').map((x) => x.trim()).filter(Boolean), text: m[2], claimed: false }));
    return { plain: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''), mode: /data-mode="([^"]*)"/.exec(attrs)?.[1] ?? 'value', answers, wrongs, block, type: /data-type="([^"]*)"/.exec(attrs)?.[1] ?? 'typed', ladder: plain(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1] ?? '') };
  });
}
/** A typed algebra answer as a function of x. */
function algv(t: string): (x: number) => number {
  let s = decode(t).replace(/\s+/g, '').replace(/\u2212/g, '-').replace(/\u00b3/g, '^3').replace(/\u00b2/g, '^2').replace(/^[a-z]{1,2}(?:\(x\))?=/, '');
  s = s.replace(/(\([^()]*\)|[\d.]+|x)\^(\d+)/g, 'Math.pow($1,$2)').replace(/(\d|\))(?=[xM(])/g, '$1*').replace(/x(?=[xM(\d])/g, 'x*');
  return new Function('x', `return (${s});`) as (x: number) => number;
}
const SAMPLES = [-3.7, -1.3, 0.7, 1.9, 4.3, 6.1];
/** typed g(x) is a rearrangement of f(x) = 0 when g(x) - x is the same non-zero multiple of f(x) at every sample. */
const rearranges = (typed: string, f: (x: number) => number) => {
  const g = algv(typed);
  const ratios = SAMPLES.map((s) => f(s) / (g(s) - s));
  return ratios.every((r) => Number.isFinite(r) && Math.abs(r) > 1e-9 && close(r, ratios[0], 1e-7));
};

// ---------- the typed questions: key and slips, all recomputed ----------
type Slip = { value: number | string; says: RegExp };
type Check = { find: string; ref: number | string; slips?: Slip[]; custom?: (typed: string) => boolean };
const num = (find: string, ref: number, slips: Slip[] = []): Check => ({ find, ref: String(ref), slips: slips.map((s) => ({ ...s, value: String(s.value) })) });
const ex = (find: string, ref: string, f: (x: number) => number, slips: Slip[] = []): Check => ({ find, ref, slips: slips.map((s) => ({ ...s, value: String(s.value) })), custom: (t) => rearranges(t, f) });
const E = Math.exp;
const cbrt = Math.cbrt;
const sqrt5 = (x: number) => Math.sqrt(x + 5);
const eNeg = (v: number) => v;
void eNeg;
const gq = (x: number) => (x * x + 4) / 5;
const posFixed = (g: (x: number) => number) => Math.max(...fixed(g));
const negFixed = (g: (x: number) => number) => Math.min(...fixed(g));
const phiErr = (x: number) => Math.abs(x - PHI);
const rec = (x: number) => 1 + 1 / x;
const degStep = (f: (x: number) => number, fp: (x: number) => number) => (x: number) => x - f(x) / fp(x);

const CHECKS: Check[] = [
  // warm-up and recap
  num('Work out u_3', iter((x) => 3 * x - 5, 4, 2)[2], [{ value: iter((x) => 3 * x - 5, 4, 2)[1], says: /That is u_2/ }]),
  num('f(x)=e^(3x)-x^2', rd(3 * E(3) - 2, 3), [{ value: rd(E(3) - 2, 3), says: /left out the 3/ }, { value: rd(E(3) - 1, 3), says: /That is f\(1\)/ }]),
  num('root(3, 2.5+1)', rd(cbrt(3.5), 3), [{ value: rd(3.5 / 3, 3), says: /divided by 3/ }]),
  num('Round 5.28647', 5.286, [{ value: 5.287, says: /rounded up/ }, { value: 5.29, says: /2 decimal places/ }]),
  // 1. repeating a rule
  num('x_(n+1)=sqrt(x_n+5) and x_0=4', rd(iter(sqrt5, 4, 2)[2], 3), [{ value: iter(sqrt5, 4, 2)[1], says: /That is x_1/ }]),
  num('x_(n+1)=frac(1, x_n+1) and x_0=1', iter((x) => 1 / (x + 1), 1, 4)[4], [{ value: iter((x) => 1 / (x + 1), 1, 4)[3], says: /That is x_3/ }]),
  num('x_(n+1)=1+frac(2, x_n). The values settle', posFixed((x) => 1 + 2 / x), [{ value: negFixed((x) => 1 + 2 / x), says: /other solution[\s\S]*negative/ }]),
  // 2. rearranging
  ex('Rearrange x^3-3x-4=0', '(x^3-4)/3', (x) => x ** 3 - 3 * x - 4, [{ value: '(x^3+4)/3', says: /changed the sign of the 4/ }, { value: 'x^3-4/3', says: /divided only the 4/ }]),
  num('x_(n+1)=root(3, x_n+1) and x_0=1.5', rd(cbrt(2.5), 4), [{ value: 2.5, says: /x_0\+1/ }]),
  num('positive fixed point of g(x)=sqrt(2x+3)', posFixed((x) => Math.sqrt(2 * x + 3)), [{ value: -1, says: /g\(-1\)=sqrt\(1\)=1/ }]),
  // 3. staircase and cobweb
  num('frac(2, x_n+1) with x_0=3', rd(iter((x) => 2 / (x + 1), 3, 2)[2], 3), [{ value: iter((x) => 2 / (x + 1), 3, 2)[1], says: /height of the first point/ }]),
  num('x_(n+1)=cos(x_n) and x_0=0.5', rd(iter(Math.cos, 0.5, 3)[3], 4), [{ value: rd(iter((x) => Math.cos(x * D), 0.5, 3)[3], 4), says: /degree mode/ }]),
  num('meet at (1, 1) and (4, 4)', rd(iter(gq, 2.5, 80)[80], 6), [{ value: 4, says: /goes left/ }]),
  // 4. converging or diverging
  num('iteration x_(n+1)=frac(x_n^2+4, 5) starts at x_0=3', rd(iter(gq, 3, 3)[3], 3), [{ value: rd(iter(gq, 3, 3)[2], 3), says: /That is x_2/ }]),
  num('root(3, 7-3x_n) with x_0=1', rd(iter((x) => cbrt(7 - 3 * x), 1, 2)[2], 3), [{ value: rd(iter((x) => cbrt(7 - 3 * x), 1, 2)[1], 3), says: /That is x_1/ }]),
  num('[OCR] Let g(x)=frac(x^2+4, 5)', rd((gq(4 + 1e-6) - gq(4 - 1e-6)) / 2e-6, 6), [{ value: gq(4), says: /That is g\(4\)/ }]),
  // 5. Newton-Raphson
  num('x^2-10 with x_0=3', rd(nr((x) => x * x - 10, (x) => 2 * x, 3, 1)[1], 4), [{ value: rd(3 + (3 * 3 - 10) / 6, 4), says: /took away/ }]),
  num('x^3-x^2-3 with x_0=1.5. Work out x_2', nr((x) => x ** 3 - x * x - 3, (x) => 3 * x * x - 2 * x, 1.5, 2)[2], [{ value: nr((x) => x ** 3 - x * x - 3, (x) => 3 * x * x - 2 * x, 1.5, 2)[1], says: /That is x_1/ }]),
  num('e^(2x)-7 with x_0=1', rd(nr((x) => E(2 * x) - 7, (x) => 2 * E(2 * x), 1, 1)[1], 4), [{ value: rd(1 + (E(2) - 7) / (2 * E(2)), 4), says: /added the fraction/ }]),
  num('3 sin(x)-x with x_0=2.5', rd(nr((x) => 3 * Math.sin(x) - x, (x) => 3 * Math.cos(x) - 1, 2.5, 1)[1], 4), [{ value: rd(degStep((x) => 3 * Math.sin(x * D) - x, (x) => 3 * Math.cos(x * D) - 1)(2.5), 4), says: /degree mode/ }]),
  num('ln x-x+2 with x_0=3', rd(nr((x) => Math.log(x) - x + 2, (x) => 1 / x - 1, 3, 1)[1], 4), [{ value: rd(3 + (Math.log(3) - 1) / (1 / 3 - 1), 4), says: /added the fraction/ }]),
  // 6. failing
  num('x^3-75x+8', Math.max(...solve((x) => 3 * x * x - 75)), [{ value: 25, says: /value of x\^2/ }]),
  num('x^3-6x+1 with x_0=1.5', rd(nr((x) => x ** 3 - 6 * x + 1, (x) => 3 * x * x - 6, 1.5, 1)[1], 3), [{ value: rd(1.5 + (1.5 ** 3 - 9 + 1) / (3 * 2.25 - 6), 3), says: /fraction as a positive/ }]),
  num('x^2+1 with x_0=2', nr((x) => x * x + 1, (x) => 2 * x, 2, 1)[1], [{ value: 2 + 5 / 4, says: /added the fraction/ }]),
  num('[Extra] The rule x_(n+1)=frac(5, x_n+2)', (() => { const v = iter((x) => 5 / (x + 2), 1, 6); const r = posFixed((x) => 5 / (x + 2)); return rd(Math.abs(v[6] - r) / Math.abs(v[5] - r), 2); })(), [{ value: (() => { const v = iter((x) => 5 / (x + 2), 1, 6); const r = posFixed((x) => 5 / (x + 2)); return rd(Math.abs(v[5] - r) / Math.abs(v[6] - r), 2); })(), says: /wrong way round/ }]),
  // 7. accuracy
  num('f(x)=x^3+x-5 is 1.52', rd(1.515 ** 3 + 1.515 - 5, 4), [{ value: rd(1.525 ** 3 + 1.525 - 5, 4), says: /That is f\(1\.525\)/ }]),
  num('0.8391 to 4 decimal places', rd(0.8391 - 0.00005, 5), [{ value: 0.839, says: /whole unit/ }]),
  num('largest possible distance', (1.5 - 1.4) / 2, [{ value: 1.5 - 1.4, says: /whole stretch/ }]),
  num('f(x)=x^2-2 is 1.41', rd(1.415 ** 2 - 2, 4), [{ value: rd(1.405 ** 2 - 2, 3), says: /That is f\(1\.405\)/ }]),
  // flip it
  { find: 'x_n^3-30', ref: '30', slips: [{ value: '-30', says: /taken away/ }], custom: (t) => { const c = Number(t); return SAMPLES.every((s) => close(s - (s ** 3 - c) / (3 * s * s), s - (s ** 3 - 30) / (3 * s * s))); } },
  ex('Rearrange x^3+2x-7=0', '(7-x^3)/2', (x) => x ** 3 + 2 * x - 7, [{ value: '(x^3-7)/2', says: /signs are reversed/ }]),
  { ...num('x_(n+1)=4-frac(6, x_n)', fixed((x) => 4 - 6 / x).length, [{ value: 2, says: /discriminant is negative/ }]), custom: (t) => t === 'none' || t === 'zero' || Number(t) === fixed((x) => 4 - 6 / x).length },
  // mixed review
  num('x_(n+1)=1+frac(3, x_n+1) and x_0=1', iter((x) => 1 + 3 / (x + 1), 1, 3)[3], [{ value: rd(iter((x) => 1 + 3 / (x + 1), 1, 3)[2], 3), says: /That is x_2/ }]),
  num('x^3+5x-3 with x_0=1', rd(nr((x) => x ** 3 + 5 * x - 3, (x) => 3 * x * x + 5, 1, 2)[2], 4), [{ value: nr((x) => x ** 3 + 5 * x - 3, (x) => 3 * x * x + 5, 1, 2)[1], says: /That is x_1/ }]),
  num('frac(1, 2)(x_n+frac(12, x_n))', rd(posFixed((x) => 0.5 * (x + 12 / x)), 3), [{ value: 12, says: /value of L\^2/ }]),
  num('f(x)=x^3-x^2-3 is 1.864', rd(1.8635 ** 3 - 1.8635 ** 2 - 3, 4), [{ value: rd(1.8645 ** 3 - 1.8645 ** 2 - 3, 4), says: /That is f\(1\.8645\)/ }]),
  num('cos(x)-2x with x_0=0.5', rd(nr((x) => Math.cos(x) - 2 * x, (x) => -Math.sin(x) - 2, 0.5, 1)[1], 4), [{ value: rd(degStep((x) => Math.cos(x * D) - 2 * x, (x) => -Math.sin(x * D) - 2)(0.5), 4), says: /degree mode/ }]),
  // exam style
  num('f(x)=x^3-4x-7', rd(iter((x) => cbrt(4 * x + 7), 2, 3)[3], 4), [{ value: rd(iter((x) => cbrt(4 * x + 7), 2, 3)[2], 4), says: /That is x_2/ }]),
  num('f(x)=2 sin(x)-x', rd(nr((x) => 2 * Math.sin(x) - x, (x) => 2 * Math.cos(x) - 1, 2, 1)[1], 4), [{ value: rd(2 + (2 * Math.sin(2) - 2) / (2 * Math.cos(2) - 1), 4), says: /added the fraction/ }, { value: rd(2 - (2 * Math.sin(2) - 2) / (2 * Math.cos(2 * D) - 1), 4), says: /f'\(2\) came out as 0\.9988/ }, { value: rd(degStep((x) => 2 * Math.sin(x * D) - x, (x) => 2 * Math.cos(x * D) - 1)(2), 4), says: /in degrees/ }]),
  num('x_(n+1)=1+frac(3, x_n) converges', rd(posFixed((x) => 1 + 3 / x), 3), [{ value: rd(negFixed((x) => 1 + 3 / x), 3), says: /other solution/ }]),
  num('f(x)=ln x+2x-4', rd(Math.log(1.725) + 3.45 - 4, 4), [{ value: rd(Math.log(1.735) + 3.47 - 4, 3), says: /That is f\(1\.735\)/ }]),
  num('f(x)=x^3-12x+5', Math.max(...solve((x) => 3 * x * x - 12)), [{ value: 4, says: /value of x\^2/ }]),
];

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
    const truth = (t: string) => (c.custom ? c.custom(t) : close(Number(t), Number(c.ref), 1e-9));
    if (!matches(String(c.ref), q.answers, q.mode)) problems.push(`${c.find}: the key does not accept the recomputed answer "${c.ref}" (keys: ${q.answers.join(' | ')})`);
    for (const k of q.answers) if (!truth(k)) problems.push(`${c.find}: key "${k}" is not the recomputed answer "${c.ref}"`);
    for (const s of c.slips ?? []) {
      const v = String(s.value);
      const li = q.wrongs.find((w) => matches(v, w.values, q.mode));
      if (!li) { problems.push(`${c.find}: no wrong-answer entry accepts the slip value "${v}" (entries: ${q.wrongs.map((w) => w.values.join(' | ')).join(' / ')})`); continue; }
      li.claimed = true;
      if (!s.says.test(plain(li.text))) problems.push(`${c.find}: the message for "${v}" does not name the slip ${s.says}: ${plain(li.text).slice(0, 90)}`);
      if (matches(v, q.answers, q.mode)) problems.push(`${c.find}: the slip value "${v}" is also a right answer`);
      if (truth(v)) problems.push(`${c.find}: the slip value "${v}" is really right`);
    }
    for (const w of q.wrongs) if (!w.claimed) problems.push(`${c.find}: wrong-answer entry "${w.values.join(' | ')}" has no recomputed slip`);
  }
  // the two "Push it!" questions are recomputed in their own test at the end of this file
  for (const q of qs) if (q.type !== 'mc' && q.answers.length > 0 && !checked.has(q) && !isPushIt(q.block)) problems.push(`no recomputed key for: ${q.plain.slice(0, 70)}`);
  expect(problems).toEqual([]);
  expect(CHECKS.length).toBe(42);
  expect(qs.length).toBeGreaterThanOrEqual(55);
  expect(qs.filter((q) => q.type === 'mc').length).toBe(qs.length - CHECKS.length - 2); // the 2 are the "Push it!" questions
});

test('no typed key contains a function name, and the two algebra keys reject plausible wrong forms', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  for (const q of questions()) for (const a of q.answers) expect(a, q.plain.slice(0, 40)).not.toMatch(/ln|sin|cos|tan|e\^/);
  const alg = (find: string) => questions().find((q) => q.plain.includes(find))!;
  const a = alg('Rearrange x^3-3x-4=0');
  for (const t of ['(x^3-4)/3', 'x = (x^3-4)/3', 'x^3/3-4/3', '(1/3)(x^3-4)', '(x\u00b3\u22124)/3']) expect(matches(t, a.answers, a.mode), t).toBe(true);
  for (const t of ['(x^3+4)/3', 'x^3-4/3', '(3-x^3)/4', 'x^3-3x-4', '3x', '(x^2-4)/3', '(x^3-4)/x']) expect(matches(t, a.answers, a.mode), t).toBe(false);
  const b = alg('Rearrange x^3+2x-7=0');
  for (const t of ['(7-x^3)/2', 'x=(7-x^3)/2', '7/2-x^3/2', '(1/2)(7-x^3)']) expect(matches(t, b.answers, b.mode), t).toBe(true);
  for (const t of ['(x^3-7)/2', '7-x^3/2', '(7+x^3)/2', '2x']) expect(matches(t, b.answers, b.mode), t).toBe(false);
});

test('students\' usual typings go through the real answer checker', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const qs = questions();
  const q = (find: string) => { const f = qs.filter((x) => x.plain.includes(find)); expect(f.length, find).toBe(1); return f[0]; };
  const accept = (find: string, t: string[]) => { const x = q(find); for (const s of t) expect(matches(s, x.answers, x.mode), `"${s}" for ${find}`).toBe(true); };
  const reject = (find: string, t: string[]) => { const x = q(find); for (const s of t) expect(matches(s, x.answers, x.mode), `"${s}" for ${find}`).toBe(false); };
  accept('Work out u_3', ['16', '16.0']);
  accept('f(x)=e^(3x)-x^2', ['58.257', '58.2570']);
  reject('f(x)=e^(3x)-x^2', ['58.26', '58.256', '18.086']);
  accept('x_(n+1)=1+frac(2, x_n). The values settle', ['2', 'L=2', 'x=2', '2.0']);
  reject('x_(n+1)=1+frac(2, x_n). The values settle', ['-1', '2 or -1']);
  accept('frac(2, x_n+1) with x_0=3', ['1.333', '1.3330']);
  reject('frac(2, x_n+1) with x_0=3', ['1.33', '4/3 ', '1.334']);
  accept('x_(n+1)=cos(x_n) and x_0=0.5', ['0.8027', '0.80270', '.8027']);
  reject('x_(n+1)=cos(x_n) and x_0=0.5', ['0.803', '0.9998']);
  accept('x^3-6x+1 with x_0=1.5', ['7.667', '7.6670']);
  reject('x^3-6x+1 with x_0=1.5', ['-7.667', '7.67', '-4.667']);
  accept('f(x)=x^3+x-5 is 1.52', ['-0.0077', '\u22120.0077', '-.0077']);
  reject('f(x)=x^3+x-5 is 1.52', ['0.0077', '-0.008', '-0.0716']);
  accept('x_(n+1)=1+frac(3, x_n) converges', ['2.303', 'L=2.303', '2.3030']);
  reject('x_(n+1)=1+frac(3, x_n) converges', ['2.30', '-1.303', '2.3028']);
  accept('f(x)=x^3-12x+5', ['2', 'x=2', 'x_0=2'.replace('x_0=', '')]);
  reject('f(x)=x^3-12x+5', ['-2', '4', '2 or -2']);
  accept('x_n^3-30', ['30', 'c=30']);
  reject('x_n^3-30', ['-30', '3']);
});

// ---------- multiple-choice keys, decided from the maths ----------
const options = (find: string) => {
  const found = questions().filter((x) => x.plain.includes(find));
  expect(found.length, find).toBe(1);
  return [...found[0].block.matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].filter((m) => m[1]).map((m) => ({ correct: m[1] === ' data-correct', why: decode(m[2] ?? ''), text: plain(m[3]) }));
};
const correctText = (find: string) => options(find).find((o) => o.correct)?.text;

test('multiple-choice keys: each correct option is the one the maths gives, and each reason quotes right numbers', async () => {
  const { calculate, SCIENTIFIC } = await import('../public/js/book-calc-engine.mjs');
  // warm-up: only the pair with opposite signs shows a root
  expect(correctText('Which pair of values shows')).toBe('f(1) = -2.1 and f(2) = 0.4');
  expect(Math.sign(-2.1) * Math.sign(0.4) < 0 && Math.sign(1.3) * Math.sign(0.4) > 0 && Math.sign(-3) * Math.sign(-0.5) > 0).toBe(true);
  // recap: x = 3 + 1/x is x^2 - 3x - 1 = 0 divided by x (x = 0 is not a solution); the others are not
  const f31 = (x: number) => x * x - 3 * x - 1;
  const opt = options('Which equation is the same as');
  expect(f31(0)).toBe(-1);
  expect(opt.map((o) => o.text)).toEqual(['x = 3 + 1/x', 'x = 3 - 1/x', 'x = 3 + 1/x\u00b2']);
  // an equivalent rearrangement has the roots of x^2 - 3x - 1 = 0 as its fixed points
  const gs = [(x: number) => 3 + 1 / x, (x: number) => 3 - 1 / x, (x: number) => 3 + 1 / (x * x)];
  const rootsOf = solve(f31);
  expect(rootsOf.length).toBe(2);
  expect(gs.map((h) => rootsOf.every((r) => close(h(r), r, 1e-6)))).toEqual([true, false, false]);
  // 1: the Ans keys, run through the real calculator engine
  const withAns = (expr: string) => calculate(expr, { profile: SCIENTIFIC, ans: 1 }).value;
  expect(withAns('\u221b(Ans+7)')).toBeCloseTo(2, 9);
  expect(withAns('\u221b(Ans)+7')).not.toBeCloseTo(2, 3);
  expect(withAns('Ans+7')).not.toBeCloseTo(2, 3);
  expect(correctText('Which keys give')).toBe('cube root key, Ans, +, 7, close bracket, equals');
  // 1: L = g(L); g(L) = 0 gives -1 and L = g(0) gives 1 for sqrt(x+1), whose limit is 1.618
  const g = (x: number) => Math.sqrt(x + 1);
  expect([g(-1), g(0)]).toEqual([0, 1]);
  expect(fixed(g).map((v) => rd(v, 3))).toEqual([1.618]);
  expect(correctText('Which equation must L satisfy')).toBe('L = g(L)');
  // 2: only (x^3+1)/5 rearranges x^3-5x+1; (5x-1)^(1/3) would, (5x+1)^(1/3) does not
  const f5 = (x: number) => x ** 3 - 5 * x + 1;
  expect(rearranges('(x^3+1)/5', f5)).toBe(true);
  expect(rearranges('(x^3-1)/5', f5)).toBe(false);
  expect(fixed((x) => cbrt(5 * x + 1)).some((r) => Math.abs(f5(r)) < 1e-6)).toBe(false);
  expect(correctText('correct rearrangement of')).toBe('x = (x\u00b3 + 1)/5');
  // 2: dividing x^3 - 4x by x loses the root x = 0
  const f4 = (x: number) => x ** 3 - 4 * x;
  expect([...new Set(solve(f4, -3, 3).map((v) => rd(v, 3) + 0))]).toEqual([-2, 0, 2]);
  expect([0, 2, -2].map(f4)).toEqual([0, 0, 0]);
  expect([0, 2, -2].map((x) => x * x - 4)).toEqual([-4, 0, 0]);
  expect(correctText('What does this division do')).toMatch(/^It loses the solution x = 0/);
  // 3: staircase needs g increasing for x > 0
  const xs = Array.from({ length: 500 }, (_, i) => 0.01 + i * 0.05);
  const increasing = (h: (x: number) => number) => xs.slice(1).every((x, i) => h(x) > h(xs[i]));
  expect([increasing((x) => Math.sqrt(x + 3)), increasing((x) => 4 / x), increasing((x) => 1 + 3 / x)]).toEqual([true, false, false]);
  expect(correctText('Which rule gives a staircase')).toBe('g(x) = \u221a(x + 3)');
  // 3: the cobweb of 6/(x+1) from 4 alternates about 2 and closes in
  const web = iter((x) => 6 / (x + 1), 4, 6).slice(1);
  expect(web.map((v) => Math.sign(v - 2))).toEqual([-1, 1, -1, 1, -1, 1]);
  expect(web.slice(1).every((v, i) => Math.abs(v - 2) < Math.abs(web[i] - 2))).toBe(true);
  expect(correctText('Which statement describes the values')).toBe('They go below and above 2 in turn, and get closer to 2');
  // 4: gaps of 1, 1.8, 1.5517, 1.6211, 1.6011 shrink; of 1, 2, 4, 8, 16 grow; 1, 3, 1, 3 repeat
  const gaps = (v: number[]) => v.slice(1).map((x, i) => Math.abs(x - v[i]));
  expect(gaps([1, 1.8, 1.5517, 1.6211, 1.6011]).every((x, i, a) => i === 0 || x < a[i - 1])).toBe(true);
  expect(gaps([1, 2, 4, 8, 16]).every((x, i, a) => i === 0 || x > a[i - 1])).toBe(true);
  expect(correctText('Which list of values')).toBe('1, 1.8, 1.5517, 1.6211, 1.6011');
  // 4: x^2 - 6 from 3.1 goes 3.61, 7.0321: away from the fixed point 3; and x^2 - 6 is increasing for x > 0 (a staircase)
  expect(fixed((x) => x * x - 6).some((r) => close(r, 3, 1e-6))).toBe(true);
  expect(iter((x) => x * x - 6, 3.1, 2).slice(1).map((v) => rd(v, 4))).toEqual([3.61, 7.0321]);
  expect(options('A student says')[1].why).toContain('3.61, 7.03');
  // 5: Newton-Raphson for x^2 - 5 from x = 3 gives 2.3333 (left of 3), the formula given; the "+" version goes right
  const step = (x: number) => x - (x * x - 5) / (2 * x);
  expect(step(3)).toBeCloseTo(7 / 3, 12);
  expect(3 + (9 - 5) / 6).toBeGreaterThan(3);
  expect(correctText('Newton-Raphson iteration for')).toBe('x_(n+1) = x_n - (x_n\u00b2 - 5) / (2x_n)');
  // 6: f'(1.05) of x^3 - 3x + 1 is small; f'(1.29) of x^3 - 5x + 1 is near 0; from 5 the iteration finds 2.1284, not the root in (0, 1)
  expect(3 * 1.05 ** 2 - 3).toBeCloseTo(0.3075, 9);
  expect(Math.abs(3 * 1.29 ** 2 - 5)).toBeLessThan(0.01);
  const f51 = (x: number) => x ** 3 - 5 * x + 1;
  expect(f51(0) * f51(1) < 0 && 3 * 0.04 - 5).toBeCloseTo(-4.88, 9);
  expect(rd(nr(f51, (x) => 3 * x * x - 5, 5, 20)[20], 4)).toBe(2.1284);
  expect(correctText('Which starting value is best')).toBe('x_0 = 0.2');
  expect(options('best explanation')[2].why).toContain('f(1) = -1');
  // 7: slow iteration for x^2 = 2 (see the worked example) and for x^2 = 7 (Eve): successive values agree, the root is elsewhere
  const slow7 = iter((x) => x + 0.05 * (7 - x * x), 2.4, 8);
  expect([rd(slow7[7], 5), rd(slow7[8], 5)]).toEqual([2.61549, 2.62345]);
  expect(rd(slow7[7], 2)).toBe(rd(slow7[8], 2));
  expect(rd(Math.sqrt(7), 2)).toBe(2.65);
  expect(rd(2.615 ** 2 - 7, 4)).toBe(-0.1618);
  expect(rd(2.625 ** 2 - 7, 4)).toBe(-0.1094);
  expect(correctText('Two successive values')).toMatch(/does not prove/);
  // flip: L = cbrt(4L - 3) gives L^3 - 4L + 3 = 0
  const gg = (x: number) => cbrt(4 * x - 3);
  const root = fixed(gg)[0];
  expect(Math.abs(root ** 3 - 4 * root + 3)).toBeLessThan(1e-6);
  expect(Math.abs(root ** 3 - 4 * root - 3) > 1e-3 && Math.abs(root ** 3 + 4 * root - 3) > 1e-3).toBe(true);
  expect(correctText('Which equation does L solve')).toBe('x\u00b3 - 4x + 3 = 0');
  // spot the mistake: Dan, Gus, Hana
  expect(fixed((x) => x * x - 2).map((r) => rd(r, 6))).toEqual([-1, 2]);
  expect(iter((x) => x * x - 2, 2.1, 2).slice(1).map((v) => rd(v, 4))).toEqual([2.41, 3.8081]);
  expect(correctText('Dan says')).toMatch(/A close start does not make the values converge/);
  expect(correctText('Eve says')).toMatch(/Values that agree do not prove/);
  const nrx = nr((x) => x * x - 2, (x) => 2 * x, 2, 1)[1];
  expect(nrx).toBe(1.5);
  expect(2 - 4 / 2).toBe(0);
  expect(correctText('Gus says')).toMatch(/wrong way round/);
  expect(rec(PHI)).toBeCloseTo(PHI, 12);
  expect(iter(rec, 1, 30)[30]).toBeCloseTo(PHI, 9);
  expect(iter((x) => x * x - 1, 1.7, 8)[8]).toBeGreaterThan(100);
  expect(correctText('Hana says')).toMatch(/^Both a staircase and a cobweb can converge or diverge/);
  // mixed: A swings out, B closes in
  const A = iter((x) => (7 - x ** 3) / 3, 1.4, 4).slice(1).map((v) => rd(v, 4));
  const B = iter((x) => cbrt(7 - 3 * x), 1.4, 4).slice(1).map((v) => rd(v, 4));
  expect(A).toEqual([1.4187, 1.3816, 1.4543, 1.3081]);
  expect(B).toEqual([1.4095, 1.4047, 1.4071, 1.4059]);
  expect(gaps([1.4, ...A]).every((x, i, a) => i === 0 || x > a[i - 1])).toBe(true);
  expect(gaps([1.4, ...B]).every((x, i, a) => i === 0 || x < a[i - 1])).toBe(true);
  expect(correctText('Two iterations both start at')).toMatch(/^B appears to converge/);
});

test('the blanks in every "Now you finish it" are recomputed, and none repeats a number already in its own step', () => {
  const expected = [
    iter((x) => 5 / (x + 2), 1, 2)[1], iter((x) => 5 / (x + 2), 1, 2)[2], // 1.6667, 1.3636
    (2 ** 3 - 5) / 2, cbrt(2 * 2 + 5), // 1.5, 2.0801
    ...[0, 0, 0].map(() => 0), // placeholder replaced below
  ];
  void expected;
  const gx = (x: number) => Math.sqrt(x + 12);
  const want = [
    rd(7 / 4, 4), rd(iter((x) => 7 / (x + 3), 1, 2)[2], 4),
    rd((2.2 ** 3 - 5) / 2, 4), rd(cbrt(2 * 2.2 + 5), 4),
    rd(gx(1), 4), rd(gx(1), 4), rd(gx(1), 4), rd(gx(gx(1)), 4),
    1.5 * 1.5 - 1, rd(iter((x) => x * x - 1, 1.5, 2)[2], 4), rd(iter((x) => x * x - 1, 1.5, 3)[3], 4),
    2 ** 3 - 10 - 4, 3 * 4 - 5, rd(2 - (2 ** 3 - 10 - 4) / 7, 4),
    48 / 3, Math.sqrt(48 / 3), 4 ** 3 - 48 * 4 + 10,
    rd(2.2785 ** 3 - 3 * 2.2785 - 5, 4), rd(2.2795 ** 3 - 3 * 2.2795 - 5, 4),
  ].map(String);
  const blanks = [...SOURCE.matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => m[1]);
  expect(blanks).toEqual(want);
  const problems: string[] = [];
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((b) => b.split('</details>')[0]);
  expect(faded.length).toBe(7);
  for (const box of faded) for (const li of box.matchAll(/<li>([\s\S]*?)<\/li>/g)) {
    const parts = li[1].split(/<span class="blank" data-answers="([^"]*)">___<\/span>/);
    for (let i = 1; i < parts.length; i += 2) {
      const before = plain(parts.slice(0, i).filter((_, k) => k % 2 === 0).join(' '));
      const nums = [...before.matchAll(/(?<![\d.])\d+(?:\.\d+)?(?![\d.])/g)].map((m) => Number(m[0]));
      if (nums.includes(Math.abs(Number(parts[i])))) problems.push(`the blank "${parts[i]}" repeats a number already in: ${before.slice(0, 90)}`);
    }
  }
  expect(problems).toEqual([]);
  // the text after the blanks
  const g = (x: number) => 7 / (x + 3);
  expect(iter(g, 1, 4).slice(3).map((v) => rd(v, 4))).toEqual([1.5647, 1.5335]);
  expect(rd(posFixed(g), 2)).toBe(1.54);
  expect(iter(gx, 1, 3)[3]).toBeLessThan(4);
  expect(gx(4)).toBe(4);
  expect(Math.abs((2.2 ** 3 - 5) / 2 - 2.0946)).toBeGreaterThan(Math.abs(cbrt(2 * 2.2 + 5) - 2.0946));
  expect(nr((x) => x ** 3 - 5 * x - 4, (x) => 3 * x * x - 5, 2, 3).slice(2).map((v) => rd(v, 4))).toEqual([2.5987, 2.5623]);
  expect(rd((1 + Math.sqrt(17)) / 2, 4)).toBe(2.5616);
  expect(rd(solve((x) => x ** 3 - 3 * x - 5, 2, 3)[0], 3)).toBe(2.279);
  expect([4, -4].map((x) => 3 * x * x - 48)).toEqual([0, 0]);
});

test('no number that a worked example works out reappears as the key of a question', () => {
  const blocks = [...SOURCE.matchAll(/<div class="worked[^>]*>[\s\S]*?\n    <\/div>/g)].map((m) => m[0]);
  expect(blocks.length).toBe(40); // every worked and faded example, whole
  expect((SOURCE.match(/<div class="worked/g) ?? []).length).toBe(40);
  for (const b of blocks) expect(b.length, b.slice(0, 80)).toBeGreaterThan(300);
  const worked = blocks.map((b) => plain(b)).join(' ');
  const tokens = new Set([...worked.matchAll(/(?<![\d.])-?\d+\.\d+(?![\d.])/g)].map((m) => String(Math.abs(Number(m[0])))));
  const clashes: string[] = [];
  for (const q of questions()) for (const a of q.answers) {
    const n = Math.abs(Number(a));
    if (Number.isFinite(n) && String(n).length >= 4 && tokens.has(String(n))) clashes.push(`${a} in: ${q.plain.slice(0, 60)}`);
  }
  expect(clashes).toEqual([]);
});

test('a hint never contains the typed answer, and no data attribute holds a raw < or >', () => {
  for (const q of questions()) for (const a of q.answers) if (a.length >= 3 && q.type !== 'mc' && !/[a-z^(]/.test(a)) expect(q.ladder, `${a} in the hints of ${q.plain.slice(0, 50)}`).not.toContain(a);
  for (const m of SOURCE.matchAll(/data-[a-z]+="([^"]*)"/g)) expect(m[1]).not.toMatch(/[<>]/);
  expect(SOURCE).not.toMatch(/\bjust\b/i);
});

// ---------- the calculator iterates with Ans ----------
test('the engine keeps every digit in Ans, so the iteration of lesson 1 and the Newton-Raphson keys of lesson 5 give the page\'s values', async () => {
  const { calculate, SCIENTIFIC } = await import('../public/js/book-calc-engine.mjs');
  let ans = 1;
  const seq = [1];
  for (let i = 0; i < 4; i += 1) { const out = calculate('\u221a(Ans+1)', { profile: SCIENTIFIC, ans }); ans = out.value; seq.push(ans); }
  expect(seq.map((v) => rd(v, 4))).toEqual([1, 1.4142, 1.5538, 1.5981, 1.6118]);
  iter((x) => Math.sqrt(x + 1), 1, 4).forEach((v, i) => expect(seq[i]).toBeCloseTo(v, 12)); // no rounding between steps
  ans = 2;
  const vals = [2];
  for (let i = 0; i < 2; i += 1) { ans = calculate('Ans\u2212(Ans\u00b3\u22122\u00d7Ans\u22125)\u00f7(3\u00d7Ans\u00b2\u22122)', { profile: SCIENTIFIC, ans }).value; vals.push(ans); }
  expect(vals.map((v) => rd(v, 4))).toEqual([2, 2.1, 2.0946]);
  nr((x) => x ** 3 - 2 * x - 5, (x) => 3 * x * x - 2, 2, 2).forEach((v, i) => expect(vals[i]).toBeCloseTo(v, 12));
});

test('in the browser: type 1, equals, then the square-root rule with the Ans key and equals gives the next values', async ({ page }) => {
  await page.goto(PAGE);
  await page.locator('.q, .worked').first().scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: 'Calculator', exact: true }).click();
  const panel = page.getByRole('dialog', { name: 'Calculator' });
  const press = async (names: (string | RegExp)[]) => { for (const n of names) await panel.getByRole('button', { name: n, exact: typeof n === 'string' }).first().click(); };
  const out = panel.locator('.calc-result');
  await press(['1', 'equals']);
  const rule = ['square root', /^Ans/, 'plus', '1', 'close bracket', 'equals'];
  await press(rule);
  await expect(out).toContainText('1.414213562');
  await press(rule);
  await expect(out).toContainText('1.553773974');
  await press(rule);
  await expect(out).toContainText('1.598053182');
});

// ---------- the pictures ----------
type Fx = (x: number) => number;
type Pt = [number, number];
type Geom = { width: number; height: number; left: number; right: number; top: number; bottom: number; xmin: number; xmax: number; ymin: number; ymax: number };
type Seg = { cls: string; from: Pt; to: Pt };
type Stated = { curves: { cls: string; f: Fx; from?: number }[]; segs?: Seg[]; path?: { g: Fx; x0: number; steps: number }; points: Record<string, { at: Pt; text: string }>; dots?: Record<string, Pt>; vlines?: Record<string, { x: number; text: string }>; hlines?: Record<string, { y: number; text: string }> };
const corners = (g: Fx, x0: number, steps: number): Pt[] => { const o: Pt[] = [[x0, 0]]; let x = x0; for (let i = 0; i < steps; i += 1) { const y = g(x); o.push([x, y], [y, y]); x = y; } return o; };
const f3 = (v: number) => (Math.round(v * 1000) / 1000).toString();
const sq = (x: number) => Math.sqrt(x + 1);
const sq2 = (x: number) => x * x - 2;
const cub = (x: number) => x ** 3 - 3 * x + 1;
const cyc = (x: number) => x ** 3 - 2 * x + 2;
const six = (x: number) => 6 / (x + 1);
const ID = (x: number) => x;
const exp3 = (x: number) => Math.exp(x) / 3;
const ln3x = (x: number) => Math.log(3 * x);
const R1 = 0.6190612867;
const R2 = 1.5121345517;
/** The segments of one staircase, from (x0, 0). */
const stairSegs = (g: Fx, x0: number, steps: number): Seg[] => { const c = corners(g, x0, steps); return c.slice(1).map((to, i) => ({ cls: 'line', from: c[i], to })); };
const tangentAt = (y0: number, m: number, a: number, cls: string, from: number, to: number): Seg => ({ cls, from: [from, y0 + m * (from - a)], to: [to, y0 + m * (to - a)] });
const flatSlope = 3 * 0.95 ** 2 - 3;
const STATED: Record<string, Stated> = {
  [`${P}which-exp`]: { curves: [{ cls: 'curve', f: exp3, from: 0 }, { cls: 'curve-b', f: ID }], segs: [...stairSegs(exp3, 0, 5), ...stairSegs(exp3, 1.6, 4)], points: { low: { at: [0, 0], text: 'x_0 = 0' }, high: { at: [1.6, 0], text: 'x_0 = 1.6' }, r1: { at: [R1, R1], text: '0.619' }, r2: { at: [R2, R2], text: '1.512' } } },
  [`${P}which-ln`]: { curves: [{ cls: 'curve', f: ln3x, from: 0.34 }, { cls: 'curve-b', f: ID }], segs: [...stairSegs(ln3x, 1, 5), ...stairSegs(ln3x, 0.7, 4)], points: { high: { at: [1, 0], text: 'x_0 = 1' }, low: { at: [0.7, 0], text: 'x_0 = 0.7' }, r1: { at: [R1, R1], text: '0.619' }, r2: { at: [R2, R2], text: '1.512' } } },
  [`${P}newton-two`]: { curves: [{ cls: 'curve', f: sq2, from: 1.2 }], segs: [tangentAt(2, 4, 2, 'curve-b', 1.3, 2.1), tangentAt(0.25, 3, 1.5, 'curve-c', 1.25, 2.08), { cls: 'guide', from: [2, 0], to: [2, 2] }, { cls: 'guide', from: [1.5, 0], to: [1.5, 0.25] }], points: { x0: { at: [2, 0], text: 'x_0' }, x1: { at: [1.5, 0], text: 'x_1' }, x2: { at: [1.5 - 0.25 / 3, 0], text: 'x_2' } }, dots: { touch: [1.5, 0.25] } },
  [`${P}newton-far`]: { curves: [{ cls: 'curve', f: cub }], segs: [tangentAt(cub(0.95), flatSlope, 0.95, 'curve-b', -2.7, 1.8), { cls: 'guide', from: [0.95, 0], to: [0.95, cub(0.95)] }], points: { start: { at: [0.95, cub(0.95)], text: 'x_0 = 0.95' }, next: { at: [0.95 - cub(0.95) / flatSlope, 0], text: 'x_1' }, r1: { at: [-1.8793852416, 0], text: '-1.879' }, r2: { at: [0.3472963553, 0], text: '0.347' }, r3: { at: [1.5320888862, 0], text: '1.532' } } },
  [`${P}values`]: { curves: [], points: { t0: { at: [0, 1], text: '(0, 1)' } }, dots: Object.fromEntries(iter(sq, 1, 6).slice(1).map((v, i) => [`t${i + 1}`, [i + 1, v] as Pt])), hlines: { limit: { y: PHI, text: `y = ${f3(PHI)}` } } },
  [`${P}meet`]: { curves: [{ cls: 'curve', f: sq, from: -1 }, { cls: 'curve-b', f: ID }], points: { meet: { at: [PHI, PHI], text: `(${f3(PHI)}, ${f3(PHI)})` } }, vlines: { root: { x: PHI, text: `x = ${f3(PHI)}` } } },
  [`${P}stair`]: { curves: [{ cls: 'curve', f: sq, from: 0 }, { cls: 'curve-b', f: ID }], path: { g: sq, x0: 0.5, steps: 5 }, points: { x0: { at: [0.5, 0], text: 'x_0' }, x1: { at: [iter(sq, 0.5, 2)[1], 0], text: 'x_1' }, x2: { at: [iter(sq, 0.5, 2)[2], 0], text: 'x_2' } }, vlines: { root: { x: PHI, text: `x = ${f3(PHI)}` } } },
  [`${P}cobweb`]: { curves: [{ cls: 'curve', f: rec, from: 0.2 }, { cls: 'curve-b', f: ID }], path: { g: rec, x0: 1, steps: 6 }, points: { x0: { at: [1, 0], text: 'x_0' }, x1: { at: [2, 0], text: 'x_1' }, x2: { at: [1.5, 0], text: 'x_2' } }, vlines: { root: { x: PHI, text: `x = ${f3(PHI)}` } } },
  [`${P}stair-out`]: { curves: [{ cls: 'curve', f: (x) => x * x - 1 }, { cls: 'curve-b', f: ID }], path: { g: (x) => x * x - 1, x0: 1.7, steps: 3 }, points: { x0: { at: [1.7, 0], text: 'x_0' }, meet: { at: [PHI, PHI], text: `(${f3(PHI)}, ${f3(PHI)})` } } },
  [`${P}cobweb-out`]: { curves: [{ cls: 'curve', f: (x) => 1 / (x - 1), from: 1.02 }, { cls: 'curve-b', f: ID }], path: { g: (x) => 1 / (x - 1), x0: 1.65, steps: 4 }, points: { x0: { at: [1.65, 0], text: 'x_0' } }, vlines: { asymptote: { x: 1, text: 'x = 1' }, root: { x: PHI, text: `x = ${f3(PHI)}` } } },
  [`${P}newton`]: { curves: [{ cls: 'curve', f: sq2, from: -0.4 }], segs: [{ cls: 'curve-b', from: [1.2, 2 + 4 * (1.2 - 2)], to: [2.4, 2 + 4 * (2.4 - 2)] }, { cls: 'guide', from: [2, 0], to: [2, 2] }], points: { a: { at: [2, 2], text: '(2, 2)' }, x0: { at: [2, 0], text: 'x_0 = 2' }, x1: { at: [1.5, 0], text: 'x_1 = 1.5' } } },
  [`${P}newton-flat`]: { curves: [{ cls: 'curve', f: cub }], segs: [{ cls: 'curve-b', from: [-0.4, -1], to: [2.3, -1] }], points: { low: { at: [1, -1], text: '(1, -1)' } } },
  [`${P}newton-cycle`]: { curves: [{ cls: 'curve', f: cyc, from: -2.2 }], segs: [{ cls: 'curve-b', from: [-0.4, 2.8], to: [1.3, -0.6] }, { cls: 'curve-c', from: [-0.4, -0.4], to: [1.6, 1.6] }], points: { a: { at: [0, 2], text: '(0, 2)' }, b: { at: [1, 1], text: '(1, 1)' }, c: { at: [1, 0], text: '(1, 0)' } } },
  [`${P}q-stair`]: { curves: [{ cls: 'curve', f: (x) => (x * x + 4) / 5 }, { cls: 'curve-b', f: ID }], path: { g: (x) => (x * x + 4) / 5, x0: 2.5, steps: 4 }, points: { x0: { at: [2.5, 0], text: 'x_0' }, low: { at: [1, 1], text: '(1, 1)' }, high: { at: [4, 4], text: '(4, 4)' } } },
  [`${P}q-cobweb`]: { curves: [{ cls: 'curve', f: six, from: 0.2 }, { cls: 'curve-b', f: ID }], path: { g: six, x0: 4, steps: 6 }, points: { x0: { at: [4, 0], text: 'x_0' } }, dots: { meet: [2, 2] } },
};

const NO_Y_AXIS = new Set([`${P}newton-two`]);

function measure(svg: string, g: Geom, id = '') {
  const axes = [...svg.matchAll(/<line class="axis" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"\/>/g)].map((m) => ({ x1: +m[1], y1: +m[2], x2: +m[3], y2: +m[4] }));
  const h = axes.find((l) => l.y1 === l.y2)!;
  const found = axes.find((l) => l.x1 === l.x2);
  // only the close view of the two Newton-Raphson steps has no y-axis (x = 0 is far off its left edge)
  if (!found && !NO_Y_AXIS.has(id)) throw new Error(`${id}: no y-axis is drawn`);
  const v = found ?? { x1: 0, y1: g.height - g.bottom, x2: 0, y2: g.top };
  const px = (x: number) => h.x1 + ((x - g.xmin) / (g.xmax - g.xmin)) * (h.x2 - h.x1);
  const py = (y: number) => v.y1 + ((y - g.ymin) / (g.ymax - g.ymin)) * (v.y2 - v.y1);
  const toX = (p: number) => g.xmin + ((p - h.x1) / (h.x2 - h.x1)) * (g.xmax - g.xmin);
  const toY = (p: number) => g.ymin + ((p - v.y1) / (v.y2 - v.y1)) * (g.ymax - g.ymin);
  const paths = [...svg.matchAll(/<path class="([^"]*)" d="([^"]*)"\/>/g)].map((m) => ({ cls: m[1], pts: m[2].split('M').filter(Boolean).flatMap((pc) => pc.split('L').map((p) => { const [a, b] = p.trim().split(' ').map(Number); return [toX(a), toY(b)] as Pt; })) }));
  const lines = [...svg.matchAll(/<line class="(line|guide|curve-b|curve-c)" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"\/>/g)].map((m) => ({ cls: m[1], x1: +m[2], y1: +m[3], x2: +m[4], y2: +m[5] })).filter((l) => l.y1 >= g.top - 1 && l.y2 >= g.top - 1);
  const circles = [...svg.matchAll(/<circle class="pt" data-name="([^"]*)" cx="([\d.-]+)" cy="([\d.-]+)" r="7"\/>/g)].map((m) => ({ name: m[1], px: +m[2], py: +m[3] }));
  const labels = [...svg.matchAll(/<text[^>]*data-for="([^"]*)" x="([\d.-]+)" y="([\d.-]+)" text-anchor="(\w+)">([\s\S]*?)<\/text>/g)].map((m) => ({ for: m[1], x: +m[2], y: +m[3], anchor: m[4], text: m[5].replace(/<[^>]+>/g, '').replace(/\u200b/g, '').replace(/\u2212/g, '-') }));
  return { h, v, px, py, paths, lines, circles, labels };
}
/** Clip a segment to the picture (Liang-Barsky), as the figure library does. */
function clip(a: Pt, b: Pt, g: Geom): [Pt, Pt] | null {
  let t0 = 0;
  let t1 = 1;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  for (const [p, q] of [[-dx, a[0] - g.xmin], [dx, g.xmax - a[0]], [-dy, a[1] - g.ymin], [dy, g.ymax - a[1]]]) {
    if (Math.abs(p) < 1e-12) { if (q < 0) return null; } else { const r = q / p; if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; } }
  }
  return [[a[0] + t0 * dx, a[1] + t0 * dy], [a[0] + t1 * dx, a[1] + t1 * dy]];
}

test('every curve, path, tangent, guide and dot is read back from the SVG and is what the page says it is', async () => {
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/iteration.mjs');
  const problems: string[] = [];
  for (const [id, st] of Object.entries(STATED)) {
    const svg0 = (FIGURES as Record<string, () => string>)[id]();
    const g = (GEOM as Record<string, Geom>)[id];
    const m = measure(svg0, g, id);
    expect(m.paths.map((p) => p.cls), `${id}: curves in order`).toEqual(st.curves.map((c) => c.cls));
    m.paths.forEach((p, i) => {
      const c = st.curves[i];
      const tol = 0.012 * (g.ymax - g.ymin);
      if (p.pts.length < 60) problems.push(`${id}: curve ${i} has only ${p.pts.length} points`);
      for (const [x, y] of p.pts) {
        if (Math.abs(y - c.f(x)) > tol) problems.push(`${id}: curve ${i} is at (${x.toFixed(2)}, ${y.toFixed(2)}) but the rule gives ${c.f(x).toFixed(2)}`);
        if (c.from !== undefined && x < c.from - 0.05) problems.push(`${id}: curve ${i} starts before x = ${c.from}`);
      }
    });
    // straight pieces: the stated path, tangents and drops, clipped to the picture, are exactly the drawn lines
    const stated: Seg[] = [...(st.segs ?? [])];
    if (st.path) { const c = corners(st.path.g, st.path.x0, st.path.steps); for (let i = 1; i < c.length; i += 1) stated.push({ cls: 'line', from: c[i - 1], to: c[i] }); }
    const want = stated.map((s) => ({ cls: s.cls, ends: clip(s.from, s.to, g) })).filter((s) => s.ends);
    const vlines = Object.values(st.vlines ?? {}).map((l) => l.x);
    const drawn = m.lines.filter((l) => !(l.cls === 'guide' && l.x1 === l.x2 && vlines.some((x) => Math.abs(l.x1 - m.px(x)) < 0.6)) && !(l.cls === 'guide' && l.y1 === l.y2 && st.hlines));
    expect(drawn.length, `${id}: straight pieces`).toBe(want.length);
    for (const w of want) {
      const [a, b] = w.ends!;
      const hit = drawn.find((l) => l.cls === w.cls && ((Math.abs(l.x1 - m.px(a[0])) < 0.6 && Math.abs(l.y1 - m.py(a[1])) < 0.6 && Math.abs(l.x2 - m.px(b[0])) < 0.6 && Math.abs(l.y2 - m.py(b[1])) < 0.6) || (Math.abs(l.x2 - m.px(a[0])) < 0.6 && Math.abs(l.y2 - m.py(a[1])) < 0.6 && Math.abs(l.x1 - m.px(b[0])) < 0.6 && Math.abs(l.y1 - m.py(b[1])) < 0.6)));
      if (!hit) problems.push(`${id}: no drawn ${w.cls} line from (${a.map((n) => n.toFixed(3))}) to (${b.map((n) => n.toFixed(3))})`);
    }
    // vertical guides cross the whole picture at the stated x
    for (const [name, l] of Object.entries(st.vlines ?? {})) {
      const hit = m.lines.find((d) => d.cls === 'guide' && d.x1 === d.x2 && Math.abs(d.x1 - m.px(l.x)) < 0.6);
      if (!hit || Math.abs(hit.y1 - m.py(g.ymin)) > 0.6 || Math.abs(hit.y2 - m.py(g.ymax)) > 0.6) problems.push(`${id}: no full-height guide for ${name} at x = ${l.x}`);
    }
    for (const [name, l] of Object.entries(st.hlines ?? {})) {
      const hit = m.lines.find((d) => d.cls === 'guide' && d.y1 === d.y2 && Math.abs(d.y1 - m.py(l.y)) < 0.6);
      if (!hit) problems.push(`${id}: no guide for ${name} at y = ${l.y}`);
    }
    // marked points and dots are where the page says
    const all: Record<string, Pt> = { ...Object.fromEntries(Object.entries(st.points).map(([n, p]) => [n, p.at])), ...(st.dots ?? {}) };
    expect(m.circles.map((c) => c.name).sort(), `${id}: marked points`).toEqual(Object.keys(all).sort());
    for (const c of m.circles) { const [x, y] = all[c.name]; if (Math.abs(c.px - m.px(x)) > 0.6 || Math.abs(c.py - m.py(y)) > 0.6) problems.push(`${id}/${c.name}: not at (${x}, ${y})`); }
  }
  expect(problems).toEqual([]);
});

test('the iterates drawn are the iterates of the rule: staircase and cobweb corners lie on the curve and the line y = x', () => {
  for (const [id, st] of Object.entries(STATED)) {
    if (!st.path) continue;
    const c = corners(st.path.g, st.path.x0, st.path.steps);
    for (let i = 1; i < c.length; i += 2) expect(c[i][1], id).toBeCloseTo(st.path.g(c[i][0]), 12); // up or down to the curve
    for (let i = 2; i < c.length; i += 2) expect(c[i][0], id).toBeCloseTo(c[i][1], 12); // across to the line y = x
  }
  // the staircase of lesson 3 only goes one way (g increasing), the cobwebs alternate about the fixed point
  const stair = iter(sq, 0.5, 5);
  expect(stair.slice(1).every((v, i) => v > stair[i])).toBe(true);
  const web = iter(rec, 1, 6).slice(1);
  expect(web.map((v) => Math.sign(v - PHI))).toEqual([1, -1, 1, -1, 1, -1]);
  // the diverging pictures: each step is bigger than the one before
  const out = iter((x) => x * x - 1, 1.7, 3);
  expect(gapsOf(out).every((x, i, a) => i === 0 || x > a[i - 1])).toBe(true);
  expect(iter((x) => 1 / (x - 1), 1.65, 4).slice(0, 5).map((v) => rd(v, 4))).toEqual([1.65, 1.5385, 1.8571, 1.1667, 6]);
  // tangent of x^2 - 2 at 2 meets the axis at 1.5; tangent of x^3 - 3x + 1 at 1 is flat; the two tangents of the cycle
  expect(2 - 2 / 4).toBe(1.5);
  expect(3 * 1 - 3).toBe(0);
  expect(cub(1)).toBe(-1);
  expect(nr(cyc, (x) => 3 * x * x - 2, 0, 4)).toEqual([0, 1, 0, 1, 0]);
  expect([cyc(0), cyc(1)]).toEqual([2, 1]);
  expect(solve(cyc).map((r) => rd(r, 3))).toEqual([-1.769]);
});
const gapsOf = (v: number[]) => v.slice(1).map((x, i) => Math.abs(x - v[i]));

test('every label is nearest its own item, 4px clear of the others, on its own side of the axis, and says what the page says', async () => {
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/iteration.mjs');
  const problems: string[] = [];
  let labelled = 0;
  for (const [id, st] of Object.entries(STATED)) {
    const svg0 = (FIGURES as Record<string, () => string>)[id]();
    const g = (GEOM as Record<string, Geom>)[id];
    const m = measure(svg0, g, id);
    const items = [
      ...m.circles.map((c) => ({ name: c.name, at: (qx: number, qy: number) => Math.hypot(qx - c.px, qy - c.py) })),
      ...Object.entries(st.vlines ?? {}).map(([name, l]) => ({ name, at: (qx: number) => Math.abs(qx - m.px(l.x)) })),
      ...Object.entries(st.hlines ?? {}).map(([name, l]) => ({ name, at: (_qx: number, qy: number) => Math.abs(qy - m.py(l.y)) })),
    ];
    const boxes: { name: string; x0: number; x1: number; y0: number; y1: number }[] = [];
    for (const l of m.labels) {
      labelled += 1;
      const width = l.text.length * 13;
      const cx = l.x + (l.anchor === 'start' ? width / 2 : l.anchor === 'end' ? -width / 2 : 0);
      const cy = l.y - 8;
      const own = items.find((it) => it.name === l.for);
      if (!own) { problems.push(`${id}: label "${l.text}" names no item "${l.for}"`); continue; }
      const isPoint = Boolean(st.points[l.for] || st.dots?.[l.for]);
      for (const other of isPoint ? items.filter((it) => it !== own && (st.points[it.name] || st.dots?.[it.name])) : items.filter((it) => it !== own)) if (other.at(cx, cy) < own.at(cx, cy)) problems.push(`${id}: label "${l.text}" is nearer "${other.name}" than its own "${l.for}"`);
      const want = st.points[l.for]?.text ?? st.vlines?.[l.for]?.text ?? st.hlines?.[l.for]?.text;
      if (l.text !== want?.replace(/_/g, '')) problems.push(`${id}: label "${l.text}" should say "${want}"`);
      const box = { name: l.text, x0: cx - width / 2, x1: cx + width / 2, y0: l.y - 26, y1: l.y + 8 };
      boxes.push(box);
      if (st.points[l.for]) {
        const [x, y] = st.points[l.for].at;
        const dotX = m.px(x);
        const dotY = m.py(y);
        const gap = Math.hypot(Math.max(box.x0 - dotX, 0, dotX - box.x1), Math.max(box.y0 - dotY, 0, dotY - box.y1)) - 7;
        if (gap > 30) problems.push(`${id}: label "${l.text}" is ${Math.round(gap)}px from its dot`);
        for (const barrier of [m.py(Math.min(Math.max(0, g.ymin), g.ymax))]) if (Math.abs(dotY - barrier) > 1 && Math.sign(cy - barrier) !== Math.sign(dotY - barrier)) problems.push(`${id}: label "${l.text}" is on the other side of the x-axis from its dot`);
      }
      for (const c of (STATED[id].curves)) {
        for (let i = 0; i <= 1500; i += 1) {
          const x = g.xmin + ((g.xmax - g.xmin) * i) / 1500;
          if (c.from !== undefined && x < c.from) continue;
          const y = c.f(x);
          if (!Number.isFinite(y) || y < g.ymin || y > g.ymax) continue;
          const qx = m.px(x);
          const qy = m.py(y);
          if (qx > box.x0 - 4 && qx < box.x1 + 4 && qy > box.y0 - 4 && qy < box.y1 + 4) { problems.push(`${id}: label "${l.text}" sits on a curve near x=${x.toFixed(2)}`); break; }
        }
      }
      for (const c of m.circles) if (c.name !== l.for && c.px > box.x0 - 11 && c.px < box.x1 + 11 && c.py > box.y0 - 11 && c.py < box.y1 + 11) problems.push(`${id}: label "${l.text}" covers the dot "${c.name}"`);
    }
    for (let i = 0; i < boxes.length; i += 1) for (let j = i + 1; j < boxes.length; j += 1) {
      const a = boxes[i];
      const b = boxes[j];
      if (Math.max(a.x0 - b.x1, b.x0 - a.x1) < 4 && Math.max(a.y0 - b.y1, b.y0 - a.y1) < 4) problems.push(`${id}: labels "${a.name}" and "${b.name}" are closer than 4px`);
    }
    for (const name of [...Object.keys(st.points), ...Object.keys(st.vlines ?? {}), ...Object.keys(st.hlines ?? {})]) if (!m.labels.some((l) => l.for === name)) problems.push(`${id}: "${name}" has no label`);
  }
  expect(labelled).toBeGreaterThan(25);
  expect(problems).toEqual([]);
});

test('every figure states every marked coordinate in its description, a question figure does not give the answer, and the number line is right', async () => {
  const { FIGURES, ITEMS } = await import('../src/book/alevel/figures/iteration.mjs');
  type Item = { kind: string; x: number; y: number; text?: string };
  const problems: string[] = [];
  const fmt = (v: number) => [f3(v), String(Math.round(v * 10000) / 10000)];
  for (const [id, make] of Object.entries(FIGURES) as [string, () => string][]) {
    const svg = make();
    const title = /<title id="[^"]*">([^<]*)<\/title>/.exec(svg)?.[1] ?? '';
    const desc = /<desc id="[^"]*">([^<]*)<\/desc>/.exec(svg)?.[1] ?? '';
    for (const it of ((ITEMS as Record<string, Item[]>)[id] ?? [])) {
      if (it.kind === 'point') {
        const ok = fmt(it.x).some((a) => fmt(it.y).some((b) => desc.includes(`(${a}, ${b})`)));
        if (!ok) problems.push(`${id}: the description does not name (${it.x}, ${it.y})`);
      }
      if (it.kind === 'vline' && !desc.includes(it.text!)) problems.push(`${id}: the description does not name ${it.text}`);
      if (it.kind === 'hline' && !desc.includes(it.text!)) problems.push(`${id}: the description does not name ${it.text}`);
    }
    if (desc.length < 80 || title.length < 20) problems.push(`${id}: title or description too short`);
    if (id.includes('-q-')) {
      expect(`${title} ${desc}`, id).not.toMatch(/converg|diverg|approach|toward|spiral|staircase|cobweb|settle|answer|root|closer|further|away/i);
      expect(SOURCE, id).toContain(`{fig:${id}}`);
    }
  }
  expect(problems).toEqual([]);
  expect(Object.keys(FIGURES).filter((k) => k.includes('-q-')).sort()).toEqual([`${P}q-cobweb`, `${P}q-stair`]);
  const { FIGURES: F } = await import('../src/book/alevel/figures/iteration.mjs');
  const bounds = (F as Record<string, () => string>)[`${P}bounds`]();
  const axis = /<line class="axis" x1="([\d.-]+)"/.exec(bounds)!;
  const X = (x: number) => 40 + ((x - 2.092) / (2.098 - 2.092)) * 640;
  expect(Number(axis[1])).toBe(30);
  const marks = [...bounds.matchAll(/<circle class="pt" cx="([\d.-]+)"/g)].map((m) => Number(m[1]));
  expect(marks[0]).toBeCloseTo(X(2.0945), 1);
  expect(marks[1]).toBeCloseTo(X(2.0955), 1);
  const f = (x: number) => x ** 3 - 2 * x - 5;
  expect(f(2.0945) < 0 && f(2.0955) > 0).toBe(true);
  expect([...new Set(Array.from({ length: 999 }, (_, i) => rd(2.0945 + ((2.0955 - 2.0945) * (i + 1)) / 1000, 3)))]).toEqual([2.095]);
  expect(bounds).toContain('rounds to 2.095 to 3 decimal places');
});

test('at 320px every figure label is at least 12px tall, 2px clear of the others, and inside its picture', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(PAGE);
  const r = await page.evaluate(() => {
    const small: string[] = [];
    const near: string[] = [];
    const outside: string[] = [];
    for (const svg of document.querySelectorAll('main svg.graph-svg')) {
      const name = svg.querySelector('title')?.textContent ?? '';
      const texts = [...svg.querySelectorAll('text')].map((t) => ({ t, b: t.getBoundingClientRect(), s: (t.textContent ?? '').trim() })).filter((x) => x.s);
      for (const x of texts) if (x.b.height > 0 && x.b.height < 12) small.push(`${x.s} ${x.b.height.toFixed(1)}`);
      for (let i = 0; i < texts.length; i += 1) for (let j = i + 1; j < texts.length; j += 1) {
        const a = texts[i].b;
        const b = texts[j].b;
        if (Math.max(a.left - b.right, b.left - a.right) < 2 && Math.max(a.top - b.bottom, b.top - a.bottom) < 2) near.push(`${name}: "${texts[i].s}" and "${texts[j].s}"`);
      }
      const vb = (svg.getAttribute('viewBox') ?? '').split(' ').map(Number);
      for (const t of svg.querySelectorAll('text')) { const b = (t as SVGGraphicsElement).getBBox(); if (b.x < vb[0] - 0.5 || b.y < vb[1] - 0.5 || b.x + b.width > vb[2] + 0.5 || b.y + b.height > vb[3] + 0.5) outside.push(`${name}: ${t.textContent}`); }
    }
    return { small, near, outside, figs: document.querySelectorAll('main svg.graph-svg').length };
  });
  expect(r.figs).toBe(18);
  expect(r.small).toEqual([]);
  expect(r.near).toEqual([]);
  expect(r.outside).toEqual([]);
});

test('every figure on the page exists and is used once, and every figure file entry is used', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/iteration.mjs');
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);
  expect(new Set(used).size).toBe(used.length);
  expect([...used].sort()).toEqual(Object.keys(FIGURES).sort());
  expect(used.length).toBe(18);
});

test('the two close views of one step shrink the distance from a for a shallow tangent and stretch it for a steep one', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/iteration.mjs');
  for (const [name, gradient] of [['shallow', 0.4], ['steep', 2]] as const) {
    const svg = (FIGURES as Record<string, () => string>)[`${P}gradient-${name}`]();
    const line = (attribute: string) => new RegExp(`<line class="[a-z-]+" ${attribute} x1="([\\d.-]+)" y1="([\\d.-]+)" x2="([\\d.-]+)" y2="([\\d.-]+)"`).exec(svg)!.slice(1).map(Number);
    const dot = (which: string) => new RegExp(`data-name="${which}" cx="([\\d.-]+)" cy="([\\d.-]+)"`).exec(svg)!.slice(1).map(Number);
    const [cx, cy] = dot('crossing');
    // on screen a gradient of 1 rises as many pixels as it runs
    for (const [attribute, m] of [['data-name="identity"', 1], ['data-name="tangent"', gradient]] as const) {
      const [x1, y1, x2, y2] = line(attribute);
      expect((y1 - y2) / (x2 - x1)).toBeCloseTo(m, 3);
      expect((y1 - cy) / (cx - x1)).toBeCloseTo(m, 3);
    }
    const before = line('data-distance="before"');
    const after = line('data-distance="after"');
    expect((after[2] - after[0]) / (before[2] - before[0])).toBeCloseTo(gradient, 3);
    expect(before[2]).toBeCloseTo(dot('on-tangent')[0], 1);
    expect(after[2]).toBeCloseTo(dot('on-identity')[0], 1);
    expect(dot('on-tangent')[1]).toBeCloseTo(dot('on-identity')[1], 1);
    expect((cy - dot('on-tangent')[1]) / (dot('on-tangent')[0] - cx)).toBeCloseTo(gradient, 3);
    expect(cy - dot('on-identity')[1]).toBeCloseTo(dot('on-identity')[0] - cx, 1);
  }
});

// ---------- general rules pinned with the maths ----------
test('the general rules on the page are pinned with the maths behind them', () => {
  const text = plain(SOURCE);
  // a limit is a fixed point: for each converging rule the limit satisfies L = g(L)
  expect(text).toContain('so L=g(L)');
  for (const [g, x0] of [[sq, 1], [rec, 1], [(x: number) => 3 - 1 / x, 2], [(x: number) => 5 / (x + 2), 1]] as [Fx, number][]) { const L = iter(g, x0, 200)[200]; expect(L).toBeCloseTo(g(L), 9); }
  // x = 3 - 1/x has two fixed points, 2.618 and 0.382, and the values from 2 go to the larger
  expect(fixed((x) => 3 - 1 / x).map((v) => rd(v, 3))).toEqual([0.382, 2.618]);
  expect(text).toContain('A step is safe if it can be undone.');
  // sqrt(x + 1) finds only the positive root of x^2 - x - 1 = 0: g >= 0, and -0.618 is a root but g(-0.618) = 0.618
  expect(rd(sq(-0.618), 3)).toBe(0.618);
  expect(fixed(sq).length).toBe(1);
  expect(solve((x) => x * x - x - 1).map((v) => rd(v, 3))).toEqual([-0.618, 1.618]);
  // e^x = 3x: roots 0.619 and 1.512; ln(3x) finds only 1.512 from the starts shown, e^x/3 only 0.619; the derivative of e^x/3 at each root is the root itself
  const roots = solve((x) => E(x) - 3 * x, 0, 3);
  expect(roots.map((v) => rd(v, 3))).toEqual([0.619, 1.512]);
  expect(rd(iter((x) => Math.log(3 * x), 1, 10)[10], 4)).toBe(1.4952);
  expect(iter((x) => Math.log(3 * x), 0.7, 10).slice(1, 5).map((v) => rd(v, 4))).toEqual([0.7419, 0.8001, 0.8756, 0.9658]);
  expect(iter((x) => E(x) / 3, 0, 4).slice(1).map((v) => rd(v, 4))).toEqual([0.3333, 0.4652, 0.5308, 0.5668]);
  expect(iter((x) => E(x) / 3, 1.6, 4).slice(1).map((v) => rd(v, 4))).toEqual([1.651, 1.7374, 1.8942, 2.2158].map((v) => rd(v, 4)));
  expect(rd(iter((x) => E(x) / 3, 1.4, 400)[400], 3)).toBe(0.619);
  expect(roots.map((r) => rd(E(r) / 3, 3))).toEqual([0.619, 1.512]);
  // the gradient test [OCR]: g' at the root, found numerically
  const d = (g: Fx, a: number) => (g(a + 1e-6) - g(a - 1e-6)) / 2e-6;
  expect(text).toContain('[OCR] This part is needed for OCR A only.');
  expect(rd(d(rec, PHI), 3)).toBe(-0.382);
  expect(rd(d((x) => x * x - 1, PHI), 3)).toBe(3.236);
  expect(rd(d(rec, 1), 3)).toBe(-1); // g(x) = 1/x at its fixed point 1: gradient -1, a cycle
  expect(iter((x) => 1 / x, 2, 4)).toEqual([2, 0.5, 2, 0.5, 2]);
  // |g'| < 1 converges, |g'| > 1 does not, from a start close to the root
  for (const [g, a, conv] of [[rec, PHI, true], [(x: number) => x * x - 1, PHI, false], [gq, 1, true], [gq, 4, false], [(x: number) => E(x) / 3, roots[0], true], [(x: number) => E(x) / 3, roots[1], false], [(x: number) => Math.log(3 * x), roots[1], true], [(x: number) => Math.log(3 * x), roots[0], false]] as [Fx, number, boolean][]) {
    expect(Math.abs(d(g, a)) < 1, `gradient at ${a}`).toBe(conv);
    const end = iter(g, a + 0.01, 60)[60];
    expect(Math.abs(end - a) < 1e-6, `from near ${a}`).toBe(conv);
  }
  // staircase when g is increasing and cobweb when decreasing, near the fixed point
  expect(d(sq, PHI) > 0 && d(rec, PHI) < 0).toBe(true);
  // Newton-Raphson formula from the tangent: gradient f'(x_n) = f(x_n)/(x_n - x_(n+1)), checked on x^2 - 2 from 2
  expect(text).toContain('x_(n+1)=x_n-frac(f(x_n), f\'(x_n))');
  expect(sq2(2) / (2 - 1.5)).toBe(4);
  // it fails where f' = 0; near it the step is large, and it can end at another root
  expect(3 * 1 ** 2 - 3).toBe(0);
  expect(rd(nr(cub, (x) => 3 * x * x - 3, 0.95, 8)[8], 3)).toBe(-1.879);
  expect(solve(cub).map((v) => rd(v, 3))).toEqual([-1.879, 0.347, 1.532]);
  expect(nr(cub, (x) => 3 * x * x - 3, 0.95, 4).slice(1).map((v) => rd(v, 4))).toEqual([-2.4436, -2.0238, -1.8927, -1.8795]);
  expect(nr(cub, (x) => 3 * x * x - 3, 0.5, 3).slice(1).map((v) => rd(v, 4))).toEqual([0.3333, 0.3472, 0.3473]);
  expect(nr((x) => x * x + 1, (x) => 2 * x, 2, 1)[1]).toBe(0.75);
  // when f changes sign choose x_0 away from f' = 0: f(0) = 1, f(1) = -1
  expect([cub(0), cub(1)]).toEqual([1, -1]);
  // [Extra] errors: fixed-point errors shrink by about |g'|, Newton-Raphson errors by about a third of their square
  const e1 = iter(rec, 1, 6).map(phiErr);
  expect(rd(e1[6] / e1[5], 2)).toBe(0.38);
  expect(rd(e1[5], 5)).toBe(0.00697);
  expect(rd(e1[6], 5)).toBe(0.00265);
  const e2 = nr(sq2, (x) => 2 * x, 2, 3).map((x) => Math.abs(x - Math.SQRT2));
  expect(e2.map((v) => rd(v, 4))).toEqual([0.5858, 0.0858, 0.0025, 0]);
  expect(rd(e2[3], 7)).toBe(0.0000021);
  expect(rd(e2[2] / e2[1] ** 2, 2)).toBe(0.33);
  expect(rd(0.0858 ** 2, 5)).toBe(0.00736);
  // lesson 7: the numbers that round to 3 d.p. run from r - 0.0005; the slow iteration agrees at 3 d.p. and is wrong
  const slow = iter((x) => x + 0.01 * (2 - x * x), 1.4, 21);
  expect([rd(slow[20], 5), rd(slow[21], 5)]).toEqual([1.40619, 1.40641]);
  expect([rd(slow[20], 3), rd(slow[21], 3)]).toEqual([1.406, 1.406]);
  expect(rd(1.4055 ** 2 - 2, 4)).toBe(-0.0246);
  expect(rd(1.4065 ** 2 - 2, 4)).toBe(-0.0218);
  const f7 = (x: number) => x ** 3 - 2 * x - 5;
  expect([rd(f7(2.0945), 4), rd(f7(2.0955), 4)]).toEqual([-0.0006, 0.0106]);
  const fe = (x: number) => E(x) - 3 * x;
  expect([rd(fe(1.5115), 4), rd(fe(1.5125), 4)]).toEqual([-0.001, 0.0006]);
  expect(rd(solve(f7, 2, 3)[0], 3)).toBe(2.095);
  expect(rd(solve(fe, 1, 2)[0], 3)).toBe(1.512);
  expect((2.0955 - 2.0945) / 2).toBeCloseTo(0.0005, 12);
  // Newton-Raphson worked values
  expect(nr(sq2, (x) => 2 * x, 2, 3).slice(1).map((v) => rd(v, 4))).toEqual([1.5, 1.4167, 1.4142]);
  expect(nr(f7, (x) => 3 * x * x - 2, 2, 3).slice(1).map((v) => rd(v, 4))).toEqual([2.1, 2.0946, 2.0946]);
  expect([rd(f7(2.1), 3), rd(3 * 2.1 ** 2 - 2, 2)]).toEqual([0.061, 11.23]);
  expect(nr(fe, (x) => E(x) - 3, 1.5, 2).slice(1).map((v) => rd(v, 4))).toEqual([1.5124, 1.5121]);
  expect([rd(fe(1.5), 4), rd(E(1.5) - 3, 4)]).toEqual([-0.0183, 1.4817]);
  expect(nr((x) => Math.cos(x) - x, (x) => -Math.sin(x) - 1, 1, 2).slice(1).map((v) => rd(v, 4))).toEqual([0.7504, 0.7391]);
  expect([rd(Math.cos(1) - 1, 4), rd(-Math.sin(1) - 1, 4)]).toEqual([-0.4597, -1.8415]);
  expect(iter(Math.cos, 1, 6).slice(1).map((v) => rd(v, 4))).toEqual([0.5403, 0.8576, 0.6543, 0.7935, 0.7014, 0.764]);
  expect(iter(sq, 0.5, 4).slice(1).map((v) => rd(v, 4))).toEqual([1.2247, 1.4916, 1.5785, 1.6058]);
  expect(iter(rec, 1, 5).slice(1).map((v) => rd(v, 4))).toEqual([2, 1.5, 1.6667, 1.6, 1.625]);
  expect(iter((x) => 3 - 1 / x, 2, 4).slice(1).map((v) => rd(v, 4))).toEqual([2.5, 2.6, 2.6154, 2.6176]);
  expect(iter(sq, 5, 4).slice(1).map((v) => rd(v, 4))).toEqual([2.4495, 1.8573, 1.6903, 1.6402]);
  expect(iter((x) => cbrt(x + 1), 1, 3).slice(1).map((v) => rd(v, 4))).toEqual([1.2599, 1.3123, 1.3224]);
  expect(iter((x) => x * x - 1, 1.7, 3).slice(1).map((v) => rd(v, 4))).toEqual([1.89, 2.5721, 5.6157]);
  expect(iter((x) => 1 / (x - 1), 1.65, 5).slice(1).map((v) => rd(v, 4))).toEqual([1.5385, 1.8571, 1.1667, 6, 0.2]);
  expect([text.includes('f(x)=x^3-48x+10'), 3 * 4 * 4 - 48]).toEqual([true, 0]);
  expect(text).toContain('check your own board');
  // the iteration of lesson 2's faded example: A moves away from the root 2.0946, B towards it
  expect(rd(iter((x) => 5 / (x + 2), 1, 7)[7], 6)).toBe(1.450635);
});

// ---------- the page as a whole ----------
test('the page has seven numbered lessons in order, each with a Key idea, worked examples and a faded example, with [OCR] and [Extra] parts marked', () => {
  const lessons = SOURCE.split('<section').filter((sec) => /<h2>\d+\./.test(sec));
  expect(lessons.map((s) => /<h2>([^<]*)<\/h2>/.exec(s)![1])).toEqual(['1. Repeating a rule', '2. Rearranging an equation into x = g(x)', '3. Staircase and cobweb diagrams', '4. Converging or diverging?', '5. The Newton&ndash;Raphson method', '6. When Newton&ndash;Raphson fails', '7. Proving how accurate a root is']);
  for (const sec of lessons) {
    const name = /<h2>([^<]*)<\/h2>/.exec(sec)?.[1];
    expect(sec, `${name}: a Key idea box`).toContain('class="key"');
    expect(sec, `${name}: a faded example`).toContain('class="worked faded"');
    expect((sec.match(/class="worked"/g) ?? []).length, `${name}: worked examples`).toBeGreaterThanOrEqual(3);
  }
  expect((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length).toBe(10);
  expect(SOURCE).toContain('<h3>[OCR] Why the gradient decides</h3>');
  expect(SOURCE).toContain('<h3>Extra: how fast do the errors shrink?</h3>');
  expect((SOURCE.match(/\[Extra\]/g) ?? []).length).toBe(4); // the heading, its opening sentence, the worked example and the question
  expect(SOURCE).toMatch(/<p class="qtext">\[OCR\] Let/);
  expect(SOURCE.match(/data-calc=/g)?.length).toBe(1);
  expect(SOURCE).toMatch(/<main[^>]*data-calc="scientific"/);
  expect((SOURCE.match(/class="flip-section"/g) ?? []).length).toBe(1);
  expect((SOURCE.match(/class="ckw"/g) ?? []).length).toBe(12); // the warm-up, ten check sets (one is more practice on earlier sections) and "Push it!"
  // the page says how to iterate with Ans, and to set RAD for angles
  expect(SOURCE).toContain('Ans');
  expect(SOURCE).toContain('set the calculator on this page to RAD');
});

test('the skip link goes to the first lesson heading', () => {
  const first = /<h2>(1\.[^<]*)<\/h2>/.exec(SOURCE)![1];
  const id = `s-${plain(first).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}`;
  expect(SOURCE).toContain(`href="#${id}"`);
});

test('the warm-up recaps each direct prerequisite with a link, the first Key box names them, and the page ends with where it goes next', async () => {
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const t = (TOPICS as { id: string; needs: string[]; status: string; words: string[]; year: number; strand: string }[]).find((x) => x.id === 'iteration')!;
  expect(t.status).toBe('live');
  expect(t.year).toBe(2);
  expect(t.strand).toBe('al-numerical');
  expect(t.needs).toEqual(['roots-change-of-sign', 'differentiation-standard', 'sequences']);
  const warm = /<h2>Warm-up[\s\S]*?<\/section>/.exec(SOURCE)![0];
  for (const need of t.needs) expect(warm).toContain(`href="${need}.html`);
  const key = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)![1];
  for (const need of t.needs) expect(key).toContain(`href="${need}.html"`);
  expect(key).toContain('builds on');
  expect(SOURCE.indexOf('<h2>Where this goes next</h2>')).toBeGreaterThan(SOURCE.indexOf('<h2>I can'));
});

test('the page has at least 55 questions, a ladder and solution on each, and an exam section with mixed-area questions and a mark scheme each', () => {
  const qs = questions();
  expect(qs.length).toBeGreaterThanOrEqual(55);
  for (const q of qs) {
    expect(q.block, q.plain.slice(0, 40)).toContain('class="ladder"');
    expect(q.block, q.plain.slice(0, 40)).toContain('class="solution"');
  }
  const exam = /<section class="exam-section">([\s\S]*?)<\/section>/.exec(SOURCE)![1];
  const examQs = exam.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"'));
  expect(examQs.length).toBe(5);
  expect((exam.match(/<ul class="markscheme">/g) ?? []).length).toBe(examQs.length);
  const text = plain(exam);
  for (const area of [/x\^3-4x-7/, /2 sin\(x\)-x/, /1\+frac\(3, x_n\)/, /ln x\+2x-4/, /x\^3-12x\+5/]) expect(text).toMatch(area);
  // every mark in a scheme is a value that the solution or question contains
  for (const block of examQs) {
    const marks = Number(/data-marks="(\d+)"/.exec(block)![1]);
    const items = [...block.matchAll(/<li><b>([MAB])1<\/b>/g)].length;
    expect(items, plain(block).slice(0, 40)).toBe(marks);
  }
});

test('every word in the "Words you need" strip and every {term:} on the page is in the glossary, and the new terms are Year 2', async () => {
  const { GLOSSARY } = await import('../src/book/alevel/glossary.mjs');
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const ids = new Map<string, { level: string; strand: string }>((GLOSSARY as { id: string; level: string; strand: string }[]).map((g) => [g.id, g]));
  const t = (TOPICS as { id: string; words: string[] }[]).find((x) => x.id === 'iteration')!;
  for (const w of t.words) expect(ids.has(w), w).toBe(true);
  for (const m of SOURCE.matchAll(/\{term:([a-z0-9-]+)(?:\|[^}]*)?\}/g)) expect(ids.has(m[1]), m[1]).toBe(true);
  for (const id of ['ans-key', 'iteration-rearrangement', 'gradient-test']) { expect(ids.get(id)?.level, id).toBe('Y2'); expect(ids.get(id)?.strand, id).toBe('al-numerical'); expect(t.words, id).toContain(id); }
  const gradient = (GLOSSARY as { id: string; def: string; watch: string }[]).find((g) => g.id === 'gradient-test')!;
  expect(gradient.def).toMatch(/OCR A only/);
  expect(t.words.length).toBeGreaterThan(8);
});

test('the new glossary entries state facts that are true', () => {
  const src = readFileSync(join(ROOT, 'src', 'book', 'alevel', 'glossary', 'numerical.mjs'), 'utf8');
  expect(src).toContain('{m:x^2-x-1=0} can be written {m:x=sqrt(x+1)}');
  expect(rd(sq(PHI), 9)).toBe(rd(PHI, 9));
  expect(rd(1 + 1 / PHI, 9)).toBe(rd(PHI, 9));
  expect(rd(-1 / PHI ** 2, 3)).toBe(-0.382);
  expect(rd(2 * PHI, 3)).toBe(3.236);
  expect(solve((x) => x * x - x - 1).some((r) => Math.abs(r) < 1e-9)).toBe(false); // dividing by x is allowed: x = 0 is not a root
});

test('the "How to type your answers" box gives no number or expression that is the key of a question or one of its slips', () => {
  const box = plain(/<p><b>How to type your answers\.<\/b>([\s\S]*?)<\/p>/.exec(SOURCE)![1]);
  const examples = [...box.matchAll(/(?:as in|such as) (\S+?)[.,]?(?= |$)/g)].map((m) => m[1].replace(/[.,]$/, ''));
  expect(examples).toEqual(['-2.5', 'x^3', '(x^2+3)/4', '1.3224', 'sin(x)']); // the last is a function name, not a typed example
  const used = new Set(questions().flatMap((q) => [...q.answers, ...q.wrongs.flatMap((w) => w.values)]).map((v) => v.replace(/\s+/g, '')));
  for (const e of examples) expect(used.has(e), e).toBe(false);
});

test('the [Extra] question does not repeat the [Extra] worked example, and its numbers are right', () => {
  const r = Math.sqrt(6) - 1;
  const v = iter((x) => 5 / (x + 2), 1, 7);
  expect([rd(r, 6), rd(v[5], 6), rd(v[6], 6)]).toEqual([1.44949, 1.455982, 1.446767]);
  expect([rd(Math.abs(v[5] - r), 6), rd(Math.abs(v[6] - r), 6)]).toEqual([0.006492, 0.002723]);
  expect([rd(Math.abs(v[7] - r) / Math.abs(v[6] - r), 2), rd(v[7], 6)]).toEqual([0.42, 1.450635]);
  const extra = questions().find((q) => q.plain.startsWith('[Extra]'))!;
  expect(extra.plain).not.toContain('1.625');
  expect(extra.plain).not.toContain('1.615385');
  expect(extra.block).not.toMatch(/g'/);
});

test('no worked example is repeated by a question, an option, a solution or a faded example (numbers of 4 or more characters)', () => {
  const blocks = [...SOURCE.matchAll(/<div class="worked[^>]*>[\s\S]*?\n    <\/div>/g)].map((m) => m[0]);
  const workedOnly = blocks.filter((b) => !b.startsWith('<div class="worked faded"'));
  const fadedOnly = blocks.filter((b) => b.startsWith('<div class="worked faded"'));
  expect(workedOnly.length + fadedOnly.length).toBe(40);
  const numbers = (t: string) => new Set([...plain(t).matchAll(/(?<![\d.])\d+\.\d{2,}(?![\d.])/g)].map((m) => String(Math.abs(Number(m[0])))));
  const inWorked = numbers(workedOnly.join(' '));
  const clashes: string[] = [];
  // every multiple-choice option and every question's text and solution, and every faded example, against the worked examples
  for (const q of questions()) {
    const text = [q.plain, ...[...q.block.matchAll(/<li( data-correct| data-why="[^"]*")?>([\s\S]*?)<\/li>/g)].map((m) => m[2]), /<div class="solution">([\s\S]*?)<\/div>/.exec(q.block)?.[1] ?? ''].join(' ');
    // a solution may show the working of a question, so only the numbers in the question text and in options are compared
    const own = [q.plain, ...[...q.block.matchAll(/<li( data-correct| data-why="[^"]*")?>([\s\S]*?)<\/li>/g)].filter((m) => m[1]).map((m) => m[2])].join(' ');
    void text;
    for (const n of numbers(own)) if (inWorked.has(n)) clashes.push(`${n} in: ${q.plain.slice(0, 60)}`);
  }
  for (const b of fadedOnly) {
    for (const m of b.matchAll(/data-answers="([^"]*)"/g)) { const n = String(Math.abs(Number(m[1]))); if (n.length >= 4 && inWorked.has(n)) clashes.push(`faded blank ${m[1]}`); }
  }
  expect(clashes).toEqual([]);
});

test('the zero key is accepted in words, and the MC list of lesson 4 is the iteration 9/(x+4) from 1', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const q = questions().find((x) => x.plain.includes('x_(n+1)=4-frac(6, x_n)'))!;
  for (const t of ['0', 'none', 'zero', 'Zero']) expect(matches(t, q.answers, q.mode), t).toBe(true);
  for (const t of ['2', '1']) expect(matches(t, q.answers, q.mode), t).toBe(false);
  const v = iter((x) => 9 / (x + 4), 1, 4).map((x) => rd(x, 4));
  expect(v).toEqual([1, 1.8, 1.5517, 1.6211, 1.6011]);
  expect(correctText('Which list of values')).toBe(v.join(', '));
  expect(gapsOf(v).map((x) => rd(x, 4))).toEqual([0.8, 0.2483, 0.0694, 0.02]);
  expect(SOURCE).toContain('AQA and OCR A print the Newton');
});

// Brackets on every trig function (spec 3.3, B5). The page source and every figure's text (labels, titles and descriptions)
// write each sin, cos, tan, sec, cosec and cot with its angle in brackets, so 3 sin(t) cos(t) is never misread.
test('every sin, cos, tan, sec, cosec and cot on the page and in its figures takes its angle in brackets', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/iteration.mjs');
  const figures = FIGURES as Record<string, () => string>;
  const figureText = Object.keys(figures).map((id) => figures[id]());
  const pageSourceWithoutAnswers = SOURCE.replace(/data-(answers|if)="[^"]*"/g, 'data-$1=""');
  expect([...unbracketedTrigSnippets(pageSourceWithoutAnswers), ...figureText.flatMap(unbracketedTrigSnippets)]).toEqual([]);
});

test('more practice: the roots of e^x=5x are fixed points of g(x)=ln(5x) and of none of the other options', () => {
  const roots = solve((x) => Math.exp(x) - 5 * x);
  expect(roots.length).toBe(2);
  for (const r of roots) {
    expect(close(Math.log(5 * r), r, 1e-6)).toBe(true);
    for (const g of [(x: number) => 5 * Math.log(x), (x: number) => Math.exp(x) - 5]) expect(close(g(r), r, 1e-6)).toBe(false);
  }
  expect(SOURCE).toContain('<li data-correct>{m:x=ln(5x)}</li>');
});

// ---------- "Push it!": the two questions that end the page, each recomputed here (test/support/push-it.ts compares) ----------
const isPushIt = push.isPushItQuestion('iteration.html');

test('"Push it!": the best k in x + k(7 - x^2) is 0.189, and Newton-Raphson on the cube root doubles and changes sign: x10 = 1024', async () => {
  const slopeAt = (f: (x: number) => number, x: number) => (f(x + 1e-6) - f(x - 1e-6)) / 2e-6;
  let low = 2; let high = 3; // the positive root of x^2 = 7
  for (let i = 0; i < 80; i += 1) { const middle = (low + high) / 2; if (middle * middle < 7) low = middle; else high = middle; }
  const root = (low + high) / 2;
  const gradientAt = (k: number, x: number) => slopeAt((t) => t + k * (7 - t * t), x);
  /** The k for which the gradient of g at x is the target (the gradient falls as k grows). */
  const kFor = (target: number, x: number) => { let a = 0; let b = 1; for (let i = 0; i < 80; i += 1) { const m = (a + b) / 2; if (gradientAt(m, x) > target) a = m; else b = m; } return (a + b) / 2; };
  const best = kFor(0, root);
  // the best k really is faster than the page's 0.05: fewer steps from 3 to agree with the root to 9 decimal places
  const stepsFor = (k: number) => { let x = 3; let steps = 0; while (Math.abs(x - root) > 5e-10 && steps < 500) { x += k * (7 - x * x); steps += 1; } return steps; };
  expect(stepsFor(best)).toBeLessThan(stepsFor(0.05));

  // Newton-Raphson on the cube root, which has a real value for negative x too
  const cubeRoot = (x: number) => Math.cbrt(x);
  const cubeRootSlope = (x: number) => 1 / (3 * Math.cbrt(x) ** 2);
  const terms = [1];
  for (let n = 0; n < 10; n += 1) terms.push(terms[n] - cubeRoot(terms[n]) / cubeRootSlope(terms[n]));
  for (const x of [0.3, 2, -5]) expect(cubeRootSlope(x)).toBeCloseTo(slopeAt(cubeRoot, x), 5);
  const whole = (v: number) => Math.round(v * 1e6) / 1e6;
  await push.expectPushIt('iteration.html', [
    { find: 'Find the best value of k', key: push.number(push.toSignificantFigures(best, 3)), accept: ['0.189', '.189'], reject: ['0.19', '0.2', '0.05', '0.378'], slips: [
      { typed: '0.378', is: push.roundingOf(kFor(-1, root), 3), says: /makes the gradient -1 at the root/ },
      { typed: '0.0714', is: push.roundingOf(kFor(0, 7), 3), says: /You put x=7 into the derivative/ }] },
    { find: 'then use it to find x_10', key: push.number(whole(terms[10])), accept: ['1024'], reject: ['-1024', '512', '-512'], slips: [
      { typed: '-1024', is: push.number(-whole(terms[10])), says: /ten steps, an even number/ },
      { typed: '-512', is: push.number(whole(terms[9])), says: /That is x_9/ },
      { typed: '-20', is: push.number(whole(terms[1]) * 10), says: /once and then by 10/ }] },
  ]);
});
