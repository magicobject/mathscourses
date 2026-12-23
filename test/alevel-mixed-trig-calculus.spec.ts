import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { unbracketedTrigSnippets } from './support/trig-brackets';

// Checks for the first Mixed problems page that a general test cannot make:
//   - every typed key is RECOMPUTED here from the question's own function (numerical differentiation, Simpson's rule, a grid search),
//     which shares no code with the page. Nothing is retyped from the page's solutions;
//   - every wrong-answer value is recomputed from the slip its message names, and the message is checked for that slip;
//   - the multiple-choice key is decided by differentiating the answer it implies;
//   - every question has clues, a worked solution, a link to the topic it draws on, and no clue or slip message gives the answer away.
const ROOT = join(__dirname, '..');
const PAGE_FILE = 'mixed-trig-calculus.html';
const SOURCE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', PAGE_FILE), 'utf8');
const PI = Math.PI;
type Fn = (x: number) => number;

// ---------- numerical tools, written here and not taken from the page ----------
const derivative = (f: Fn, x: number, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
/** The integral of f from a to b by Simpson's rule. */
function integral(f: Fn, a: number, b: number, n = 20000): number {
  const h = (b - a) / n;
  let total = f(a) + f(b);
  for (let i = 1; i < n; i += 1) total += f(a + i * h) * (i % 2 ? 4 : 2);
  return (total * h) / 3;
}
/** The x values in [a, b] where f is stationary, found by looking for a change of sign in f'. */
function stationaryPoints(f: Fn, a: number, b: number): number[] {
  const found: number[] = [];
  const steps = 200000;
  let previous = derivative(f, a);
  for (let i = 1; i <= steps; i += 1) {
    const x = a + ((b - a) * i) / steps;
    const slope = derivative(f, x);
    if (previous * slope < 0) {
      let lo = x - (b - a) / steps;
      let hi = x;
      for (let k = 0; k < 60; k += 1) { const mid = (lo + hi) / 2; if (derivative(f, lo) * derivative(f, mid) <= 0) hi = mid; else lo = mid; }
      found.push((lo + hi) / 2);
    }
    previous = slope;
  }
  return found;
}
const round = (v: number, places: number) => Math.round(v * 10 ** places) / 10 ** places;
const close = (a: number, b: number, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

/** The value of a typed number such as 1-pi/4, (1/8)pi^2, -1 1/3 or ln(2). */
function typedValue(typed: string): number {
  const s = typed.trim().toLowerCase().replace(/\s+/g, ' ');
  const mixed = /^(-?)(\d+) (\d+)\/(\d+)$/.exec(s);
  if (mixed) return (mixed[1] ? -1 : 1) * (Number(mixed[2]) + Number(mixed[3]) / Number(mixed[4]));
  const code = s.replace(/ln\(?2\)?/g, 'Math.LN2').replace(/pi/g, 'Math.PI').replace(/\^/g, '**').replace(/(\d|\))(?=Math|\()/g, '$1*').replace(/(Math\.PI|\d+(?:\.\d+)?)\*\*(\d+)/g, '($1**$2)');
  if (!/^[-+*/().\d Math.PILN2]*$/.test(code)) throw new Error(`cannot read "${typed}"`);
  return Function(`return (${code})`)() as number;
}

// ---------- reading the page ----------
const ENTITIES: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"', minus: '-', nbsp: ' ', rsquo: "'", ldquo: '"', rdquo: '"' };
const decode = (t: string) => t.replace(/&([a-z0-9]+);/gi, (m, n) => ENTITIES[n] ?? m);
const plain = (h: string) => decode(h.replace(/\{m:([^}]*)\}/g, '$1').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();

type Wrong = { values: string[]; text: string };
type Question = { number: number; plain: string; type: string; mode: string; marks: number; answers: string[]; wrongs: Wrong[]; hints: string[]; hintLinks: string[]; usesLinks: string[]; solution: string; block: string };
const QUESTIONS: Question[] = SOURCE.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"')).map((block, i) => {
  const attrs = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const ladder = /<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1] ?? '';
  return {
    number: i + 1,
    plain: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''),
    type: /data-type="([^"]*)"/.exec(attrs)?.[1] ?? '',
    mode: /data-mode="([^"]*)"/.exec(attrs)?.[1] ?? '',
    marks: Number(/data-marks="(\d+)"/.exec(attrs)?.[1] ?? 0),
    answers: decode(/data-answers="([^"]*)"/.exec(attrs)?.[1] ?? '').split(';').map((x) => x.trim()).filter(Boolean),
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ values: decode(m[1]).split(';').map((x) => x.trim()).filter(Boolean), text: plain(m[2]) })),
    hints: [...ladder.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1])),
    hintLinks: [...ladder.matchAll(/href="([a-z0-9-]+)\.html"/g)].map((m) => m[1]),
    usesLinks: [...(/<span class="uses">([\s\S]*?)<\/span>/.exec(block)?.[1] ?? '').matchAll(/href="([a-z0-9-]+)\.html"/g)].map((m) => m[1]),
    solution: /<div class="solution">([\s\S]*?)<\/div>\s*<\/div>/.exec(block)?.[1] ?? '',
    block,
  };
});
const question = (n: number) => QUESTIONS[n - 1];

