import { test, expect } from './support/fixtures';
import { FURTHER_PAGES } from './support/further-pages';

// Figure text a student can read on a small phone: what is seen is the font size in the picture's own units times the
// drawn width over the viewBox width, so a new figure on a wide canvas, or a box that narrows the column, can shrink it
// without anyone noticing on a laptop. The sizes that hold this are in public/css/book-further.css.
const MIN_RENDERED_LABEL_PX = 12;

test.describe(`Further Pure figure text is at least ${MIN_RENDERED_LABEL_PX}px on a 320px phone`, () => {
  test.use({ viewport: { width: 320, height: 800 } });

  for (const bookPage of FURTHER_PAGES) {
    test(`${bookPage.path}: no figure text renders under ${MIN_RENDERED_LABEL_PX}px`, async ({ page }) => {
      await page.goto(bookPage.path);
      await page.evaluate(() => document.querySelectorAll('details').forEach((details) => { details.open = true; }));
      const tooSmall = await page.evaluate((minPx) => Array.from(document.querySelectorAll<SVGSVGElement>('svg.graph-svg')).flatMap((svg) => {
        const width = svg.getBoundingClientRect().width;
        const viewBoxWidth = svg.viewBox.baseVal?.width;
        if (!width || !viewBoxWidth) return []; // not displayed (a pop-up's copy of a glossary picture)
        return Array.from(svg.querySelectorAll('text'))
          .filter((label) => label.textContent?.trim())
          .map((label) => ({ words: label.textContent?.trim(), px: (parseFloat(getComputedStyle(label).fontSize) * width) / viewBoxWidth }))
          .filter((label) => label.px < minPx)
          .map((label) => `"${label.words}" ${label.px.toFixed(1)}px in ${svg.getAttribute('aria-labelledby')}`);
      }), MIN_RENDERED_LABEL_PX);
      expect(tooSmall).toEqual([]);
    });
  }
});
