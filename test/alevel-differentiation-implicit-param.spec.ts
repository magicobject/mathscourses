import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { unbracketedTrigSnippets } from './support/trig-brackets';
import * as push from './support/push-it';

const ROOT = join(__dirname, '..');
const SOURCE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'differentiation-implicit-param.html'), 'utf8');
const PI = Math.PI;
const close = (a: number, b: number, tol = 1e-7) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

// Checks for the Implicit and parametric differentiation page that a general test cannot make:
//   - every typed key is RECOMPUTED here from the question's own curve: an implicit gradient from the partial derivatives of the
//     curve's equation, a parametric gradient from numerical derivatives of x(t) and y(t), a line from a point and a gradient;
//     nothing is retyped from the page;
//   - every wrong-answer value is recomputed from the slip its message names, and the message is checked for that slip;
//   - an algebra key (a gradient in x and y, or in t) is compared with the true gradient at points of the curve;
//   - every curve, tangent, normal and marked point of every figure is read back from the figure module and checked against the
//     equation the page states, and the two exam figures carry no number at all;
//   - hints and wrong-answer messages never print a question's own key;
//   - every typed form goes through the real answer checker.

// ---------- numerical tools ----------
type Fn2 = (x: number, y: number) => number;
const H = 1e-5;
/** The gradient of the curve F(x, y) = 0 at (x, y): minus the x-partial over the y-partial. */
const gradImplicit = (F: Fn2, x: number, y: number) => -((F(x + H, y) - F(x - H, y)) / (2 * H)) / ((F(x, y + H) - F(x, y - H)) / (2 * H));
/** The gradient of the parametric curve (fx(t), fy(t)) at t: dy/dt over dx/dt, each a central difference. */
const gradParametric = (fx: (t: number) => number, fy: (t: number) => number, t: number) => ((fy(t + H) - fy(t - H)) / (2 * H)) / ((fx(t + H) - fx(t - H)) / (2 * H));
/** Every root of f in [lo, hi] by scanning for a change of sign and bisecting. */
function roots(f: (x: number) => number, lo: number, hi: number): number[] {
  const out: number[] = [];
  const n = 100000;
  let px = lo;
  let py = f(lo);
  for (let i = 1; i <= n; i += 1) {
    const x = lo + ((hi - lo) * i) / n;
    const y = f(x);
    if (Number.isFinite(y) && Number.isFinite(py) && Math.sign(y) !== Math.sign(py)) {
      let a = px;
      let b = x;
      for (let k = 0; k < 60; k += 1) { const m = (a + b) / 2; if (Math.sign(f(m)) === Math.sign(f(a))) a = m; else b = m; }
      out.push((a + b) / 2);
    }
    px = x;
    py = y;
  }
  return out.filter((v, i) => i === 0 || Math.abs(v - out[i - 1]) > 1e-6);
}

// ---------- reading the page ----------
const ENTITIES: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"', minus: '-', ldquo: '"', rdquo: '"', rsquo: "'", nbsp: ' ', times: '*', sup2: '^2', sup3: '^3', hellip: '...', middot: '.', radic: 'sqrt', pi: '\u03c0' };
const decode = (t: string) => t.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&([a-z0-9]+);/gi, (m, n) => ENTITIES[n] ?? m);
const plain = (h: string) => decode(h.replace(/\{m:([^}]*)\}/g, (_, t: string) => t.replace(/</g, '&lt;')).replace(/<[^>]+>/g, '').replace(/\{m:/g, '').replace(/\}/g, '')).replace(/\s+/g, ' ').trim();

/** The number a typed form stands for: 1/5, -3/4, 4sqrt(2), 0.16, 3/2. */
function one(s: string): number {
  let e = decode(s).replace(/\s+/g, '').replace(/^[a-z]+=/, '');
  e = e.replace(/sqrt(\d+)/g, 'sqrt($1)');
  e = e.replace(/(\d|\))(sqrt)/g, '$1*$2').replace(/\)\(/g, ')*(').replace(/(\d)\(/g, '$1*(');
  e = e.replace(/sqrt/g, 'Math.sqrt').replace(/\^/g, '**');
  if (!/^[\d.+\-*/()]*$/.test(e.replace(/Math\.sqrt/g, ''))) throw new Error(`cannot read "${s}" as a number (${e})`);
  return new Function(`return (${e});`)() as number;
}
const val = (raw: string): number[] => decode(raw).toLowerCase().split(/\s*(?:,|\bor\b|\band\b)\s*/).filter(Boolean).map(one).sort((a, b) => a - b);
const sameList = (a: number[], b: number[], tol = 1e-7) => a.length === b.length && a.every((v, i) => close(v, b[i], tol));
const list = (x: number | number[]) => (Array.isArray(x) ? [...x] : [x]).sort((a, b) => a - b);

/** The value of a typed expression such as (2x+y)/(2y-x), 3t/2-3/t or -k*sqrt(h), for the given letters. */
function ev(src: string, vars: Record<string, number>): number {
  let e = decode(src).toLowerCase().replace(/\s+/g, '').replace(/^(y|dy\/dx|dh\/dt|dm\/dt|dn\/dt)=/, '');
  e = e.replace(/sqrt/g, '@').replace(/@(\d+\.?\d*|[a-z])/g, '@($1)');
  e = e.replace(/(\d|\)|[a-z])(?=[a-z(@])/g, '$1*').replace(/\^/g, '**').replace(/@/g, 'Math.sqrt');
  if (!/^[\d.+\-*/()a-z]*$/.test(e.replace(/Math\.sqrt/g, ''))) throw new Error(`cannot read "${src}" (${e})`);
  return new Function(...Object.keys(vars), `return (${e});`)(...Object.values(vars)) as number;
}

type Wrong = { values: string[]; text: string; claimed: boolean };
type Question = { plain: string; mode: string; answers: string[]; wrongs: Wrong[]; hints: string[]; block: string; solution: string };
function questions(): Question[] {
  return SOURCE.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"')).map((block) => {
    const attrs = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
    const answers = decode(/data-answers="([^"]*)"/.exec(attrs)?.[1] ?? '').split(';').map((x) => x.trim()).filter(Boolean);
    const wrongList = /<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '';
    const wrongs = [...wrongList.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ values: decode(m[1]).split(';').map((x) => x.trim()).filter(Boolean), text: plain(m[2]), claimed: false }));
    const hints = [...(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1]));
    return { plain: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''), mode: /data-mode="([^"]*)"/.exec(attrs)?.[1] ?? 'value', answers, wrongs, hints, block, solution: plain(/<div class="solution">([\s\S]*?)<\/div>/.exec(block)?.[1] ?? '') };
  });
}
const QUESTIONS = questions();
/** The one question whose text contains `fragment`. Each question is claimed once, so a fragment that fits two is an error. */
const claimed = new Set<Question>();
function find(fragment: string): Question {
  const hits = QUESTIONS.filter((q) => q.plain.includes(fragment));
  if (hits.length !== 1) throw new Error(`"${fragment}" matches ${hits.length} questions`);
  claimed.add(hits[0]);
  return hits[0];
}
function claimSlip(q: Question, matches: (values: string[]) => boolean, says: RegExp, what: string) {
  const w = q.wrongs.find((x) => !x.claimed && matches(x.values));
  expect(w, `${q.plain.slice(0, 50)}: a wrong-answer message for ${what}`).toBeTruthy();
  w!.claimed = true;
  expect(w!.text, `${q.plain.slice(0, 50)}: the message for ${what}`).toMatch(says);
}
function noUnexplainedWrong(q: Question) {
  for (const w of q.wrongs) expect(w.claimed, `${q.plain.slice(0, 50)}: a wrong-answer message that no slip explains: ${w.values[0]}`).toBe(true);
}

