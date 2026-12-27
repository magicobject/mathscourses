import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { plainExpect } from './support/plain-expect';
import * as push from './support/push-it';

// Checks for the Modulus page that a general test cannot make:
//   - every typed key is RECOMPUTED here from the question's own numbers (an equation by scanning for the places where the two sides
//     meet, an inequality by testing every value on a fine grid, a range by scanning the outputs, an inverse by composing it with the
//     function, a composite by putting one function inside the other, a pair a and b by trying every pair);
//   - every wrong-answer value is recomputed from the slip its message names, and the message is checked for that slip;
//   - every multiple-choice key is decided from the function, never from the option's wording;
//   - every blank in a "Now you finish it" box is recomputed;
//   - students' usual typings go through the real answer checker (public/js/book-answer.mjs);
//   - every curve is read back from the SVG and compared with the function the page says it is, every marked point is on its curve,
//     every number line is read back from its ticks, dots, shading and brackets;
//   - every label says its own point's coordinates and sits nearest its own item, no label sits on a curve, labels keep 4px apart,
//     and no SVG text leaves its picture;
//   - the general-rule sentences on the page are pinned with the maths behind them.
const ROOT = join(__dirname, '..');
const SOURCE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'modulus.html'), 'utf8');
const A = Math.abs;

const close = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const typedList = (xs: number[]) => [...xs].sort((a, b) => a - b).map((v) => String(v + 0)).join(' or ');

/** The real solutions of f(x) = 0 on [lo, hi], by scanning for a sign change (a pole is not a solution). */
function solve(f: (x: number) => number, lo = -30, hi = 30): number[] {
  const out: number[] = [];
  const step = 0.001;
  let prev = f(lo);
  let prevX = lo;
  for (let i = 1; i <= Math.round((hi - lo) / step); i += 1) {
    const x = Math.round((lo + i * step) * 1e6) / 1e6;
    const y = f(x);
    if (Number.isFinite(y) && Math.abs(y) < 1e-9) out.push(x);
    else if (Number.isFinite(y) && Number.isFinite(prev) && Math.sign(y) !== Math.sign(prev) && Math.abs(prev) > 1e-9) {
      let a = prevX;
      let b = x;
      for (let k = 0; k < 60; k += 1) { const m = (a + b) / 2; if (Math.sign(f(m)) === Math.sign(f(a))) a = m; else b = m; }
      if (Math.abs(f((a + b) / 2)) < 1e-6) out.push(Math.round(((a + b) / 2) * 1e6) / 1e6);
    }
    prev = y;
    prevX = x;
  }
  return [...new Set(out)].sort((p, q) => p - q);
}

// ---------- reading the page's questions ----------
const ENTITIES: Record<string, string> = {
  lt: '<', gt: '>', amp: '&', quot: '"', minus: '-', ldquo: '"', rdquo: '"', rsquo: "'", nbsp: ' ', times: '*', sup2: '\u00b2', sup3: '\u00b3', sup1: '\u00b9', hellip: '...', middot: '.',
  le: '\u2264', ge: '\u2265', ne: '\u2260', radic: '\u221a', pi: '\u03c0', plusmn: '+-', pound: '\u00a3', divide: '/',
};
const decode = (t: string) => t.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&([a-z0-9]+);/gi, (m, n) => ENTITIES[n] ?? m);
// a < or > inside {m:...} is a sign, not a tag: turn it into an entity before the tags are taken out
const plain = (h: string) => decode(h.replace(/\{m:([^}]*)\}/g, (_, m: string) => `{m:${m.replace(/</g, '&lt;').replace(/>/g, '&gt;')}}`).replace(/<[^>]+>/g, '').replace(/\{term:[^|}]*\|([^}]*)\}/g, '$1').replace(/\{term:([^}]*)\}/g, '$1').replace(/\{m:/g, '').replace(/\}/g, '')).replace(/\s+/g, ' ').trim();

/** A typed answer as a function of one variable: an expression such as (x+3)/4, 5-x or -(x-5). */
function algv(t: string, v = 'x'): (x: number) => number {
  let s = decode(t).replace(/\s+/g, '').replace(/\u2212/g, '-').replace(/^[a-z]{1,2}(?:\(x\))?=/, '');
  s = s.replace(new RegExp(v, 'g'), 'x');
  s = s.replace(/(\([^()]*\)|[\d.]+|x)\^(\d+)/g, 'Math.pow($1,$2)').replace(/(\d|\))(?=[xM(])/g, '$1*').replace(/x(?=[xM(\d])/g, 'x*');
  return new Function('x', `return (${s});`) as (x: number) => number;
}
const numbersIn = (t: string) => t.replace(/\band\b|\bor\b|[(),]/g, ' ').trim().split(/\s+/).filter(Boolean).map((p) => { const m = /^(-?[\d.]+)\/([\d.]+)$/.exec(p); return m ? Number(m[1]) / Number(m[2]) : Number(p); });
/** Whether two typed numbers, lists ("-1 or 2") or pairs ("2,5") have the same value. */
function sameValue(x: string, y: string, tol = 1e-9): boolean {
  const lists = [x, y].map((t) => /\bor\b/.test(t));
  if (lists[0] !== lists[1]) return false;
  const a = numbersIn(x);
  const b = numbersIn(y);
  if (lists[0]) { a.sort((p, q) => p - q); b.sort((p, q) => p - q); }
  return a.length === b.length && a.every((v, i) => close(v, b[i], tol));
}

type Wrong = { values: string[]; text: string; claimed: boolean };
type Question = { plain: string; mode: string; answers: string[]; wrongs: Wrong[]; block: string; type: string };
function questions(): Question[] {
  return SOURCE.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"')).map((block) => {
    const attrs = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
    const answers = decode(/data-answers="([^"]*)"/.exec(attrs)?.[1] ?? '').split(';').map((x) => x.trim()).filter(Boolean);
    const wrongList = /<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '';
    const wrongs = [...wrongList.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ values: decode(m[1]).split(';').map((x) => x.trim()).filter(Boolean), text: m[2], claimed: false }));
    return { plain: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''), mode: /data-mode="([^"]*)"/.exec(attrs)?.[1] ?? 'value', answers, wrongs, block, type: /data-type="([^"]*)"/.exec(attrs)?.[1] ?? 'typed' };
  });
}

// ---------- the rules every question uses, written here from the maths ----------
type Pt = [number, number];
const pt = ([x, y]: Pt) => `${x + 0},${y + 0}`;
/** Where the point (p, q) of y = f(x) goes on y = a f(x) (a stretch or reflection in the x-axis). */
const img = ([p, q]: Pt, { a = 1 }: { a?: number } = {}): Pt => [p, a * q];

// ---------- sets of numbers, recomputed by scanning ----------
const GRID = Array.from({ length: 6001 }, (_, i) => Math.round((-30 + i * 0.01) * 100) / 100);
const norm = (t: string) => decode(t).replace(/\s+/g, '').replace(/\u2212/g, '-').replace(/\u2264/g, '<=').replace(/\u2265/g, '>=').replace(/\u2260/g, '!=');
/** A typed set ("x>=5", "x<=-5 or x>=1", "-1<x<5", "1<=g(x)<=7", "f(x)>3") as a yes/no function of the number. */
function setPred(typed: string): (v: number) => boolean {
  const segs = decode(typed).split(/\bor\b/).map(norm).map((seg) => {
    const toks = seg.split(/(<=|>=|!=|<|>)/);
    const val = (tok: string, v: number) => (/^-?[\d.]+$/.test(tok) ? Number(tok) : v);
    const cmp = (op: string, a: number, b: number) => (op === '<=' ? a <= b : op === '>=' ? a >= b : op === '<' ? a < b : op === '>' ? a > b : a !== b);
    if (toks.length === 3) return (v: number) => cmp(toks[1], val(toks[0], v), val(toks[2], v));
    if (toks.length === 5) return (v: number) => cmp(toks[1], val(toks[0], v), val(toks[2], v)) && cmp(toks[3], val(toks[2], v), val(toks[4], v));
    throw new Error(`cannot read the set "${typed}"`);
  });
  return (v) => segs.some((s) => s(v));
}
const samePred = (a: (v: number) => boolean, b: (v: number) => boolean) => GRID.every((v) => a(v) === b(v));
/** A set of x written the way the page writes it, found by scanning: x<5, -1<x<5, x<=-5 or x>=1, -2<x<-1 or 3<x<6. */
function setString(pred: (v: number) => boolean, name = 'x'): string {
  const runs: [number, number][] = [];
  let start: number | null = null;
  GRID.forEach((x, i) => {
    const on = pred(x);
    if (on && start === null) start = x;
    if (start !== null && (!on || i === GRID.length - 1)) { runs.push([start, on ? x : GRID[i - 1]]); start = null; }
  });
  // where the set really ends: bisect between a value inside it and its neighbour outside, then ask whether the end itself is in
  const edge = (inside: number, outside: number) => {
    let lo = inside;
    let hi = outside;
    for (let k = 0; k < 60; k += 1) { const m = (lo + hi) / 2; if (pred(m)) lo = m; else hi = m; }
    const e = Math.round(lo * 1e6) / 1e6;
    return { e: e + 0, inc: pred(e) };
  };
  return runs.map(([s, t]) => {
    const lower = s === GRID[0] ? null : edge(s, s - 0.01);
    const upper = t === GRID[GRID.length - 1] ? null : edge(t, t + 0.01);
    if (!lower && upper) return `${name}${upper.inc ? '<=' : '<'}${upper.e}`;
    if (lower && !upper) return `${name}${lower.inc ? '>=' : '>'}${lower.e}`;
    if (lower && upper) return `${lower.e}${lower.inc ? '<=' : '<'}${name}${upper.inc ? '<=' : '<'}${upper.e}`;
    return name;
  }).join(' or ');
}
/**
 * The set of outputs of F over the sample inputs xs, as a yes/no function of y (y a multiple of 0.01): F reaches y exactly, or F
 * passes through y between two neighbouring inputs.
 */
function rangeSet(F: (x: number) => number, xs: number[]) {
  const ys = xs.map(F);
  const member = new Set<number>();
  ys.forEach((v, i) => {
    if (!Number.isFinite(v)) return;
    const k = Math.round(v * 100);
    if (Math.abs(v * 100 - k) < 1e-9) member.add(k);
    const w = ys[i - 1];
    if (i > 0 && Number.isFinite(w) && Math.abs(v - w) < 2) for (let j = Math.ceil(Math.min(v, w) * 100 - 1e-9); j <= Math.floor(Math.max(v, w) * 100 + 1e-9); j += 1) member.add(j);
  });
  return (y: number) => member.has(Math.round(y * 100));
}
const xsFrom = (lo: number, hi: number, step = 0.01) => Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => Math.round((lo + i * step) * 1e6) / 1e6);
/** A range written as the page writes it: name>=a, name>a or a<=name<=b. */
function rangeString(name: string, F: (x: number) => number, xs: number[], ends: 'closed' | 'open'): string {
  const ys = xs.map(F);
  const lo = Math.min(...ys);
  const hi = Math.max(...ys);
  const attained = (v: number) => ys.some((y, i) => close(y, v, 1e-12) && (ends === 'closed' || (i > 0 && i < ys.length - 1)));
  const round = (v: number) => Math.round(v * 1e3) / 1e3;
  if (hi > 1e3) return `${name}>${attained(lo) ? '=' : ''}${round(lo)}`;
  return `${round(lo)}<${attained(lo) ? '=' : ''}${name}<${attained(hi) ? '=' : ''}${round(hi)}`;
}

// ---------- the checks ----------
type Slip = { value: string; says: RegExp; fn?: (x: number) => number };
type Check = { find: string; ref: string; truth: (typed: string) => boolean; same: (a: string, b: string) => boolean; slips?: Slip[]; fnSame?: (typed: string, fn: (x: number) => number) => boolean };
const SAMPLES = [-3.7, -1.3, 0.7, 1.9, 4.3, 6.1];
const val = (find: string, ref: string, slips: Slip[] = []): Check => ({ find, ref, slips, truth: (t) => sameValue(t, ref), same: (a, b) => sameValue(a, b) });
const alg = (find: string, ref: string, fn: (x: number) => number, slips: Slip[] = [], samples = SAMPLES): Check => ({
  find, ref, slips,
  truth: (t) => samples.every((s) => close(algv(t)(s), fn(s), 1e-7)),
  same: (a, b) => samples.every((s) => close(algv(a)(s), algv(b)(s), 1e-7)),
  fnSame: (t, g) => samples.every((s) => close(algv(t)(s), g(s), 1e-7)),
});
const set = (find: string, truthSet: (v: number) => boolean, ref: string, slips: Slip[] = []): Check => ({
  find, ref, slips,
  truth: (t) => samePred(setPred(t), truthSet),
  same: (a, b) => samePred(setPred(a), setPred(b)),
});
/** A typed inverse is right when it undoes f both ways: f(inv(y)) = y on the outputs, and inv(f(x)) = x on the inputs. */
const inverse = (find: string, ref: string, f: (x: number) => number, ins: number[], outs: number[], slips: Slip[] = []): Check => ({
  find, ref, slips,
  truth: (t) => outs.every((y) => close(f(algv(t)(y)), y, 1e-7)) && ins.every((x) => close(algv(t)(f(x)), x, 1e-7)),
  same: (a, b) => outs.every((y) => close(algv(a)(y), algv(b)(y), 1e-7)),
  fnSame: (t, g) => outs.every((y) => close(algv(t)(y), g(y), 1e-7)),
});

/** The pair (a, b) for which the set {x : |x - a| < b} (or <=, >, >=) is exactly the given set, found by trying every pair. */
function findCentre(target: (x: number) => boolean, kind: '<' | '>=' | '>' | '<='): Pt {
  for (let a = -20; a <= 20; a += 0.5) for (let b = 0.5; b <= 20; b += 0.5) {
    const test = (x: number) => (kind === '<' ? A(x - a) < b : kind === '<=' ? A(x - a) <= b : kind === '>' ? A(x - a) > b : A(x - a) >= b);
    if (samePred(test, target)) return [a, b];
  }
  throw new Error('no centre and half-width found');
}

// the functions the questions name, written here from the questions' own numbers
const BIG = xsFrom(-1500, 1500, 0.05); // wide enough that a V's outputs are seen to grow without limit (more than 1000)
const rootsOf =(f: (x: number) => number) => solve(f);
const case1 = (f: (x: number) => number, g: (x: number) => number) => rootsOf((x) => f(x) - g(x)); // the equation of one case
const fWarm = (x: number) => 3 * x - 7;
const fSq = (x: number) => (x - 1) ** 2 + 2;
const fAbs3 = (x: number) => A(x + 3) - 6;
const gfF = (x: number) => 3 * A(x - 4) - 1;
const fInvDom = (x: number) => A(x - 2) + 1;
const fExam = (x: number) => A(x - 3) - 2;
const intCount = (pred: (n: number) => boolean) => Array.from({ length: 61 }, (_, i) => i - 30).filter(pred).length;

/** Words such as none and no solution are listed together for one slip: treat them as the same. */
const words = (c: Check): Check => ({ ...c, same: (a, b) => (/^(none|no solutions?)$/.test(a) && /^(none|no solutions?)$/.test(b)) || c.same(a, b) });

