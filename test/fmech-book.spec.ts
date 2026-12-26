import AxeBuilder from '@axe-core/playwright';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { ALL_PAGES, PAGES_FREE_TO_LINK_TO_COURSES } from './support/pages';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { FMECH_BOOK_PATH, FMECH_PAGES, FMECH_TOPICS, FMECH_TOPIC_DATA } from './support/fmech-pages';
import { servedPath } from '../scripts/served-path.mjs';

// The Further Mechanics book (docs/further-mechanics-plan.md, section 10). Since the links stage (batch 10) the home page, the Courses
// page and the A-level Mechanics home page link to it once each (and five A-level Mechanics topic pages carry one "Going further" line),
// and its pages are in the sitemap; its pages are indexable like the other books' (no noindex, no title that says preview or pilot),
// its teacher answer keys are noindex, and nothing is sent anywhere.
const PUBLIC = join(__dirname, '..', 'public');
const BOOK_FOLDER = join(PUBLIC, 'courses', 'further-mechanics');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// The stage E1 maths forms (test-unit/support/fmech-math-forms.mjs) and the standard results box, drawn by the real
// shorthand in a child Node process (ES modules that Playwright's CommonJS transform must not load).
const formsUrl = pathToFileURL(join(__dirname, '..', 'test-unit', 'support', 'fmech-math-forms.mjs')).href;
const mathUrl = pathToFileURL(join(__dirname, '..', 'scripts', 'book-math.mjs')).href;
const resultsUrl = pathToFileURL(join(__dirname, '..', 'src', 'book', 'fmech', 'standard-results.mjs')).href;
const { markup: MATH_SAMPLE, count: MATH_FORM_COUNT } = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `
  import { toMathML, expandMath } from ${JSON.stringify(mathUrl)};
  import { standardResultsBox } from ${JSON.stringify(resultsUrl)};
  const { FMECH_FORMS } = await import(${JSON.stringify(formsUrl)});
  const forms = Object.keys(FMECH_FORMS).map((form) => '<p>' + toMathML(form) + '</p>');
  const box = expandMath(standardResultsBox());
  console.log(JSON.stringify({ markup: forms.join('') + box, count: forms.length + (box.match(/<math/g) ?? []).length }));
`], { encoding: 'utf8' }));