// ---------- the typed keys ----------
type Slip = { typed: number | number[]; says: RegExp; tol?: number };
/** A number or a list of numbers: every typed form of the key equals it; every wrong-answer message is a named slip. */
function number(fragment: string, expected: number | number[], slips: Slip[] = []) {
  const q = find(fragment);
  expect(q.answers.length, fragment).toBeGreaterThan(0);
  for (const form of q.answers) expect(sameList(val(form), list(expected)), `${fragment}: key "${form}" is ${val(form)}, not ${expected}`).toBe(true);
  for (const s of slips) {
    expect(sameList(list(s.typed), list(expected)), `${fragment}: a slip must differ from the key (${s.typed})`).toBe(false);
    claimSlip(q, (vs) => vs.every((v) => sameList(val(v), list(s.typed), s.tol)) && vs.length > 0, s.says, `the value ${s.typed}`);
  }
  noUnexplainedWrong(q);
}
type FSlip = { g: (v: Record<string, number>) => number; says: RegExp };
/** An algebra key: every typed form equals the true function at every sample; every slip is a named function that differs from it. */
function formula(fragment: string, truth: (v: Record<string, number>) => number, samples: Record<string, number>[], slips: FSlip[] = []) {
  const q = find(fragment);
  for (const form of q.answers) for (const v of samples) expect(close(ev(form, v), truth(v), 1e-6), `${fragment}: key "${form}" at ${JSON.stringify(v)} is ${ev(form, v)}, not ${truth(v)}`).toBe(true);
  for (const s of slips) {
    expect(samples.some((v) => !close(s.g(v), truth(v), 1e-6)), `${fragment}: a slip must differ from the key`).toBe(true);
    claimSlip(q, (vs) => vs.length > 0 && vs.every((f) => samples.every((v) => close(ev(f, v), s.g(v), 1e-6))), s.says, 'a named formula');
  }
  noUnexplainedWrong(q);
}
/** The line a*x + b*y = c as normalised coefficients (a, b, c), read from a typed equation such as 4x-3y=-25, y=3x-4 or 3x-4. */
function lineOf(s: string): number[] {
  const t = decode(s).replace(/\s+/g, '');
  const [l, r] = t.includes('=') ? t.split('=') : ['y', t];
  const f = (x: number, y: number) => ev(l, { x, y }) - ev(r, { x, y });
  const c0 = f(0, 0);
  const a = f(1, 0) - c0;
  const b = f(0, 1) - c0;
  const k = (Math.abs(a) > 1e-9 ? a : b) > 0 ? Math.hypot(a, b, c0) : -Math.hypot(a, b, c0);
  return [a / k, b / k, -c0 / k];
}
/** The line through (x0, y0) with gradient m, normalised the same way; m = Infinity is the vertical line. */
function lineThrough(x0: number, y0: number, m: number): number[] {
  const a = -m;
  const b = 1;
  const c = y0 - m * x0;
  const k = a > 0 ? Math.hypot(a, b, c) : Math.abs(a) > 1e-9 ? -Math.hypot(a, b, c) : Math.hypot(a, b, c);
  return [a / k, b / k, c / k];
}
const sameLine = (p: number[], q: number[]) => p.every((v, i) => close(v, q[i], 1e-7));
type LSlip = { line: number[]; says: RegExp };
function line(fragment: string, expected: number[], slips: LSlip[] = []) {
  const q = find(fragment);
  for (const form of q.answers) expect(sameLine(lineOf(form), expected), `${fragment}: key "${form}" is ${lineOf(form)}, not ${expected}`).toBe(true);
  for (const s of slips) {
    expect(sameLine(s.line, expected), `${fragment}: a slip must differ from the key`).toBe(false);
    claimSlip(q, (vs) => vs.length > 0 && vs.every((f) => sameLine(lineOf(f), s.line)), s.says, 'a named line');
  }
  noUnexplainedWrong(q);
}

// ---------- the curves of the page ----------
const circle13: Fn2 = (x, y) => x * x + y * y - 13;
const cubicY: Fn2 = (x, y) => y ** 3 + 4 * x - 12;
const expY: Fn2 = (x, y) => Math.exp(y) - 2 * x - 1;
const threeY: Fn2 = (x, y) => x * x + 3 * y * y - 7;
const xyPlusYY: Fn2 = (x, y) => x * y + y * y - 10;
const twoProducts: Fn2 = (x, y) => x * x * y + x * y * y - 2;
const circle25: Fn2 = (x, y) => x * x + y * y - 25;
const xyy: Fn2 = (x, y) => x * y * y + x * x - 5;
const circleB: Fn2 = (x, y) => x * x + y * y - 6 * x + 8 * y;
const ovalOne: Fn2 = (x, y) => x * x + x * y + y * y - 7;
const ovalTwo: Fn2 = (x, y) => x * x - 2 * x * y + 2 * y * y - 4;
const hyperbolaC: Fn2 = (x, y) => x * x + x * y - y * y - 5;
const xExpY: Fn2 = (x, y) => x * Math.exp(y) - 5;
const cubes: Fn2 = (x, y) => x ** 3 + y ** 3 - 9;
const yy4x: Fn2 = (x, y) => y * y - 4 * x;


const onCurve = (F: Fn2, x: number, y: number) => expect(Math.abs(F(x, y)), `(${x}, ${y}) is on the curve`).toBeLessThan(1e-9);
/** y such that (x, y) is on the curve x^2 + x y - y^2 = 5: the two roots of y^2 - x y + (5 - x^2) = 0. */
const hyperbolaY = (x: number, upper: boolean) => (x + (upper ? 1 : -1) * Math.sqrt(5 * x * x - 20)) / 2;

