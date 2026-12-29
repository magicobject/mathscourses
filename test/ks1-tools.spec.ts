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
  // After the first step the list stands aside, so the step itself is at the top of the screen; Back to the start shows it again.
  await expect(contents).toBeHidden();
  await expect(page.locator('section.ks1-step:not([hidden]) h2')).toBeInViewport();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(contents).toBeVisible();
  await links.nth(2).click();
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

for (const [path, total] of [['/courses/ks1/y1-add-20.html', 18], ['/courses/ks1/y2-facts-20.html', 17]] as const) {
  test(`${path}: "Make ${total}" can be got wrong, says why, and takes a right pair`, async ({ page }) => {
    await page.goto(path);
    await page.getByRole('button', { name: 'Show the whole page' }).click();
    const question = page.locator('.ks1-q[data-ks1-answer="property"]');
    const check = question.getByRole('button', { name: 'Check' });
    const add = question.getByRole('button', { name: 'Add one to part 2' });
    await add.click(); // one more than the start, still short of the number
    await check.click();
    const start = total === 18 ? 9 + 6 + 1 : 8 + 6 + 1;
    await expect(question.locator('.q-feedback')).toHaveText(`Have another go. Those make ${start}, not ${total}.`);
    for (let made = start; made < total; made += 1) await add.click();
    await check.click();
    await expect(question.locator('.q-feedback')).toHaveText('Well done! That is right.');
  });
}

test('/courses/ks1/y1-equal-groups.html: two group boxes take counters and give them back', async ({ page }) => {
  await page.goto('/courses/ks1/y1-equal-groups.html');
  await page.getByRole('button', { name: 'Show the whole page' }).click();
  const tool = page.locator('[data-manip="counters"]');
  await tool.getByRole('button', { name: 'Add one to group 1' }).click();
  await tool.getByRole('button', { name: 'Add one to group 2' }).click();
  await expect(tool.getByRole('status')).toHaveText('Group 2 has 1. 6 in the tray.');
  await tool.getByRole('group', { name: 'Group 1' }).getByRole('button', { name: /^Counter/ }).click();
  await expect(tool.getByRole('status')).toHaveText('Group 1 has 0. 7 in the tray.');
  await expect(tool.getByRole('button', { name: 'Add one to group 1' })).toBeFocused();
});

test('/courses/ks1/y1-bonds-10.html: the "Tap 3 squares" frame starts empty', async ({ page }) => {
  await page.goto('/courses/ks1/y1-bonds-10.html');
  await expect(page.locator('.q [data-manip="ten-frame"]')).toHaveAttribute('data-count', '0');
});

test('/courses/ks1/y2-count-steps.html: the number track buttons sit together above the squares', async ({ page }) => {
  await page.goto('/courses/ks1/y2-count-steps.html');
  await page.getByRole('button', { name: 'Show the whole page' }).click();
  const panel = page.locator('.ks1-nt-panel');
  for (const name of ['Count forwards', 'Count in 5s']) await expect(panel.getByRole('button', { name })).toBeVisible();
  const panelBox = (await panel.boundingBox())!;
  expect(panelBox.y + panelBox.height).toBeLessThanOrEqual((await page.locator('.ks1-nt-grid').boundingBox())!.y);
});

