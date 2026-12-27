import { test, expect } from './support/fixtures';
import { MECH_PAGES } from './support/mech-pages';

// On a phone, the words in a Mechanics figure are never under 12px, and no floor line or hatching runs through them.
// Both are measured on the built pages at 320px, because neither can be seen on a laptop.
const MIN_RENDERED_LABEL_PX = 12;

test.describe('Mechanics figure text on a 320px phone', () => {
  test.use({ viewport: { width: 320, height: 800 } });

  for (const bookPage of MECH_PAGES) {
    test(`${bookPage.path}: figure text is at least ${MIN_RENDERED_LABEL_PX}px and clear of floor lines and hatching`, async ({ page }) => {
      await page.goto(bookPage.path);
      await page.evaluate(() => document.querySelectorAll('details').forEach((details) => { details.open = true; }));
      const faults = await page.evaluate((minPx) => Array.from(document.querySelectorAll<SVGSVGElement>('svg.graph-svg')).flatMap((svg) => {
        const width = svg.getBoundingClientRect().width;
        const viewBoxWidth = svg.viewBox.baseVal?.width;
        if (!width || !viewBoxWidth) return []; // not displayed (a pop-up's copy of a glossary picture)
        const floorLines = Array.from(svg.querySelectorAll<SVGLineElement>('line.ground, line.ground-hatch')).map((line) => {
          const matrix = line.getScreenCTM()!;
          const end = (x: number, y: number) => new DOMPoint(x, y).matrixTransform(matrix);
          return [end(line.x1.baseVal.value, line.y1.baseVal.value), end(line.x2.baseVal.value, line.y2.baseVal.value)];
        });
        // Whether the segment has any point inside the box, by sampling it every half pixel or so.
        const crosses = ([from, to]: DOMPoint[], box: { left: number; right: number; top: number; bottom: number }) => {
          const steps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) * 2) + 1;
          return Array.from({ length: steps + 1 }, (_, i) => i / steps).some((t) => {
            const x = from.x + (to.x - from.x) * t;
            const y = from.y + (to.y - from.y) * t;
            return x > box.left && x < box.right && y > box.top && y < box.bottom;
          });
        };
        return Array.from(svg.querySelectorAll('text')).filter((label) => label.textContent?.trim()).flatMap((label) => {
          const words = `"${label.textContent?.trim()}" in ${svg.getAttribute('aria-labelledby')}`;
          const found: string[] = [];
          const px = (parseFloat(getComputedStyle(label).fontSize) * width) / viewBoxWidth;
          if (px < minPx) found.push(`${px.toFixed(1)}px: ${words}`);
          // The box of the element includes room above capitals and below the baseline: trim it to the letters.
          const whole = label.getBoundingClientRect();
          const letters = { left: whole.left + 1, right: whole.right - 1, top: whole.top + whole.height * 0.24, bottom: whole.bottom - whole.height * 0.24 };
          if (floorLines.some((line) => crosses(line, letters))) found.push(`on the floor: ${words}`);
          return found;
        });
      }), MIN_RENDERED_LABEL_PX);
      expect(faults).toEqual([]);
    });
  }
});