/** The page's accepted answers for question n all equal `truth` (to `places` decimal places if given). */
function expectKeysToBe(n: number, truth: number, places?: number) {
  const q = question(n);
  expect(q.answers.length, `question ${n} has keys`).toBeGreaterThan(0);
  for (const key of q.answers) {
    const value = typedValue(key);
    if (places === undefined) expect(close(value, truth), `question ${n}: key "${key}" is ${value}, the maths gives ${truth}`).toBe(true);
    else expect(round(value, places), `question ${n}: key "${key}"`).toBe(round(truth, places));
  }
}
/** The wrong value `typed` is listed under, and says `says`, and it is the value `slipValue` recomputed from the slip. */
function expectSlip(n: number, typedExample: string, slipValues: number | number[], says: RegExp, places?: number) {
  const candidates = Array.isArray(slipValues) ? slipValues : [slipValues];
  const q = question(n);
  const wrong = q.wrongs.find((w) => w.values.includes(typedExample));
  expect(wrong, `question ${n}: a wrong-answer message for "${typedExample}"`).toBeTruthy();
  for (const value of wrong!.values) {
    const v = typedValue(value);
    const decimals = places === undefined ? null : (/\.(\d+)$/.exec(value)?.[1].length ?? 0);
    if (decimals === null) expect(candidates.some((c) => close(v, c, 1e-3)), `question ${n}: "${value}" is ${v}, the slip gives ${candidates}`).toBe(true);
    else expect(candidates.map((c) => round(c, decimals)), `question ${n}: "${value}" is a slip value to ${decimals} places`).toContain(v);
  }
  expect(wrong!.text, `question ${n}: the message for "${typedExample}"`).toMatch(says);
}

// ---------- the recomputed cases ----------
test('1: the maximum of 12 sin x + 5 cos x on [0, 2 pi] is at 1.176', () => {
  const y: Fn = (x) => 12 * Math.sin(x) + 5 * Math.cos(x);
  const stationary = stationaryPoints(y, 0, 2 * PI);
  expect(stationary).toHaveLength(2);
  const [maximum, minimum] = y(stationary[0]) > y(stationary[1]) ? stationary : [stationary[1], stationary[0]];
  expectKeysToBe(1, maximum, 3);
  expectSlip(1, '4.318', minimum, /other stationary point[\s\S]*second derivative/, 3);
  expectSlip(1, '0.395', Math.atan(5 / 12), /upside down/, 3);
  // tan x = -12/5 (the signs lost when setting the derivative to 0) has solutions pi - 1.176 and 2 pi - 1.176
  const wrongRatio = Math.atan(-12 / 5);
  expectSlip(1, '1.966', [wrongRatio + PI, wrongRatio + 2 * PI], /tan\(x\)=-frac\(12, 5\)|solved tan\(x\)/, 3);
  expectSlip(1, '67.4', (maximum * 180) / PI, /degrees[\s\S]*radians/, 3);
});

