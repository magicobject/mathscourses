import { test, expect } from './support/fixtures';
import { violations } from './support/axe-violations';
import type { Locator, Page } from '@playwright/test';

// Marked questions in the dark: the words of an answered question must stay readable. The other KS1 axe test only looks at
// unanswered steps. Both ways of getting dark are tried: the device setting, and the Reading options dark theme.
const WAYS = ['device', 'theme'] as const;

/** Text (::after labels included, which axe skips) below 4.5:1 on the background it sits on, inside one question. */
async function faintText(question: Locator) {
  return question.evaluate((root) => {
    const rgba = (css: string) => (css.match(/[\d.]+/g) ?? []).map(Number);
    const behind = (start: Element) => {
      for (let node: Element | null = start; node; node = node.parentElement) {
        const [r, g, b, a = 1] = rgba(getComputedStyle(node).backgroundColor);
        if (a > 0.99) return [r!, g!, b!];
      }
      return rgba(getComputedStyle(document.body).backgroundColor).slice(0, 3);
    };
    const light = ([r, g, b]: number[]) => {
      const [x, y, z] = [r!, g!, b!].map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * x! + 0.7152 * y! + 0.0722 * z!;
    };
    const ratio = (a: number[], b: number[]) => { const [hi, lo] = [light(a), light(b)].sort((p, q) => q - p); return (hi! + 0.05) / (lo! + 0.05); };
    const faint: string[] = [];
    for (const node of [root, ...root.querySelectorAll('*')]) {
      if (!node.checkVisibility() || node.closest('svg, .sr, .sr-only') || (node as HTMLButtonElement).disabled) continue;
      const style = getComputedStyle(node);
      const typed = node instanceof HTMLInputElement && node.type === 'text' ? node.value : '';
      const own = [...node.childNodes].filter((child) => child.nodeType === 3).map((child) => child.textContent!.trim()).join('');
      const after = getComputedStyle(node, '::after');
      const label = /^"(.+)"/.exec(after.content)?.[1]?.trim() ?? '';
      for (const [words, colour] of [[own || typed, style.color], [label, after.color]] as const) {
        if (!words) continue;
        const found = ratio(rgba(colour).slice(0, 3), behind(node));
        if (found < 4.5) faint.push(`${node.className || node.tagName} "${words.slice(0, 30)}" ${found.toFixed(2)}`);
      }
    }
    return faint;
  });
}

async function openDark(page: Page, id: string, way: (typeof WAYS)[number]) {
  await page.emulateMedia({ colorScheme: way === 'device' ? 'dark' : 'light' });
  await page.goto(`/courses/ks1/${id}.html`);
  if (way === 'theme') await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
  // Every step shown at once, so each question can be answered where it is.
  await page.addStyleTag({ content: '.ks1-step[hidden]{display:block !important}' });
}

async function check(page: Page, question: Locator, state: string) {
  await page.mouse.move(0, 0);
  expect.soft(await faintText(question), state).toEqual([]);
}

for (const way of WAYS) {
  test(`/courses/ks1/y1-bonds-5.html: every marked state is readable in the dark (${way})`, async ({ page }) => {
    await openDark(page, 'y1-bonds-5', way);

    const choice = page.locator('.q[data-type="mc"]').first();
    await choice.locator('.mc-option[data-why], .mc-option').filter({ hasText: '3 and 3' }).click();
    await check(page, choice, 'wrong choice');
    await choice.locator('.mc-option').filter({ hasText: '3 and 2' }).click();
    await expect(choice.locator('.mc-option.is-right')).toHaveCount(1);
    await check(page, choice, 'right choice');

    const typed = page.locator('.q[data-mode="value"]').first();
    await typed.getByLabel('Your answer').fill('4');
    await typed.getByRole('button', { name: 'Check' }).click();
    await check(page, typed, 'wrong typed answer');
    const clue = typed.getByRole('button', { name: /clue/i });
    while (await clue.isVisible() && await clue.isEnabled()) await clue.click();
    await check(page, typed, 'clues open');
    await typed.getByLabel('Your answer').fill('3');
    await typed.getByRole('button', { name: 'Check' }).click();
    await expect(typed).toHaveClass(/q-correct/);
    await check(page, typed, 'right typed answer');

    const claim = page.locator('.ks1-q[data-ks1-answer="claim"]').first();
    await claim.locator('.ks1-q-choice').filter({ hasText: /never|no/i }).first().click();
    await claim.getByRole('button', { name: 'Check' }).click();
    await expect(claim.locator('.q-feedback')).not.toBeEmpty();
    await claim.getByRole('button', { name: /clue/i }).click();
    await check(page, claim, 'wrong claim');

    expect(await violations(page), 'axe on the answered page').toEqual([]);
  });
}
