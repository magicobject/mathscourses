// The roadmap pilot (owner, 13 Dec 2026): a list of the lesson sections near the top of the page, linked, replacing the
// "On this page" box. Each pilot page is checked against its own numbered headings, light and dark, and at 320px.
import { test, expect } from './support/fixtures';
import AxeBuilder from '@axe-core/playwright';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const PILOTS = ['/courses/a-level-statistics/sampling.html', '/courses/gcse/fractions.html', '/courses/a-level/trig-compound.html'];

for (const path of PILOTS) {
  test(`${path}: the roadmap links every numbered section, before the warm-up, and replaces On this page`, async ({ page }) => {
    await page.goto(path);
    const numbered = await page.locator('main section h2').evaluateAll((hs) =>
      hs.filter((h) => /^\d+\.\s/.test(h.textContent!.trim())).map((h) => `#${h.id}`));
    const links = await page.locator('.roadmap ol a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect(links).toEqual(numbered);
    expect(links.length).toBeGreaterThanOrEqual(4);
    await expect(page.locator('details.toc')).toHaveCount(0);
    // What the old "On this page" box also listed: the practice and review sections, on one line under the plan.
    const also = await page.locator('.roadmap-also a').evaluateAll((as) => as.map((a) => a.textContent));
    expect(also).toContain('Exam style');
    expect(also).toContain('Spot the mistake');
    expect(also.some((t) => /^(Check your knowledge|Warm-up)/.test(t!))).toBe(false);
    const roadmapFirst = await page.evaluate(() => {
      const warm = [...document.querySelectorAll('main h2')].find((h) => /^Warm-up/.test(h.textContent!.trim()))!;
      return Boolean(document.querySelector('.roadmap')!.compareDocumentPosition(warm) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    expect(roadmapFirst).toBe(true);
    await page.locator('.roadmap ol a').nth(1).click();
    await expect(page).toHaveURL(new RegExp(`${links[1]}$`));
  });

  test(`${path}: the roadmap has no axe violations, light and dark, and fits 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(path);
      const results = await new AxeBuilder({ page }).include('.roadmap').analyze();
      expect(results.violations, scheme).toEqual([]);
      const overflow = await page.locator('.roadmap').evaluate((n) => n.scrollWidth - n.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    }
  });
  // Shorter top (owner, 14 Dec 2026): the plan comes straight after the breadcrumb, then the skip bar; the print buttons
  // wait at the end of the page, and on a phone the "Words you need" strip starts closed.
  test(`${path}: the top is breadcrumb, plan, skip bar, then the lesson; the print buttons are the last thing on the page`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('.print-route')).toHaveCount(1);
    const order = await page.evaluate(() => {
      const position = (selector: string) => {
        const node = document.querySelector(selector)!;
        return [...document.querySelectorAll('main *')].indexOf(node);
      };
      const warmUp = [...document.querySelectorAll('main h2')].find((h) => /^Warm-up/.test(h.textContent!.trim()))!;
      return {
        crumbs: position('.crumbs'),
        roadmap: position('.roadmap'),
        fastRoute: position('.fast-route'),
        warmUp: [...document.querySelectorAll('main *')].indexOf(warmUp),
        printRoute: position('.print-route'),
        lastChildIsPrintRoute: document.querySelector('main')!.lastElementChild!.classList.contains('print-route'),
        printInsideFastRoute: document.querySelector('.fast-route .fast-print') !== null,
      };
    });
    expect(order.crumbs).toBeLessThan(order.roadmap);
    expect(order.roadmap).toBeLessThan(order.fastRoute);
    expect(order.fastRoute).toBeLessThan(order.warmUp);
    expect(order.warmUp).toBeLessThan(order.printRoute);
    expect(order.lastChildIsPrintRoute).toBe(true);
    expect(order.printInsideFastRoute).toBe(false);
    await expect(page.locator('.print-route button')).toHaveText(['Print worksheet (questions only)', 'Print with answers']);
  });

  test(`${path}: on a phone the words strip is closed and opens by keyboard; on a wide screen it is open with no summary`, async ({ page }) => {
    await page.goto(path);
    const hasWords = (await page.locator('.words-strip').count()) > 0;
    if (!hasWords) {
      await expect(page.locator('.words-fold')).toHaveCount(0);
      return;
    }
    await page.setViewportSize({ width: 320, height: 800 });
    const fold = page.locator('.words-strip details.words-fold');
    await expect(fold).toHaveCount(1);
    await expect(fold).not.toHaveAttribute('open', '');
    await expect(page.locator('.words-strip h2')).toBeVisible();
    await expect(page.locator('.words-strip dl')).toBeHidden();
    await page.locator('.words-fold > summary').focus();
    await page.keyboard.press('Enter');
    await expect(fold).toHaveAttribute('open', '');
    await expect(page.locator('.words-strip dl')).toBeVisible();
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(fold).toHaveAttribute('open', '');
    await expect(page.locator('.words-fold > summary')).toBeHidden();
    await expect(page.locator('.words-strip dl')).toBeVisible();
  });

  test(`${path}: the new top has no axe violations at 320px, light and dark, words strip closed and open`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(path);
      const check = async (state: string) => {
        const results = await new AxeBuilder({ page }).include('.words-strip').include('.fast-route').include('.print-route').analyze();
        expect(results.violations, `${scheme} ${state}`).toEqual([]);
      };
      await check('closed');
      const summary = page.locator('.words-fold > summary');
      if (await summary.count()) {
        await summary.click();
        await check('open');
      }
      for (const selector of ['.fast-route', '.print-route']) {
        const overflow = await page.locator(selector).evaluate((n) => n.scrollWidth - n.clientWidth);
        expect(overflow, selector).toBeLessThanOrEqual(0);
      }
    }
  });
}

for (const path of PILOTS) {
  test(`${path}: on a phone the words and the reference notes fold away; on a laptop they stay open`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);
    await expect(page.getByRole('link', { name: /^Jump to/ })).toHaveCount(0);
    const folds = page.locator('details.phone-fold');
    expect(await folds.count()).toBeGreaterThanOrEqual(1);
    for (const open of await folds.evaluateAll((ds) => ds.map((d) => (d as HTMLDetailsElement).open))) expect(open).toBe(false);
    const axe = await new AxeBuilder({ page }).include('.phone-fold').analyze();
    expect(axe.violations).toEqual([]);
    await expect(page.getByRole('button', { name: 'Skip the basics' })).toBeVisible();
    await page.setViewportSize({ width: 1280, height: 900 });
    for (const open of await folds.evaluateAll((ds) => ds.map((d) => (d as HTMLDetailsElement).open))) expect(open).toBe(true);
    await expect(page.locator('details.phone-fold > summary').first()).toBeHidden();
  });
}

test('compound angles: on a phone the formula sheet and typing notes fold under their own titles; Before you start stays open', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/courses/a-level/trig-compound.html');
  await expect(page.locator('details.reference-fold > summary')).toHaveText(['Formula sheet', 'How to type your answers']);
  await expect(page.locator('details.reference-fold[open]')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Skip to the lesson' })).toBeVisible();
});

test('sampling: the Skip to the lesson link stays outside any fold on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/courses/a-level-statistics/sampling.html');
  await expect(page.getByRole('link', { name: 'Skip to the lesson' })).toBeVisible();
  await expect(page.locator('details.reference-fold > summary')).toHaveText(['Which exam boards need this?', 'Calculator']);
});

// KS2 rollout (owner, 14 Dec 2026): every mission in a year listed in ROADMAP_YEARS (scripts/build-ks2.mjs) opens with
// "Your mission plan". One page load per mission, at 320px: the plan links every numbered section in order, there is
// no "On this page" box, and axe finds nothing in the plan.
const KS2_MISSIONS = join(__dirname, '..', 'src/book/ks2/missions');
const KS2_ROADMAP_YEARS = [3];
for (const year of KS2_ROADMAP_YEARS) {
  const missions = readdirSync(KS2_MISSIONS).filter((id) => id.startsWith(`y${year}-`) && existsSync(join(KS2_MISSIONS, id, 'page.html')));
  test(`KS2 Year ${year}: there are missions to check`, () => {
    expect(missions.length).toBeGreaterThan(0);
  });
  for (const id of missions) {
    test(`KS2 ${id}: "Your mission plan" links every numbered section, replaces On this page, and passes axe at 320px`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      await page.goto(`/courses/ks2/${id}.html`);
      await expect(page.locator('.roadmap h2')).toHaveText('Your mission plan');
      const numbered = await page.locator('main section h2').evaluateAll((hs) =>
        hs.filter((h) => /^\d+\.\s/.test(h.textContent!.trim())).map((h) => `#${h.id}`));
      const links = await page.locator('.roadmap ol a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
      expect(links.length).toBeGreaterThanOrEqual(2);
      expect(links).toEqual(numbered);
      await expect(page.locator('details.toc')).toHaveCount(0);
      const results = await new AxeBuilder({ page }).include('.roadmap').analyze();
      expect(results.violations).toEqual([]);
      const overflow = await page.locator('.roadmap').evaluate((n) => n.scrollWidth - n.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}

// KS2 Year 4 (owner, 14 Dec 2026): every Year 4 mission opens with "Your mission plan". One page load per mission, at
// 320px: the plan links every numbered section in order, there is no "On this page" box, and axe finds nothing in it.
const YEAR_4_MISSIONS_DIR = join(__dirname, '..', 'src/book/ks2/missions');
const year4MissionIds = readdirSync(YEAR_4_MISSIONS_DIR).filter((id) => id.startsWith('y4-') && existsSync(join(YEAR_4_MISSIONS_DIR, id, 'page.html')));
test('KS2 Year 4: there are missions to check', () => {
  expect(year4MissionIds.length).toBeGreaterThan(0);
});
for (const id of year4MissionIds) {
  test(`KS2 ${id}: "Your mission plan" links every numbered section, replaces On this page, and passes axe at 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(`/courses/ks2/${id}.html`);
    await expect(page.locator('.roadmap h2')).toHaveText('Your mission plan');
    const numbered = await page.locator('main section h2').evaluateAll((hs) =>
      hs.filter((h) => /^\d+\.\s/.test(h.textContent!.trim())).map((h) => `#${h.id}`));
    const links = await page.locator('.roadmap ol a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect(links.length).toBeGreaterThanOrEqual(2);
    expect(links).toEqual(numbered);
    await expect(page.locator('details.toc')).toHaveCount(0);
    const results = await new AxeBuilder({ page }).include('.roadmap').analyze();
    expect(results.violations).toEqual([]);
    const overflow = await page.locator('.roadmap').evaluate((n) => n.scrollWidth - n.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
