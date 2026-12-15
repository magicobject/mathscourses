import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { ALEVEL_TOPICS } from './support/alevel-pages';

// A-level papers allow a calculator, so every topic page offers the scientific one. It is ONE calculator for the page,
// opened from a small round icon button above the Top button (not a wide button under every question, as on the GCSE pages).
const PAGE = '/courses/a-level/trig-graphs.html';
const fab = (page: Page) => page.getByRole('button', { name: 'Calculator', exact: true });
const panel = (page: Page) => page.getByRole('dialog', { name: 'Calculator' });
const key = (page: Page, name: string) => panel(page).getByRole('button', { name, exact: true });

/** Open the page and scroll to the first question, where the icon appears (it stays hidden over the title and intro). */
async function visit(page: Page) {
  await page.goto(PAGE);
  await page.locator('.q').first().scrollIntoViewIfNeeded();
}

/** Scroll far enough down for the Top button to show, as it only appears after a screenful or two. */
async function scrollDown(page: Page) {
  await page.locator('.q').first().scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 1300));
  await expect(page.locator('.to-top')).toBeVisible();
}

test.describe('the scientific calculator on every A-level topic page', () => {
  for (const topic of ALEVEL_TOPICS) {
    test(`${topic.path} has one calculator icon, no per-question buttons, and the scientific keypad`, async ({ page }) => {
      await page.goto(topic.path);
      await expect(page.locator('.calc-fab')).toHaveCount(1);
      await expect(page.locator('.calc-toggle, .q-calc')).toHaveCount(0);
      await page.locator('.q, .worked').first().scrollIntoViewIfNeeded();
      await fab(page).click();
      await expect(key(page, 'sin, sine')).toBeVisible();
    });
  }
});

