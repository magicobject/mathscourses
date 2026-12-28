// On a phone the page itself never scrolls sideways, even with every solution open. A wide formula or table scrolls inside
// its own box, which a finger can drag and the keyboard can reach, with nothing cut off.
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { MECH_PAGES } from './support/mech-pages';

const PHONE_WIDTH_PX = 320;

// The teacher answer keys too: every topic page has one.
const hubAndGlossary = /\/(glossary\.html)?$/;
const PATHS = MECH_PAGES.flatMap(({ path }) => (hubAndGlossary.test(path) ? [path] : [path, path.replace(/([^/]+)$/, 'key/$1')]));

/** Opens every section, clue, message and solution a reader can open. */
const openEverything = () => {
  document.querySelectorAll('details').forEach((details) => { details.open = true; });
  document.querySelectorAll('.solution').forEach((solution) => solution.classList.add('open'));
  for (const element of Array.from(document.querySelectorAll<HTMLElement>('main *'))) {
    if (element instanceof SVGElement || element.matches('script,style,template,[data-term-figures],.sr,.sr-only,math,math *')) continue;
    if (getComputedStyle(element).display !== 'none') continue;
    element.removeAttribute('hidden');
    if (getComputedStyle(element).display === 'none') element.style.setProperty('display', 'revert', 'important');
  }
};

/** What makes the page wider than the screen: the outermost elements that stick out and sit in no scrolling box. */
const pageWideners = (): string[] => {
  const screenWidth = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth <= screenWidth) return [];
  const sticksOut = (element: Element) => {
    if (element.getBoundingClientRect().right <= screenWidth + 0.5) return false;
    for (let box = element.parentElement; box && box !== document.body; box = box.parentElement) {
      if (getComputedStyle(box).overflowX !== 'visible') return false;
    }
    return true;
  };
  const wide = Array.from(document.querySelectorAll('main *')).filter(sticksOut);
  const describe = (element: Element) => `${element.tagName.toLowerCase()}.${element.getAttribute('class') ?? ''} in ${element.closest('[id]')?.id} "${element.textContent?.trim().slice(0, 50)}"`;
  const outermost = wide.filter((element) => !wide.includes(element.parentElement!)).map(describe);
  return [`the page is ${document.documentElement.scrollWidth}px wide`, ...outermost];
};

/** Boxes that scroll sideways but cannot be reached with the keyboard. */
const unreachableScrollers = (): string[] => Array.from(document.querySelectorAll<HTMLElement>('main *'))
  .filter((box) => box.scrollWidth > box.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(box).overflowX))
  .filter((box) => box.tabIndex < 0 && !box.querySelector('a[href],button,input,select,textarea,summary,[tabindex="0"]'))
  .map((box) => `${box.tagName.toLowerCase()}.${box.className} in ${box.closest('[id]')?.id} scrolls ${box.scrollWidth - box.clientWidth}px and takes no keyboard focus`);

test.describe(`A-level Mechanics: the page never scrolls sideways on a ${PHONE_WIDTH_PX}px phone`, () => {
  test.use({ viewport: { width: PHONE_WIDTH_PX, height: 800 } });
  for (const path of PATHS) {
    test(`${path}: with every solution open, only a wide formula or table scrolls, inside its own box`, async ({ page }: { page: Page }) => {
      await page.goto(path, { waitUntil: 'load' });
      await page.evaluate(() => Promise.all(Array.from(document.fonts, (face) => face.load())));
      await page.evaluate(openEverything);
      expect(await page.evaluate(pageWideners)).toEqual([]);
      await expect.poll(() => page.evaluate(unreachableScrollers)).toEqual([]);
    });
  }
});
