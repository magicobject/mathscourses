import { test, expect } from './support/fixtures';
import { faintText } from './support/faint-text';

// "Tinted page" in Reading options with a dark device: book.css's tint gives cards a fixed cream, under the dark theme's pale ink.
test('/courses/ks3/y7-powers-roots.html: a question stays readable with Tinted page on in the dark', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/courses/ks3/y7-powers-roots.html');
  await page.evaluate(() => document.documentElement.classList.add('read-tint'));
  const question = page.locator('.q:visible').first();
  await expect(question).toBeVisible();
  expect(await faintText(question)).toEqual([]);
});

test('/courses/ks3/y7-powers-roots.html: the "nearly" message is readable in the dark', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/courses/ks3/y7-powers-roots.html');
  const question = page.locator('.q:visible').first();
  // The message a right value in the wrong form gets; its colour comes from the class alone.
  await question.evaluate((node) => {
    const feedback = node.querySelector('.q-feedback') ?? node.appendChild(document.createElement('p'));
    feedback.className = 'q-feedback nearly';
    feedback.textContent = 'Nearly there.';
  });
  expect(await faintText(question)).toEqual([]);
});
