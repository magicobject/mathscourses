// No line, arrow or curve runs through a picture's label, and no label is printed over another: every A-level Pure page,
// at a phone and a desktop width, with the worked solutions open, and every term pop-up with a picture.
import { test, expect } from './support/fixtures';
import { ALEVEL_PAGES } from './support/alevel-pages';
import { crossedLabelsIn, cutLabelsIn, hiddenDotsIn, overlappingLabelsIn, type LabelFault } from './support/crossed-labels';
import { RESTORED_LABEL_FAULTS } from './support/restored-label-faults';

const WIDTHS_PX = [390, 1280];

// The only faults that are meant, or cannot be put right, each with its reason. Keep this list short.
const ALLOWED: ReadonlyArray<{ picture: string; label: string; by?: readonly string[]; why: string }> = [
  { picture: 'vectors-3d-q-read', label: '2', why: 'seen from this side, the dashed line down from P runs past the 2 on the y-axis; moving either would change the question' },
  { picture: 'integration-basics-q-two-curves', label: '6', by: ['label "(0, 5)"'], why: 'restored: no clear place for "(0, 5)" beside the y-axis, so it sits close to the 6' },
  { picture: 'tf-critical-values', label: '1', by: ['label "x2 − x − 6 < 0"'], why: 'restored: no clear place for its captions, so they and the curve run over some axis numbers' },
  { picture: 'tf-critical-values', label: '2', by: ['label "x2 − x − 6 < 0"'], why: 'restored: no clear place for its captions, so they and the curve run over some axis numbers' },
  { picture: 'tf-critical-values', label: '6', by: ['label "y = x2 − x − 6"'], why: 'restored: no clear place for its captions, so they and the curve run over some axis numbers' },
  { picture: 'tf-critical-values', label: '8', by: ['label "y = x2 − x − 6"'], why: 'restored: no clear place for its captions, so they and the curve run over some axis numbers' },
  { picture: 'tf-critical-values', label: 'O', by: ['label "x2 − x − 6 < 0"'], why: 'restored: no clear place for its captions, so they and the curve run over some axis numbers' },
  { picture: 'tf-critical-values', label: '−1', by: ['label "x2 − x − 6 < 0"', 'label "−2"'], why: 'restored: no clear place for its captions, so they and the curve run over some axis numbers' },
  { picture: 'tf-critical-values', label: '−2', by: ['label "O"', 'label "x2 − x − 6 < 0"', 'path.curve', 'polygon.shade'], why: 'restored: no clear place for its captions, so they and the curve run over some axis numbers' },
  { picture: 'tf-critical-values', label: '−4', by: ['path.curve'], why: 'restored: no clear place for its captions, so they and the curve run over some axis numbers' },
  { picture: 'tf-critical-values', label: '−6', by: ['polygon.shade'], why: 'restored: no clear place for its captions, so they and the curve run over some axis numbers' },
  { picture: 'tf-log-exp-inverse', label: '(1, e)', by: ['line.guide'], why: 'restored: no clear place for "(0, 1)", so the old positions and their lines through labels stay' },
  { picture: 'tf-log-exp-inverse', label: 'O', by: ['line.guide'], why: 'restored: no clear place for "(0, 1)", so the old positions and their lines through labels stay' },
  { picture: 'tf-log-exp-inverse', label: '−1', by: ['label "O"', 'label "−1"', 'line.guide'], why: 'restored: no clear place for "(0, 1)", so the old positions and their lines through labels stay' },
  ...RESTORED_LABEL_FAULTS,
];

const isAllowed = (fault: LabelFault) => ALLOWED.some((allowed) => fault.picture === allowed.picture && fault.label === allowed.label && (allowed.by?.includes(fault.by) ?? true));
const say = (fault: LabelFault) => `${fault.picture} "${fault.label}" ${fault.by}`;

for (const { path } of ALEVEL_PAGES) {
  test(`${path}: no line through a picture label, no label over another or cut off`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const problems: string[] = [];
    for (const width of WIDTHS_PX) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await page.evaluate(() => {
        document.querySelectorAll('details').forEach((fold) => { fold.open = true; });
        document.querySelectorAll<HTMLElement>('.solution, [hidden]').forEach((part) => {
          if (!part.closest('[data-term-figures]') && !part.matches('[data-term-figures]') && part.querySelector('svg, figure')) part.hidden = false;
        });
      });
      const report = async (pictures: string, where: string) => {
        const found = [...await page.locator(pictures).evaluateAll(crossedLabelsIn), ...await page.locator(pictures).evaluateAll(overlappingLabelsIn), ...await page.locator(pictures).evaluateAll(cutLabelsIn), ...await page.locator(pictures).evaluateAll(hiddenDotsIn)];
        problems.push(...found.filter((fault) => !isAllowed(fault)).map((fault) => `${width}px${where}: ${say(fault)}`));
      };
      await report('main svg[role="img"]:not(.term-pop svg)', '');
      const terms = await page.evaluate(() => [...new Set(Array.from(document.querySelectorAll<HTMLElement>('main a.term[data-term]'), (link) => link.dataset.term ?? ''))]
        .filter((term) => document.querySelector(`[data-term-figure="${term}"] svg`)));
      for (const term of terms) {
        await page.locator(`main a.term[data-term="${term}"]`).first().evaluate((link) => { link.dispatchEvent(new FocusEvent('focusin', { bubbles: true })); });
        await expect(page.locator('.term-pop svg').first(), `pop-up "${term}" opens with its picture`).toBeAttached();
        await report('.term-pop svg', ` pop-up ${term}`);
        await page.keyboard.press('Escape');
      }
    }
    expect(problems).toEqual([]);
  });
}
