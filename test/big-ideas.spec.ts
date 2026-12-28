import AxeBuilder from '@axe-core/playwright';
import { servedHref } from '../scripts/clean-links.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { BIG_IDEAS_DATA, BIG_IDEAS_DOORS_PATH, BIG_IDEAS_FOLDER, BIG_IDEAS_HUB_PATH, BIG_IDEAS_IDEA_DATA, BIG_IDEAS_LEGENDS_PATH, BIG_IDEAS_OLD_ADDRESSES, BIG_IDEAS_TRAIL_DATA } from './support/big-ideas-pages';
import { servedPath } from '../scripts/served-path.mjs';

// The Big Ideas strand (/big-ideas/, docs/big-ideas-plan.md): short, wonder-led pages with no marks and no timers.
// It is its own application for the CI gate (scripts/site-apps.mjs), so a change to it runs these tests and the smoke set.
const PUBLIC = join(__dirname, '..', 'public');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

for (const bigIdeasPage of BIG_IDEAS_DATA) {
  test.describe(bigIdeasPage.path, () => {
    test(`${bigIdeasPage.path} has its own title, one heading and is in the folder of the strand`, async ({ page }) => {
      await page.goto(bigIdeasPage.path);
      await expect(page).toHaveTitle(new RegExp(bigIdeasPage.titleContains));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(new RegExp(bigIdeasPage.headingPattern, 'i'));
      expect(new URL(page.url()).pathname.startsWith(`/${BIG_IDEAS_FOLDER}/`)).toBe(true);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://mathscourses.uk${servedPath(bigIdeasPage.path)}`);
    });

    test(`${bigIdeasPage.path} has no axe violations in light and dark, and fits 320px`, async ({ page }) => {
      for (const scheme of ['light', 'dark'] as const) {
        await page.emulateMedia({ colorScheme: scheme });
        await page.setViewportSize({ width: 320, height: 800 });
        await page.goto(bigIdeasPage.path);
        // Every rule applies to the strand's own content. The one known failure is the footer's grey-on-navy paragraphs
        // in style.css (the same exemption as test/accessibility-site.spec.ts), so colour contrast is checked outside them.
        const results = await new AxeBuilder({ page }).withTags(TAGS).exclude('.fcol').analyze();
        expect(results.violations.map((violation) => `${violation.id}: ${violation.help}`), scheme).toEqual([]);
        const otherRules = await new AxeBuilder({ page }).withTags(TAGS).disableRules(['color-contrast']).analyze();
        expect(otherRules.violations.map((violation) => `${violation.id}: ${violation.help}`), `${scheme}: footer, other rules`).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth), `${scheme}: no sideways scroll`).toBeLessThanOrEqual(320);
      }
    });

    test(`${bigIdeasPage.path} keeps every answer folded away until it is opened, and links only to pages that exist`, async ({ page, request }) => {
      await page.goto(bigIdeasPage.path);
      const openFolds = await page.locator('main details[open], .wrap details[open]').count();
      expect(openFolds, 'no answer starts open').toBe(0);
      const hrefs = await page.locator('main a[href], section a[href]').evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).href));
      for (const href of new Set(hrefs)) {
        const url = new URL(href);
        if (url.origin !== new URL(page.url()).origin) throw new Error(`${bigIdeasPage.path} links outside the site: ${href}`);
        expect((await request.get(`${url.pathname}`)).status(), `${url.pathname} from ${bigIdeasPage.path}`).toBe(200);
      }
    });
  });
}

test.describe('start from what you like', () => {
  test(`${BIG_IDEAS_DOORS_PATH} is offered on the hub, and every door has three guesses that lead to a course topic`, async ({ page }) => {
    await page.goto(BIG_IDEAS_HUB_PATH);
    await page.getByRole('link', { name: /Start from what you like/ }).click();
    await expect(page).toHaveURL(new RegExp('what-do-you-like'));
    const doors = page.locator('.bi-idea');
    await expect(doors).toHaveCount(await page.locator('.bi-jump ul a').count());
    expect(await doors.count()).toBeGreaterThanOrEqual(8);
    for (const door of await doors.all()) {
      await expect(door.locator('.bi-hook')).toHaveCount(3);
      await expect(door.locator('.bi-hook > p > a[href^="../courses/"]')).toHaveCount(3);
    }
    const firstAnswer = page.locator('.bi-hook details').first();
    await expect(firstAnswer.locator('p').first()).toBeHidden();
    await firstAnswer.locator('summary').click();
    await expect(firstAnswer.locator('p').first()).toBeVisible();
  });
});

