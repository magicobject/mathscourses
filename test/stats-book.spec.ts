import AxeBuilder from '@axe-core/playwright';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { ALL_PAGES } from './support/pages';
import { STATS_BOOK_PATH, STATS_PAGES, STATS_TOPICS, STATS_TOPIC_DATA } from './support/stats-pages';

// The A-level Statistics book (docs/alevel-statistics-engine-design.md, section 6). Until its topics are written it is
// linked from nowhere and is not in the sitemap (decision, 12 Dec 2026: the links come last). Its pages are indexable
// like the other books', its teacher answer keys are noindex, and nothing is sent anywhere.
const PUBLIC = join(__dirname, '..', 'public');
const BOOK_FOLDER = join(PUBLIC, 'courses', 'a-level-statistics');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function violations(page: import('@playwright/test').Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

test.describe('the Statistics book is not linked yet, its pages can be indexed and its answer keys stay noindex', () => {
  test('no page on the site links to it, and the sitemap does not list it', async ({ page }) => {
    const otherHubs = ['/courses/', '/courses/gcse/', '/courses/a-level/', '/courses/further-pure/', '/courses/ks2/', '/courses/ks3/', '/404.html'];
    for (const path of [...ALL_PAGES.map((p) => p.path), ...otherHubs]) {
      await page.goto(path);
      await expect(page.locator('a[href*="a-level-statistics"]'), `${path} links to the Statistics book`).toHaveCount(0);
    }
    expect(readFileSync(join(PUBLIC, 'sitemap.xml'), 'utf8')).not.toContain('a-level-statistics');
  });

  test('the teacher answer keys stay noindex', async ({ page }) => {
    for (const topic of STATS_TOPICS) {
      await page.goto(topic.path.replace(STATS_BOOK_PATH, `${STATS_BOOK_PATH}key/`));
      await expect(page.locator('meta[name="robots"]'), topic.path).toHaveAttribute('content', /noindex/);
    }
  });

  for (const bookPage of STATS_PAGES) {
    test(`${bookPage.path} can be indexed, has its own title and heading, and no nav item is highlighted`, async ({ page }) => {
      await page.goto(bookPage.path);
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      await expect(page).not.toHaveTitle(/pilot|preview/i);
      await expect(page).toHaveTitle(new RegExp(bookPage.titleContains));
      await expect(page.locator('h1')).toHaveText(bookPage.heading);
      await expect(page.locator('nav.mainnav a[aria-current="page"]')).toHaveCount(0);
      await expect(page.locator('main.book')).toHaveAttribute('data-book-id', 'stats');
      await expect(page.locator('main.book')).toHaveAttribute('data-audio', 'off');
    });
  }
});

test.describe('the Statistics book sends nothing anywhere', () => {
  test('no page asks another website for anything, and none has a voice control', async ({ page }) => {
    for (const bookPage of STATS_PAGES) {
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

  test('progress would be kept under its own key (mc-stats-v1), never another book\'s', async ({ page }) => {
    await page.goto(STATS_BOOK_PATH);
    const keys = await page.evaluate(() => Object.keys(window.localStorage));
    expect(keys.filter((k) => /^mc-(gcse|a-level|further|ks2|ks3)/.test(k))).toEqual([]);
    const source = readFileSync(join(PUBLIC, 'js', 'book.mjs'), 'utf8');
    expect(source).toContain('`mc-${BOOK_ID}-v1`');
  });

  test('no page has the feedback form or rating, and the Worker\'s page list does not know the book', async ({ page }) => {
    for (const bookPage of STATS_PAGES) {
      await page.goto(bookPage.path);
      await expect(page.locator('[data-page-feedback]'), bookPage.path).toHaveCount(0);
    }
    const pageList = readFileSync(join(__dirname, '..', 'worker', 'generated', 'page-list.json'), 'utf8');
    expect(pageList).not.toContain('a-level-statistics');
  });

  test('no page points at a recording, and no course content links to another website', async () => {
    expect(readdirSync(join(PUBLIC, 'audio')).filter((f) => /stat/i.test(f))).toEqual([]);
    const htmlFiles = readdirSync(BOOK_FOLDER, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.html'));
    expect(htmlFiles.length).toBeGreaterThan(0);
    for (const file of htmlFiles) {
      const html = readFileSync(join(BOOK_FOLDER, file), 'utf8');
      expect(html, file).not.toMatch(/data-say|\.ogg|audio\/book/);
      const main = /<main[\s\S]*<\/main>/.exec(html)?.[0] ?? '';
      expect(main, `${file} has a main element`).not.toBe('');
      const outsideLinks = [...main.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)].map((m) => m[1]).filter((href) => /^(https?:)?\/\//i.test(href));
      expect(outsideLinks, `${file} links to another website`).toEqual([]);
    }
  });

  test('the book folder holds only its pages and its search index', async () => {
    const files = readdirSync(BOOK_FOLDER, { recursive: true, encoding: 'utf8' }).filter((f) => /\.[a-z]+$/.test(f));
    expect(files.filter((f) => !f.endsWith('.html') && f !== 'search-index.json')).toEqual([]);
  });
});

test.describe('the Statistics hub', () => {
  test('lists every topic in two parts, with a pyramid node for each, and says honestly how many are ready', async ({ page }) => {
    await page.goto(STATS_BOOK_PATH);
    await expect(page.locator('.year-list')).toHaveCount(2);
    await expect(page.locator('.year-list').nth(0).locator('li')).toHaveCount(STATS_TOPIC_DATA.filter((t) => t.part === 1).length);
    await expect(page.locator('.year-list').nth(1).locator('li')).toHaveCount(STATS_TOPIC_DATA.filter((t) => t.part === 2).length);
    await expect(page.locator('.pyr-node')).toHaveCount(STATS_TOPIC_DATA.length);
    // A topic is a link only when its page exists, and every other one says so.
    await expect(page.locator('.year-list li a')).toHaveCount(STATS_TOPICS.length);
    await expect(page.locator('.year-list li .soon')).toHaveCount(STATS_TOPIC_DATA.length - STATS_TOPICS.length);
    if (STATS_TOPICS.length === 0) await expect(page.locator('.hero')).toContainText('no topic has been written yet');
    else await expect(page.locator('.hero')).not.toContainText(/no topic has been written|nothing to read/);
  });

  test('the pyramid names the GCSE and A-level topics a topic builds on, and the legend names every strand', async ({ page }) => {
    await page.goto(STATS_BOOK_PATH);
    await expect(page.locator('.pyr-node:has(.node-title:text-is("Populations and samples"))')).toContainText('builds on GCSE Averages and spread');
    await expect(page.locator('.pyr-node:has(.node-title:text-is("Scatter diagrams and correlation"))')).toContainText('A-level Straight lines');
    await expect(page.locator('ul.legend li')).toHaveCount(4);
    await expect(page.locator('ul.legend')).toContainText(/Data[\s\S]*Probability[\s\S]*Distributions[\s\S]*Hypothesis tests/i);
  });

  test('the part links jump to their sections', async ({ page }) => {
    await page.goto(STATS_BOOK_PATH);
    for (const [name, id] of [['See the Part 1 topics', 'part-1'], ['Part 2', 'part-2'], ['Open the pyramid', 'pyramid']]) {
      await expect(page.getByRole('link', { name, exact: true })).toHaveAttribute('href', `#${id}`);
      await expect(page.locator(`section#${id}`)).toHaveCount(1);
    }
  });

  test('the search index covers the hub and has no entry for a topic that is not live', async () => {
    const index: { u: string }[] = JSON.parse(readFileSync(join(BOOK_FOLDER, 'search-index.json'), 'utf8'));
    expect(index.some((entry) => entry.u === 'index.html')).toBe(true);
    for (const topic of STATS_TOPIC_DATA) {
      const isLive = existsSync(join(__dirname, '..', 'src', 'pages', 'courses', 'a-level-statistics', `${topic.id}.html`));
      expect(index.some((entry) => entry.u.startsWith(`${topic.id}.html`)), topic.id).toBe(isLive);
    }
  });
});

test.describe('the Statistics pages are well formed', () => {
  // Here rather than in book.spec.ts's crawl, so a change to this book alone (test scope "stats") still runs it.
  test('every internal link and every #anchor on the book pages resolves', async ({ page, request }) => {
    const checked = new Set<string>();
    for (const bookPage of STATS_PAGES) {
      await page.goto(bookPage.path);
      const inMain = await page.$$eval('main a[href]', (anchors) => anchors.map((a) => (a as HTMLAnchorElement).href));
      for (const href of inMain) expect(new URL(href).hostname, `${bookPage.path}: the course never links to another website (${href})`).toBe('localhost');
      const hrefs = await page.$$eval('a[href]', (anchors) => anchors.map((a) => (a as HTMLAnchorElement).href));
      for (const href of hrefs) {
        const url = new URL(href);
        if (url.hostname !== 'localhost') continue; // the site footer's own links are checked by the sitewide specs
        const key = url.pathname + url.hash;
        if (checked.has(key)) continue;
        checked.add(key);
        const response = await request.get(url.pathname);
        expect(response.status(), `${bookPage.path} -> ${key}`).toBe(200);
        if (url.hash.length > 1) expect(await response.text(), `${bookPage.path} -> ${key} (no such id)`).toContain(`id="${url.hash.slice(1)}"`);
      }
    }
  });

  test('headings never skip a level, and no page has a console error', async ({ page }) => {
    const problems: string[] = [];
    page.on('pageerror', (e) => problems.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
    for (const bookPage of STATS_PAGES) {
      await page.goto(bookPage.path);
      const levels = await page.$$eval('main h1,main h2,main h3,main h4,main h5,main h6', (hs) => hs.map((h) => Number(h.tagName[1])));
      expect(levels[0], `${bookPage.path} starts at h1`).toBe(1);
      levels.forEach((level, i) => {
        if (i > 0) expect(level - levels[i - 1], `${bookPage.path}: heading ${i + 1}`).toBeLessThanOrEqual(1);
      });
    }
    expect(problems).toEqual([]);
  });
});

test.describe('the Statistics pages are accessible and fit a phone', () => {
  for (const bookPage of STATS_PAGES) {
    test(`${bookPage.path} has no axe violations, light and dark, at 320px wide, and does not scroll sideways`, async ({ page }) => {
      test.setTimeout(120_000);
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
