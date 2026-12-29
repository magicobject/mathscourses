import { test, expect } from './support/fixtures';
import { FSTATS_PAGES, FSTATS_TOPICS } from './support/fstats-pages';

// Figure text a student can read on any screen: what is seen is the font size in the picture's own units times the drawn
// width over the viewBox width, so a new figure on a wide canvas, or a box that narrows the column, can shrink it without
// anyone noticing on a laptop. The widths are phones (320, 390), just above the phone rules (481, 560), a tablet and a
// laptop. A label is held to 12px; a subscript or superscript (a smaller tspan) to 10px. The sizes that hold this are
// in public/css/book-stats.css and book-fstats.css.
const MIN_RENDERED_LABEL_PX = 12;
const MIN_RENDERED_INDEX_PX = 10;
const WIDTHS = [320, 390, 481, 560, 768, 1280];

test.describe(`Further Statistics figure text is at least ${MIN_RENDERED_LABEL_PX}px at every width`, () => {

  for (const bookPage of FSTATS_PAGES) {
    test(`${bookPage.path}: no figure text renders under ${MIN_RENDERED_LABEL_PX}px and no picture leaves the screen`, async ({ page }) => {
      await page.goto(bookPage.path);
      // Open every solution, and show what the page keeps hidden until asked (but not the pop-ups' picture store).
      await page.evaluate(() => {
        document.querySelectorAll('details').forEach((details) => { details.open = true; });
        document.querySelectorAll('[hidden]:not([data-term-figures])').forEach((element) => element.removeAttribute('hidden'));
      });
      const problems: string[] = [];
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 800 });
        const found = await page.evaluate(({ minPx, minIndexPx }) => Array.from(document.querySelectorAll<SVGSVGElement>('svg.graph-svg')).flatMap((svg) => {
        const box = svg.getBoundingClientRect();
        const viewBoxWidth = svg.viewBox.baseVal?.width;
        if (!box.width || !viewBoxWidth) return []; // not displayed (a picture kept for a term's pop-up)
        const name = svg.getAttribute('aria-labelledby');
        const offScreen = box.left < -0.5 || box.right > document.documentElement.clientWidth + 0.5 ? [`${name} leaves the screen`] : [];
        return offScreen.concat(Array.from(svg.querySelectorAll('text, tspan[font-size]'))
          .filter((label) => label.textContent?.replace(/\u200b/g, '').trim())
          .map((label) => ({ words: label.textContent?.trim(), min: label.tagName === 'tspan' ? minIndexPx : minPx, px: (parseFloat(getComputedStyle(label).fontSize) * box.width) / viewBoxWidth }))
          .filter((label) => label.px < label.min - 0.01)
          .map((label) => `"${label.words}" ${label.px.toFixed(1)}px in ${name}`));
      }), { minPx: MIN_RENDERED_LABEL_PX, minIndexPx: MIN_RENDERED_INDEX_PX });
        problems.push(...found.map((problem) => `${width}px: ${problem}`));
      }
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
      const tooSmallAtAnyWidth: string[] = [];
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 800 });
        const result = await page.evaluate(({ minPx, minIndexPx }) => {
        document.querySelectorAll('details').forEach((details) => { details.open = true; });
        let pictures = 0;
        const tooSmall = Array.from(document.querySelectorAll<HTMLAnchorElement>('a.term[data-term]')).flatMap((link) => {
          // the event the book opens its pop-up on; some links are in parts of the page not shown yet, so they cannot take focus
          link.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
          return Array.from(document.querySelectorAll<SVGSVGElement>('.term-pop svg')).flatMap((svg) => {
            const width = svg.getBoundingClientRect().width;
            if (!width) return [];
            pictures += 1;
            return Array.from(svg.querySelectorAll('text, tspan[font-size]'))
              .filter((label) => label.textContent?.replace(/\u200b/g, '').trim())
              .map((label) => ({ min: label.tagName === 'tspan' ? minIndexPx : minPx, px: (parseFloat(getComputedStyle(label).fontSize) * width) / svg.viewBox.baseVal.width }))
              .filter((label) => label.px < label.min - 0.01)
              .map((label) => `${link.dataset.term}: ${label.px.toFixed(1)}px`);
          });
        });
        return { pictures, tooSmall: [...new Set(tooSmall)], expected: Array.from(document.querySelectorAll<HTMLElement>('a.term[data-term]')).filter((link) => document.querySelector(`[data-term-figure="${link.dataset.term}"] svg`)).length };
      }, { minPx: MIN_RENDERED_LABEL_PX, minIndexPx: MIN_RENDERED_INDEX_PX });
        if (result.expected > 0) expect(result.pictures, 'no pop-up picture was measured').toBeGreaterThan(0);
        tooSmallAtAnyWidth.push(...result.tooSmall.map((problem) => `${width}px: ${problem}`));
      }
      expect(tooSmallAtAnyWidth).toEqual([]);
    });
  }
});