/** Several values listed together for one slip (each root alone) are treated as the same slip. */
/** A list of exact values typed with e ("e or 1/e", "e or e^-1"): the solutions of |ln x| = 1 are found by scanning, and each typed value is read as a number. */
const eValue = (typed: string): number => {
  const expression = typed.replace(/\s+/g, '').replace(/e\^\(?(-?[\d.]+)\)?/g, 'Math.exp($1)').replace(/\be\b/g, 'Math.E');
  if (!/^[-+*/().\dMathexpE]+$/.test(expression)) throw new Error(`cannot read "${typed}"`);
  return new Function(`return (${expression});`)() as number;
};
const eValues = (typed: string): number[] => typed.split(/\bor\b|\band\b|,/).map(eValue).sort((a, b) => a - b);
const sameEValues = (a: string, b: string) => eValues(a).length === eValues(b).length && eValues(a).every((v, i) => close(v, eValues(b)[i], 1e-5));
const exactList = (find: string, exact: number[], slips: Slip[] = []): Check => ({ find, ref: 'e or 1/e', slips, truth: (t) => sameEValues(t, exact.join(' or ')), same: sameEValues });
const oneOf = (group: string[], c: Check): Check => ({ ...c, same: (a, b) => (group.includes(a) && group.includes(b)) || c.same(a, b) });

const CHECKS: Check[] = [
  // ----- warm-up and recap -----
  val('Work out f(-2)', String(fWarm(-2)), [{ value: String(3 * -2 + 7), says: /added 7/ }, { value: String(-2 - 7), says: /left out the multiplication by 3/ }]),
  set('Solve 2x-5 < 7', (x) => 2 * x - 5 < 7, setString((x) => 2 * x - 5 < 7), [{ value: setString((x) => 2 * x - 5 > 7), says: /turned the sign round/ }, { value: setString((x) => 2 * x < 7 - 5), says: /took 5 away from 7/ }]),
  val('Find the matching point on the graph of y=-f(x)', pt(img([3, 4], { a: -1 })), [{ value: pt([-3, 4]), says: /f\(-x\)/ }, { value: pt([-3, -4]), says: /changed both signs/ }]),
  set('greater than -2 and at most 5', (x) => x > -2 && x <= 5, setString((x) => x > -2 && x <= 5), [{ value: setString((x) => x >= -2 && x < 5), says: /signs the wrong way round/ }, { value: setString((x) => x > -2 && x < 5), says: /At most 5/ }]),
  set('f(x)=(x-1)^2+2 for all real x. Find the range', rangeSet(fSq, xsFrom(-40, 40)), rangeString('f(x)', fSq, xsFrom(-40, 40), 'open'), [{ value: 'f(x)>=1', says: /value of x where the lowest output happens/ }, { value: 'f(x)>2', says: /output 2 is reached/ }]),
  val('Solve x^2-x-6=0', typedList(solve((x) => x * x - x - 6)), [{ value: typedList(solve((x) => x * x - x - 6).map((r) => -r)), says: /opposite sign to the number in its bracket/ }]),
  // ----- 1. the modulus as a distance -----
  val('Work out abs(-9)+abs(4)', String(A(-9) + A(4)), [{ value: String(-9 + 4), says: /treated abs\(-9\) as -9/ }]),
  val('Work out abs(3-10)', String(A(3 - 10)), [{ value: String(3 - 10), says: /never negative/ }, { value: String(3 + 10), says: /added 3 and 10/ }]),
  alg('Write abs(x-5) without bars, for x < 5', '5-x', (x) => A(x - 5), [{ value: 'x-5', fn: (x) => x - 5, says: /inside of the bars/ }, { value: '-x-5', fn: (x) => -x - 5, says: /sign of x only/ }], [-3.7, -1.3, 0.7, 1.9, 4.3, 4.9]),
  val('How far is the number 2 from -5', String(A(2 - -5)), [{ value: String(5 - 2), says: /took 2 away from 5/ }]),
  val('Solve abs(x)=7', typedList(solve((x) => A(x) - 7)), [{ value: String(solve((x) => x - 7)[0]), says: /only the positive number/ }]),
  // ----- 2. graphs -----
  val('Find the x-coordinate of the corner', String(solve((x) => 2 * x - 8)[0]), [{ value: String(-solve((x) => 2 * x - 8)[0]), says: /changed the sign/ }, { value: String(A(2 * 0 - 8)), says: /y-coordinate where the graph crosses the y-axis/ }]),
  val('Find the y-coordinate of the point where the graph of y=abs(x+7)-3 crosses the y-axis', String(A(0 + 7) - 3), [{ value: String(A(7) + 3), says: /added 3/ }, { value: String(A(7)), says: /left out the -3/ }]),
  val('Find the coordinates of the corner of y=abs(x-5)+1', pt([solve((x) => x - 5)[0], A(0) + 1]), [{ value: pt([-5, 1]), says: /x-5=0 gives x=5/ }, { value: pt([5, 0]), says: /corner of y=abs\(x-5\)/ }]),
  val('The corner is at (-3, 0). Find k.', String(solve((k) => 3 * -3 + k)[0]), [{ value: String(-solve((k) => 3 * -3 + k)[0]), says: /changed the sign of k/ }, { value: String(-3), says: /x-coordinate of the corner/ }]),
  val('How many points does the graph of y=abs(2x-5) have on the x-axis', String(solve((x) => A(2 * x - 5)).length), [{ value: '2', says: /cross the x-axis twice/ }]),
  val('The graph of y=abs(x^2-4) crosses the y-axis', String(A(0 ** 2 - 4)), [{ value: String(0 ** 2 - 4), says: /bars then make the answer positive/ }]),
  val('Find f(abs(x)) when x=-3', String(((x: number) => x * x - 2 * x)(A(-3))), [{ value: String(((x: number) => x * x - 2 * x)(-3)), says: /put -3 into f/ }]),
  // ----- 3. equations with a number on the right -----
  val('Solve abs(x-3)=5.', typedList(solve((x) => A(x - 3) - 5)), [{ value: String(solve((x) => x - 3 - 5)[0]), says: /only the case x-3=5/ }, { value: typedList([-5, 5]), says: /plusminus 5 and left out the 3/ }]),
  val('Solve abs(2x+1)=7', typedList(solve((x) => A(2 * x + 1) - 7)), [{ value: String(solve((x) => 2 * x + 1 - 7)[0]), says: /first solution only/ }, { value: typedList(solve((x) => A(2 * x - 1) - 7)), says: /abs\(2x-1\)=7/ }]),
  val('Solve abs(x+4)+2=9', typedList(solve((x) => A(x + 4) + 2 - 9)), [{ value: typedList(solve((x) => A(x + 4) - 9)), says: /did not take the 2 away first/ }]),
  val('Solve 3*abs(x-1)=12', typedList(solve((x) => 3 * A(x - 1) - 12)), [{ value: typedList(solve((x) => A(x - 1) - 12)), says: /did not divide by 3 first/ }]),
  val('Find the value of k for which abs(x-2)=k has exactly one solution', String([-5, -2, -1, 0, 0.5, 1, 2, 5].filter((k) => solve((x) => A(x - 2) - k).length === 1)[0]), [{ value: String(solve((x) => A(x - 2))[0]), says: /2 is the solution when the modulus is 0, not the value of k/ }]),
  // ----- 4. equations with x on both sides -----
  val('Solve abs(x-1)=2x-5.', typedList(solve((x) => A(x - 1) - (2 * x - 5))), [{ value: String(case1((x) => -(x - 1), (x) => 2 * x - 5)[0]), says: /case 2, which needs x < 1/ }, { value: typedList([...case1((x) => x - 1, (x) => 2 * x - 5), ...case1((x) => -(x - 1), (x) => 2 * x - 5)]), says: /kept both answers/ }]),
  val('Solve abs(x+3)=x+5', typedList(solve((x) => A(x + 3) - (x + 5))), [{ value: String(-solve((x) => A(x + 3) - (x + 5))[0]), says: /sign slip/ }]),
  val('Solve abs(3x-1)=x+5', typedList(solve((x) => A(3 * x - 1) - (x + 5))), [{ value: String(case1((x) => 3 * x - 1, (x) => x + 5)[0]), says: /case 1 only/ }, { value: String(case1((x) => -(3 * x - 1), (x) => x + 5)[0]), says: /case 2 only/ }]),
  words(val('How many solutions does abs(x-4)=x-6 have', String(solve((x) => A(x - 4) - (x - 6)).length), [{ value: 'none', says: /Type it as the number 0/ }, { value: String(case1((x) => -(x - 4), (x) => x - 6).length), says: /Case 2 gives x=5, but case 2 needs x < 4/ }])),
  val('They meet at the points P and Q', typedList(solve((x) => A(x - 2) - (x + 1) / 2)), [{ value: String(solve((x) => A(x - 2) - (x + 1) / 2)[1]), says: /That is Q, on the right arm/ }, { value: String(solve((x) => A(x - 2) - (x + 1) / 2)[0]), says: /That is P, on the left arm/ }]),
  // ----- 5. inequalities -----
  set('Solve abs(x-2) < 3', (x) => A(x - 2) < 3, setString((x) => A(x - 2) < 3), [{ value: setString((x) => x < 5), says: /only the upper bound/ }, { value: setString((x) => A(x - 2) > 3), says: /abs\(x-2\) > 3/ }]),
  set('Solve abs(2x+4) >= 6', (x) => A(2 * x + 4) >= 6, setString((x) => A(2 * x + 4) >= 6), [{ value: setString((x) => A(2 * x + 4) <= 6), says: /abs\(2x\+4\) <= 6/ }, { value: setString((x) => A(2 * x + 4) > 6), says: /end points are included/ }]),
  set('Solve abs(3x-3) < 9', (x) => A(3 * x - 3) < 9, setString((x) => A(3 * x - 3) < 9), [{ value: setString((x) => A(3 * x) < 9), says: /did not add 3 to every part/ }]),
  set('Solve abs(5-2x) <= 7', (x) => A(5 - 2 * x) <= 7, setString((x) => A(5 - 2 * x) <= 7), [{ value: setString((x) => A(5 - 2 * x) >= 7), says: /abs\(5-2x\) >= 7/ }, { value: setString((x) => A(5 - 2 * x) < 7), says: /end points are included/ }]),
  set('Solve abs(x-5) < x-1', (x) => A(x - 5) < x - 1, setString((x) => A(x - 5) < x - 1), [{ value: setString((x) => x < 3), says: /wrong side of the meeting point/ }, { value: setString((x) => x > 3 && x < 5), says: /kept only the case/ }]),
  val('How many integers x satisfy abs(x-1) <= 3', String(intCount((n) => A(n - 1) <= 3)), [{ value: String(intCount((n) => A(n - 1) < 3)), says: /left out the end points/ }]),
  // ----- 6. within a distance -----
  set('Solve abs(x-10) < 4', (x) => A(x - 10) < 4, setString((x) => A(x - 10) < 4), [{ value: setString((x) => x > 10 && x < 14), says: /added 4 but did not take 4 away/ }, { value: setString((x) => A(x) < 4), says: /abs\(x\) < 4/ }]),
  val('Write 2 < x < 10 in the form', pt(findCentre((x) => x > 2 && x < 10, '<')), [{ value: pt([4, 6]), says: /wrong way round/ }, { value: pt([6, 10 - 2]), says: /whole length of the interval/ }]),
  val('greatest value of x that satisfies abs(x+2) <= 5', String(Math.max(...GRID.filter((x) => A(x + 2) <= 5))), [{ value: String(Math.min(...GRID.filter((x) => A(x + 2) <= 5))), says: /least value of x/ }, { value: String(2 + 5), says: /used 2 as the centre/ }]),
  val('Find the greatest length that passes', String(Math.round(Math.max(...xsFrom(119, 121, 0.001).filter((L) => A(L - 120) <= 0.3 + 1e-9)) * 1e6) / 1e6), [{ value: String(Math.round(Math.min(...xsFrom(119, 121, 0.001).filter((L) => A(L - 120) <= 0.3 + 1e-9)) * 1e6) / 1e6), says: /shortest length that passes/ }, { value: '0.3', says: /0.3 is the tolerance/ }]),
  val('Write x <= -4 or x >= 6 in the form', pt(findCentre((x) => x <= -4 || x >= 6, '>=')), [{ value: pt([5, 1]), says: /wrong way round/ }, { value: pt([1, 6 - -4]), says: /whole distance between the end points/ }]),
  // ----- 7. the modulus as a function -----
  set('f(x)=abs(x+3)-6 for all real x. Find the range', rangeSet(fAbs3, BIG), rangeString('f(x)', fAbs3, BIG, 'open'), [{ value: rangeString('f(x)', (x) => A(x + 3), BIG, 'open'), says: /range of abs\(x\+3\)/ }, { value: 'f(x)>=6', says: /lost the minus sign/ }, { value: 'f(x)>-6', says: /output -6 is reached/ }]),
  val('Work out f(2)+f(5)', String(A(2 * 2 - 7) + A(2 * 5 - 7)), [{ value: String(2 * 2 - 7 + A(2 * 5 - 7)), says: /left the sign on f\(2\)/ }]),
  inverse('for x >= 2. Find f^(-1)(x)', 'x+1', fInvDom, [2, 2.5, 3.7, 6], [1, 1.5, 2.7, 5], [{ value: 'x-1', fn: (x) => x - 1, says: /f\(x\) without the bars/ }, { value: '3-x', fn: (x) => 3 - x, says: /formula for x < 2/ }]),
  val('Find fg(-1)', String(A(3 * -1 - 1 - 4)), [{ value: String(3 * A(-1 - 4) - 1), says: /applied f first/ }]),
  set('Find the range of gf', rangeSet(gfF, BIG), rangeString('gf(x)', gfF, BIG, 'open'), [{ value: rangeString('gf(x)', (x) => A(x - 4), BIG, 'open'), says: /range of f/ }, { value: 'gf(x)>-1', says: /output -1 is reached/ }]),
  // ----- 8. a modulus on both sides -----
  val('Solve abs(x-1)=abs(x+5)', typedList(solve((x) => A(x - 1) - A(x + 5))), [{ value: String(-solve((x) => A(x - 1) - A(x + 5))[0]), says: /Check the sign/ }]),
  oneOf(['1', '-5'], val('Solve abs(2x+1)=abs(x-4)', typedList(solve((x) => A(2 * x + 1) - A(x - 4))), [{ value: String(solve((x) => A(2 * x + 1) - A(x - 4))[1]), says: /one of the two solutions/ }, { value: String(solve((x) => A(2 * x + 1) - A(x - 4))[0]), says: /one of the two solutions/ }, { value: typedList(solve((x) => A(2 * x + 1) - A(x - 4)).map((r) => -r)), says: /signs the wrong way round/ }])),
  set('Solve abs(x-2) < abs(x+4)', (x) => A(x - 2) < A(x + 4), setString((x) => A(x - 2) < A(x + 4)), [{ value: setString((x) => A(x - 2) > A(x + 4)), says: /sign the wrong way round/ }, { value: setString((x) => A(x - 2) <= A(x + 4)), says: /sign is strict/ }]),
  set('Solve abs(2x-3) >= abs(x)', (x) => A(2 * x - 3) >= A(x), setString((x) => A(2 * x - 3) >= A(x)), [{ value: setString((x) => A(2 * x - 3) <= A(x)), says: /abs\(2x-3\) <= abs\(x\)/ }, { value: setString((x) => A(2 * x - 3) > A(x)), says: /end points are included/ }]),
  val('Solve abs(x+3)=abs(x-3)', typedList(solve((x) => A(x + 3) - A(x - 3))), [{ value: typedList(solve((x) => A(x) - 3)), says: /solved abs\(x\)=3/ }]),
  // ----- flip it -----
  val('has the solutions x=-3 and x=7. Find a.', String(Array.from({ length: 81 }, (_, i) => -20 + i * 0.5).filter((a) => typedList(solve((x) => A(x - a) - 5)) === '-3 or 7')[0]), [{ value: String(-3 + 7), says: /added the two solutions and did not halve/ }, { value: '5', says: /5 is the distance/ }]),
  val('has the solutions x=3 and x=11. Find k.', String(((): number => { for (let a = -20; a <= 20; a += 0.5) for (let k = 0.5; k <= 20; k += 0.5) if (typedList(solve((x) => A(x - a) - k)) === '3 or 11') return k; return NaN; })()), [{ value: String(11 - 3), says: /distance between the two solutions/ }, { value: String((3 + 11) / 2), says: /7 is the centre a/ }]),
  val('Find a and b. Type them as a pair', ((): string => { for (let a = 1; a <= 20; a += 1) for (let b = -20; b <= 20; b += 1) if (solve((x) => A(a * x + b)).length === 1 && close(solve((x) => A(a * x + b))[0], 4) && A(b) === 8) return pt([a, b]); return ''; })(), [{ value: pt([2, 8]), says: /corner is at \(-4, 0\)/ }, { value: pt([-8, 2]), says: /wrong way round/ }]),
  // ----- mixed review -----
  val('Solve abs(4x+2)=10', typedList(solve((x) => A(4 * x + 2) - 10)), [{ value: String(solve((x) => 4 * x + 2 - 10)[0]), says: /first solution only/ }, { value: typedList(solve((x) => A(4 * x - 2) - 10)), says: /abs\(4x-2\)=10/ }]),
  set('Solve abs(3-x) > 4', (x) => A(3 - x) > 4, setString((x) => A(3 - x) > 4), [{ value: setString((x) => A(3 - x) < 4), says: /abs\(3-x\) < 4/ }]),
  val('crosses the x-axis at two points', typedList(solve((x) => A(x + 2) - 3)), [{ value: String(solve((x) => A(x + 2) - 3)[1]), says: /one of the two points/ }, { value: typedList(solve((x) => A(x - 2) - 3)), says: /signs the wrong way round/ }]),
  val('Solve abs(x-3)=2x.', typedList(solve((x) => A(x - 3) - 2 * x)), [{ value: String(case1((x) => x - 3, (x) => 2 * x)[0]), says: /case 1, which needs/ }]),
  set('Solve abs(x-2) < x. Type it', (x) => A(x - 2) < x, setString((x) => A(x - 2) < x), [{ value: 'x>2', says: /case 1 only/ }, { value: 'x>=1', says: /strict, so 1 is not included/ }]),
  // ----- exam style -----
  val('Solve abs(3x-4)=x+6', typedList(solve((x) => A(3 * x - 4) - (x + 6))), [{ value: String(case1((x) => 3 * x - 4, (x) => x + 6)[0]), says: /answer from the case 3x-4 >= 0/ }, { value: String(case1((x) => -(3 * x - 4), (x) => x + 6)[0]), says: /answer from the case 3x-4 < 0/ }]),
  // the Extra exam question: |ln x| = 1, solved from the two cases ln x = 1 and ln x = -1, each value of x kept only if x > 0
  exactList('Solve abs(ln x)=1', solve((x) => A(Math.log(x)) - 1, 0.01, 30), [{ value: 'e', says: /one of the two solutions/ }, { value: '1/e', says: /one of the two solutions/ }, { value: 'e or -e', says: /bars inside the logarithm/ }]),
  val('Solve abs(2x-3)=x^2-3x+1', typedList(solve((x) => A(2 * x - 3) - (x * x - 3 * x + 1))), [{ value: typedList([...solve((x) => 2 * x - 3 - (x * x - 3 * x + 1)), ...solve((x) => 3 - 2 * x - (x * x - 3 * x + 1))]), says: /did not check them/ }, { value: String(Math.max(...solve((x) => A(2 * x - 3) - (x * x - 3 * x + 1)))), says: /one of the two solutions/ }]),
  val('Find the area of triangle ABC', String(((): number => { const xs = solve((x) => A(x - 2) - 4); const corner = solve((x) => A(x - 2))[0]; return 0.5 * (xs[1] - xs[0]) * (4 - A(corner - 2)); })()), [{ value: String((6 - -2) * 4), says: /base times height/ }]),
  val('Find f^(-1)(5)', String(solve((x) => fExam(x) - 5).filter((x) => x >= 3)[0]), [{ value: String(fExam(5)), says: /That is f\(5\), not/ }, { value: String(solve((x) => A(x - 3) - 5).filter((x) => x >= 3)[0]), says: /left out the -2/ }]),
  set('Find the values of x for which both', (x) => A(x - 2) < 4 && x * x - 2 * x - 3 > 0, setString((x) => A(x - 2) < 4 && x * x - 2 * x - 3 > 0), [{ value: setString((x) => A(x - 2) < 4), says: /abs\(x-2\) < 4 only/ }, { value: setString((x) => x * x - 2 * x - 3 > 0), says: /x\^2-2x-3 > 0 only/ }]),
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
    if (!matches(c.ref, q.answers, q.mode)) problems.push(`${c.find}: the key does not accept the recomputed answer "${c.ref}" (keys: ${q.answers.join(' | ')})`);
    for (const k of q.answers) if (!c.truth(k)) problems.push(`${c.find}: key "${k}" is not the recomputed answer "${c.ref}"`);
    if (!c.truth(c.ref)) problems.push(`${c.find}: the recomputed answer "${c.ref}" fails its own check`);
    for (const s of c.slips ?? []) {
      const li = q.wrongs.find((w) => matches(s.value, w.values, q.mode));
      if (!li) { problems.push(`${c.find}: no wrong-answer entry accepts the slip value "${s.value}" (entries: ${q.wrongs.map((w) => w.values.join(' | ')).join(' / ')})`); continue; }
      li.claimed = true;
      if (!s.says.test(plain(li.text))) problems.push(`${c.find}: the message for "${s.value}" does not name the slip ${s.says}: ${plain(li.text).slice(0, 90)}`);
      if (matches(s.value, q.answers, q.mode)) problems.push(`${c.find}: the slip value "${s.value}" is also a right answer`);
      if (c.truth(s.value)) problems.push(`${c.find}: the slip value "${s.value}" is really right`);
      if (s.fn && c.fnSame && !c.fnSame(s.value, s.fn)) problems.push(`${c.find}: "${s.value}" is not what the slip computes`);
      for (const v of li.values) if (!c.same(v, s.value)) problems.push(`${c.find}: "${v}" is listed with the slip but is not the slip value "${s.value}"`);
    }
    for (const w of q.wrongs) if (!w.claimed) problems.push(`${c.find}: wrong-answer entry "${w.values.join(' | ')}" has no recomputed slip`);
  }
  // the two "Push it!" questions are recomputed in their own test at the end of this file
  for (const q of qs) if (q.answers.length > 0 && !checked.has(q) && !isPushIt(q.block)) problems.push(`no recomputed key for: ${q.plain.slice(0, 70)}`);
  expect(problems).toEqual([]);
  expect(CHECKS.length).toBe(qs.filter((q) => q.type !== 'mc' && !isPushIt(q.block)).length);
  expect(qs.length).toBe(CHECKS.length + qs.filter((q) => q.type === 'mc').length + 2);
  expect(qs.filter((q) => q.type === 'mc').length).toBe(13);
});

