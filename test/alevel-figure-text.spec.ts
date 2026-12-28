import { test, expect } from './support/fixtures';
import { ALEVEL_PAGES, ALEVEL_TOPICS } from './support/alevel-pages';

// Figure text a student can read on a small phone: what is seen is the font size in the picture's own units times the
// drawn width over the viewBox width, so a new figure on a wide canvas, or a box that narrows the column, can shrink it
// without anyone noticing on a laptop. The sizes that hold this are in public/css/book-alevel.css.
const MIN_RENDERED_LABEL_PX = 12;
// A small phone, both ends of the widths just above the 480px phone rules in book.css, then the first width past the phone pictures,
// a tablet and a laptop.
const SCREEN_WIDTHS_PX = [320, 481, 560, 561, 768, 1280] as const;

for (const screenWidthPx of SCREEN_WIDTHS_PX) {
  test.describe(`A-level Pure figure text is at least ${MIN_RENDERED_LABEL_PX}px on a ${screenWidthPx}px screen`, () => {
    test.use({ viewport: { width: screenWidthPx, height: 800 } });

    for (const bookPage of ALEVEL_PAGES) {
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

    // The hub's term links have pop-up pictures too.
    for (const bookPage of [...ALEVEL_TOPICS, ...ALEVEL_PAGES.filter((other) => other.path.endsWith('/a-level/'))]) {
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
}

// A desktop window keeps its scrollbar, which takes width from the page: a picture sized by the window would then poke out of
// both sides. Headless Chromium hides scrollbars, so this page is given one.
for (const screenWidthPx of [320, 500, 560]) {
  test(`A-level Pure pictures do not make a ${screenWidthPx}px window with a scrollbar scroll sideways`, async ({ playwright, baseURL }) => {
    const browser = await playwright.chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
    const page = await browser.newPage({ viewport: { width: screenWidthPx, height: 700 }, baseURL });
    for (const path of ['/courses/a-level/quadratics.html', '/courses/a-level/trig-graphs.html', '/courses/a-level/glossary.html', '/courses/a-level/binomial-positive.html']) {
      await page.goto(path);
      const widths = await page.evaluate(() => ({ scrollbar: window.innerWidth - document.documentElement.clientWidth, past: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
      expect(widths.scrollbar, `${path} has a scrollbar to allow for`).toBeGreaterThan(0);
      expect(widths.past, `${path} scrolls sideways`).toBe(0);
    }
    await browser.close();
  });
}

test('/courses/a-level/differentiation-rules.html: on a phone a picture caption in a list lines up with the text of its item', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/differentiation-rules.html');
  const offsetsPx = await page.evaluate(() => Array.from(document.querySelectorAll<HTMLElement>('ul.tick li figure > figcaption')).map((caption) => {
    const textLeft = (element: HTMLElement) => element.getBoundingClientRect().left + parseFloat(getComputedStyle(element).paddingLeft);
    return Math.round(textLeft(caption) - textLeft(caption.closest('li') as HTMLElement));
  }));
  expect(offsetsPx.length).toBeGreaterThan(0);
  expect(offsetsPx.filter((offset) => Math.abs(offset) > 2)).toEqual([]);
});

test('/courses/a-level/differentiation-basics.html: in a short laptop window a term pop-up in the middle of the screen is seen whole', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/courses/a-level/differentiation-basics.html');
  await page.waitForLoadState('networkidle');
  const cutOff = await page.evaluate(async () => {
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
