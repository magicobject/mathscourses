import { test, expect } from './support/fixtures';
import { openOptions } from './support/ks1-options';
import { readFileSync } from 'node:fs';
import { violations } from './support/axe-violations';

// KS1 mission pages (docs/ks1-design.md section 11): the page tools sit in one row, and Calm and Play explain themselves
// on hover, on keyboard focus and on a tap.
const PAGE = '/courses/ks1/y1-add-20.html';

test('/courses/ks1/y1-add-20.html: Calm, Play and Reading options are in one row, each 56px tall', async ({ page }) => {
  await page.goto(PAGE);
  await openOptions(page);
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
    await openOptions(page);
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
  await openOptions(page);
  await page.getByRole('button', { name: /^Calm:/ }).click();
  expect(await violations(page)).toEqual([]);
  await openOptions(page);
  await page.locator('.ks1-controls summary', { hasText: 'Reading options' }).click();
  expect(await violations(page)).toEqual([]);
});

test('/courses/ks1/y1-add-20.html: the tools row does not make the page wider than a 320px phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(PAGE);
  await openOptions(page);
  await page.locator('.ks1-controls summary', { hasText: 'Reading options' }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('/courses/ks1/y1-add-20.html: there is no "Skip the basics" and no "Know the basics?" bar', async ({ page }) => {
  await page.goto(PAGE);
  await openOptions(page);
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
  await openOptions(page);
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
    await openOptions(page);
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
  await openOptions(page);
  await page.getByRole('button', { name: 'Show the whole page' }).click();
  const tool = page.locator('[data-manip="counters"]');
  await tool.getByRole('button', { name: 'Add one to group 1' }).click();
  await tool.getByRole('button', { name: 'Add one to group 2' }).click();
  await expect(tool.getByRole('status')).toHaveText('Group 2 has 1. 6 in the tray.');
  await tool.getByRole('group', { name: 'Group 1' }).getByRole('button', { name: /^Counter/ }).click();
  await expect(tool.getByRole('status')).toHaveText('Group 1 has 0. 7 in the tray.');
  await expect(tool.getByRole('button', { name: 'Add one to group 1' })).toBeFocused();
});

test('/courses/ks1/y1-bonds-10.html: "Make 10. Part 1 is 3." is answered with the tool', async ({ page }) => {
  await page.goto('/courses/ks1/y1-bonds-10.html');
  await openOptions(page);
  await page.getByRole('button', { name: 'Show the whole page' }).click();
  const question = page.locator('.ks1-q[data-target="3|7"]');
  for (let press = 0; press < 7; press += 1) await question.getByRole('button', { name: 'Add one to part 2' }).click();
  await question.getByRole('button', { name: 'Check' }).click();
  await expect(question).toHaveClass(/q-correct/);
});

test('/courses/ks1/y2-count-steps.html: the number track buttons sit together above the squares', async ({ page }) => {
  await page.goto('/courses/ks1/y2-count-steps.html');
  await openOptions(page);
  await page.getByRole('button', { name: 'Show the whole page' }).click();
  const panel = page.locator('.ks1-nt-panel').first();
  for (const name of ['Count forwards', 'Count in 5s']) await expect(panel.getByRole('button', { name })).toBeVisible();
  const panelBox = (await panel.boundingBox())!;
  expect(panelBox.y + panelBox.height).toBeLessThanOrEqual((await page.locator('.ks1-nt-grid').first().boundingBox())!.y);
});

for (const scheme of ['light', 'dark'] as const) for (const path of ['/courses/ks1/y1-add-20.html', '/courses/ks1/y2-md-problems.html', '/courses/ks1/y2-count-steps.html']) {
  test(`${path}: the changed tools pass the accessibility check and fit 320px, ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto(path);
    await openOptions(page);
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
  await openOptions(page);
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
  await openOptions(page);
  await page.getByRole('button', { name: 'Show the whole page' }).click();
  await expect(question.locator('.listen')).toBeVisible();
});

// The tools say their number (docs/ks1-design.md section 12, item 13; public/js/ks1-tool-says.mjs). The browser's player
// is stood in for: `__played` and `__paused` list the clips started and stopped, and a clip ends by itself after a moment
// unless `__hold` is set, which keeps it "playing" so that the test can see what cuts it off.
async function standInForThePlayer(page: import('@playwright/test').Page) {
  await page.addInitScript(() => {
    const record = window as unknown as { __played: string[]; __paused: string[]; __hold: boolean };
    record.__played = [];
    record.__paused = [];
    record.__hold = false;
    HTMLMediaElement.prototype.play = function play() {
      record.__played.push(this.src.split('/').pop()!);
      if (!record.__hold) setTimeout(() => this.dispatchEvent(new Event('ended')), 20);
      return Promise.resolve();
    };
    HTMLMediaElement.prototype.pause = function pause() { record.__paused.push(this.src.split('/').pop()!); };
  });
}
const played = (page: import('@playwright/test').Page) => page.evaluate(() => (window as unknown as { __played: string[] }).__played);
const paused = (page: import('@playwright/test').Page) => page.evaluate(() => (window as unknown as { __paused: string[] }).__paused);
const hold = (page: import('@playwright/test').Page, on: boolean) => page.evaluate((value) => { (window as unknown as { __hold: boolean }).__hold = value; }, on);
/** The clip of a tool's words, looked up exactly as the page looks it up: one for each sentence. */
async function clipsOf(page: import('@playwright/test').Page, sayings: string[]) {
  const manifest = JSON.parse(readFileSync('public/audio/book/manifest.json', 'utf8')) as Record<string, string>;
  const hashes = await page.evaluate(async (texts) => {
    const { splitSentences, toSpoken } = await import('/js/book-speech.mjs');
    const { hashText } = await import('/js/book-audio.mjs');
    return texts.flatMap((text) => splitSentences(toSpoken(text)).map((sentence: { text: string }) => hashText(sentence.text) as string));
  }, sayings);
  const clips = hashes.map((hash) => manifest[hash]);
  expect(clips.every(Boolean), `${sayings.join(' ')} has its recording`).toBe(true);
  return clips;
}
const stepIsQuiet = (page: import('@playwright/test').Page) => expect(page.locator('.ks1-listen.is-playing')).toHaveCount(0);

test('/courses/ks1/y1-add-20.html: with Play on a hop says the number landed on in the recorded voice; nothing is said on load; a quick second hop takes its place; a step being read is never talked over', async ({ page }) => {
  await standInForThePlayer(page);
  await page.goto('/courses/ks1/y1-add-20.html');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForTimeout(400);
  expect(await played(page), 'nothing is said before the child presses anything').toEqual([]);
  const step = page.locator('section.ks1-step[data-step-label="Play first"]');
  while (!(await step.isVisible())) await page.getByRole('button', { name: 'Next', exact: true }).click();
  await stepIsQuiet(page); // the new step is read first
  const line = step.locator('[data-manip="number-line"]');
  await expect(line).toHaveAttribute('data-position', '9');
  const [nine, ten, eleven, twelve, thirteen, one] = await clipsOf(page, ['9.', '10.', '11.', '12.', '13.', '1.']);
  await page.waitForTimeout(300);
  expect(await played(page), 'a tool does not say where it starts').not.toContain(nine);

  await line.getByRole('button', { name: 'Hop on', exact: true }).click();
  await expect(line.getByRole('status')).toHaveText('Hop on 1. Now on 10.'); // the line a screen reader hears is as it was
  await expect.poll(() => played(page), 'the hop says "ten"').toContain(ten);
  await step.locator('[data-manip="counters"]').getByRole('button', { name: 'Counter 1 of 10' }).click();
  await expect.poll(() => played(page), 'a counter on the mat says "one"').toContain(one);
  await page.waitForTimeout(100);

  // Two quick hops: the first is cut off and the second is said.
  await hold(page, true);
  await line.getByRole('button', { name: 'Hop on', exact: true }).click();
  await expect.poll(() => played(page)).toContain(eleven);
  await line.getByRole('button', { name: 'Hop on', exact: true }).click();
  await expect.poll(() => paused(page), 'a new hop stops the last one').toContain(eleven);
  await expect.poll(async () => (await played(page)).at(-1), 'and says the newest number').toBe(twelve);

  // The step's own reading ends the tool's words, and the tool then stays quiet until the reading is over.
  await step.locator('.ks1-listen').click();
  await expect(step.locator('.ks1-listen')).toHaveText('Stop');
  await expect.poll(() => paused(page)).toContain(twelve);
  const sayingNow = (await played(page)).at(-1);
  expect(sayingNow).not.toBe(twelve);
  const stopped = (await paused(page)).length;
  await line.getByRole('button', { name: 'Hop on', exact: true }).click();
  await expect(line).toHaveAttribute('data-position', '13');
  await page.waitForTimeout(300);
  expect(await played(page), 'the tool does not talk over the step').not.toContain(thirteen);
  expect((await paused(page)).length, 'and does not cut it off').toBe(stopped);
  await expect(step.locator('.ks1-listen')).toHaveText('Stop');
});

test('/courses/ks1/y1-add-20.html: with Play off a tool says nothing, and its line of words still changes', async ({ page }) => {
  await standInForThePlayer(page);
  await page.goto('/courses/ks1/y1-add-20.html');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await openOptions(page);
  await page.locator('.ks1-sound-switch').click();
  await openOptions(page);
  await expect(page.locator('.ks1-sound-switch')).toHaveAttribute('aria-pressed', 'false');
  const step = page.locator('section.ks1-step[data-step-label="Play first"]');
  while (!(await step.isVisible())) await page.getByRole('button', { name: 'Next', exact: true }).click();
  const line = step.locator('[data-manip="number-line"]');
  await line.getByRole('button', { name: 'Hop on', exact: true }).click();
  await line.getByRole('button', { name: 'Number 15' }).click();
  await expect(line.getByRole('status')).toHaveText('Now on 15.');
  await page.waitForTimeout(500);
  expect(await played(page)).toEqual([]);
  // Play back on: the next hop is said.
  await openOptions(page);
  await page.locator('.ks1-sound-switch').click();
  await line.getByRole('button', { name: 'Hop back', exact: true }).click();
  const [fourteen] = await clipsOf(page, ['14.']);
  await expect.poll(() => played(page)).toContain(fourteen);
});

test('/courses/ks1/y1-bonds-10.html: the words to an answer end what a tool is saying, and a tool does not talk over them', async ({ page }) => {
  await standInForThePlayer(page);
  await page.goto('/courses/ks1/y1-bonds-10.html');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await openOptions(page);
  await page.getByRole('button', { name: 'Show the whole page' }).click();
  await stepIsQuiet(page);
  const [six, seven] = await clipsOf(page, ['6.', '7.']);
  const [anotherGo] = await clipsOf(page, ['Have another go.']);
  const frame = page.locator('section.ks1-step[data-step-label="Play first"] [data-manip="ten-frame"]');
  await hold(page, true);
  await frame.getByRole('button', { name: 'Place 6 of 10' }).click();
  await expect.poll(() => played(page), 'the frame says "six"').toContain(six);
  const question = page.locator('section.ks1-step[data-step-label="Try it"] .q').first();
  await question.getByLabel('Your answer').fill('5'); // no message of its own for 5
  await question.getByRole('button', { name: 'Check' }).click();
  await expect(question.locator('.q-feedback')).toHaveText('Have another go.');
  await expect.poll(() => played(page)).toContain(anotherGo);
  expect(await paused(page), 'the words to the answer end the tool’s').toContain(six);
  const stopped = (await paused(page)).length;
  await frame.getByRole('button', { name: 'Place 7 of 10' }).click();
  await expect(frame).toHaveAttribute('data-count', '7');
  await page.waitForTimeout(300);
  expect(await played(page), 'the tool does not talk over them').not.toContain(seven);
  expect((await paused(page)).length).toBe(stopped);
});

// Every kind of tool: one press, and what it says. [page, the tool, the buttons pressed in turn, the sentences it then says]
const TOOL_SAYS: [string, string, string[], string[]][] = [
  ['y1-bonds-10', 'ten-frame', ['Place 6 of 10'], ['6.']],
  ['y1-bonds-10', 'part-whole', ['Move one to part 1'], ['6 and 4.']],
  ['y1-add-20', 'part-whole', ['Add one to part 2'], ['7.']],
  ['y1-equal-groups', 'counters', ['Add one to group 1', 'Add one to group 2', 'Add one to group 2'], ['2.']],
  ['y1-equal-groups', 'array', ['Add a row'], ['12.']],
  ['y1-add-sub-language', 'balance', ['Add one to the left side'], ['4.']],
  ['y1-clocks', 'clock', ['half an hour on'], ['Half past 3.']],
  ['y1-money', 'coins', ['Add 50p', 'Add 50p', 'Add 20p'], ['£1.', '20p.']],
  ['y1-money', 'coins', ['Add 1p', 'Empty the purse'], ['The purse is empty.']],
  ['y1-length-height', 'gauge', ['More'], ['6 centimetres.']],
  ['y1-position', 'turn', ['Quarter turn right'], ['It points right.']],
  ['y1-tens-ones', 'place-value', ['Add a ten'], ['23.']],
  ['y1-count-100', 'number-track', ['Count in 10s', 'Count forwards'], ['10.']],
];
for (const [mission, kind, presses, sayings] of TOOL_SAYS) {
  test(`/courses/ks1/${mission}.html: the ${kind} tool says "${sayings.join(' ')}" after ${presses.join(', ')}`, async ({ page }) => {
    await standInForThePlayer(page);
    await page.goto(`/courses/ks1/${mission}.html`);
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await openOptions(page);
    await page.getByRole('button', { name: 'Show the whole page' }).click();
    await stepIsQuiet(page);
    const tool = page.locator(`[data-manip="${kind}"]`).first();
    for (const press of presses) await tool.getByRole('button', { name: press, exact: true }).click();
    const clips = await clipsOf(page, sayings);
    await expect.poll(async () => (await played(page)).slice(-clips.length), `it says ${sayings.join(' ')}`).toEqual(clips);
    await page.waitForTimeout(200);
    expect((await played(page)).slice(-clips.length), 'and nothing after it').toEqual(clips);
  });
}

for (const [width, narrowest] of [[320, 31], [390, 38], [430, 42], [480, 47]] as const) {
  test(`/courses/ks1/y1-count-100.html: the number track is as wide as a ${width}px screen, still in rows of ten, with no sideways scroll`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/courses/ks1/y1-count-100.html');
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    const square = (number: number) => page.getByRole('button', { name: `Start from ${number}`, exact: true });
    const [one, ten, eleven, hundred] = await Promise.all([1, 10, 11, 100].map(async (number) => (await square(number).boundingBox())!));
    expect(one.width).toBeGreaterThanOrEqual(narrowest);
    expect(one.height).toBeGreaterThanOrEqual(56);
    expect(ten.y, 'ten squares in a row').toBe(one.y);
    expect(eleven.x, '10 more is the square below').toBeCloseTo(one.x, 0);
    expect(one.x).toBeGreaterThanOrEqual(0);
    expect(hundred.x + hundred.width).toBeLessThanOrEqual(width);
    expect(await square(100).evaluate((cell) => cell.scrollWidth <= cell.clientWidth), '100 fits its square').toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(await violations(page)).toEqual([]);
  });
}

test('/courses/ks1/y1-add-20.html: "Hide the Listen buttons" in Reading options hides them, one step at a time and with the whole page on show', async ({ page }) => {
  await page.goto(PAGE);
  const listen = page.getByRole('button', { name: /^Listen/ });
  await expect(listen.first()).toBeVisible();
  await openOptions(page);
  await page.locator('.ks1-controls summary', { hasText: 'Reading options' }).click();
  await page.getByRole('button', { name: 'Hide the Listen buttons' }).click();
  await expect(listen).toHaveCount(0);
  await openOptions(page);
  await page.getByRole('button', { name: 'Show the whole page' }).click();
  await expect(listen).toHaveCount(0);
});

test('/courses/ks1/y1-add-20.html: the controls sit behind Options, and the way back from the whole page stays on show', async ({ page }) => {
  await page.goto(PAGE);
  const options = page.getByRole('button', { name: 'Options', exact: true });
  const calm = page.getByRole('button', { name: /^Calm:/ });
  await expect(options).toHaveAttribute('aria-expanded', 'false');
  await expect(calm).toBeHidden();
  await options.click();
  await expect(calm).toBeVisible();
  await page.getByRole('button', { name: 'Show the whole page' }).click();
  await options.click();
  await expect(calm).toBeHidden();
  await expect(page.getByRole('button', { name: 'Show one step at a time' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Show one step at a time' })).toBeVisible();
});

test('/courses/ks1/y1-bonds-10.html: finishing every step is remembered on the device', async ({ page }) => {
  await page.goto('/courses/ks1/y1-bonds-10.html');
  const kept = () => page.evaluate(() => localStorage.getItem('mc-ks1-done-v1'));
  expect(await kept()).toBeNull();
  // Every question marked right (the stars read this), then on to the last step.
  await page.evaluate(() => { for (const question of document.querySelectorAll('main .q, main .ks1-q')) question.classList.add('q-correct'); });
  const next = page.getByRole('button', { name: 'Next', exact: true });
  for (let presses = 0; presses < 20 && await next.isEnabled(); presses += 1) await next.click();
  expect(await kept()).toBe('["y1-bonds-10"]');
});

test('/courses/ks1/y1-bonds-10.html: the lesson card grows on a big screen (a classroom board)', async ({ page }) => {
  await page.goto('/courses/ks1/y1-bonds-10.html');
  const cardWidth = async () => (await page.locator('main.ks1').boundingBox())!.width;
  await page.setViewportSize({ width: 1000, height: 800 });
  const usual = await cardWidth();
  await page.setViewportSize({ width: 1600, height: 1000 });
  expect(await cardWidth()).toBeGreaterThan(usual * 1.2);
  // A common laptop is wide but not tall: it keeps the usual size, so Check and Next stay on the screen.
  await page.setViewportSize({ width: 1366, height: 768 });
  expect(await cardWidth()).toBe(usual);
});