test('students\' usual typings go through the real answer checker', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const qs = questions();
  const q = (find: string) => { const f = qs.filter((x) => x.plain.includes(find)); expect(f.length, find).toBe(1); return f[0]; };
  const accept = (find: string, typings: string[]) => { const x = q(find); for (const t of typings) expect(matches(t, x.answers, x.mode), `"${t}" for ${find}`).toBe(true); };
  const reject = (find: string, typings: string[]) => { const x = q(find); for (const t of typings) expect(matches(t, x.answers, x.mode), `"${t}" for ${find}`).toBe(false); };
  accept('Solve abs(ln x)=1', ['e or 1/e', '1/e or e', 'e, 1/e', '1/e, e', 'e and 1/e', '1/e and e', 'e, e^-1', 'e^-1, e', 'e and e^-1', 'e^-1 and e', 'e or e^(-1)']);
  reject('Solve abs(ln x)=1', ['e', '1/e', 'e or -e', 'e, -e', '-e and e']);
  accept('Work out f(-2)', ['-13', '\u221213', '-13.0']);
  accept('Solve 2x-5 < 7', ['x<6', 'x < 6', 'x\u22646'.replace('\u2264', '<'), '6>x']);
  reject('Solve 2x-5 < 7', ['x>6', 'x<=6', 'x<1', '6']);
  accept('Find the matching point on the graph of y=-f(x)', ['(3,-4)', '3,-4', '(3, -4)', '3 -4']);
  reject('Find the matching point on the graph of y=-f(x)', ['(-3,4)', '(3,4)', '(-4,3)']);
  accept('greater than -2 and at most 5', ['-2<x<=5', '-2 < x <= 5', '-2<x\u22645', '5>=x>-2', 'x>-2 and x<=5']);
  reject('greater than -2 and at most 5', ['-2<=x<5', '-2<x<5', 'x<=5']);
  accept('Work out abs(3-10)', ['7', '7.0']);
  reject('Work out abs(3-10)', ['-7', '13']);
  accept('Write abs(x-5) without bars, for x < 5', ['5-x', '-x+5', '-(x-5)', '5 - x', '-1(x-5)'.replace('-1(', '-(')]);
  reject('Write abs(x-5) without bars, for x < 5', ['x-5', '-x-5', 'x+5']);
  accept('Solve abs(x)=7', ['-7 or 7', '7 or -7', '7, -7', 'x=7 or x=-7', '-7,7', '-7 and 7']);
  reject('Solve abs(x)=7', ['7', '-7', '49']);
  accept('Find the coordinates of the corner of y=abs(x-5)+1', ['(5,1)', '5,1', '(5, 1)', '5 1', 'x=5, y=1']);
  reject('Find the coordinates of the corner of y=abs(x-5)+1', ['(1,5)', '(5,0)', '(-5,1)']);
  accept('Solve abs(x-3)=5.', ['-2 or 8', '8 or -2', '8, -2', 'x=-2 or x=8', '-2,8', '-2 and 8']);
  reject('Solve abs(x-3)=5.', ['8', '-2', '-5 or 5', '2 or 8']);
  accept('Solve abs(x+4)+2=9', ['-11 or 3', '3 or -11', 'x=3 or x=-11']);
  accept('Solve abs(x-1)=2x-5.', ['4', '4.0', 'x=4']);
  reject('Solve abs(x-1)=2x-5.', ['2', '4 or 2']);
  accept('Solve abs(3x-1)=x+5', ['-1 or 3', '3 or -1', '3, -1']);
  accept('They meet at the points P and Q', ['1 or 5', '5 or 1', '1, 5', 'x=1 or x=5']);
  accept('Solve abs(x-2) < 3', ['-1<x<5', '-1 < x < 5', '-1<x\u22645'.replace('\u2264', '<'), '5>x>-1', 'x>-1 and x<5']);
  reject('Solve abs(x-2) < 3', ['-1<=x<=5', 'x<5', 'x<-1 or x>5', '-1<x']);
  accept('Solve abs(2x+4) >= 6', ['x<=-5 or x>=1', 'x\u2264-5 or x\u22651', 'x >= 1 or x <= -5', 'x<=-5 or x>=1.']);
  reject('Solve abs(2x+4) >= 6', ['-5<=x<=1', 'x<-5 or x>1', 'x<=-5', 'x>=1']);
  accept('Solve abs(5-2x) <= 7', ['-1<=x<=6', '-1 \u2264 x \u2264 6', '6>=x>=-1', 'x>=-1 and x<=6']);
  reject('Solve abs(5-2x) <= 7', ['-1<x<6', 'x<=-1 or x>=6']);
  accept('Write 2 < x < 10 in the form', ['(6,4)', '6,4', '(6, 4)', '6 4', 'a=6, b=4']);
  reject('Write 2 < x < 10 in the form', ['(4,6)', '(6,8)', '6']);
  accept('Find the greatest length that passes', ['120.3', '120.30', '120.3 mm']);
  reject('Find the greatest length that passes', ['119.7', '0.3', '120']);
  accept('f(x)=abs(x+3)-6 for all real x. Find the range', ['f(x)>=-6', 'f(x) >= -6', 'f(x)\u2265-6', 'y>=-6', '-6<=f(x)', 'y \u2265 -6']);
  reject('f(x)=abs(x+3)-6 for all real x. Find the range', ['f(x)>-6', 'f(x)>=0', 'x>=-6']);
  accept('for x >= 2. Find f^(-1)(x)', ['x+1', '1+x', 'x + 1', 'y=x+1']);
  reject('for x >= 2. Find f^(-1)(x)', ['x-1', '3-x', 'abs(x)+1']);
  accept('Find the range of gf', ['gf(x)>=-1', 'gf(x) >= -1', 'y>=-1', '-1<=gf(x)']);
  reject('Find the range of gf', ['gf(x)>-1', 'gf(x)>=0', 'gf(x)>=1']);
  accept('Find a and b. Type them as a pair', ['(2,-8)', '2,-8', '(2, -8)', '2 -8', 'a=2, b=-8']);
  reject('Find a and b. Type them as a pair', ['(2,8)', '(-8,2)', '(-2,8)']);
  accept('Solve abs(3-x) > 4', ['x<-1 or x>7', 'x>7 or x<-1', 'x < -1 or x > 7', 'x<-1 or x>7.']);
  reject('Solve abs(3-x) > 4', ['-1<x<7', 'x>7', 'x<-1']);
  accept('crosses the x-axis at two points', ['-5 or 1', '1 or -5', '1, -5', 'x=-5 or x=1']);
  accept('Solve abs(x-2) < x. Type it', ['x>1', 'x > 1', '1<x', 'x>1.']);
  reject('Solve abs(x-2) < x. Type it', ['x>=1', 'x>2', 'x<1']);
  accept('Solve abs(3x-4)=x+6', ['-0.5 or 5', '5 or -0.5', '-1/2 or 5', '5, -0.5', 'x=-0.5 or x=5']);
  reject('Solve abs(3x-4)=x+6', ['5', '-0.5', '0.5 or 5']);
  accept('Solve abs(2x-3)=x^2-3x+1', ['-1 or 4', '4 or -1', '4, -1']);
  reject('Solve abs(2x-3)=x^2-3x+1', ['4', '-1 or 1 or 2 or 4']);
  accept('Solve abs(x-1)=abs(x+5)', ['-2', 'x=-2', '-2.0']);
  reject('Solve abs(x-1)=abs(x+5)', ['2', '-1']);
  accept('Solve abs(x-2) < abs(x+4)', ['x>-1', '-1<x', 'x > -1']);
  reject('Solve abs(x-2) < abs(x+4)', ['x<-1', 'x>=-1']);
  accept('Solve abs(2x-3) >= abs(x)', ['x<=1 or x>=3', 'x>=3 or x<=1']);
  reject('Solve abs(2x-3) >= abs(x)', ['1<=x<=3', 'x<1 or x>3']);
  accept('Find the area of triangle ABC', ['16', '16.0', '16 units']);
  reject('Find the area of triangle ABC', ['32', '8']);
  accept('Find f^(-1)(5)', ['10', '10.0']);
  accept('Find the values of x for which both', ['-2<x<-1 or 3<x<6', '3<x<6 or -2<x<-1', '-2 < x < -1 or 3 < x < 6']);
  reject('Find the values of x for which both', ['-2<x<6', 'x<-1 or x>3', '-2<x<-1']);
});

