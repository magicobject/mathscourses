import { test, expect } from './support/fixtures';
import { openOptions } from './support/ks1-options';
import { violations } from './support/axe-violations';

// The KS1 stage preview (/courses/ks1/stage-preview.html): one step at a time, a star path, Back and Next, a way back
// to the whole page, and where the child got to kept on this device. The page is noindex and unlinked.
const PAGE = '/courses/ks1/stage-preview.html';

test('/courses/ks1/stage-preview.html: shows one step at a time and moves with Next and Back', async ({ page }) => {
  await page.goto(PAGE);
  const steps = page.locator('section.ks1-step');
  const count = await steps.count();
  expect(count).toBeGreaterThanOrEqual(4);
  await expect(page.locator('section.ks1-step:not([hidden])')).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Back', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Play with the frame' })).toBeFocused();
  await expect(page.getByRole('status').filter({ hasText: 'Step 2 of' })).toHaveCount(1);
  await expect(page.locator('.ks1-star[data-state="done"]')).toHaveCount(1);
  await expect(page.locator('.ks1-star[aria-current="step"]')).toHaveCount(1);
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Pip has a ten frame' })).toBeVisible();
});

test('/courses/ks1/stage-preview.html: the question is answered inside the stage, and the step is kept after a reload', async ({ page }) => {
  await page.goto(PAGE);
  for (let i = 0; i < 4; i += 1) await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Try it' })).toBeVisible();
  await page.locator('.q-input').first().fill('3');
  await page.getByRole('button', { name: /check/i }).first().click();
  await expect(page.locator('.q').first()).toHaveClass(/q-correct/);
  await page.reload();
  await expect(page.getByRole('heading', { level: 2, name: 'Try it' })).toBeVisible();
});

test('/courses/ks1/stage-preview.html: "Show the whole page" shows every step, and the choice is kept', async ({ page }) => {
  await page.goto(PAGE);
  await openOptions(page);
  await page.getByRole('button', { name: 'Show the whole page' }).click();
  await expect(page.locator('section.ks1-step:not([hidden])')).toHaveCount(await page.locator('section.ks1-step').count());
  await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeHidden();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Show one step at a time' })).toBeVisible();
});

test('/courses/ks1/stage-preview.html: with scripts off every step is on show', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(PAGE);
  await expect(page.locator('section.ks1-step:not([hidden])')).toHaveCount(await page.locator('section.ks1-step').count());
  await context.close();
});

