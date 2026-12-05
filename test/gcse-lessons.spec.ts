import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { LESSON_PAGES } from './support/book-pages';
import { inChunks } from './support/chunks';

// The teacher lesson plans (pilot): src/book/lessons.mjs, scripts/lessons-lib.mjs, docs/gcse-lesson-plans-plan.md.
const PUBLIC = join(__dirname, '..', 'public');

// The plans are checked in a few equal parts, each its own test, so every part has its own timeout and runs on its own worker
// (one test looping over every plan timed out on a busy machine). Properties of the built HTML (every link and #anchor, the
// headings, the slips) are checked in Node by test-unit/lessons-built-pages.test.mjs, where a browser adds nothing.
const LESSON_CHUNKS = inChunks(LESSON_PAGES, 12);
const PRINTED_PLAN_CHUNKS = inChunks(LESSON_PAGES.slice(1), 16);

test.describe('teacher lesson plans', () => {
  test('the sitemap and the search index do not list the lesson pages', async () => {
    const sitemap = readFileSync(join(PUBLIC, 'sitemap.xml'), 'utf8');
    expect(sitemap).not.toContain('lessons/');
    const searchIndex = readFileSync(join(PUBLIC, 'courses/gcse/search-index.json'), 'utf8');
    expect(searchIndex).not.toContain('lessons/');
  });

  for (const chunk of LESSON_CHUNKS) {
    test(`lesson pages are noindex, have their title and heading, and ask for nothing from another site (${chunk.label})`, async ({ page }) => {
      const outside: string[] = [];
      page.on('request', (request) => { if (!request.url().startsWith('http://localhost')) outside.push(request.url()); });
      for (const lesson of chunk.items) {
        await page.goto(lesson.path);
        await expect(page.locator('meta[name="robots"]'), lesson.path).toHaveAttribute('content', /noindex/);
        await expect(page, lesson.path).toHaveTitle(new RegExp(lesson.titleContains));
        await expect(page.locator('h1'), lesson.path).toHaveText(lesson.heading);
        await expect(page.locator('main h1')).toBeVisible();
      }
      expect(outside).toEqual([]);
    });
  }

  test('a question link shows only those questions on the topic page', async ({ page }) => {
    await page.goto('/courses/gcse/lessons/pythagoras-1.html');
    await page.locator('a', { hasText: /^Questions 6-10 only/ }).click();
    await expect(page).toHaveURL(/pythagoras\.html\?q=6-10/);
    await expect(page.locator('.q:visible')).toHaveCount(5);
  });

  // The index is a list of every plan, not a plan, so it is not held to two sides.
  for (const chunk of PRINTED_PLAN_CHUNKS) {
    test(`each plan prints on no more than two sides of A4 (${chunk.label})`, async ({ page }) => {
      for (const lesson of chunk.items) {
        await page.goto(lesson.path);
        await page.emulateMedia({ media: 'print' });
        const pdf = await page.pdf({ format: 'A4', printBackground: true });
        const sides = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
        expect(sides, lesson.path).toBeLessThanOrEqual(2);
      }
    });
  }

  test('in print the starter follows the summary on side 1, in black 10pt text, with the topic address and no screen controls', async ({ page }) => {
    await page.goto('/courses/gcse/lessons/pythagoras-2.html');
    await expect(page.locator('.read-tools')).toBeVisible();
    await expect(page.locator('.lesson-pager')).toBeVisible();
    await expect(page.locator('.lesson-address')).toBeHidden();
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.read-tools')).toBeHidden();
    await expect(page.locator('.lesson-pager')).toBeHidden();
    await expect(page.locator('.lesson-address')).toHaveText('Topic page: mathscourses.uk/courses/gcse/pythagoras.html · Answer key: mathscourses.uk/courses/gcse/key/pythagoras.html');
    // The hook is body text on paper: 10pt (13.33px), like the rest.
    await expect(page.locator('.lesson-hook')).toHaveCSS('font-size', /^13\.3/);
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(page.locator('.lesson-summary')).not.toHaveCSS('break-after', 'page');
    await expect(page.locator('.lesson-summary')).not.toHaveCSS('page-break-after', 'always');
    // 10pt is 13.33px; 9.5pt is 12.67px.
    await expect(page.locator('main.lesson-plan')).toHaveCSS('font-size', /^13\.3/);
    for (const selector of ['.lesson-steps', '.lesson-key', '.lesson-hook', '.lesson-sequence > li', '.lesson-fact li']) {
      const sizes = await page.$$eval(selector, (els) => els.map((el) => parseFloat(getComputedStyle(el).fontSize)));
      for (const size of sizes) expect(size, selector).toBeGreaterThanOrEqual(12.66);
    }
    const colours = await page.$$eval('main.lesson-plan *', (els) => [...new Set(els.filter((el) => el.textContent?.trim()).map((el) => `${getComputedStyle(el).color} on ${getComputedStyle(el).backgroundColor}`))]);
    expect(colours).toEqual(['rgb(0, 0, 0) on rgb(255, 255, 255)']);
  });

  test('previous and next lesson links sit at the top of a plan', async ({ page }) => {
    await page.goto('/courses/gcse/lessons/pythagoras-2.html');
    const pager = page.getByRole('navigation', { name: 'Other lessons on this topic' });
    await expect(pager.getByRole('link', { name: /^Previous lesson:/ })).toHaveAttribute('href', 'pythagoras-1.html');
    await expect(pager.getByRole('link', { name: /^Next lesson:/ })).toHaveAttribute('href', 'pythagoras-3.html');
    await page.goto('/courses/gcse/lessons/pythagoras-1.html');
    await expect(page.getByRole('link', { name: /^Previous lesson:/ })).toHaveCount(0);
  });

  test('the teachers page links the pilot lesson plans and the index lists every lesson', async ({ page }) => {
    await page.goto('/courses/gcse/teachers.html');
    const row = page.locator('.key-table tbody tr', { has: page.getByRole('link', { name: "Pythagoras' theorem", exact: true }) });
    await row.getByRole('link', { name: '5 lesson plans' }).click();
    await expect(page).toHaveURL(/lessons\/index\.html#pythagoras/);
    await expect(page.locator('.lesson-list li a')).toHaveCount(LESSON_PAGES.length - 1);
  });
});
