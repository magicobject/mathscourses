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

// The site's link hover colour is the same pale gold; the book stylesheet only replaced it for links with no class.
const hovered = [
  ['courses/a-level/algebraic-fractions', '.explain-back'],
  ['courses/gcse/foundation', '.qtag-from'],
  ['university/map', '.uni-more'],
] as const;

for (const [path, selector] of hovered) {
  test(`/${path}.html: the ${selector} link is readable under the pointer`, async ({ page }) => {
    await page.goto(`/${path}.html`);
    // Some of these links start hidden (a self-check not yet opened): show them all.
    await page.evaluate(() => { document.querySelectorAll('[hidden]').forEach((node) => node.removeAttribute('hidden')); document.querySelectorAll('details').forEach((node) => { node.open = true; }); });
    const link = page.locator(selector).filter({ visible: true }).first();
    await link.hover();
    expect(await faintText(link)).toEqual([]);
  });
}

test('/courses/gcse/percentages.html: a search result is readable under the pointer', async ({ page }) => {
  await page.goto('/courses/gcse/percentages.html');
  await page.getByRole('combobox', { name: /search/i }).first().fill('percent');
  const link = page.locator('.book-search-results a').filter({ visible: true }).first();
  await link.hover();
  expect(await faintText(link)).toEqual([]);
});

// List ticks sit on pale cards, some tinted by the strand; one card inside a banner also holds a link.
for (const path of ['gcse/percentages', 'a-level/differentiation-applications', 'beyond/step-curve-families']) {
  test(`/courses/${path}.html: the list of ticked points is readable`, async ({ page }) => {
    await page.goto(`/courses/${path}.html`);
    const card = page.locator('.key:has(ul.tick), ul.tick:not(.traps)').first();
    await expect(card).toBeVisible();
    expect(await faintText(card)).toEqual([]);
  });
}
