import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { unbracketedTrigSnippets } from './support/trig-brackets';

// The Proofs index links to proofs that live on the topic pages (one copy of each). These checks keep it honest:
//   - every proof the topic pages label as one to write or follow has an entry;
//   - every entry links to an id that exists on the page it names, once;
//   - the index writes no proof of its own, and the hub links to it.
const PAGES = join(__dirname, '..', 'src', 'pages', 'courses', 'a-level');
const read = (file: string) => readFileSync(join(PAGES, file), 'utf8');
const INDEX = read('proofs.html');

const entries = [...INDEX.matchAll(/<h3>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h3>|<h2>|<\/div>\s*<\/section>)/g)].map((m) => ({
  title: m[1].replace(/<[^>]+>/g, '').replace(/&[a-z0-9]+;/gi, ' ').trim(),
  body: m[2],
  href: /<b>Where it is proved\.<\/b>\s*<a href="([^"]+)"/.exec(m[2])?.[1] ?? '',
}));

/** Every boxed proof the topic pages label with "Proof(s) you ...", read from those pages, not typed here. */
function labelledProofs(): string[] {
  const found: string[] = [];
  for (const file of ['differentiation-basics', 'series-arithmetic', 'series-geometric', 'trig-compound', 'trig-reciprocal-inverse', 'differentiation-standard', 'radians', 'vectors-3d']) {
    for (const m of read(`${file}.html`).matchAll(/(<span id="([^"]+)"><\/span>\s*)?<div class="key">\s*<p><b>Proofs? you /g)) found.push(`${file}.html#${m[2] ?? '(no id)'}`);
  }
  return found;
}

test('every labelled proof on a topic page has an id, and the index links to it', () => {
  const linked = new Set(entries.map((e) => e.href));
  const labelled = labelledProofs();
  expect(labelled.length).toBeGreaterThanOrEqual(9);
  expect(labelled.filter((l) => l.endsWith('(no id)'))).toEqual([]);
  expect(labelled.filter((l) => !linked.has(l))).toEqual([]);
});

test('the index names every proof a student is asked to write', () => {
  const titles = entries.map((e) => e.title.toLowerCase()).join(' | ');
  for (const wanted of ['arithmetic series', 'geometric series', 'cos(a', 'other addition formulae', 'tan', 'sin(x)', 'cos(x)', 'square root of 2', 'infinitely many primes', 'arc length']) {
    expect(titles, wanted).toContain(wanted);
  }
  expect(entries.length).toBeGreaterThanOrEqual(12);
});

test('each entry has a result, an idea, a label and a link to an id that exists once on the page it names', () => {
  const problems: string[] = [];
  for (const entry of entries) {
    for (const part of ['<b>The result.</b>', '<b>The idea.</b>', '<b>Where it is proved.</b>']) if (!entry.body.includes(part)) problems.push(`${entry.title}: no ${part}`);
    if (!/class="chip chip-year">Write it</.test(entry.body) && !/class="chip chip-year2">Follow it</.test(entry.body)) problems.push(`${entry.title}: no Write it / Follow it label`);
    const [file, id] = entry.href.split('#');
    if (!/^[a-z0-9-]+\.html$/.test(file) || !id) { problems.push(`${entry.title}: link "${entry.href}" is not page.html#id`); continue; }
    const uses = read(file).split(`id="${id}"`).length - 1;
    if (uses !== 1) problems.push(`${entry.title}: ${file} has id="${id}" ${uses} times`);
  }
  expect(problems).toEqual([]);
});

test('an entry marked "Follow it" links to a proof the page marks the same way', () => {
  const problems: string[] = [];
  for (const entry of entries) {
    const [file, id] = entry.href.split('#');
    const source = read(file);
    const start = source.indexOf(`id="${id}"`);
    const near = source.slice(start, start + 400);
    const pageSaysFollow = /understand and be able to follow/i.test(near);
    const indexSaysFollow = /Follow it</.test(entry.body);
    if (pageSaysFollow !== indexSaysFollow) problems.push(`${entry.title}: the page says ${pageSaysFollow ? 'follow' : 'write'} and the index says ${indexSaysFollow ? 'follow' : 'write'}`);
  }
  expect(problems).toEqual([]);
});

test('the index does not write out a proof: no numbered steps on the page', () => {
  expect(INDEX).not.toMatch(/<ol class="steps">/);
});

test('the hub links to the Proofs index and the Mixed problems page', async ({ page }) => {
  await page.goto('/courses/a-level/');
  await expect(page.locator('#joining-up').getByRole('link', { name: 'Proofs index' })).toHaveAttribute('href', 'proofs.html');
  await expect(page.locator('#joining-up').getByRole('link', { name: /Mixed problems: trigonometry and calculus/ })).toHaveAttribute('href', 'mixed-trig-calculus.html');
});

test('every entry link lands on its proof in the built page', async ({ page }) => {
  for (const entry of entries) {
    await page.goto(`/courses/a-level/${entry.href}`);
    const id = entry.href.split('#')[1];
    await expect(page.locator(`#${id}`), entry.href).toHaveCount(1);
    await expect(page.locator(`#${id} + .key, #${id}`).first(), entry.href).toBeAttached();
  }
});

test('the box each entry links to carries the page label (should be able to write, or should understand)', () => {
  const problems: string[] = [];
  for (const entry of entries) {
    const [file, id] = entry.href.split('#');
    const source = read(file);
    const start = source.indexOf(`id="${id}"`);
    const box = source.slice(start, start + 700);
    if (!/should be able to write|should understand/.test(box)) problems.push(`${entry.title}: the box at ${entry.href} has no proof label`);
  }
  expect(problems).toEqual([]);
});

test('each link text is a topic title, followed by ", lesson N"', async () => {
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const titles = new Set((TOPICS as { title: string }[]).map((t) => t.title));
  const problems: string[] = [];
  for (const entry of entries) {
    const m = /<b>Where it is proved\.<\/b>\s*<a href="[^"]+">([^<]+)<\/a>, lesson \d/.exec(entry.body);
    if (!m) problems.push(`${entry.title}: link text is not "[Page title], lesson N"`);
    else if (!titles.has(m[1])) problems.push(`${entry.title}: "${m[1]}" is not a topic title`);
  }
  expect(problems).toEqual([]);
});

test('the labels are defined once at the top, the contents list works, and the page says numerator and denominator', () => {
  expect(INDEX).toMatch(/chip chip-year">Write it<\/span> The page says/);
  expect(INDEX).toMatch(/chip chip-year2">Follow it<\/span> The page says/);
  for (const m of INDEX.matchAll(/href="#([a-z0-9-]+)"/g)) expect(INDEX, m[1]).toContain(`id="${m[1]}"`);
  expect(INDEX.replace(/\{m:[^}]*\}/g, ' ').replace(/<[^>]+>/g, ' ').match(/\b(top|bottom)\b/gi) ?? []).toEqual([]);
});

// Brackets on every trig function (spec 3.3, B5). The proofs index writes each sin, cos, tan, sec, cosec and cot with its
// angle in brackets, in the result, the idea and the headings, so cos(A)cos(B) is never misread. The index has no figures.
test('every sin, cos, tan, sec, cosec and cot on the proofs index takes its angle in brackets', () => {
  const indexWithoutAnswers = INDEX.replace(/data-(answers|if)="[^"]*"/g, 'data-$1=""');
  expect(unbracketedTrigSnippets(indexWithoutAnswers)).toEqual([]);
});