test.describe('interest trails', () => {
  test(`${BIG_IDEAS_DOORS_PATH} lists every trail, and each trail has three levels or more whose links open course pages`, async ({ page, request }) => {
    await page.goto(BIG_IDEAS_DOORS_PATH);
    const trailLinks = page.locator('.bi-trail-list a');
    await expect(trailLinks).toHaveCount(BIG_IDEAS_TRAIL_DATA.length);
    expect(BIG_IDEAS_TRAIL_DATA.length).toBeGreaterThanOrEqual(4);
    for (const trail of BIG_IDEAS_TRAIL_DATA) {
      await page.goto(trail.path);
      const levels = page.locator('.bi-idea:not(#idea)');
      expect(await levels.count(), trail.path).toBeGreaterThanOrEqual(3);
      for (const level of await levels.all()) expect(await level.locator('.bi-trail-pages a').count(), trail.path).toBeGreaterThanOrEqual(1);
      await expect(page.locator('#idea h3')).toHaveCount(1);
      await expect(page.locator('main details, .wrap details'), 'a trail prints no answers').toHaveCount(0);
      const hrefs = await page.locator('.bi-trail-pages a').evaluateAll((links) => links.map((link) => new URL((link as HTMLAnchorElement).href).pathname));
      expect(hrefs.every((href) => href.startsWith('/courses/') || href.startsWith('/university/')), trail.path).toBe(true);
      expect((await request.get(hrefs[0])).status(), hrefs[0]).toBe(200);
    }
  });

  test(`${BIG_IDEAS_DOORS_PATH} leads to a trail, and a level's jump link lands on that level`, async ({ page }) => {
    await page.goto(BIG_IDEAS_DOORS_PATH);
    await page.locator('.bi-trail-list a').first().click();
    await expect(page).toHaveURL(new RegExp('trail-'));
    const jumps = page.getByRole('navigation', { name: 'Jump to a part of this trail' }).getByRole('link');
    await jumps.nth(1).click();
    await expect(page.locator('.bi-idea').nth(1)).toBeInViewport();
  });
});

test.describe('true or legend', () => {
  test(`${BIG_IDEAS_LEGENDS_PATH} is offered on the hub, and every verdict and source is folded away until asked for`, async ({ page }) => {
    await page.goto(BIG_IDEAS_HUB_PATH);
    await page.getByRole('link', { name: /true or legend/i }).click();
    await expect(page).toHaveURL(new RegExp('true-or-legend'));
    const cards = page.locator('.bi-hook');
    expect(await cards.count()).toBeGreaterThanOrEqual(12);
    await expect(page.locator('.bi-hook details a[href^="../courses/"]')).toHaveCount(await cards.count());
    await expect(page.locator('.bi-source:visible')).toHaveCount(0);
    await cards.first().locator('summary').click();
    await expect(cards.first().locator('.bi-source')).toBeVisible();
  });
});

test.describe('the strand as a whole', () => {
  test(`${BIG_IDEAS_HUB_PATH} puts "Pick by age" and the six ideas above the pages, and an idea link lands even after a search`, async ({ page }) => {
    await page.goto(BIG_IDEAS_HUB_PATH);
    const headings = await page.getByRole('heading', { level: 2 }).allTextContents();
    expect(headings.slice(0, 3)).toEqual(['Pick by age', 'The six big ideas', 'All the pages']);
    const links = page.getByRole('navigation', { name: 'Jump to a big idea' }).getByRole('link');
    await expect(links).toHaveCount(6);
    await page.getByRole('searchbox').fill('zzzz');
    await links.first().click();
    await expect(page.locator('.bi-idea').first()).toBeInViewport();
  });

  test(`the hub (${BIG_IDEAS_HUB_PATH}) links to every page of the strand (in the map of ideas and in the list by age), and each page links back`, async ({ page }) => {
    await page.goto(BIG_IDEAS_HUB_PATH);
    for (const bigIdeasPage of BIG_IDEAS_IDEA_DATA) {
      await expect(page.locator(`section a[href="${servedHref(`${bigIdeasPage.id}`, () => true)}"]`), bigIdeasPage.path).toHaveCount(2);
      await page.goto(bigIdeasPage.path);
      await expect(page.getByRole('link', { name: /All the big ideas/ })).toHaveAttribute('href', './');
      await page.goto(BIG_IDEAS_HUB_PATH);
    }
  });

  test('the strand has its own sitemap listing every page, and the main sitemap lists none of them', () => {
    const ownSitemap = readFileSync(join(PUBLIC, BIG_IDEAS_FOLDER, 'sitemap.xml'), 'utf8');
    for (const bigIdeasPage of BIG_IDEAS_DATA) expect(ownSitemap, bigIdeasPage.path).toContain(`<loc>https://mathscourses.uk${servedPath(bigIdeasPage.path)}</loc>`);
    expect(readFileSync(join(PUBLIC, 'sitemap.xml'), 'utf8')).not.toContain(`/${BIG_IDEAS_FOLDER}`);
    expect(readFileSync(join(PUBLIC, 'robots.txt'), 'utf8')).toContain(`/${BIG_IDEAS_FOLDER}/sitemap.xml`);
  });

  test('every address the pages had before the strand got its own folder redirects to its new address', () => {
    const redirects = readFileSync(join(PUBLIC, '_redirects'), 'utf8').split(/\r?\n/).map((line) => line.trim().split(/\s+/));
    for (const { from, to } of BIG_IDEAS_OLD_ADDRESSES) {
      expect(redirects, `${from} -> ${to}`).toContainEqual([from, to, '301']);
    }
  });
});

