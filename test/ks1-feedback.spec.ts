import { test, expect } from './support/fixtures';
import { openOptions } from './support/ks1-options';
import { violations } from './support/axe-violations';
import { readFileSync } from 'node:fs';

// What a KS1 mission says to a right and a wrong answer (public/js/book-praise.mjs), said aloud unless Play is off
// (public/js/ks1-voice.mjs), and how a mission ends: a medal and the way on (src/book/ks1/ending.mjs).
const MISSION = '/courses/ks1/y1-bonds-10.html';
const PREVIEW = '/courses/ks1/feedback-preview.html';

const FIRST_GO = ['Yes! You did it first go.', 'That is right. Good thinking.', 'Yes! You got it.', 'Right first go. Well done!'];
const AFTER_A_SLIP = ['You did it! You did not stop.', 'Yes! You had another go. Well done.', 'That is right now. Good work.'];

/** The stage shows one question of a step at a time: Next brings the later ones on. */
async function bringOn(page: import('@playwright/test').Page, question: import('@playwright/test').Locator) {
  for (let presses = 0; presses < 12 && !(await question.isVisible()); presses += 1) await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(question).toBeVisible();
}

async function goToStep(page: import('@playwright/test').Page, heading: string) {
  await page.goto(MISSION);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  while (!(await page.locator('section.ks1-step:not([hidden]) h2').innerText()).includes(heading)) await page.getByRole('button', { name: 'Next', exact: true }).click();
}

test('/courses/ks1/y1-bonds-10.html: a wrong answer is "Have another go", the second one opens a clue, and the praise is true of how the child got there', async ({ page }) => {
  await goToStep(page, 'Try it');
  const question = page.locator('section.ks1-step:not([hidden]) .q').first();
  const feedback = question.locator('.q-feedback');
  const answer = question.getByLabel('Your answer');
  const check = question.getByRole('button', { name: 'Check' });

  await answer.fill('5'); // no message of its own for 5
  await check.click();
  await expect(feedback).toHaveText('Have another go.');
  await expect(question.locator('.rungs li')).toHaveCount(0);

  await answer.fill('6');
  await check.click();
  await expect(feedback).toHaveText('Have another go. Here is a clue.');
  await expect(question.locator('.rungs li')).toHaveCount(1); // the first clue opened by itself
  await expect(question.locator('.rungs li')).toContainText('Look at the frame.');

  await answer.fill('4');
  await check.click();
  await expect(question.locator('.rungs li')).toHaveCount(1); // only once

  await answer.fill('2');
  await check.click();
  await expect(question).toHaveClass(/q-correct/);
  await expect(feedback).toHaveText(/Here is why\.$/); // the message is written a moment after the answer is marked
  const words = await feedback.innerText();
  expect(AFTER_A_SLIP.map((line) => `${line} Here is why.`)).toContain(words);
  await expect(question.locator('.solution')).toBeVisible();
  await expect(question.getByRole('button', { name: 'Another way to see it' })).toBeHidden();
  await expect(page.getByText(/Nailed it|Not yet|worked solution/)).toHaveCount(0);
});

test('/courses/ks1/y1-bonds-10.html: right first go says so, and two right answers in a row get different words', async ({ page }) => {
  await goToStep(page, 'Try it');
  const questions = page.locator('section.ks1-step:not([hidden]) .q:not([data-type="mc"])');
  const said: string[] = [];
  for (const at of [0, 1]) {
    const question = questions.nth(at);
    await bringOn(page, question);
    await question.getByLabel('Your answer').fill((await question.getAttribute('data-answers'))!.split(';')[0]);
    await question.getByRole('button', { name: 'Check' }).click();
    await expect(question).toHaveClass(/q-correct/);
    await expect(question.locator('.q-feedback')).toHaveText(/Here is why\.$/);
    said.push(await question.locator('.q-feedback').innerText());
  }
  for (const words of said) expect(FIRST_GO.map((line) => `${line} Here is why.`)).toContain(words);
  expect(said[0]).not.toEqual(said[1]);
});

test('/courses/ks1/y1-bonds-10.html: the clues end with "Ask a friend", in words a child knows', async ({ page }) => {
  await goToStep(page, 'Try it');
  const question = page.locator('section.ks1-step:not([hidden]) .q').first();
  const clue = question.locator('.btn-stuck');
  for (let press = 0; press < 3; press += 1) await clue.click();
  await expect(question.locator('.rungs li').last()).toHaveText('Need more help? Ask a friend.');
  await expect(question.getByText(/take a photo|Talk it through/)).toHaveCount(0);
});