// ---------- multiple-choice keys, decided from the function ----------
const options = (find: string) => {
  const found = questions().filter((x) => x.plain.includes(find));
  expect(found.length, find).toBe(1);
  return [...found[0].block.matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].filter((m) => m[1]).map((m) => ({ correct: m[1] === ' data-correct', why: decode(m[2] ?? ''), text: plain(m[3]) }));
};
const correctText = (find: string) => options(find).find((o) => o.correct)?.text;

/** An option such as "|x - 8| < 3" or "|x + 5| = 3": the inside is x plus or minus a number. */
function parseBars(text: string) {
  const m = /^\|x ([+-]) (\d+)\| (<|=) (\d+)$/.exec(text);
  if (!m) throw new Error(`cannot read "${text}"`);
  const shift = (m[1] === '+' ? 1 : -1) * Number(m[2]);
  return { f: (x: number) => A(x + shift), op: m[3], k: Number(m[4]) };
}

test('multiple-choice keys: each correct option is the one the maths gives, and each reason quotes right numbers', () => {
  // which statement is true for every real number x: |x| >= 0 holds everywhere; |x| = x fails at -2; |x| > 0 fails at 0
  expect(GRID.every((x) => A(x) >= 0)).toBe(true);
  expect(A(-2) === -2).toBe(false);
  expect(A(0) > 0).toBe(false);
  expect(correctText('Which statement is true for every real number x')).toBe('|x| is never negative');
  expect(options('Which statement is true for every real number x')[1].why).toContain('x = -2');
  expect(options('Which statement is true for every real number x')[2].why).toContain('|0| = 0');
  // y = |x - 3|: the corner is where the graph is lowest, at x = 3; at x = -3 the height is 6, not 0; the graph turns, so it is not a straight line
  const g3 = (x: number) => A(x - 3);
  expect(GRID.reduce((best, x) => (g3(x) < g3(best) ? x : best), 0)).toBe(3);
  expect(g3(-3)).toBe(6);
  expect(GRID.every((x) => g3(x) >= 0)).toBe(true);
  expect(correctText('Which description fits the graph of y=abs(x-3)')).toBe('A V with its corner at (3, 0)');
  expect(options('Which description fits the graph of y=abs(x-3)')[1].text).toBe('A V with its corner at (-3, 0)');
  // |3x - 5| = -2 has no solution (a modulus is never negative); |3x - 5| = 0 has one, and a positive number has two
  expect(solve((x) => A(3 * x - 5) + 2)).toEqual([]);
  expect(A(3 * (5 / 3) - 5)).toBeCloseTo(0, 12); // one solution when the modulus equals 0 (x = 5/3)
  expect(solve((x) => A(3 * x - 5) - 2).length).toBe(2); // two when it equals a positive number
  expect(correctText('How many solutions does abs(3x-5)=-2 have')).toBe('None');
  expect(options('How many solutions does abs(3x-5)=-2 have').map((o) => o.text)).toEqual(['None', 'Two', 'One']);
  // |x - 2| = 2x - 5: case 2 gives x = 7/3, which is not below 2 and fails the original equation; x = 3 works
  const [c2] = case1((x) => -(x - 2), (x) => 2 * x - 5);
  expect(c2).toBeCloseTo(7 / 3, 5);
  expect(c2 < 2).toBe(false);
  expect(close(A(c2 - 2), 2 * c2 - 5, 1e-6)).toBe(false);
  expect(close(A(3 - 2), 2 * 3 - 5)).toBe(true);
  expect(correctText('Why must you check each answer')).toContain('may not belong to that case');
  expect(solve((x) => A(x - 2) - 2 * x + 5).length).toBe(1); // not every modulus equation has two solutions
  expect(options('Why must you check each answer')[1].text).toBe('Every modulus equation has exactly two solutions');
  // |x - 4| > 2 is x < 2 or x > 6
  const farFrom4 = (x: number) => A(x - 4) > 2;
  const opt5 = options('Which is the solution of abs(x-4) > 2');
  expect(samePred(setPred(opt5.find((o) => o.correct)!.text), farFrom4)).toBe(true);
  for (const o of opt5.filter((x) => !x.correct)) expect(samePred(setPred(o.text), farFrom4), o.text).toBe(false);
  expect(opt5[1].text).toBe('2 < x < 6');
  expect(samePred(setPred('2<x<6'), (x) => A(x - 4) < 2)).toBe(true); // the second option is the solution of the < version
  expect(A(0 - 4) > 2).toBe(true); // x = 0 is more than 2 from 4, so "x > 6" misses it
  expect(options('Which is the solution of abs(x-4) > 2')[2].why).toContain('x = 0');
  // "within 3 of 8" is |x - 8| < 3: only the first option has the set of numbers whose distance from 8 is below 3
  const within = (x: number) => A(x - 8) < 3;
  const opt6 = options('Which statement says that x is less than 3 away from 8');
  for (const o of opt6) { const b = parseBars(o.text); expect(samePred((x) => b.f(x) < b.k, within), o.text).toBe(o.correct); }
  // the greatest x with |x + 2| <= 5 is 3 (checked above in the keys); the reasons for the distractors are about the centre
  expect(correctText('Which statement says that x is less than 3 away from 8')).toBe('|x - 8| < 3');
  // f(x) = |x - 2|: f(0) = f(4) = 2, so it is many-to-one, and a many-to-one function has no inverse on all the real numbers
  const f2 = (x: number) => A(x - 2);
  expect([f2(0), f2(4)]).toEqual([2, 2]);
  expect(new Set(xsFrom(-5, 5, 0.01).map((x) => Math.round(f2(x) * 1e6))).size).toBeLessThan(xsFrom(-5, 5, 0.01).length);
  expect(new Set(xsFrom(2, 8, 0.01).map((x) => Math.round(f2(x) * 1e6))).size).toBe(xsFrom(2, 8, 0.01).length); // one-to-one for x >= 2
  expect(correctText('Which statement is true?')).toBe('f is many-to-one, because f(0) = f(4)');
  expect(options('Which statement is true?')[1].why).toContain('f(0) = 2 and f(4) = 2');
  // which equation has the solutions 2 and 8
  const opt7 = options('Which equation has the solutions x=2 and x=8');
  for (const o of opt7) { const b = parseBars(o.text); expect(typedList(solve((x) => b.f(x) - b.k)) === '2 or 8', o.text).toBe(o.correct); }
  expect(typedList(solve((x) => A(x - 3) - 5))).toBe('-2 or 8'); // the second option's solutions, named in its reason
  expect(typedList(solve((x) => A(x + 5) - 3))).toBe('-8 or -2'); // the third option's solutions, named in its reason
  expect(opt7[1].why).toContain('x = 3 + 5 = 8');
  expect(opt7[1].why).toContain('x = 3 - 5 = -2');
  expect(opt7[2].why).toContain('x = -2 or x = -8');
  // Dan: |x - 3| = 5 has two solutions, 8 and -2
  expect(typedList(solve((x) => A(x - 3) - 5))).toBe('-2 or 8');
  expect(correctText('Dan says')).toContain('x - 3 = -5');
  expect(correctText('Dan says')).toContain('x = -2');
  expect(options('Dan says')[2].why).toContain('The inside, x - 3, is 5 or -5');
  // Meera: x = 0 is between -1 and 3 but is not a solution of |x - 1| > 2; the solution is x < -1 or x > 3
  expect(A(0 - 1) > 2).toBe(false);
  expect(samePred((x) => A(x - 1) > 2, setPred('x<-1 or x>3'))).toBe(true);
  expect(samePred((x) => A(x - 1) < 2, setPred('-1<x<3'))).toBe(true);
  expect(correctText('Meera says')).toContain('x < -1 or x > 3');
  // Sam: x = 7/3 fails, x = 3 works
  expect(close(A(7 / 3 - 2), 2 * (7 / 3) - 5, 1e-9)).toBe(false);
  expect(A(3 - 2)).toBe(2 * 3 - 5);
  expect(correctText('Sam says')).toContain('only x = 3 is a solution');
  expect(options('Sam says')[2].why).toContain('|1| = 1 and 2(3) - 5 = 1');
  // Aisha: |x - 5| = x - 5 exactly when x >= 5
  const aisha = (x: number) => A(x - 5) === x - 5;
  expect(GRID.every((x) => aisha(x) === (x >= 5))).toBe(true);
  expect(correctText('Aisha says')).toContain(`only true when x ${String.fromCharCode(0x2265)} 5`);
  expect(options('Aisha says')[1].why).toContain('|-3| = 3');
  expect(options('Aisha says')[2].why).toContain('|2| = 2 and 7 - 5 = 2');
});

test('the blanks in every "Now you finish it" are recomputed', () => {
  const inside = 5 - 11;
  const expected = [
    inside, A(inside), // lesson 1: 5 - 11 = -6, then the modulus 6
    solve((x) => x - 6)[0], 0 - 6, A(0 - 6), // lesson 2: the corner of |x - 6| is at 6, the inside at x = 0 is -6, y = 6
    9 - 3, solve((x) => 2 * x - (9 - 3))[0], -9 - 3, solve((x) => 2 * x - (-9 - 3))[0], // lesson 3: |2x + 3| = 9
    case1((x) => x + 2, (x) => 2 * x + 1)[0], -2 - 1, case1((x) => -(x + 2), (x) => 2 * x + 1)[0], // lesson 4: |x + 2| = 2x + 1
    -9 - 1, 9 - 1, (-9 - 1) / 2, (9 - 1) / 2, // lesson 5: |2x + 1| < 9
    (-1 + 9) / 2, (9 - -1) / 2, // lesson 6: -1 <= x <= 9 is |x - 4| <= 5
    6, 2, A(2 * 3 - 6), A(2 * 3 - 6), // lesson 7: |2x - 6| for x >= 3: 2x = y + 6, divide by 2, f(3) = 0
    2 - -6, solve((x) => A(x + 1) - A(x - 3))[0], // lesson 8: (x+1)^2 = (x-3)^2 gives 8x = 8, so x = 1
  ].map((v) => String(v + 0));
  const blanks = [...SOURCE.matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => m[1]);
  expect(blanks).toEqual(expected);
  // the finished answers in the "Check my answer" boxes
  expect(typedList(solve((x) => A(2 * x + 3) - 9))).toBe('-6 or 3');
  expect(typedList(solve((x) => A(x + 2) - (2 * x + 1)))).toBe('1');
  expect(samePred(setPred('-5<x<4'), (x) => A(2 * x + 1) < 9)).toBe(true);
  expect(samePred(setPred('-1<=x<=9'), (x) => A(x - 4) <= 5)).toBe(true);
  const f = (x: number) => A(2 * x - 6);
  const finv = (x: number) => (x + 6) / 2;
  for (const x of [3, 3.5, 5, 9]) expect(finv(f(x))).toBeCloseTo(x, 9);
  expect([f(5), finv(f(5))]).toEqual([4, 5]);
});

