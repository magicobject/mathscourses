import { test, expect } from './support/fixtures';
import { expectWideFigureText } from './support/wide-figure-text';
import { FMECH_PAGES } from './support/fmech-pages';

// On a phone, the words in a Further Mechanics picture are never under 12px, and none of them is clipped, on top of another
// word, or crossed by a floor, hatching or a force or motion arrow (strings, guides and curves are not checked). All of it is measured on the built pages at 320px, because none of it
// can be seen on a laptop. The sizes are held by public/css/book-fmech.css.
const MIN_RENDERED_LABEL_PX = 12;

/** Faults of every picture displayed inside `selector`. */
const faultsOf = ([selector, minPx]: [string, number]) => Array.from(document.querySelectorAll<SVGSVGElement>(selector))
  .filter((svg) => !svg.closest('[data-term-figures]')) // the hidden store the pop-ups copy from
  .flatMap((svg) => {
    const shown = svg.getBoundingClientRect();
    const viewBoxWidth = svg.viewBox.baseVal?.width;
    if (!shown.width || !viewBoxWidth) return [];
    const name = svg.getAttribute('aria-labelledby') ?? svg.getAttribute('aria-label') ?? '';
    const found: string[] = [];
    if (shown.left < -0.5 || shown.right > window.innerWidth + 0.5) found.push(`runs off the screen: ${name}`);
    const lines = Array.from(svg.querySelectorAll<SVGLineElement>('line.ground, line.ground-hatch, line.force-arrow, line.motion-arrow')).map((line) => {
      const matrix = line.getScreenCTM()!;
      const end = (x: number, y: number) => new DOMPoint(x, y).matrixTransform(matrix);
      return [end(line.x1.baseVal.value, line.y1.baseVal.value), end(line.x2.baseVal.value, line.y2.baseVal.value)];
    });
    // The box of an element includes room above capitals and below the baseline: trim it to the letters.
    const labels = Array.from(svg.querySelectorAll('text')).filter((label) => label.textContent?.trim() && getComputedStyle(label).visibility !== 'hidden').map((label) => {
      const whole = label.getBoundingClientRect();
      return { label, words: label.textContent!.trim(), left: whole.left + 1, right: whole.right - 1, top: whole.top + whole.height * 0.24, bottom: whole.bottom - whole.height * 0.24 };
    });
    const crosses = ([from, to]: DOMPoint[], box: { left: number; right: number; top: number; bottom: number }) => {
      const steps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) * 2) + 1;
      return Array.from({ length: steps + 1 }, (_, i) => i / steps).some((t) => {
        const x = from.x + (to.x - from.x) * t;
        const y = from.y + (to.y - from.y) * t;
        return x > box.left && x < box.right && y > box.top && y < box.bottom;
      });
    };
    labels.forEach((box, index) => {
      const px = (parseFloat(getComputedStyle(box.label).fontSize) * shown.width) / viewBoxWidth;
      if (px < minPx) found.push(`${px.toFixed(1)}px: "${box.words}" in ${name}`);
      if (box.left < shown.left - 1 || box.right > shown.right + 1 || box.top < shown.top - 1 || box.bottom > shown.bottom + 1) found.push(`clipped: "${box.words}" in ${name}`);
      for (const other of labels.slice(index + 1)) {
        if (Math.min(box.right, other.right) - Math.max(box.left, other.left) > 1 && Math.min(box.bottom, other.bottom) - Math.max(box.top, other.top) > 1) found.push(`"${box.words}" on "${other.words}" in ${name}`);
      }
      if (lines.some((line) => crosses(line, box))) found.push(`crossed: "${box.words}" in ${name}`);
    });
    return found;
  });

test.describe('Further Mechanics picture text on a 320px phone', () => {
  test.use({ viewport: { width: 320, height: 800 } });

  for (const bookPage of FMECH_PAGES) {
    test(`${bookPage.path}: picture text is at least ${MIN_RENDERED_LABEL_PX}px and clear`, async ({ page }) => {
      await page.goto(bookPage.path);
      await page.evaluate(() => document.querySelectorAll('details').forEach((details) => { details.open = true; }));
      const faults = await page.evaluate(faultsOf, ['svg:not(.term-pop svg)', MIN_RENDERED_LABEL_PX] as [string, number]);
      const terms = await page.evaluate(() => [...new Set(Array.from(document.querySelectorAll<HTMLElement>('a.term[data-term]'), (link) => link.dataset.term!))]
        .filter((term) => document.querySelector(`[data-term-figure="${term}"] svg`)));
      for (const term of terms) {
        await page.evaluate((id) => document.querySelector(`a.term[data-term="${id}"]`)!.dispatchEvent(new FocusEvent('focusin', { bubbles: true })), term);
        faults.push(...await page.evaluate(faultsOf, ['.term-pop svg', MIN_RENDERED_LABEL_PX] as [string, number]));
      }
      expect(faults).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), 'no sideways scroll').toBeLessThanOrEqual(320);
    });
  }
});

test.describe('Further Mechanics picture text above phone width', () => {
  for (const bookPage of FMECH_PAGES) {
    test(`${bookPage.path}: picture text is at least 12px from 481px to 1280px`, async ({ page }) => {
      await expectWideFigureText(page, bookPage.path);
    });
  }
});

// The same checks (size, clipped, label on label, floor and arrow lines) just past phone width, around the widths where a
// graph's axis names and the two-up "Flip it" boxes change.
test.describe('Further Mechanics pictures stay clear above phone width', () => {
  for (const bookPage of FMECH_PAGES) {
    test(`${bookPage.path}: nothing clipped, overlapping or crossed at 481, 530, 641 and 768px`, async ({ page }) => {
      await page.goto(bookPage.path);
      const faults: string[] = [];
      for (const width of [481, 530, 641, 768]) {
        await page.setViewportSize({ width, height: 800 });
        await page.evaluate(() => {
          document.querySelectorAll('details').forEach((details) => { details.open = true; });
          document.querySelectorAll('.solution').forEach((solution) => solution.classList.add('open'));
        });
        faults.push(...(await page.evaluate(faultsOf, ['svg.mech-fig', MIN_RENDERED_LABEL_PX] as [string, number])).map((fault) => `${width}px: ${fault}`));
      }
      expect(faults).toEqual([]);
    });
  }
});