test('every typed answer is recomputed, and each wrong answer is the slip its message names', () => {
  // ---------- the warm-up ----------
  const chain = (x: number) => ((2 * (x + H) - 5) ** 3 - (2 * (x - H) - 5) ** 3) / (2 * H);
  formula('y=(2x-5)^3', (v) => chain(v.x), [{ x: 0.5 }, { x: 1.7 }, { x: 3.1 }, { x: -1.2 }], [
    { g: (v) => 3 * (2 * v.x - 5) ** 2, says: /did not multiply by the derivative of the inside/ },
    { g: (v) => 6 * (2 * v.x - 5) ** 3, says: /did not lower the power/ },
  ]);
  formula('x=2t and y=t^2', (v) => (v.x / 2) ** 2, [{ x: 1 }, { x: 3 }, { x: -2.5 }], [{ g: (v) => v.x ** 2 / 2, says: /squared only the x/ }]);
  const tangentGradient = 2 / 5;
  number('Find the gradient of the normal at that point', -1 / tangentGradient, [
    { typed: 1 / tangentGradient, says: /turned the fraction upside down but did not change the sign/ },
    { typed: -tangentGradient, says: /changed the sign but did not turn the fraction upside down/ },
  ]);
  line('with gradient -2 through the point (1, 5)', lineThrough(1, 5, -2), [{ line: lineThrough(1, 0, -2), says: /left out the 5/ }]);
  number('Solve 3t^2-3=0', roots((t) => 3 * t * t - 3, -5, 5), [{ typed: 1, says: /found one solution/ }]);

  // ---------- lesson 1: terms in y ----------
  onCurve(circle13, 2, 3);
  const circleSlope = gradImplicit(circle13, 2, 3);
  number('x^2+y^2=13', circleSlope, [
    { typed: -circleSlope, says: /lost a minus sign/ },
    { typed: -3 / 2, says: /put y in the numerator and x in the denominator/ },
  ]);
  onCurve(cubicY, 1, 2);
  const cubicSlope = gradImplicit(cubicY, 1, 2);
  number('y^3+4x=12', cubicSlope, [
    { typed: -4 / 2 ** 2, says: /power 3 comes down as a factor/ },
    { typed: -4 / (3 * 1 ** 2), says: /put the x-coordinate into 3y\^2/ },
  ]);
  const yAtFour = Math.log(2 * 4 + 1);
  onCurve(expY, 4, yAtFour);
  number('e^y=2x+1', gradImplicit(expY, 4, yAtFour), [
    { typed: 2 * Math.exp(yAtFour), says: /multiplied by e\^y/ },
    { typed: 2, says: /left out the division by e\^y/ },
  ]);

  // ---------- lesson 2: products ----------
  onCurve(threeY, 2, 1);
  const threeSlope = gradImplicit(threeY, 2, 1);
  number('x^2+3y^2=7', threeSlope, [
    { typed: -2 / 1, says: /differentiated 3y\^2 as 2y/ },
    { typed: -threeSlope, says: /lost a minus sign/ },
  ]);
  onCurve(xyPlusYY, 3, 2);
  number('xy+y^2=10', gradImplicit(xyPlusYY, 3, 2), [
    { typed: 0, says: /differentiated xy as x frac\(dy, dx\)/ },
    { typed: -2 / 3, says: /left out the term from y\^2/ },
  ]);
  onCurve(twoProducts, 1, 1);
  const productsSlope = gradImplicit(twoProducts, 1, 1);
  number('x^2 y+x y^2=2', productsSlope, [
    { typed: -(2 * 1 * 1 + 1 * 1), says: /did not divide by the common factor/ },
    { typed: -productsSlope, says: /lost a sign/ },
  ]);

  // ---------- lesson 3: tangents, normals, flat tangents ----------
  onCurve(circle25, -4, 3);
  const slopeAtMinusFour = gradImplicit(circle25, -4, 3);
  line('tangent to the curve x^2+y^2=25 at the point (-4, 3)', lineThrough(-4, 3, slopeAtMinusFour), [
    { line: lineThrough(-4, 3, -3 / -4), says: /used -frac\(y, x\) for the gradient/ },
    { line: lineThrough(-4, 3, -1 / slopeAtMinusFour), says: /equation of the normal/ },
  ]);
  onCurve(xyy, 1, 2);
  const xyySlope = gradImplicit(xyy, 1, 2);
  number('x y^2+x^2=5', -1 / xyySlope, [
    { typed: xyySlope, says: /gradient of the tangent/ },
    { typed: -xyySlope, says: /changed the sign of the gradient of the tangent but did not turn the fraction upside down/ },
    { typed: 1 / xyySlope, says: /turned the fraction upside down but did not change the sign/ },
  ]);
  // the circle x^2 + y^2 - 6x + 8y = 0 has centre (3, -4) and radius 5: its flat tangents are where y is greatest or least
  const flatAngles = roots((th) => 5 * Math.cos(th), 0.01, 2 * PI - 0.01);
  const flatPoints = flatAngles.map((th) => [3 + 5 * Math.cos(th), -4 + 5 * Math.sin(th)]);
  expect(flatPoints.length).toBe(2);
  for (const [x, y] of flatPoints) { onCurve(circleB, x, y); expect(Math.abs(gradImplicit(circleB, x, y)), 'flat').toBeLessThan(1e-6); }
  number('x^2+y^2-6x+8y=0', Math.max(...flatPoints.map((p) => p[1])), [
    { typed: flatPoints[0][0], says: /x-coordinate of both points/ },
    { typed: Math.min(...flatPoints.map((p) => p[1])), says: /smaller of the two y-coordinates/ },
  ]);

  // ---------- lesson 4: parametric gradient ----------
  const fx4 = (t: number) => t * t + 3 * t;
  const fy4 = (t: number) => t ** 3 - 2 * t;
  const slope4 = gradParametric(fx4, fy4, 1);
  number('x=t^2+3t', slope4, [
    { typed: 1 / slope4, says: /divided frac\(dx, dt\) by frac\(dy, dt\)/ },
    { typed: 3 * 1 - 2, says: /That is frac\(dy, dt\) at t=1/ },
  ]);
  const slopeTrig = gradParametric((t) => 4 * Math.cos(t), (t) => 3 * Math.sin(t), PI / 4);
  number('x=4 cos(t)', slopeTrig, [
    { typed: -slopeTrig, says: /lost the minus sign/ },
    { typed: (-4 * Math.sin(PI / 4)) / (3 * Math.cos(PI / 4)), says: /divided frac\(dx, dt\) by frac\(dy, dt\)/ },
  ]);
  const slopeLn = gradParametric(Math.log, (t) => t * t, 2);
  number('x=ln t', slopeLn, [
    { typed: 2 * 2 * (1 / 2), says: /multiplied frac\(dy, dt\) by frac\(dx, dt\)/ },
    { typed: 1 / slopeLn, says: /divided frac\(dx, dt\) by frac\(dy, dt\)/ },
  ]);

  // ---------- lesson 5: tangents and stationary points of a parametric curve ----------
  const fx5 = (t: number) => t * t;
  const fy5 = (t: number) => t ** 3;
  const slope5 = gradParametric(fx5, fy5, 2);
  line('y=t^3 at the point where t=2', lineThrough(fx5(2), fy5(2), slope5), [
    { line: lineThrough(4, 8, 3 * 2 ** 2), says: /used frac\(dy, dt\) as the gradient/ },
    { line: lineThrough(4, 8, -1 / slope5), says: /equation of the normal/ },
  ]);
  const fxN = (t: number) => 3 * t;
  const fyN = (t: number) => t * t;
  const slopeN = gradParametric(fxN, fyN, 1);
  line('normal to the curve x=3t, y=t^2 at the point where t=1', lineThrough(fxN(1), fyN(1), -1 / slopeN), [
    { line: lineThrough(fxN(1), fyN(1), slopeN), says: /equation of the tangent/ },
    { line: lineThrough(fxN(1), fyN(1), -1 / (2 * 1)), says: /used frac\(dy, dt\) as the gradient/ },
  ]);
  const fx6 = (t: number) => t * t + 1;
  const fy6 = (t: number) => t ** 3 - 12 * t;
  const dydt6 = (t: number) => (fy6(t + H) - fy6(t - H)) / (2 * H);
  const dxdt6 = (t: number) => (fx6(t + H) - fx6(t - H)) / (2 * H);
  const flatT = roots(dydt6, 0.01, 10);
  expect(flatT.length).toBe(1);
  number('Find the value of t at that point', flatT[0], [
    { typed: 4, says: /found t\^2=4 and stopped/ },
    { typed: roots(dxdt6, -1, 1)[0], says: /derivative frac\(dx, dt\) is 0/ },
  ]);
  number('Find the y-coordinate of that point', fy6(flatT[0]), [
    { typed: fy6(-flatT[0]), says: /other stationary point/ },
    { typed: fx6(flatT[0]), says: /x-coordinate of the stationary point/ },
  ]);

  // ---------- lesson 6: forming a differential equation ----------
  formula('patch of mould', (v) => v.k * v.a, [{ k: 1.7, a: 2.3 }, { k: 0.4, a: 9 }], [
    { g: (v) => v.k / v.a, says: /inversely proportional/ },
    { g: (v) => v.k, says: /constant rate/ },
  ]);
  formula('bacteria', (v) => -v.k * v.n, [{ k: 1.7, n: 2.3 }, { k: 0.4, n: 9 }], [{ g: (v) => v.k * v.n, says: /an increase/ }]);
  number('Water leaks from a tank', -5, [{ typed: 5, says: /decrease/ }]);

  // ---------- flip it ----------
  const kSlope = gradImplicit((x, y) => x * x + 3 * y * y - 13, 1, 2); // the curve with k = 3 through (1, 2)
  expect(close(kSlope, -1 / 6)).toBe(true);
  number('gradient there is -frac(1, 6)', -1 / (kSlope * 2), [
    { typed: -1 / kSlope, says: /left the y out of k y/ },
    { typed: 2 / 6, says: /divided the wrong way round/, tol: 1e-3 },
  ]);
  const aSlope = (a: number) => gradParametric((t) => t * t, (t) => t ** 3 + a * t, 1);
  expect(close(aSlope(5), 4)).toBe(true);
  number('y=t^3+a t', 5, [
    { typed: 4 - 3, says: /set frac\(dy, dt\) equal to 4/ },
    { typed: 4 / 2 - 3, says: /multiplied by frac\(dx, dt\)/ },
  ]);
  onCurve(yy4x, 9, 6);
  number('Differentiate y^2=4x', gradImplicit(yy4x, 9, 6), [
    { typed: 2 / 9, says: /put the x-coordinate into frac\(2, y\)/ },
    { typed: 4 / 6, says: /so the 2 is missing/ },
  ]);

  // ---------- mixed review ----------
  onCurve(xExpY, 5, 0);
  const mixedSlope = gradImplicit(xExpY, 5, 0);
  number('x e^y=5', mixedSlope, [
    { typed: 0, says: /left out the term e\^y from the product rule/ },
    { typed: -mixedSlope, says: /lost a minus sign/ },
  ]);
  const slope7 = (t: number) => gradParametric((s) => s * s + s, (s) => s ** 3, t);
  const gradientOneT = roots((t) => slope7(t) - 1, 0.05, 5);
  const otherT = roots((t) => slope7(t) - 1, -0.45, -0.01);
  expect(gradientOneT.length).toBe(1);
  expect(otherT.length).toBe(1);
  number('has gradient 1 at two values of t', gradientOneT, [{ typed: otherT, says: /the other solution/, tol: 1e-3 }]);
  onCurve(cubes, 1, 2);
  const cubesSlope = gradImplicit(cubes, 1, 2);
  number('x^3+y^3=9', cubesSlope, [
    { typed: -1 / 2, says: /wrote y\^2 as y after cancelling the 3/ },
    { typed: 1 / cubesSlope, says: /turned the fraction upside down/ },
  ]);
  const rateAt25 = -4; // decreasing at 4 grams per hour
  number('When m=25', -rateAt25 / 25, [
    { typed: 25 / 4, says: /divided 25 by 4/ },
    { typed: rateAt25 / 25, says: /minus sign is already in the equation/ },
  ]);

  // ---------- exam: the curve C ----------
  const cSamples = [3, 4, 5, -3, -4.5].flatMap((x) => [true, false].map((upper) => ({ x, y: hyperbolaY(x, upper) })));
  for (const s of cSamples) onCurve(hyperbolaC, s.x, s.y);
  formula('x^2+x y-y^2=5. Find', (v) => gradImplicit(hyperbolaC, v.x, v.y), cSamples, [
    { g: (v) => (2 * v.x + v.y) / (v.x - 2 * v.y), says: /wrong sign/ },
    { g: (v) => (2 * v.x + v.y) / (2 * v.y), says: /differentiated x y as y/ },
  ]);
  onCurve(hyperbolaC, 3, 4);
  const slopeAtP = gradImplicit(hyperbolaC, 3, 4);
  expect(close(slopeAtP, 2)).toBe(true);
  line('equation of the normal to C at P', lineThrough(3, 4, -1 / slopeAtP), [
    { line: lineThrough(3, 4, slopeAtP), says: /equation of the tangent/ },
    { line: lineThrough(3, 4, 1 / slopeAtP), says: /upside down but did not change its sign/ },
  ]);
  // flat tangents of C: where 2x + y = 0 on either piece, found by scanning both pieces
  const flatOnC = [true, false].flatMap((upper) => [roots((x) => 2 * x + hyperbolaY(x, upper), 2, 12), roots((x) => 2 * x + hyperbolaY(x, upper), -12, -2)]).flat();
  number('Find the number of points on C', flatOnC.length, [{ typed: roots((x) => 5 * x * x - 5, -5, 5).length, says: /Check the sign of each x\^2 term/ }]);

  // ---------- exam: the curve D ----------
  const fxD = (t: number) => t * t + 3;
  const fyD = (t: number) => t ** 3 - 6 * t;
  const dSamples = [0.7, 1.3, 2.2, -1.5, -0.4].map((t) => ({ t }));
  formula('y=t^3-6t. Find', (v) => gradParametric(fxD, fyD, v.t), dSamples, [
    { g: (v) => 1 / gradParametric(fxD, fyD, v.t), says: /divided frac\(dx, dt\) by frac\(dy, dt\)/ },
    { g: (v) => 3 * v.t ** 2 - 6, says: /That is frac\(dy, dt\)/ },
  ]);
  const slopeD = gradParametric(fxD, fyD, 2);
  line('tangent to D in part (a) at the point where t=2', lineThrough(fxD(2), fyD(2), slopeD), [
    { line: lineThrough(2 ** 2, fyD(2), slopeD), says: /left out the \+3/ },
    { line: lineThrough(fxD(2), fyD(2), -1 / slopeD), says: /equation of the normal/ },
  ]);
  const dydtD = (t: number) => (fyD(t + H) - fyD(t - H)) / (2 * H);
  const stationaryD = roots(dydtD, -5, 5);
  expect(stationaryD.length).toBe(2);
  const yValuesD = stationaryD.map(fyD);
  number('exact y-coordinate of the one for which y>0', Math.max(...yValuesD), [
    { typed: Math.min(...yValuesD), says: /other stationary point/ },
    { typed: Math.round(Math.max(...yValuesD) * 100) / 100, says: /decimal value/, tol: 1e-3 },
    { typed: fxD(stationaryD[0]), says: /x-coordinate of both stationary points/ },
  ]);

  // ---------- exam: the tank ----------
  formula('depth of the water is h metres', (v) => -v.k * Math.sqrt(v.h), [{ k: 1.7, h: 5 }, { k: 0.6, h: 9.5 }], [
    { g: (v) => v.k * Math.sqrt(v.h), says: /an increase/ },
    { g: (v) => -v.k * v.h, says: /proportional to h\. The sentence says/ },
  ]);
  const kTank = 6 / Math.sqrt(16);
  number('When h=16', kTank, [
    { typed: 6 * 4, says: /multiplied 6 by 4/ },
    { typed: 6 / 16, says: /where sqrt\(h\) belongs/ },
  ]);
  number('Find the rate at which the depth is decreasing', kTank * Math.sqrt(4), [
    { typed: kTank * 4, says: /put 4 where sqrt\(h\) belongs/ },
    { typed: -kTank * Math.sqrt(4), says: /negative/ },
  ]);

  // ---------- every typed question has been claimed ----------
  // the two "Push it!" questions are recomputed in their own test at the end of this file
  const unclaimed = QUESTIONS.filter((q) => !/data-type="mc"/.test(q.block) && !claimed.has(q) && !isPushIt(q.block)).map((q) => q.plain.slice(0, 60));
  expect(unclaimed, 'typed questions that this test does not recompute').toEqual([]);
  expect(QUESTIONS.filter((q) => !/data-type="mc"/.test(q.block) && !isPushIt(q.block)).length).toBe(40);
});