// ---------- every calculation written as {m:a=b=c} ----------
function frac(s: string): string {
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
}
function evalPiece(raw: string): number | null {
  let s = raw.trim();
  if (!s) return null;
  s = frac(s);
  s = s.replace(/abs\(/g, '@(').replace(/\^/g, '**').replace(/\)\s*(?=[\d(@])/g, ')*').replace(/(\d)\s*(?=[(@])/g, '$1*');
  if (!/^[\d\s.+\-*/()@]*$/.test(s)) return null;
  try { return new Function(`return (${s.replace(/@\(/g, 'Math.abs(')});`)() as number; } catch { return null; }
}
test('every calculation {m:a=b=c} on the page is right', () => {
  const problems: string[] = [];
  let checked = 0;
  let falseOnPurpose = 0;
  for (const m of SOURCE.matchAll(/\{m:([^}]*)\}/g)) {
    if (!/=/.test(m[1]) || /[<>]/.test(m[1])) continue;
    // a statement that the page itself calls false ("-1=-3, which is false") is not a calculation
    if (/^\s*,?\s*which is false|^\s*, false|^\s*, which is false/.test(SOURCE.slice((m.index ?? 0) + m[0].length, (m.index ?? 0) + m[0].length + 30))) { falseOnPurpose += 1; continue; }
    const pieces = m[1].split(/~=|=/).map((p) => p.trim());
    if (/^[a-z]$/.test(pieces[0])) pieces.shift(); // "y=frac(6, 2)=3": the name of the unknown is not a number
    const nums = pieces.map(evalPiece).filter((v): v is number => v !== null && Number.isFinite(v));
    if (nums.length < 2) continue;
    checked += 1;
    if (Math.max(...nums) - Math.min(...nums) > 0.006) problems.push(`{m:${m[1]}} gives ${nums.join(' and ')}`);
  }
  expect(checked).toBeGreaterThan(80);
  expect(falseOnPurpose).toBe(5); // x-3=x+1, -1=-3, 3=5, -4=-6 and -2=0 are each called false on the page, which is why a case fails
  expect(problems).toEqual([]);
});

test('the lesson examples on distance, graphs, equations and functions are right', () => {
  const expect = plainExpect; // thousands of checks in loops: see plain-expect.ts
  // lesson 1
  expect([A(-7), A(2 - 9), 5 - A(3 - 8)]).toEqual([7, 7, 0]);
  expect([A(4 - -3), A(-3 - 4)]).toEqual([7, 7]);
  expect(typedList(solve((x) => A(x - 2) - 3))).toBe('-1 or 5');
  for (const x of GRID.filter((v) => v >= 2)) expect(A(x - 2)).toBeCloseTo(x - 2, 9);
  for (const x of GRID.filter((v) => v < 2)) expect(A(x - 2)).toBeCloseTo(2 - x, 9);
  expect(A(0 - 2)).toBe(2 - 0);
  expect([A(3 + -5), A(3) + A(-5)]).toEqual([2, 8]);
  // lesson 2: y = |2x - 4| has its corner at (2, 0), crosses the y-axis at (0, 4) and is 4 - 2x to the left of the corner
  expect(solve((x) => 2 * x - 4)).toEqual([2]);
  expect([A(2 * 0 - 4), 2 * 0 - 4]).toEqual([4, -4]);
  for (const x of GRID.filter((v) => v < 2)) expect(A(2 * x - 4)).toBeCloseTo(4 - 2 * x, 9);
  // y = |3x + 6|: corner (-2, 0), y-intercept (0, 6), -3x - 6 to the left, and the check at x = -3
  expect([solve((x) => 3 * x + 6)[0], A(6)]).toEqual([-2, 6]);
  for (const x of GRID.filter((v) => v < -2)) expect(A(3 * x + 6)).toBeCloseTo(-3 * x - 6, 9);
  expect([A(-9 + 6), -3 * -3 - 6]).toEqual([3, 3]);
  // y = |x - 1| + 2: corner (1, 2), y-intercept (0, 3), range y >= 2, never meets the x-axis
  const shifted = (x: number) => A(x - 1) + 2;
  expect(GRID.reduce((b, x) => (shifted(x) < shifted(b) ? x : b), 0)).toBe(1);
  expect([shifted(1), shifted(0)]).toEqual([2, 3]);
  expect(solve(shifted)).toEqual([]);
  expect(samePred(setPred('y>=2'), rangeSet(shifted, xsFrom(-40, 40)))).toBe(true);
  // Extra: y = |x^2 - 1|: the part between -1 and 1 is reflected, and the hill has height 1 at x = 0
  const qa = (x: number) => A(x * x - 1);
  expect(solve((x) => x * x - 1)).toEqual([-1, 1]);
  expect([qa(0), 0 ** 2 - 1]).toEqual([1, -1]);
  for (const x of GRID.filter((v) => v >= -1 && v <= 1)) expect(qa(x)).toBeCloseTo(1 - x * x, 9);
  for (const x of GRID.filter((v) => v < -1 || v > 1)) expect(qa(x)).toBeCloseTo(x * x - 1, 9);
  // Extra: y = f(|x|) for f(x) = x^2 - 2x is symmetric about the y-axis and copies the right-hand part
  const ff = (x: number) => x * x - 2 * x;
  const fold = (x: number) => ff(A(x));
  for (const x of GRID) expect(fold(-x)).toBeCloseTo(fold(x), 9);
  for (const x of GRID.filter((v) => v >= 0)) expect(fold(x)).toBeCloseTo(ff(x), 9);
  expect([fold(2), fold(-2), fold(1), fold(-1)]).toEqual([0, 0, -1, -1]);
  // lesson 3
  expect(typedList(solve((x) => A(2 * x - 1) - 5))).toBe('-2 or 3');
  expect([solve((x) => 2 * x - 1 - 5)[0], solve((x) => 2 * x - 1 + 5)[0]]).toEqual([3, -2]);
  expect(typedList(solve((x) => 3 * A(x + 2) - 4 - 11))).toBe('-7 or 3');
  expect(3 * A(-7 + 2) - 4).toBe(11);
  expect(solve((x) => A(x - 4) + 3)).toEqual([]);
  expect(solve((x) => A(x - 4))).toEqual([4]);
  expect(typedList(solve((x) => A(x + 1) - 4))).toBe('-5 or 3');
  // lesson 4: |2x - 2| = x + 2 has the solutions 0 and 4 (each in its own case), and |x - 2| = 2x - 5 only 3
  expect(typedList(solve((x) => A(2 * x - 2) - (x + 2)))).toBe('0 or 4');
  const w1c1 = case1((x) => 2 * x - 2, (x) => x + 2)[0];
  const w1c2 = case1((x) => -(2 * x - 2), (x) => x + 2)[0];
  expect([w1c1, w1c2]).toEqual([4, 0]);
  expect([w1c1 >= 1, w1c2 < 1]).toEqual([true, true]);
  expect([A(2 * 4 - 2), 4 + 2, A(2 * 0 - 2), 0 + 2]).toEqual([6, 6, 2, 2]);
  expect(typedList(solve((x) => A(x - 2) - (2 * x - 5)))).toBe('3');
  expect([case1((x) => x - 2, (x) => 2 * x - 5)[0] >= 2, case1((x) => -(x - 2), (x) => 2 * x - 5)[0] < 2]).toEqual([true, false]);
  expect(case1((x) => -(x - 2), (x) => 2 * x - 5)[0]).toBeCloseTo(7 / 3, 5);
  expect(solve((x) => A(x - 1) - (x - 3))).toEqual([]);
  expect(case1((x) => x - 1, (x) => x - 3)).toEqual([]);
  expect([case1((x) => -(x - 1), (x) => x - 3)[0], case1((x) => -(x - 1), (x) => x - 3)[0] < 1]).toEqual([2, false]);
  // lesson 5
  expect(samePred(setPred('-1<x<4'), (x) => A(2 * x - 3) < 5)).toBe(true);
  expect(samePred(setPred('x<=-4 or x>=2'), (x) => A(x + 1) >= 3)).toBe(true);
  expect(samePred(setPred('1<x<4'), (x) => A(5 - 2 * x) < 3)).toBe(true);
  expect(A(5 - 2 * 2)).toBeLessThan(3);
  expect(samePred(setPred('x<-2 or x>4'), (x) => 2 * A(x - 1) + 3 > 9)).toBe(true);
  expect(samePred(setPred('x>1'), (x) => A(x - 3) < x + 1)).toBe(true);
  expect(typedList(solve((x) => A(x - 3) - (x + 1)))).toBe('1');
  expect([A(1 - 3), 1 + 1]).toEqual([2, 2]);
  expect([A(3 - 3), 3 + 1, A(0 - 3) < 0 + 1]).toEqual([0, 4, false]);
  expect(GRID.some((x) => A(x - 2) < -1)).toBe(false);
  expect(GRID.every((x) => A(x - 2) > -1)).toBe(true);
  // lesson 6
  expect(samePred(setPred('5<x<9'), (x) => A(x - 7) < 2)).toBe(true);
  expect(findCentre((x) => x > 3 && x < 11, '<')).toEqual([7, 4]);
  expect(samePred(setPred('49.6<=x<=50.4'), (x) => A(x - 50) <= 0.4 + 1e-9)).toBe(true);
  expect(samePred(setPred('-5<=x<=-1'), (x) => A(x + 3) <= 2)).toBe(true);
  expect(findCentre((x) => x <= -2 || x >= 8, '>=')).toEqual([3, 5]);
  expect(findCentre((x) => x >= -1 && x <= 9, '<=')).toEqual([4, 5]);
  // lesson 7
  const fr = (x: number) => A(x - 1) - 2;
  expect(Math.min(...xsFrom(-40, 40).map(fr))).toBe(-2);
  expect([fr(-2), fr(4), fr(1)]).toEqual([1, 1, -2]);
  const onRight = (x: number) => x - 3; // for x >= 1
  for (const x of xsFrom(1, 20)) expect(fr(x)).toBeCloseTo(onRight(x), 9);
  const invf = (x: number) => x + 3;
  for (const x of xsFrom(1, 20)) expect(invf(fr(x))).toBeCloseTo(x, 9);
  for (const y of xsFrom(-2, 20)) expect(fr(invf(y))).toBeCloseTo(y, 9);
  expect([fr(5), invf(2)]).toEqual([2, 5]);
  const f3 = (x: number) => A(x - 3);
  const g = (x: number) => 2 * x + 1;
  for (const x of SAMPLES) { expect(f3(g(x))).toBeCloseTo(A(2 * x - 2), 9); expect(g(f3(x))).toBeCloseTo(2 * A(x - 3) + 1, 9); }
  expect(f3(g(4)) === g(f3(4))).toBe(false);
  expect([g(4), f3(9)]).toEqual([9, 6]);
  expect(typedList(solve((x) => f3(g(x)) - 6))).toBe('-2 or 4');
  expect(samePred(setPred('y>=1'), rangeSet((x) => g(f3(x)), xsFrom(-40, 40)))).toBe(true);
  // flip it
  expect([(-1 + 7) / 2, (7 - -1) / 2]).toEqual([3, 4]);
  expect(typedList(solve((x) => A(x - 3) - 4))).toBe('-1 or 7');
  expect(typedList(solve((x) => A(2 * x - 6)))).toBe('3');
  expect([A(2 * 0 - 6), 3 * 2 + -6]).toEqual([6, 0]);
});

test('the general rules on the page are pinned with the maths behind them', () => {
  const expect = plainExpect; // thousands of checks in loops: see plain-expect.ts
  const text = plain(SOURCE);
  // |x| = x for x >= 0 and -x for x < 0, and is never negative
  for (const x of GRID) { expect(A(x)).toBeCloseTo(x >= 0 ? x : -x, 12); expect(A(x)).toBeGreaterThanOrEqual(0); }
  expect(text).toContain('abs(x)=x when x >= 0, and abs(x)=-x when x < 0');
  expect(text).toContain('A modulus is never negative.');
  // |-x| = |x| and |ab| = |a||b|; |a + b| <= |a| + |b|, with equality exactly when a and b have the same sign or one is 0
  const ints = Array.from({ length: 41 }, (_, i) => i - 20);
  for (const a of ints) {
    expect(A(-a)).toBe(A(a));
    for (const b of ints) {
      expect(A(a * b)).toBe(A(a) * A(b));
      expect(A(a + b)).toBeLessThanOrEqual(A(a) + A(b));
      expect(A(a + b) === A(a) + A(b)).toBe(a * b >= 0);
    }
  }
  expect(text).toContain('abs(a+b) is not always the same as abs(a)+abs(b)');
  expect(text).toContain('abs(a+b) <= abs(a)+abs(b)');
  expect(text).toContain('The two are equal when a and b have the same sign, or one of them is 0.');
  // |x - a| is the distance between x and a, the same both ways
  for (const x of ints) for (const a of ints) expect(A(x - a)).toBe(A(a - x));
  expect(text).toContain('abs(x-a) is the distance between x and a.');
  // y = |ax + b| (a not 0): corner at x = -b/a, y-intercept |b|, arms with gradients a and -a, never below the x-axis, symmetric about the corner
  for (const a of [-3, -2, -1, 1, 2, 3, 4]) for (const b of [-6, -1, 0, 2, 5]) {
    const f = (x: number) => A(a * x + b);
    const corner = -b / a;
    expect(f(corner)).toBe(0);
    expect(f(0)).toBe(A(b));
    const left = (f(corner - 1) - f(corner - 2)) / 1;
    const right = (f(corner + 2) - f(corner + 1)) / 1;
    expect([left, right].sort()).toEqual([a, -a].sort());
    for (const x of [-7.5, -3.2, 0.4, 2.2, 6.1]) { expect(f(x)).toBeGreaterThanOrEqual(0); expect(f(corner + x)).toBeCloseTo(f(corner - x), 9); }
  }
  expect(text).toContain('the corner is on the x-axis at x=-frac(b, a)');
  expect(text).toContain('The graph is never below the x-axis. Its lowest value is 0, at the corner.');
  // y = |x - p| + q has its corner at (p, q)
  for (const [p, q] of [[1, 2], [-3, 4], [5, -1]]) { const f = (x: number) => A(x - p) + q; expect(GRID.reduce((best, x) => (f(x) < f(best) ? x : best), 0)).toBe(p); expect(f(p)).toBe(q); }
  expect(text).toContain('The corner is where the inside of the bars is 0');
  // |u| = k for k > 0 has the two solutions u = k and u = -k; k = 0 one; k < 0 none
  for (const k of [0.5, 1, 4, 7]) for (const [a, b] of [[2, -1], [1, 3], [-3, 4]]) {
    const sols = solve((x) => A(a * x + b) - k);
    expect(sols.length).toBe(2);
    expect(sols.map((x) => a * x + b).map((v) => Math.round(v * 1e4) / 1e4).sort((p, q) => p - q)).toEqual([-k, k]);
    expect(A(a * (-b / a) + b)).toBeCloseTo(0, 12); // k = 0: the one solution is x = -b/a
    expect(GRID.filter((x) => A(a * x + b) < 1e-9).length).toBeLessThanOrEqual(1); // and no other x makes the modulus 0
    expect(solve((x) => A(a * x + b) + k)).toEqual([]);
  }
  expect(text).toContain('abs(u)=k means that u is k or -k, when k is a positive number.');
  expect(text).toContain('For k > 0: abs(ax+b)=k gives ax+b=k or ax+b=-k.');
  expect(text).toContain('For k < 0: there is no solution, because a modulus is never negative.');
  // |x - a| = k means x = a + k or x = a - k
  for (const [a, k] of [[2, 3], [-1, 4], [5, 0.5]]) expect(solve((x) => A(x - a) - k)).toEqual([a - k, a + k]);
  expect(text).toContain('For k > 0, abs(x-a)=k says that x is k units from a, so x=a+k or x=a-k.');
  // squaring: |a| = |b| exactly when a^2 = b^2, and |a| < |b| exactly when a^2 < b^2 (both sides are 0 or positive)
  for (const a of ints) for (const b of ints) { expect(A(a) === A(b)).toBe(a * a === b * b); expect(A(a) < A(b)).toBe(a * a < b * b); expect(A(a) <= A(b)).toBe(a * a <= b * b); }
  // the page's three worked results: x + 2 and 2x - 1, and the quadratic that squaring gives
  const both = solve((x) => A(x + 2) - A(2 * x - 1));
  expect(both.length).toBe(2);
  expect(both[0]).toBeCloseTo(-1 / 3, 5);
  expect(both[1]).toBeCloseTo(3, 5);
  expect(solve((x) => (x + 2) ** 2 - (2 * x - 1) ** 2)).toEqual(solve((x) => 3 * x * x - 8 * x - 3));
  for (const x of GRID) expect(A(x + 2) <= A(2 * x - 1)).toBe(x <= -1 / 3 || x >= 3);
  expect(samePred(setPred('x>-1'), (x) => A(x - 1) < A(x + 3))).toBe(true);
  expect(text).toContain('for any real numbers a and b, abs(a)=abs(b) means the same as a^2=b^2.');
  expect(text).toContain('Squaring is allowed here because both sides are 0 or positive.');
  expect(text).toContain('Lesson 8 covers equations and inequalities with a modulus on both sides.');
  expect(text).not.toContain('closer to a than b is');
  expect(text).toContain('In words, x is less than b away from a.');
  expect(text).toContain('to say that x is less than b away from a.');
  expect(text).toContain('Last, you solve equations and inequalities with a modulus on both sides, by squaring.');
  expect(text).toContain('A measurement can be written in the same way, with <=.');
  expect(text).toContain('[OCR] OCR names the squaring fact');
  expect(text).toContain('At most 0.4 from 50 means abs(L-50) <= 0.4.');
  expect(text).toContain('y=abs(x-1)+2 is the V y=abs(x) moved 1 to the right and 2 up');
  // |u| < k is -k < u < k and |u| > k is u < -k or u > k, for k > 0; for k < 0 the first has no solution and the second is always true
  for (const k of [0.5, 2, 5]) for (const u of xsFrom(-9, 9, 0.05)) { expect(A(u) < k).toBe(u > -k && u < k); expect(A(u) > k).toBe(u < -k || u > k); expect(A(u) <= k).toBe(u >= -k && u <= k); expect(A(u) >= k).toBe(u <= -k || u >= k); }
  for (const k of [-0.5, -2]) for (const u of xsFrom(-9, 9, 0.05)) { expect(A(u) < k).toBe(false); expect(A(u) > k).toBe(true); }
  expect(text).toContain('for k > 0, abs(u) < k gives -k < u < k, and abs(u) > k gives u < -k or u > k.');
  expect(text).toContain('If k is negative, abs(u) < k has no solution, and abs(u) > k is true for every x.');
  // |x - a| < b is a - b < x < a + b when b > 0 (and has no solution when b is 0 or less)
  for (const [a, b] of [[7, 2], [-3, 2], [10, 4], [0.5, 1.5]]) for (const x of xsFrom(-20, 20, 0.05)) { expect(A(x - a) < b).toBe(x > a - b && x < a + b); expect(A(x - a) <= b).toBe(x >= a - b && x <= a + b); expect(A(x - a) > b).toBe(x < a - b || x > a + b); }
  for (const x of xsFrom(-20, 20, 0.05)) expect(A(x - 3) < 0).toBe(false);
  expect(text).toContain('when b > 0, abs(x-a) < b means a-b < x < a+b.');
  // an interval from m to n (written p and q in this loop) is |x - a| < b with a = (m + n)/2 and b = (n - m)/2
  for (const [p, q] of [[3, 11], [2, 10], [-4, 6], [-1, 4]]) { const [a, b] = [(p + q) / 2, (q - p) / 2]; for (const x of xsFrom(-20, 20, 0.05)) expect(A(x - a) < b).toBe(x > p && x < q); }
  expect(text).toContain('take the centre a=frac(m+n, 2) and the half-width b=frac(n-m, 2)');
  // a V and a straight line meet in 0, 1 or 2 points, unless the line runs along one arm of the V
  const V = (x: number) => A(2 * x - 2);
  let along = 0;
  for (let m = -6; m <= 6; m += 1) for (let c = -8; c <= 8; c += 1) {
    const sols = solve((x) => V(x) - (m * x + c), -20, 20);
    if ((m === 2 && c === -2) || (m === -2 && c === 2)) { along += 1; expect(sols.length).toBeGreaterThan(100); } else expect(sols.length, `y=${m}x+${c}`).toBeLessThanOrEqual(2);
  }
  expect(along).toBe(2);
  expect(text).toContain('A V and a straight line meet in 0, 1 or 2 points, unless the line runs along one arm of the V.');
  // for a modulus equal to a line, the right-hand side is not negative at a solution
  for (const [m, c] of [[1, 2], [2, -5], [3, -1]]) for (const x of solve((t) => A(2 * t - 2) - (m * t + c))) expect(m * x + c).toBeGreaterThanOrEqual(-1e-9);
  expect(text).toContain('at a solution the right-hand side cx+d must be 0 or positive');
  // a modulus function f(x) = |ax + b| + c has least value c at the corner, and is many-to-one on all the real numbers
  for (const [a, b, c] of [[1, -1, -2], [1, 3, -6], [2, -6, 0]]) {
    const f = (x: number) => A(a * x + b) + c;
    expect(Math.min(...xsFrom(-40, 40).map(f))).toBeCloseTo(c, 9);
    expect(f(-b / a + 1)).toBeCloseTo(f(-b / a - 1), 9);
  }
  expect(text).toContain('The range is f(x) >= c.');
  expect(text).toContain('once the domain is restricted to one side of the corner');
  expect(text).toContain('The domain of f^(-1) is the range of f.');
  // the formula-sheet note and the "where this goes next" paragraph
  expect(text).toContain('Formula sheet. Nothing in this topic is on the formula sheet');
  expect(text).toMatch(/Where this goes next The modulus as a distance carries on in two directions/);
  expect(text).toContain('abs(a+b) <= abs(a)+abs(b)');
});

// ---------- the pictures ----------
type Geom = { width: number; height: number; left: number; right: number; top: number; bottom: number; xmin: number; xmax: number; ymin: number; ymax: number };
type Fx = (x: number) => number;
type Stated = {
  curves: { cls: string; f: Fx; from?: number; to?: number }[];
  points: Record<string, Pt>;
  on: Record<string, number[]>;
  hlines?: Record<string, number>;
  equal?: boolean; // both axes have the same scale
  texts?: Record<string, string>; // a point whose label is a letter, not its coordinates
  starts?: Record<number, Pt>; // curve k begins exactly at this point
};
const identity: Fx = (x) => x;
const STATED: Record<string, Stated> = {
  'modulus-graph-v': { curves: [{ cls: 'curve', f: (x) => A(2 * x - 4) }, { cls: 'curve-b', f: (x) => 2 * x - 4 }], points: { corner: [2, 0], up: [0, 4], down: [0, -4] }, on: { corner: [0, 1], up: [0], down: [1] } },
  'modulus-graph-shift': { curves: [{ cls: 'curve', f: (x) => A(x - 1) + 2 }, { cls: 'curve-b', f: (x) => A(x - 1) }], points: { corner: [1, 2], old: [1, 0], cut: [0, 3] }, on: { corner: [0], old: [1], cut: [0] } },
  'modulus-extra-abs-f': { curves: [{ cls: 'curve', f: (x) => A(x * x - 1) }, { cls: 'curve-b', f: (x) => x * x - 1 }], points: { left: [-1, 0], right: [1, 0], top: [0, 1], low: [0, -1] }, on: { left: [0, 1], right: [0, 1], top: [0], low: [1] } },
  'modulus-extra-f-abs': { curves: [{ cls: 'curve', f: (x) => x * x - 2 * A(x) }, { cls: 'curve-b', f: (x) => x * x - 2 * x }], points: { right: [2, 0], left: [-2, 0], lowr: [1, -1], lowl: [-1, -1] }, on: { right: [0, 1], left: [0], lowr: [0, 1], lowl: [0] } },
  'modulus-eq-intersect': { curves: [{ cls: 'curve', f: (x) => A(2 * x - 1) }], points: { left: [-2, 5], right: [3, 5] }, on: { left: [0], right: [0] }, hlines: { level: 5 } },
  'modulus-eq-two': { curves: [{ cls: 'curve', f: (x) => A(2 * x - 2) }, { cls: 'curve-b', f: (x) => x + 2 }], points: { corner: [1, 0], a: [0, 2], b: [4, 6] }, on: { corner: [0], a: [0, 1], b: [0, 1] } },
  'modulus-eq-reject': { curves: [{ cls: 'curve', f: (x) => A(x - 2) }, { cls: 'curve-b', f: (x) => 2 * x - 5 }], points: { corner: [2, 0], meet: [3, 1] }, on: { corner: [0], meet: [0, 1] } },
  'modulus-eq-none': { curves: [{ cls: 'curve', f: (x) => A(x - 1) }, { cls: 'curve-b', f: (x) => x - 3 }], points: { corner: [1, 0] }, on: { corner: [0] } },
  'modulus-ineq-graph': { curves: [{ cls: 'curve', f: (x) => A(x - 3) }, { cls: 'curve-b', f: (x) => x + 1 }], points: { corner: [3, 0], meet: [1, 2] }, on: { corner: [0], meet: [0, 1] } },
  'modulus-func-range': { curves: [{ cls: 'curve', f: (x) => A(x - 1) - 2 }], points: { low: [1, -2], left: [-2, 1], right: [4, 1] }, on: { low: [0], left: [0], right: [0] }, hlines: { level: 1 } },
  'modulus-func-inverse': { curves: [{ cls: 'curve', f: (x) => A(x - 1) - 2, from: 1, to: 6 }, { cls: 'curve-b', f: (x) => x + 3, from: -2, to: 6 }, { cls: 'curve-c', f: identity }], points: { onf: [1, -2], oninv: [-2, 1] }, on: { onf: [0], oninv: [1] }, equal: true, starts: { 0: [1, -2], 1: [-2, 1] } },
  'modulus-both-meet': { curves: [{ cls: 'curve', f: (x) => A(x + 2) }, { cls: 'curve-b', f: (x) => A(2 * x - 1) }], points: { a: [-1 / 3, 5 / 3], b: [3, 5] }, on: { a: [0, 1], b: [0, 1] }, texts: { a: '(-1/3, 5/3)' } },
  'modulus-both-below': { curves: [{ cls: 'curve', f: (x) => A(x + 2) }, { cls: 'curve-b', f: (x) => A(2 * x - 1) }], points: { a: [-1 / 3, 5 / 3], b: [3, 5] }, on: { a: [0, 1], b: [0, 1] }, texts: { a: '(-1/3, 5/3)' } },
  'modulus-both-cancel': { curves: [{ cls: 'curve', f: (x) => A(x - 1) }, { cls: 'curve-b', f: (x) => A(x + 3) }], points: { meet: [-1, 2] }, on: { meet: [0, 1] } },
  'modulus-q-corner': { curves: [{ cls: 'curve', f: (x) => A(3 * x + 9) }], points: { corner: [-3, 0] }, on: { corner: [0] } },
  'modulus-q-meet': { curves: [{ cls: 'curve', f: (x) => A(x - 2) }, { cls: 'curve-b', f: (x) => (x + 1) / 2 }], points: { p: [1, 1], q: [5, 3] }, on: { p: [0, 1], q: [0, 1] }, texts: { p: 'P', q: 'Q' } },
};
type NumLine = { min: number; max: number; marks: { at: number; open?: boolean }[]; ranges: { from: number; to: number }[]; spans: { from: number; to: number; text: string }[] };
const NUMLINES_STATED: Record<string, NumLine> = {
  'modulus-distance': { min: -5, max: 5, marks: [{ at: -3 }, { at: 0 }, { at: 3 }], ranges: [], spans: [{ from: -3, to: 0, text: '3' }, { from: 0, to: 3, text: '3' }] },
  'modulus-distance-a': { min: -3, max: 7, marks: [{ at: -1 }, { at: 2 }, { at: 5 }], ranges: [], spans: [{ from: -1, to: 2, text: '3' }, { from: 2, to: 5, text: '3' }] },
  'modulus-ineq-less': { min: -3, max: 6, marks: [{ at: -1, open: true }, { at: 4, open: true }], ranges: [{ from: -1, to: 4 }], spans: [] },
  'modulus-ineq-outside': { min: -6, max: 4, marks: [{ at: -4 }, { at: 2 }], ranges: [{ from: -6, to: -4 }, { from: 2, to: 4 }], spans: [] },
  'modulus-bound-nl': { min: 3, max: 11, marks: [{ at: 5, open: true }, { at: 7 }, { at: 9, open: true }], ranges: [{ from: 5, to: 9 }], spans: [{ from: 5, to: 7, text: '2' }, { from: 7, to: 9, text: '2' }] },
  'modulus-bound-mid': { min: 1, max: 13, marks: [{ at: 3, open: true }, { at: 7 }, { at: 11, open: true }], ranges: [{ from: 3, to: 11 }], spans: [{ from: 3, to: 7, text: '4' }, { from: 7, to: 11, text: '4' }] },
};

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
    raw: m[2].split('M').filter(Boolean).map((piece) => piece.split('L').map((p) => { const [a, b] = p.trim().split(' ').map(Number); return [a, b] as [number, number]; })),
    pieces: m[2].split('M').filter(Boolean).map((piece) => piece.split('L').map((p) => { const [a, b] = p.trim().split(' ').map(Number); return [toX(a), toY(b)] as [number, number]; })),
  }));
  const guides = [...svg.matchAll(/<line class="guide" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"\/>/g)].map((m) => ({ x1: +m[1], y1: +m[2], x2: +m[3], y2: +m[4] }));
  const circles = [...svg.matchAll(/<circle class="pt" data-name="([^"]*)" cx="([\d.-]+)" cy="([\d.-]+)" r="7"\/>/g)].map((m) => ({ name: m[1], px: +m[2], py: +m[3], x: toX(+m[2]), y: toY(+m[3]) }));
  const labels = [...svg.matchAll(/<text[^>]*data-for="([^"]*)" x="([\d.-]+)" y="([\d.-]+)" text-anchor="(\w+)">([\s\S]*?)<\/text>/g)].map((m) => ({ for: m[1], x: +m[2], y: +m[3], anchor: m[4], text: m[5].replace(/<[^>]+>/g, '').replace(/\u200b/g, '').replace(/\u2212/g, '-') }));
  return { horizontal, vertical, px, py, toX, toY, paths, guides, circles, labels };
}

test('every curve is read back from its drawn path and is the function the page says it is', async () => {
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/modulus.mjs');
  const graphIds = Object.keys(STATED);
  expect(graphIds.every((id) => id in FIGURES)).toBe(true);
  const problems: string[] = [];
  let points = 0;
  for (const id of graphIds) {
    const svg = (FIGURES as Record<string, () => string>)[id]();
    const g = (GEOM as Record<string, Geom>)[id];
    const st = STATED[id];
    const m = measure(svg, g);
    expect(m.horizontal.x1, id).toBeCloseTo(g.left, 0);
    expect(m.horizontal.x2, id).toBeCloseTo(g.width - g.right, 0);
    expect(m.vertical.y1, id).toBeCloseTo(g.height - g.bottom, 0);
    expect(m.vertical.y2, id).toBeCloseTo(g.top, 0);
    expect(m.vertical.x1, id).toBeCloseTo(m.px(0), 0);
    expect(m.horizontal.y1, id).toBeCloseTo(m.py(0), 0);
    if (st.equal) {
      // a reflection in y = x needs the same scale on both axes: pixels per unit across and up must agree
      const across = (m.horizontal.x2 - m.horizontal.x1) / (g.xmax - g.xmin);
      const up = (m.vertical.y1 - m.vertical.y2) / (g.ymax - g.ymin);
      if (Math.abs(across - up) / across > 0.005) problems.push(`${id}: the axes are at different scales (${across.toFixed(3)} and ${up.toFixed(3)} px per unit)`);
    }
    expect(m.paths.map((p) => p.cls), `${id}: the curves, in order`).toEqual(st.curves.map((c) => c.cls));
    m.paths.forEach((p, i) => {
      const tol = 0.012 * (g.ymax - g.ymin);
      const c = st.curves[i];
      let n = 0;
      for (const piece of p.pieces) for (const [x, y] of piece) {
        n += 1;
        if (Math.abs(y - c.f(x)) > tol) problems.push(`${id}: curve ${i} is at (${x.toFixed(2)}, ${y.toFixed(2)}) but the function gives ${c.f(x).toFixed(2)}`);
        if (c.from !== undefined && x < c.from - 0.5) problems.push(`${id}: curve ${i} starts before x = ${c.from}`);
        if (c.to !== undefined && x > c.to + 0.5) problems.push(`${id}: curve ${i} runs past x = ${c.to}`);
      }
      if (n < 100) problems.push(`${id}: curve ${i} has only ${n} points`);
    });
    for (const [k, [sx, sy]] of Object.entries(st.starts ?? {})) {
      const first = m.paths[Number(k)].pieces.flat().sort((a, b) => a[0] - b[0])[0];
      if (Math.abs(first[0] - sx) > 0.004 * (g.xmax - g.xmin) || Math.abs(first[1] - sy) > 0.004 * (g.ymax - g.ymin)) problems.push(`${id}: curve ${k} begins at (${first[0].toFixed(2)}, ${first[1].toFixed(2)}), not (${sx}, ${sy})`);
    }
    expect(m.circles.map((c) => c.name).sort(), `${id}: marked points`).toEqual(Object.keys(st.points).sort());
    for (const c of m.circles) {
      points += 1;
      const [wx, wy] = st.points[c.name];
      if (Math.abs(c.px - m.px(wx)) > 0.6 || Math.abs(c.py - m.py(wy)) > 0.6) problems.push(`${id}/${c.name}: drawn at (${c.x.toFixed(2)}, ${c.y.toFixed(2)}) not at (${wx}, ${wy})`);
      for (const k of st.on[c.name]) {
        if (Math.abs(st.curves[k].f(wx) - wy) > 1e-9) problems.push(`${id}/${c.name}: (${wx}, ${wy}) is not on curve ${k}`);
        // the drawn curve passes through the marked point (a V's corner is not cut off): some drawn vertex is within 3px of it
        const near = m.paths[k].raw.flat().some(([qx, qy]) => Math.hypot(qx - c.px, qy - c.py) <= 3);
        if (!near) problems.push(`${id}/${c.name}: the drawn curve ${k} does not pass within 3px of the marked point`);
      }
    }
    const vs = m.guides.filter((l) => l.x1 === l.x2);
    const hs = m.guides.filter((l) => l.y1 === l.y2);
    expect(vs.length, `${id}: vertical guide lines`).toBe(0);
    expect(hs.length, `${id}: horizontal guide lines`).toBe(Object.keys(st.hlines ?? {}).length);
    for (const y of Object.values(st.hlines ?? {})) {
      const l = hs.find((v) => Math.abs(v.y1 - m.py(y)) < 0.6);
      if (!l) problems.push(`${id}: no horizontal guide line at y = ${y}`); else if (Math.abs(l.x1 - m.px(g.xmin)) > 0.6 || Math.abs(l.x2 - m.px(g.xmax)) > 0.6) problems.push(`${id}: the guide at y = ${y} does not cross the picture`);
    }
  }
  expect(points).toBeGreaterThan(30);
  expect(problems).toEqual([]);
});

test('every V in a picture has the corner the page says, and an inverse is the reflection of its function in y = x', async () => {
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/modulus.mjs');
  // the corner of each solid V: the lowest drawn point of the solid curve
  const corners: Record<string, Pt> = { 'modulus-graph-v': [2, 0], 'modulus-graph-shift': [1, 2], 'modulus-eq-intersect': [0.5, 0], 'modulus-eq-two': [1, 0], 'modulus-eq-reject': [2, 0], 'modulus-eq-none': [1, 0], 'modulus-ineq-graph': [3, 0], 'modulus-func-range': [1, -2], 'modulus-q-corner': [-3, 0], 'modulus-q-meet': [2, 0] };
  for (const [id, [cx, cy]] of Object.entries(corners)) {
    const svg = (FIGURES as Record<string, () => string>)[id]();
    const g = (GEOM as Record<string, Geom>)[id];
    const m = measure(svg, g);
    const drawn = m.paths[0].pieces.flat();
    const lowest = drawn.reduce((b, p) => (p[1] < b[1] ? p : b), drawn[0]);
    expect(Math.abs(lowest[0] - cx), `${id}: corner x`).toBeLessThan(0.02 * (g.xmax - g.xmin));
    expect(Math.abs(lowest[1] - cy), `${id}: corner y`).toBeLessThan(0.02 * (g.ymax - g.ymin));
  }
  // the inverse half-line is the mirror image of the function's half-line
  const id = 'modulus-func-inverse';
  const svg = (FIGURES as Record<string, () => string>)[id]();
  const g = (GEOM as Record<string, Geom>)[id];
  const m = measure(svg, g);
  const dashed = m.paths[1].pieces.flat();
  const tol = 0.012 * (g.ymax - g.ymin);
  let checked = 0;
  for (const [x, y] of m.paths[0].pieces.flat()) {
    if (y < g.xmin || y > g.xmax || x < g.ymin || x > g.ymax) continue;
    const near = dashed.some(([qx, qy]) => Math.hypot(qx - y, qy - x) < tol * 2.5);
    checked += 1;
    expect(near, `the mirror image of (${x.toFixed(2)}, ${y.toFixed(2)}) is not on the dashed half-line`).toBe(true);
  }
  expect(checked).toBeGreaterThan(30);
});

test('the bars on the x-axis lie exactly where |x + 2| <= |2x - 1|', async () => {
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/modulus.mjs');
  const svg = (FIGURES as Record<string, () => string>)['modulus-both-below']();
  const m = measure(svg, (GEOM as Record<string, Geom>)['modulus-both-below']);
  const bars = [...svg.matchAll(/data-role="bar" x1="([\d.-]+)" y1="[\d.-]+" x2="([\d.-]+)"/g)].map((b) => [m.toX(+b[1]), m.toX(+b[2])]);
  expect(bars.length).toBe(2);
  for (let x = -3.45; x < 5.5; x += 0.1) {
    const covered = bars.some(([from, to]) => x >= from && x <= to);
    expect(covered, `x = ${x.toFixed(2)}`).toBe(A(x + 2) <= A(2 * x - 1));
  }
});

test('every number line is read back from its ticks, dots, shading and brackets', async () => {
  const { FIGURES, NUMLINES } = await import('../src/book/alevel/figures/modulus.mjs');
  const problems: string[] = [];
  for (const [id, st] of Object.entries(NUMLINES_STATED)) {
    const svg = (FIGURES as Record<string, () => string>)[id]();
    const meta = (NUMLINES as Record<string, { y0: number }>)[id];
    // the scale comes from the tick numbers themselves
    const ticks = [...svg.matchAll(/data-role="tick" x="([\d.-]+)" y="[\d.-]+" text-anchor="middle">([^<]*)</g)].map((m) => ({ x: +m[1], v: Number(m[2].replace(/\u2212/g, '-')) }));
    expect(ticks.map((t) => t.v), `${id}: the numbers on the line`).toEqual(Array.from({ length: st.max - st.min + 1 }, (_, i) => st.min + i));
    const first = ticks[0];
    const last = ticks[ticks.length - 1];
    const toV = (px: number) => first.v + ((px - first.x) / (last.x - first.x)) * (last.v - first.v);
    for (let i = 1; i < ticks.length; i += 1) if (Math.abs(ticks[i].x - ticks[i - 1].x - (last.x - first.x) / (ticks.length - 1)) > 0.05) problems.push(`${id}: the ticks are not evenly spaced`);
    const marks = [...svg.matchAll(/<circle class="(pt|pt-open)" data-role="mark" cx="([\d.-]+)" cy="([\d.-]+)" r="9"\/>/g)].map((m) => ({ open: m[1] === 'pt-open', at: Math.round(toV(+m[2]) * 1000) / 1000, cy: +m[3] }));
    expect(marks.map((m) => [m.at, m.open]), `${id}: dots`).toEqual(st.marks.map((m) => [m.at, m.open ?? false]));
    for (const mk of marks) expect(mk.cy, id).toBe(meta.y0);
    const ranges = [...svg.matchAll(/<line class="curve" data-role="range" x1="([\d.-]+)" y1="[\d.-]+" x2="([\d.-]+)"/g)].map((m) => ({ from: Math.round(toV(+m[1]) * 1000) / 1000, to: Math.round(toV(+m[2]) * 1000) / 1000 }));
    expect(ranges, `${id}: shading`).toEqual(st.ranges);
    const spans = [...svg.matchAll(/<line class="guide" data-role="span" x1="([\d.-]+)" y1="[\d.-]+" x2="([\d.-]+)"/g)].map((m) => ({ from: Math.round(toV(+m[1]) * 1000) / 1000, to: Math.round(toV(+m[2]) * 1000) / 1000 }));
    const spanTexts = [...svg.matchAll(/data-role="span-label" x="([\d.-]+)" y="[\d.-]+" text-anchor="middle">([^<]*)</g)].map((m) => ({ at: Math.round(toV(+m[1]) * 1000) / 1000, text: m[2] }));
    expect(spans, `${id}: brackets`).toEqual(st.spans.map((s) => ({ from: s.from, to: s.to })));
    // each bracket is labelled with its own length, over its own middle
    st.spans.forEach((s, i) => { expect(spanTexts[i].text, `${id}: bracket label`).toBe(String(s.to - s.from)); expect(spanTexts[i].at, `${id}: bracket label position`).toBeCloseTo((s.from + s.to) / 2, 2); });
    // a dot is open exactly when its end point is not in the solution set
    if (id === 'modulus-ineq-less') { const inSet = (x: number) => A(2 * x - 3) < 5; for (const mk of st.marks) expect(inSet(mk.at), id).toBe(false); expect(marks.every((mk) => mk.open)).toBe(true); expect(inSet(1.5)).toBe(true); }
    if (id === 'modulus-ineq-outside') { const inSet = (x: number) => A(x + 1) >= 3; for (const mk of st.marks) expect(inSet(mk.at), id).toBe(true); expect(marks.every((mk) => !mk.open)).toBe(true); expect(inSet(-6) && inSet(4) && !inSet(0)).toBe(true); }
    if (id === 'modulus-bound-nl') { const inSet = (x: number) => A(x - 7) < 2; expect([inSet(5), inSet(9), inSet(7), inSet(6.9)]).toEqual([false, false, true, true]); }
    if (id === 'modulus-bound-mid') { const inSet = (x: number) => A(x - 7) < 4; expect([inSet(3), inSet(11), inSet(7)]).toEqual([false, false, true]); }
    // the distance pictures: each dot is the stated distance from the middle dot
    if (id === 'modulus-distance') { expect(marks.map((mk) => A(mk.at - 0))).toEqual([3, 0, 3]); }
    if (id === 'modulus-distance-a') { expect(marks.map((mk) => A(mk.at - 2))).toEqual([3, 0, 3]); }
    // the shaded stretch of a "within" picture lies exactly between its open dots
    if (st.ranges.length === 1 && st.marks.some((mk) => mk.open)) { const open = st.marks.filter((mk) => mk.open).map((mk) => mk.at); expect([st.ranges[0].from, st.ranges[0].to]).toEqual([Math.min(...open), Math.max(...open)]); }
    expect(svg, `${id}: text alternative`).toMatch(/<desc id="[^"]*">[^<]{80,}<\/desc>/);
  }
  expect(problems).toEqual([]);
});

test('every label says the coordinates of its own point, and is nearest its own item and 4px clear of every other label', async () => {
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/modulus.mjs');
  const problems: string[] = [];
  let labelled = 0;
  for (const id of Object.keys(STATED)) {
    const svg = (FIGURES as Record<string, () => string>)[id]();
    const g = (GEOM as Record<string, Geom>)[id];
    const st = STATED[id];
    const m = measure(svg, g);
    const items: { name: string; at: (px: number, py: number) => number }[] = [
      ...m.circles.map((c) => ({ name: c.name, at: (qx: number, qy: number) => Math.hypot(qx - c.px, qy - c.py) })),
      ...Object.keys(st.hlines ?? {}).map((name) => ({ name, at: (_qx: number, qy: number) => Math.abs(qy - m.py(st.hlines![name])) })),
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
      const rivals = st.points[l.for] ? items.filter((it) => it !== own && st.points[it.name]) : items.filter((it) => it !== own);
      for (const other of rivals) if (other.at(cx, cy) < mine) problems.push(`${id}: label "${l.text}" is ${Math.round(other.at(cx, cy))}px from "${other.name}" but ${Math.round(mine)}px from its own "${own.name}"`);
      if (st.points[l.for]) {
        const [x, y] = st.points[l.for];
        const want = st.texts?.[l.for] ?? `(${x}, ${y})`;
        if (l.text !== want) problems.push(`${id}: the label "${l.text}" is not "${want}" for "${l.for}"`);
      } else {
        const want = `y = ${st.hlines?.[l.for]}`;
        if (l.text !== want) problems.push(`${id}: the guide-line label "${l.text}" is not "${want}"`);
      }
      const box = { name: l.text, x0: cx - width / 2, x1: cx + width / 2, y0: l.y - 26, y1: l.y + 8 };
      boxes.push(box);
      for (const [k, c] of st.curves.entries()) {
        for (let i = 0; i <= 1500; i += 1) {
          const x = g.xmin + ((g.xmax - g.xmin) * i) / 1500;
          if ((c.from !== undefined && x < c.from) || (c.to !== undefined && x > c.to)) continue;
          const y = c.f(x);
          if (!Number.isFinite(y) || y < g.ymin || y > g.ymax) continue;
          const qx = m.px(x);
          const qy = m.py(y);
          if (qx > box.x0 - 4 && qx < box.x1 + 4 && qy > box.y0 - 4 && qy < box.y1 + 4) { problems.push(`${id}: label "${l.text}" sits on curve ${k} near x=${x.toFixed(2)}`); break; }
        }
      }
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
    for (const name of [...Object.keys(st.points), ...Object.keys(st.hlines ?? {})]) if (!m.labels.some((l) => l.for === name)) problems.push(`${id}: "${name}" has no label`);
  }
  expect(labelled).toBeGreaterThan(30);
  expect(problems).toEqual([]);
});

test('every figure states every marked coordinate and guide line in its text alternative, and a question figure does not give the answer', async () => {
  const { FIGURES, ITEMS } = await import('../src/book/alevel/figures/modulus.mjs');
  type Item = { kind: string; x: number; y: number };
  const problems: string[] = [];
  for (const [id, make] of Object.entries(FIGURES) as [string, () => string][]) {
    const svg = make();
    const title = /<title id="[^"]*">([^<]*)<\/title>/.exec(svg)?.[1] ?? '';
    const desc = /<desc id="[^"]*">([^<]*)<\/desc>/.exec(svg)?.[1] ?? '';
    for (const it of ((ITEMS as Record<string, Item[]>)[id] ?? [])) {
      const lettered = STATED[id]?.texts && Object.keys(STATED[id].texts!).some((k) => STATED[id].points[k]?.[0] === it.x && STATED[id].points[k]?.[1] === it.y);
      if (it.kind === 'point' && !lettered && !desc.includes(`(${it.x}, ${it.y})`)) problems.push(`${id}: the description does not name (${it.x}, ${it.y})`);
      if (it.kind === 'hline' && !desc.includes(`y = ${it.y}`)) problems.push(`${id}: the description does not name y = ${it.y}`);
    }
    // a number line says every dot and every stretch
    const nl = NUMLINES_STATED[id];
    if (nl) {
      for (const mk of nl.marks) if (!new RegExp(`(?:^|[^\\d.])${String(mk.at).replace('-', '-')}(?![\\d.])`).test(desc)) problems.push(`${id}: the description does not name ${mk.at}`);
    }
    if (desc.length < 80) problems.push(`${id}: the description is too short`);
    if (title.length < 20) problems.push(`${id}: the title is too short`);
    if (id.includes('-q-')) {
      expect(SOURCE, id).toContain(`{fig:${id}}`);
      if (id === 'modulus-q-corner') expect(`${title} ${desc}`, id).not.toMatch(/\bk\s*=|\b9\b|\(0, 9\)|y-intercept/i);
      if (id === 'modulus-q-meet') expect(`${title} ${desc}`, id).not.toMatch(/\(1, 1\)|\(5, 3\)|x-coordinate|\b5\b/i);
    }
  }
  expect(problems).toEqual([]);
  expect(Object.keys(FIGURES).filter((k) => k.includes('-q-')).sort()).toEqual(['modulus-q-corner', 'modulus-q-meet']);
});

