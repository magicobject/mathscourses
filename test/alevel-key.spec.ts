import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { ALEVEL_TOPICS, ALEVEL_HUB_PAGES } from './support/alevel-pages';

// An answer key row shows "[Figure: ...]" only for a question that has a figure of its own. (The key once took the
// next section's lesson figure for the last question of each check set.)
const ROOT = join(__dirname, '..');

for (const bookPage of ALEVEL_TOPICS) {
  const id = bookPage.path.split('/').pop()!.replace('.html', '');
  test(`${id}: the answer key marks a figure on exactly the questions that have one`, () => {
    const source = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', `${id}.html`), 'utf8');
    const withFigure: number[] = [];
    source.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"')).forEach((block, i) => {
      if (/\{fig:|<figure/.test(block.split('<div class="solution">')[0])) withFigure.push(i + 1);
    });
    const key = readFileSync(join(ROOT, 'public', 'courses', 'a-level', 'key', `${id}.html`), 'utf8');
    const inKey = [...key.matchAll(/<tr id="q(\d+)">([\s\S]*?)<\/tr>/g)].filter((m) => m[2].includes('[Figure:')).map((m) => Number(m[1]));
    expect(inKey).toEqual(withFigure);
  });
}

// The eight Mixed problems pages have keys too, built from each page's own questions: one entry per question,
// every one noindex and out of the sitemap.
const MIXED_PAGE_IDS = ALEVEL_HUB_PAGES.map((p) => p.path.split('/').pop()!.replace('.html', '')).filter((id) => id.startsWith('mixed-'));

test('there are eight Mixed problems pages', () => {
  expect(MIXED_PAGE_IDS).toHaveLength(8);
});

for (const id of MIXED_PAGE_IDS) {
  test(`${id}: the Mixed page has a noindex answer key with one entry per question`, () => {
    const source = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', `${id}.html`), 'utf8');
    const questionCount = source.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"')).length;
    expect(questionCount, 'the page has questions').toBeGreaterThan(0);
    const key = readFileSync(join(ROOT, 'public', 'courses', 'a-level', 'key', `${id}.html`), 'utf8');
    const rowNumbers = [...key.matchAll(/<tr id="q(\d+)">/g)].map((m) => Number(m[1]));
    expect(rowNumbers).toEqual(Array.from({ length: questionCount }, (_, i) => i + 1));
    expect(key).toMatch(/<meta name="robots" content="noindex/);
    expect(readFileSync(join(ROOT, 'public', 'sitemap.xml'), 'utf8')).not.toContain(`key/${id}`);
  });
}