test('/courses/ks1/stage-preview.html: controls are at least 56px, there is no sideways scroll, and axe is clean at 320px, light and dark', async ({ page }) => {
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE);
    for (let step = 0; step < 6; step += 1) {
      expect(await violations(page), `${scheme} step ${step}`).toEqual([]);
      for (const name of ['Next', 'Back']) {
        const box = await page.getByRole('button', { name, exact: true }).boundingBox();
        expect(box!.height, `${name} height`).toBeGreaterThanOrEqual(56);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${scheme}: no sideways scroll`).toBeLessThanOrEqual(320);
      const next = page.getByRole('button', { name: 'Next', exact: true });
      if (await next.isDisabled()) break;
      await next.click();
    }
    await page.evaluate(() => localStorage.clear());
  }
});

test('/courses/ks1/stage-preview.html: is noindex, is not in the sitemap and makes no request to another site', async ({ page, request }) => {
  const outside: string[] = [];
  page.on('request', (r) => { if (/^https?:/.test(r.url()) && !/localhost|127\.0\.0\.1/.test(r.url())) outside.push(r.url()); });
  await page.goto(PAGE);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  expect(outside).toEqual([]);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).not.toContain('stage-preview');
});

test('/courses/ks1/stage-preview.html: the ten frame can be played with by tap and keyboard, and every change is said in words', async ({ page }) => {
  await page.goto(PAGE);
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  const tool = page.locator('[data-manip="ten-frame"]');
  await expect(tool.locator('.ks1-tf-place')).toHaveCount(10);
  await expect(tool.locator('.manip-fallback')).toBeHidden();
  const status = tool.getByRole('status');
  await tool.getByRole('button', { name: 'Place 1 of 10' }).click();
  await expect(status).toHaveText('1 counter. 9 empty places.');
  const second = tool.getByRole('button', { name: 'Place 2 of 10' });
  await second.focus();
  await page.keyboard.press('Enter');
  await expect(status).toHaveText('2 counters. 8 empty places.');
  await expect(second).toHaveAttribute('aria-pressed', 'true');
  await second.click();
  await expect(status).toHaveText('1 counter. 9 empty places.');
  await tool.getByRole('button', { name: 'Clear the frame' }).click();
  await expect(status).toHaveText('No counters. 10 empty places.');
  for (const place of await tool.locator('.ks1-tf-place').all()) {
    const box = await place.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(56);
    expect(box!.height).toBeGreaterThanOrEqual(56);
  }
});

test('/courses/ks1/stage-preview.html: with scripts off the ten frame is explained in words', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(PAGE);
  await expect(page.locator('[data-manip="ten-frame"] .manip-fallback')).toBeVisible();
  await context.close();
});

test('/courses/ks1/stage-preview.html: counters move between the tray and the mat by tap and keyboard, said in words', async ({ page }) => {
  await page.goto(PAGE);
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  const tool = page.locator('[data-manip="counters"]');
  await expect(tool.locator('.ks1-ct-counter')).toHaveCount(6);
  await expect(tool.locator('.manip-fallback')).toBeHidden();
  const status = tool.getByRole('status');
  const first = tool.getByRole('button', { name: 'Counter 1 of 6' });
  await first.click();
  await expect(status).toHaveText('1 on the mat. 5 in the tray.');
  await expect(first).toHaveAttribute('data-on-mat', 'true');
  await expect(first).toBeFocused();
  await expect(tool.locator('.ks1-ct-mat .ks1-ct-counter')).toHaveCount(1);
  const third = tool.getByRole('button', { name: 'Counter 3 of 6' });
  await third.focus();
  await page.keyboard.press('Space');
  await expect(status).toHaveText('2 on the mat. 4 in the tray.');
  await first.click();
  await expect(status).toHaveText('1 on the mat. 5 in the tray.');
  await tool.getByRole('button', { name: 'Put them all back' }).click();
  await expect(status).toHaveText('0 on the mat. 6 in the tray.');
  for (const counter of await tool.locator('.ks1-ct-counter').all()) {
    const box = await counter.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(56);
    expect(box!.height).toBeGreaterThanOrEqual(56);
  }
});

test('/courses/ks1/stage-preview.html: with scripts off the counters are explained in words', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(PAGE);
  await expect(page.locator('[data-manip="counters"] .manip-fallback')).toBeVisible();
  await context.close();
});

test('/courses/ks1/stage-preview.html: the counters, half on the mat, are axe clean and fit at 320px, light and dark', async ({ page }) => {
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE);
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    const tool = page.locator('[data-manip="counters"]');
    for (const number of [1, 2, 3]) await tool.getByRole('button', { name: `Counter ${number} of 6` }).click();
    expect(await violations(page), scheme).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${scheme}: no sideways scroll`).toBeLessThanOrEqual(320);
    await page.evaluate(() => localStorage.clear());
  }
});

