import { test, expect } from './support/fixtures';
import { ALEVEL_PAGES } from './support/alevel-pages';

// On a phone, a formula must not run past the edge of the block that holds it, or, a little wider than its text, past the
// edge of the card around it: seen whole in the card's margin is better than in a box that hides its end.
// Long formulas are cut at their equals signs (and long pieces at + or -) by the build, so they wrap; a formula that cannot wrap would show up here.
// The page script hides hints, solutions, wrong-answer notes and options until a student asks, so they are forced
// visible first, and closed "Check my answer" blocks are opened. A formula that still has no size is a failure,
// not a skip: it was not measured.
for (const bookPage of ALEVEL_PAGES) {
  test(`${bookPage.path}: no formula is wider than its container at 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(bookPage.path);
    await page.addStyleTag({ content: '.ladder, .wrong, .options, .solution, [hidden] { display: block !important; visibility: visible !important; }' });
    const problems = await page.evaluate(async () => {
      document.querySelectorAll('details').forEach((d) => { d.open = true; });
      // The page script boxes a formula that is too wide once it has been drawn.
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const out: string[] = [];
      for (const m of document.querySelectorAll('math')) {
        // .mw keeps a formula and its punctuation on one line. A formula or table in a box that scrolls (wide-boxes.mjs) may be
        // wider than the page, so it is the box that must fit, and the box must be reachable by keyboard.
        const scroller = m.closest<HTMLElement>('.scroll-own');
        const el = scroller ?? m.closest<HTMLElement>('.mw') ?? m;
        const box = el.getBoundingClientRect();
        const name = (m.getAttribute('alttext') ?? '').slice(0, 70);
        if (box.width === 0) { out.push(`not measured (no size): ${name}`); continue; }
        if (scroller && scroller.scrollWidth > scroller.clientWidth + 1 && scroller.tabIndex < 0) out.push(`cannot be reached by keyboard: ${name}`);
        if (m.closest('.eq')) continue; // a display equation scrolls inside its own box
        const holder = (el.parentElement as HTMLElement).closest('p, li, figcaption, h2, h3, td, th, summary, div') as HTMLElement;
        const textRight = holder.getBoundingClientRect().right - parseFloat(getComputedStyle(holder).paddingRight || '0');
        const mathBox = m.getBoundingClientRect();
        // A <math> element can be narrower than what it draws, so its own scroll width counts too.
        const mathRight = mathBox.left + Math.max(mathBox.width, m.scrollWidth);
        const drawnRight = scroller ? box.right : Math.max(box.right, mathRight);
        const card = scroller || m.closest('button, label') || holder.closest('td, th') ? null : holder.closest('.q, .worked, .flip-side, .key, .callout, .g-entry');
        // The full stop kept beside a formula may sit on the card's edge; the formula itself may not cross it.
        const isInCard = card !== null && mathRight <= card.getBoundingClientRect().right + 1;
        const isPastScreen = drawnRight > document.documentElement.clientWidth + 1;
        if ((drawnRight > textRight + 2 && !isInCard) || isPastScreen) out.push(`${Math.round(drawnRight - textRight)}px too wide: ${name}`);
      }
      return out;
    });
    expect(problems).toEqual([]);
  });
}
