// Words a phone reader can neither see nor scroll to. A rule such as `overflow-x: clip` on a page hides the end of a long
// formula or table with no way to reach it; a label that runs past its picture's own edge is lost the same way. Every
// closed section, clue, wrong-answer message and solution is opened first, and each term's pop-up is shown.
import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';
import type { BookPage } from './book-pages';

const PHONE_WIDTH_PX = 320;

/** Opens everything a reader can open, so that hidden text is measured too. */
const openEverything = () => {
  document.querySelectorAll('details').forEach((details) => { details.open = true; });
  for (const element of Array.from(document.querySelectorAll<HTMLElement>('main *'))) {
    if (element instanceof SVGElement || element.matches('script,style,template,[data-term-figures],.sr,.sr-only,math,math *')) continue;
    if (getComputedStyle(element).display !== 'none') continue;
    element.removeAttribute('hidden');
    if (getComputedStyle(element).display === 'none') element.style.setProperty('display', 'revert', 'important');
  }
};

export const unreachableText = (): string[] => {
  const scrollableRight = document.documentElement.scrollWidth;
  const problems: string[] = [];
  const judge = (element: Element, rect: DOMRect, words: string) => {
    if (rect.width < 1 || rect.height < 1) return;
    const tolerance = element instanceof SVGElement ? 2 : 1;
    let { left, right } = rect;
    for (let ancestor: Element | null = element; ancestor && ancestor !== document.documentElement; ancestor = ancestor.parentElement) {
      const style = getComputedStyle(ancestor);
      if (style.visibility === 'hidden' || ancestor.matches('.skip-link')) return;
      const box = ancestor.getBoundingClientRect();
      if (box.width <= 1 || box.height <= 1) return; // text kept for screen readers
      // A scrolling box brings its own contents into reach; what has to be on screen is the box.
      if (/auto|scroll/.test(style.overflowX) && ancestor !== element) { left = box.left; right = box.right; continue; }
      if (/hidden|clip/.test(style.overflowX) && (right > box.right + tolerance || left < box.left - tolerance)) {
        problems.push(`"${words}" is cut off by ${ancestor.tagName.toLowerCase()}.${ancestor.getAttribute('class') ?? ''}`);
        return;
      }
    }
    if (left < -tolerance || right > scrollableRight + tolerance) problems.push(`"${words}" is past the edge of the screen`);
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const element = node.parentElement;
    const words = node.textContent?.trim().slice(0, 60);
    if (!words || !element || element.closest('script,style,template,title,desc,defs')) continue;
    range.selectNodeContents(node);
    for (const rect of Array.from(range.getClientRects())) judge(element, rect, words);
  }
  // A picture's words lost off its top or bottom. A text box has spare room above the capitals and below the line, so what
  // is judged is from the top of a capital letter (about a quarter of the font size down the box) to the baseline.
  for (const label of Array.from(document.querySelectorAll<SVGTextElement>('main svg text'))) {
    const picture = label.closest('svg');
    const words = label.textContent?.trim().slice(0, 60);
    if (!picture || !words || getComputedStyle(picture).overflow === 'visible') continue;
    const pictureBox = picture.getBoundingClientRect();
    const box = label.getBoundingClientRect();
    if (pictureBox.height <= 1 || !box.height) continue;
    const capitalTop = box.top + box.height * 0.22;
    const baseline = box.top + box.height * 0.78;
    if (capitalTop < pictureBox.top - 1 || baseline > pictureBox.bottom + 1) problems.push(`"${words}" is cut off at the top or bottom of ${picture.getAttribute('aria-labelledby')}`);
  }
  for (const math of Array.from(document.querySelectorAll('math'))) judge(math, math.getBoundingClientRect(), `formula ${math.getAttribute('alttext')?.slice(0, 60)}`);
  return [...new Set(problems)];
};

/** The text of each term's pop-up that runs past the pop-up or the screen. */
export const unreachablePopUpText = (): string[] => {
  const screenWidth = document.documentElement.clientWidth;
  const problems = new Set<string>();
  const shown = new Set<string>();
  for (const link of Array.from(document.querySelectorAll<HTMLAnchorElement>('a.term'))) {
    const term = link.dataset.term ?? link.dataset.def ?? '';
    if (shown.has(term)) continue;
    shown.add(term);
    link.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    const popUp = document.querySelector('.term-pop');
    if (!popUp) continue;
    const box = popUp.getBoundingClientRect();
    const walker = document.createTreeWalker(popUp, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.textContent?.trim() || node.parentElement?.closest('title,desc')) continue;
      range.selectNodeContents(node);
      // A picture clips its own words, so they are judged against its edges, not only the pop-up's.
      const bounds = node.parentElement?.closest('svg')?.getBoundingClientRect() ?? box;
      for (const rect of Array.from(range.getClientRects())) {
        if (rect.right > Math.min(box.right, bounds.right, screenWidth) + 2 || rect.left < Math.max(box.left, bounds.left, 0) - 2) problems.add(`pop-up ${term.slice(0, 30)}: "${node.textContent.trim().slice(0, 40)}" is cut off`);
      }
    }
  }
  return [...problems];
};

/** Registers one test for each page of a book: nothing is out of a phone reader's reach. */
export function testNoTextIsCutOff(bookName: string, bookPages: BookPage[]) {
  test.describe(`${bookName}: no text is out of reach on a ${PHONE_WIDTH_PX}px phone`, () => {
    test.use({ viewport: { width: PHONE_WIDTH_PX, height: 800 } });
    for (const bookPage of bookPages) {
      test(`${bookPage.path}: no words are cut off or past the screen`, async ({ page }: { page: Page }) => {
        await page.goto(bookPage.path, { waitUntil: 'load' });
        // Every face, not only those the page has used so far: a pop-up opened later would otherwise be measured in the
        // stand-in font, which on some systems is much wider than the one the reader sees.
        await page.evaluate(() => Promise.all(Array.from(document.fonts, (face) => face.load())));
        await page.evaluate(openEverything);
        expect(await page.evaluate(unreachableText)).toEqual([]);
        expect(await page.evaluate(unreachablePopUpText)).toEqual([]);
      });
    }
  });
}
