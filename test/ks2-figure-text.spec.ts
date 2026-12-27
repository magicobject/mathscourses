import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';

// Text in a KS2 picture that a child can read on a small phone: what is seen is the font size in the picture's own units
// times the drawn width over the viewBox width, so a wide canvas, or a box that narrows the column, can shrink it without
// anyone noticing on a laptop. The sizes that hold this are the font-size attributes in the pages and term-figures/lib.mjs,
// and the phone rules in public/css/ks2.css.
const MIN_RENDERED_LABEL_PX = 12;
const COURSE = join(__dirname, '..', 'public/courses/ks2');
const PAGES = readdirSync(COURSE, { recursive: true, encoding: 'utf8' })
  .map((file) => file.replaceAll('\\', '/'))
  .filter((file) => file.endsWith('.html') && !file.endsWith('audio-review.html'))
  .map((file) => `/courses/ks2/${file}`)
  .sort();

test('the KS2 page list is not empty', () => {
  expect(PAGES).toContain('/courses/ks2/glossary.html');
  expect(PAGES.length).toBeGreaterThan(100);
});

test.describe(`KS2 picture text is at least ${MIN_RENDERED_LABEL_PX}px on a 320px phone`, () => {
  test.use({ viewport: { width: 320, height: 800 } });

  for (const path of PAGES) {
    test(`${path}: no picture text renders under ${MIN_RENDERED_LABEL_PX}px and no picture leaves the screen`, async ({ page }) => {
      await page.goto(path);
      const problems = await page.evaluate((minPx) => {
        document.querySelectorAll('details').forEach((details) => { details.open = true; });
        // Show what is shown later (steps, answers). The store of glossary pictures stays hidden: it is only ever seen in a pop-up.
        document.querySelectorAll('[hidden]:not([data-term-figures])').forEach((element) => element.removeAttribute('hidden'));
        return Array.from(document.querySelectorAll<SVGSVGElement>('svg:not(.term-pop svg)')).flatMap((svg) => {
          const box = svg.getBoundingClientRect();
          const labels = Array.from(svg.querySelectorAll('text')).filter((label) => label.textContent?.trim());
          if (!box.width || !labels.length) return [];
          const name = svg.getAttribute('aria-labelledby') ?? svg.getAttribute('aria-label')?.slice(0, 60) ?? svg.getAttribute('class');
          // A number line is deliberately wider than a phone, inside a box that scrolls sideways.
          let scrolls = false;
          for (let holder = svg.parentElement; holder && !scrolls; holder = holder.parentElement) scrolls = ['auto', 'scroll'].includes(getComputedStyle(holder).overflowX);
          const offScreen = !scrolls && (box.left < -0.5 || box.right > document.documentElement.clientWidth + 0.5) ? [`${name} leaves the screen`] : [];
          const scale = svg.viewBox.baseVal?.width ? box.width / svg.viewBox.baseVal.width : 1;
          return offScreen.concat(labels
            .map((label) => ({ words: label.textContent?.trim(), px: parseFloat(getComputedStyle(label).fontSize) * scale }))
            .filter((label) => label.px < minPx - 0.01)
            .map((label) => `"${label.words}" ${label.px.toFixed(1)}px in ${name}`));
        });
      }, MIN_RENDERED_LABEL_PX);
      expect(problems).toEqual([]);
    });

    test(`${path}: no text in a term's pop-up picture renders under ${MIN_RENDERED_LABEL_PX}px`, async ({ page }) => {
      await page.goto(path);
      const terms = await page.evaluate(() => [...new Set(Array.from(document.querySelectorAll<HTMLElement>('a.term[data-term]'), (link) => link.dataset.term ?? ''))]
        .filter((term) => document.querySelector(`[data-term-figure="${term}"] svg`)));
      if (!terms.length) return;
      // The book's script makes the pop-ups, so wait until it answers.
      await page.waitForFunction((term) => {
        document.querySelector(`a.term[data-term="${term}"]`)?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
        return !!document.querySelector('.term-pop svg');
      }, terms[0]);
      const result = await page.evaluate(({ terms: ids, minPx }) => {
        let pictures = 0;
        const tooSmall = ids.flatMap((term) => {
          // the event the book opens its pop-up on; some links are in parts of the page not shown yet, so they cannot take focus
          document.querySelector(`a.term[data-term="${term}"]`)?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
          return Array.from(document.querySelectorAll<SVGSVGElement>('.term-pop svg')).flatMap((svg) => {
            const width = svg.getBoundingClientRect().width;
            if (!width) return [];
            pictures += 1;
            return Array.from(svg.querySelectorAll('text'))
              .filter((label) => label.textContent?.trim())
              .map((label) => (parseFloat(getComputedStyle(label).fontSize) * width) / svg.viewBox.baseVal.width)
              .filter((px) => px < minPx - 0.01)
              .map((px) => `${term}: ${px.toFixed(1)}px`);
          });
        });
        return { pictures, tooSmall: [...new Set(tooSmall)] };
      }, { terms, minPx: MIN_RENDERED_LABEL_PX });
      expect(result.pictures, 'no pop-up picture was measured').toBeGreaterThan(0);
      expect(result.tooSmall).toEqual([]);
    });
  }
});