test.describe('Keep exploring (Stage 4)', () => {
  for (const bigIdeasPage of BIG_IDEAS_IDEA_DATA) {
    test(`${bigIdeasPage.path} ends with a Keep exploring list of two other pages of the strand`, async ({ page }) => {
      await page.goto(bigIdeasPage.path);
      await expect(page.getByRole('heading', { level: 3, name: 'Keep exploring' })).toHaveCount(1);
      const hrefs = await page.locator('h3:has-text("Keep exploring") + ul a').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
      expect(hrefs).toHaveLength(2);
      for (const href of hrefs) {
        expect(href).toMatch(/^[a-z-]+$/);
        expect(href).not.toBe(bigIdeasPage.id);
      }
    });
  }
});

test.describe('Polish (Stage 5)', () => {
  for (const bigIdeasPage of BIG_IDEAS_IDEA_DATA) {
    test(`${bigIdeasPage.path} has a closed note for the adult and prints without the site header, footer or interactive boxes`, async ({ page }) => {
      await page.goto(bigIdeasPage.path);
      const note = page.locator('details', { has: page.locator('summary', { hasText: 'A note for the adult' }) });
      await expect(note).toHaveCount(1);
      expect(await note.evaluate((element) => (element as HTMLDetailsElement).open)).toBe(false);
      await page.emulateMedia({ media: 'print' });
      await expect(page.locator('header.site-header')).toBeHidden();
      await expect(page.locator('footer')).toBeHidden();
      for (const box of await page.locator('.bi-box').all()) await expect(box).toBeHidden();
    });
  }
});

test.describe('Push it!', () => {
  for (const id of ['pythagoras-picture', 'hex-colours', 'triangle-consequences', 'root-two', 'two-dice']) {
    test(`/big-ideas/${id}.html: the optional extra fits 320px and has no axe violations with its folds open, in light and dark`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      for (const scheme of ['light', 'dark'] as const) {
        await page.emulateMedia({ colorScheme: scheme });
        await page.goto(`/big-ideas/${id}.html`);
        const push = page.locator('[data-push]');
        await expect(push.getByRole('heading', { level: 2, name: 'Push it!' })).toBeVisible();
        await expect(push.locator('.push-badge')).toHaveText('Extra');
        for (const summary of await push.locator('summary').all()) await summary.click();
        await expect(push.locator('details:not([open])')).toHaveCount(0);
        const results = await new AxeBuilder({ page }).include('[data-push]').withTags(TAGS).analyze();
        expect(results.violations.map((violation) => `${violation.id}: ${violation.help}`), scheme).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth), `${scheme}: no sideways scroll`).toBeLessThanOrEqual(320);
      }
    });
  }
});

test.describe('the Big idea line on course topics', () => {
  const topics = [...new Set(BIG_IDEAS_DATA.flatMap((candidate) => candidate.courseTopics ?? []))];
  test('the page list is available to the tests', () => {
    expect(topics.length).toBeGreaterThan(10);
  });
  for (const topic of topics) {
    test(`/courses/${topic}.html ends with one Big idea line whose links reach Big Ideas pages`, async ({ page, request }) => {
      await page.goto(`/courses/${topic}.html`);
      await expect(page.locator('.big-idea-line')).toHaveCount(1);
      const hrefs = await page.locator('.big-idea-line a').evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).pathname));
      expect(hrefs.length).toBeGreaterThan(0);
      const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(results.violations.map((violation) => `${violation.id}: ${violation.help}`), 'the line adds no accessibility violation').toEqual([]);
      for (const pathname of hrefs) {
        expect(pathname).toMatch(/^\/big-ideas\/[a-z-]+$/);
        expect((await request.get(pathname)).status()).toBe(200);
      }
    });
  }
});