test('only the <main> element of an A-level topic page sets the calculator, so the page gets one scientific keypad', () => {
  const { readFileSync } = require('node:fs');
  const { join } = require('node:path');
  const bad: string[] = [];
  for (const topic of ALEVEL_TOPICS) {
    const src = readFileSync(join(__dirname, '..', 'src', 'pages', topic.path.replace(/^\//, '')), 'utf8') as string;
    const marks = src.match(/data-calc="[a-z]*"/g) ?? [];
    if (marks.length !== 1 || !/^<main[^>]*data-calc="scientific"/.test(src)) bad.push(`${topic.path}: ${marks.join(' ')}`);
  }
  expect(bad).toEqual([]);
});

test('the GCSE book keeps its per-question Calculator buttons and has no floating icon', async ({ page }) => {
  await page.goto('/courses/gcse/percentages.html');
  await expect(page.locator('.calc-toggle').first()).toBeVisible();
  await expect(page.locator('.calc-fab')).toHaveCount(0);
});

test('a page with no calculator setting gets no icon', async ({ page }) => {
  await page.goto('/courses/a-level/how-to-use.html');
  await expect(page.locator('.calc-fab')).toHaveCount(0);
});

test.describe('where the icon sits', () => {
  for (const width of [320, 375, 1280]) {
    test(`at ${width}px it is a 44px target stacked above Top, overlapping nothing, with no sideways scroll`, async ({ page }) => {
      await page.setViewportSize({ width, height: width > 700 ? 800 : 667 });
      await visit(page);
      await scrollDown(page);
      await expect(fab(page)).toBeVisible();
      const f = (await fab(page).boundingBox())!;
      const t = (await page.locator('.to-top').boundingBox())!;
      expect(f.width).toBeGreaterThanOrEqual(44);
      expect(f.height).toBeGreaterThanOrEqual(44);
      expect(f.y + f.height, 'icon is above Top').toBeLessThanOrEqual(t.y);
      expect(f.x + f.width, 'icon is on screen').toBeLessThanOrEqual(width);
      expect(f.y).toBeGreaterThanOrEqual(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }

  test('on a phone it stays hidden over the title and intro and appears with the first question, and stays', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE);
    await expect(fab(page)).toBeHidden();
    await page.locator('.q').first().scrollIntoViewIfNeeded();
    await expect(fab(page)).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(fab(page)).toBeVisible();
  });

  test('on a phone Top fades over a clue but the calculator icon never does', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await visit(page);
    const q = page.locator('.q').nth(3);
    await q.locator('.btn-stuck').scrollIntoViewIfNeeded();
    await q.locator('.btn-stuck').click();
    await page.evaluate(() => {
      const li = document.querySelector('.rungs li')!;
      window.scrollTo(0, li.getBoundingClientRect().top + window.scrollY - (window.innerHeight - 230));
    });
    await expect(page.locator('.to-top')).toHaveClass(/top-fade/);
    await expect(fab(page)).toBeVisible();
    await expect(fab(page)).not.toHaveClass(/top-fade/);
    expect(await fab(page).evaluate((n) => getComputedStyle(n).opacity)).toBe('1');
  });

  test('at 1280px the icon is a pill labelled Calculator; on a phone it is the icon alone, and it turns into a cross when open', async ({ page }) => {
    await visit(page);
    await expect(fab(page)).toContainText('Calculator');
    expect((await fab(page).boundingBox())!.width).toBeGreaterThan(100);
    await fab(page).click();
    await expect(fab(page).locator('.ic-x')).toBeVisible();
    await expect(fab(page).locator('.ic-calc')).toBeHidden();
    await page.setViewportSize({ width: 375, height: 700 });
    await page.reload();
    await page.locator('.q').first().scrollIntoViewIfNeeded();
    await expect(fab(page)).toBeVisible();
    expect((await fab(page).boundingBox())!.width).toBe(44);
  });

  test('on a phone it never covers a Check button', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await visit(page);
    const q = page.locator('.q').nth(3);
    await q.locator('.btn-stuck').scrollIntoViewIfNeeded();
    await q.locator('.btn-stuck').click();
    await q.locator('.q-input').focus();
    await page.waitForTimeout(300);
    await expect(fab(page)).toBeVisible();
    const f = (await fab(page).boundingBox())!;
    for (const check of await page.locator('.q-form .btn-check:visible').all()) {
      const c = (await check.boundingBox())!;
      const overlap = c.x < f.x + f.width && c.x + c.width > f.x && c.y < f.y + f.height && c.y + c.height > f.y;
      expect(overlap, 'the calculator icon overlaps a Check button').toBe(false);
    }
  });
});

test.describe('opening and closing', () => {
  test('keyboard: Enter opens it with focus inside, typed keys work, Escape closes and focus returns to the icon', async ({ page }) => {
    await visit(page);
    await expect(fab(page)).toHaveAttribute('aria-expanded', 'false');
    await expect(panel(page)).toBeHidden();
    await fab(page).focus();
    await page.keyboard.press('Enter');
    await expect(fab(page)).toHaveAttribute('aria-expanded', 'true');
    await expect(panel(page)).toBeFocused();
    await page.keyboard.type('sin30=');
    await expect(panel(page).locator('.calc-result')).toHaveText('0.5');
    await page.keyboard.press('Escape');
    await expect(panel(page)).toBeHidden();
    await expect(fab(page)).toHaveAttribute('aria-expanded', 'false');
    await expect(fab(page)).toBeFocused();
  });

  test('the icon, the Close key and Escape from the icon all close it, and it does not trap focus', async ({ page }) => {
    await visit(page);
    await fab(page).click();
    await expect(panel(page)).toBeVisible();
    await fab(page).click();
    await expect(panel(page)).toBeHidden();
    await fab(page).click();
    await key(page, 'Close calculator').click();
    await expect(panel(page)).toBeHidden();
    await expect(fab(page)).toBeFocused();
    await fab(page).click();
    await fab(page).focus();
    await page.keyboard.press('Escape');
    await expect(panel(page)).toBeHidden();
    await fab(page).click();
    await expect(panel(page)).not.toHaveAttribute('aria-modal', /.*/);
    await page.evaluate(() => (document.querySelector('.calc-dismiss') as HTMLElement).focus());
    await page.keyboard.press('Tab');
    await expect(page.locator('.calc-dismiss')).not.toBeFocused(); // Tab moves on to the next key
  });

  test('it keeps its sum while the page is open, is the same calculator for every question, and starts closed on a new visit', async ({ page }) => {
    await visit(page);
    await fab(page).click();
    await page.keyboard.type('6*7');
    await key(page, 'Close calculator').click();
    await page.locator('.q').nth(5).scrollIntoViewIfNeeded();
    await fab(page).click();
    await expect(panel(page).locator('.calc-expr')).toHaveText('6 × 7');
    expect(await page.evaluate(() => Object.keys(window.localStorage).filter((k) => /calc/i.test(k)))).toEqual([]);
    await page.reload();
    await expect(panel(page)).toBeHidden();
    await page.locator('.q').first().scrollIntoViewIfNeeded();
    await fab(page).click();
    await expect(panel(page).locator('.calc-expr')).toHaveText('');
  });
});

test('the icon is among the first Tab stops, not the last (and Tab reveals it even before the first question)', async ({ page }) => {
  await page.goto(PAGE);
  let stops = 0;
  // Every A-level topic page has the roadmap now, so there is no "On this page" box: the icon follows Reading options.
  let readingOptionsStop = -1;
  let fabStop = -1;
  while (stops < 80 && fabStop < 0) {
    await page.keyboard.press('Tab');
    stops += 1;
    const here = await page.evaluate(() => document.activeElement?.classList.contains('calc-fab') ? 'fab' : document.activeElement?.matches('.read-tools > summary') ? 'reading' : '');
    if (here === 'reading') readingOptionsStop = stops;
    if (here === 'fab') fabStop = stops;
  }
  await expect(page.locator('details.toc')).toHaveCount(0);
  expect(readingOptionsStop, 'found Reading options').toBeGreaterThan(0);
  expect(fabStop - readingOptionsStop, 'the icon comes straight after Reading options').toBeLessThanOrEqual(2);
});

test.describe('the open keypad leaves the work in view', () => {
  test('on a phone it is a compact sheet, the page scrolls clear of it, and the question in use sits above it', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await visit(page);
    const q = page.locator('.q').nth(3);
    await q.locator('.q-input').scrollIntoViewIfNeeded();
    await q.locator('.q-input').focus();
    await fab(page).click();
    // The page reacts to the sheet opening (padding, then scrolling the question clear) a moment later: on a busy machine that
    // can be after the click returns. Poll until the layout has settled, then require exactly the same things as before.
    await expect.poll(async () => {
      const box = (await panel(page).boundingBox())!;
      const text = (await q.locator('.qtext').boundingBox())!;
      const pad = await page.evaluate(() => parseFloat(document.body.style.paddingBottom));
      return {
        sheetIsCompact: box.height <= 520,
        questionStartsOnScreen: text.y >= 0,
        questionIsAboveKeypad: text.y + text.height <= box.y,
        pageScrollsClearOfSheet: pad >= box.height - 1,
      };
    }, 'the sheet is compact, the question sits above it and the page scrolls clear of it').toEqual({
      sheetIsCompact: true,
      questionStartsOnScreen: true,
      questionIsAboveKeypad: true,
      pageScrollsClearOfSheet: true,
    });
    await key(page, 'Close calculator').click();
    expect(await page.evaluate(() => document.body.style.paddingBottom)).toBe('');
  });

  test('at 1280px the page column moves left, so the keypad covers no Check button, and Top stays', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await visit(page);
    await scrollDown(page);
    await fab(page).click();
    const box = (await panel(page).boundingBox())!;
    for (const check of await page.locator('.q-form .btn-check:visible').all()) {
      const c = (await check.boundingBox())!;
      expect(c.x + c.width, 'a Check button is clear of the keypad').toBeLessThanOrEqual(box.x);
    }
    await expect(page.locator('.to-top')).toBeVisible();
  });

  test('on a phone Top is out of the way while the sheet is open', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await visit(page);
    await scrollDown(page);
    await fab(page).click();
    await expect(page.locator('.to-top')).toBeHidden();
  });
});

