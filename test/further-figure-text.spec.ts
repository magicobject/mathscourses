import { test, expect } from './support/fixtures';
import type { Page } from '@playwright/test';
import { FURTHER_PAGES } from './support/further-pages';

// Figure text a student can read on a small phone: what is seen is the font size in the picture's own units times the
// drawn width over the viewBox width, so a new figure on a wide canvas, or a box that narrows the column, can shrink it
// without anyone noticing on a laptop. The sizes that hold this are in public/css/book-further.css.
const MIN_RENDERED_LABEL_PX = 12;

async function openFolds(page: Page): Promise<void> {
  await page.evaluate(() => document.querySelectorAll('details').forEach((details) => { details.open = true; }));
  await page.evaluate(() => document.querySelectorAll<HTMLElement>('.solution, [hidden]').forEach((part) => {
    if (!part.closest('[data-term-figures]') && part.querySelector('svg')) part.hidden = false;
  }));
}

/** Labels, as "words" 9.9px, drawn under the minimum: the font size in the picture's units times drawn width over viewBox width. */
function tooSmallLabels(page: Page, pictures: string): Promise<string[]> {
  return page.evaluate(([selector, minPx]) => Array.from(document.querySelectorAll<SVGSVGElement>(selector as string)).flatMap((svg) => {
    const width = svg.getBoundingClientRect().width;
    const viewBoxWidth = svg.viewBox.baseVal?.width;
    if (!width || !viewBoxWidth) return []; // not displayed (a pop-up's stored copy of a glossary picture)
    return Array.from(svg.querySelectorAll('text'))
      .filter((label) => label.textContent?.trim())
      .map((label) => ({ words: label.textContent?.trim(), px: (parseFloat(getComputedStyle(label).fontSize) * width) / viewBoxWidth }))
      .filter((label) => label.px < (minPx as number) - 0.05)
      .map((label) => `"${label.words}" ${label.px.toFixed(1)}px in ${svg.getAttribute('aria-labelledby') ?? svg.getAttribute('aria-label')}`);
  }), [pictures, MIN_RENDERED_LABEL_PX]);
}

test.describe(`Further Pure figure text is at least ${MIN_RENDERED_LABEL_PX}px on a 320px phone`, () => {
  test.use({ viewport: { width: 320, height: 800 } });

  for (const bookPage of FURTHER_PAGES) {
    test(`${bookPage.path}: no figure text renders under ${MIN_RENDERED_LABEL_PX}px`, async ({ page }) => {
      await page.goto(bookPage.path);
      await openFolds(page);
      expect(await tooSmallLabels(page, 'svg.graph-svg')).toEqual([]);
    });
  }
});

// Above phone width the fault is the opposite of a narrow screen: pictures held smaller than their labels are drawn for
// (question pictures, glossary cards). Sizes as drawn, so a sub- or superscript counts with its parent label.
for (const width of [481, 560, 768, 1280]) {
  test.describe(`Further Pure figure text is at least ${MIN_RENDERED_LABEL_PX}px at ${width}px`, () => {
    test.use({ viewport: { width, height: 800 } });

    for (const bookPage of FURTHER_PAGES) {
      test(`${bookPage.path}: no figure text renders under ${MIN_RENDERED_LABEL_PX}px`, async ({ page }) => {
        await page.goto(bookPage.path);
        await openFolds(page);
        expect(await tooSmallLabels(page, 'svg.graph-svg')).toEqual([]);
      });
    }

    test('the pictures in the glossary pop-ups too', async ({ page }) => {
      // the pictures of one topic page's dotted words, each opened
      await page.goto('/courses/further-pure/hyperbolic-functions.html');
      const terms = await page.evaluate(() => Array.from(new Set(Array.from(document.querySelectorAll<HTMLElement>('main a.term[data-term]'), (link) => link.dataset.term ?? '')))
        .filter((term) => document.querySelector(`[data-term-figure="${term}"] svg`)));
      expect(terms.length).toBeGreaterThan(0);
      for (const term of terms.slice(0, 8)) {
        // dispatched, not clicked: the first use of a word can sit in a folded section, which this does not test
        await page.locator(`main a.term[data-term="${term}"]`).first().dispatchEvent('click');
        await expect(page.locator('.term-pop svg').first(), term).toBeVisible();
        expect(await tooSmallLabels(page, '.term-pop svg'), term).toEqual([]);
        await page.keyboard.press('Escape');
      }
    });
  });
}
