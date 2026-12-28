// What is measured is each picture's <text> size. Subscripts and superscripts are smaller tspans (72%, label() in
// src/book/alevel/figure-lib.mjs), as indices are in print; they are not held to 12px, here or in the other books.
import { test, expect } from './support/fixtures';
import { FSTATS_PAGES, FSTATS_TOPICS } from './support/fstats-pages';

// Figure text a student can read on a small phone: what is seen is the font size in the picture's own units times the
// drawn width over the viewBox width, so a new figure on a wide canvas, or a box that narrows the column, can shrink it
// without anyone noticing on a laptop. The sizes that hold this are in public/css/book-stats.css and book-fstats.css.
const MIN_RENDERED_LABEL_PX = 12;

test.describe(`Further Statistics figure text is at least ${MIN_RENDERED_LABEL_PX}px on a 320px phone`, () => {
  test.use({ viewport: { width: 320, height: 800 } });

  for (const bookPage of FSTATS_PAGES) {
    test(`${bookPage.path}: no figure text renders under ${MIN_RENDERED_LABEL_PX}px and no picture leaves the screen`, async ({ page }) => {
      await page.goto(bookPage.path);
      await page.evaluate(() => document.querySelectorAll('details').forEach((details) => { details.open = true; }));
      const problems = await page.evaluate((minPx) => Array.from(document.querySelectorAll<SVGSVGElement>('svg.graph-svg')).flatMap((svg) => {
        const box = svg.getBoundingClientRect();
        const viewBoxWidth = svg.viewBox.baseVal?.width;
        if (!box.width || !viewBoxWidth) return []; // not displayed (a picture kept for a term's pop-up)
        const name = svg.getAttribute('aria-labelledby');
        const offScreen = box.left < -0.5 || box.right > document.documentElement.clientWidth + 0.5 ? [`${name} leaves the screen`] : [];
        return offScreen.concat(Array.from(svg.querySelectorAll('text'))
          .filter((label) => label.textContent?.trim())
          .map((label) => ({ words: label.textContent?.trim(), px: (parseFloat(getComputedStyle(label).fontSize) * box.width) / viewBoxWidth }))
          .filter((label) => label.px < minPx - 0.01)
          .map((label) => `"${label.words}" ${label.px.toFixed(1)}px in ${name}`));
      }), MIN_RENDERED_LABEL_PX);
      expect(problems).toEqual([]);
    });
  }

  for (const bookPage of FSTATS_TOPICS) {
    test(`${bookPage.path}: no text in a term's pop-up picture renders under ${MIN_RENDERED_LABEL_PX}px`, async ({ page }) => {
      await page.goto(bookPage.path);
      // The book's script makes the pop-ups, so wait until it answers. A page with no term picture has nothing to wait for.
      await page.waitForFunction(() => {
        const link = Array.from(document.querySelectorAll<HTMLElement>('a.term[data-term]')).find((term) => document.querySelector(`[data-term-figure="${term.dataset.term}"] svg`));
        link?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
        return !link || !!document.querySelector('.term-pop svg');
      });
      const result = await page.evaluate((minPx) => {
        document.querySelectorAll('details').forEach((details) => { details.open = true; });
        let pictures = 0;
        const tooSmall = Array.from(document.querySelectorAll<HTMLAnchorElement>('a.term[data-term]')).flatMap((link) => {
          // the event the book opens its pop-up on; some links are in parts of the page not shown yet, so they cannot take focus
          link.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
          return Array.from(document.querySelectorAll<SVGSVGElement>('.term-pop svg')).flatMap((svg) => {
            const width = svg.getBoundingClientRect().width;
            if (!width) return [];
            pictures += 1;
            return Array.from(svg.querySelectorAll('text'))
              .filter((label) => label.textContent?.trim())
              .map((label) => (parseFloat(getComputedStyle(label).fontSize) * width) / svg.viewBox.baseVal.width)
              .filter((px) => px < minPx - 0.01)
              .map((px) => `${link.dataset.term}: ${px.toFixed(1)}px`);
          });
        });
        return { pictures, tooSmall: [...new Set(tooSmall)], expected: Array.from(document.querySelectorAll<HTMLElement>('a.term[data-term]')).filter((link) => document.querySelector(`[data-term-figure="${link.dataset.term}"] svg`)).length };
      }, MIN_RENDERED_LABEL_PX);
      if (result.expected > 0) expect(result.pictures, 'no pop-up picture was measured').toBeGreaterThan(0);
      expect(result.tooSmall).toEqual([]);
    });
  }
});
