import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './fixtures';
import { openFresh } from './reload-fresh';

// Shared checks for the A-level Mixed problems pages (test/alevel-mixed-*.spec.ts). Each page's own spec recomputes every key and every slip
// from the question's own function (numerical differentiation, Simpson's rule, a grid search, exact arithmetic); nothing is retyped from the
// page. This file holds what every such page has in common: reading the questions, comparing typed values, and the structure rules.
export const PI = Math.PI;
export type Fn = (x: number) => number;

// ---------- numerical tools, written here and not taken from the pages ----------
export const derivative = (f: Fn, x: number, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
/** The integral of f from a to b by Simpson's rule. */
export function integral(f: Fn, a: number, b: number, n = 20000): number {
  const h = (b - a) / n;
  let total = f(a) + f(b);
  for (let i = 1; i < n; i += 1) total += f(a + i * h) * (i % 2 ? 4 : 2);
  return (total * h) / 3;
}
/** The x values in [a, b] where f is stationary, found by looking for a change of sign in f'. */
export function stationaryPoints(f: Fn, a: number, b: number): number[] {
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
/** A root of f between lo and hi (the sign must change), by bisection. */
export function root(f: Fn, lo: number, hi: number): number {
  for (let k = 0; k < 100; k += 1) { const mid = (lo + hi) / 2; if (f(lo) * f(mid) <= 0) hi = mid; else lo = mid; }
  return (lo + hi) / 2;
}
export const round = (v: number, places: number) => Math.round(v * 10 ** places) / 10 ** places;
export const close = (a: number, b: number, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

/** The value of a typed number such as 1-pi/4, -2e^2, (e-1)/2, 2ln(2)-1, sqrt(3)/2 or -1 1/3. */
export function typedValue(typed: string): number {
  const s = typed.trim().toLowerCase().replace(/\s+/g, ' ');
  const mixed = /^(-?)(\d+) (\d+)\/(\d+)$/.exec(s);
  if (mixed) return (mixed[1] ? -1 : 1) * (Number(mixed[2]) + Number(mixed[3]) / Number(mixed[4]));
  const code = s
    .replace(/ln\s*(\d+(?:\.\d+)?)/g, 'ln($1)')
    .replace(/sqrt\s*(\d+(?:\.\d+)?)/g, 'sqrt($1)')
    .replace(/sqrt/g, 'Math.sqrt').replace(/ln/g, 'Math.log').replace(/pi/g, 'Math.PI')
    .replace(/(?<![A-Za-z.])e(?![A-Za-z])/g, 'Math.E')
    .replace(/(\d|\))(?=Math|\()/g, '$1*')
    .replace(/(Math\.PI|Math\.E|\d+(?:\.\d+)?|\))\^(\d+(?:\.\d+)?|\([^()]*\))/g, (_m, base: string, exponent: string) => `(${base}**${exponent})`);
  if (!/^[-+*/().\d ,A-Za-z]*$/.test(code) || /[A-Za-z]/.test(code.replace(/Math\.(PI|E|sqrt|log)/g, ''))) throw new Error(`cannot read "${typed}"`);
  return Function(`return (${code})`)() as number;
}

// ---------- reading a page ----------
const ENTITIES: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"', minus: '-', nbsp: ' ', rsquo: "'", ldquo: '"', rdquo: '"' };
const decode = (t: string) => t.replace(/&([a-z0-9]+);/gi, (m, n) => ENTITIES[n] ?? m);
export const plain = (h: string) => decode(h.replace(/\{m:([^}]*)\}/g, (_m, maths: string) => maths.replace(/</g, '&lt;')).replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();

export type Wrong = { values: string[]; text: string };
export type Question = { number: number; plain: string; type: string; mode: string; marks: number; answers: string[]; wrongs: Wrong[]; hints: string[]; hintLinks: string[]; usesLinks: string[]; solution: string; block: string };

export function loadMixedPage(file: string) {
  const source = readFileSync(join(__dirname, '..', '..', 'src', 'pages', 'courses', 'a-level', file), 'utf8');
  const questions: Question[] = source.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"')).map((block, i) => {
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
  const question = (n: number) => questions[n - 1];

  /** The page's accepted answers for question n all equal `truth` (to `places` decimal places if given). */
  function expectKeysToBe(n: number, truth: number, places?: number) {
    const q = question(n);
    expect(q.answers.length, `question ${n} has keys`).toBeGreaterThan(0);
    for (const key of q.answers) {
      const value = typedValue(key);
      if (places === undefined) expect(close(value, truth), `question ${n}: key "${key}" is ${value}, the maths gives ${truth}`).toBe(true);
      else expect(Math.abs(value - truth) <= 0.5 * 10 ** -places + 1e-9, `question ${n}: key "${key}" to ${places} places (the maths gives ${truth})`).toBe(true);
    }
  }
  /** The value(s) a wrong-answer message is listed under are the value(s) recomputed from the slip, and the message says `says`. */
  function expectSlip(n: number, typedExample: string, slipValues: number | number[], says: RegExp, places?: number) {
    const candidates = Array.isArray(slipValues) ? slipValues : [slipValues];
    const wrong = question(n).wrongs.find((w) => w.values.includes(typedExample));
    expect(wrong, `question ${n}: a wrong-answer message for "${typedExample}"`).toBeTruthy();
    for (const value of wrong!.values) {
      const v = typedValue(value);
      // A typed decimal such as 1.39 is a rounded value: it must be a candidate rounded to the places typed. Anything else must agree closely.
      const decimals = /^-?\d*\.\d+$/.test(value) ? (/\.(\d+)$/.exec(value)?.[1].length ?? 0) : null;
      if (decimals === null) expect(candidates.some((c) => close(v, c, 1e-3)), `question ${n}: "${value}" is ${v}, the slip gives ${candidates}`).toBe(true);
      else expect(candidates.some((c) => Math.abs(v - c) <= 0.5 * 10 ** -decimals + 1e-9), `question ${n}: "${value}" is not a slip value ${candidates} to ${decimals} places`).toBe(true);
    }
    expect(wrong!.text, `question ${n}: the message for "${typedExample}"`).toMatch(says);
  }
  /** A question whose key is a list of values ("1 or 4"): every accepted form lists exactly `truth` (any order). */
  function expectListKeys(n: number, truth: number[]) {
    const sorted = [...truth].sort((a, b) => a - b);
    for (const key of question(n).answers) {
      const got = key.split(/\s*(?:or|and|,)\s*/).map(typedValue).sort((a, b) => a - b);
      expect(got.length, `question ${n}: key "${key}"`).toBe(sorted.length);
      got.forEach((v, i) => expect(close(v, sorted[i]), `question ${n}: key "${key}" gives ${got}, the maths gives ${sorted}`).toBe(true));
    }
  }
  /** A wrong list (some of the roots, or extra ones): each listed form is exactly `values`. */
  function expectSlipList(n: number, typedExample: string, values: number[], says: RegExp) {
    const wrong = question(n).wrongs.find((w) => w.values.includes(typedExample));
    expect(wrong, `question ${n}: a message for "${typedExample}"`).toBeTruthy();
    const sorted = [...values].sort((a, b) => a - b);
    for (const key of wrong!.values) {
      const got = key.split(/\s*(?:or|and|,)\s*/).map(typedValue).sort((a, b) => a - b);
      expect(got.length, `question ${n}: slip "${key}"`).toBe(sorted.length);
      got.forEach((v, i) => expect(close(v, sorted[i]), `question ${n}: slip "${key}" gives ${got}, the slip gives ${sorted}`).toBe(true));
    }
    expect(wrong!.text, `question ${n}: the message for "${typedExample}"`).toMatch(says);
  }
  /** The labelled pairs "A=2,B=3", "A=2, B=3" and "(2,3)" in a list of keys, as number pairs. */
  const pairs = (keys: string[]) => keys.map((k) => /^\(?(?:[A-Za-z]=)?\s*(-?[\d./]+),\s*(?:[A-Za-z]=)?\s*(-?[\d./]+)\)?$/.exec(k.replace(/\s/g, ''))!.slice(1, 3).map(typedValue));
  function expectPairKeys(n: number, truth: [number, number]) {
    for (const [a, b] of pairs(question(n).answers)) { expect(close(a, truth[0])).toBe(true); expect(close(b, truth[1])).toBe(true); }
  }
  function expectSlipPair(n: number, typedExample: string, truth: [number, number], says: RegExp) {
    const wrong = question(n).wrongs.find((w) => w.values.includes(typedExample));
    expect(wrong, `question ${n}: a message for "${typedExample}"`).toBeTruthy();
    for (const [a, b] of pairs(wrong!.values)) { expect(close(a, truth[0]), `question ${n}: slip "${typedExample}" first value`).toBe(true); expect(close(b, truth[1]), `question ${n}: slip "${typedExample}" second value`).toBe(true); }
    expect(wrong!.text).toMatch(says);
  }
  return { source, questions, question, expectKeysToBe, expectSlip, expectListKeys, expectSlipList, expectPairKeys, expectSlipPair };
}

const MATH_WORDS = new Set(['frac', 'sqrt', 'abs', 'int', 'sin', 'cos', 'tan', 'sec', 'cosec', 'cot', 'ln', 'lim']);
/** A run of three or more ordinary words from a message (none of them a formula), or null if there is none. Drawn formulae change the text around them. */
function plainWords(text: string): string | null {
  let run: string[] = [];
  for (const token of text.split(' ')) {
    const word = token.replace(/[.,]$/, '');
    if (/^[A-Za-z][a-z'-]{2,}$/.test(word) && !MATH_WORDS.has(word) && token === word + (token.slice(word.length) || '')) { run.push(word); if (/[.,]$/.test(token)) { if (run.length >= 3) return run.join(' '); run = []; } } else { if (run.length >= 3) return run.join(' '); run = []; }
  }
  return run.length >= 3 ? run.join(' ') : null;
}

type Options = {
  file: string;
  heading: string;
  /** How many questions there are, the challenge included. */
  count: number;
  /** The question numbers that keep a "Type it like" example (unusual formats: exact forms, pairs, lists). */
  exampleQuestions: number[];
  /** How many topic lines the "Topics used on this page" box has. */
  topicLines: number;
  /** The number of the multiple-choice questions, if any. */
  mcQuestions?: number[];
  /** The numbers of the optional "Push it!" questions, which follow the challenge (decision, 23 Dec 2026). They are counted in `count`. */
  pushQuestions?: number[];
};

/** The checks every Mixed problems page must pass, whatever its maths. */
export function registerMixedStructureTests({ file, heading, count, exampleQuestions, topicLines, mcQuestions = [], pushQuestions = [] }: Options) {
  const { source, questions, question } = loadMixedPage(file);
  const route = `/courses/a-level/${file}`;
  // The challenge is the last question of the page proper; any "Push it!" questions come after it.
  const challengeNumber = count - pushQuestions.length;
  const startOf = (n: number) => source.indexOf(question(n).block.slice(0, 100));

  test(`${file}: ${count} questions, ${pushQuestions.length ? 'a challenge and then "Push it!"' : 'the last one a challenge'}, with the marks added up`, () => {
    expect(questions).toHaveLength(count);
    expect(source).toMatch(/<h2>Challenge<\/h2>/);
    expect(source.indexOf('<h2>Challenge</h2>')).toBeGreaterThan(startOf(challengeNumber - 1));
    expect(source.indexOf('<h2>Challenge</h2>')).toBeLessThan(startOf(challengeNumber));
    // Only one question sits between the Challenge heading and the next heading, and "Push it!" holds exactly the questions named.
    expect(pushQuestions).toEqual(Array.from({ length: pushQuestions.length }, (_, i) => challengeNumber + 1 + i));
    const pushHeading = source.indexOf('<h2>Push it!</h2>');
    if (pushQuestions.length === 0) expect(pushHeading).toBe(-1);
    else {
      expect(pushHeading).toBeGreaterThan(startOf(challengeNumber));
      expect(pushHeading).toBeLessThan(startOf(challengeNumber + 1));
    }
    expect(questions.reduce((total, q) => total + q.marks, 0)).toBeGreaterThanOrEqual(25);
    expect(questions.filter((q) => q.type === 'mc').map((q) => q.number)).toEqual(mcQuestions);
  });

  test(`${file}: every question has clues, a Uses line, a live-topic link, a worked solution, a mark scheme and wrong-answer messages`, async () => {
    const { TOPICS } = await import('../../src/book/alevel/topics.mjs');
    const live = new Set((TOPICS as { id: string; status: string }[]).filter((t) => t.status === 'live').map((t) => t.id));
    const problems: string[] = [];
    for (const q of questions) {
      const name = `question ${q.number}`;
      if (q.hints.length < 2) problems.push(`${name}: fewer than 2 clues`);
      if (!q.usesLinks.length) problems.push(`${name}: no "Uses:" line with a topic link`);
      for (const link of [...q.hintLinks, ...q.usesLinks]) if (!live.has(link)) problems.push(`${name}: links to "${link}", which is not a live topic`);
      if (q.type !== 'mc' && !/<ul class="markscheme">/.test(q.block)) problems.push(`${name}: no mark scheme`);
      if (!/<div class="solution">/.test(q.block)) problems.push(`${name}: no solution`);
      if (!q.marks) problems.push(`${name}: no data-marks`);
      if (q.type !== 'mc') {
        if (!q.wrongs.length) problems.push(`${name}: no wrong-answer message`);
        const hasExample = /Type it like/.test(q.plain);
        if (exampleQuestions.includes(q.number) && !hasExample) problems.push(`${name}: no "Type it like" example (unusual format)`);
        if (!exampleQuestions.includes(q.number) && hasExample) problems.push(`${name}: has an example the "How to type your answers" box already covers`);
      }
    }
    expect(problems).toEqual([]);
  });

  test(`${file}: no "Type it like" example is a key or a slip, and no clue or message contains a key`, () => {
    const problems: string[] = [];
    for (const q of questions.filter((x) => x.type !== 'mc')) {
      const example = /Type it like ([^\s]+?)\.?(?:\s|$)/.exec(q.plain)?.[1];
      const everyKey = [...q.answers, ...q.wrongs.flatMap((w) => w.values)].map((k) => k.replace(/\s/g, ''));
      if (example && everyKey.includes(example.replace(/\s/g, '').replace(/\.$/, ''))) problems.push(`question ${q.number}: the example "${example}" is a key or a slip`);
      const texts = [...q.hints, ...q.wrongs.map((w) => w.text)];
      for (const key of q.answers.filter((k) => k.replace(/\s/g, '').length >= 4)) {
        const spaced = key.replace(/\s/g, '');
        for (const text of texts) if (text.replace(/\s/g, '').includes(spaced)) problems.push(`question ${q.number}: "${text.slice(0, 50)}" contains the key "${key}"`);
      }
    }
    expect(problems).toEqual([]);
  });

  test(`${file}: letter keys are labelled or bracketed, never a bare list`, () => {
    const problems: string[] = [];
    for (const q of questions) {
      const labelled = q.answers.some((k) => /^[A-Za-z]\s*=/.test(k));
      if (!labelled) continue;
      for (const key of [...q.answers, ...q.wrongs.flatMap((w) => w.values)]) if (!/^\s*([A-Za-z]\s*=|\()/.test(key)) problems.push(`question ${q.number}: "${key}" is a bare list`);
    }
    expect(problems).toEqual([]);
  });

  test(`${file}: the topic list in the opening box matches the Uses lines (each topic names exactly the questions that use it)`, () => {
    const opening = source.slice(0, source.indexOf('<h2>Exam style</h2>'));
    const problems: string[] = [];
    let listed = 0;
    for (const m of opening.matchAll(/<li><a href="([a-z0-9-]+)\.html">[^<]*<\/a>[^\n]*?Questions? ([\d, and]+)\.<\/li>/g)) {
      listed += 1;
      const said = (m[2].match(/\d+/g) ?? []).map(Number);
      const using = questions.filter((q) => q.usesLinks.includes(m[1])).map((q) => q.number);
      if (said.join() !== using.join()) problems.push(`${m[1]}: the box says questions ${said}, the Uses lines say ${using}`);
    }
    expect(listed).toBe(topicLines);
    expect(problems).toEqual([]);
  });

  test(`${file}: the challenge has two nudges that do not name the method, and the page says so`, () => {
    const challenge = question(challengeNumber);
    expect(challenge.hints).toHaveLength(2);
    expect(source).toMatch(/neither names the method/);
    expect(challenge.hintLinks).toEqual([]);
  });

  test(`${file}: numerator and denominator, never the top or the bottom of a fraction, and none of the banned filler words`, () => {
    const text = source.replace(/\{m:[^}]*\}/g, ' ').replace(/<[^>]+>/g, ' ');
    expect(text.match(/\b(top|bottom)\b/gi) ?? []).toEqual([]);
    expect(text.match(/\b(?:just|simply|clearly|obviously|easy|easily)\b/gi) ?? []).toEqual([]);
  });

  test(`${file}: multiple-choice questions have 3 options, one right, a reason on each wrong one, and options of similar length`, () => {
    for (const n of mcQuestions) {
      const q = question(n);
      const options = [...q.block.matchAll(/<li( data-correct| data-why="[^"]*")>([\s\S]*?)<\/li>/g)].map((m) => ({ correct: m[1].trim() === 'data-correct', text: plain(m[2]) }));
      expect(options).toHaveLength(3);
      expect(options.filter((o) => o.correct)).toHaveLength(1);
      const lengths = options.map((o) => o.text.length);
      expect(Math.max(...lengths) / Math.min(...lengths), `question ${n}: option lengths`).toBeLessThan(1.7);
      for (const m of q.block.matchAll(/<li data-why="([^"]*)">/g)) expect(m[1].length).toBeGreaterThan(20);
    }
  });

  test(`${file}: a key of the form "a or b" is accepted in either order, and a single value is not`, async ({ page }) => {
    const listQuestions = questions.filter((q) => q.type !== 'mc' && q.answers.some((k) => / or /.test(k)));
    for (const q of listQuestions) {
      const key = q.answers.find((k) => / or /.test(k))!;
      const [first, second] = key.split(' or ');
      for (const [attempt, accepted] of [[`${first} or ${second}`, true], [`${second} or ${first}`, true], [first, false], [second, false]] as [string, boolean][]) {
        await openFresh(page, route);
        const box = page.locator('.q').nth(q.number - 1);
        await box.locator('input[type="text"], input:not([type])').first().fill(attempt);
        await box.getByRole('button', { name: 'Check' }).click();
        const feedback = box.locator('.q-feedback').first();
        if (accepted) await expect(feedback, `question ${q.number}: "${attempt}" should be accepted`).toHaveClass(/ok/);
        else await expect(feedback, `question ${q.number}: "${attempt}" alone should not be accepted`).not.toHaveClass(/ok/);
      }
    }
  });

  test(`${file}: the typing box and every "Type it like" example read on screen exactly as written (no < or > swallowed as a tag)`, async ({ page }) => {
    const squashed = (html: string) => plain(html).replace(/\s+/g, '');
    const boxSource = /<b>How to type your answers\.<\/b>([\s\S]*?)<\/p>/.exec(source)![1];
    await page.goto(route);
    const rendered = (await page.locator('.key', { hasText: 'How to type your answers.' }).innerText()).replace(/\s+/g, '');
    expect(rendered).toContain(squashed(boxSource));
    for (const q of questions.filter((x) => x.type !== 'mc')) {
      const example = /Type it like (\S+?)\.?(?:\s|$)/.exec(q.plain)?.[1];
      if (!example) continue;
      const stem = (await page.locator('.q').nth(q.number - 1).locator('.qtext').innerText()).replace(/\s+/g, '');
      expect(stem, `question ${q.number}: the example "${example}"`).toContain(`Typeitlike${example}`);
    }
  });

  test(`${file}: built, numbered for progress, and a slip then a key typed in the browser are marked as they should be`, async ({ page }) => {
    await page.goto(route);
    await expect(page.locator('h1')).toHaveText(heading);
    await expect(page.locator('.q')).toHaveCount(count);
    const ids = await page.locator('.q').evaluateAll((nodes) => nodes.map((n) => (n as HTMLElement).dataset.qid));
    expect(ids).toEqual(Array.from({ length: count }, (_, i) => `${file.replace('.html', '')}-${i + 1}`));
    for (const q of questions.filter((x) => x.type !== 'mc')) {
      const box = page.locator('.q').nth(q.number - 1);
      const input = box.locator('input[type="text"], input:not([type])').first();
      for (const slip of q.wrongs) {
        await input.fill(slip.values[0]);
        await box.getByRole('button', { name: 'Check' }).click();
        const fragment = plainWords(slip.text);
        // Drawn maths loses its spaces (ln x reads lnx), so the two are compared without any.
        if (fragment) await expect.poll(async () => (await box.locator('.q-feedback').first().innerText()).replace(/s+/g, ''), { message: `question ${q.number} with "${slip.values[0]}"` }).toContain(fragment.replace(/s+/g, ''));
        else await expect(box.locator('.q-feedback').first(), `question ${q.number} with "${slip.values[0]}"`).toHaveClass(/oops/);
      }
      await input.fill(q.answers[0]);
      await box.getByRole('button', { name: 'Check' }).click();
      await expect(box.locator('.q-feedback').first(), `question ${q.number} with "${q.answers[0]}"`).toHaveClass(/ok/);
    }
  });
}

/** Every root of f in [a, b] where f changes sign, found by scanning and bisecting. */
export function roots(f: Fn, a: number, b: number, steps = 40000): number[] {
  const found: number[] = [];
  let previous = f(a + ((b - a) * 0.123457) / steps);
  for (let i = 1; i <= steps; i += 1) { // the grid is shifted a little so that no exact root falls on a grid point
    const x0 = a + ((b - a) * (i - 1 + 0.123457)) / steps;
    const x1 = a + ((b - a) * (i + 0.123457)) / steps;
    const current = f(x1);
    if (previous * current < 0) found.push(root(f, x0, x1));
    previous = current;
  }
  return found;
}
/** The solution of dy/dx = rhs(x, y) with y = y0 at x0, found at x1, by fourth-order Runge-Kutta. */
export function rungeKutta(rhs: (x: number, y: number) => number, x0: number, y0: number, x1: number, n = 20000): number {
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