test('the multiple-choice keys are decided from the maths', () => {
  const right = (q: Question) => plain(/<li data-correct>([\s\S]*?)<\/li>/.exec(q.block)![1]);
  const mc = (fragment: string, text: string) => {
    const hits = QUESTIONS.filter((q) => q.plain.includes(fragment) && /data-type="mc"/.test(q.block));
    expect(hits.length, fragment).toBe(1);
    expect(right(hits[0]), fragment).toBe(text);
    expect((hits[0].block.match(/<li data-/g) ?? []).length, fragment).toBe(3);
  };
  // the derivative of e^(3x) is 3 e^(3x), checked numerically
  const D = (x: number) => (Math.exp(3 * (x + H)) - Math.exp(3 * (x - H))) / (2 * H);
  expect(close(D(0.5), 3 * Math.exp(1.5), 1e-6)).toBe(true);
  mc('derivative of e^(3x)', '3e^(3x)');
  mc('derivative of y^3 with respect to x', '3y^2 dy/dx');
  // d/dx of x y along the curve x y = 6: x dy/dx + y is 0 there, since x y is constant
  const slopeXY = gradImplicit((x, y) => x * y - 6, 2, 3);
  expect(close(2 * slopeXY + 3, 0, 1e-6)).toBe(true);
  mc('derivative of xy with respect to x', 'x dy/dx + y');
  mc('At a point on the curve where y=-4', 'The tangent is vertical');
  mc('Which of these is correct?', 'dy/dx = (dy/dt) divided by (dx/dt)');
  mc('when is the tangent vertical?', 'When dx/dt is 0 and dy/dt is not 0');
  mc('proportional to the square root of p', 'dp/dt = k sqrt(p)');
  // Ana: the circle's working must have dy/dx in it: the derivative of y^2 along a circle is 2y dy/dx, not 2y
  const along = gradImplicit(circle25, 3, 4);
  expect(close(along, -3 / 4)).toBe(true);
  mc('Ana says', 'She missed the factor dy/dx on the term from y squared');
  // Ben: the product rule gives x dy/dx + y, which on x y = 6 gives dy/dx = -y/x, not 0
  expect(close(gradImplicit((x, y) => x * y - 6, 2, 3), -3 / 2)).toBe(true);
  mc('Ben says', 'He left out the term y from the product rule');
  // Cara: for x = t^2, y = t^3 the gradient is 3t/2, not 2/(3t)
  for (const t of [0.5, 1.5, 3]) {
    expect(close(gradParametric((s) => s * s, (s) => s ** 3, t), (3 * t) / 2, 1e-6)).toBe(true);
    expect(close((3 * t) / 2, 2 / (3 * t))).toBe(false);
  }
  mc('Cara says', 'She put dx/dt in the numerator and dy/dt in the denominator');
  // Dev: the product of -3/4 and 3/4 is -9/16, not -1
  expect(close(-0.75 * 0.75, -9 / 16)).toBe(true);
  expect(close(-0.75 * (4 / 3), -1)).toBe(true);
  mc('Dev says', 'He changed the sign but did not turn the fraction upside down');
  // Eve: on x = t^2, y = t^3 - 3t the gradient is 0 where dy/dt is 0, not where dx/dt is 0 (that is a vertical tangent)
  const flat = roots((t) => 3 * t * t - 3, 0.1, 5)[0];
  expect(Math.abs(gradParametric((t) => t * t, (t) => t ** 3 - 3 * t, flat))).toBeLessThan(1e-6);
  expect(Math.abs(gradParametric((t) => t * t, (t) => t ** 3 - 3 * t, 1e-3))).toBeGreaterThan(100);
  mc('Eve says', 'A stationary point needs dy/dt to be 0, not dx/dt');
  expect(QUESTIONS.filter((q) => /data-type="mc"/.test(q.block)).length).toBe(12);
});

