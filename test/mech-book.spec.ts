import AxeBuilder from '@axe-core/playwright';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { ALL_PAGES, PAGES_FREE_TO_LINK_TO_COURSES } from './support/pages';
import { MECH_BOOK_PATH, MECH_PAGES, MECH_TOPICS, MECH_TOPIC_DATA } from './support/mech-pages';
import { servedPath } from '../scripts/served-path.mjs';

// The A-level Mechanics book (docs/alevel-mechanics-plan.md). It is linked in (phase 3) the way the Statistics book is: from the Courses page, the
// home page's course list and the A-level Pure home page, and its home page is in the sitemap. Its pages are indexable like the other books'
// (no noindex, no title that says preview or pilot), its teacher answer keys are noindex and out of the sitemap, and nothing is sent anywhere.
const PUBLIC = join(__dirname, '..', 'public');
const BOOK_FOLDER = join(PUBLIC, 'courses', 'a-level-mechanics');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function violations(page: import('@playwright/test').Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

test.describe('the Mechanics book is linked in, is indexable, and its answer keys stay noindex', () => {
  test('only the Courses page, the home page and the A-level Pure home page link to it, and the sitemap lists its home page, glossary and every topic page', { tag: '@site-links' }, async ({ page }) => {
    const toBook = 'a[href*="a-level-mechanics"]';
    const linkingPaths = ['/index.html', '/courses/', '/courses/a-level/'];
    const otherHubs = ['/courses/gcse/', '/courses/a-level-statistics/', '/courses/further-pure/', '/courses/further-statistics/', '/courses/further-mechanics/', '/courses/ks2/', '/courses/ks3/', '/404.html'];
    for (const path of [...ALL_PAGES.map((p) => p.path), ...linkingPaths, ...otherHubs]) {
      if (PAGES_FREE_TO_LINK_TO_COURSES.includes(path)) continue;
      await page.goto(path);
      const mustLink = linkingPaths.includes(path);
      const links = page.locator(toBook + ':not(header a):not(footer a)');
      if (mustLink) {
        await expect(links, `${path} links to the Mechanics home page once`).toHaveCount(1);
        await expect(links).toHaveAttribute('href', /a-level-mechanics\/$/);
        await expect(links).toBeVisible();
      } else {
        await expect(page.locator(toBook), `${path} links to the Mechanics book`).toHaveCount(0);
      }
    }
    const sitemap = readFileSync(join(PUBLIC, 'sitemap.xml'), 'utf8');
    const listed = [...sitemap.matchAll(/<loc>https:\/\/mathscourses\.uk\/courses\/a-level-mechanics\/([^<]*)<\/loc>/g)].map((found) => found[1]);
    const expectedPages = MECH_PAGES.map((bookPage) => servedPath(bookPage.path.replace(MECH_BOOK_PATH, '')));
    expect(listed.sort(), 'the home page, the glossary and every live topic: no answer key').toEqual(expectedPages.sort());
    expect(sitemap, 'no teacher answer key in the sitemap').not.toMatch(/a-level-mechanics\/[^<]*(key|audio-review)/);
    expect(readFileSync(join(PUBLIC, 'robots.txt'), 'utf8'), 'robots.txt does not block the book').not.toMatch(/Disallow:\s*\/courses/i);
  });

  test('the teacher answer keys stay noindex', async ({ page }) => {
    for (const topic of MECH_TOPICS) {
      await page.goto(topic.path.replace(MECH_BOOK_PATH, `${MECH_BOOK_PATH}key/`));
      await expect(page.locator('meta[name="robots"]'), topic.path).toHaveAttribute('content', /noindex/);
    }
  });

  for (const bookPage of MECH_PAGES) {
    test(`${bookPage.path} can be indexed, has its own title and heading, and no nav item is highlighted`, async ({ page }) => {
      await page.goto(bookPage.path);
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      await expect(page).not.toHaveTitle(/pilot|preview/i);
      await expect(page).toHaveTitle(new RegExp(bookPage.titleContains));
      await expect(page.locator('h1')).toHaveText(bookPage.heading);
      await expect(page.locator('nav.mainnav a[aria-current="page"]')).toHaveCount(0);
      await expect(page.locator('main.book')).toHaveAttribute('data-book-id', 'mech');
      await expect(page.locator('main.book')).toHaveAttribute('data-audio', 'off');
    });
  }
});

test.describe('the Mechanics book sends nothing anywhere', () => {
  test('no page asks another website for anything, and none has a voice control', async ({ page }) => {
    for (const bookPage of MECH_PAGES) {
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

  test('progress would be kept under its own key (mc-mech-v1), never another book\'s', async ({ page }) => {
    await page.goto(MECH_BOOK_PATH);
    const keys = await page.evaluate(() => Object.keys(window.localStorage));
    expect(keys.filter((k) => /^mc-(gcse|a-level|further|stats|fstats|ks2|ks3)/.test(k))).toEqual([]);
    expect(readFileSync(join(PUBLIC, 'js', 'book.mjs'), 'utf8')).toContain('`mc-${BOOK_ID}-v1`');
  });

  test('no page has the feedback form or rating, and the Worker\'s page list does not know the book', async ({ page }) => {
    for (const bookPage of MECH_PAGES) {
      await page.goto(bookPage.path);
      await expect(page.locator('[data-page-feedback]'), bookPage.path).toHaveCount(0);
    }
    expect(readFileSync(join(__dirname, '..', 'worker', 'generated', 'page-list.json'), 'utf8')).not.toContain('a-level-mechanics');
  });

  test('no page points at a recording, and no course content links to another website', async () => {
    expect(readdirSync(join(PUBLIC, 'audio')).filter((f) => /mech/i.test(f))).toEqual([]);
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

test.describe('the Mechanics hub', () => {
  test('lists every topic in its year, with a pyramid node for each, and its hero says what the course is', async ({ page }) => {
    await page.goto(MECH_BOOK_PATH);
    await expect(page.locator('.year-list')).toHaveCount(2);
    await expect(page.locator('.year-list').nth(0)).toHaveAttribute('aria-label', 'Year 1 topics');
    await expect(page.locator('.year-list').nth(1)).toHaveAttribute('aria-label', 'Year 2 topics');
    await expect(page.locator('.year-list').nth(0).locator('li')).toHaveCount(MECH_TOPIC_DATA.filter((t) => t.part === 1).length);
    await expect(page.locator('.year-list').nth(1).locator('li')).toHaveCount(MECH_TOPIC_DATA.filter((t) => t.part === 2).length);
    await expect(page.locator('.pyr-node')).toHaveCount(MECH_TOPIC_DATA.length);
    // A topic is a link only when its page exists, and every other one says so.
    await expect(page.locator('.year-list li a')).toHaveCount(MECH_TOPICS.length);
    await expect(page.locator('.year-list li .soon')).toHaveCount(MECH_TOPIC_DATA.length - MECH_TOPICS.length);
    // The hero never states a count of ready topics, so its wording stays true as topics are added.
    await expect(page.locator('.hero .eyebrow')).toHaveText('A-level Mechanics \u00b7 Years 1 and 2 \u00b7 Free');
    await expect(page.locator('.hero')).not.toContainText(/\b(?:one|two|three|four|five|six|\d+) topics? (?:is|are) ready/);
  });

  test('the pyramid names the GCSE and A-level topics a topic builds on, and the legend names every strand', async ({ page }) => {
    await page.goto(MECH_BOOK_PATH);
    await expect(page.locator('.pyr-node:has(.node-title:text-is("Units and modelling"))')).toContainText('builds on GCSE');
    await expect(page.locator('.pyr-node:has(.node-title:text-is("Motion in a straight line: language and graphs"))')).toContainText('A-level Straight lines');
    await expect(page.locator('ul.legend li')).toHaveCount(4);
    await expect(page.locator('ul.legend')).toContainText(/Modelling[\s\S]*Motion[\s\S]*Forces[\s\S]*Resolving/i);
  });

  test('the hero buttons jump to the Year 1 and Year 2 topics and the pyramid', async ({ page }) => {
    await page.goto(MECH_BOOK_PATH);
    for (const [name, id] of [['Start with the Year 1 topics', 'part-1'], ['Year 2 topics', 'part-2'], ['See how the topics connect', 'pyramid']]) {
      await expect(page.locator('.hero-actions').getByRole('link', { name, exact: true })).toHaveAttribute('href', `#${id}`);
      await expect(page.locator(`section#${id}`)).toHaveCount(1);
    }
  });

  test('the search index covers the hub and has no entry for a topic that is not live', async () => {
    const index: { u: string }[] = JSON.parse(readFileSync(join(BOOK_FOLDER, 'search-index.json'), 'utf8'));
    expect(index.some((entry) => entry.u === 'index.html')).toBe(true);
    for (const topic of MECH_TOPIC_DATA) {
      const isLive = existsSync(join(__dirname, '..', 'src', 'pages', 'courses', 'a-level-mechanics', `${topic.id}.html`));
      expect(index.some((entry) => entry.u.startsWith(`${topic.id}.html`)), topic.id).toBe(isLive);
    }
  });
});

test.describe('the Mechanics pages are well formed', () => {
  // Here rather than in book.spec.ts's crawl, so a change to this book alone (test scope "mech") still runs it.
  test('every internal link and every #anchor on the book pages resolves', async ({ page, request }) => {
    const checked = new Set<string>();
    for (const bookPage of MECH_PAGES) {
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
    for (const bookPage of MECH_PAGES) {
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

test.describe('the Mechanics figures are drawn as built', () => {
  // A site-wide class (book.css's progress .bar, 160px by 12px) once overrode the figures' bar rectangles, so every
  // bar drew the same size. The width and height a rectangle is drawn with must be the ones the build gave it.
  for (const bookPage of MECH_PAGES) {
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

test.describe('the Mechanics figures keep their words readable', () => {
  // Every label lies inside its picture (an SVG clips what falls outside it), and no two labels sit on top of each other,
  // at a phone's width, a larger phone's and a laptop's. Figures in closed boxes are opened first.
  for (const bookPage of MECH_PAGES) {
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

test.describe('the Mechanics pages are accessible and fit a phone', () => {
  for (const bookPage of MECH_PAGES) {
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

test.describe('the Mechanics glossary', () => {
  test('shows each term with its area, and filtering by area shows only that area', async ({ page }) => {
    await page.goto(`${MECH_BOOK_PATH}glossary.html`);
    const entries = page.locator('.g-entry');
    expect(await entries.count()).toBeGreaterThan(50);
    for (const entry of await entries.all()) await expect(entry.locator('.chip'), 'every term shows its area').toHaveCount(1);
    await page.locator('[data-glossary-filter]').selectOption('me-statics');
    const visible = page.locator('.g-entry:visible');
    expect(await visible.count()).toBeGreaterThan(0);
    for (const entry of await visible.all()) await expect(entry).toHaveAttribute('data-strand', 'me-statics');
  });

  test('every term link on a topic page points at a glossary entry, and every entry says where it is taught', async ({ page }) => {
    await page.goto(`${MECH_BOOK_PATH}glossary.html`);
    const entryIds = new Set(await page.locator('.g-entry').evaluateAll((nodes) => nodes.map((node) => node.id)));
    expect(await page.locator('.g-entry .g-used').count(), 'each entry lists the topic that teaches it').toBeGreaterThan(50);
    for (const topic of MECH_TOPICS) {
      await page.goto(topic.path);
      const links = page.locator('a.term');
      expect(await links.count(), `${topic.path} links its terms`).toBeGreaterThan(0);
      for (const termId of await links.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-term') ?? ''))) {
        expect(entryIds.has(termId), `${topic.path}: ${termId} is in the glossary`).toBe(true);
      }
    }
  });

  test('a term link on a topic page is not inside a question or an answer', async ({ page }) => {
    for (const topic of MECH_TOPICS) {
      await page.goto(topic.path);
      await expect(page.locator('.q a.term, .solution a.term, details a.term, .worked.faded a.term'), topic.path).toHaveCount(0);
    }
  });
});