test('a format hint ("Type it like ...") never gives the key away', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const problems: string[] = [];
  let hints = 0;
  for (const q of questions()) {
    const m = /Type [^.]* like (.*?)\.?$/.exec(q.plain);
    if (!m || q.answers.length === 0) continue;
    hints += 1;
    if (matches(m[1], q.answers, q.mode)) problems.push(`"${m[1]}" is the key of: ${q.plain.slice(0, 60)}`);
  }
  expect(hints).toBeGreaterThan(25);
  expect(problems).toEqual([]);
});

test('at 320px every figure label is at least 12px tall', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/modulus.html');
  const small = await page.evaluate(() => [...document.querySelectorAll('main svg.graph-svg text')].map((t) => ({ s: t.textContent, h: t.getBoundingClientRect().height })).filter((t) => t.h > 0 && t.h < 12).map((t) => `${t.s} ${t.h.toFixed(1)}`));
  expect(small).toEqual([]);
});

test('at 320px every figure label is 4px clear of every other label', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/modulus.html');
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
  const { FIGURES } = await import('../src/book/alevel/figures/modulus.mjs');
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);
  expect(new Set(used).size).toBe(used.length);
  expect([...used].sort()).toEqual(Object.keys(FIGURES).sort());
  expect(used.length).toBe(22);
  expect(Object.keys(STATED).length + Object.keys(NUMLINES_STATED).length).toBe(22);
});