test('every number the lessons state is checked against the curves', () => {
  // lesson 1: the circle and its tangent at (3, 4); the faded example x^2 + y^3 = 12
  onCurve(circle25, 3, 4);
  expect(close(gradImplicit(circle25, 3, 4), -3 / 4)).toBe(true);
  expect(close(gradImplicit(circle25, 3, 4) * (4 / 3), -1)).toBe(true); // the tangent is at right angles to the radius
  for (const x of [1, 2, 3]) {
    const y = Math.cbrt(12 - x * x);
    expect(close(gradImplicit((u, v) => u * u + v ** 3 - 12, x, y), -(2 * x) / (3 * y * y), 1e-6)).toBe(true);
  }
  // lesson 2: x^2 + xy + y^2 = 7 has gradient -(2x + y)/(x + 2y); x^3 + y^3 = 3xy has gradient (y - x^2)/(y^2 - x); x y^2 = 8
  for (const x of [0.5, 1, 1.7, -1.3]) {
    const upper = hyperbolaYOval(x);
    for (const y of upper) { onCurve(ovalOne, x, y); expect(close(gradImplicit(ovalOne, x, y), -(2 * x + y) / (x + 2 * y), 1e-6)).toBe(true); }
  }
  for (const x of [0.5, 1.5, 2]) {
    for (const y of roots((v) => x ** 3 + v ** 3 - 3 * x * v, -4, 4).filter((v) => Math.abs(v * v - x) > 0.05)) {
      expect(close(gradImplicit((u, v) => u ** 3 + v ** 3 - 3 * u * v, x, y), (y - x * x) / (y * y - x), 1e-5)).toBe(true);
    }
  }
  for (const x of [1, 2, 4]) { const y = Math.sqrt(8 / x); expect(close(gradImplicit((u, v) => u * v * v - 8, x, y), -y / (2 * x), 1e-6)).toBe(true); }
  // lesson 3: the tangent and the normal to x^2 + xy + y^2 = 7 at (1, 2)
  onCurve(ovalOne, 1, 2);
  onCurve(ovalOne, 2, 1);
  expect(close(gradImplicit(ovalOne, 1, 2), -4 / 5)).toBe(true);
  expect(sameLine(lineOf('4x+5y=14'), lineThrough(1, 2, -4 / 5))).toBe(true);
  expect(sameLine(lineOf('4y=5x+3'), lineThrough(1, 2, 5 / 4))).toBe(true);
  // x^2 - 2xy + 2y^2 = 4: gradient (y - x)/(2y - x), flat at (2, 2) and (-2, -2), and nowhere else
  for (const x of [0.5, 1, 1.7, -1.3]) for (const y of ovalTwoY(x)) { onCurve(ovalTwo, x, y); expect(close(gradImplicit(ovalTwo, x, y), (y - x) / (2 * y - x), 1e-6)).toBe(true); }
  for (const [x, y] of [[2, 2], [-2, -2]]) { onCurve(ovalTwo, x, y); expect(Math.abs(gradImplicit(ovalTwo, x, y))).toBeLessThan(1e-6); }
  const flatOval = roots((x) => { const ys = ovalTwoY(x); return ys.length ? gradImplicit(ovalTwo, x, ys[0]) : NaN; }, -2.8, 2.8);
  expect(flatOval.length).toBeGreaterThanOrEqual(1);
  expect(flatOval.every((x) => Math.abs(Math.abs(x) - 2) < 1e-3 || Math.abs(Math.abs(x) - 2.828) < 0.05), 'flat tangents only at x = 2 or -2').toBe(true);
  // the circle x^2 + y^2 - 4x = 0: gradient (2 - x)/y, flat at (2, 2) and (2, -2)
  for (const [x, y] of [[2, 2], [2, -2]]) { onCurve((u, v) => u * u + v * v - 4 * u, x, y); expect(Math.abs(gradImplicit((u, v) => u * u + v * v - 4 * u, x, y))).toBeLessThan(1e-6); }
  expect(close(gradImplicit((u, v) => u * u + v * v - 4 * u, 3, Math.sqrt(3)), (2 - 3) / Math.sqrt(3), 1e-6)).toBe(true);
  // the circle x^2 + y^2 - 6x + 8y = 0: gradient (3 - x)/(y + 4), vertical where y = -4 at x = 8 and x = -2
  for (const x of [8, -2]) onCurve(circleB, x, -4);
  expect(close(gradImplicit(circleB, 4, -4 + Math.sqrt(24)), (3 - 4) / (Math.sqrt(24)), 1e-6)).toBe(true);
  // lesson 4: the parametric gradients of the worked examples
  expect(close(gradParametric((t) => t * t, (t) => 2 * t, 2), 1 / 2)).toBe(true);
  expect(close(gradParametric((t) => 3 * Math.cos(t), (t) => 2 * Math.sin(t), PI / 4), -2 / 3)).toBe(true);
  for (const t of [0.3, 1.1, 2.4]) expect(close(gradParametric((s) => 3 * Math.cos(s), (s) => 2 * Math.sin(s), t), -(2 / 3) / Math.tan(t), 1e-6)).toBe(true);
  for (const t of [0.5, 3, 4]) expect(close(gradParametric((s) => 2 * s + 1, (s) => s * s - 4 * s, t), t - 2, 1e-6)).toBe(true);
  expect(close(gradParametric((t) => t ** 3, (t) => 3 * t * t, 2), 1)).toBe(true);
  for (const t of [0.5, 2, 3]) expect(close(gradParametric((s) => s ** 3, (s) => 3 * s * s, t), 2 / t, 1e-6)).toBe(true);
  // lesson 5: x = t^2, y = t^3 - 3t at t = 2: the point (4, 2), gradient 9/4, tangent 9x - 4y = 28, normal 4x + 9y = 34
  const fx = (t: number) => t * t;
  const fy = (t: number) => t ** 3 - 3 * t;
  expect([fx(2), fy(2)]).toEqual([4, 2]);
  expect(close(gradParametric(fx, fy, 2), 9 / 4)).toBe(true);
  expect(sameLine(lineOf('9x-4y=28'), lineThrough(4, 2, 9 / 4))).toBe(true);
  expect(sameLine(lineOf('4x+9y=34'), lineThrough(4, 2, -4 / 9))).toBe(true);
  expect([fx(1), fy(1), fx(-1), fy(-1), fx(0), fy(0)]).toEqual([1, -2, 1, 2, 0, 0]);
  for (const t of [1, -1]) expect(Math.abs(gradParametric(fx, fy, t))).toBeLessThan(1e-6);
  expect(Math.abs(gradParametric(fx, fy, 1e-4))).toBeGreaterThan(1e3); // vertical at the origin
  expect(close(fx(Math.sqrt(3)), 3) && close(fy(Math.sqrt(3)), 0, 1e-9) && close(fy(-Math.sqrt(3)), 0, 1e-9)).toBe(true); // it crosses itself at (3, 0)
  // the faded tangent: x = t^2, y = 2t at t = 3 is y = x/3 + 3
  expect(sameLine(lineOf('y=x/3+3'), lineThrough(9, 6, gradParametric((t) => t * t, (t) => 2 * t, 3)))).toBe(true);
  // lesson 6: k from 4 per hour at m = 50, and from 30 a day at p = 200
  expect(close(4 / 50, 0.08)).toBe(true);
  expect(close(30 / 200, 0.15)).toBe(true);
  // flip it: x^2 + 2y^2 = 9 at (1, 2) has gradient -1/4; with k = 2, x^2 + k y^2 = c has gradient -1/(2k)
  onCurve((x, y) => x * x + 2 * y * y - 9, 1, 2);
  expect(close(gradImplicit((x, y) => x * x + 2 * y * y - 9, 1, 2), -1 / 4)).toBe(true);
  expect(close(gradParametric((t) => 2 * t, (t) => t * t + 4 * t, 1), 3)).toBe(true);
  expect(close(gradParametric((t) => t * t, (t) => 2 * t, 2), gradImplicit(yy4x, 4, 4))).toBe(true);
  // the lesson on parametric differentiation says the tangent at t = 2 of x = t^2, y = 2t is at (4, 4)
  expect([fx(2), 2 * 2]).toEqual([4, 4]);
});