test('/courses/ks1/stage-preview.html: the number line moves its marker by tap, hop and keyboard, said in words', async ({ page }) => {
  await page.goto(PAGE);
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  const tool = page.locator('[data-manip="number-line"]');
  await expect(tool.locator('.ks1-nl-tick')).toHaveCount(21);
  await expect(tool.locator('.manip-fallback')).toBeHidden();
  const status = tool.getByRole('status');
  const seven = tool.getByRole('button', { name: 'Number 7' });
  await seven.click();
  await expect(status).toHaveText('Now on 7.');
  await expect(seven).toHaveAttribute('aria-current', 'true');
  await expect(seven).toHaveAttribute('data-marker', 'true');
  await expect(seven).toBeFocused();
  await expect(tool.locator('[aria-current="true"].ks1-nl-tick')).toHaveCount(1);
  await tool.getByRole('button', { name: 'Hop on', exact: true }).click();
  await expect(status).toHaveText('Hop on 1. Now on 8.');
  await expect(tool).toHaveAttribute('data-position', '8');
  const back = tool.getByRole('button', { name: 'Hop back', exact: true });
  await back.focus();
  await page.keyboard.press('Space');
  await expect(status).toHaveText('Hop back 1. Now on 7.');
  await tool.getByRole('button', { name: 'Number 0' }).click();
  await back.click();
  await expect(status).toHaveText('That is the start of the line. Now on 0.');
  // The numbers are one tab stop (the marker's number); the arrow keys move along the line and Enter puts the marker there.
  expect(await tool.locator('.ks1-nl-tick[tabindex="0"]').count(), 'the numbers are one tab stop').toBe(1);
  await expect(tool.getByRole('button', { name: 'Number 0' })).toHaveAttribute('tabindex', '0');
  await tool.getByRole('button', { name: 'Number 0' }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(tool.getByRole('button', { name: 'Number 0' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(tool.getByRole('button', { name: 'Number 2', exact: true })).toBeFocused();
  await expect(tool, 'moving along the line does not move the marker').toHaveAttribute('data-position', '0');
  await page.keyboard.press('Enter');
  await expect(status).toHaveText('Now on 2.');
  await page.keyboard.press('End');
  await expect(tool.getByRole('button', { name: 'Number 20' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(tool.getByRole('button', { name: 'Number 20' }), 'Tab comes back to the number the keyboard left').toBeFocused();
  await page.keyboard.press('Tab');
  await expect(back, 'one Tab leaves the line').toBeFocused();
  for (const tick of await tool.locator('.ks1-nl-tick').all()) {
    const box = await tick.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(56);
    expect(box!.height).toBeGreaterThanOrEqual(56);
  }
});

test('/courses/ks1/stage-preview.html: with scripts off the number line is explained in words', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(PAGE);
  await expect(page.locator('[data-manip="number-line"] .manip-fallback')).toBeVisible();
  await context.close();
});

test('/courses/ks1/stage-preview.html: the number line, marker part way along, is axe clean and fits at 320px, light and dark', async ({ page }) => {
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE);
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    const tool = page.locator('[data-manip="number-line"]');
    await tool.getByRole('button', { name: 'Number 12' }).click();
    expect(await violations(page), scheme).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${scheme}: no sideways scroll`).toBeLessThanOrEqual(320);
    await page.evaluate(() => localStorage.clear());
  }
});

test('/courses/ks1/stage-preview.html: the part-whole tool moves one across, keeps the whole and says it in words', async ({ page }) => {
  await page.goto(PAGE);
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  const tool = page.locator('[data-manip="part-whole"]');
  await expect(tool.locator('.manip-fallback')).toBeHidden();
  await expect(tool).toHaveAttribute('data-first', '6');
  await expect(tool).toHaveAttribute('data-second', '4');
  const status = tool.getByRole('status');
  const more1 = tool.getByRole('button', { name: 'Move one to part 1', exact: true });
  await more1.click();
  await expect(status).toHaveText('One goes to part 1. 7 add 3 makes 10.');
  await expect(more1).toBeFocused();
  await expect(tool).toHaveAttribute('data-first', '7');
  const more2 = tool.getByRole('button', { name: 'Move one to part 2', exact: true });
  await more2.focus();
  await page.keyboard.press('Enter');
  await expect(status).toHaveText('One goes to part 2. 6 add 4 makes 10.');
  for (let i = 0; i < 7; i += 1) await more2.click();
  await expect(tool).toHaveAttribute('data-first', '0');
  await expect(status).toHaveText('Part 1 is empty. 0 add 10 makes 10.');
  await expect(tool.locator('.ks1-pw-whole .ks1-pw-number')).toHaveText('10');
  for (const button of await tool.getByRole('button').all()) {
    const box = await button.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(56);
    expect(box!.height).toBeGreaterThanOrEqual(56);
  }
});

test('/courses/ks1/stage-preview.html: with scripts off the part-whole tool is explained in words', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(PAGE);
  await expect(page.locator('[data-manip="part-whole"] .manip-fallback')).toBeVisible();
  await context.close();
});

test('/courses/ks1/stage-preview.html: the part-whole tool is axe clean and fits at 320px, light and dark', async ({ page }) => {
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE);
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await page.locator('[data-manip="part-whole"]').getByRole('button', { name: 'Move one to part 1' }).click();
    expect(await violations(page), scheme).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${scheme}: no sideways scroll`).toBeLessThanOrEqual(320);
    await page.evaluate(() => localStorage.clear());
  }
});

test('/courses/ks1/stage-preview.html: the balance adds and takes one, shows which side has more and says it in words', async ({ page }) => {
  await page.goto(PAGE);
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  const tool = page.locator('[data-manip="balance"]');
  await expect(tool.locator('.manip-fallback')).toBeHidden();
  await expect(tool).toHaveAttribute('data-left', '3');
  await expect(tool).toHaveAttribute('data-right', '5');
  await expect(tool).toHaveAttribute('data-balance', 'right-more');
  await expect(tool.locator('.ks1-bal-verdict')).toHaveText('The right side has more.');
  const status = tool.getByRole('status');
  const addLeft = tool.getByRole('button', { name: 'Add one to the left side', exact: true });
  const gapBefore = await tool.evaluate((el) => el.querySelector('.ks1-bal-controls')!.getBoundingClientRect().y - el.querySelector('.ks1-bal-scale')!.getBoundingClientRect().y);
  await addLeft.click();
  await expect(status).toHaveText('One more on the left side. The left side has 4. The right side has 5. The right side has more.');
  await expect(addLeft).toBeFocused();
  await addLeft.click();
  await expect(status).toHaveText('One more on the left side. The left side has 5. The right side has 5. The sides are the same. 5 is the same as 5.');
  await expect(tool).toHaveAttribute('data-balance', 'same');
  const gapLevel = await tool.evaluate((el) => el.querySelector('.ks1-bal-controls')!.getBoundingClientRect().y - el.querySelector('.ks1-bal-scale')!.getBoundingClientRect().y);
  expect(gapLevel, 'the buttons do not jump when the sides become level').toBe(gapBefore);
  const takeRight = tool.getByRole('button', { name: 'Take one from the right side', exact: true });
  await takeRight.focus();
  await page.keyboard.press('Enter');
  await expect(status).toHaveText('One fewer on the right side. The left side has 5. The right side has 4. The left side has more.');
  const left = await tool.locator('.ks1-bal-left').boundingBox();
  const right = await tool.locator('.ks1-bal-right').boundingBox();
  expect(left!.y, 'the side with more sits lower').toBeGreaterThan(right!.y);
  for (let i = 0; i < 5; i += 1) await takeRight.click();
  await expect(status).toHaveText('The right side has 0. It has no more to take. The left side has more.');
  for (const button of await tool.getByRole('button').all()) {
    const box = await button.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(56);
    expect(box!.height).toBeGreaterThanOrEqual(56);
  }
});

test('/courses/ks1/stage-preview.html: with scripts off the balance is explained in words', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(PAGE);
  await expect(page.locator('[data-manip="balance"] .manip-fallback')).toBeVisible();
  await context.close();
});

test('/courses/ks1/stage-preview.html: the balance is axe clean and fits at 320px, light and dark', async ({ page }) => {
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE);
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await page.locator('[data-manip="balance"]').getByRole('button', { name: 'Add one to the left side' }).click();
    expect(await violations(page), scheme).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${scheme}: no sideways scroll`).toBeLessThanOrEqual(320);
    await page.evaluate(() => localStorage.clear());
  }
});

test('/courses/ks1/stage-preview.html: the array adds and takes rows and columns, turns round and says it in words', async ({ page }) => {
  await page.goto(PAGE);
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  const tool = page.locator('[data-manip="array"]');
  await expect(tool.locator('.manip-fallback')).toBeHidden();
  await expect(tool).toHaveAttribute('data-rows', '3');
  await expect(tool).toHaveAttribute('data-columns', '4');
  await expect(tool).toHaveAttribute('data-total', '12');
  await expect(tool.locator('.ks1-arr-dot')).toHaveCount(12);
  await expect(tool.getByRole('group')).toHaveAttribute('aria-label', 'The array. 3 rows of 4. 12 in all.');
  const status = tool.getByRole('status');
  const addRow = tool.getByRole('button', { name: 'Add a row', exact: true });
  await addRow.click();
  await expect(status).toHaveText('One more row. 4 rows of 4. 16 in all.');
  await expect(addRow).toBeFocused();
  await expect(tool.locator('.ks1-arr-dot')).toHaveCount(16);
  await tool.getByRole('button', { name: 'Take a column', exact: true }).click();
  await expect(status).toHaveText('One fewer column. 4 rows of 3. 12 in all.');
  await tool.getByRole('button', { name: 'Turn it', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(status).toHaveText('Now 3 rows of 4. 12 in all.');
  await expect(tool).toHaveAttribute('data-rows', '3');
  const takeRow = tool.getByRole('button', { name: 'Take a row', exact: true });
  for (let i = 0; i < 4; i += 1) await takeRow.click();
  await expect(status).toHaveText('That is the last row. 1 row of 4. 4 in all.');
  const buttons = await tool.getByRole('button').all();
  expect(buttons.length, 'five buttons are the only tab stops').toBe(5);
  for (const button of buttons) {
    const box = await button.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(56);
    expect(box!.height).toBeGreaterThanOrEqual(56);
  }
});

test('/courses/ks1/stage-preview.html: with scripts off the array is explained in words', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(PAGE);
  await expect(page.locator('[data-manip="array"] .manip-fallback')).toBeVisible();
  await context.close();
});

test('/courses/ks1/stage-preview.html: the array is axe clean and fits at 320px, light and dark, even at 10 by 10', async ({ page }) => {
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE);
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    const tool = page.locator('[data-manip="array"]');
    for (let i = 0; i < 7; i += 1) await tool.getByRole('button', { name: 'Add a row' }).click();
    for (let i = 0; i < 6; i += 1) await tool.getByRole('button', { name: 'Add a column' }).click();
    await expect(tool).toHaveAttribute('data-total', '100');
    expect(await violations(page), scheme).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${scheme}: no sideways scroll`).toBeLessThanOrEqual(320);
    await page.evaluate(() => localStorage.clear());
  }
});

