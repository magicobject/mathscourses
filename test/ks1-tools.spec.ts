import { test, expect } from './support/fixtures';
import { violations } from './support/axe-violations';

// KS1 mission pages (docs/ks1-design.md section 11): the page tools sit in one row, and Calm and Play explain themselves
// on hover, on keyboard focus and on a tap.
const PAGE = '/courses/ks1/y1-add-20.html';

test('/courses/ks1/y1-add-20.html: Calm, Play and Reading options are in one row, each 56px tall', async ({ page }) => {
  await page.goto(PAGE);
  const boxes = [] as { y: number; h: number }[];
  for (const locator of [page.getByRole('button', { name: /^Calm:/ }), page.getByRole('button', { name: /^Play:/ }), page.locator('.ks1-controls summary', { hasText: 'Reading options' })]) {
    const box = (await locator.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(56);
    boxes.push({ y: box.y, h: box.height });
  }
  expect(Math.abs(boxes[0].y - boxes[1].y)).toBeLessThan(4);
  expect(Math.abs(boxes[0].y - boxes[2].y)).toBeLessThan(4);
});

for (const [name, helpId, words] of [['Calm', 'ks1-help-1', /keeps the pictures still/], ['Play', 'ks1-help-2', /small sound/]] as const) {
  test(`/courses/ks1/y1-add-20.html: ${name} has help on hover, on focus and on a tap, read with the button`, async ({ page }) => {
    await page.goto(PAGE);
    const button = page.getByRole('button', { name: new RegExp(`^${name}:`) });
    const help = page.locator(`#${helpId}`);
    await expect(help).toBeHidden();
    await expect(button).toHaveAttribute('aria-describedby', helpId);
    await button.hover();
    await expect(help).toBeVisible();
    await expect(help).toHaveText(words);
    await page.mouse.move(0, 700);
    await expect(help).toBeHidden();
    await button.focus();
    await expect(help).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(help).toBeHidden();
    await page.mouse.move(0, 700);
    await page.evaluate(() => (document.activeElement as HTMLElement).blur());
    await button.click();
    await page.mouse.move(0, 700);
    await expect(help).toBeVisible(); // a tap keeps it
    await page.mouse.click(5, 700);
    await expect(help).toBeHidden();
  });
}

for (const scheme of ['light', 'dark'] as const) test(`/courses/ks1/y1-add-20.html: the tools row and an open help line pass the accessibility check, ${scheme}`, async ({ page }) => {
  await page.emulateMedia({ colorScheme: scheme });
  await page.goto(PAGE);
  await page.getByRole('button', { name: /^Calm:/ }).click();
  expect(await violations(page)).toEqual([]);
  await page.locator('.ks1-controls summary', { hasText: 'Reading options' }).click();
  expect(await violations(page)).toEqual([]);
});

test('/courses/ks1/y1-add-20.html: the tools row does not make the page wider than a 320px phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(PAGE);
  await page.locator('.ks1-controls summary', { hasText: 'Reading options' }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('/courses/ks1/y1-add-20.html: there is no "Skip the basics" and no "Know the basics?" bar', async ({ page }) => {
  await page.goto(PAGE);
  await page.getByRole('button', { name: 'Show the whole page' }).click();
  await expect(page.getByText('Skip the basics')).toHaveCount(0);
  await expect(page.getByText('Know the basics?')).toHaveCount(0);
  await expect(page.locator('.fast-link')).toHaveCount(0);
  await expect(page.locator('.fast-toggle:not(.fast-print)')).toHaveCount(0);
});

test('/courses/ks1/y1-add-20.html: "On this page" comes first, says what each part teaches, and a tap goes to that step', async ({ page }) => {
  await page.goto(PAGE);
  const contents = page.locator('nav.ks1-contents');
  await expect(contents.getByText('On this page', { exact: true })).toBeVisible();
  const links = contents.locator('a');
  expect(await links.count()).toBeGreaterThanOrEqual(5);
  // before any of the work: it sits above the first step
  const contentsBox = (await contents.boundingBox())!;
  const firstStepBox = (await page.locator('section.ks1-step').first().boundingBox())!;
  expect(contentsBox.y + contentsBox.height).toBeLessThanOrEqual(firstStepBox.y + 1);
  expect((await links.first().boundingBox())!.height).toBeGreaterThanOrEqual(56);
  await expect(links.first()).toHaveAttribute('aria-current', 'step');
  await links.nth(2).click();
  await expect(page.locator('section.ks1-step:not([hidden]) h2')).toHaveText('Look and think');
  await expect(links.nth(2)).toHaveAttribute('aria-current', 'step');
  await expect(links.first()).not.toHaveAttribute('aria-current', 'step');
  await page.getByRole('button', { name: 'Show the whole page' }).click();
  await expect(links.first()).not.toHaveAttribute('aria-current', 'step');
  await links.nth(3).click();
  await expect(page.locator('section.ks1-step:not([hidden])')).toHaveCount(await page.locator('section.ks1-step').count());
});

test('/courses/ks1/y2-times-5.html: "On this page" is axe clean and fits 320px, light and dark', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/courses/ks1/y2-times-5.html');
    expect(await violations(page)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
});

test('/courses/ks1/y1-add-20.html: the print buttons are two icons at the side, each named, 56px, axe clean, light and dark, fitting 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(PAGE);
  const tools = page.locator('.ks1-print-tools');
  await expect(tools.getByRole('button')).toHaveCount(2);
  await expect(tools.getByRole('button', { name: 'Print worksheet (questions only)' })).toHaveAttribute('title', 'Print worksheet (questions only)');
  await expect(tools.getByRole('button', { name: 'Print with answers' })).toHaveAttribute('title', 'Print with answers');
  await expect(page.locator('.fast-route')).toHaveCount(0);
  for (const button of await tools.getByRole('button').all()) {
    const box = await button.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(56);
    expect(box!.height).toBeGreaterThanOrEqual(56);
    expect(box!.x + box!.width).toBeLessThanOrEqual(320);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    const found = await violations(page);
    expect(found).toEqual([]);
  }
});
