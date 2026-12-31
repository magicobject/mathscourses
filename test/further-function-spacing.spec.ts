import { test, expect } from './support/fixtures';

// The build sets a function name off with thin spaces ("a sin x": scripts/book-math.mjs). On a phone those spaces must never
// put a formula in a scroll box that would not be in one without them: it is drawn a little smaller (public/js/wide-boxes.mjs).
const FUNCTION_NAME_SPACE = '<mspace width="0.1667em"></mspace>';
const SMALLEST_FORMULA_PX = 12;

for (const topic of ['second-order-homogeneous', 'polar-area']) {
  const path = `/courses/further-pure/${topic}.html`;

  test(`${path}: the spaces around function names put no more formulas in scroll boxes on a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    const countScrollingFormulas = async () => {
      await page.addStyleTag({ content: '.ladder, .wrong, .options, .solution, [hidden] { display: block !important; visibility: visible !important; }' });
      return page.evaluate(async () => {
        document.querySelectorAll('details').forEach((fold) => { fold.open = true; });
        for (let frame = 0; frame < 4; frame += 1) await new Promise((done) => requestAnimationFrame(done));
        return [...document.querySelectorAll('.scroll-own, .eq')].filter((box) => box.scrollWidth > box.clientWidth + 1).length;
      });
    };
    await page.goto(path);
    const scrollingWithSpaces = await countScrollingFormulas();
    const smallerSizesPx = await page.locator('math[data-drawn-smaller]').evaluateAll((formulas) => formulas.map((formula) => parseFloat(getComputedStyle(formula).fontSize)));
    expect(smallerSizesPx.length).toBeGreaterThan(0);
    expect(Math.min(...smallerSizesPx)).toBeGreaterThanOrEqual(SMALLEST_FORMULA_PX);

    await page.route(`**${path}`, async (route) => {
      const response = await route.fetch();
      const html = await response.text();
      expect(html).toContain(FUNCTION_NAME_SPACE);
      await route.fulfill({ response, body: html.replaceAll(FUNCTION_NAME_SPACE, '') });
    });
    await page.goto(path);
    expect(scrollingWithSpaces).toBeLessThanOrEqual(await countScrollingFormulas());
  });

  test(`${path}: on a wide screen every formula is drawn at its full size`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(path);
    await expect(page.locator('main math').first()).toBeVisible();
    await expect(page.locator('main :is(p, .eq) > math[data-drawn-smaller]')).toHaveCount(0);
  });
}

// At 125% screen scaling a box can be a fraction of a pixel wide, and the browser then rounds its formula's width up: that is not "too wide".
test('/courses/further-pure/second-order-homogeneous.html: an equation that fits a box of 612.5px keeps its full size', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/courses/further-pure/second-order-homogeneous.html');
  await page.addStyleTag({ content: '.eq { box-sizing: content-box !important; width: 612.5px !important; }' });
  const spacedEquations = page.locator('main .eq:visible > math:has(mspace)');
  await expect.poll(() => spacedEquations.first().evaluate((formula) => formula.scrollWidth)).toBe(613);
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  await expect(page.locator('main .eq > math[data-drawn-smaller]')).toHaveCount(0);
});
