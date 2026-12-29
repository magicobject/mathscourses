import { readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { test, expect } from './support/fixtures';
import { unreachableText, unreachablePopUpText } from './support/cut-off-text';
import { strokesThroughLabels, type AllowedCrossing } from './support/picture-strokes';

// Pictures a student can read on any screen, from a small phone to a desktop. What is seen is the font size in the picture's own units times the drawn
// width over the viewBox width, so a picture in a narrow box can shrink its labels without anyone noticing on a laptop. Just above
// the 480px phone rules the column is still narrow, so that is where labels were once smallest.
// Every GCSE page is walked (topics, hubs, lesson plans, answer keys), and every picture a term's pop-up shows.
// The sizes that hold this are in public/css/book.css, under ".book.gcse".
const MIN_RENDERED_LABEL_PX = 12;
// A small phone, a tablet, a desktop, and the narrow side of each width at which a rule for these pictures changes: just
// above the 480px phone rules, and where "Flip it" cards and histogram lettering change (601, 641 and 761px).
const SCREEN_WIDTHS_PX = [320, 481, 560, 601, 641, 761, 768, 1280] as const;
// Every picture and pop-up: no drawn stroke may touch the ink of a letter (the general exceptions are in
// support/picture-strokes.ts). A crossing that has to stay is listed here, by picture and label, with its reason.
const ALLOWED_CROSSINGS: readonly AllowedCrossing[] = [];

const PUBLIC_DIR = join(__dirname, '..', 'public');

function builtPages(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const file = join(folder, entry.name);
    if (entry.isDirectory()) return builtPages(file);
    // The audio review page is a private tool with no pictures of its own.
    return entry.name.endsWith('.html') && entry.name !== 'audio-review.html' ? [file] : [];
  });
}

const GCSE_PAGES = builtPages(join(PUBLIC_DIR, 'courses', 'gcse'))
  .map((file) => `/${relative(PUBLIC_DIR, file).replaceAll('\\', '/').replace(/index\.html$/, '')}`)
  .sort();

// Pictures whose labels once sat on a line or a box edge: no drawn stroke may run through any of their labels.
const CLEAR_OF_STROKES = ['ap-p2', 'cp11', 'cp12', 'ff-ratio-0', 'ff-ratio-1', 'sm-lq1', 'ff-bearings-1', 'so12'];

/** Runs in the page: everything wrong with the pictures matching `selector`, one line each. */
function pictureProblems({ selector, minPx, clearOfStrokes }: { selector: string; minPx: number; clearOfStrokes: string[] }): { pictures: number; problems: string[] } {
  // A label's box is taller than its letters: this much of the height, top and bottom, is empty space.
  const LINE_SPACE = 0.22;
  const problems: string[] = [];
  let pictures = 0;
  for (const svg of Array.from(document.querySelectorAll<SVGSVGElement>(selector))) {
    const frame = svg.getBoundingClientRect();
    const viewBoxWidth = svg.viewBox.baseVal?.width;
    // Kept out of sight for a term's pop-up, which is measured when it is open.
    if (svg.closest('[data-term-figures]')) continue;
    const labels = Array.from(svg.querySelectorAll('text')).filter((label) => label.textContent?.trim() && getComputedStyle(label).visibility !== 'hidden');
    if (!labels.length) continue;
    const name = svg.getAttribute('aria-labelledby') ?? svg.getAttribute('aria-label')?.slice(0, 40) ?? '(unnamed)';
    if (!frame.width || !viewBoxWidth) {
      problems.push(`${name}: the picture has lettering but no width or no viewBox, so it cannot be measured`);
      continue;
    }
    pictures += 1;
    // A picture that runs out past its card must cover the card's border.
    const card = svg.closest('.worked, .flip-side, .q');
    const figure = svg.closest('figure');
    if (card && figure && figure.getBoundingClientRect().width > card.getBoundingClientRect().width && /rgba\(.*, 0\)|transparent/.test(getComputedStyle(figure).backgroundColor)) {
      problems.push(`${name}: the card's border shows through the picture`);
    }
    if (frame.left < -0.5 || frame.right > document.documentElement.clientWidth + 0.5) problems.push(`${name}: the picture leaves the screen`);
    const boxes = labels.map((label) => {
      const words = label.textContent?.trim() ?? '';
      const box = label.getBoundingClientRect();
      const space = box.height * LINE_SPACE;
      for (const part of [label, ...Array.from(label.querySelectorAll('tspan'))]) {
        const px = (parseFloat(getComputedStyle(part).fontSize) * frame.width) / viewBoxWidth;
        if (px < minPx - 0.01) problems.push(`${name}: "${part.textContent?.trim()}" is ${px.toFixed(1)}px`);
      }
      return { words, left: box.left + 1, right: box.right - 1, top: box.top + space, bottom: box.bottom - space };
    });
    // A "Flip it" picture is words in and between boxes: a label is wholly on boxes (one, or cells side by side) or clear of them all.
    const cells = svg.closest('.flipfig') ? Array.from(svg.querySelectorAll('rect'), (rect) => rect.getBoundingClientRect()) : [];
    for (const box of boxes) {
      const touches = cells.some((cell) => box.right > cell.left + 1 && box.left < cell.right - 1 && box.bottom > cell.top + 1 && box.top < cell.bottom - 1);
      const corners = [box.left, box.right].flatMap((x) => [box.top, box.bottom].map((y) => ({ x, y })));
      const isOnCells = corners.every(({ x, y }) => cells.some((cell) => x >= cell.left - 1 && x <= cell.right + 1 && y >= cell.top - 1 && y <= cell.bottom + 1));
      if (touches && !isOnCells) problems.push(`${name}: "${box.words}" runs across the edge of a box`);
    }
    if (clearOfStrokes.some((id) => name.startsWith(`${id}-t`))) {
      for (const shape of Array.from(svg.querySelectorAll<SVGGeometryElement>('line, path, polyline, rect, circle'))) {
        const toScreen = shape.getScreenCTM();
        if (!toScreen || shape.classList.contains('grid') || getComputedStyle(shape).stroke === 'none' || parseFloat(getComputedStyle(shape).strokeWidth) <= 1) continue; // 1 wide is a grid line
        // A line has thickness: its edge reaches a label half a stroke before its centre does.
        const halfStrokePx = (parseFloat(getComputedStyle(shape).strokeWidth) * Math.hypot(toScreen.a, toScreen.b)) / 2;
        const length = shape.getTotalLength();
        for (let along = 0; along <= length; along += 1) {
          const point = shape.getPointAtLength(along).matrixTransform(toScreen);
          for (const box of boxes) {
            // A graph's line has to pass the number at the point where it crosses the axis.
            if (name.startsWith('sm-') && /^\u2212?\d+$/.test(box.words)) continue;
            if (point.x > box.left - 1 - halfStrokePx && point.x < box.right + 1 + halfStrokePx && point.y > box.top - halfStrokePx && point.y < box.bottom + halfStrokePx) problems.push(`${name}: a line runs through "${box.words}"`);
          }
        }
      }
    }
    boxes.forEach((box, i) => {
      if (box.left < frame.left - 1 || box.right > frame.right + 1 || box.top < frame.top - 1 || box.bottom > frame.bottom + 1) problems.push(`${name}: "${box.words}" is cut off at the edge`);
      for (const other of boxes.slice(i + 1)) {
        // Each box has lost 1px at each side, so this asks for a gap of at least 2px between words on one line.
        if (Math.min(box.right, other.right) - Math.max(box.left, other.left) > 0 && Math.min(box.bottom, other.bottom) - Math.max(box.top, other.top) > 0.5) problems.push(`${name}: "${box.words}" overlaps "${other.words}"`);
      }
    });
  }
  return { pictures, problems: [...new Set(problems)] };
}