test('2: the tangent to y = x cos 2x at x = pi/4 meets the y-axis at pi^2/8', () => {
  const a = PI / 4;
  const f: Fn = (x) => x * Math.cos(2 * x);
  const intercept = (slope: number) => f(a) - slope * a;
  expect(close(f(a), 0)).toBe(true); // the tangent passes through (pi/4, 0)
  const slope = derivative(f, a);
  expect(close(slope, -PI / 2, 1e-6)).toBe(true);
  expectKeysToBe(2, intercept(slope));
  expectSlip(2, '-pi^2/8', intercept(-slope), /wrong sign/);
  expectSlip(2, 'pi^2/16', intercept(Math.cos(2 * a) - a * Math.sin(2 * a)), /factor 2[\s\S]*chain rule/);
  expectSlip(2, 'pi/2', intercept(-2 * Math.sin(2 * a)), /dropped the factor x[\s\S]*product rule keeps it/);
});

test('3: the integral of tan^2 x from 0 to pi/4 is 1 - pi/4', () => {
  const value = integral((x) => Math.tan(x) ** 2, 0, PI / 4);
  expectKeysToBe(3, value, undefined);
  expectSlip(3, 'pi/4-1', -value, /sign[\s\S]*never negative/);
  expectSlip(3, '1', Math.tan(PI / 4), /left out one term/);
  expectSlip(3, '1+pi/4', integral((x) => 1 / Math.cos(x) ** 2 + 1, 0, PI / 4), /Check the identity/);
  expectSlip(3, '1/3', Math.tan(PI / 4) ** 3 / 3, /power rule/);
});

test('4: the integral of sin x / cos^2 x from 0 to pi/3 is 1', () => {
  const value = integral((x) => Math.sin(x) / Math.cos(x) ** 2, 0, PI / 3);
  expectKeysToBe(4, value);
  expectSlip(4, '-1', -value, /minus sign[\s\S]*swap/);
  const upperOnly = 1 / Math.cos(PI / 3); // 1/u at u = 1/2 alone
  expectSlip(4, '2', upperOnly, /only one of the two/);
});

