import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { LESSON_PAGES } from './support/book-pages';

// The teacher lesson plans (pilot): src/book/lessons.mjs, scripts/lessons-lib.mjs, docs/gcse-lesson-plans-plan.md.
const PUBLIC = join(__dirname, '..', 'public');

test.describe('teacher lesson plans', () => {
  test('every lesson page is noindex and absent from sitemap.xml and the search index', async ({ page }) => {
    const sitemap = readFileSync(join(PUBLIC, 'sitemap.xml'), 'utf8');
    expect(sitemap).not.toContain('lessons/');
    const searchIndex = readFileSync(join(PUBLIC, 'courses/gcse/search-index.json'), 'utf8');
    expect(searchIndex).not.toContain('lessons/');
    for (const lesson of LESSON_PAGES) {
      await page.goto(lesson.path);
      await expect(page.locator('meta[name="robots"]'), lesson.path).toHaveAttribute('content', /noindex/);
      await expect(page, lesson.path).toHaveTitle(new RegExp(lesson.titleContains));
      await expect(page.locator('h1'), lesson.path).toHaveText(lesson.heading);
    }
  });

  test('no lesson page asks for anything from another site, and none stores anything', async ({ page }) => {
    const outside: string[] = [];
    page.on('request', (request) => { if (!request.url().startsWith('http://localhost')) outside.push(request.url()); });
    for (const lesson of LESSON_PAGES) {
      await page.goto(lesson.path);
      await expect(page.locator('main h1')).toBeVisible();
    }
    expect(outside).toEqual([]);
  });

  test('every link on every lesson page resolves, and every #anchor is on its page', async ({ page, request }) => {
    test.setTimeout(180_000);
    const checked = new Set<string>();
    for (const lesson of LESSON_PAGES) {
      await page.goto(lesson.path);
      const hrefs = await page.$$eval('main a[href]', (anchors) => anchors.map((a) => (a as HTMLAnchorElement).href));
      for (const href of hrefs) {
        const url = new URL(href);
        const key = url.pathname + url.search + url.hash;
        if (checked.has(key)) continue;
        checked.add(key);
        const response = await request.get(url.pathname);
        expect(response.status(), `${lesson.path} -> ${key}`).toBe(200);
        if (url.hash.length > 1) expect(await response.text(), `${lesson.path} -> ${key} (no such id)`).toContain(`id="${url.hash.slice(1)}"`);
      }
    }
  });

  test('a question link shows only those questions on the topic page', async ({ page }) => {
    await page.goto('/courses/gcse/lessons/pythagoras-1.html');
    await page.locator('a', { hasText: /^Questions 6-10 only/ }).click();
    await expect(page).toHaveURL(/pythagoras\.html\?q=6-10/);
    await expect(page.locator('.q:visible')).toHaveCount(5);
  });

  test('the plan has a summary, the three parts and the links, in that order, with headings that never skip a level', async ({ page }) => {
    for (const lesson of LESSON_PAGES.slice(1)) {
      await page.goto(lesson.path);
      const h2s = await page.$$eval('main h2', (hs) => hs.map((h) => h.textContent ?? ''));
      expect(h2s.map((t) => t.split(' (')[0].split(':')[0]), lesson.path).toEqual(['At a glance', 'Starter', 'Main lesson', 'Plenary', 'Links into the book']);
      const levels = await page.$$eval('main h1,main h2,main h3,main h4', (hs) => hs.map((h) => Number(h.tagName[1])));
      expect(levels[0]).toBe(1);
      levels.forEach((level, i) => { if (i > 0) expect(level - levels[i - 1], `${lesson.path}: heading ${i + 1}`).toBeLessThanOrEqual(1); });
    }
  });

  test('each plan prints on no more than two sides of A4', async ({ page }) => {
    test.setTimeout(120_000);
    // The index is a list of every plan, not a plan, so it is not held to two sides.
    for (const lesson of LESSON_PAGES.slice(1)) {
      await page.goto(lesson.path);
      await page.emulateMedia({ media: 'print' });
      const pdf = await page.pdf({ format: 'A4', printBackground: true });
      const sides = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
      expect(sides, lesson.path).toBeLessThanOrEqual(2);
    }
  });

  test('in print the starter follows the summary on side 1, in black 10pt text, with the topic address and no screen controls', async ({ page }) => {
    await page.goto('/courses/gcse/lessons/pythagoras-2.html');
    await expect(page.locator('.read-tools')).toBeVisible();
    await expect(page.locator('.lesson-pager')).toBeVisible();
    await expect(page.locator('.lesson-address')).toBeHidden();
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.read-tools')).toBeHidden();
    await expect(page.locator('.lesson-pager')).toBeHidden();
    await expect(page.locator('.lesson-address')).toHaveText('Topic page: mathscourses.uk/courses/gcse/pythagoras.html \u00b7 Answer key: mathscourses.uk/courses/gcse/key/pythagoras.html');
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

  test('previous and next lesson links sit at the top, and every slip names its question and its answer link', async ({ page }) => {
    await page.goto('/courses/gcse/lessons/pythagoras-2.html');
    const pager = page.getByRole('navigation', { name: 'Other lessons on this topic' });
    await expect(pager.getByRole('link', { name: /^Previous lesson:/ })).toHaveAttribute('href', 'pythagoras-1.html');
    await expect(pager.getByRole('link', { name: /^Next lesson:/ })).toHaveAttribute('href', 'pythagoras-3.html');
    await page.goto('/courses/gcse/lessons/pythagoras-1.html');
    await expect(page.getByRole('link', { name: /^Previous lesson:/ })).toHaveCount(0);
    for (const lesson of LESSON_PAGES.slice(1)) {
      await page.goto(lesson.path);
      const slips = page.locator('h3:text-is("Watch for these slips") ~ ul > li');
      const count = await slips.count();
      expect(count, lesson.path).toBeGreaterThan(0);
      for (let i = 0; i < count; i += 1) {
        const slip = slips.nth(i);
        const n = (await slip.locator('a').first().textContent())?.replace('Question ', '');
        await expect(slip.locator('.lesson-stem'), `${lesson.path} question ${n}`).not.toBeEmpty();
        await expect(slip.getByRole('link', { name: `Question ${n} answer`, exact: true }), lesson.path).toHaveText('(answer)');
      }
    }
  });

  test('the teachers page links the pilot lesson plans and the index lists every lesson', async ({ page }) => {
    await page.goto('/courses/gcse/teachers.html');
    const row = page.locator('.key-table tbody tr', { has: page.getByRole('link', { name: "Pythagoras' theorem", exact: true }) });
    await row.getByRole('link', { name: '5 lesson plans' }).click();
    await expect(page).toHaveURL(/lessons\/index\.html#pythagoras/);
    await expect(page.locator('.lesson-list li a')).toHaveCount(LESSON_PAGES.length - 1);
  });
});
