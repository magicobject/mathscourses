// What is measured is each picture's <text> size: the font size in the picture's own units times the drawn width over the
// viewBox width. Subscripts and superscripts are smaller tspans, as indices are in print, and are not held to 12px.
import { test, expect } from './support/fixtures';
import { UNIVERSITY_PAGES, UNIVERSITY_SUBJECT_PAGES } from './support/university-pages';

// Figure text a student can read on a small phone, and no label cut off at the edge of its picture or the screen. The sizes
// that hold this are in public/css/book-university.css.
const MIN_RENDERED_LABEL_PX = 12;
const MIN_EDGE_GAP_PX = 3;

test.describe(`University Maths figure text is at least ${MIN_RENDERED_LABEL_PX}px on a 320px phone`, () => {
  test.use({ viewport: { width: 320, height: 800 } });

  for (const bookPage of UNIVERSITY_PAGES) {
    test(`${bookPage.path}: figure text is readable and no label is cut off`, async ({ page }) => {
      await page.goto(bookPage.path);
      await page.evaluate(() => document.querySelectorAll('details').forEach((details) => { details.open = true; }));
      await page.evaluate(() => document.querySelectorAll('.q .solution').forEach((solution) => solution.classList.add('open')));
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

  for (const bookPage of UNIVERSITY_SUBJECT_PAGES) {
    test(`${bookPage.path}: a term's pop-up picture is readable`, async ({ page }) => {
      await page.goto(bookPage.path);
      // The book's script makes the pop-ups, so wait until it answers. A page with no term picture has nothing to wait for.
      await page.waitForFunction(() => {
        const link = Array.from(document.querySelectorAll<HTMLElement>('a.term[data-term]')).find((term) => document.querySelector(`[data-term-figure="${term.dataset.term}"] svg`));
        link?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
        return !link || !!document.querySelector('.term-pop svg');
      });
      const result = await page.evaluate((minPx) => {
        document.querySelectorAll('details').forEach((details) => { details.open = true; });
        const linked = Array.from(document.querySelectorAll<HTMLAnchorElement>('a.term[data-term]'));
        let pictures = 0;
        const problems = linked.flatMap((link) => {
          // the event the book opens its pop-up on; some links are in parts of the page not shown yet, so they cannot take focus
          link.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
          return Array.from(document.querySelectorAll<SVGSVGElement>('.term-pop svg')).flatMap((svg) => {
            const box = svg.getBoundingClientRect();
            if (!box.width) return [];
            pictures += 1;
            return Array.from(svg.querySelectorAll('text')).filter((label) => label.textContent?.trim()).flatMap((label) => {
              const px = (parseFloat(getComputedStyle(label).fontSize) * box.width) / svg.viewBox.baseVal.width;
              const inked = label.getBoundingClientRect();
              const cut = inked.left < box.left - 0.5 || inked.right > box.right + 0.5;
              return [...(px < minPx - 0.01 ? [`${link.dataset.term}: ${px.toFixed(1)}px`] : []), ...(cut ? [`${link.dataset.term}: "${label.textContent?.trim()}" is cut off`] : [])];
            });
          });
        });
        return { pictures, problems: [...new Set(problems)], expected: linked.filter((link) => document.querySelector(`[data-term-figure="${link.dataset.term}"] svg`)).length };
      }, MIN_RENDERED_LABEL_PX);
      if (result.expected > 0) expect(result.pictures, 'no pop-up picture was measured').toBeGreaterThan(0);
      expect(result.problems).toEqual([]);
    });
  }
});

// Above phone width a term's pop-up is its own size, and pictures inside clues and solutions stay hidden until asked for:
// open them all and measure again at the widths either side of each layout change.
const WIDER_SCREENS_PX = [390, 481, 560, 768, 1280];

for (const width of WIDER_SCREENS_PX) {
  test.describe(`University Maths picture text is at least ${MIN_RENDERED_LABEL_PX}px at ${width}px wide`, () => {
    test.use({ viewport: { width, height: 900 } });

    for (const bookPage of UNIVERSITY_PAGES) {
      test(`${bookPage.path}: figures, solutions and pop-ups at ${width}px`, async ({ page }) => {
        await page.goto(bookPage.path);
        const problems = await page.evaluate((minPx) => {
          document.querySelectorAll('details').forEach((details) => { details.open = true; });
          // A solution is hidden by the stylesheet, not by an attribute, until it carries the class "open".
          document.querySelectorAll('.q .solution').forEach((solution) => solution.classList.add('open'));
          let measured = 0;
          const measure = (selector: string, from: string) => Array.from(document.querySelectorAll<SVGSVGElement>(selector)).flatMap((svg) => {
            const box = svg.getBoundingClientRect();
            const viewBoxWidth = svg.viewBox.baseVal?.width;
            if (svg.closest('[data-term-figure]') || !viewBoxWidth) return [];
            // The map picture is replaced by a list on a phone; any other picture with no width has not been measured.
            if (!box.width) return svg.getAttribute('aria-labelledby')?.startsWith('tf-university-map') ? [] : [`not shown, so not measured: ${svg.getAttribute('aria-labelledby')}`];
            measured += 1;
            return Array.from(svg.querySelectorAll('text')).filter((label) => label.textContent?.trim()).flatMap((label) => {
              const px = (parseFloat(getComputedStyle(label).fontSize) * box.width) / viewBoxWidth;
              return px < minPx - 0.01 ? [`${from}${svg.getAttribute('aria-labelledby')}: "${label.textContent?.trim()}" ${px.toFixed(1)}px`] : [];
            });
          });
          const found = measure('main svg', '');
          for (const link of document.querySelectorAll<HTMLAnchorElement>('main a.term[data-term]')) {
            link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
            const hasPicture = document.querySelector(`[data-term-figure="${link.dataset.term}"] svg`);
            if (hasPicture && !document.querySelector('.term-pop svg')) found.push(`no pop-up opened for ${link.dataset.term}`);
            found.push(...measure('.term-pop svg', `pop-up ${link.dataset.term} `));
          }
          if (document.documentElement.scrollWidth > window.innerWidth + 1) found.push(`the page scrolls sideways: ${document.documentElement.scrollWidth}px`);
          const shouldMeasure = Array.from(document.querySelectorAll('main svg')).some((svg) => !svg.closest('[data-term-figure]') && svg.querySelector('text') && !svg.getAttribute('aria-labelledby')?.startsWith('tf-university-map'));
          if (shouldMeasure && !measured) found.push('no picture was measured');
          return [...new Set(found)];
        }, MIN_RENDERED_LABEL_PX);
        expect(problems).toEqual([]);
      });
    }
  });
}
