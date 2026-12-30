import AxeBuilder from '@axe-core/playwright';
import { servedHref } from '../scripts/clean-links.mjs';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { ALL_PAGES, PAGES_FREE_TO_LINK_TO_COURSES } from './support/pages';
import { STATS_BOOK_PATH, STATS_PAGES, STATS_TOPICS, STATS_TOPIC_DATA } from './support/stats-pages';

// The A-level Statistics book (docs/alevel-statistics-engine-design.md, section 6). Its links came last (decision, 12 Dec
// 2026), as Further Pure's did: the home page, the Courses page and the A-level Pure home page link to it once each, and
// its hub and data page are in the sitemap. Its pages are indexable like the other books', its teacher answer keys are
// noindex and out of the sitemap, and nothing is sent anywhere.
const PUBLIC = join(__dirname, '..', 'public');
const BOOK_FOLDER = join(PUBLIC, 'courses', 'a-level-statistics');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function violations(page: import('@playwright/test').Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

test.describe('the Statistics book is public: linked from the home, Courses and A-level Pure pages only, indexed, answer keys stay noindex', () => {
  test('only the home page, the Courses page and the A-level Pure home page link to it, once each, to its hub; the sitemap lists its hub, data page and glossary but no answer key', { tag: '@site-links' }, async ({ page }) => {
    const toBook = 'a[href*="a-level-statistics"]';
    const linkedFrom: Record<string, string> = { '/index.html': 'courses/a-level-statistics/', '/courses/': 'a-level-statistics/', '/courses/a-level/': '../a-level-statistics/' };
    const otherHubs = ['/courses/', '/courses/gcse/', '/courses/a-level/', '/courses/further-pure/', '/courses/further-statistics/', '/courses/further-mechanics/', '/courses/ks2/', '/courses/ks3/', '/404.html'];
    for (const path of [...ALL_PAGES.map((p) => p.path), ...otherHubs]) {
      if (PAGES_FREE_TO_LINK_TO_COURSES.includes(path)) continue;
      await page.goto(path);
      const expected = linkedFrom[path];
      await expect(page.locator(toBook), `${path} links to the Statistics book`).toHaveCount(expected ? 1 : 0);
      if (expected) await expect(page.locator(toBook)).toHaveAttribute('href', expected);
    }
    await page.goto('/courses/');
    const card = page.locator('.card', { hasText: 'A-level Statistics, Years 1 and 2' });
    await expect(card.getByRole('link')).toHaveCount(1);
    await expect(card.getByRole('link', { name: /Open the Statistics topics/ })).toHaveAttribute('href', 'a-level-statistics/');
    await card.getByRole('link').click();
    await expect(page).toHaveURL(/\/courses\/a-level-statistics\/$/);
    const sitemap = readFileSync(join(PUBLIC, 'sitemap.xml'), 'utf8');
    expect(sitemap).toContain('<loc>https://mathscourses.uk/courses/a-level-statistics/</loc>');
    expect(sitemap).toContain('<loc>https://mathscourses.uk/courses/a-level-statistics/data-set</loc>');
    const listed = [...sitemap.matchAll(/<loc>([^<]*a-level-statistics[^<]*)<\/loc>/g)].map((found) => found[1]);
    expect(listed, 'only the hub pages, like the other books: no topic page and no answer key').toEqual([
      'https://mathscourses.uk/courses/a-level-statistics/', 'https://mathscourses.uk/courses/a-level-statistics/data-set', 'https://mathscourses.uk/courses/a-level-statistics/glossary',
    ]);
    expect(readFileSync(join(PUBLIC, 'robots.txt'), 'utf8'), 'robots.txt does not block the book').not.toMatch(/Disallow:\s*\/courses/i);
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

  test('the book folder holds only its pages, its search index and the two data files', async () => {
    const files = readdirSync(BOOK_FOLDER, { recursive: true, encoding: 'utf8' }).filter((f) => /\.[a-z]+$/.test(f));
    expect(files.filter((f) => !f.endsWith('.html') && f !== 'search-index.json').sort()).toEqual(['met-office-stations-raw-v1.csv', 'met-office-stations-v1.csv']);
  });
});

test.describe('the Statistics hub', () => {
  test('lists every topic in its year, with a pyramid node for each, and its hero says what the course is', async ({ page }) => {
    await page.goto(STATS_BOOK_PATH);
    await expect(page.locator('.year-list')).toHaveCount(2);
    await expect(page.locator('.year-list').nth(0)).toHaveAttribute('aria-label', 'Year 1 topics');
    await expect(page.locator('.year-list').nth(1)).toHaveAttribute('aria-label', 'Year 2 topics');
    await expect(page.locator('.year-list').nth(0).locator('li')).toHaveCount(STATS_TOPIC_DATA.filter((t) => t.part === 1).length);
    await expect(page.locator('.year-list').nth(1).locator('li')).toHaveCount(STATS_TOPIC_DATA.filter((t) => t.part === 2).length);
    await expect(page.locator('.pyr-node')).toHaveCount(STATS_TOPIC_DATA.length);
    // A topic is a link only when its page exists, and every other one says so.
    await expect(page.locator('.year-list li a')).toHaveCount(STATS_TOPICS.length);
    await expect(page.locator('.year-list li .soon')).toHaveCount(STATS_TOPIC_DATA.length - STATS_TOPICS.length);
    // The hero's wording is true whatever number of topics is live: it never states a count, and the course is no longer
    // described as being written.
    await expect(page.locator('.hero .eyebrow')).toHaveText('A-level Statistics \u00b7 Years 1 and 2 \u00b7 Free');
    await expect(page.locator('.hero')).not.toContainText(/being written|coming soon|once it is ready/);
    await expect(page.locator('#part-1 .section-head')).toContainText('each page says which, and links to them');
    await expect(page.locator('.hero')).not.toContainText(/no topic has been written|nothing to read|\b(?:one|two|three|four|five|six|\d+) topics? (?:is|are) ready/);
  });

  test('the pyramid names the GCSE and A-level topics a topic builds on, and the legend names every strand', async ({ page }) => {
    await page.goto(STATS_BOOK_PATH);
    await expect(page.locator('.pyr-node:has(.node-title:text-is("Populations and samples"))')).toContainText('builds on GCSE Averages and spread');
    await expect(page.locator('.pyr-node:has(.node-title:text-is("Scatter diagrams and correlation"))')).toContainText('A-level Straight lines');
    await expect(page.locator('ul.legend li')).toHaveCount(4);
    await expect(page.locator('ul.legend')).toContainText(/Data[\s\S]*Probability[\s\S]*Distributions[\s\S]*Hypothesis tests/i);
  });

  test('the hero buttons jump to the route, the Year 1 and Year 2 topics and the pyramid, and open the practice data set', async ({ page }) => {
    await page.goto(STATS_BOOK_PATH);
    for (const [name, id] of [['See the route', 'route'], ['See the Year 1 topics', 'part-1'], ['See the Year 2 topics', 'part-2'], ['Open the map', 'pyramid']]) {
      await expect(page.locator('.hero-actions').getByRole('link', { name, exact: true })).toHaveAttribute('href', `#${id}`);
      await expect(page.locator(`section#${id}`)).toHaveCount(1);
    }
    await page.locator('.hero-actions').getByRole('link', { name: 'Practice data set', exact: true }).click();
    await expect(page).toHaveURL(/\/courses\/a-level-statistics\/data-set(\.html)?$/);
    await page.getByRole('link', { name: 'Back to A-level Statistics', exact: true }).click();
    await expect(page).toHaveURL(/\/courses\/a-level-statistics\/(index\.html)?$/);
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

test.describe('the practice data set page', () => {
  const DATA_PAGE = `${STATS_BOOK_PATH}data-set.html`;

  test('offers both files from this site, byte for byte the committed files, with their sizes and row count', async ({ page, request }) => {
    await page.goto(DATA_PAGE);
    const links = page.locator('.data-downloads a[download]');
    await expect(links).toHaveCount(2);
    for (const [name, which] of [['met-office-stations-v1.csv', 'clean'], ['met-office-stations-raw-v1.csv', 'raw']]) {
      const link = page.locator(`.data-downloads a[href="${servedHref(`${name}`, () => true)}"]`);
      await expect(link).toHaveCount(1);
      const committed = readFileSync(join(__dirname, '..', 'src', 'book', 'stats', 'data-set', name));
      // a short link (what it is, its type and size), with the file name written after it
      await expect(link).toHaveText(`Download the ${which} file (CSV, ${Math.round(committed.length / 1024)} KB)`);
      expect(await link.locator('xpath=..').textContent()).toContain(`KB) ${name}`);
      const response = await request.get(`${STATS_BOOK_PATH}${name}`);
      expect(response.status(), name).toBe(200);
      expect(response.headers()['content-type'], name).toMatch(/^text\/csv/);
      expect(Buffer.compare(await response.body(), committed), `${name} is served unchanged`).toBe(0);
      await expect(link.locator('xpath=..')).toContainText(`${Math.round(committed.length / 1024)} KB`);
      await expect(link.locator('xpath=..')).toContainText('all 1080 rows');
    }
  });

  test('shows a sample in a labelled region a keyboard can scroll, and says how many rows the download has', async ({ page }) => {
    await page.goto(DATA_PAGE);
    const region = page.getByRole('region', { name: 'The 2020 rows of the data set' });
    await expect(region).toHaveAttribute('tabindex', '0');
    const table = region.locator('table');
    await expect(table.locator('caption')).toHaveText('Monthly weather in 2020 at Lerwick, Tiree and Oxford');
    await expect(table.locator('thead th[scope="col"]')).toHaveCount(10);
    await expect(table.locator('thead th').first()).toHaveCSS('position', 'sticky'); // the column names stay in view as it scrolls
    await expect(table.locator('tbody tr')).toHaveCount(36);
    await expect(page.locator('main')).toContainText('The download has all 1080 rows.');
  });

  test('a row header in a topic page\'s table does not stick to the top: only column headers do', async ({ page }) => {
    await page.goto('/courses/a-level-statistics/probability-laws.html');
    const rowHeader = page.locator('.data-table tbody th[scope="row"]').first();
    // it is the first column, so it stays at the left while the table scrolls sideways, but it scrolls up with its row
    await expect(rowHeader).toHaveCSS('top', 'auto');
    await expect(page.locator('.data-table thead th').first()).toHaveCSS('top', '0px');
  });

  test('credits the source and licence as plain text, with no link to another website', async ({ page }) => {
    await page.goto(DATA_PAGE);
    const credit = page.locator('section#credit');
    await expect(credit).toContainText('Contains public sector information licensed under the Open Government Licence v3.0. Source: Met Office.');
    await expect(credit).toContainText('https://www.metoffice.gov.uk/research/climate/maps-and-data/historic-station-data');
    await expect(credit).toContainText('https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/');
    await expect(credit).toContainText('Source: Met Office historic station data, retrieved 12 December 2026 from https://www.metoffice.gov.uk/');
    await expect(credit.locator('.address').first()).toHaveCSS('overflow-wrap', 'anywhere');
    await expect(credit.locator('a')).toHaveCount(0);
  });

  test('is in the search index as a page, and the data files are not', async () => {
    const index: { u: string }[] = JSON.parse(readFileSync(join(BOOK_FOLDER, 'search-index.json'), 'utf8'));
    expect(index.some((entry) => entry.u === 'data-set.html')).toBe(true);
    expect(index.some((entry) => entry.u.endsWith('.csv'))).toBe(false);
  });
});

test.describe('a table wider than its box (the Statistics book\'s scrolling tables)', () => {
  const HINT = 'Scroll sideways to see all columns';

  test('says so above it, but only while it is wider than its box', async ({ page }) => {
    for (const path of [`${STATS_BOOK_PATH}data-set.html`, `${STATS_BOOK_PATH}hypothesis-correlation.html`, `${STATS_BOOK_PATH}probability-laws.html`]) {
      for (const width of [1280, 320]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(path);
        const regions = await page.locator('.data-region').evaluateAll((nodes) => nodes
          .filter((region) => region.getClientRects().length > 0)
          .map((region) => {
            const hint = region.previousElementSibling;
            const isHint = hint?.classList.contains('scroll-hint') ?? false;
            return {
              label: region.getAttribute('aria-label'),
              isWider: region.scrollWidth > region.clientWidth + 1,
              hintShown: isHint && !(hint as HTMLElement).hidden && hint!.getClientRects().length > 0,
              hintText: isHint ? hint!.textContent : '',
            };
          }));
        expect(regions.length, path).toBeGreaterThan(0);
        for (const region of regions) {
          expect(region.hintShown, `${path} at ${width}px: ${region.label}`).toBe(region.isWider);
          if (region.isWider) expect(region.hintText).toBe(HINT);
        }
      }
    }
  });

  test('the hint appears when the window narrows', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${STATS_BOOK_PATH}hypothesis-correlation.html`);
    const hint = page.locator('.data-region:has(#critical-values)').locator('xpath=preceding-sibling::*[1]');
    await expect(hint).toHaveClass('scroll-hint');
    await expect(hint).toBeHidden();
    await page.setViewportSize({ width: 320, height: 640 });
    await expect(hint).toBeVisible();
    await expect(hint).toHaveText(HINT);
  });

  test('at 320px its caption wraps inside the box, its first column stays in view, and its text is smaller', async ({ page }) => {
    await page.goto(`${STATS_BOOK_PATH}data-set.html`);
    const wideTable = page.locator('.data-region table:not(.columns-table)').first();
    const fontAt1280 = await wideTable.locator('td').first().evaluate((cell) => parseFloat(getComputedStyle(cell).fontSize));
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(`${STATS_BOOK_PATH}data-set.html`);
    const region = page.locator('.data-region:has(table:not(.columns-table))').first();
    await region.scrollIntoViewIfNeeded();
    const before = await region.evaluate((box) => {
      const first = box.querySelector('tbody td, tbody th')!.getBoundingClientRect();
      return { left: first.left, regionLeft: box.getBoundingClientRect().left };
    });
    await region.evaluate((box) => { box.scrollLeft = 400; });
    const after = await region.evaluate((box) => {
      const caption = box.querySelector('caption')!.getBoundingClientRect();
      const first = box.querySelector('tbody td, tbody th')!.getBoundingClientRect();
      const header = box.querySelector('thead th')!.getBoundingClientRect();
      const frame = box.getBoundingClientRect();
      return { scrolled: box.scrollLeft, captionLeft: caption.left, captionRight: caption.right, firstLeft: first.left, headerLeft: header.left, left: frame.left, right: frame.right };
    });
    expect(after.scrolled).toBeGreaterThan(300);
    expect(after.firstLeft, 'the first column stays put').toBeCloseTo(before.left, 0);
    expect(after.headerLeft, 'and so does its header').toBeCloseTo(before.left, 0);
    expect(after.captionLeft, 'the caption stays in the box').toBeGreaterThanOrEqual(after.left - 1);
    expect(after.captionRight, 'and wraps inside it').toBeLessThanOrEqual(after.right + 1);
    const fontAt320 = await region.locator('td').first().evaluate((cell) => parseFloat(getComputedStyle(cell).fontSize));
    expect(fontAt320).toBeLessThan(fontAt1280);
  });

  test('the Top button gets out of the way of a table on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(`${STATS_BOOK_PATH}hypothesis-correlation.html`);
    const region = page.locator('.data-region:has(#critical-values)');
    await region.evaluate((box) => {
      // put the middle of the table where the button sits (150px up from the bottom on a phone)
      const middle = box.getBoundingClientRect().top + window.scrollY + box.getBoundingClientRect().height / 2;
      window.scrollTo({ top: Math.max(1300, middle - (window.innerHeight - 170)), behavior: 'instant' });
    });
    await expect(page.locator('.to-top')).toBeVisible();
    const overlaps = await page.evaluate(() => {
      const button = document.querySelector('.to-top')!.getBoundingClientRect();
      const box = document.querySelector('.data-region:has(#critical-values)')!.getBoundingClientRect();
      return box.top < button.bottom && box.bottom > button.top;
    });
    expect(overlaps, 'the scroll put the table behind the button').toBe(true);
    await expect(page.locator('.to-top')).toHaveClass(/top-fade/);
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

test.describe('the Statistics figures are drawn as built', () => {
  // A site-wide class (book.css's progress .bar, 160px by 12px) once overrode the figures' bar rectangles, so every
  // bar drew the same size. The width and height a rectangle is drawn with must be the ones the build gave it.
  for (const bookPage of STATS_PAGES) {
    test(`${bookPage.path}: every figure rectangle is drawn at the width and height it was built with`, async ({ page }) => {
      for (const width of [1280, 320]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(bookPage.path);
        const mismatches = await page.locator('svg.graph-svg rect[width][height]').evaluateAll((rects) => rects
          .map((rect) => {
            const drawn = getComputedStyle(rect);
            const built = [Number(rect.getAttribute('width')), Number(rect.getAttribute('height'))];
            return { cls: rect.getAttribute('class'), built, drawn: [parseFloat(drawn.width), parseFloat(drawn.height)] };
          })
          .filter(({ built, drawn }) => Math.abs(built[0] - drawn[0]) > 0.01 || Math.abs(built[1] - drawn[1]) > 0.01));
        expect(mismatches, `${bookPage.path} at ${width}px`).toEqual([]);
      }
    });
  }
});

test.describe('the Statistics figures keep their words readable', () => {
  // Every label lies inside its picture (an SVG clips what falls outside it), and no two labels sit on top of each other,
  // at a phone's width, a larger phone's and a laptop's. Figures in closed boxes are opened first.
  for (const bookPage of STATS_PAGES) {
    test(`${bookPage.path}: no figure label is cut off or overlaps another, at 320, 390 and 1280px`, async ({ page }) => {
      test.setTimeout(120_000);
      for (const width of [320, 390, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(bookPage.path);
        const problems = await page.evaluate(() => {
          document.querySelectorAll('details').forEach((box) => { box.open = true; });
          const found: string[] = [];
          for (const svg of document.querySelectorAll('svg.graph-svg')) {
            const frame = svg.getBoundingClientRect();
            if (frame.width === 0) continue;
            const name = (svg.getAttribute('aria-labelledby') ?? '').split(' ')[0];
            const texts = [...svg.querySelectorAll('text')].filter((text) => text.textContent!.trim() !== '');
            const boxes = texts.map((text) => text.getBoundingClientRect());
            boxes.forEach((box, i) => {
              const outside = Math.max(frame.left - box.left, box.right - frame.right, frame.top - box.top, box.bottom - frame.bottom);
              if (outside > 0.5) found.push(`${name}: "${texts[i].textContent}" is ${outside.toFixed(1)}px outside the picture`);
              for (let j = i + 1; j < boxes.length; j += 1) {
                const other = boxes[j];
                const across = Math.min(box.right, other.right) - Math.max(box.left, other.left);
                const down = Math.min(box.bottom, other.bottom) - Math.max(box.top, other.top);
                if (across > 1 && down > 3) found.push(`${name}: "${texts[i].textContent}" overlaps "${texts[j].textContent}"`);
              }
            });
          }
          return found;
        });
        expect(problems, `${bookPage.path} at ${width}px`).toEqual([]);
      }
    });
  }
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
