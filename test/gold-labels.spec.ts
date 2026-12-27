import { test, expect } from './support/fixtures';
import { faintText } from './support/faint-text';

// Pages with no strand colour of their own take book.css's gold for "Why:" and (not foundation or stretch) the question number. axe misses
// both: it does not judge a single character, or the words a ::before draws.
const pages = ['ks1/y1-bonds-5', 'gcse/command-words', 'gcse/raise-your-grade', 'gcse/foundation', 'gcse/stretch'];

for (const path of pages) {
  test(`/courses/${path}.html: the question number and "Why:" are readable, plain and tinted`, async ({ page }) => {
    await page.goto(`/courses/${path}.html`);
    await page.addStyleTag({ content: '.ks1-step[hidden]{display:block !important} .solution{display:block !important}' });
    const question = page.locator('.q').filter({ has: page.locator('.solution') }).first();
    await expect(question.locator('.qnum')).toBeVisible();
    await expect(question.locator('.solution')).toBeVisible();
    for (const tinted of [false, true]) {
      await page.evaluate((on) => document.documentElement.classList.toggle('read-tint', on), tinted);
      expect.soft(await faintText(question), tinted ? 'tinted' : 'plain').toEqual([]);
    }
  });
}

// The big letters that head each part of a glossary, in every mode. Only KS2 and KS3 have a dark theme; the others are
// checked in the dark too, so a theme added later is covered.
const glossaries = ['courses/gcse', 'courses/a-level', 'courses/a-level-mechanics', 'courses/beyond', 'courses/further-mechanics', 'courses/further-pure',
  'courses/further-statistics', 'courses/ks2', 'courses/ks3', 'university'];

for (const course of glossaries) {
  test(`/${course}/glossary.html: the letter headings are readable in light and dark, plain and tinted`, async ({ page }) => {
    await page.goto(`/${course}/glossary.html`);
    const letter = page.locator('.g-letter-h').first();
    await expect(letter).toBeVisible();
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      for (const tinted of [false, true]) {
        await page.evaluate((on) => document.documentElement.classList.toggle('read-tint', on), tinted);
        expect.soft(await faintText(letter), `${scheme}${tinted ? ', tinted' : ''}`).toEqual([]);
      }
    }
  });
}