test('/courses/ks1/stage-preview.html: place value adds and takes tens and ones, swaps them and says it in words', async ({ page }) => {
  await page.goto(PAGE);
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  const tool = page.locator('[data-manip="place-value"]');
  await expect(tool.locator('.manip-fallback')).toBeHidden();
  await expect(tool).toHaveAttribute('data-tens', '2');
  await expect(tool).toHaveAttribute('data-ones', '13');
  await expect(tool).toHaveAttribute('data-total', '33');
  await expect(tool.locator('.ks1-pv-ten')).toHaveCount(2);
  await expect(tool.locator('.ks1-pv-one')).toHaveCount(13);
  await expect(tool.getByRole('group')).toHaveAttribute('aria-label', 'The number. 2 tens and 13 ones. 33 in all.');
  const status = tool.getByRole('status');
  const swapUp = tool.getByRole('button', { name: 'Swap 10 ones for 1 ten', exact: true });
  await swapUp.click();
  await expect(status).toHaveText('10 ones are the same as 1 ten. 3 tens and 3 ones. 33 in all.');
  await expect(swapUp).toBeFocused();
  await expect(tool).toHaveAttribute('data-total', '33');
  await swapUp.click();
  await expect(status).toHaveText('There are not 10 ones. 3 tens and 3 ones. 33 in all.');
  await tool.getByRole('button', { name: 'Swap 1 ten for 10 ones', exact: true }).click();
  await expect(status).toHaveText('1 ten is the same as 10 ones. 2 tens and 13 ones. 33 in all.');
  await tool.getByRole('button', { name: 'Add a ten', exact: true }).click();
  await expect(status).toHaveText('One more ten. 3 tens and 13 ones. 43 in all.');
  await tool.getByRole('button', { name: 'Take a one', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(status).toHaveText('One fewer one. 3 tens and 12 ones. 42 in all.');
  const buttons = await tool.getByRole('button').all();
  expect(buttons.length, 'six buttons are the only tab stops').toBe(6);
  for (const button of buttons) {
    const box = await button.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(56);
    expect(box!.height).toBeGreaterThanOrEqual(56);
  }
});

test('/courses/ks1/stage-preview.html: with scripts off place value is explained in words', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(PAGE);
  await expect(page.locator('[data-manip="place-value"] .manip-fallback')).toBeVisible();
  await context.close();
});

test('/courses/ks1/stage-preview.html: place value is axe clean and fits at 320px, light and dark, even at 100', async ({ page }) => {
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE);
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    const tool = page.locator('[data-manip="place-value"]');
    for (let i = 0; i < 13; i += 1) await tool.getByRole('button', { name: 'Take a one' }).click();
    for (let i = 0; i < 8; i += 1) await tool.getByRole('button', { name: 'Add a ten' }).click();
    await expect(tool).toHaveAttribute('data-total', '100');
    expect(await violations(page), scheme).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${scheme}: no sideways scroll`).toBeLessThanOrEqual(320);
    await page.evaluate(() => localStorage.clear());
  }
});

test('/courses/ks1/stage-preview.html: the number track fills in the squares jumped on to and says it in words', async ({ page }) => {
  await page.goto(PAGE);
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  const tool = page.locator('[data-manip="number-track"]');
  await expect(tool.locator('.manip-fallback')).toBeHidden();
  await expect(tool).toHaveAttribute('data-step', '2');
  await expect(tool).toHaveAttribute('data-position', '0');
  await expect(tool.locator('.ks1-nt-cell')).toHaveCount(100);
  await expect(tool.locator('.ks1-nt-group')).toHaveAttribute('aria-label', 'The numbers. Count in 2s. On 0, the start. No jumps.');
  const status = tool.getByRole('status');
  const jumpOn = tool.getByRole('button', { name: 'Count forwards', exact: true });
  await jumpOn.click();
  await jumpOn.click();
  await expect(status).toHaveText('One step forwards. Count in 2s. On 4. 2, 4.');
  await expect(jumpOn).toBeFocused();
  await expect(tool).toHaveAttribute('data-landed', '2,4');
  await expect(tool.locator('.ks1-nt-cell[data-landed="true"]')).toHaveCount(2);
  await expect(tool.locator('.ks1-nt-cell[data-here="true"]')).toHaveText('4');
  await tool.getByRole('button', { name: 'Count backwards', exact: true }).click();
  await expect(status).toHaveText('One step backwards. Count in 2s. On 2. 2.');
  await tool.getByRole('button', { name: 'Count in 5s', exact: true }).click();
  await expect(status).toHaveText('Count in 5s. On 0, the start. No jumps.');
  await expect(tool.getByRole('button', { name: 'Count in 5s', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await tool.getByRole('button', { name: 'Count backwards', exact: true }).click();
  await expect(status).toContainText('There are no more squares.');
  await tool.getByRole('button', { name: 'Count in 10s', exact: true }).click();
  for (let i = 0; i < 10; i += 1) await jumpOn.click();
  await expect(tool).toHaveAttribute('data-landed', '10,20,30,40,50,60,70,80,90,100');
  await jumpOn.click();
  await expect(status).toContainText('There are no more squares.');
  await tool.getByRole('button', { name: 'Back to the start', exact: true }).click();
  await expect(tool).toHaveAttribute('data-position', '0');
  // The 100 squares are buttons too (tap one to start from it) but are one tab stop, so they are left out here; 100 squares cannot be 56px each.
  const buttons = await tool.locator('button:not(.ks1-nt-cell)').all();
  expect(buttons.length, 'three jump buttons and four step buttons').toBe(7);
  expect(await tool.locator('.ks1-nt-cell[tabindex="0"]').count(), 'the squares are one tab stop').toBe(1);
  for (const button of buttons) {
    const box = await button.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(56);
    expect(box!.height).toBeGreaterThanOrEqual(56);
  }
});

test('/courses/ks1/stage-preview.html: tap a square to start counting from it, forwards or backwards; the buttons sit above the grid', async ({ page }) => {
  await page.goto(PAGE);
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  const tool = page.locator('[data-manip="number-track"]');
  const status = tool.getByRole('status');
  const forwards = tool.getByRole('button', { name: 'Count forwards', exact: true });
  const grid = tool.locator('.ks1-nt-grid');
  expect((await forwards.boundingBox())!.y, 'the buttons are above the grid').toBeLessThan((await grid.boundingBox())!.y);
  await tool.getByRole('button', { name: 'Start from 50', exact: true }).click();
  await expect(status).toHaveText('Start from 50. Count in 2s. On 50, the start. No jumps.');
  await expect(tool).toHaveAttribute('data-start', '50');
  await expect(tool.locator('.ks1-nt-cell[data-here="true"]')).toHaveText('50');
  await forwards.click();
  await forwards.click();
  await expect(tool).toHaveAttribute('data-landed', '52,54');
  await tool.getByRole('button', { name: 'Back to the start', exact: true }).click();
  await tool.getByRole('button', { name: 'Count backwards', exact: true }).click();
  await tool.getByRole('button', { name: 'Count backwards', exact: true }).click();
  await expect(status).toHaveText('One step backwards. Count in 2s. On 46. 48, 46.');
  await expect(tool).toHaveAttribute('data-landed', '48,46');
  await expect(tool.locator('.ks1-nt-cell[data-landed="true"]')).toHaveCount(2);
  // The squares are one tab stop with the arrow keys moving between them.
  const square = tool.getByRole('button', { name: 'Start from 46', exact: true });
  await square.focus();
  await page.keyboard.press('ArrowRight');
  await expect(tool.getByRole('button', { name: 'Start from 47', exact: true })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(tool.getByRole('button', { name: 'Start from 57', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(status).toHaveText('Start from 57. Count in 2s. On 57, the start. No jumps.');
});

test('/courses/ks1/stage-preview.html: with scripts off the number track is explained in words', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(PAGE);
  await expect(page.locator('[data-manip="number-track"] .manip-fallback')).toBeVisible();
  await context.close();
});

test('/courses/ks1/stage-preview.html: the number track is axe clean and fits at 320px, light and dark, with every square filled', async ({ page }) => {
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE);
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    const tool = page.locator('[data-manip="number-track"]');
    await tool.getByRole('button', { name: 'Count in 1s', exact: true }).click();
    for (let i = 0; i < 100; i += 1) await tool.getByRole('button', { name: 'Count forwards', exact: true }).click();
    await expect(tool).toHaveAttribute('data-position', '100');
    expect(await violations(page), scheme).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${scheme}: no sideways scroll`).toBeLessThanOrEqual(320);
    await page.evaluate(() => localStorage.clear());
  }
});