test.describe('degrees and radians', () => {
  test('it starts in degrees and the DEG | RAD switch changes sin, cos and tan to radians, and says which is pressed', async ({ page }) => {
    await visit(page);
    await fab(page).click();
    const result = panel(page).locator('.calc-result');
    await page.keyboard.type('sin30=');
    await expect(result).toHaveText('0.5');
    const deg = key(page, 'DEG');
    const radians = key(page, 'RAD');
    await expect(deg).toHaveAttribute('aria-pressed', 'true');
    await expect(radians).toHaveAttribute('aria-pressed', 'false');
    await radians.click();
    await expect(radians).toHaveAttribute('aria-pressed', 'true');
    await expect(deg).toHaveAttribute('aria-pressed', 'false');
    await expect(result).toHaveText(''); // the old answer was worked out in degrees
    await key(page, 'Clear').click();
    await panel(page).focus();
    await page.keyboard.type('sin30=');
    await expect(result).toHaveText('−0.9880316241');
    await key(page, 'Clear').click();
    await panel(page).focus();
    await page.keyboard.type('cospi=');
    await expect(result).toHaveText('−1');
    await key(page, 'Clear').click();
    await key(page, 'tan⁻¹, inverse tangent').click();
    await page.keyboard.type('1)=');
    await expect(result).toHaveText('0.7853981634');
    await deg.click();
    await expect(deg).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('the open calculator is accessible', () => {
  for (const scheme of ['light', 'dark'] as const) {
    test(`no axe violations at 320px, ${scheme}, open with a result showing; it scrolls inside itself, not the page`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize({ width: 320, height: 568 });
      await visit(page);
      await fab(page).click();
      await page.keyboard.type('6*7=');
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.help} ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
      const box = (await panel(page).boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(320);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height).toBeLessThanOrEqual(568);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      expect(await panel(page).evaluate((n) => getComputedStyle(n).overflowY)).toBe('auto');
    });
  }

  test('the icon has a visible focus ring', async ({ page }) => {
    await visit(page);
    await fab(page).focus();
    const outline = await fab(page).evaluate((n) => `${getComputedStyle(n).outlineStyle} ${getComputedStyle(n).outlineWidth}`);
    expect(outline).toBe('solid 3px');
  });
});

test.describe('the e and eˣ keys', () => {
  const result = (page: Page) => panel(page).locator('.calc-result');
  const expr = (page: Page) => panel(page).locator('.calc-expr');

  test('the keys are named for a screen reader, and eˣ 1 is e', async ({ page }) => {
    await visit(page);
    await fab(page).click();
    await expect(key(page, 'eˣ, e to the power x')).toBeVisible();
    await expect(key(page, 'e, the number e')).toBeVisible();
    await key(page, 'eˣ, e to the power x').click(); // function first, like sin( : the bracket closes itself at equals
    await key(page, '1').click();
    await key(page, 'equals').click();
    await expect(result(page)).toHaveText('2.718281828');
  });

  test('eˣ opens a bracket like the other function keys, so ln(eˣ) gives the number back', async ({ page }) => {
    await visit(page);
    await fab(page).click();
    await key(page, 'ln, natural log').click();
    await key(page, 'eˣ, e to the power x').click();
    await key(page, '7').click();
    await key(page, 'equals').click();
    await expect(expr(page)).toHaveText('ln(e^(7');
    await expect(result(page)).toHaveText('7');
  });

  test('the e key alone is 2.718281828, and it can be followed by a function key', async ({ page }) => {
    await visit(page);
    await fab(page).click();
    await key(page, 'e, the number e').click();
    await key(page, 'equals').click();
    await expect(result(page)).toHaveText('2.718281828');
    await key(page, 'Clear').click();
    await key(page, 'e, the number e').click();
    await key(page, 'ln, natural log').click();
    await key(page, 'e, the number e').click();
    await key(page, 'equals').click(); // e ln(e) = e
    await expect(result(page)).toHaveText('2.718281828');
  });

  test('typing works too: e alone, and e^ with a bracket', async ({ page }) => {
    await visit(page);
    await fab(page).click();
    await page.keyboard.type('e=');
    await expect(result(page)).toHaveText('2.718281828');
    await key(page, 'Clear').click();
    await panel(page).focus();
    await page.keyboard.type('e^(2)=');
    await expect(result(page)).toHaveText('7.389056099');
  });

  for (const width of [320, 375]) {
    test(`the keys fit the sheet at ${width}px and the sheet stays no taller than before`, async ({ page }) => {
      await page.setViewportSize({ width, height: 700 });
      await visit(page);
      await fab(page).click();
      const box = (await panel(page).boundingBox())!;
      expect(box.height).toBeLessThanOrEqual(520);
      for (const name of ['eˣ, e to the power x', 'e, the number e']) {
        const k = (await key(page, name).boundingBox())!;
        expect(k.x).toBeGreaterThanOrEqual(0);
        expect(k.x + k.width).toBeLessThanOrEqual(width);
        expect(k.width).toBeGreaterThanOrEqual(40);
        expect(k.height).toBeGreaterThanOrEqual(36);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }
});
