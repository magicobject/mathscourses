import { test, expect } from './fixtures';
import type { BookPage } from './book-pages';

// On the narrowest phone, or a narrow desktop window whose scrollbar takes some of the width, the page itself must not
// scroll sideways: a formula or table that cannot wrap scrolls inside its own box instead, and that box is a Tab stop,
// so a keyboard can reach the far end of it as well as a finger (public/js/wide-boxes.mjs).
export function testNoSidewaysScroll(pages: BookPage[]): void {
  // Headless Chromium hides scrollbars, so it is told to show them.
  test.use({ viewport: { width: 320, height: 700 }, launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });

  for (const bookPage of pages) {
    test(`${bookPage.path}: at 320px with every solution open the page does not scroll sideways`, async ({ page }) => {
      await page.goto(bookPage.path);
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
        return { pagePastPx: document.documentElement.scrollWidth - document.documentElement.clientWidth, unreachable, cannotReachEnd };
      });
      expect(result).toEqual({ pagePastPx: 0, unreachable: [], cannotReachEnd: [] });
    });
  }
}