// Sounds and rewards (public/js/ks1-sounds.mjs, ks1-rewards.mjs): quiet chimes made in the browser, only after a tap, with a
// Play switch; a sparkle that is not drawn in Calm; a lit star with a shine mark.
async function countAudioContexts(page: import('@playwright/test').Page) {
  await page.addInitScript(() => {
    const w = window as any;
    w.__audioContexts = 0;
    const Original = w.AudioContext;
    if (Original) w.AudioContext = class extends Original { constructor() { super(); w.__audioContexts += 1; } };
  });
}
async function answerRight(page: import('@playwright/test').Page) {
  for (let i = 0; i < 4; i += 1) await page.getByRole('button', { name: 'Next', exact: true }).click();
  await page.locator('.q-input').first().fill('3');
  await page.getByRole('button', { name: /check/i }).first().click();
  await expect(page.locator('.q').first()).toHaveClass(/q-correct/);
}

test('/courses/ks1/stage-preview.html: there is a Play switch beside Calm, it is remembered, and nothing makes a noise on load', async ({ page }) => {
  await countAudioContexts(page);
  await page.goto(PAGE);
  expect(await page.evaluate(() => (window as any).__audioContexts)).toBe(0);
  await openOptions(page);
  const sound = page.getByRole('button', { name: /^Play: / });
  await expect(sound).toHaveText('Play: on');
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  expect((await sound.boundingBox())!.height).toBeGreaterThanOrEqual(56);
  await sound.click();
  await expect(sound).toHaveText('Play: off');
  await expect(page.getByRole('status').filter({ hasText: 'Play is off' })).toHaveCount(1);
  await page.reload();
  await openOptions(page);
  await expect(page.getByRole('button', { name: 'Play: off' })).toBeVisible();
  await page.evaluate(() => localStorage.clear());
});

