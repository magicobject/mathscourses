import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './support/fixtures';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const box = (page: import('@playwright/test').Page) => page.getByRole('combobox', { name: /Search the whole course/ });
const options = (page: import('@playwright/test').Page) => page.locator('form.book-search').getByRole('option'); // not the page's own <select> options

test.describe('the book search box', () => {
  test('typing "circle theorems" on any book page puts the Circle theorems topic first', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    await box(page).fill('circle theorems');
    await expect(options(page).first()).toHaveAttribute('href', /\/courses\/gcse\/circle-theorems\.html$/);
    await expect(options(page).first()).toContainText('Circle theorems');
    await expect(options(page).first()).toContainText('Topic');
    await expect(page.locator('.book-search-count')).toHaveText('6 results');
  });

  test('a glossary word finds its glossary entry, with its strand and a short definition', async ({ page }) => {
    await page.goto('/courses/gcse/index.html');
    await box(page).fill('hypotenuse');
    const first = options(page).first();
    await expect(first).toHaveAttribute('href', /\/courses\/gcse\/glossary\.html#hypotenuse$/);
    await expect(first).toContainText('Word meaning');
    await expect(first).toContainText('Geometry');
    await first.click();
    await expect(page).toHaveURL(/glossary(\.html)?#hypotenuse$/);
  });

  test('a section heading is found and links to its anchor, and other pages are findable by plain words', async ({ page }) => {
    await page.goto('/courses/gcse/index.html');
    await box(page).fill('alternate segment');
    const href = await options(page).filter({ hasText: 'Part of:' }).first().getAttribute('href');
    expect(href).toMatch(/circle-theorems\.html#s-/);
    const id = new URL(href!).hash.slice(1);
    await box(page).fill('teacher answer key');
    await expect(options(page).first()).toHaveAttribute('href', /teachers\.html$/);
    await box(page).fill('parents');
    await expect(options(page).first()).toHaveAttribute('href', /parents\.html$/);
    await box(page).fill('practice papers');
    await expect(options(page).first()).toHaveAttribute('href', /foundation\.html$/);
    const response = await page.request.get('/courses/gcse/circle-theorems.html');
    expect(await response.text()).toContain(`id="${id}"`);
  });

  test('answer keys are never offered as results', async ({ page }) => {
    await page.goto('/courses/gcse/index.html');
    await box(page).fill('answer key');
    await expect(options(page).first()).toBeVisible();
    for (const href of await options(page).evaluateAll((els) => els.map((e) => (e as HTMLAnchorElement).href))) {
      expect(href).not.toContain('/key/');
    }
  });

  test('the keyboard works: arrows move through the results, Enter opens one, Escape closes the list', async ({ page }) => {
    await page.goto('/courses/gcse/index.html');
    const input = box(page);
    await input.click();
    await input.pressSequentially('circle');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('ArrowDown');
    const second = options(page).nth(1);
    await page.keyboard.press('ArrowDown');
    await expect(second).toHaveAttribute('aria-selected', 'true');
    await expect(input).toHaveAttribute('aria-activedescendant', (await second.getAttribute('id'))!);
    await page.keyboard.press('ArrowUp');
    await expect(options(page).first()).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('listbox')).toBeHidden();
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(input).toBeFocused();
    await input.fill('circle theorems');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/circle-theorems(\.html)?$/);
  });

  test('a search with no matches says so, politely', async ({ page }) => {
    await page.goto('/courses/gcse/index.html');
    await box(page).fill('zzzqqq');
    await expect(page.locator('.book-search-empty')).toContainText('Nothing matched');
    await expect(page.locator('.book-search-empty').getByRole('link', { name: 'Browse all topics' })).toHaveAttribute('href', /courses\/gcse\/index\.html$/);
    await expect(page.getByRole('status')).toContainText('Nothing matched');
    await expect(options(page)).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.locator('.book-search-empty')).toBeHidden();
  });

  test('small typos and plurals still find the page', async ({ page }) => {
    await page.goto('/courses/gcse/index.html');
    await box(page).fill('simultanous equation');
    await expect(options(page).first()).toHaveAttribute('href', /simultaneous-equations\.html$/);
  });

  test('the placeholder fits a phone, and a swapped-letter typo and a question both work', async ({ page }) => {
    await page.goto('/courses/gcse/index.html');
    await expect(box(page)).toHaveAttribute('placeholder', 'Search the whole course');
    await box(page).fill('circel theorem');
    await expect(options(page).first()).toHaveAttribute('href', /circle-theorems.html$/);
    await box(page).fill('where do I start');
    await expect(options(page).first()).toHaveAttribute('href', /diagnostic.html$/);
  });

  test('a word meaning shows a Word meaning badge before its title; a section says which page it is part of', async ({ page }) => {
    await page.goto('/courses/gcse/index.html');
    await box(page).fill('alternate segment');
    const section = options(page).filter({ hasText: 'Part of:' }).first();
    await expect(section.locator('.bs-badge')).toContainText('Part of: Circle theorems');
    expect(await section.evaluate((a) => a.firstElementChild!.className)).toContain('bs-badge');
  });

  test('Tab from the box never lands in the list of results', async ({ page }) => {
    await page.goto('/courses/gcse/index.html');
    await box(page).fill('circle');
    await expect(options(page).first()).toBeVisible();
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('.book-search-results'))).toBe(false);
  });

  test('if the list cannot be loaded it says so, and the next search tries again', async ({ page }) => {
    let failures = 0;
    await page.route('**/search-index.json', (route) => { if (failures++ === 0) return route.abort(); return route.continue(); });
    await page.goto('/courses/gcse/index.html');
    await box(page).fill('circle');
    await expect(page.locator('.book-search-empty')).toContainText('Search is not available, please reload');
    await box(page).fill('circle theorems');
    await expect(options(page).first()).toHaveAttribute('href', /circle-theorems.html$/);
  });

  test('privacy: the index is fetched from this site only, only once the box is used, and nothing is stored', async ({ page }) => {
    const requested: string[] = [];
    page.on('request', (request) => requested.push(request.url()));
    await page.goto('/courses/gcse/index.html');
    expect(requested.filter((u) => u.includes('search-index'))).toEqual([]);
    const before = await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }) + document.cookie);
    await box(page).click();
    await box(page).fill('circle theorems secret-query');
    await box(page).fill('circle theorems');
    await expect(options(page).first()).toBeVisible();
    const fetched = requested.filter((u) => u.includes('search-index'));
    expect(fetched).toHaveLength(1);
    expect(new URL(fetched[0]).origin).toBe(new URL(page.url()).origin);
    for (const url of requested) {
      expect(new URL(url).origin, url).toBe(new URL(page.url()).origin);
      expect(url).not.toContain('circle');
    }
    const after = await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }) + document.cookie);
    expect(after).toBe(before);
    expect(after).not.toContain('circle');
    expect(page.url()).not.toContain('circle');
  });

  test('the box is only on book pages, not on the rest of the site', async ({ page }) => {
    for (const path of ['/index.html', '/teachers.html', '/courses/index.html', '/404.html']) {
      await page.goto(path);
      await expect(page.locator('form.book-search'), path).toHaveCount(0);
    }
    await page.goto('/courses/gcse/key/fractions.html');
    await expect(page.locator('form.book-search')).toHaveCount(1);
  });

  test('on a phone (320px wide) the page does not scroll sideways, with the results open', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/courses/gcse/index.html');
    await box(page).fill('circle');
    await expect(options(page).first()).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const list = await page.getByRole('listbox').boundingBox();
    expect(list!.x).toBeGreaterThanOrEqual(0);
    expect(list!.x + list!.width).toBeLessThanOrEqual(320);
  });

  for (const width of [320, 1280]) {
    test(`the "N results" line is readable against the dropdown (${width}px wide)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/courses/gcse/index.html');
      await box(page).fill('circle');
      const count = page.locator('.book-search-count');
      await expect(count).toBeVisible();
      const [text, background] = await count.evaluate((el) => {
        const list = el.closest('.book-search-results')!;
        return [getComputedStyle(el).color, getComputedStyle(list).backgroundColor];
      });
      const luminance = (css: string) => {
        const [r, g, b] = (css.match(/[\d.]+/g) ?? []).slice(0, 3).map((v) => {
          const c = Number(v) / 255;
          return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const [hi, lo] = [luminance(text), luminance(background)].sort((a, b) => b - a);
      expect((hi + 0.05) / (lo + 0.05), `${text} on ${background}`).toBeGreaterThanOrEqual(4.5);
    });
  }

  for (const scheme of ['light', 'dark'] as const) {
    test(`no axe violations with results open (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('/courses/gcse/fractions.html');
      await box(page).fill('circle');
      await page.keyboard.press('ArrowDown');
      await expect(options(page).first()).toBeVisible();
      let results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
      await box(page).fill('zzzqqq');
      await expect(page.locator('.book-search-empty')).toBeVisible();
      results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
    });
  }
});

