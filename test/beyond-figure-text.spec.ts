// What is measured is each picture's <text> size: the font size in the picture's own units times the drawn width over the
// viewBox width. Subscripts and superscripts are smaller tspans, as indices are in print, and are not held to 12px.
import { test, expect } from './support/fixtures';
import { BEYOND_PAGES } from './support/beyond-pages';

// Figure text a student can read on a small phone, and no label cut off at the edge of its picture or the screen. The sizes
// that hold this are in public/css/book-beyond.css.
const MIN_RENDERED_LABEL_PX = 12;
const MIN_EDGE_GAP_PX = 3;

test.describe(`Beyond A-level figure text is at least ${MIN_RENDERED_LABEL_PX}px on a 320px phone`, () => {
  test.use({ viewport: { width: 320, height: 800 } });

  for (const bookPage of BEYOND_PAGES) {
    test(`${bookPage.path}: figure text is readable and no label is cut off`, async ({ page }) => {
      await page.goto(bookPage.path);
      await page.evaluate(() => document.querySelectorAll('details').forEach((details) => { details.open = true; }));
      const problems = await page.evaluate(({ minPx, MIN_EDGE_GAP_PX }) => Array.from(document.querySelectorAll<SVGSVGElement>('main svg')).flatMap((svg) => {
        const box = svg.getBoundingClientRect();
        const viewBoxWidth = svg.viewBox.baseVal?.width;
        const labels = Array.from(svg.querySelectorAll('text')).filter((label) => label.textContent?.trim());
        if (!box.width || !viewBoxWidth || !labels.length) return []; // not displayed (a picture kept for a term's pop-up), or no words
        const name = svg.getAttribute('aria-labelledby');
        const screen = document.documentElement.clientWidth;
        const offScreen = box.left < -0.5 || box.right > screen + 0.5 ? [`${name} leaves the screen`] : [];
        return offScreen.concat(labels.flatMap((label) => {
          const words = label.textContent?.trim();
          const px = (parseFloat(getComputedStyle(label).fontSize) * box.width) / viewBoxWidth;
          const inked = label.getBoundingClientRect();
          // Some room at the sides, not just inside: the Linux fonts the gate uses are a little wider. Top and bottom are not checked,
          // because a text box includes the font's spare height above and below the letters.
          const cut = inked.left < Math.max(box.left, 0) + MIN_EDGE_GAP_PX || inked.right > Math.min(box.right, screen) - MIN_EDGE_GAP_PX;
          return [...(px < minPx - 0.01 ? [`"${words}" ${px.toFixed(1)}px in ${name}`] : []), ...(cut ? [`"${words}" is cut off in ${name}`] : [])];
        }));
      }), { minPx: MIN_RENDERED_LABEL_PX, MIN_EDGE_GAP_PX });
      expect(problems).toEqual([]);
      // Words past the right of the screen must be reachable by scrolling: clipping the page would hide the end of a long formula.
      const hidden = await page.evaluate(() => Array.from(document.querySelectorAll<HTMLElement>('main .mw, main p'))
        .filter((element) => element.getBoundingClientRect().right > document.documentElement.scrollWidth + 1)
        .map((element) => element.textContent?.trim().slice(0, 60)));
      expect(hidden).toEqual([]);
    });
  }
});