/** The y values on x^2 + xy + y^2 = 7 at a given x. */
function hyperbolaYOval(x: number): number[] {
  const disc = 28 - 3 * x * x;
  return disc < 0 ? [] : [(-x + Math.sqrt(disc)) / 2, (-x - Math.sqrt(disc)) / 2];
}
/** The y values on x^2 - 2xy + 2y^2 = 4 at a given x: 2y^2 - 2xy + (x^2 - 4) = 0. */
function ovalTwoY(x: number): number[] {
  const disc = 4 * x * x - 8 * (x * x - 4);
  return disc < 0 ? [] : [(2 * x + Math.sqrt(disc)) / 4, (2 * x - Math.sqrt(disc)) / 4];
}

// ---------- the figures ----------
async function figures() {
  const { FIGURES, GEOM, ITEMS, CURVES } = await import('../src/book/alevel/figures/differentiation-implicit-param.mjs');
  type Curve = { name: string; fx?: (t: number) => number; fy?: (t: number) => number; t0?: number; t1?: number; fn?: (x: number) => number; from?: number; to?: number };
  type Item = { name: string; kind: 'point' | 'line'; x?: number; y?: number; text?: string; x1?: number; y1?: number; x2?: number; y2?: number; gradient?: number };
  return { FIGURES: FIGURES as Record<string, () => string>, GEOM: GEOM as Record<string, { width: number; height: number; left: number; right: number; top: number; bottom: number; xmin: number; xmax: number; ymin: number; ymax: number }>, ITEMS: ITEMS as Record<string, Item[]>, CURVES: CURVES as Record<string, Curve[]> };
}
const P = 'differentiation-implicit-param-';

test('every curve, point, tangent and normal in a figure is where the page says', async () => {
  const { FIGURES, ITEMS, CURVES } = await figures();
  for (const id of Object.keys(FIGURES)) FIGURES[id]();
  type Curve = (typeof CURVES)[string][number];
  /** every sample of every curve of the picture satisfies the equation */
  const everyPointOn = (id: string, F: Fn2, expectCurves: number) => {
    expect(CURVES[id].length, id).toBe(expectCurves);
    for (const c of CURVES[id]) {
      for (let i = 0; i <= 50; i += 1) {
        const [x, y] = c.fn ? (() => { const xx = c.from! + ((c.to! - c.from!) * i) / 50; return [xx, c.fn!(xx)]; })() : (() => { const t = c.t0! + ((c.t1! - c.t0!) * i) / 50; return [c.fx!(t), c.fy!(t)]; })();
        expect(Math.abs(F(x, y)), `${id} ${c.name} sample ${i}`).toBeLessThan(1e-9);
      }
    }
  };
  const point = (id: string, x: number, y: number, text: string) => expect(ITEMS[id].find((p) => p.kind === 'point' && p.text === text && close(p.x!, x) && close(p.y!, y)), `${id}: ${text}`).toBeTruthy();
  const piece = (id: string, name: string, through: [number, number], gradient: number) => {
    const l = ITEMS[id].find((p) => p.kind === 'line' && p.name === name);
    expect(l, `${id}: ${name}`).toBeTruthy();
    expect(close(l!.gradient!, gradient, 1e-9), `${id}: ${name} has gradient ${gradient}, not ${l!.gradient}`).toBe(true);
    expect(close(l!.y1! + gradient * (through[0] - l!.x1!), through[1], 1e-9), `${id}: ${name} passes through (${through})`).toBe(true);
  };
  // every labelled point is on its curve and its label is its own coordinates
  const readCoordinates = (text: string) => [...text.replace(/−/g, '-').matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));

  everyPointOn(`${P}circle`, circle25, 1);
  point(`${P}circle`, 3, 4, '(3, 4)');
  piece(`${P}circle`, 'tangent', [3, 4], gradImplicit(circle25, 3, 4));

  everyPointOn(`${P}ellipse`, ovalOne, 1);
  point(`${P}ellipse`, 1, 2, '(1, 2)');
  point(`${P}ellipse`, 2, 1, '(2, 1)');

  everyPointOn(`${P}tangent-normal`, ovalOne, 1);
  point(`${P}tangent-normal`, 1, 2, '(1, 2)');
  piece(`${P}tangent-normal`, 'tangent', [1, 2], gradImplicit(ovalOne, 1, 2));
  piece(`${P}tangent-normal`, 'normal', [1, 2], -1 / gradImplicit(ovalOne, 1, 2));

  everyPointOn(`${P}stationary`, ovalTwo, 1);
  point(`${P}stationary`, 2, 2, '(2, 2)');
  point(`${P}stationary`, -2, -2, '(-2, -2)');
  piece(`${P}stationary`, 'flat top', [2, 2], 0);
  piece(`${P}stationary`, 'flat bottom', [-2, -2], 0);

  everyPointOn(`${P}vertical`, ovalTwo, 1);
  // the tangent is upright where the partial derivative in y is 0: the two ends of the oval, at x = -2 root 2 and 2 root 2
  const upright = ITEMS[`${P}vertical`].filter((p) => p.kind === 'line');
  expect(upright.length).toBe(2);
  for (const l of upright) {
    expect(l.x1).toBeCloseTo(l.x2!, 12);
    const x = l.x1!;
    const y = x / 2;
    expect(Math.abs(x)).toBeCloseTo(2 * Math.SQRT2, 12);
    expect(ovalTwo(x, y)).toBeCloseTo(0, 9);
    expect(Math.abs(ovalTwo(x + 1e-6, y) - ovalTwo(x, y))).toBeGreaterThan(1e-7);
    expect(Math.abs(ovalTwo(x, y + 1e-6) - ovalTwo(x, y))).toBeLessThan(1e-9);
    expect(ITEMS[`${P}vertical`].some((p) => p.kind === 'point' && close(p.x!, x) && close(p.y!, y))).toBe(true);
  }

  everyPointOn(`${P}sine-cosine`, (x, y) => (x / 3) ** 2 + (y / 2) ** 2 - 1, 1);
  piece(`${P}sine-cosine`, 'tangent', [3 * Math.cos(Math.PI / 4), 2 * Math.sin(Math.PI / 4)], -2 / 3);
  const touch = ITEMS[`${P}sine-cosine`].find((p) => p.kind === 'point')!;
  expect([touch.x, touch.y]).toEqual([3 * Math.cos(Math.PI / 4), 2 * Math.sin(Math.PI / 4)]);

  everyPointOn(`${P}parabola`, yy4x, 1);
  point(`${P}parabola`, 4, 4, '(4, 4)');
  piece(`${P}parabola`, 'tangent', [4, 4], gradParametric((t) => t * t, (t) => 2 * t, 2));

  // the small step: from t = 2 to t = 2.5, a run along y = 4 and then a rise to the second point
  everyPointOn(`${P}step`, yy4x, 1);
  const stepPoints = ITEMS[`${P}step`].filter((p) => p.kind === 'point').map((p) => [p.x, p.y]);
  expect(stepPoints).toEqual([[4, 4], [6.25, 5]]);
  const stepSides = ITEMS[`${P}step`].filter((p) => p.kind === 'line').map((p) => [p.name, p.x1, p.y1, p.x2, p.y2]);
  expect(stepSides).toEqual([['run', 4, 4, 6.25, 4], ['rise', 6.25, 4, 6.25, 5]]);

  everyPointOn(`${P}nodal`, (x, y) => y * y - x * (x - 3) ** 2, 1);
  point(`${P}nodal`, 1, 2, '(1, 2)');
  point(`${P}nodal`, 1, -2, '(1, -2)');
  point(`${P}nodal`, 0, 0, '(0, 0)');
  piece(`${P}nodal`, 'flat top', [1, 2], 0);
  piece(`${P}nodal`, 'flat bottom', [1, -2], 0);
  expect(ITEMS[`${P}nodal`].find((p) => p.name === 'upright')!.x1, 'the upright piece is on the y-axis').toBe(0);
  expect(ITEMS[`${P}nodal`].find((p) => p.name === 'upright')!.x2).toBe(0);

  // the tank: V = 80 e^(-t/3), a tangent of the derivative's gradient at t = 3
  const decay = CURVES[`${P}decay`][0];
  for (let i = 0; i <= 40; i += 1) { const t = decay.from! + ((decay.to! - decay.from!) * i) / 40; expect(close(decay.fn!(t), 80 * Math.exp(-t / 3), 1e-12)).toBe(true); }
  piece(`${P}decay`, 'tangent', [3, 80 * Math.exp(-1)], (-80 / 3) * Math.exp(-1));
  expect(ITEMS[`${P}decay`].find((p) => p.kind === 'point')!.y).toBeCloseTo(80 * Math.exp(-1), 9);

  // the exam figures: the curve only
  const cCurves = CURVES[`${P}q-hyperbola`];
  expect(cCurves.length).toBe(4);
  for (const c of cCurves) for (let i = 0; i <= 50; i += 1) { const x = c.from! + ((c.to! - c.from!) * i) / 50; onCurve(hyperbolaC, x, c.fn!(x)); }
  const dCurves = CURVES[`${P}q-nodal`];
  expect(dCurves.length).toBe(1);
  for (let i = 0; i <= 50; i += 1) { const t = dCurves[0].t0! + ((dCurves[0].t1! - dCurves[0].t0!) * i) / 50; expect(close(dCurves[0].fx!(t), t * t + 3, 1e-12) && close(dCurves[0].fy!(t), t ** 3 - 6 * t, 1e-12)).toBe(true); }
  for (const id of [`${P}q-hyperbola`, `${P}q-nodal`]) expect(ITEMS[id], `${id} marks nothing`).toEqual([]);

  // every marked point carries its own coordinates as its label
  for (const id of Object.keys(ITEMS)) for (const p of ITEMS[id]) if (p.kind === 'point' && p.text) expect(readCoordinates(p.text), `${id} ${p.text}`).toEqual([p.x, p.y]);
  void ({} as Curve);
});