test('/courses/ks1/stage-preview.html: a right answer makes a chime and a sparkle, and the Play switch silences the chime', async ({ page }) => {
  await countAudioContexts(page);
  await page.goto(PAGE);
  await answerRight(page);
  expect(await page.evaluate(() => (window as any).__audioContexts)).toBeGreaterThanOrEqual(1);
  await expect(page.locator('.ks1-sparkle')).toHaveCount(1);
  await expect(page.locator('.ks1-sparkle')).toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator('.q-feedback.ok')).toContainText(/\w/); // the words say it too
  await page.evaluate(() => localStorage.clear());
  const quiet = await page.context().newPage();
  await countAudioContexts(quiet);
  await quiet.addInitScript(() => localStorage.setItem('mc-ks1-sound-v1', 'off'));
  await quiet.goto(PAGE);
  await openOptions(quiet);
  await expect(quiet.getByRole('button', { name: 'Play: off' })).toBeVisible();
  await answerRight(quiet);
  expect(await quiet.evaluate(() => (window as any).__audioContexts)).toBe(0);
  await quiet.evaluate(() => localStorage.clear());
});

test('/courses/ks1/stage-preview.html: in Calm no sparkle is drawn, and the lit star has a shine mark that an unlit one lacks', async ({ page }) => {
  await page.goto(PAGE);
  await openOptions(page);
  await page.getByRole('button', { name: /^Calm: / }).click();
  await answerRight(page);
  await expect(page.locator('.ks1-sparkle')).toHaveCount(0);
  const lit = page.locator('.ks1-star[data-state="done"] .ks1-shine').first();
  await expect(lit).toBeVisible();
  await expect(page.locator('.ks1-star[data-state="todo"] .ks1-shine').first()).toBeHidden();
  await page.evaluate(() => localStorage.clear());
});

