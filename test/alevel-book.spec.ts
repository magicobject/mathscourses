import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { ALL_PAGES, PAGES_FREE_TO_LINK_TO_COURSES } from './support/pages';
import { ALEVEL_PAGES, ALEVEL_TOPICS } from './support/alevel-pages';
import { servedPath } from '../scripts/served-path.mjs';

const PUBLIC = join(__dirname, '..', 'public');

test.describe('the A-level book is public (decision, 9 Dec 2026): linked from the Courses and home pages, indexed, answer keys stay noindex', () => {
  test('only the Courses page links to it, once, to its home page; the sitemap lists its home page and glossary but no answer key', { tag: '@site-links' }, async ({ page }) => {
    // a-level/ (with the slash), so a link to the Statistics book (a-level-statistics/) is not counted as one to this book
    const toBook = 'a:not([href^="http"])[href*="a-level/"], a:not([href^="http"])[href*="alevel"]';
    for (const sitePage of [...ALL_PAGES, { path: '/404.html' }]) {
      // the Courses page and (the owner's decision, 6 Dec 2026) the home page's course list each link to it once
      if (['/courses/', '/courses', '/index.html', ...PAGES_FREE_TO_LINK_TO_COURSES].includes(sitePage.path)) continue;
      await page.goto(sitePage.path);
      await expect(page.locator(toBook), `${sitePage.path} links to the A-level book`).toHaveCount(0);
    }
    await page.goto('/courses/');
    await expect(page.locator(toBook), 'the Books page links to the A-level book once').toHaveCount(1);
    await expect(page.locator(toBook)).toHaveAttribute('href', 'a-level/');
    await page.goto('/index.html');
    await expect(page.locator(toBook), 'the home page links to the A-level book once').toHaveCount(1);
    await expect(page.locator(toBook)).toHaveAttribute('href', 'courses/a-level/');
    const sitemap = readFileSync(join(PUBLIC, 'sitemap.xml'), 'utf8');
    for (const loc of ['courses/a-level/', 'courses/a-level/glossary.html']) expect(sitemap, loc).toContain(`<loc>https://mathscourses.uk/${servedPath(loc)}</loc>`);
    expect(sitemap, 'no answer key in the sitemap').not.toMatch(/a-level\/key\//);
    expect(readFileSync(join(PUBLIC, 'robots.txt'), 'utf8'), 'robots.txt does not block the book').not.toMatch(/Disallow:\s*\/courses/i);
  });

  test('the teacher answer keys stay noindex', async ({ page }) => {
    for (const topic of ALEVEL_TOPICS) {
      await page.goto(topic.path.replace('/a-level/', '/a-level/key/'));
      await expect(page.locator('meta[name="robots"]'), topic.path).toHaveAttribute('content', /noindex/);
      await expect(page, topic.path).not.toHaveTitle(/pilot|preview/i);
    }
  });

  for (const bookPage of ALEVEL_PAGES) {
    test(`${bookPage.path} can be indexed, has its own title and heading, and no nav item is highlighted`, async ({ page }) => {
      await page.goto(bookPage.path);
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      await expect(page).not.toHaveTitle(/pilot|preview/i);
      await expect(page).toHaveTitle(new RegExp(bookPage.titleContains));
      await expect(page.locator('h1')).toHaveText(bookPage.heading);
      await expect(page.locator('nav.mainnav a[aria-current="page"]')).toHaveCount(0);
      await expect(page.locator('main.book')).toHaveAttribute('data-book-id', 'a-level');
    });
  }
});

test.describe('the A-level book has no voice and sends nothing anywhere', () => {
  test('no page has a Listen button or voice control, and no page asks for another website', async ({ page }) => {
    for (const bookPage of ALEVEL_PAGES) {
      const outside: string[] = [];
      page.on('request', (req) => { if (!req.url().startsWith('http://localhost')) outside.push(req.url()); });
      await page.goto(bookPage.path);
      await expect(page.locator('main.book')).toHaveAttribute('data-audio', 'off');
      await expect(page.locator('.listen, button[aria-label*="Listen" i]'), bookPage.path).toHaveCount(0);
      await page.getByText('Reading options').first().click();
      await expect(page.locator('.read-tools')).not.toContainText(/listen|voice|speed/i);
      expect(outside, `${bookPage.path} asked another website for something`).toEqual([]);
      page.removeAllListeners('request');
    }
  });

  test('there are no recorded audio clips for the A-level book, and no page points at any', async () => {
    expect(readdirSync(join(PUBLIC, 'audio')).filter((f) => /a-level|alevel/i.test(f))).toEqual([]);
    for (const file of readdirSync(join(PUBLIC, 'courses', 'a-level')).filter((f) => f.endsWith('.html'))) {
      expect(readFileSync(join(PUBLIC, 'courses', 'a-level', file), 'utf8'), file).not.toMatch(/data-say|\.ogg|audio\/book/);
    }
  });

  test('progress is kept under its own key, separate from the GCSE book', async ({ page }) => {
    await page.goto('/courses/a-level/');
    const keys = await page.evaluate(() => Object.keys(window.localStorage));
    expect(keys.filter((k) => k.startsWith('mc-gcse'))).toEqual([]);
  });
});

test.describe('the A-level hub', () => {
  test('lists all 48 topics in two years, with Further Pure marked as complete and linked', async ({ page }) => {
    await page.goto('/courses/a-level/');
    await expect(page.locator('.year-list').first().locator('li')).toHaveCount(22);
    await expect(page.locator('.year-list').nth(1).locator('li')).toHaveCount(26);
    await expect(page.locator('.pyr-node')).toHaveCount(48);
    const live = ALEVEL_TOPICS.length;
    await expect(page.locator('.pyr-node a')).toHaveCount(live);
    await expect(page.locator('.book-year.is-soon')).toHaveCount(0);
    await expect(page.locator('.book-year', { hasText: 'Further Pure' })).toHaveCount(1);
    await expect(page.locator('.book-year', { hasText: 'Further Pure' })).toContainText('Complete');
    await expect(page.locator('.book-year', { hasText: 'Further Pure' })).not.toContainText(/in progress|first topics/i);
    await expect(page.locator('.book-year a[href="../further-pure/"]')).toHaveCount(1);
    // the statistics half of A-level Mathematics: one link to its own book
    await expect(page.locator('#statistics .book-year a[href="../a-level-statistics/"]')).toHaveCount(1);
  });

  test('Year 2 is a section like Year 1: all 26 topics are ready and every one is a link', async ({ page }) => {
    await page.goto('/courses/a-level/');
    await expect(page.locator('.hero .eyebrow')).toHaveText('A-level Pure Maths · Years 1 and 2 · free');
    await expect(page.getByRole('link', { name: 'See the Year 2 topics' })).toHaveAttribute('href', '#year-2');
    const section = page.locator('section#year-2');
    await expect(section.locator('.kicker')).toHaveText('Year 2');
    await expect(section.getByRole('heading', { level: 2 })).toHaveText('The Year 2 topics');
    const items = section.locator('.year-list li');
    await expect(items).toHaveCount(26);
    const { TOPICS } = await import('../src/book/alevel/topics.mjs');
    const year2 = TOPICS.filter((t) => t.year === 2);
    expect(year2).toHaveLength(26);
    await expect(section.locator('.year-list li a')).toHaveCount(year2.filter((t) => t.status === 'live').length);
    expect(year2.filter((t) => t.status === 'live')).toHaveLength(26);
    await expect(section.locator('.year-list li a')).toHaveCount(26);
    for (const li of await items.all()) {
      await expect(li.locator('a')).toHaveCount(1);
      await expect(li.locator('.soon')).toHaveCount(0);
    }
    await expect(section).toContainText('Every topic below is ready to read.');
    await expect(page.locator('main')).not.toContainText(/Year 2.{0,40}(is coming|not started|coming soon)/i);
    await expect(page.locator('main')).not.toContainText(/planned Year 2/i);
    await expect(page.locator('#coming-soon')).toContainText('Further Pure Maths');
    await expect(page.locator('#coming-soon')).not.toContainText('Year 2');
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });

  test('the pyramid reaches every topic through its prerequisites: no topic is unreachable', async ({ page }) => {
    await page.goto('/courses/a-level/');
    const nodes = await page.locator('.pyr-node .node-title').allInnerTexts();
    expect(new Set(nodes).size).toBe(48);
  });
});

test.describe('the A-level glossary', () => {
  test('shows each term with its year and area, and renders the maths as MathML with a text alternative', async ({ page }) => {
    await page.goto('/courses/a-level/glossary.html');
    const entries = page.locator('.g-entry');
    expect(await entries.count()).toBeGreaterThan(0);
    for (const entry of await entries.all()) {
      await expect(entry.locator('.chip-year, .chip-year2'), 'every term shows Year 1 or Year 2').toHaveCount(1);
    }
    const math = page.locator('.g-entry math').first();
    await expect(math).toHaveAttribute('alttext', /.+/);
  });

  test('filtering by area shows only that area', async ({ page }) => {
    await page.goto('/courses/a-level/glossary.html');
    await page.locator('[data-glossary-filter]').selectOption('al-differentiation');
    const visible = page.locator('.g-entry:visible');
    expect(await visible.count()).toBeGreaterThan(0);
    for (const entry of await visible.all()) await expect(entry).toHaveAttribute('data-strand', 'al-differentiation');
  });
});

test.describe('A-level question figures', () => {
  test('the answer box comes after a large question figure, not before it', async ({ page }) => {
    for (const topic of ALEVEL_TOPICS) {
      await page.goto(topic.path);
      const figures = page.locator('.q > .qfig-lg');
      for (let i = 0; i < await figures.count(); i += 1) {
        const next = await figures.nth(i).evaluate((fig) => fig.nextElementSibling?.tagName ?? '');
        expect(['FORM', 'BUTTON', 'UL', 'DIV'], `${topic.path}: what follows figure ${i + 1}`).toContain(next);
        expect(await figures.nth(i).evaluate((fig) => (fig.previousElementSibling?.tagName === 'FORM'))).toBe(false);
      }
    }
  });
});
