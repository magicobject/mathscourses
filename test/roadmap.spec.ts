// The roadmap pilot (owner, 13 Dec 2026): a list of the lesson sections near the top of the page, linked, replacing the
// "On this page" box. Each pilot page is checked against its own numbered headings, light and dark, and at 320px.
import { test, expect } from './support/fixtures';
import AxeBuilder from '@axe-core/playwright';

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
}

for (const path of PILOTS) {
  test(`${path}: on a phone the skip/print bar, the words and the reference notes fold away; on a laptop they stay open`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);
    await expect(page.getByRole('link', { name: /^Jump to/ })).toHaveCount(0);
    const folds = page.locator('details.phone-fold');
    expect(await folds.count()).toBeGreaterThanOrEqual(2);
    for (const open of await folds.evaluateAll((ds) => ds.map((d) => (d as HTMLDetailsElement).open))) expect(open).toBe(false);
    const axe = await new AxeBuilder({ page }).include('.phone-fold').analyze();
    expect(axe.violations).toEqual([]);
    await page.locator('.fast-route summary').click();
    await expect(page.getByRole('button', { name: 'Skip the basics' })).toBeVisible();
    await page.setViewportSize({ width: 1280, height: 900 });
    for (const open of await folds.evaluateAll((ds) => ds.map((d) => (d as HTMLDetailsElement).open))) expect(open).toBe(true);
    await expect(page.locator('details.phone-fold > summary').first()).toBeHidden();
  });
}
