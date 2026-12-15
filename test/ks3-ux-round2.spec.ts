// KS3 UX review, round 2 (9 Dec 2026): docs/ks3-ux-review-2026-12-09.md. Run on its own with `npx playwright test ks3-ux-round2`.
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './support/fixtures';

const GRAPH_UNIT = '/courses/ks3/y8-real-graphs.html';
const OPTIONAL_UNIT = '/courses/ks3/y9-surds.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

const renderedLabelPx = (page: import('@playwright/test').Page, selector: string) => page.locator(selector).first().evaluate((el) => {
  const svg = el.closest('svg')!;
  return parseFloat(getComputedStyle(el).fontSize) * (svg.getBoundingClientRect().width / svg.viewBox.baseVal.width);
});

test('M1: a question figure is at most 480 x 420 px on a wide screen, so the question, the graph and the answer box fit together', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(GRAPH_UNIT);
  const pictures = await page.locator('figure.qfig svg').all();
  expect(pictures.length).toBeGreaterThan(3);
  for (const picture of pictures) {
    const box = (await picture.boundingBox())!;
    expect(box.width).toBeLessThanOrEqual(480.5);
    expect(box.height).toBeLessThanOrEqual(420.5);
  }
});

test('M1: on a phone the tick labels of a question graph render at 13px, axis titles at 12px, and every other tick label is hidden', async ({ page }) => {
  for (const width of [320, 375]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(GRAPH_UNIT);
    const graph = page.locator('figure.qfig svg.qfig-graph').first();
    await expect(graph, `${width}px: the graph is marked`).toHaveCount(1);
    await page.waitForTimeout(300);
    expect(await renderedLabelPx(page, 'figure.qfig svg.qfig-graph text.qfig-tick:visible'), `${width}px question graph tick label`).toBeGreaterThanOrEqual(12.5);
    expect(await renderedLabelPx(page, 'figure.qfig svg.qfig-graph text[text-anchor="middle"]:not(.qfig-tick):visible'), `${width}px axis title`).toBeGreaterThanOrEqual(11.5);
    const xTicks = graph.locator('text.qfig-tick[text-anchor="middle"]');
    expect(await xTicks.locator('visible=true').count(), `${width}px: every other x label is hidden`).toBe(Math.ceil((await xTicks.count()) / 2));
    await expect(xTicks.last(), 'the largest value keeps its number').toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  // On a wide screen nothing is hidden.
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(300);
  expect(await page.locator('figure.qfig svg.qfig-graph text.qfig-tick').evaluateAll((labels) => labels.filter((label) => getComputedStyle(label).display === 'none').length)).toBe(0);
  expect(await page.locator('figure.qfig svg.qfig-graph').first().evaluate((svg) => svg.getAttribute('viewBox') === (svg as unknown as HTMLElement).dataset.viewBox)).toBe(true);
});

// F2 and F3: on a phone no label overlaps another or is cut off by the picture's edge (y8-transformations has 9-unit labels, y8-scatter
// has long axis titles, y9-quadratic-graphs has negative numbers, y8-real-graphs has "kilometres").
for (const unit of ['y8-real-graphs', 'y9-other-graphs', 'y9-quadratic-graphs', 'y8-scatter', 'y8-transformations', 'y7-coordinates']) {
  test(`${unit}: on a phone, no graph label overlaps another or is cut off`, async ({ page }) => {
    for (const width of [320, 375]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`/courses/ks3/${unit}.html`);
      await page.evaluate(() => document.querySelectorAll('details').forEach((fold) => { fold.open = true; }));
      await page.waitForTimeout(500);
      const problems = await page.locator('figure.qfig svg.qfig-graph').evaluateAll((pictures) => {
        const found: string[] = [];
        pictures.forEach((picture, index) => {
          const frame = picture.getBoundingClientRect();
          if (frame.width === 0) return;
          const labels = [...picture.querySelectorAll('text')].filter((label) => label.getClientRects().length > 0);
          labels.forEach((label, position) => {
            const box = label.getBoundingClientRect();
            const name = `graph ${index} "${label.textContent}"`;
            if (box.left < frame.left - 0.5 || box.right > frame.right + 0.5 || box.top < frame.top - 0.5 || box.bottom > frame.bottom + 0.5) found.push(`${name} is cut off`);
            for (const other of labels.slice(position + 1)) {
              const o = other.getBoundingClientRect();
              if (box.left < o.right - 0.5 && o.left < box.right - 0.5 && box.top < o.bottom - 0.5 && o.top < box.bottom - 0.5) found.push(`${name} overlaps "${other.textContent}"`);
            }
          });
        });
        return found;
      });
      expect(problems, `${unit} at ${width}px`).toEqual([]);
    }
  });
}

test('F1: at 320px inline links and tinted terms stay on their own line, and each still has a 44px tap area', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const unit of ['y9-surds', 'y7-negatives-calc']) {
    await page.goto(`/courses/ks3/${unit}.html`);
    const problems = await page.locator('main.ks3 a:visible').evaluateAll((links) => {
      const found: string[] = [];
      for (const link of links) {
        if (!link.closest('p, li, dd') || getComputedStyle(link).display !== 'inline') continue; // buttons that are links are not inline text
        const lineHeight = parseFloat(getComputedStyle(link.closest('p, li, dd')!).lineHeight);
        for (const box of link.getClientRects()) if (box.height > lineHeight + 0.5) found.push(`"${link.textContent}" paints ${box.height}px on a ${lineHeight}px line`);
        const tapHeight = parseFloat(getComputedStyle(link, '::after').height);
        if (link.matches('.wrap p a, .wrap li a, .term') && !(tapHeight >= 43.5)) found.push(`"${link.textContent}" has a ${tapHeight}px tap area`);
      }
      return found;
    });
    expect(problems, unit).toEqual([]);
  }
});