test('no figure text leaves its picture', async ({ page }) => {
  await page.goto('/courses/a-level/modulus.html');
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

// ---------- the page as a whole ----------
test('the page keeps to its scope: no radians, trigonometry, differentiation or sequences, and the extra is labelled', () => {
  const text = plain(SOURCE.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<p class="where-use">[\s\S]*?<\/p>/, ' ').replace(/<h2>Where this goes next<\/h2>\s*<p>[\s\S]*?<\/p>/, ' ').replace('Angles are not used in this topic.', ' '));
  expect(text).not.toMatch(/arcsin|radian|derivative|dy\/dx|differentiat|sequence|\bsin\b|\bcos\b|\btan\b/i);
  expect(SOURCE).not.toMatch(/data-calc="(?!scientific)/);
  expect(SOURCE.match(/data-calc=/g)?.length).toBe(1);
  // the modulus of a non-linear function is Extra: it sits in one marked sub-section, and its questions say so
  const extraStart = SOURCE.indexOf('<h3>Extra: ');
  const extraEnd = SOURCE.indexOf('</section>', extraStart);
  expect(extraStart).toBeGreaterThan(0);
  const extra = SOURCE.slice(extraStart, extraEnd);
  expect(extra).toContain('<b>[Extra for AQA and OCR]</b>');
  expect(extra).toContain('Edexcel asks you to sketch');
  expect(extra).toContain('abs(x^2-1)');
  expect(SOURCE.slice(0, extraStart)).not.toMatch(/abs\([^)]*\^|f\(abs/);
  const qs = questions();
  const extraQs = qs.filter((q) => q.plain.startsWith('[Extra for AQA and OCR]'));
  expect(extraQs.length).toBe(3);
  for (const q of qs) if (/abs\([^)]*\^|f\(abs/.test(q.plain)) expect(q.plain.startsWith('[Extra for AQA and OCR]'), q.plain.slice(0, 50)).toBe(true);
  // nothing outside the Extra uses abs of a non-linear expression
  let outsideExtra = SOURCE.slice(0, extraStart) + SOURCE.slice(extraEnd);
  for (const q of extraQs) outsideExtra = outsideExtra.replace(q.block, '');
  expect(outsideExtra).not.toMatch(/abs\([^)]*(?:\^|sqrt|ln)/);
});

test('the page has eight numbered lessons in order, each with a Key idea, worked examples and a faded example', () => {
  const lessons = SOURCE.split('<section').filter((sec) => /<h2>\d+\./.test(sec));
  expect(lessons.map((s) => /<h2>([^<]*)<\/h2>/.exec(s)![1])).toEqual(['1. The modulus as a distance from zero', '2. Graphs of modulus functions', '3. Equations with a number on the right', '4. Equations with x on both sides', '5. Inequalities with a modulus', '6. Intervals as modulus inequalities', '7. The modulus as a function', '8. A modulus on both sides']);
  for (const sec of lessons) {
    const name = /<h2>([^<]*)<\/h2>/.exec(sec)?.[1];
    expect(sec, `${name}: a Key idea box`).toContain('class="key"');
    expect(sec, `${name}: a faded example`).toContain('class="worked faded"');
    expect((sec.match(/class="worked"/g) ?? []).length, `${name}: worked examples`).toBeGreaterThanOrEqual(3);
  }
  // every lesson has a Check-your-knowledge set after it, and there is one for flip-it and one for the mixed review
  expect((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length).toBe(11);
});

test('the skip link goes to the first lesson heading (heading ids are cut at 40 characters)', () => {
  const first = /<h2>(1\.[^<]*)<\/h2>/.exec(SOURCE)![1];
  const id = `s-${plain(first).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}`;
  expect(SOURCE).toContain(`href="#${id}"`);
});

test('the warm-up recaps each direct prerequisite with a link, the first Key box names them, and the page ends with where it goes next', async () => {
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const t = (TOPICS as { id: string; needs: string[]; status: string; words: string[]; year: number }[]).find((x) => x.id === 'modulus')!;
  expect(t.status).toBe('live');
  expect(t.year).toBe(2);
  expect(t.needs).toEqual(['functions', 'inequalities']);
  const warm = /<h2>Warm-up[\s\S]*?<\/section>/.exec(SOURCE)![0];
  for (const need of t.needs) expect(warm).toContain(`href="${need}.html`);
  const key = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)![1];
  for (const need of t.needs) expect(key).toContain(`href="${need}.html"`);
  expect(key).toContain('builds on');
  expect(SOURCE).toContain('<h2>Where this goes next</h2>');
  expect(SOURCE.indexOf('<h2>Where this goes next</h2>')).toBeGreaterThan(SOURCE.indexOf('<h2>I can'));
});

test('the page has at least 55 questions, one ladder and one solution on each, and an exam section with mixed-area questions', () => {
  const qs = questions();
  expect(qs.length).toBeGreaterThanOrEqual(55);
  for (const q of qs) {
    expect(q.block.split('<div class="solution">')[0], q.plain.slice(0, 40)).toContain('class="ladder"');
    expect(q.block, q.plain.slice(0, 40)).toContain('class="solution"');
  }
  const exam = /<section class="exam-section">([\s\S]*?)<\/section>/.exec(SOURCE)![1];
  const examQs = exam.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"'));
  expect(examQs.length).toBeGreaterThanOrEqual(5);
  const text = plain(exam);
  // questions that also use another area: quadratics, coordinate geometry (an area), inverse functions, and a quadratic inequality
  for (const area of [/x\^2-3x\+1/, /area of triangle ABC/, /f\^\(-1\)\(5\)/, /x\^2-2x-3 > 0/]) expect(text).toMatch(area);
  expect((exam.match(/<ul class="markscheme">/g) ?? []).length).toBe(examQs.length);
  expect((SOURCE.match(/class="flip-section"/g) ?? []).length).toBe(1);
  expect((SOURCE.match(/class="ckw"/g) ?? []).length).toBe(13); // the warm-up, eleven check sets (one is more practice on earlier sections) and "Push it!"
});

test('every word in the "Words you need" strip and every {term:} on the page is in the glossary, and the new terms are Year 2', async () => {
  const { GLOSSARY } = await import('../src/book/alevel/glossary.mjs');
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const ids = new Map<string, { level: string; strand: string; def: string }>((GLOSSARY as { id: string; level: string; strand: string; def: string }[]).map((g) => [g.id, g]));
  const t = (TOPICS as { id: string; words: string[] }[]).find((x) => x.id === 'modulus')!;
  for (const w of t.words) expect(ids.has(w), w).toBe(true);
  for (const m of SOURCE.matchAll(/\{term:([a-z0-9-]+)(?:\|[^}]*)?\}/g)) expect(ids.has(m[1]), m[1]).toBe(true);
  for (const id of ['modulus', 'modulus-function', 'corner-point', 'case-split', 'tolerance']) { expect(ids.get(id)?.level, id).toBe('Y2'); expect(ids.get(id)?.strand, id).toBe('al-algebra'); expect(t.words, id).toContain(id); }
  for (const id of ['corner-point', 'case-split', 'tolerance']) expect(ids.get(id)!.def, id).not.toMatch(/[{}<>]/);
  expect(t.words.length).toBeGreaterThan(8);
});

// ---------- review additions ----------
test('a hint that could give the decision away shows both forms, and an expression prompt says to leave the prefix out', async () => {
  const strict = (t: string) => norm(t).replace(/>=/g, '>').replace(/<=/g, '<');
  let boundaryQuestions = 0;
  for (const q of questions()) {
    if (q.answers.length === 0) continue;
    const hint = /Type [^.]* like (.*?)\.?$/.exec(q.plain)?.[1];
    const key = norm(q.answers[0]);
    // a slip that differs from the key only in > against >= (or < against <=) must not be hinted by the key's own sign
    if (/[<>]/.test(key) && q.wrongs.some((w) => w.values.some((v) => strict(v) === strict(key) && norm(v) !== key))) {
      boundaryQuestions += 1;
      expect(hint, q.plain.slice(0, 60)).toBeTruthy();
      expect(norm(hint!), `${q.plain.slice(0, 60)}: shows >= or <=`).toMatch(/>=|<=/);
      expect(norm(hint!).replace(/>=|<=/g, ''), `${q.plain.slice(0, 60)}: shows > or <`).toMatch(/[<>]/);
    }
  }
  expect(boundaryQuestions).toBeGreaterThanOrEqual(7);
  const expr = questions().filter((q) => /Find f\^\(-1\)\(x\)\.|Write abs\(x-5\) without bars/.test(q.plain));
  expect(expr.length).toBe(2);
  for (const q of expr) expect(q.plain, q.plain.slice(0, 60)).toContain('Type only the expression');
});

test('every axis letter drawn is the one the figure names, and no blank repeats its own number in the step it finishes', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/modulus.mjs');
  for (const [id, make] of Object.entries(FIGURES) as [string, () => string][]) {
    if (!(id in STATED)) continue;
    const svg = make();
    const alts = [...svg.matchAll(/<text[^>]*class="svg-t alt"([^>]*)>([^<]*)<\/text>/g)].map((m) => ({ attrs: m[1], text: m[2] })).filter((t) => !/data-for/.test(t.attrs));
    const xs = alts.filter((t) => /text-anchor="start"/.test(t.attrs)).map((t) => ({ x: Number(/ x="([\d.-]+)"/.exec(t.attrs)![1]), t: t.text })).sort((a, b) => a.x - b.x);
    const ys = alts.filter((t) => /text-anchor="middle"/.test(t.attrs));
    expect(xs[xs.length - 1].t, `${id}: horizontal axis letter`).toBe('x');
    expect(ys.map((t) => t.text), `${id}: vertical axis letter`).toEqual(['y']);
  }
  const problems: string[] = [];
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((b) => b.split('</details>')[0]);
  expect(faded.length).toBe(8);
  for (const box of faded) {
    for (const li of box.matchAll(/<li>([\s\S]*?)<\/li>/g)) {
      const parts = li[1].split(/<span class="blank" data-answers="([^"]*)">___<\/span>/);
      for (let i = 1; i < parts.length; i += 2) {
        const before = plain(parts.slice(0, i).filter((_, k) => k % 2 === 0).join(' '));
        const nums = [...before.matchAll(/(?<![\d.])\d+(?:\.\d+)?(?![\d.])/g)].map((m) => Number(m[0]));
        if (nums.includes(Math.abs(Number(parts[i])))) problems.push(`the blank "${parts[i]}" repeats a number already in: ${before.slice(0, 90)}`);
      }
    }
  }
  expect(problems).toEqual([]);
});

// ---------- "Push it!": the two questions that end the page, each recomputed here (test/support/push-it.ts compares) ----------
const isPushIt = push.isPushItQuestion('modulus.html');

test('"Push it!": the least total distance to the houses at 2, 5 and 20 km is 18 km, and ||x - 2| - 5| = k has three solutions only for k = 5', async () => {
  const houses = [2, 5, 20];
  const total = (x: number) => houses.reduce((sum, house) => sum + Math.abs(x - house), 0);
  let bestPlace = 0;
  for (let step = 0; step <= 2500; step += 1) if (total(step / 100) < total(bestPlace)) bestPlace = step / 100;
  const mean = houses.reduce((a, b) => a + b, 0) / houses.length;

  // ||x - 2| - 5| = k: |x - 2| is 5 + k or 5 - k, and a modulus cannot be negative
  const nested = (x: number) => Math.abs(Math.abs(x - 2) - 5);
  const solutions = (k: number) => {
    const distances = [5 + k, 5 - k].filter((d) => d >= 0);
    const found = [...new Set(distances.flatMap((d) => [2 - d, 2 + d]))].sort((a, b) => a - b);
    for (const x of found) expect(nested(x)).toBeCloseTo(k, 12);
    // and a fine scan finds no crossing anywhere else
    for (let x = -40.00005; x < 40; x += 0.0001) if ((nested(x) - k) * (nested(x + 0.0001) - k) < 0) expect(found.some((s) => Math.abs(s - x) < 0.001), `a crossing near ${x} for k = ${k}`).toBe(true);
    return found;
  };
  const withThree = [0, 0.5, 1, 2.5, 4.99, 5, 5.01, 6, 9].filter((k) => solutions(k).length === 3);
  expect(withThree).toEqual([5]);
  const three = solutions(5);
  await push.expectPushIt('modulus.html', [
    { find: 'Find the least possible value of this total', key: push.number(total(bestPlace)), accept: ['18', '18.0'], reject: ['5', '21', '22', '24'], slips: [
      { typed: '22', is: push.number(total(mean)), says: /depot at 9 km, the mean/ },
      { typed: '24', is: push.number(total((Math.min(...houses) + Math.max(...houses)) / 2)), says: /depot at 11 km, halfway between the outer houses/ },
      { typed: '21', is: push.number(total(houses[0])), says: /depot at the house 2 km from the town/ },
      { typed: '5', is: push.number(bestPlace), says: /That is where the depot should go/ }] },
    { find: 'has a modulus inside a modulus', key: push.numbersInAnyOrder(three), accept: ['-8 or 2 or 12', '12 or 2 or -8'], reject: ['-8 or 12', '2', '-3 or 7', '-8 or 2 or 12 or 5'], slips: [
      { typed: '-3 or 7', is: push.numbersInAnyOrder(solutions(0)), says: /solutions for k=0/ },
      { typed: '-8 or 12', is: push.numbersInAnyOrder(three.filter((x) => Math.abs(x - 2) > 0)), says: /abs\(x-2\) can also be 0/ },
      { typed: '2 or 12', is: push.numbersInAnyOrder(three.filter((x) => x >= 2)), says: /second solution, to the left of 2/ },
      { typed: '5', is: push.number(withThree[0]), says: /That is the value of k/ }] },
  ]);
});