test('/courses/ks1/y1-bonds-10.html: feedback is said aloud from the start, and not at all with Play off', async ({ page }) => {
  const clips: string[] = [];
  page.on('request', (request) => { if (/\/audio\/book\/[0-9a-f]+\.ogg$/.test(request.url())) clips.push(request.url()); });
  await goToStep(page, 'Try it');
  const questions = page.locator('section.ks1-step:not([hidden]) .q:not([data-type="mc"])');
  const answerRight = async (at: number) => {
    const question = questions.nth(at);
    await bringOn(page, question);
    await question.getByLabel('Your answer').fill((await question.getAttribute('data-answers'))!.split(';')[0]);
    await question.getByRole('button', { name: 'Check' }).click();
    await expect(question).toHaveClass(/q-correct/);
    await expect(question.locator('.q-feedback')).toHaveText(/Here is why\.$/);
  };
  await answerRight(0); // no Listen button has been pressed
  await expect.poll(() => clips.length, 'the praise is said without being asked').toBeGreaterThan(0);

  await openOptions(page);
  await page.getByRole('button', { name: 'Play: on' }).click(); // the classroom's quiet switch
  await openOptions(page);
  await expect(page.getByRole('button', { name: 'Play: off' })).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('status').filter({ hasText: 'Play is off. Press Listen to hear the words.' })).toHaveCount(1);
  await page.waitForTimeout(300); // anything already asked for has been asked for by now
  const whenTurnedOff = clips.length;
  await answerRight(1);
  await page.waitForTimeout(500);
  expect(clips.length, 'a quiet page stays quiet').toBe(whenTurnedOff);

  await page.locator('section.ks1-step:not([hidden]) .ks1-listen').click(); // Listen still reads when it is pressed
  await expect.poll(() => clips.length, 'with a later question on show, Listen reads that question').toBeGreaterThan(whenTurnedOff);

  await page.reload(); // the choice is kept on this device
  await openOptions(page);
  await expect(page.getByRole('button', { name: 'Play: off' })).toBeVisible();
});

test('/courses/ks1/y1-bonds-10.html: turning Play off does not stop a step that Listen is reading', async ({ page }) => {
  await page.goto(MISSION);
  const listen = page.locator('section.ks1-step:not([hidden]) .ks1-listen');
  await listen.click();
  await expect(listen).toHaveText('Stop');
  await openOptions(page);
  await page.getByRole('button', { name: 'Play: on' }).click();
  await openOptions(page);
  await expect(page.getByRole('button', { name: 'Play: off' })).toBeVisible();
  await expect(listen, 'the child asked for this reading').toHaveText('Stop');
});

test('/courses/ks1/y1-bonds-10.html: the last step shows a medal and leads on to the next mission', async ({ page }) => {
  await goToStep(page, 'You did it!');
  const ending = page.locator('section.ks1-step:not([hidden]) .ks1-ending');
  await expect(ending.getByRole('heading', { level: 3, name: 'What comes next?' })).toBeVisible();
  await expect(ending.locator('svg.ks1-medal')).toBeVisible();
  expect(await ending.locator('.say').count(), 'a taste of the next mission').toBeGreaterThan(0);
  const go = ending.getByRole('link', { name: /^Go to the next lesson/ });
  const box = await go.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(56);
  await go.click();
  await expect(page).toHaveURL(/\/courses\/ks1\/y[12]-[a-z0-9-]+(\.html)?$/);
  await expect(page).not.toHaveURL(/y1-bonds-10/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('section.ks1-step:not([hidden])')).toHaveCount(1); // the next mission's stage, at its first step
});

test('/courses/ks1/y1-bonds-10.html: a wrong typed answer is shown in ink with an arrow, not red, and the question is as big as the design says', async ({ page }) => {
  await goToStep(page, 'Try it');
  const question = page.locator('section.ks1-step:not([hidden]) .q').first();
  await question.getByLabel('Your answer').fill('5');
  await question.getByRole('button', { name: 'Check' }).click();
  const feedback = question.locator('.q-feedback');
  await expect(feedback).toHaveText('Have another go.');
  const ink = await page.locator('main.ks1').evaluate((main) => getComputedStyle(main).color);
  expect(await feedback.evaluate((box) => getComputedStyle(box).color), 'ink, as the rest of the page').toBe(ink);
  expect(await feedback.evaluate((box) => getComputedStyle(box, '::before').content), 'an arrow, not a colour, marks it').toContain('\u2192');
  const questionSize = () => question.locator('.qtext').evaluate((words) => getComputedStyle(words).fontSize);
  expect(await questionSize()).toBe('28px');
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await questionSize()).toBe('22px');
});

