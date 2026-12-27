import { readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { test, expect } from './support/fixtures';

// Pictures a student can read on a small phone. What is seen is the font size in the picture's own units times the drawn
// width over the viewBox width, so a picture in a narrow box can shrink its labels without anyone noticing on a laptop.
// Every GCSE page is walked (topics, hubs, lesson plans, answer keys), and every picture a term's pop-up shows.
// The sizes that hold this are in public/css/book.css, under ".book.gcse".
const MIN_RENDERED_LABEL_PX = 12;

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

/** Runs in the page: everything wrong with the pictures matching `selector`, one line each. */
function pictureProblems({ selector, minPx }: { selector: string; minPx: number }): { pictures: number; problems: string[] } {
  // A label's box is taller than its letters: this much of the height, top and bottom, is empty space.
  const LINE_SPACE = 0.22;
  const problems: string[] = [];
  let pictures = 0;
  for (const svg of Array.from(document.querySelectorAll<SVGSVGElement>(selector))) {
    const frame = svg.getBoundingClientRect();
    const viewBoxWidth = svg.viewBox.baseVal?.width;
    if (!frame.width || !viewBoxWidth) continue; // not displayed (a picture kept for a term's pop-up)
    const labels = Array.from(svg.querySelectorAll('text')).filter((label) => label.textContent?.trim() && getComputedStyle(label).visibility !== 'hidden');
    if (!labels.length) continue;
    pictures += 1;
    const name = svg.getAttribute('aria-labelledby') ?? svg.getAttribute('aria-label')?.slice(0, 40) ?? '(unnamed)';
    if (frame.left < -0.5 || frame.right > document.documentElement.clientWidth + 0.5) problems.push(`${name}: the picture leaves the screen`);
    const boxes = labels.map((label) => {
      const words = label.textContent?.trim() ?? '';
      const box = label.getBoundingClientRect();
      const space = box.height * LINE_SPACE;
      const px = (parseFloat(getComputedStyle(label).fontSize) * frame.width) / viewBoxWidth;
      if (px < minPx - 0.01) problems.push(`${name}: "${words}" is ${px.toFixed(1)}px`);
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
    boxes.forEach((box, i) => {
      if (box.left < frame.left - 1 || box.right > frame.right + 1 || box.top < frame.top - 1 || box.bottom > frame.bottom + 1) problems.push(`${name}: "${box.words}" is cut off at the edge`);
      for (const other of boxes.slice(i + 1)) {
        if (Math.min(box.right, other.right) - Math.max(box.left, other.left) > 0.5 && Math.min(box.bottom, other.bottom) - Math.max(box.top, other.top) > 0.5) problems.push(`${name}: "${box.words}" overlaps "${other.words}"`);
      }
    });
  }
  return { pictures, problems };
}

test.describe(`GCSE pictures have text of at least ${MIN_RENDERED_LABEL_PX}px on a 320px phone`, () => {
  test.use({ viewport: { width: 320, height: 800 } });

  for (const path of GCSE_PAGES) {
    test(`${path}: every picture and term pop-up is readable and the page does not scroll sideways`, async ({ page }) => {
      await page.goto(path);
      await page.evaluate(() => {
        document.querySelectorAll('details').forEach((details) => { details.open = true; });
        document.querySelectorAll('main [hidden]:not([data-term-figures])').forEach((element) => element.removeAttribute('hidden'));
      });
      const onPage = await page.evaluate(pictureProblems, { selector: 'svg.geo-svg, svg.scale-svg, svg.pyth-svg', minPx: MIN_RENDERED_LABEL_PX });
      expect.soft(onPage.problems).toEqual([]);
      const sidewaysPx = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect.soft(sidewaysPx, 'sideways scroll').toBeLessThanOrEqual(0);

      const terms = await page.evaluate(() => [...new Set(Array.from(document.querySelectorAll<HTMLElement>('a.term[data-term]'), (link) => link.dataset.term ?? ''))]
        .filter((term) => document.querySelector(`[data-term-figure="${term}"] svg`)));
      const popupProblems: string[] = [];
      for (const term of terms) {
        // The book's script makes the pop-up on focusin, so wait until it answers.
        await page.waitForFunction((id) => {
          document.querySelector(`a.term[data-term="${id}"]`)?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
          return !!document.querySelector('.term-pop svg');
        }, term);
        const popup = await page.evaluate(pictureProblems, { selector: '.term-pop svg', minPx: MIN_RENDERED_LABEL_PX });
        popupProblems.push(...popup.problems.map((problem) => `pop-up ${term}: ${problem}`));
        await page.keyboard.press('Escape');
      }
      expect(popupProblems).toEqual([]);
    });
  }
});