test('the exam figures carry no number, and every figure has a title and a description that is longer than the title', async () => {
  const { FIGURES } = await figures();
  for (const [id, build] of Object.entries(FIGURES)) {
    const svg = build();
    const title = /<title id="[^"]*">([^<]*)<\/title>/.exec(svg)![1];
    const desc = /<desc id="[^"]*">([^<]*)<\/desc>/.exec(svg)![1];
    expect(title.length, id).toBeGreaterThan(20);
    expect(desc.length, id).toBeGreaterThan(title.length);
    expect(`${title} ${desc}`, id).not.toMatch(/\b(just|simply|obviously|easy|easily|clearly)\b/i);
    if (id.includes('-q-')) {
      expect(`${title} ${desc}`, `${id}: a question figure must not give a value`).not.toMatch(/\d/);
      const texts = [...svg.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)].map((m) => m[1].replace(/<[^>]+>/g, ''));
      for (const t of texts) expect(t, `${id}: label "${t}"`).not.toMatch(/\d/);
    }
  }
  expect(Object.keys(FIGURES).sort()).toEqual(['circle', 'decay', 'ellipse', 'nodal', 'parabola', 'q-hyperbola', 'q-nodal', 'sine-cosine', 'stationary', 'step', 'tangent-normal', 'vertical'].map((n) => `${P}${n}`).sort());
});

test('every figure is placed where the page says, and every lesson has one', () => {
  for (const id of ['q-hyperbola', 'q-nodal']) expect(SOURCE).toMatch(new RegExp(`</p>\\r?\\n      <figure class="qfig-lg">\\{fig:${P}${id}\\}`));
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) if (/<h2>\d+\. /.test(chunk)) expect(chunk, chunk.slice(0, 90)).toMatch(/\{fig:differentiation-implicit-param-[a-z-]+\}/);
  const used = [...SOURCE.matchAll(/\{fig:(differentiation-implicit-param-[a-z-]+)\}/g)].map((m) => m[1]);
  expect(new Set(used).size, 'each figure is used once').toBe(used.length);
  expect(used.length).toBe(12);
});

// ---------- hints, messages and the answer checker ----------
test('no hint and no wrong-answer message prints its own key, and no "Type it like" example is the key', () => {
  for (const q of QUESTIONS) {
    const mc = /data-type="mc"/.test(q.block);
    const keys = mc ? [plain(/<li data-correct>([\s\S]*?)<\/li>/.exec(q.block)![1])] : q.answers;
    for (const key of keys) {
      const k = key.replace(/\s+/g, '').toLowerCase();
      if (k.length < 3 && !mc) continue; // a one-digit key appears in ordinary words and numbers
      for (const h of q.hints) expect(h.replace(/\s+/g, '').toLowerCase(), `a hint prints the key "${key}": ${h}`).not.toContain(k);
      for (const w of q.wrongs) expect(w.text.replace(/\s+/g, '').toLowerCase(), `a wrong-answer message prints the key "${key}"`).not.toContain(k);
    }
    const example = /Type (?:it|them|the (?:solutions|last answer)) like ([^.]*?)\.(?:\s|$)/.exec(q.plain)?.[1];
    if (example && !mc) for (const key of q.answers) expect(key.replace(/\s+/g, ''), `the example "${example}" is the key`).not.toBe(example.replace(/\s+/g, ''));
  }
  // a hint to a multiple-choice question never contains the right option or its reason
  for (const q of QUESTIONS.filter((x) => /data-type="mc"/.test(x.block))) {
    const text = plain(/<li data-correct>([\s\S]*?)<\/li>/.exec(q.block)![1]).toLowerCase();
    for (const h of q.hints) expect(h.toLowerCase(), `a hint hands over the right option: ${h}`).not.toContain(text);
  }
});

test('every typed form goes through the real answer checker: the key is accepted and each wrong value is refused', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  for (const q of QUESTIONS.filter((x) => !/data-type="mc"/.test(x.block))) {
    for (const form of q.answers) expect(matches(form, q.answers, q.mode, q.plain), `${q.plain.slice(0, 50)}: "${form}" is refused`).toBe(true);
    for (const w of q.wrongs) {
      for (const v of w.values) {
        expect(matches(v, q.answers, q.mode, q.plain), `${q.plain.slice(0, 50)}: the wrong value "${v}" is accepted as the answer`).toBe(false);
        expect(matches(v, w.values, q.mode), `${q.plain.slice(0, 50)}: the wrong value "${v}" does not trigger its own message`).toBe(true);
      }
    }
  }
  // typed forms a student is likely to use
  const ok = (form: string, key: string[], mode = 'value') => expect(matches(form, key, mode, ''), form).toBe(true);
  ok('-3/4', ['-3/4', '-0.75']);
  ok('-0.75', ['-3/4', '-0.75']);
  ok('1/5', ['1/5', '0.2']);
  ok('4x+9y=34', ['4x+9y=34', '9y=34-4x'], 'exact');
});

test('a gradient is never asked for as a bare comma list of two values', () => {
  for (const q of QUESTIONS) for (const key of q.answers) expect(key, q.plain.slice(0, 50)).not.toMatch(/^-?[\d./]+\s*,\s*-?[\d./]+$/);
});