test('/courses/ks1/stage-preview.html: the star lights when the step is finished, not when the child moves on', async ({ page }) => {
  await page.goto(PAGE);
  for (let i = 0; i < 4; i += 1) await page.getByRole('button', { name: 'Next', exact: true }).click();
  const stars = page.locator('.ks1-star');
  const lastIndex = (await stars.count()) - 1;
  const tryItStar = stars.nth(4);
  await expect(page.getByRole('heading', { level: 2, name: 'Try it' })).toBeVisible();
  await expect(tryItStar).toHaveAttribute('data-state', 'now');
  await page.locator('.q-input').first().fill('9');
  await page.getByRole('button', { name: /check/i }).first().click();
  await expect(tryItStar).toHaveAttribute('data-state', 'now'); // a wrong answer does not finish the step
  await page.locator('.q-input').first().fill('3');
  await page.getByRole('button', { name: /check/i }).first().click();
  await expect(tryItStar).toHaveAttribute('data-state', 'done'); // finished, and still on the same step
  await expect(page.getByRole('heading', { level: 2, name: 'Try it' })).toBeVisible();
  await expect(tryItStar.locator('.ks1-shine')).toBeVisible();
  expect(lastIndex).toBeGreaterThanOrEqual(4);
  await page.evaluate(() => localStorage.clear());
});

test('/courses/ks1/stage-preview.html: no sound file or other request is made, even after a right answer', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.url()));
  await page.goto(PAGE);
  await answerRight(page);
  // The chime and the other sounds are made on the device. The only sound files are the voice's own recordings of the
  // step's lines, from this site (a new step is read without being asked: docs/ks1-recommendations.md R6).
  expect(requests.filter((url) => /\.(mp3|ogg|wav|m4a|webm)(\?|$)/.test(url) && !/\/audio\/book\/[0-9a-f]{16}\.ogg$/.test(new URL(url).pathname))).toEqual([]);
  expect(requests.filter((url) => /^https?:/.test(url) && !/localhost|127\.0\.0\.1/.test(url))).toEqual([]);
  await page.evaluate(() => localStorage.clear());
});
