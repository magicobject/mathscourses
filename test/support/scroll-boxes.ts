import { test, expect } from './fixtures';
import type { BookPage } from './book-pages';

// On the narrowest phone, or a narrow desktop window whose scrollbar takes some of the width, the page itself must not
// scroll sideways: a formula or table that cannot wrap scrolls inside its own box instead, and that box is a Tab stop,
// so a keyboard can reach the far end of it as well as a finger (public/js/wide-boxes.mjs).
// With `largestText`, the reader has pressed "A+, bigger text" as far as it goes, and no heading is cut off either.
export function testNoSidewaysScroll(pages: readonly Pick<BookPage, 'path'>[], { largestText = false } = {}): void {
  // Headless Chromium hides scrollbars, so it is told to show them.
  test.use({ viewport: { width: 320, height: 700 }, launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });

  for (const bookPage of pages) {
    test(`${bookPage.path}: at 320px with every solution open${largestText ? ' and the largest reading text' : ''} the page does not scroll sideways`, async ({ page }) => {
      await page.goto(bookPage.path);
      if (largestText) {
        // The button may be in a menu that is closed, so it is pressed by script.
        await page.evaluate(() => {
          const biggerText = document.querySelector<HTMLButtonElement>('button[aria-label="A+, bigger text"]');
          for (let press = 0; press < 3; press += 1) biggerText?.click();
        });
        await expect(page.locator('html')).toHaveClass(/read-big3/);
        await page.evaluate(() => Promise.all(Array.from(document.fonts, (face) => face.load())));
      }
      await page.evaluate(() => {
        document.querySelectorAll('details').forEach((details) => { details.open = true; });
        document.querySelectorAll('main [hidden]').forEach((element) => { if (!element.closest('.calc-floating')) element.removeAttribute('hidden'); });
      });
      // Clues are written into the page only when asked for, so they are asked for as a student does; and a question
      // answered correctly gets a thicker edge.
      await page.evaluate(async () => {
        for (let press = 0; press < 8; press += 1) {
          document.querySelectorAll<HTMLButtonElement>('.q button').forEach((button) => { if (/clue/i.test(button.textContent ?? '') && !button.disabled) button.click(); });
        }
        document.querySelectorAll('.q').forEach((question) => question.classList.add('q-correct'));
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      });
      const result = await page.evaluate(() => {
        const unreachable = Array.from(document.querySelectorAll<HTMLElement>('main *'))
          .filter((element) => /(auto|scroll)/.test(getComputedStyle(element).overflowX) && element.scrollWidth > element.clientWidth + 1)
          .filter((element) => element.querySelector('math') && element.tabIndex < 0)
          .map((element) => `${element.tagName}.${element.className}: ${element.textContent?.trim().slice(0, 40)}`);
        const cannotReachEnd = Array.from(document.querySelectorAll<HTMLElement>('.scroll-own')).filter((box) => {
          box.scrollLeft = box.scrollWidth;
          const end = box.getBoundingClientRect().right;
          return Array.from(box.querySelectorAll('math, table')).some((inside) => inside.getBoundingClientRect().left + inside.scrollWidth > end + 1);
        }).map((box) => box.textContent?.trim().slice(0, 40));
        // Words past the edge of a box that hides them, or of the screen. A heading 1px wide is for screen readers only.
        const cutOffHeadings = Array.from(document.querySelectorAll<HTMLElement>('main :is(h1, h2, h3, h4)'))
          .filter((heading) => heading.getBoundingClientRect().width > 1 && !heading.closest('.scroll-own'))
          .filter((heading) => {
            const words = document.createRange();
            words.selectNodeContents(heading);
            return Array.from(words.getClientRects()).some((line) => line.right > document.documentElement.clientWidth + 1);
          }).map((heading) => heading.textContent?.trim().slice(0, 40));
        const spillingButtons = Array.from(document.querySelectorAll<HTMLElement>('main :is(.mc-option, .ks1-switch, .ks1-nav)'))
          .filter((button) => button.clientWidth > 1 && button.scrollWidth > button.clientWidth + 1)
          .map((button) => button.textContent?.trim().slice(0, 40));
        // A table's caption stays within the part of the table on the screen, whether the page or the script made its region.
        const cutOffCaptions = Array.from(document.querySelectorAll<HTMLElement>('main :is(.scroll-own, .qtable-wide, .qtable, .data-region) > table > caption'))
          .filter((caption) => caption.getBoundingClientRect().width > 1)
          .filter((caption) => {
            const region = caption.closest<HTMLElement>('.scroll-own, .qtable-wide, .qtable, .data-region');
            if (!region) return false;
            region.scrollLeft = 0;
            const words = document.createRange();
            words.selectNodeContents(caption);
            const regionRight = region.getBoundingClientRect().left + region.clientLeft + region.clientWidth;
            return Array.from(words.getClientRects()).some((line) => line.right > regionRight + 1);
          }).map((caption) => caption.textContent?.trim().slice(0, 40));
        // A formula that fits needs no box, which could hide its end.
        const needlessBoxes = Array.from(document.querySelectorAll<HTMLElement>('main span.scroll-own'))
          .filter((box) => box.clientWidth > 0 && box.scrollWidth <= box.clientWidth && box.closest('td, th'))
          .map((box) => box.textContent?.trim().slice(0, 40));
        return { cutOffHeadings, cutOffCaptions, needlessBoxes, spillingButtons, pagePastPx: document.documentElement.scrollWidth - document.documentElement.clientWidth, unreachable, cannotReachEnd };
      });
      expect(result).toEqual({ cutOffHeadings: [], cutOffCaptions: [], needlessBoxes: [], spillingButtons: [], pagePastPx: 0, unreachable: [], cannotReachEnd: [] });
    });
  }
}
