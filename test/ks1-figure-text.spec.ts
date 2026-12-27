import { test, expect } from './support/fixtures';
import { existsSync, readdirSync } from 'node:fs';

// Picture text a child can read on a small phone: what is seen is the font size in the picture's own units times the
// drawn width over the viewBox width, so a wide picture in a narrow column shrinks its words without anyone noticing on
// a laptop. Every KS1 page is looked at, with the steps that start hidden shown. The number square is not a drawing but
// a grid of buttons, so its numbers are read too.
const MIN_RENDERED_LABEL_PX = 12;
// From the sources, not public/: the specs load before the server has built the site.
const missions = readdirSync('src/book/ks1/missions').filter((id) => existsSync(`src/book/ks1/missions/${id}/page.html`));
const pages = ['index', 'stage-preview', 'answers-preview', 'feedback-preview', ...missions].map((id) => `${id}.html`);

test.describe(`KS1 picture text is at least ${MIN_RENDERED_LABEL_PX}px on a 320px phone`, () => {
  test.use({ viewport: { width: 320, height: 800 } });

  for (const name of pages) {
    test(`/courses/ks1/${name}: no picture text renders under ${MIN_RENDERED_LABEL_PX}px`, async ({ page }) => {
      await page.goto(`/courses/ks1/${name}`);
      await page.evaluate(() => {
        document.querySelectorAll('details').forEach((details) => { details.open = true; });
        document.querySelectorAll('[hidden]').forEach((node) => node.removeAttribute('hidden'));
      });
      await page.addStyleTag({ content: '.ladder,.wrong,.options,.solution{display:block !important}' });
      const tooSmall = await page.evaluate((minPx) => Array.from(document.querySelectorAll<SVGSVGElement>('svg')).flatMap((svg) => {
        const width = svg.getBoundingClientRect().width;
        if (!width) return svg.querySelector('text') && !svg.closest('.term-pop') ? [`a picture with words is not shown: ${svg.getAttribute('class')}`] : [];
        const viewBoxWidth = svg.viewBox.baseVal?.width;
        const scale = viewBoxWidth ? width / viewBoxWidth : 1;
        return Array.from(svg.querySelectorAll('text'))
          .filter((label) => label.textContent?.trim() && getComputedStyle(label).visibility !== 'hidden')
          .map((label) => ({ words: label.textContent?.trim(), px: parseFloat(getComputedStyle(label).fontSize) * scale }))
          .filter((label) => label.px < minPx - 0.01)
          .map((label) => `"${label.words}" ${label.px.toFixed(1)}px in ${svg.getAttribute('class')}`);
      }), MIN_RENDERED_LABEL_PX);
      expect(tooSmall).toEqual([]);
      // The number square: the size, and each number inside its square.
      const cells = await page.locator('.ks1-nt-cell').evaluateAll((all, minPx) => all.flatMap((cell) => {
        const px = parseFloat(getComputedStyle(cell).fontSize);
        return px < minPx - 0.01 || cell.scrollWidth > cell.clientWidth ? [`"${cell.textContent}" ${px.toFixed(1)}px, ${cell.scrollWidth} in ${cell.clientWidth}`] : [];
      }), MIN_RENDERED_LABEL_PX);
      expect(cells).toEqual([]);
    });
  }

  test('/courses/ks1/y2-length.html: the ruler numbers are there to be measured', async ({ page }) => {
    await page.goto('/courses/ks1/y2-length.html');
    expect(await page.locator('svg.ks1-gauge-ruler text').count()).toBeGreaterThan(10);
  });
  test('/courses/ks1/y2-count-steps.html: the number square is there to be measured', async ({ page }) => {
    await page.goto('/courses/ks1/y2-count-steps.html');
    expect(await page.locator('.ks1-nt-cell').count()).toBeGreaterThan(9);
  });
});
