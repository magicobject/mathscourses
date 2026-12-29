import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { FURTHER_PAGES } from './support/further-pages';
import { crossedLabels, openEveryPicture, shownNumbers } from './support/further-pictures.mjs';

// No line, curve, guide or edge may run through the words on a Further Pure picture: a dashed line through "-1" reads as "+1".
// A label is let off when it sits on its own patch: a halo (paint-order: stroke) drawn after the line, or a solid shape under it.
// A halo does not let off a CURVE, nor an axis under a label that is not a scale number: it would cut a gap in it, so the label has
// to be moved instead. Labels must not overlap each other, and a number must not touch a word or another number.
// No scale number or origin name that was once shown may be lost: test/support/further-numbers-shown.json lists them, picture by
// picture, as they were before the labels were first moved.
// The check is the same at a phone and a laptop width, because the label size differs between them (public/css/book-further.css).

// These two cross words out on purpose: the row and column struck out of a matrix, and the pairs that cancel in a series.
const STRIKE_THROUGH_PICTURES = ['tf-minor-t', 'tf-telescoping-series-t'];

// Faults that were there before any label was moved, each with the widths it shows at: a number with no clean place beside its own
// tick (left where it was, which is better than losing it or moving it to another tick), and words that sit on their own line in a
// picture drawn with a halo of its own. A new fault is never added here: move the label.
// The cardioid and the rose to be read on the polar coordinates page are drawn exactly as they were (decision, 29 Dec 2026):
// moved away from the line, "(1, π/2)" covered the axis number 1 and "O" read as belonging to -1. Their crossings are listed here.
const LEFT_AS_THEY_WERE: Record<string, number[]> = JSON.parse(readFileSync(join(__dirname, 'support/further-crossings-left.json'), 'utf8'));

type Shown = Record<string, Record<string, Record<string, string>>>;
const NUMBERS_SHOWN: Shown = JSON.parse(readFileSync(join(__dirname, 'support/further-numbers-shown.json'), 'utf8'));

for (const viewport of [{ width: 390, height: 900 }, { width: 1280, height: 900 }]) {
  test.describe(`Further Pure pictures: nothing runs through a label at ${viewport.width}px`, () => {
    test.use({ viewport });

    for (const bookPage of FURTHER_PAGES) {
      test(`${bookPage.path}: no line runs through a picture label, and labels keep apart, at ${viewport.width}px`, async ({ page }) => {
        await page.goto(bookPage.path);
        await page.evaluate(openEveryPicture);
        const faults = await page.evaluate(crossedLabels, STRIKE_THROUGH_PICTURES);
        expect(faults.filter((fault: string) => !LEFT_AS_THEY_WERE[fault]?.includes(viewport.width))).toEqual([]);
      });

      test(`${bookPage.path}: every picture label and axis number is still shown at ${viewport.width}px`, async ({ page }) => {
        await page.goto(bookPage.path);
        await page.evaluate(openEveryPicture);
        const pictures = await page.evaluate(shownNumbers);
        const pinned = NUMBERS_SHOWN[bookPage.path === '/courses/further-pure/' ? '/courses/further-pure/index.html' : bookPage.path] ?? {};
        const lost: string[] = [];
        for (const [id, widths] of Object.entries(pinned)) {
          expect(pictures[id], `picture ${id} was not found`).toBeDefined();
          expect(pictures[id].labels, `picture ${id} has no labels`).toBeGreaterThan(0);
          const remaining = [...pictures[id].numbers];
          for (const number of (widths[viewport.width] ?? '').split(' ').filter(Boolean)) {
            const at = remaining.indexOf(number);
            if (at < 0) lost.push(`${id}: "${number}"`);
            else remaining.splice(at, 1);
          }
        }
        expect(lost).toEqual([]);
      });
    }
  });
}
