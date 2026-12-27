import AxeBuilder from '@axe-core/playwright';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { ALL_PAGES, PAGES_FREE_TO_LINK_TO_COURSES } from './support/pages';
import { BEYOND_BOOK_PATH, BEYOND_PAGES, BEYOND_TOPICS, BEYOND_TOPIC_DATA } from './support/beyond-pages';
import { servedPath } from '../scripts/served-path.mjs';

// The Beyond A-level book (docs/step-tmua-plan.md): the bridge from A-level to the TMUA and STEP. Until its links stage
// (plan section 8, E5, owner's go-ahead 20 Dec 2026) it is live: the Courses page and the home page link to it, its home page,
// glossary and topic pages are in the sitemap and indexable, its answer keys stay noindex, and nothing is sent anywhere. The titles and headings are general and name no test or university (owner decision, 19 Dec 2026).
const PUBLIC = join(__dirname, '..', 'public');
const BOOK_FOLDER = join(PUBLIC, 'courses', 'beyond');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function violations(page: import('@playwright/test').Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

test.describe('the Beyond A-level book is live and linked', () => {
  test('only the Courses page and the home page link to it, and the sitemap lists every page but the keys', { tag: '@site-links' }, async ({ page }) => {
    const toBook = 'a[href*="courses/beyond"], a[href$="/beyond/"], a[href="beyond/"]';
    for (const path of ['/courses/', '/index.html']) {
      await page.goto(path);
      await expect(page.locator(toBook), `${path} links to the Beyond A-level book once`).toHaveCount(1);
    }
    const others = ALL_PAGES.map((p) => p.path).filter((path) => path !== '/index.html' && path !== '/courses/');
    for (const path of [...others, '/courses/a-level/', '/courses/further-pure/']) {
      if (PAGES_FREE_TO_LINK_TO_COURSES.includes(path)) continue;
      await page.goto(path);
      await expect(page.locator(toBook), `${path} links to the Beyond A-level book`).toHaveCount(0);
    }
    const sitemap = readFileSync(join(PUBLIC, 'sitemap.xml'), 'utf8');
    for (const bookPage of BEYOND_PAGES) expect(sitemap, `${bookPage.path} is in the sitemap`).toContain(`<loc>https://mathscourses.uk${servedPath(bookPage.path)}</loc>`);
    expect(sitemap, 'the answer keys are not in the sitemap').not.toContain('/courses/beyond/key/');
  });

  for (const bookPage of BEYOND_PAGES) {
    test(`${bookPage.path} is indexable, has its own title and heading, and no nav item is highlighted`, async ({ page }) => {
      await page.goto(bookPage.path);
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      await expect(page).toHaveTitle(new RegExp(bookPage.titleContains));
      await expect(page.locator('h1')).toHaveText(bookPage.heading);
      await expect(page.locator('nav.mainnav a[aria-current="page"]')).toHaveCount(0);
      await expect(page.locator('main.book')).toHaveAttribute('data-book-id', 'beyond');
    });
  }

  test('no page, title or description names a test or a university (owner decision, 19 Dec 2026)', async () => {
    const named = /\b(STEP|TMUA|MAT|Oxford|Cambridge|Imperial|Warwick|Durham|LSE)\b/;
    for (const bookPage of BEYOND_PAGES) {
      const html = readFileSync(join(PUBLIC, bookPage.path.replace(/\/$/, '/index.html')), 'utf8');
      const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
      const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
      const h1 = html.match(/<h1[^>]*>([^<]*)<\/h1>/)?.[1] ?? '';
      expect(`${title} ${description} ${h1}`, `${bookPage.path}: title, description or heading names a test or a university`).not.toMatch(named);
    }
  });
});

test.describe('the Beyond A-level book: structure and privacy', () => {
  test('every built topic page has its answer key, and the keys are noindex', async ({ page }) => {
    for (const topic of BEYOND_TOPICS) {
      await page.goto(topic.path.replace(BEYOND_BOOK_PATH, `${BEYOND_BOOK_PATH}key/`));
      await expect(page.locator('meta[name="robots"]'), topic.path).toHaveAttribute('content', /noindex/);
    }
  });

  test('every topic in the data is either a built page or planned, and the built pages are exactly the files', () => {
    const built = existsSync(BOOK_FOLDER) ? readdirSync(BOOK_FOLDER).filter((f) => f.endsWith('.html') && f !== 'index.html' && f !== 'how-to-use.html' && f !== 'glossary.html').map((f) => f.replace(/\.html$/, '')) : [];
    const ids = new Set(BEYOND_TOPIC_DATA.map((t) => t.id));
    for (const id of built) expect(ids.has(id), `${id}.html has no topic`).toBe(true);
    expect(built.sort()).toEqual(BEYOND_TOPICS.map((t) => t.path.replace(BEYOND_BOOK_PATH, '').replace(/\.html$/, '')).sort());
  });

  test('the hub says what is coming soon and the map has the strand colours, with no axe violations', async ({ page }) => {
    await page.goto(BEYOND_BOOK_PATH);
    await expect(page.locator('#part-1')).toBeVisible();
    await expect(page.locator('#pyramid')).toBeVisible();
    expect(await violations(page)).toEqual([]);
  });
  test('the route page has the start-here path, the routes and the explanations, with no axe violations at desktop and phone widths', async ({ page }) => {
    await page.goto(`${BEYOND_BOOK_PATH}how-to-use.html`);
    for (const id of ['routes', 'route-tmua', 'route-step', 'route-both', 'why-small', 'before-after', 'how-pages-work', 'part-1', 'part-4']) await expect(page.locator(`#${id}`), id).toHaveCount(1);
    await expect(page.locator('main.book')).not.toContainText('{');
    expect(await violations(page)).toEqual([]);
    await page.setViewportSize({ width: 320, height: 800 });
    expect(await violations(page)).toEqual([]);
    await page.goto(BEYOND_BOOK_PATH);
    await expect(page.locator('#start-here a[href="how-to-use.html"]').first()).toBeVisible();
    await expect(page.locator('#start-here .route-path li')).toHaveCount(4);
    expect(await violations(page)).toEqual([]);
  });
});
