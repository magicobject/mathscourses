import { test, expect } from './support/fixtures';
import { testNoSidewaysScroll } from './support/scroll-boxes';
import { FURTHER_PAGES } from './support/further-pages';

testNoSidewaysScroll(FURTHER_PAGES);

for (const topic of ['coupled-systems', 'diagonalisation', 'polar-area']) {
  test(`/courses/further-pure/${topic}.html: with bigger text and every clue open the page does not scroll sideways`, async ({ page }) => {
    await page.goto(`/courses/further-pure/${topic}.html`);
    await page.evaluate(() => {
      for (let press = 0; press < 8; press += 1) {
        document.querySelectorAll<HTMLButtonElement>('.q button').forEach((button) => { if (/clue/i.test(button.textContent ?? '') && !button.disabled) button.click(); });
      }
      document.querySelectorAll<HTMLElement>('.q').forEach((question) => { question.style.fontSize = '150%'; });
    });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });
}
