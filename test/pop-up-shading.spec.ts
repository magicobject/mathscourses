import { test, expect } from '@playwright/test';

// A glossary pop-up shows a copy of a hidden picture. Its stripes and clip shapes are found by id, and the browser
// used to find the hidden original's: stripes came out blank, and "intersection" shaded a whole circle, not the overlap.
const PICTURES = [
  { page: '/courses/gcse/probability-basics.html', term: 'intersection' },
  { page: '/courses/gcse/conditional-probability.html', term: 'venn-diagram' },
  { page: '/courses/a-level/graphs-polynomials.html', term: 'intersection' },
  { page: '/courses/a-level/trapezium-rule.html', term: 'over-and-under-estimate' },
  { page: '/courses/a-level/trapezium-rule.html', term: 'error-of-an-estimate' },
  { page: '/courses/a-level-mechanics/suvat.html', term: 'constant-acceleration-formulae' },
  { page: '/courses/further-pure/improper-integrals-mean-value.html', term: 'improper-integral' },
] as const;

for (const { page: path, term } of PICTURES) {
  test(`${path}: the "${term}" pop-up picture is shaded as it is drawn`, async ({ page }) => {
    await page.goto(path);
    await page.evaluate((wantedTerm) => {
      document.querySelectorAll('details').forEach((fold) => { fold.open = true; });
      const link = document.querySelector(`main a.term[data-term="${wantedTerm}"]`);
      link?.scrollIntoView({ block: 'center' });
      link?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    }, term);
    const picture = page.locator('.term-pop svg').first();
    await expect(picture).toBeVisible();
    // Every fill or clip shape the pop-up picture uses must be the one inside it: a hidden one draws nothing.
    const found = await picture.evaluate((svg) => {
      const markup = Array.from(svg.querySelectorAll('*')).flatMap((shape) => Array.from(shape.attributes, (attribute) => attribute.value));
      const ids = markup.flatMap((value) => Array.from(value.matchAll(/url\(#([^)]+)\)/g), (match) => match[1] ?? ''));
      return ids.map((id) => ({ id, isOwn: svg.contains(document.getElementById(id)) }));
    });
    expect(found.length, 'this picture no longer uses a stripe or clip shape: choose another').toBeGreaterThan(0);
    expect(found.filter(({ isOwn }) => !isOwn)).toEqual([]);
  });
}
