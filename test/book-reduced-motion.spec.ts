// A reader who has asked their device for less movement (prefers-reduced-motion: reduce) gets no smooth scrolling anywhere:
// an in-page link and the Top button go straight there. style.css sets the smooth scrolling, and loads after book.css.
import { test, expect } from './support/fixtures';

const PAGES = ['/', '/courses/gcse/ratio.html', '/courses/ks2/y6-equations.html', '/courses/ks3/y7-coordinates.html', '/courses/a-level/inequalities.html', '/courses/beyond/habit-small-cases.html'];

for (const path of PAGES) {
  test(`${path} scrolls smoothly only for a reader who has not asked for less movement`, async ({ page }) => {
    const scrollBehaviour = () => page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    expect(await scrollBehaviour()).toBe('auto');
    // a scroll that glides has not arrived by the next line; one that goes straight there has
    expect(await page.evaluate(() => { window.scrollTo(0, 600); return window.scrollY; })).toBe(600);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    expect(await scrollBehaviour()).toBe('smooth');
  });
}

test('/courses/gcse/ratio.html every scroll the page asks for is instant with reduced motion, and glides without it', async ({ page }) => {
  await page.addInitScript(() => {
    const asked: unknown[] = [];
    Object.assign(window, { askedBehaviours: asked });
    const scrollTo = window.scrollTo.bind(window);
    window.scrollTo = ((options: ScrollToOptions) => { asked.push(options.behavior); scrollTo(options); }) as typeof window.scrollTo;
    const scrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function noteAndScroll(options) { asked.push((options as ScrollIntoViewOptions)?.behavior); scrollIntoView.call(this, options); };
  });
  await page.setViewportSize({ width: 390, height: 800 }); // on a phone the answer box is brought to the middle of the screen
  for (const [reducedMotion, behaviour] of [['reduce', 'auto'], ['no-preference', 'smooth']] as const) {
    await page.emulateMedia({ reducedMotion });
    await page.goto('/courses/gcse/ratio.html');
    await page.locator('.q-input').first().focus();
    await expect.poll(() => page.evaluate(() => Reflect.get(window, 'askedBehaviours'))).toEqual([behaviour]);
    await page.locator('.q-input').first().blur(); // the Top button steps aside while a student types
    await page.evaluate(() => window.scrollTo({ top: 5000, behavior: 'instant' }));
    await page.getByRole('button', { name: 'Back to top' }).click();
    expect(await page.evaluate(() => (Reflect.get(window, 'askedBehaviours') as string[]).at(-1))).toBe(behaviour);
  }
});
