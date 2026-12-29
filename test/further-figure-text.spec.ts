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

/** How many of these pictures are on screen, so that a test cannot pass by measuring nothing. */
function shownPictures(page: Page, pictures: string): Promise<number> {
  return page.evaluate((selector) => Array.from(document.querySelectorAll(selector)).filter((svg) => svg.getBoundingClientRect().width > 0).length, pictures);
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
        const inPage = await page.locator('main svg.graph-svg').count();
        expect(await shownPictures(page, 'main svg.graph-svg') > 0, 'pictures on the page are measured').toBe(inPage > 0);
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

test('Further Pure: in a short laptop window a term pop-up in the middle of the screen is seen whole', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/courses/further-pure/further-numerical-methods.html');
  await page.waitForLoadState('networkidle');
  const cutOff = await page.evaluate(() => {
    const out: string[] = [];
    let seen = 0;
    for (const link of Array.from(document.querySelectorAll<HTMLAnchorElement>('main a.term[data-term]'))) {
      if (!link.getClientRects().length) continue;
      link.scrollIntoView({ block: 'center', behavior: 'instant' });
      link.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      const pop = document.querySelector('.term-pop')?.getBoundingClientRect();
      if (pop) {
        seen += 1;
        if (pop.top < -1 || pop.bottom > window.innerHeight + 1 || pop.right > document.documentElement.clientWidth + 1) out.push(`${link.dataset.term} ${Math.round(pop.top)}..${Math.round(pop.bottom)}`);
      }
    }
    return { seen, out };
  });
  expect(cutOff.seen).toBeGreaterThan(0);
  expect(cutOff.out).toEqual([]);
});
