import AxeBuilder from '@axe-core/playwright';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { ALL_PAGES, PAGES_FREE_TO_LINK_TO_COURSES } from './support/pages';
import { FURTHER_PAGES, FURTHER_TOPICS, FURTHER_TOPIC_DATA } from './support/further-pages';

// The Further Pure book is public (docs/further-pure-engine-design.md; decision, 9 Dec 2026: indexed, like the GCSE and
// A-level books): its home page is in the sitemap, its teacher answer keys stay noindex, nothing is sent anywhere.
const PUBLIC = join(__dirname, '..', 'public');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function violations(page: import('@playwright/test').Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

// The owner's decision (6 Dec 2026): Further Pure is linked, once each, from the Courses page and the A-level home page,
// as far as it is written. Decision (9 Dec 2026): it is indexed, and its home page is in the sitemap.
test.describe('the Further Pure book is public: linked from the home, Courses and A-level pages only, indexed, answer keys stay noindex', () => {
  test('only the home page, the Courses page and the A-level home page link to it, once each, to its home page; the sitemap lists its home page but no answer key', { tag: '@site-links' }, async ({ page }) => {
    const toBook = 'a[href*="further-pure"]';
    const linkedFrom: Record<string, string> = { '/index.html': 'courses/further-pure/', '/courses/': 'further-pure/', '/courses/a-level/': '../further-pure/' };
    for (const sitePage of [...ALL_PAGES, { path: '/courses/' }, { path: '/courses/a-level/' }, { path: '/courses/further-statistics/' }, { path: '/courses/further-mechanics/' }, { path: '/404.html' }]) {
      if (PAGES_FREE_TO_LINK_TO_COURSES.includes(sitePage.path)) continue;
      await page.goto(sitePage.path);
      const expected = linkedFrom[sitePage.path];
      await expect(page.locator(toBook), `${sitePage.path} links to the Further Pure book`).toHaveCount(expected ? 1 : 0);
      if (expected) await expect(page.locator(toBook)).toHaveAttribute('href', expected);
    }
    const sitemap = readFileSync(join(PUBLIC, 'sitemap.xml'), 'utf8');
    expect(sitemap).toContain('<loc>https://mathscourses.uk/courses/further-pure/</loc>');
    expect(sitemap, 'no answer key in the sitemap').not.toMatch(/further-pure\/key\//);
    expect(readFileSync(join(PUBLIC, 'robots.txt'), 'utf8'), 'robots.txt does not block the book').not.toMatch(/Disallow:\s*\/courses/i);
  });

  test('the teacher answer keys stay noindex', async ({ page }) => {
    for (const topic of FURTHER_TOPICS) {
      await page.goto(topic.path.replace('/further-pure/', '/further-pure/key/'));
      await expect(page.locator('meta[name="robots"]'), topic.path).toHaveAttribute('content', /noindex/);
      await expect(page, topic.path).not.toHaveTitle(/pilot|preview/i);
    }
  });

  for (const bookPage of FURTHER_PAGES) {
    test(`${bookPage.path} can be indexed, has its own title and heading, and no nav item is highlighted`, async ({ page }) => {
      await page.goto(bookPage.path);
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      await expect(page).not.toHaveTitle(/pilot|preview/i);
      await expect(page).toHaveTitle(new RegExp(bookPage.titleContains));
      await expect(page.locator('h1')).toHaveText(bookPage.heading);
      await expect(page.locator('nav.mainnav a[aria-current="page"]')).toHaveCount(0);
      await expect(page.locator('main.book')).toHaveAttribute('data-book-id', 'further');
      await expect(page.locator('main.book')).toHaveAttribute('data-audio', 'off');
    });
  }
});

test.describe('the Further Pure book sends nothing anywhere', () => {
  test('no page asks another website for anything, and none has a voice control', async ({ page }) => {
    for (const bookPage of FURTHER_PAGES) {
      const outside: string[] = [];
      page.on('request', (req) => { if (!req.url().startsWith('http://localhost') && !req.url().startsWith('data:')) outside.push(req.url()); });
      await page.goto(bookPage.path);
      await expect(page.locator('.listen, button[aria-label*="Listen" i]'), bookPage.path).toHaveCount(0);
      await page.getByText('Reading options').first().click();
      await expect(page.locator('.read-tools')).not.toContainText(/listen|voice|speed/i);
      expect(outside, `${bookPage.path} asked another website for something`).toEqual([]);
      page.removeAllListeners('request');
    }
  });

  test('progress would be kept under its own key (mc-further-v1), never the GCSE or A-level ones', async ({ page }) => {
    await page.goto('/courses/further-pure/');
    const keys = await page.evaluate(() => Object.keys(window.localStorage));
    expect(keys.filter((k) => /^mc-(gcse|a-level|ks2|ks3)/.test(k))).toEqual([]);
    const source = readFileSync(join(PUBLIC, 'js', 'book.mjs'), 'utf8');
    expect(source).toContain('`mc-${BOOK_ID}-v1`');
  });

  test('no page has the feedback form or rating, and the Worker\'s page list does not know the book', async ({ page }) => {
    for (const bookPage of FURTHER_PAGES) {
      await page.goto(bookPage.path);
      await expect(page.locator('[data-page-feedback]'), bookPage.path).toHaveCount(0);
    }
    const pageList = readFileSync(join(__dirname, '..', 'worker', 'generated', 'page-list.json'), 'utf8');
    expect(pageList).not.toContain('/courses/further-pure/');
  });

  test('there are no recorded audio clips for the book, and no page points at any', async () => {
    expect(readdirSync(join(PUBLIC, 'audio')).filter((f) => /further/i.test(f))).toEqual([]);
    for (const file of readdirSync(join(PUBLIC, 'courses', 'further-pure')).filter((f) => f.endsWith('.html'))) {
      expect(readFileSync(join(PUBLIC, 'courses', 'further-pure', file), 'utf8'), file).not.toMatch(/data-say|\.ogg|audio\/book/);
    }
  });
});

test.describe('the Further Pure hub', () => {
  test('lists every topic in three parts, with a pyramid node for each, and says honestly that none is ready yet', async ({ page }) => {
    await page.goto('/courses/further-pure/');
    await expect(page.locator('.year-list').nth(0).locator('li')).toHaveCount(FURTHER_TOPIC_DATA.filter((t) => t.part === 1).length);
    await expect(page.locator('.year-list').nth(1).locator('li')).toHaveCount(FURTHER_TOPIC_DATA.filter((t) => t.part === 2).length);
    await expect(page.locator('.year-list').nth(2).locator('li')).toHaveCount(FURTHER_TOPIC_DATA.filter((t) => t.part === 3).length);
    await expect(page.locator('.pyr-node')).toHaveCount(FURTHER_TOPIC_DATA.length);
    // A topic is a link only when its page exists, and every other one says so.
    await expect(page.locator('.year-list li a')).toHaveCount(FURTHER_TOPICS.length);
    await expect(page.locator('.year-list li .soon')).toHaveCount(FURTHER_TOPIC_DATA.length - FURTHER_TOPICS.length);
    if (FURTHER_TOPICS.length === 0) await expect(page.locator('.hero')).toContainText('no topic has been written yet');
    else {
      await expect(page.locator('.hero')).not.toContainText(/no topic has been written|nothing to read/);
      await expect(page.locator('meta[name="description"]')).not.toHaveAttribute('content', /no topics are ready/);
    }
  });

  test('the pyramid names the A-level topics a topic builds on, and the legend names every strand', async ({ page }) => {
    await page.goto('/courses/further-pure/');
    await expect(page.locator('.pyr-node:has(.node-title:text-is("Complex numbers"))')).toContainText('builds on A-level Quadratics');
    await expect(page.locator('ul.legend li')).toHaveCount(10);
  });

  test('the part links jump to their sections', async ({ page }) => {
    await page.goto('/courses/further-pure/');
    for (const [name, id] of [['See the Part 1 topics', 'part-1'], ['Part 2', 'part-2'], ['Part 3', 'part-3'], ['Open the map', 'pyramid']]) {
      await expect(page.getByRole('link', { name, exact: true })).toHaveAttribute('href', `#${id}`);
      await expect(page.locator(`section#${id}`)).toHaveCount(1);
    }
  });

  test('the search index covers the hub and has no entry for a topic that is not live', async () => {
    const index: { u: string }[] = JSON.parse(readFileSync(join(PUBLIC, 'courses', 'further-pure', 'search-index.json'), 'utf8'));
    expect(index.some((entry) => entry.u === 'index.html')).toBe(true);
    for (const topic of FURTHER_TOPIC_DATA) {
      const isLive = existsSync(join(__dirname, '..', 'src', 'pages', 'courses', 'further-pure', `${topic.id}.html`));
      expect(index.some((entry) => entry.u.startsWith(`${topic.id}.html`)), topic.id).toBe(isLive);
    }
  });
});

test.describe('the Further Pure pages are accessible and fit a phone', () => {
  for (const bookPage of FURTHER_PAGES) {
    test(`${bookPage.path} has no axe violations, light and dark, at 320px wide, and does not scroll sideways`, async ({ page }) => {
      test.setTimeout(60_000);
      await page.setViewportSize({ width: 320, height: 640 });
      for (const scheme of ['light', 'dark'] as const) {
        await page.emulateMedia({ colorScheme: scheme });
        await page.goto(bookPage.path);
        expect(await violations(page), `${bookPage.path} ${scheme}`).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth), `${scheme}: no sideways scroll`).toBeLessThanOrEqual(320);
      }
    });
  }
});
