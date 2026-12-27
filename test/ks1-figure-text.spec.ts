import { test, expect } from './support/fixtures';
import { readdirSync } from 'node:fs';

// Picture text a child can read on a small phone: what is seen is the font size in the picture's own units times the
// drawn width over the viewBox width, so a wide picture in a narrow column shrinks its words without anyone noticing on
// a laptop. Every KS1 page is looked at, with the steps that start hidden shown.
const MIN_RENDERED_LABEL_PX = 12;
const pages = readdirSync('public/courses/ks1').filter((name) => name.endsWith('.html'));

test.describe(`KS1 picture text is at least ${MIN_RENDERED_LABEL_PX}px on a 320px phone`, () => {
  test.use({ viewport: { width: 320, height: 800 } });

  for (const name of pages) {
    test(`/courses/ks1/${name}: no picture text renders under ${MIN_RENDERED_LABEL_PX}px`, async ({ page }) => {
      await page.goto(`/courses/ks1/${name}`);
      await page.evaluate(() => {
        document.querySelectorAll('details').forEach((details) => { details.open = true; });
        document.querySelectorAll('[hidden]').forEach((node) => node.removeAttribute('hidden'));
      });
      const tooSmall = await page.evaluate((minPx) => Array.from(document.querySelectorAll<SVGSVGElement>('svg')).flatMap((svg) => {
        const width = svg.getBoundingClientRect().width;
        if (!width) return []; // not displayed
        const viewBoxWidth = svg.viewBox.baseVal?.width;
        const scale = viewBoxWidth ? width / viewBoxWidth : 1;
        return Array.from(svg.querySelectorAll('text'))
          .filter((label) => label.textContent?.trim() && getComputedStyle(label).visibility !== 'hidden')
          .map((label) => ({ words: label.textContent?.trim(), px: parseFloat(getComputedStyle(label).fontSize) * scale }))
          .filter((label) => label.px < minPx - 0.01)
          .map((label) => `"${label.words}" ${label.px.toFixed(1)}px in ${svg.getAttribute('class')}`);
      }), MIN_RENDERED_LABEL_PX);
      expect(tooSmall).toEqual([]);
    });
  }
});