async function violations(page: import('@playwright/test').Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

test.describe('the Further Mechanics book is public: linked from the home, Courses and A-level Mechanics pages only, indexed, and its answer keys stay noindex', () => {
  test('only the home page, the Courses page, the A-level Mechanics home page and five A-level Mechanics topic pages link to it, once each, to its home page; the sitemap lists every page of the book', { tag: '@site-links' }, async ({ page }) => {
    const toBook = 'a[href*="further-mechanics"]';
    const goingFurtherTopics = ['newton-second', 'friction', 'moments', 'kinematics-calculus', 'projectiles'];
    const linkedFrom: Record<string, string> = {
      '/index.html': 'courses/further-mechanics/',
      '/courses/': 'further-mechanics/',
      '/courses/a-level-mechanics/': '../further-mechanics/',
      ...Object.fromEntries(goingFurtherTopics.map((id) => [`/courses/a-level-mechanics/${id}.html`, '../further-mechanics/'])),
    };
    const otherHubs = ['/courses/', '/courses/gcse/', '/courses/a-level/', '/courses/a-level-statistics/', '/courses/a-level-mechanics/', '/courses/further-pure/', '/courses/further-statistics/', '/courses/ks2/', '/courses/ks3/', '/404.html', '/courses/a-level-mechanics/glossary.html', '/courses/a-level-mechanics/suvat.html', ...goingFurtherTopics.map((id) => `/courses/a-level-mechanics/${id}.html`)];
    for (const path of [...ALL_PAGES.map((p) => p.path), ...otherHubs]) {
      if (PAGES_FREE_TO_LINK_TO_COURSES.includes(path)) continue;
      await page.goto(path);
      const expected = linkedFrom[path];
      await expect(page.locator(toBook), `${path} links to the Further Mechanics book`).toHaveCount(expected ? 1 : 0);
      if (expected) await expect(page.locator(toBook)).toHaveAttribute('href', expected);
    }
    const sitemap = readFileSync(join(PUBLIC, 'sitemap.xml'), 'utf8');
    const listed = [...sitemap.matchAll(/<loc>https:\/\/mathscourses\.uk\/courses\/further-mechanics\/([^<]*)<\/loc>/g)].map((found) => found[1]);
    const expectedPages = ['', ...FMECH_PAGES.map((p) => servedPath(p.path.replace(FMECH_BOOK_PATH, ''))).filter((name) => name !== '')];
    expect(listed.sort(), 'the home page, boards, glossary and every live topic: no answer key').toEqual(expectedPages.sort());
    expect(sitemap).not.toMatch(/further-mechanics\/key\//);
    expect(readFileSync(join(PUBLIC, 'robots.txt'), 'utf8'), 'robots.txt does not block the book').not.toMatch(/Disallow:\s*\/courses/i);
  });

  test('the selectors other books use to find their own links do not match this book', () => {
    for (const ownSelector of ['a-level-mechanics', 'further-pure', 'further-statistics']) expect('further-mechanics'.includes(ownSelector), ownSelector).toBe(false);
  });

  for (const bookPage of FMECH_PAGES) {
    test(`${bookPage.path} can be indexed, has its own title and heading, and no nav item is highlighted`, async ({ page }) => {
      await page.goto(bookPage.path);
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      await expect(page).not.toHaveTitle(/pilot|preview/i);
      await expect(page).toHaveTitle(new RegExp(bookPage.titleContains));
      await expect(page.locator('h1')).toHaveText(bookPage.heading);
      await expect(page.locator('nav.mainnav a[aria-current="page"]')).toHaveCount(0);
      await expect(page.locator('main.book')).toHaveAttribute('data-book-id', 'fmech');
      await expect(page.locator('main.book')).toHaveAttribute('data-audio', 'off');
    });
  }

  test('the teacher answer keys are noindex', async ({ page }) => {
    for (const topic of FMECH_TOPICS) {
      await page.goto(topic.path.replace(FMECH_BOOK_PATH, `${FMECH_BOOK_PATH}key/`));
      await expect(page.locator('meta[name="robots"]'), topic.path).toHaveAttribute('content', /noindex/);
    }
  });
});

test.describe('the Further Mechanics book sends nothing anywhere', () => {
  test('no page asks another website for anything, and none has a voice control', async ({ page }) => {
    for (const bookPage of FMECH_PAGES) {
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

  test('progress would be kept under its own key (mc-fmech-v1), never another book\'s', async ({ page }) => {
    await page.goto(FMECH_BOOK_PATH);
    const keys = await page.evaluate(() => Object.keys(window.localStorage));
    expect(keys.filter((k) => /^mc-(gcse|a-level|further|stats|fstats|mech|ks2|ks3)/.test(k))).toEqual([]);
    expect(readFileSync(join(PUBLIC, 'js', 'book.mjs'), 'utf8')).toContain('`mc-${BOOK_ID}-v1`');
  });

  test('no page has the feedback form or rating, and the Worker\'s page list does not know the book', async ({ page }) => {
    for (const bookPage of FMECH_PAGES) {
      await page.goto(bookPage.path);
      await expect(page.locator('[data-page-feedback]'), bookPage.path).toHaveCount(0);
    }
    expect(readFileSync(join(__dirname, '..', 'worker', 'generated', 'page-list.json'), 'utf8')).not.toContain('further-mechanics');
  });

  test('no page points at a recording, and no course content links to another website', async () => {
    expect(readdirSync(join(PUBLIC, 'audio')).filter((f) => /fmech|further-mech/i.test(f))).toEqual([]);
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

test.describe('the Further Mechanics hub', () => {
  test('lists every topic in its part, with a pyramid node for each, and its hero says what the course is', async ({ page }) => {
    await page.goto(FMECH_BOOK_PATH);
    await expect(page.locator('.year-list')).toHaveCount(4);
    for (const part of [1, 2, 3, 4]) {
      await expect(page.locator('.year-list').nth(part - 1)).toHaveAttribute('aria-label', `Part ${part} topics`);
      await expect(page.locator('.year-list').nth(part - 1).locator('li')).toHaveCount(FMECH_TOPIC_DATA.filter((t) => t.part === part).length);
    }
    await expect(page.locator('.pyr-node')).toHaveCount(FMECH_TOPIC_DATA.length);
    await expect(page.locator('.year-list li a')).toHaveCount(FMECH_TOPICS.length);
    await expect(page.locator('.year-list li .soon')).toHaveCount(FMECH_TOPIC_DATA.length - FMECH_TOPICS.length);
    await expect(page.locator('.hero .eyebrow')).toHaveText('Further Mechanics · A-level Further Maths · Free');
    await expect(page.locator('.hero')).not.toContainText(/\b(?:one|two|three|four|five|six|\d+) topics? (?:is|are) ready/);
    await expect(page.locator('ul.legend li')).toHaveCount(7);
  });

  test('the hero buttons jump to the route, the four parts, the pyramid, the boards page and the glossary', async ({ page }) => {
    await page.goto(FMECH_BOOK_PATH);
    const hrefs = await page.locator('.hero-actions a').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
    expect(hrefs).toEqual(['#route', '#part-1', 'boards.html', '#part-2', '#part-3', '#part-4', '#pyramid', 'glossary.html']);
    for (const id of ['route', 'part-1', 'part-2', 'part-3', 'part-4', 'pyramid']) await expect(page.locator(`section#${id}`)).toHaveCount(1);
    // Parts 2 to 4 are named on their buttons, not a bare number
    const labels = await page.locator('.hero-actions a[href^="#part-"]').allTextContents();
    expect(labels.slice(1).map((text) => text.replace(/: .+/, ''))).toEqual(['Part 2', 'Part 3', 'Part 4']);
    for (const text of labels.slice(1)) expect(text, 'a part button says what the part is').toMatch(/^Part \d: \S/);
  });

  test('the search index covers the hub and has no entry for a topic that is not live', async () => {
    const index: { u: string }[] = JSON.parse(readFileSync(join(BOOK_FOLDER, 'search-index.json'), 'utf8'));
    expect(index.some((entry) => entry.u === 'index.html')).toBe(true);
    for (const topic of FMECH_TOPIC_DATA) {
      const isLive = existsSync(join(__dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', `${topic.id}.html`));
      expect(index.some((entry) => entry.u.startsWith(`${topic.id}.html`)), topic.id).toBe(isLive);
    }
  });

  test('the maths forms this course needs (stage E1) and the standard results box fit a 320px screen', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(FMECH_BOOK_PATH);
    await page.evaluate((markup) => {
      const box = document.createElement('div');
      box.className = 'fmech-forms-sample';
      box.innerHTML = markup;
      document.querySelector('main section .wrap')!.append(box);
    }, MATH_SAMPLE);
    await expect(page.locator('.fmech-forms-sample math')).toHaveCount(MATH_FORM_COUNT);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), 'no sideways scroll').toBeLessThanOrEqual(320);
    const wide = await page.locator('.fmech-forms-sample math').evaluateAll((nodes) => nodes.filter((node) => node.getBoundingClientRect().right > 320).map((node) => node.getAttribute('alttext')));
    expect(wide).toEqual([]);
  });
});

test.describe('the Further Mechanics pages are well formed', () => {
  // Here rather than in book.spec.ts's crawl, so a change to this book alone (test scope "fmech") still runs it.
  test('every internal link and every #anchor on the book pages resolves', async ({ page, request }) => {
    const checked = new Set<string>();
    for (const bookPage of FMECH_PAGES) {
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
    for (const bookPage of FMECH_PAGES) {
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

test.describe('the Further Mechanics figures are drawn as built', () => {
  // A site-wide class (book.css's progress .bar, 160px by 12px) once overrode the figures' bar rectangles, so every
  // bar drew the same size. The width and height a rectangle is drawn with must be the ones the build gave it.
  for (const bookPage of FMECH_PAGES) {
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

test.describe('the Further Mechanics figures keep their words readable', () => {
  // Every label lies inside its picture (an SVG clips what falls outside it), and no two labels sit on top of each other,
  // at a phone's width, a larger phone's and a laptop's. Figures in closed boxes are opened first.
  for (const bookPage of FMECH_PAGES) {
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

test.describe('the Further Mechanics pages are accessible and fit a phone', () => {
  for (const bookPage of FMECH_PAGES) {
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

test.describe('the Further Mechanics glossary', () => {
  test('shows each term with its area, and every term link on a topic page points at an entry', async ({ page }) => {
    await page.goto(`${FMECH_BOOK_PATH}glossary.html`);
    const entries = page.locator('.g-entry');
    for (const entry of await entries.all()) await expect(entry.locator('.chip'), 'every term shows its area').toHaveCount(1);
    const entryIds = new Set(await entries.evaluateAll((nodes) => nodes.map((node) => node.id)));
    for (const topic of FMECH_TOPICS) {
      await page.goto(topic.path);
      for (const termId of await page.locator('a.term').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-term') ?? ''))) {
        expect(entryIds.has(termId), `${topic.path}: ${termId} is in the glossary`).toBe(true);
      }
      await expect(page.locator('.q a.term, .solution a.term, details a.term, .worked.faded a.term'), topic.path).toHaveCount(0);
    }
  });
});