test.describe(`GCSE pictures have text of at least ${MIN_RENDERED_LABEL_PX}px from ${SCREEN_WIDTHS_PX[0]}px wide up to a desktop`, () => {
  test.use({ viewport: { width: SCREEN_WIDTHS_PX[0], height: 800 } });

  for (const path of GCSE_PAGES) {
    test(`${path}: every picture and term pop-up is readable and nothing is cut off or scrolls sideways`, async ({ page }) => {
      // Every letter of every picture is checked against every stroke at eight widths; the glossary alone has 200 pictures.
      test.slow();
      await page.goto(path);
      await page.evaluate(() => {
        document.querySelectorAll('details').forEach((details) => { details.open = true; });
        document.querySelectorAll('main [hidden]:not([data-term-figures])').forEach((element) => element.removeAttribute('hidden'));
      });
      const terms = await page.evaluate(() => [...new Set(Array.from(document.querySelectorAll<HTMLElement>('a.term[data-term]'), (link) => link.dataset.term ?? ''))]
        .filter((term) => document.querySelector(`[data-term-figure="${term}"] svg`)));
      const settings = { minPx: MIN_RENDERED_LABEL_PX, clearOfStrokes: CLEAR_OF_STROKES };
      const strokes = { clearancePx: 0, allowed: ALLOWED_CROSSINGS };
      for (const screenWidthPx of SCREEN_WIDTHS_PX) {
        await page.setViewportSize({ width: screenWidthPx, height: 800 });
        const at = `at ${screenWidthPx}px`;
        // Every picture on the page, whatever its class. One that could not be measured is reported as a problem.
        const onPage = await page.evaluate(pictureProblems, { ...settings, selector: 'main svg' });
        expect.soft(onPage.problems, at).toEqual([]);
        expect.soft(await page.evaluate(strokesThroughLabels, { ...strokes, selector: 'main svg' }), `strokes through lettering ${at}`).toEqual([]);
        const sidewaysPx = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect.soft(sidewaysPx, `sideways scroll ${at}`).toBeLessThanOrEqual(0);
        expect.soft(await page.evaluate(unreachableText), `words out of reach ${at}`).toEqual([]);

        const popupProblems: string[] = [];
        for (const term of terms) {
          // The book's script makes the pop-up on focusin and says which link it belongs to: wait for this term's own.
          await page.waitForFunction((id) => {
            const link = document.querySelector(`a.term[data-term="${id}"]`);
            link?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
            const popup = document.querySelector('.term-pop');
            return !!popup?.querySelector('svg') && link?.getAttribute('aria-describedby') === popup.id;
          }, term);
          const popup = await page.evaluate(pictureProblems, { ...settings, selector: '.term-pop svg' });
          const hasLettering = await page.evaluate(() => !!document.querySelector('.term-pop svg text'));
          if (hasLettering && popup.pictures === 0) popupProblems.push(`pop-up ${term}: no picture was measured`);
          popupProblems.push(...popup.problems.map((problem) => `pop-up ${term}: ${problem}`));
          popupProblems.push(...(await page.evaluate(strokesThroughLabels, { ...strokes, selector: '.term-pop svg' })).map((problem) => `pop-up ${term}: ${problem}`));
          await page.keyboard.press('Escape');
        }
        expect.soft(popupProblems, at).toEqual([]);
        expect.soft(await page.evaluate(unreachablePopUpText), `pop-up words out of reach ${at}`).toEqual([]);
        await page.keyboard.press('Escape');
      }
    });
  }
});