test('M1: question graphs keep a clean axe result on a phone, light and dark', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto(GRAPH_UNIT);
    const violations = (await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations.map((v) => `${v.id}: ${v.help} ${v.nodes[0]?.target.join(' ')}`);
    expect(violations, scheme).toEqual([]);
  }
});

test('S2: the skip link, when focused, is a solid block above the header (not over the logo) with a visible ring', async ({ page }) => {
  await page.goto('/courses/ks3/y7-negatives-calc.html');
  await page.keyboard.press('Tab');
  const skip = page.locator('.skip-link');
  await expect(skip).toBeFocused();
  const style = await skip.evaluate((el) => { const s = getComputedStyle(el); return { background: s.backgroundColor, outline: `${s.outlineWidth} ${s.outlineStyle} ${s.outlineColor}`, position: s.position }; });
  expect(style).toEqual({ background: 'rgb(255, 255, 255)', outline: '3px solid rgb(15, 36, 64)', position: 'static' });
  const skipBox = (await skip.boundingBox())!;
  const logoBox = (await page.locator('.site-header .brand').boundingBox())!;
  expect(skipBox.y + skipBox.height, 'the skip link ends above the logo').toBeLessThanOrEqual(logoBox.y + 1);
});

// The unit now has "The plan for this unit" in place of "On this page": the review's fault was a doubled number
// ("2. 1. Exact values"), so the plan must number each section once, from the list, with the names unnumbered.
test('S3: "The plan for this unit" shows each section once, numbered once', async ({ page }) => {
  await page.goto(OPTIONAL_UNIT);
  await expect(page.locator('.toc')).toHaveCount(0);
  expect(await page.locator('.roadmap ol').evaluate((list) => getComputedStyle(list).listStyleType)).toBe('decimal');
  const names = await page.locator('.roadmap ol li a').allTextContents();
  const headings = await page.locator('main section h2').evaluateAll((hs) => hs.map((h) => h.textContent!.trim()).filter((t) => /^\d+\.\s/.test(t)));
  expect(names.map((name, i) => `${i + 1}. ${name.trim()}`)).toEqual(headings);
  for (const name of names) expect(name.trim(), 'no number of its own').not.toMatch(/^\d/);
});

test('S4: an optional GCSE section says so in its heading, its Check heading, its note and the "I can" line, and the page never says "preview" or "programme"', async ({ page }) => {
  await page.goto(OPTIONAL_UNIT);
  await expect(page.getByRole('heading', { level: 2, name: '5. Simplifying roots (optional, GCSE topic)' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Check: simplifying roots (optional, GCSE topic)' })).toBeVisible();
  await expect(page.locator('p.muted', { hasText: 'Optional, GCSE topic.' }).first()).toContainText('This section is GCSE work. You can skip it and come back later.');
  await expect(page.locator('.ican li', { hasText: '(optional, GCSE topic)' })).toHaveCount(1);
  expect(await page.locator('main').innerText()).not.toMatch(/preview|programme/i);
});

test('S5: the hero Listen-buttons switch is an outline pill, with its state in its name and no aria-pressed', async ({ page }) => {
  await page.goto('/courses/ks3/y7-negatives-calc.html');
  const voice = page.locator('.hero .voice-switch');
  await expect(voice).toHaveText('Listen buttons: on');
  await expect(voice).not.toHaveAttribute('aria-pressed');
  const look = async (selector: string) => page.locator(selector).first().evaluate((el) => { const s = getComputedStyle(el); return { background: s.backgroundColor, border: s.borderTopColor }; });
  expect((await look('.hero .voice-switch')).background).toBe('rgba(0, 0, 0, 0)');
  expect((await look('.ks3-start-wrap a.ks3-start')).background).not.toBe('rgba(0, 0, 0, 0)');
});

test('S8: inline links are 44px high, an "I can" row is a 44px tap target, and its box lines up with the first line of text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(OPTIONAL_UNIT);
  const links = await page.locator('main.ks3 .words-strip a:visible, main.ks3 .needs a:visible, main.ks3 .crumbs a:visible, main.ks3 .fast-route a:visible, main.ks3 .wrap p a:visible').all();
  expect(links.length).toBeGreaterThan(3);
  for (const link of links) {
    // The tap area is the link's box or, for a link in a sentence, the invisible ::after that reaches above and below it.
    const tapHeight = await link.evaluate((el) => Math.max(Math.min(...[...el.getClientRects()].map((r) => r.height)), parseFloat(getComputedStyle(el, '::after').height) || 0));
    expect(tapHeight, `${await link.textContent()}`).toBeGreaterThanOrEqual(43.5);
  }
  const row = page.locator('.ican li label').first();
  await row.scrollIntoViewIfNeeded();
  expect((await row.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const checkbox = (await row.locator('input').boundingBox())!;
  const firstLine = await row.evaluate((label) => {
    const range = document.createRange();
    range.selectNodeContents(label.lastChild!);
    const rect = range.getClientRects()[0];
    return rect.top + rect.height / 2;
  });
  expect(Math.abs(checkbox.y + checkbox.height / 2 - firstLine), 'the checkbox is centred on the first line of text').toBeLessThan(4);
});
