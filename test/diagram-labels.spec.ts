import { test, expect } from './support/fixtures';
import { BOOK_PAGES } from './support/book-pages';

// the owner (4 Dec 2026): diagram labels must be readable. SVG text is authored in the diagram's own units, so what a
// student sees is font-size x (rendered width / viewBox width). Nothing in a GCSE book page may render under this.
const MIN_RENDERED_LABEL_PX = 11;

test.describe('diagram labels are big enough to read at desktop width', () => {
  test.use({ viewport: { width: 1000, height: 800 } });

  for (const bookPage of BOOK_PAGES) {
    test(`${bookPage.path}: no SVG text renders under ${MIN_RENDERED_LABEL_PX}px`, async ({ page }) => {
      await page.goto(bookPage.path);
      await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
      const tooSmall = await page.evaluate((minPx) => {
        const offenders: string[] = [];
        for (const svg of Array.from(document.querySelectorAll('svg'))) {
          const viewBox = svg.viewBox.baseVal;
          const renderedWidth = svg.getBoundingClientRect().width;
          if (!viewBox || !viewBox.width || !renderedWidth) continue; // no viewBox (an icon) or not displayed
          const scale = renderedWidth / viewBox.width;
          for (const label of Array.from(svg.querySelectorAll('text'))) {
            if (!label.textContent?.trim()) continue;
            const renderedPx = parseFloat(getComputedStyle(label).fontSize) * scale;
            if (renderedPx < minPx) offenders.push(`"${label.textContent.trim().slice(0, 20)}" ${renderedPx.toFixed(1)}px in svg ${svg.getAttribute('aria-labelledby') ?? '(untitled)'}`);
          }
        }
        return offenders;
      }, MIN_RENDERED_LABEL_PX);
      expect(tooSmall).toEqual([]);
    });
  }
});