test('/courses/ks1/y1-bonds-10.html: the mission\'s own message for a slip is said in the recorded voice', async ({ page }) => {
  const manifest = JSON.parse(readFileSync('public/audio/book/manifest.json', 'utf8')) as Record<string, string>;
  const clips: string[] = [];
  page.on('request', (request) => { if (request.url().includes('/audio/book/') && request.url().endsWith('.ogg')) clips.push(request.url()); });
  await goToStep(page, 'Try it');
  const question = page.locator('section.ks1-step:not([hidden]) .q').first();
  await question.getByLabel('Your answer').fill('8'); // the counters, not the empty squares: the mission has words for this slip
  await question.getByRole('button', { name: 'Check' }).click();
  const feedback = question.locator('.q-feedback');
  await expect(feedback).toHaveText('That is how many counters there are. Count the empty ones.');
  const hashes = await feedback.evaluate(async (box) => {
    const { splitSentences, toSpoken } = await import('/js/book-speech.mjs');
    const { hashText } = await import('/js/book-audio.mjs');
    return splitSentences(toSpoken(box.textContent ?? '')).map((sentence: { text: string }) => hashText(sentence.text) as string);
  });
  expect(hashes.length).toBeGreaterThan(0);
  expect(hashes.filter((hash) => !manifest[hash]), 'every sentence of the message has a recording').toEqual([]);
  await expect.poll(() => clips.some((url) => url.endsWith(`/${manifest[hashes[0]]}`))).toBe(true);
});

test('/courses/ks1/y1-bonds-10.html: the voice reads the clue the page opens, and the reason after "Here is why."', async ({ page }) => {
  const manifest = JSON.parse(readFileSync('public/audio/book/manifest.json', 'utf8')) as Record<string, string>;
  const clips: string[] = [];
  page.on('request', (request) => { if (request.url().includes('/audio/book/') && request.url().endsWith('.ogg')) clips.push(request.url().split('/').pop()!); });
  // A route turns the browser's cache off for the clips, so a clip an earlier step has already played is asked for again
  // (the first clue here is also a line of the "Look" step) and the count below sees it.
  await page.route('**/audio/book/*.ogg', (route) => route.continue());
  // A clip "plays" at once here, so the test hears the whole reading in order without waiting for the sound.
  await page.addInitScript(() => { HTMLMediaElement.prototype.play = function play() { setTimeout(() => this.dispatchEvent(new Event('ended')), 20); return Promise.resolve(); }; });
  await goToStep(page, 'Try it');
  const question = page.locator('section.ks1-step:not([hidden]) .q').first();
  const clipsFor = (locator: import('@playwright/test').Locator) => locator.evaluate(async (box) => {
    const { spokenWords } = await import('/js/ks1-voice.mjs');
    const { splitSentences, toSpoken } = await import('/js/book-speech.mjs');
    const { hashText } = await import('/js/book-audio.mjs');
    return splitSentences(toSpoken(spokenWords(box))).map((sentence: { text: string }) => hashText(sentence.text) as string);
  });
  const answer = question.getByLabel('Your answer');
  const check = question.getByRole('button', { name: 'Check' });
  for (const wrong of ['5', '6']) { await answer.fill(wrong); await check.click(); await expect(question.locator('.q-feedback')).toContainText('Have another go.'); }
  const clue = question.locator('.rungs li').first();
  await expect(clue).toBeVisible();
  const clueClips = (await clipsFor(clue)).map((hash) => manifest[hash]);
  expect(clueClips.every(Boolean), 'the clue has its recording').toBe(true);
  // An earlier step has already said this clue's words, so wait for them to be said after "Here is a clue.", not only once.
  const hereIsAClueClip = manifest[await page.evaluate(async () => (await import('/js/book-audio.mjs')).hashText('Here is a clue.') as string)];
  await expect.poll(() => clips.includes(hereIsAClueClip), '"Here is a clue." is said').toBe(true);
  await expect.poll(() => clips.lastIndexOf(clueClips[0]) > clips.lastIndexOf(hereIsAClueClip), 'the clue is said after it').toBe(true);
  const hereIsAClue = clips.lastIndexOf(hereIsAClueClip);
  expect(hereIsAClue, '"Here is a clue." is said').toBeGreaterThanOrEqual(0);
  expect(clips.lastIndexOf(clueClips[0]), 'the clue comes after "Here is a clue."').toBeGreaterThan(hereIsAClue);

  clips.length = 0;
  await answer.fill((await question.getAttribute('data-answers'))!.split(';')[0]);
  await check.click();
  await expect(question.locator('.q-feedback')).toContainText('Here is why.');
  const reason = question.locator('.solution');
  await expect(reason).toBeVisible();
  expect(Number.parseFloat(await reason.locator('p').first().evaluate((words) => getComputedStyle(words).fontSize)), 'the reason is not small print').toBeGreaterThanOrEqual(20);
  const reasonClips = (await clipsFor(reason)).map((hash) => manifest[hash]);
  expect(reasonClips.length).toBeGreaterThan(0);
  expect(reasonClips.every(Boolean), 'every sentence of the reason has a recording').toBe(true);
  await expect.poll(() => reasonClips.every((clip) => clips.includes(clip))).toBe(true);
  const hereIsWhy = manifest[await page.evaluate(async () => (await import('/js/book-audio.mjs')).hashText('Here is why.') as string)];
  expect(clips.indexOf(reasonClips[0]), 'the reason comes after "Here is why."').toBeGreaterThan(clips.indexOf(hereIsWhy));
});