// ---------- the page itself ----------
test('the page follows the book rules: calculator, links, markers, language, counts', async () => {
  expect(SOURCE).toMatch(/<main class="book strand-al-differentiation" data-book-page="topic" data-topic="differentiation-implicit-param" data-calc="scientific">/);
  expect((SOURCE.match(/data-calc=/g) ?? []).length).toBe(1);
  expect([...SOURCE].filter((c) => c.charCodeAt(0) > 126)).toEqual([]);
  expect(SOURCE).not.toMatch(/\b(just|simply|obviously|easy|easily|clearly)\b/i);
  expect(SOURCE).not.toMatch(/data-[a-z-]+="[^"]*[<>][^"]*"/);
  expect(SOURCE).not.toMatch(/\{m:[^}]*&[a-z]+;/);
  expect(QUESTIONS.length).toBe(54); // 52 and the two "Push it!" questions
  expect(QUESTIONS.length).toBeGreaterThanOrEqual(30);
  for (const q of QUESTIONS) {
    expect((q.block.match(/class="solution"/g) ?? []).length, q.plain.slice(0, 40)).toBe(1);
    expect((q.block.match(/class="ladder"/g) ?? []).length, q.plain.slice(0, 40)).toBe(1);
    expect(q.hints.length, q.plain.slice(0, 40)).toBeGreaterThanOrEqual(2);
  }
  expect((SOURCE.match(/<section class="ckw">/g) ?? []).length).toBeGreaterThanOrEqual(6);
  expect((SOURCE.match(/class="flip-section"/g) ?? []).length).toBe(1);
  // the exam questions say their marks, and the typed ones carry data-marks
  const exam = SOURCE.slice(SOURCE.indexOf('<section class="exam-section">'), SOURCE.indexOf('<h2>Why it works</h2>'));
  const examQuestions = exam.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"'));
  expect(examQuestions.length).toBe(9);
  for (const q of examQuestions) {
    const marks = Number(/data-marks="(\d+)"/.exec(q)![1]);
    expect(q, 'the question text shows its marks').toContain(`[${marks} marks]`);
    const scheme = [...q.matchAll(/<ul class="markscheme">([\s\S]*?)<\/ul>/g)][0][1];
    expect([...scheme.matchAll(/<b>(M1|A1|B1)<\/b>/g)].length, `a mark scheme earns ${marks} marks`).toBe(marks);
  }
  // the topic is live, in the graph, and every word is a glossary term
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const row = (TOPICS as { id: string; needs: string[]; status: string; words: string[]; year: number; strand: string }[]).find((t) => t.id === 'differentiation-implicit-param')!;
  expect(row.status).toBe('live');
  expect(row.year).toBe(2);
  expect(row.strand).toBe('al-differentiation');
  expect(row.needs).toEqual(['differentiation-rules', 'parametric']);
  const first = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)![1];
  const warm = /<h2>Warm-up[\s\S]*?<\/section>/.exec(SOURCE)![0];
  for (const n of row.needs) { expect(first, n).toContain(`href="${n}.html"`); expect(warm, n).toContain(`href="${n}.html"`); }
  const { GLOSSARY } = await import('../src/book/alevel/glossary.mjs');
  const ids = new Set((GLOSSARY as { id: string }[]).map((g) => g.id));
  for (const w of row.words) expect(ids.has(w), w).toBe(true);
  for (const m of SOURCE.matchAll(/\{term:([a-z0-9-]+)/g)) expect(ids.has(m[1]), m[1]).toBe(true);
  for (const w of ['implicit-differentiation', 'parametric-differentiation', 'chain-rule', 'product-rule', 'tangent-to-curve', 'normal-to-curve', 'stationary-point', 'parameter', 'parametric-equations', 'differential-equation', 'proportional']) expect(SOURCE, w).toContain(`{term:${w}`);
  // the markers: the chain rule and the product rule are on the list to learn, and the parametric rule is rebuilt from the chain rule
  expect(SOURCE).toContain('differentiating a term in y. <b>[Learn]</b> (the chain rule)');
  expect(SOURCE).toContain('the gradient of a parametric curve. <b>[Rebuild]</b> (from the chain rule)');
  expect(SOURCE).toContain('The product rule is <b>[Learn]</b>');
  expect(SOURCE).not.toContain('<b>[Given]</b>');
  expect(SOURCE).toContain('press RAD in the DEG | RAD switch');
  expect(SOURCE).toContain('<h2>Where this goes next</h2>');
  // the lessons are numbered 1 to 6 and each has a key idea, a worked example and a faded example
  const lessons = [...SOURCE.matchAll(/<h2>(\d+)\. /g)].map((m) => m[1]);
  expect(lessons).toEqual(['1', '2', '3', '4', '5', '6']);
});

test('the page at its own address: the built page has its figures, its answer boxes and no stray markup', async ({ page }) => {
  await page.goto('/courses/a-level/differentiation-implicit-param.html');
  await expect(page.locator('h1')).toHaveText('Implicit and parametric differentiation');
  expect(await page.locator('main svg.graph-svg').count()).toBe(12);
  expect(await page.locator('.q').count()).toBe(54);
  const text = await page.locator('main').innerText();
  expect(text).not.toMatch(/\{m:|\{fig:|\{term:|\{prereqs\}|\{words\}|\{unlocks\}/);
  // the first typed question accepts its key
  const first = page.locator('.q').first();
  await first.locator('.q-input').fill('6(2x-5)^2');
  await first.locator('.btn-check').click();
  await expect(first).toHaveClass(/q-correct/);
});

// Brackets on every trig function (spec 3.3, B5). The page source and every figure's text (labels, titles and descriptions)
// write each sin, cos, tan, sec, cosec and cot, and each arcsin, arccos and arctan, with its angle in brackets, so
// 3 sin(t) cos(t) is never misread.
test('every sin, cos, tan, sec, cosec, cot and arc function on the page and in its figures takes its angle in brackets', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/differentiation-implicit-param.mjs');
  const figures = FIGURES as Record<string, () => string>;
  const figureText = Object.keys(figures).map((id) => figures[id]());
  const pageSourceWithoutAnswers = SOURCE.replace(/data-(answers|if)="[^"]*"/g, 'data-$1=""');
  expect([...unbracketedTrigSnippets(pageSourceWithoutAnswers), ...figureText.flatMap(unbracketedTrigSnippets)]).toEqual([]);
});

// ---------- "Push it!": the two questions that end the page, each recomputed here (test/support/push-it.ts compares) ----------
const isPushIt = push.isPushItQuestion('differentiation-implicit-param.html');

test('"Push it!": xy = c and x^2 - y^2 = k cross at 90 degrees, and x^y = y^x has gradient -3.18 at (2, 4)', async () => {
  const slope = (F: (x: number, y: number) => number, x: number, y: number) => {
    const h = 1e-6;
    return -((F(x + h, y) - F(x - h, y)) / (2 * h)) / ((F(x, y + h) - F(x, y - h)) / (2 * h));
  };
  // any point off the axes is the meeting point of one curve of each family
  const angles: number[] = [];
  const products: number[] = [];
  for (const [x, y] of [[1.3, 0.7], [-2.1, 0.4], [0.6, -3.2], [-1.1, -1.9]]) {
    const first = slope((u, v) => u * v, x, y);
    const second = slope((u, v) => u * u - v * v, x, y);
    products.push(first * second);
    angles.push(Math.abs(Math.atan(first) - Math.atan(second)) * (180 / Math.PI));
  }
  for (const angle of angles) expect(angle).toBeCloseTo(angles[0], 6);
  for (const product of products) expect(product).toBeCloseTo(products[0], 6);

  // x^y = y^x, in the form the solution uses: y ln(x) = x ln(y)
  const F = (x: number, y: number) => y * Math.log(x) - x * Math.log(y);
  expect(F(2, 4)).toBeCloseTo(0, 12);
  const gradient = slope(F, 2, 4);
  // the derivative of ln(y) taken as 1/y, with no dy/dx: ln(x) y' + y/x = ln(y) + x/y
  const withoutChainRule = (Math.log(4) + 2 / 4 - 4 / 2) / Math.log(2);
  await push.expectPushIt('differentiation-implicit-param.html', [
    { find: 'At what angle do their tangents at P cross', key: push.number(Math.round(angles[0] * 1e6) / 1e6), accept: ['90', '90.0'], reject: ['-1', '45', '0'], slips: [
      { typed: '-1', is: push.number(Math.round(products[0] * 1e6) / 1e6), says: /product of the two gradients/ }] },
    { find: 'Find the gradient of the curve at (2, 4)', key: push.number(push.toSignificantFigures(gradient, 3)), accept: ['-3.18'], reject: ['3.18', '-3.2', '-3'], slips: [
      { typed: '-0.164', is: push.roundingOf(withoutChainRule, 3), says: /left out the frac\(dy, dx\)/ },
      { typed: '-0.315', is: push.roundingOf(slope(F, 4, 2), 3), says: /gradient at \(4, 2\)/ }] },
  ]);
});
