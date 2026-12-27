import { test, expect } from './support/fixtures';
import { faintText } from './support/faint-text';

// Pages with no strand colour of their own take book.css's gold for the question number and the "Why:" label. axe misses
// both: it does not judge a single character, or the words a ::before draws.
const pages = ['ks1/y1-bonds-5', 'gcse/command-words', 'gcse/raise-your-grade', 'gcse/foundation', 'gcse/stretch'];

for (const path of pages) {
  test(`/courses/${path}.html: the question number and "Why:" are readable, plain and tinted`, async ({ page }) => {
    await page.goto(`/courses/${path}.html`);
    await page.addStyleTag({ content: '.ks1-step[hidden]{display:block !important} .solution{display:block !important}' });
    const question = page.locator('.q').filter({ has: page.locator('.solution') }).first();
    for (const tinted of [false, true]) {
      await page.evaluate((on) => document.documentElement.classList.toggle('read-tint', on), tinted);
      expect.soft(await faintText(question), tinted ? 'tinted' : 'plain').toEqual([]);
    }
  });
}