test('5: the multiple-choice key is the substitution that removes x, and the others do not', () => {
  const q = question(5);
  expect(q.type).toBe('mc');
  const options = [...q.block.matchAll(/<li( data-correct| data-why="[^"]*")>([\s\S]*?)<\/li>/g)].map((m) => ({ correct: m[1].trim() === 'data-correct', text: plain(m[2]) }));
  expect(options).toHaveLength(3);
  expect(options.filter((o) => o.correct)).toHaveLength(1);
  // The integrand x cos(x^2) is exactly the derivative of sin(x^2)/2, so u = x^2 (with du = 2x dx) is the substitution that removes x.
  const integrand: Fn = (x) => x * Math.cos(x * x);
  for (const x of [0.3, 0.9, 1.7]) expect(close(derivative((t) => Math.sin(t * t) / 2, x), integrand(x), 1e-6)).toBe(true);
  expect(options.find((o) => o.correct)!.text).toContain('u = x^2');
  // u = cos(x^2) has du = -2x sin(x^2) dx: the integrand has no sin(x^2) in it, so x cannot be removed.
  expect(options.find((o) => o.text.includes('u = cos(x^2)'))!.correct).toBe(false);
  // Option lengths are within a third of each other, so the right one is not found by its length.
  const lengths = options.map((o) => o.text.length);
  expect(Math.max(...lengths) / Math.min(...lengths)).toBeLessThan(1.6);
});

test('6: the gradient of x = 3 sin t, y = 2 cos 2t at t = pi/6 is -4/3', () => {
  const t = PI / 6;
  const dxdt = derivative((s) => 3 * Math.sin(s), t);
  const dydt = derivative((s) => 2 * Math.cos(2 * s), t);
  expectKeysToBe(6, dydt / dxdt);
  expectSlip(6, '-3/4', dxdt / dydt, /wrong way up/);
  expectSlip(6, '4/3', -dydt / dxdt, /sign of/);
  expectSlip(6, '-2/3', (-2 * Math.sin(2 * t)) / dxdt, /factor 2/);
});

test('7: cos^2 x - 3 sin^2 x = A + B cos 2x has A = -1 and B = 2', () => {
  const f: Fn = (x) => Math.cos(x) ** 2 - 3 * Math.sin(x) ** 2;
  const B = (f(0) - f(PI / 2)) / 2; // cos 2x is 1 at x = 0 and -1 at x = pi/2
  const A = f(0) - B;
  for (const x of [0.4, 1.1, 2.5]) expect(close(A + B * Math.cos(2 * x), f(x))).toBe(true);
  const q = question(7);
  const pairs = (keys: string[]) => keys.map((k) => /^\(?(?:A=)?\s*(-?\d+),\s*(?:B=)?\s*(-?\d+)\)?$/.exec(k.replace(/\s/g, ''))!.slice(1, 3).map(Number));
  for (const [a, b] of pairs(q.answers)) { expect(a).toBe(A); expect(b).toBe(B); }
  const swapped = q.wrongs.find((w) => w.values.includes('A=2,B=-1'))!;
  for (const [a, b] of pairs(swapped.values)) { expect(a).toBe(B); expect(b).toBe(A); }
  expect(swapped.text).toMatch(/swapped/);
  // Forgetting the final division by 2 doubles both numbers.
  const undivided = q.wrongs.find((w) => w.values.includes('A=-2,B=4'))!;
  for (const [a, b] of pairs(undivided.values)) { expect(a).toBe(2 * A); expect(b).toBe(2 * B); }
  expect(undivided.text).toMatch(/divide both numbers by 2/);
  // Using sin^2 x = (1 + cos 2x)/2 by mistake gives (1+c)/2 - 3(1+c)/2 = -1 - c.
  const wrongSign = q.wrongs.find((w) => w.values.includes('A=-1,B=-1'))!;
  for (const [a, b] of pairs(wrongSign.values)) { expect(a).toBe(-1); expect(b).toBe(-1); }
  expect(wrongSign.text).toMatch(/formula for \S* ?\S*sin\^2\(x\)/);
});

test('8: the integral of x cos 2x from 0 to pi/2 is -1/2', () => {
  const value = integral((x) => x * Math.cos(2 * x), 0, PI / 2);
  expectKeysToBe(8, value);
  expectSlip(8, '1/2', -value, /lost a minus sign/);
  expectSlip(8, '0', (PI / 2) * 0.5 * Math.sin(PI) - 0, /only the[\s\S]*part/); // [x sin(2x)/2] from 0 to pi/2 is 0
  expectSlip(8, '-1', -integral((x) => Math.sin(2 * x), 0, PI / 2), /divide by 2/); // v taken as sin 2x
});

test('9 (challenge): the integral of 1/(sin x + cos x)^2 from 0 to pi/4 is 1/2', () => {
  const value = integral((x) => 1 / (Math.sin(x) + Math.cos(x)) ** 2, 0, PI / 4);
  expectKeysToBe(9, value);
  expectSlip(9, '-1/2', -value, /sign[\s\S]*positive/);
  // (sin x + cos x)^2 taken as sin^2 x + cos^2 x = 1, so the integrand is 1 and the integral is the width of the interval.
  expectSlip(9, 'pi/4', integral(() => 1, 0, PI / 4), /middle term/);
  expectSlip(9, 'ln(2)', Math.log(2), /logarithm/);
});

test('10 (push it): the integral of 3 sin^2 x + 5 cos^2 x from 0 to pi/2 is 2 pi', () => {
  const value = integral((x) => 3 * Math.sin(x) ** 2 + 5 * Math.cos(x) ** 2, 0, PI / 2);
  expectKeysToBe(10, value);
  // the two areas the solution compares are equal, and they add up to pi/2
  const sineSquared = integral((x) => Math.sin(x) ** 2, 0, PI / 2);
  const cosineSquared = integral((x) => Math.cos(x) ** 2, 0, PI / 2);
  expect(close(sineSquared, cosineSquared)).toBe(true);
  expect(close(sineSquared + cosineSquared, PI / 2)).toBe(true);
  expectSlip(10, '4pi', (3 + 5) * (sineSquared + cosineSquared), /each one is half/); // each area taken as the total of the two
  expectSlip(10, 'pi/2', integral((x) => Math.sin(x) ** 2 + Math.cos(x) ** 2, 0, PI / 2), /use the 3 and the 5/);
});

// ---------- the shape of the page ----------
test('the page has 8 exam-style questions, a challenge and one "Push it!" question after it, and every typed key is checked above', () => {
  expect(QUESTIONS).toHaveLength(10);
  expect(SOURCE.indexOf('<h2>Push it!</h2>')).toBeGreaterThan(SOURCE.indexOf(question(9).block.slice(0, 60)));
  expect(SOURCE.indexOf('<h2>Push it!</h2>')).toBeLessThan(SOURCE.indexOf(question(10).block.slice(0, 60)));
  expect(SOURCE.indexOf('<h2>Challenge</h2>')).toBeLessThan(SOURCE.indexOf(question(9).block.slice(0, 60)));
  expect(QUESTIONS.filter((q) => q.type === 'mc')).toHaveLength(1);
  expect(SOURCE).toMatch(/<h2>Challenge<\/h2>/);
  expect(SOURCE.indexOf('<h2>Challenge</h2>')).toBeGreaterThan(SOURCE.indexOf(question(8).block.slice(0, 60)));
  expect(QUESTIONS.reduce((total, q) => total + q.marks, 0)).toBeGreaterThanOrEqual(35);
});

test('every question has marked clues, a link back to a live topic, a worked solution with a mark scheme, and wrong-answer messages', async () => {
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const live = new Set((TOPICS as { id: string; status: string }[]).filter((t) => t.status === 'live').map((t) => t.id));
  const problems: string[] = [];
  for (const q of QUESTIONS) {
    const name = `question ${q.number}`;
    if (q.hints.length < 2) problems.push(`${name}: fewer than 2 clues`);
    if (!q.usesLinks.length) problems.push(`${name}: no "Uses:" line with a topic link`);
    for (const link of [...q.hintLinks, ...q.usesLinks]) if (!live.has(link)) problems.push(`${name}: links to "${link}", which is not a live topic`);
    if (!/class="markscheme"/.test(q.solution) && !/<div class="solution">[\s\S]*<ul class="markscheme">/.test(q.block) && q.type !== 'mc') problems.push(`${name}: no mark scheme`);
    if (!q.solution.trim() && !/<div class="solution">/.test(q.block)) problems.push(`${name}: no solution`);
    if (!q.marks) problems.push(`${name}: no data-marks`);
    if (q.type !== 'mc') {
      if (!q.wrongs.length) problems.push(`${name}: no wrong-answer message`);
      if ([2, 3, 7].includes(q.number) && !/Type it like/.test(q.plain)) problems.push(`${name}: no "Type it like" example (exact form or pair)`);
      if (![2, 3, 7].includes(q.number) && /Type it like/.test(q.plain)) problems.push(`${name}: has an example the "How to type your answers" box already covers`);
    }
  }
  expect(problems).toEqual([]);
});

test('the "Type it like" example is never an accepted answer or a listed slip, and no clue or message gives an answer away', () => {
  const problems: string[] = [];
  for (const q of QUESTIONS.filter((x) => x.type !== 'mc')) {
    const example = /Type it like ([^\s]+?)\.?(?:\s|$)/.exec(q.plain)?.[1];
    if (!example) continue;
    const everyKey = [...q.answers, ...q.wrongs.flatMap((w) => w.values)].map((k) => k.replace(/\s/g, ''));
    if (everyKey.includes(example.replace(/\s/g, '').replace(/\.$/, ''))) problems.push(`question ${q.number}: the example "${example}" is a key or a slip`);
    const texts = [...q.hints, ...q.wrongs.map((w) => w.text)];
    for (const key of q.answers.filter((k) => k.replace(/\s/g, '').length >= 4)) {
      const spaced = key.replace(/\s/g, '');
      for (const text of texts) if (text.replace(/\s/g, '').includes(spaced)) problems.push(`question ${q.number}: "${text.slice(0, 50)}" contains the key "${key}"`);
    }
  }
  expect(problems).toEqual([]);
});

test('the multiple-choice question gives no option away in its clues, and each wrong option says why', () => {
  const q = question(5);
  expect(q.hints.join(' ')).not.toMatch(/u = x\^2|u=x\^2|correct|the answer/i);
  for (const m of q.block.matchAll(/<li data-why="([^"]*)">/g)) expect(m[1].length).toBeGreaterThan(20);
});

test('the page links to the topics it uses in its opening box', () => {
  const opening = SOURCE.slice(0, SOURCE.indexOf('<h2>Exam style</h2>'));
  for (const topic of ['trig-graphs', 'trig-identities', 'trig-compound', 'trig-reciprocal-inverse', 'differentiation-standard', 'differentiation-rules', 'differentiation-applications', 'differentiation-implicit-param', 'integration-standard', 'integration-substitution', 'integration-parts']) {
    expect(opening, topic).toContain(`href="${topic}.html"`);
  }
});

test('the page is built, linked from the hub, and its questions are numbered for progress', async ({ page }) => {
  await page.goto('/courses/a-level/mixed-trig-calculus.html');
  await expect(page.locator('h1')).toHaveText('Mixed problems: trigonometry and calculus');
  await expect(page.locator('.q')).toHaveCount(10);
  const ids = await page.locator('.q').evaluateAll((nodes) => nodes.map((n) => (n as HTMLElement).dataset.qid));
  expect(ids).toEqual(Array.from({ length: 10 }, (_, i) => `mixed-trig-calculus-${i + 1}`));
  await page.goto('/courses/a-level/');
  await expect(page.getByRole('link', { name: 'Mixed problems: trigonometry and calculus' })).toHaveAttribute('href', 'mixed-trig-calculus.html');
});

test('typing a key marks a typed question right, and a slip shows its message', async ({ page }) => {
  await page.goto('/courses/a-level/mixed-trig-calculus.html');
  const typed = QUESTIONS.filter((q) => q.type !== 'mc');
  for (const q of typed) {
    const box = page.locator('.q').nth(q.number - 1);
    const input = box.locator('input[type="text"], input:not([type])').first();
    for (const slip of q.wrongs) {
      await input.fill(slip.values[0]);
      await box.getByRole('button', { name: 'Check' }).click();
      await expect(box.locator('.q-feedback').first(), `question ${q.number} with "${slip.values[0]}"`).toContainText(/[A-Za-z][A-Za-z ,']{11,}/.exec(slip.text)![0].split(' ').slice(0, 3).join(' '));
    }
    await input.fill(q.answers[0]);
    await box.getByRole('button', { name: 'Check' }).click();
    await expect(box.locator('.q-feedback'), `question ${q.number} with "${q.answers[0]}"`).toHaveClass(/ok/);
  }
});

test('the topic list in the opening box matches the Uses lines: each topic names exactly the questions that use it', () => {
  const opening = SOURCE.slice(0, SOURCE.indexOf('<h2>Exam style</h2>'));
  const problems: string[] = [];
  let listed = 0;
  for (const m of opening.matchAll(/<li><a href="([a-z0-9-]+)\.html">[^<]*<\/a>[^<]*?(?:\{m:[^}]*\}[^<]*?)*Questions? ([\d, and]+)\.<\/li>/g)) {
    listed += 1;
    const said = (m[2].match(/\d+/g) ?? []).map(Number);
    const using = QUESTIONS.filter((q) => q.usesLinks.includes(m[1])).map((q) => q.number);
    if (said.join() !== using.join()) problems.push(`${m[1]}: the box says questions ${said}, the Uses lines say ${using}`);
  }
  expect(listed).toBe(11);
  expect(problems).toEqual([]);
});

test('the challenge has two nudges that do not name the method, and the page says so', () => {
  const challenge = question(9);
  expect(challenge.hints).toHaveLength(2);
  expect(challenge.hints.join(' ')).not.toMatch(/substitut|divide|sec|tan|cos\^2|u =|parts|identity/i);
  expect(SOURCE).toMatch(/neither names the method/);
});

test('the page says numerator and denominator, never the top or the bottom of a fraction', () => {
  const text = SOURCE.replace(/\{m:[^}]*\}/g, ' ').replace(/<[^>]+>/g, ' ');
  expect(text.match(/\b(top|bottom)\b/gi) ?? []).toEqual([]);
});

// Brackets on every trig function (spec 3.3, B5). The page source writes each sin, cos, tan, sec, cosec and cot with its angle in
// brackets, so 3 sin(t) cos(t) is never misread. This page has no figures, so only its own source is checked.
test('every sin, cos, tan, sec, cosec and cot on the page takes its angle in brackets', () => {
  const pageSourceWithoutAnswers = SOURCE.replace(/data-(answers|if)="[^"]*"/g, 'data-$1=""');
  expect(unbracketedTrigSnippets(pageSourceWithoutAnswers)).toEqual([]);
});