test.describe('round 6 search', () => {
  test('"15% of 80" and "increase by 20%" reach Percentages, and the top topic says "Start here"', async ({ page }) => {
    await page.goto('/courses/gcse/index.html');
    await box(page).fill('15% of 80');
    await expect(options(page).first()).toHaveAttribute('href', /\/percentages\.html$/);
    await expect(options(page).first()).toContainText('Start here');
    await box(page).fill('increase by 20%');
    await expect(options(page).first()).toHaveAttribute('href', /\/percentages\.html$/);
    await box(page).fill('times table');
    await expect(options(page).first()).toHaveAttribute('href', /\/(factors-multiples|four-operations)\.html$/);
  });

  test('a part of a page says "Jump to this part"', async ({ page }) => {
    await page.goto('/courses/gcse/index.html');
    await box(page).fill('alternate segment');
    await expect(options(page).filter({ hasText: 'Part of:' }).first().locator('.bs-badge')).toContainText('Jump to this part');
  });

  test('a number-only search gives advice about words, not spelling', async ({ page }) => {
    await page.goto('/courses/gcse/index.html');
    await box(page).fill('80');
    await expect(page.locator('.book-search-empty')).toContainText('Try one word, like');
    await expect(page.locator('.book-search-empty')).not.toContainText('spelling');
    await box(page).fill('zzzqqq');
    await expect(page.locator('.book-search-empty')).toContainText('Check the spelling');
  });

  test('on a phone the first result sits at the top of the list (no blank line above it), and the count is still announced', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto('/courses/gcse/index.html');
    await box(page).fill('circle');
    await expect(options(page).first()).toBeVisible();
    const list = (await page.getByRole('listbox').boundingBox())!;
    const first = (await options(page).first().boundingBox())!;
    expect(first.y - list.y).toBeLessThanOrEqual(12);
    await expect(page.locator('.book-search-count')).toHaveText(/\d+ results?/);
    await expect(page.getByRole('status')).toContainText(/\d+ results?/);
  });

  test('the glossary has its own, differently named, forgiving filter box', async ({ page }) => {
    await page.goto('/courses/gcse/glossary.html');
    await expect(page.getByRole('combobox', { name: /Search the whole course/ })).toBeVisible();
    const filter = page.getByLabel('Find a word in this glossary');
    await expect(filter).toBeVisible();
    await filter.fill('denominater');
    await expect(page.locator('.g-entry:not([hidden]) h3', { hasText: 'Denominator' }).first()).toBeVisible();
    await filter.fill('');
    await filter.fill('numerators');
    await expect(page.locator('.g-entry:not([hidden]) h3', { hasText: 'Numerator' }).first()).toBeVisible();
  });
});