test('/courses/ks1/y1-bonds-10.html: with Play off the page does not read the clue or the reason by itself', async ({ page }) => {
  const clips: string[] = [];
  page.on('request', (request) => { if (request.url().includes('/audio/book/') && request.url().endsWith('.ogg')) clips.push(request.url()); });
  await goToStep(page, 'Try it');
  await openOptions(page);
  await page.locator('.ks1-sound-switch').click();
  await openOptions(page);
  await expect(page.locator('.ks1-sound-switch')).toHaveAttribute('aria-pressed', 'false');
  await page.waitForTimeout(300); // the step was being read when Play went off: anything asked for has been asked for by now
  clips.length = 0;
  const question = page.locator('section.ks1-step:not([hidden]) .q').first();
  await question.getByRole('button', { name: /clue/i }).click();
  await expect(question.locator('.rungs li').first()).toBeVisible();
  await question.getByLabel('Your answer').fill((await question.getAttribute('data-answers'))!.split(';')[0]);
  await question.getByRole('button', { name: 'Check' }).click();
  await expect(question.locator('.solution')).toBeVisible();
  await page.waitForTimeout(600);
  expect(clips).toEqual([]);
});

test('/courses/ks1/feedback-preview.html: every sentence a mission can say to an answer has a recording', async ({ page }) => {
  const manifest = JSON.parse(readFileSync('public/audio/book/manifest.json', 'utf8')) as Record<string, string>;
  await page.goto(PREVIEW);
  const units = await page.evaluate(async () => (await import('/js/book-audio.mjs')).speechUnits(document) as { hash: string; text: string }[]);
  expect(units.length).toBeGreaterThanOrEqual(20);
  expect(units.filter((unit) => !manifest[unit.hash]).map((unit) => unit.text), 'record them: docs/ks1-plan.md, "Giving a mission its voice"').toEqual([]);
  // What the page says to an answer is these same sentences, split the same way.
  const said = await page.evaluate(async () => {
    const { KS1_PRAISE, KS1_NUDGES, KS1_HERE_IS_WHY, KS1_STILL_STUCK } = await import('/js/book-praise.mjs');
    const { splitSentences, toSpoken } = await import('/js/book-speech.mjs');
    const { hashText } = await import('/js/book-audio.mjs');
    const lines: string[] = [...Object.values(KS1_PRAISE).flat().map((line) => `${line} ${KS1_HERE_IS_WHY}`), ...KS1_NUDGES, KS1_STILL_STUCK];
    return lines.flatMap((line) => splitSentences(toSpoken(line)).map((sentence: { text: string }) => ({ text: sentence.text, hash: hashText(sentence.text) })));
  });
  expect(said.filter((sentence) => !manifest[sentence.hash]).map((sentence) => sentence.text)).toEqual([]);
});

test('/courses/ks1/feedback-preview.html: is noindex, is not in the sitemap and is axe clean at 320px, light and dark', async ({ page, request }) => {
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PREVIEW);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    expect(await violations(page), scheme).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
  for (const sitemap of ['/sitemap.xml', '/sitemap-pages.xml']) expect(await (await request.get(sitemap)).text()).not.toContain('feedback-preview');
});