for (const scheme of ['light', 'dark'] as const) for (const path of ['/courses/ks1/y1-add-20.html', '/courses/ks1/y2-md-problems.html', '/courses/ks1/y2-count-steps.html']) {
  test(`${path}: the changed tools pass the accessibility check and fit 320px, ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto(path);
    await page.getByRole('button', { name: 'Show the whole page' }).click();
    for (const name of ['Add one to group 1', 'Add one to part 1']) {
      const button = page.getByRole('button', { name }).first();
      if (await button.count()) { await button.click(); expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(56); }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(await violations(page)).toEqual([]);
  });
}

test('/courses/ks1/y1-add-20.html: on a phone the side buttons never sit on Back and Next, and the print icons show on the first step only', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(PAGE);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  const printTools = page.locator('.ks1-print-tools');
  await expect(printTools).toBeVisible();
  const next = page.getByRole('button', { name: 'Next', exact: true });
  await next.scrollIntoViewIfNeeded();
  await expect(printTools, 'aside while Next is on the screen').toBeHidden();
  await expect(page.locator('.to-top')).toBeHidden();
  await next.click();
  // The new step starts at the top of the screen: the child does not scroll down to find it.
  await expect.poll(async () => (await page.locator('section.ks1-step:not([hidden]) h2').boundingBox())!.y).toBeLessThan(120);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.locator('section.ks1-step:not([hidden]) h2')).toBeVisible();
  await expect(printTools, 'not over the work of a later step').toBeHidden();
});

test('/courses/ks1/y1-bonds-10.html: a step shows one question at a time; Next and Back walk through them; the whole page and a printed sheet have them all', async ({ page }) => {
  await page.goto('/courses/ks1/y1-bonds-10.html');
  const next = page.getByRole('button', { name: 'Next', exact: true });
  const back = page.getByRole('button', { name: 'Back', exact: true });
  const step = page.locator('section.ks1-step[data-step-label="Try it"]');
  for (let presses = 0; presses < 12 && !(await step.isVisible()); presses += 1) await next.click();
  const questions = step.locator(':scope > .q, :scope > .ks1-q');
  const count = await questions.count();
  expect(count).toBeGreaterThan(1);
  const onShow = step.locator(':scope > :is(.q, .ks1-q):not([hidden])');
  const dots = step.locator('.ks1-q-dots li');
  await expect(dots).toHaveCount(count);
  await expect(onShow).toHaveCount(1);
  await expect(questions.first()).toBeVisible();
  await expect(dots.first()).toHaveAttribute('data-state', 'now');
  await expect(dots.first()).toHaveText(`Question 1 of ${count}: you are here`);

  // Right: the dot is done and Next stands out. Next brings the second question, in the same step.
  await questions.first().getByLabel('Your answer').fill((await questions.first().getAttribute('data-answers'))!.split(';')[0]);
  await questions.first().getByRole('button', { name: 'Check' }).click();
  await expect(dots.first()).toHaveAttribute('data-state', 'done');
  await expect(next).toHaveClass(/ks1-nav-go/);
  await next.click();
  await expect(step).toBeVisible();
  await expect(onShow).toHaveCount(1);
  await expect(questions.nth(1)).toBeVisible();
  await expect(questions.nth(1).locator('.qtext')).toBeFocused();
  await expect(next).not.toHaveClass(/ks1-nav-go/);
  await expect(page.getByRole('status').filter({ hasText: `Question 2 of ${count}` })).toHaveCount(1);
  // Next is never locked: a child may leave a question. Back returns to the first, still marked right.
  await back.click();
  await expect(questions.first()).toBeVisible();
  await expect(questions.first()).toHaveClass(/q-correct/);
  // After the last question, Next changes the step.
  for (let at = 0; at < count - 1; at += 1) await next.click();
  await expect(questions.last()).toBeVisible();
  await next.click();
  await expect(step).toBeHidden();
  await back.click();
  await expect(questions.last(), 'Back from the next step returns to the question that was on show').toBeVisible();

  // A printed sheet has every question.
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  await expect(onShow).toHaveCount(count);
  await expect(step.locator('.ks1-q-dots')).toBeHidden();
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await expect(onShow).toHaveCount(1);
  // So does "Show the whole page".
  await page.getByRole('button', { name: 'Show the whole page' }).click();
  await expect(onShow).toHaveCount(count);
});

test('/courses/ks1/y1-bonds-10.html: a small answer is tapped on number buttons, with no phone keyboard, and the box still takes typing', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/courses/ks1/y1-bonds-10.html');
  const next = page.getByRole('button', { name: 'Next', exact: true });
  const question = page.locator('section.ks1-step[data-step-label="Try it"] > .q[data-mode="value"]').first();
  for (let presses = 0; presses < 12 && !(await question.isVisible()); presses += 1) await next.click();
  const keys = question.getByRole('group', { name: 'Number buttons' }).getByRole('button');
  await expect(keys).toHaveText(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
  for (const key of await keys.all()) {
    const box = (await key.boundingBox())!;
    expect(Math.min(box.width, box.height), 'a 56px target').toBeGreaterThanOrEqual(56);
  }
  const answer = question.getByLabel('Your answer');
  await expect(answer, 'the phone keyboard stays away').toHaveAttribute('inputmode', 'none');
  const right = (await question.getAttribute('data-answers'))!.split(';')[0];
  const wrong = right === '5' ? '6' : '5';
  await keys.filter({ hasText: new RegExp(`^${wrong}$`) }).click();
  await expect(answer).toHaveValue(wrong);
  await expect(question.getByRole('button', { name: wrong, exact: true, pressed: true })).toHaveCount(1);
  await question.getByRole('button', { name: 'Check' }).click();
  await expect(question).not.toHaveClass(/q-correct/);
  await answer.fill(right); // a keyboard can still type, and the buttons follow
  await expect(question.getByRole('button', { name: right, exact: true, pressed: true })).toHaveCount(1);
  await expect(question.getByRole('button', { pressed: true })).toHaveCount(1);
  await question.getByRole('button', { name: 'Check' }).click();
  await expect(question).toHaveClass(/q-correct/);
  await expect(keys.first(), 'a right answer is kept').toBeDisabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('/courses/ks1/y2-add-two-digit.html: a bigger answer is tapped a digit at a time, and Rub out takes one back', async ({ page }) => {
  await page.goto('/courses/ks1/y2-add-two-digit.html');
  const next = page.getByRole('button', { name: 'Next', exact: true });
  const question = page.locator('.q[data-mode="value"]').first();
  for (let presses = 0; presses < 12 && !(await question.isVisible()); presses += 1) await next.click();
  const pad = question.getByRole('group', { name: 'Number buttons' });
  await expect(pad.getByRole('button')).toHaveText(['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'Rub out']);
  const answer = question.getByLabel('Your answer');
  const right = (await question.getAttribute('data-answers'))!.split(';')[0];
  await pad.getByRole('button', { name: '9', exact: true }).click();
  await pad.getByRole('button', { name: '9', exact: true }).click();
  await pad.getByRole('button', { name: '9', exact: true }).click();
  await pad.getByRole('button', { name: '9', exact: true }).click();
  await expect(answer, 'three digits at most').toHaveValue('999');
  for (let i = 0; i < 3; i += 1) await pad.getByRole('button', { name: 'Rub out' }).click();
  await expect(answer).toHaveValue('');
  for (const digit of right) await pad.getByRole('button', { name: digit, exact: true }).click();
  await expect(answer).toHaveValue(right);
  await question.getByRole('button', { name: 'Check' }).click();
  await expect(question).toHaveClass(/q-correct/);
});

test('/courses/ks1/y1-bonds-10.html: a mission has one Listen button on the screen, 56px, with a picture beside the word', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/courses/ks1/y1-bonds-10.html');
  const next = page.getByRole('button', { name: 'Next', exact: true });
  const question = page.locator('section.ks1-step[data-step-label="Try it"] > .q').first();
  for (let presses = 0; presses < 12 && !(await question.isVisible()); presses += 1) await next.click();
  const shown = page.locator('main .listen:visible');
  await expect(shown, 'the step\'s Listen reads the question too, so the question has no second one').toHaveCount(1);
  const box = (await shown.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(56);
  expect(await shown.evaluate((button) => { const picture = getComputedStyle(button, '::before'); return picture.maskImage.includes('ks1-speaker.svg') && Number.parseFloat(picture.width) >= 24; }), 'a speaker picture').toBe(true);
  expect((await page.request.get('/img/ks1-speaker.svg')).ok()).toBe(true);
  // With the whole page on show, each question has its own again.
  await page.getByRole('button', { name: 'Show the whole page' }).click();
  await expect(question.locator('.listen')).toBeVisible();
});
