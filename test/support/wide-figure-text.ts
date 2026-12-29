import { expect, type Page } from '@playwright/test';

// Above phone width the column is still narrow (just past 480px, and in the two-up "Flip it" boxes), so a 720-wide picture
// shrinks its words. Every label of every mechanics picture is at least this tall on screen at each of these widths.
export const WIDE_WIDTHS = [481, 560, 641, 768, 1280] as const;
const MIN_RENDERED_LABEL_PX = 12;

export async function expectWideFigureText(page: Page, path: string): Promise<void> {
  const faults: string[] = [];
  await page.goto(path);
  for (const width of WIDE_WIDTHS) {
    await page.setViewportSize({ width, height: 800 });
    await page.evaluate(() => {
      document.querySelectorAll('details').forEach((details) => { details.open = true; });
      document.querySelectorAll('.solution').forEach((solution) => solution.classList.add('open'));
      document.querySelectorAll('main [hidden]:not([data-term-figures])').forEach((element) => element.removeAttribute('hidden'));
    });
    faults.push(...await page.evaluate(([minPx, at]) => Array.from(document.querySelectorAll<SVGSVGElement>('svg.mech-fig')).flatMap((svg) => {
      // Everything is opened above, so a picture with no width has collapsed. The glossary's store of pictures for the pop-ups is hidden on purpose.
      if (!svg.getBoundingClientRect().width) return svg.closest('[data-term-figures], .term-pop, template') ? [] : [`${at}px: no width: ${svg.getAttribute('aria-labelledby')}`];
      return Array.from(svg.querySelectorAll('text')).filter((label) => label.textContent?.trim()).flatMap((label) => {
        const matrix = label.getScreenCTM()!;
        const px = parseFloat(getComputedStyle(label).fontSize) * Math.hypot(matrix.a, matrix.b);
        return px < minPx - 0.01 ? [`${at}px: ${px.toFixed(1)}px "${label.textContent!.trim()}" in ${svg.getAttribute('aria-labelledby')}`] : [];
      });
    }), [MIN_RENDERED_LABEL_PX, width] as const));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 0) faults.push(`${width}px: the page scrolls sideways by ${overflow}px`);
  }
  expect(faults).toEqual([]);
}