test('/courses/ks1/y1-bonds-10.html: a new step is read without being asked, and a question is read with each thing to choose, in the recorded voice', async ({ page }) => {
  const manifest = JSON.parse(readFileSync('public/audio/book/manifest.json', 'utf8')) as Record<string, string>;
  const clips: string[] = [];
  page.on('request', (request) => { if (request.url().includes('/audio/book/') && request.url().endsWith('.ogg')) clips.push(request.url().split('/').pop()!); });
  await page.addInitScript(() => { HTMLMediaElement.prototype.play = function play() { setTimeout(() => this.dispatchEvent(new Event('ended')), 20); return Promise.resolve(); }; });
  await page.goto(MISSION);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForTimeout(400);
  expect(clips, 'nothing is said before the child presses anything').toEqual([]);
  const clipOf = (locator: import('@playwright/test').Locator) => locator.evaluate(async (part) => {
    const { spokenWords } = await import('/js/ks1-voice.mjs');
    const { unitText, hashText } = await import('/js/book-audio.mjs');
    return hashText(part.matches('.say') ? unitText(part) : spokenWords(part)) as string;
  });
  const next = page.getByRole('button', { name: 'Next', exact: true });
  await next.click();
  const firstLine = page.locator('section.ks1-step:not([hidden]) .say').first();
  const firstClip = manifest[await clipOf(firstLine)];
  expect(firstClip, 'the line has its recording').toBeTruthy();
  await expect.poll(() => clips.includes(firstClip), 'the new step is read unasked').toBe(true);

  // A choose-one question: its words, then each choice, in the order on the screen.
  const choice = page.locator('section.ks1-step[data-step-label="Try it"] > .q[data-type="mc"]').first();
  await bringOn(page, choice);
  // Each part is lit while it is said: that is how the order is seen here (a clip asked for twice comes from the cache).
  await page.evaluate(() => {
    const lit: string[] = [];
    (window as unknown as { lit: string[] }).lit = lit;
    new MutationObserver((records) => {
      for (const record of records) {
        const part = record.target as HTMLElement;
        if (part.classList.contains('ks1-said-now') && !(record.oldValue ?? '').includes('ks1-said-now')) lit.push(part.innerText.trim());
      }
    }).observe(document.querySelector('main')!, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  });
  const parts = [choice.locator('.qtext'), ...(await choice.locator('.mc-option').all())];
  const wanted: string[] = [];
  const words: string[] = [];
  for (const part of parts) { wanted.push(manifest[await clipOf(part)]); words.push((await part.innerText()).trim()); }
  expect(wanted.every(Boolean), 'the question and every choice have a recording').toBe(true);
  await page.locator('section.ks1-step:not([hidden]) .ks1-listen').click(); // stop the unasked reading
  await expect(page.locator('section.ks1-step:not([hidden]) .ks1-listen')).toHaveText('Listen');
  await page.evaluate(() => { (window as unknown as { lit: string[] }).lit.length = 0; });
  await page.locator('section.ks1-step:not([hidden]) .ks1-listen').click(); // and read from the start
  await expect.poll(() => page.evaluate(() => (window as unknown as { lit: string[] }).lit), 'the question, then each choice, in the order on the screen').toEqual(words);
  await expect(page.locator('section.ks1-step:not([hidden]) .ks1-listen')).toHaveText('Listen');
  await expect(page.locator('.ks1-said-now'), 'nothing stays lit after the reading').toHaveCount(0);

  // An "Is it true?" question: what to choose is read too.
  const claim = page.locator('section.ks1-step > .ks1-q[data-ks1-answer="claim"]').first();
  await bringOn(page, claim);
  const claimParts = await claim.locator('.ks1-q-choices > legend, .ks1-q-choice > span').all();
  expect(claimParts.length, 'Year 1: the question, Yes and No').toBe(3);
  const claimClips: string[] = [];
  for (const part of claimParts) claimClips.push(manifest[await clipOf(part)]);
  expect(claimClips.every(Boolean), 'each choice and example has a recording').toBe(true);
  await expect.poll(() => claimClips.every((clip) => clips.includes(clip)), 'read unasked when the question comes on').toBe(true);

  // With Play off a new screen is not read.
  await openOptions(page);
  await page.getByRole('button', { name: 'Play: on' }).click();
  await page.waitForTimeout(300);
  clips.length = 0;
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await page.waitForTimeout(500);
  expect(clips, 'a quiet page stays quiet').toEqual([]);
});
