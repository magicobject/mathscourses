import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { violations } from './support/axe-violations';
import { BEYOND_BOOK_PATH, BEYOND_PAPER_DATA } from './support/beyond-pages';
import { servedPath } from '../scripts/served-path.mjs';

// The Beyond A-level sample practice papers (src/book/beyond/papers.mjs; docs/beyond-papers-authoring.md) in a browser:
// a guided paper (clues that link back into the course, feedback at once) and an exam-conditions paper (no clues, no
// feedback until "Check my paper", an optional timer kept on the device). The rules each paper's source keeps, and each
// paper's maths, are checked in test-unit/beyond-papers.test.mjs and test-unit/beyond-paper-<id>.test.mjs.
const guided = BEYOND_PAPER_DATA.find((paper) => paper.kind === 'guided' && paper.style === 'mc');
const open = BEYOND_PAPER_DATA.find((paper) => paper.kind === 'open' && paper.style === 'mc');
if (!guided || !open) throw new Error('beyond-papers.spec: needs a guided and an exam-conditions multiple-choice paper');
const GUIDED = `${BEYOND_BOOK_PATH}papers/${guided.id}.html`;
const OPEN = `${BEYOND_BOOK_PATH}papers/${open.id}.html`;
// The full-length exam-conditions papers: twenty multiple-choice questions, and six long questions of which the best four count.
const openFull = BEYOND_PAPER_DATA.find((paper) => paper.kind === 'open' && paper.style === 'mc' && !paper.placeholder);
const openLong = BEYOND_PAPER_DATA.find((paper) => paper.kind === 'open' && paper.style === 'long');
const guidedLong = BEYOND_PAPER_DATA.find((paper) => paper.kind === 'guided' && paper.style === 'long');
if (!openFull || !openLong || !guidedLong) throw new Error('beyond-papers.spec: needs the full-length papers');
const OPEN_FULL = `${BEYOND_BOOK_PATH}papers/${openFull.id}.html`;
const OPEN_LONG = `${BEYOND_BOOK_PATH}papers/${openLong.id}.html`;
const GUIDED_LONG = `${BEYOND_BOOK_PATH}papers/${guidedLong.id}.html`;
const PUBLIC = join(__dirname, '..', 'public');

/** The letter of the correct option of each question, read from the built page as served (book.mjs takes the option list out of the page). */
async function correctLetters(page: import('@playwright/test').Page) {
  const html = await (await page.request.get(page.url())).text();
  return html.split('<div class="q"').slice(1).map((block) => {
    const items = /<ul class="options">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '';
    return 'ABCDEFGH'[[...items.matchAll(/<li\b([^>]*)>/g)].findIndex((m) => /data-correct/.test(m[1]))];
  });
}

test(`${BEYOND_BOOK_PATH}: the hub lists every practice paper in its "Practice papers" section`, async ({ page }) => {
  await page.goto(BEYOND_BOOK_PATH);
  const section = page.locator('#practice-papers');
  await expect(section.getByRole('heading', { level: 2, name: 'Practice papers' })).toBeVisible();
  for (const paper of BEYOND_PAPER_DATA) await expect(section.getByRole('link', { name: paper.title, exact: true })).toHaveAttribute('href', `papers/${paper.id}.html`);
  // The topics to finish first are folded away, one to a line, and open by keyboard.
  const fold = section.getByRole('listitem').filter({ has: page.getByRole('link', { name: openFull.title, exact: true }) }).locator('details');
  await expect(fold.getByRole('link').first()).toBeHidden();
  await fold.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(fold.getByRole('listitem')).toHaveCount(openFull.needs.length);
  await expect(fold.getByRole('link').first()).toBeVisible();
  expect(await violations(page), 'with a list of topics open').toEqual([]);
  // The kind is said in words on each paper's line, not only by the chip.
  await expect(section.locator('.paper-line', { hasText: 'In exam conditions:' })).toHaveCount(BEYOND_PAPER_DATA.filter((p) => p.kind === 'open').length);
  await expect(section.locator('.paper-line', { hasText: 'With clues:' })).toHaveCount(BEYOND_PAPER_DATA.filter((p) => p.kind === 'guided').length);
});

test(`${OPEN}: the facts line in the header says the kind of paper, in the header's light text colour (11.73:1 on navy)`, async ({ page }) => {
  await page.goto(OPEN);
  const facts = page.locator('.hero .paper-facts');
  await expect(facts).toHaveText(new RegExp(`^In exam conditions · ${open.questions} questions · multiple choice · about ${open.minutes} minutes$`));
  expect(await facts.evaluate((node) => getComputedStyle(node).color)).toBe('rgb(217, 224, 234)');
});

// A long-question paper the student chooses from (registry field "choose"): its parts are numbered by question, and the
// progress line counts parts and says that only some of the questions are needed.
const chooseFrom = BEYOND_PAPER_DATA.find((paper) => paper.choose);
if (chooseFrom?.choose) {
  const { answer, from } = chooseFrom.choose;
  const CHOOSE = `${BEYOND_BOOK_PATH}papers/${chooseFrom.id}.html`;
  test(`${CHOOSE}: each part shows its question's number, and the progress line counts parts and says only ${answer} of ${from} questions are needed`, async ({ page }) => {
    await page.goto(CHOOSE);
    const badges = await page.locator('.q .qnum').allTextContents();
    expect(badges).toHaveLength(chooseFrom.questions);
    expect(new Set(badges)).toEqual(new Set(Array.from({ length: from }, (_, i) => String(i + 1))));
    expect(badges).toEqual([...badges].sort((a, b) => Number(a) - Number(b)));
    const parts = await page.locator('.q').evaluateAll((qs) => qs.map((q) => (q as HTMLElement).dataset.part));
    expect(parts[0]).toBe('1(i)');
    expect(parts[1]).toBe('1(ii)');
    await expect(page.locator('[data-topic-progress]')).toContainText(`You have finished 0 of ${chooseFrom.questions} parts. A part counts once you have opened its mark scheme. You only need to answer ${answer} of the ${from} questions.`);
    await expect(page.locator('[data-topic-progress] .bar')).toHaveAttribute('aria-label', `0 of ${chooseFrom.questions} parts finished`);
    await expect(page.locator('.hero .paper-facts')).toContainText(`${from} questions in ${chooseFrom.questions} parts`);
  });
}

test(`${GUIDED}: lettered options in the written order, a reason for a wrong one, clues that link back, the solution when right`, async ({ page }) => {
  await page.goto(GUIDED);
  const q = page.locator('.q').first();
  const options = q.locator('.mc-option');
  const count = await options.count();
  expect(count).toBeGreaterThanOrEqual(5);
  expect(await options.evaluateAll((buttons) => buttons.map((b) => (b as HTMLElement).dataset.letter))).toEqual('ABCDEFGH'.slice(0, count).split(''));
  await expect(options.first()).toContainText(/^A\b/);
  const [right] = await correctLetters(page);
  const wrong = right === 'A' ? 'B' : 'A';
  await options.nth('ABCDEFGH'.indexOf(wrong)).click();
  await expect(q.locator('.q-feedback')).toContainText(/\S/);
  await expect(q.locator('.solution')).toBeHidden();

  await q.getByRole('button', { name: /^Give me a clue \(1 of \d\)$/ }).click();
  const back = q.locator('.rungs a.see-course').first();
  await expect(back).toBeVisible();
  const href = await back.getAttribute('href');
  expect(href).toMatch(/^\.\.\/[a-z-]+\.html#s-/);
  expect(await violations(page), 'with a wrong answer and a clue open').toEqual([]);

  await options.nth('ABCDEFGH'.indexOf(right)).click();
  await expect(q.locator('.solution')).toBeVisible();
  await expect(q.locator('.solution')).toContainText(`Answer: ${right}`);
  await expect(q.locator('.solution a.see-course').first()).toBeVisible();

  // The clue's link reaches its page and section (a right answer puts the clues away, so the address is followed).
  await page.goto(new URL(href!, page.url()).href);
  await expect(page.locator(`#${href!.split('#')[1]}`)).toBeVisible();
});

test(`${GUIDED}: the clue button counts the clues, then offers help from a person, then the answer, then stops`, async ({ page }) => {
  await page.goto(GUIDED);
  const q = page.locator('.q').nth(1);
  // The written clues, then "think it through" (book.mjs adds it to every ladder of two or more), then "Still stuck?".
  // book.mjs takes the ladder out of the page, so its clues are counted in the page as served.
  const served = (await (await page.request.get(page.url())).text()).split('<div class="q"')[2];
  const written = (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(served)?.[1].match(/<li\b/g) ?? []).length;
  expect(written).toBeGreaterThan(0);
  const clues = written > 1 ? written + 1 : written;
  const button = q.locator('.q-help > button');
  await expect(button).toHaveText(`Give me a clue (1 of ${clues})`);
  for (let shown = 1; shown < clues; shown += 1) {
    await button.click();
    await expect(button).toHaveText(`Another clue (${shown + 1} of ${clues})`);
  }
  await button.click();
  await expect(button).toHaveText('Still stuck?');
  await button.click();
  await expect(q.locator('.rungs li.ask-rung')).toBeVisible();
  await expect(button).toHaveText('Show me the answer');
  await button.click();
  await expect(q.locator('.solution')).toBeVisible();
  await expect(button).toBeDisabled();
});

test.describe('an exam-conditions paper', () => {
  test(`${OPEN}: says plainly near the top that the questions are made-up samples, and shows no clue, option list or solution`, async ({ page }) => {
    await page.goto(OPEN);
    const notice = page.locator('.paper-notice');
    await expect(notice).toBeVisible();
    await expect(notice).toContainText('These are made-up sample questions.');
    await expect(notice).toContainText('past papers');
    await expect(notice.locator('a')).toHaveCount(0);
    const noticeTop = (await notice.boundingBox())!.y;
    expect(noticeTop).toBeLessThan((await page.locator('.paper-questions').boundingBox())!.y);
    await expect(page.locator('h1')).not.toContainText(/TMUA|STEP/);
    await expect(page.getByRole('button', { name: /clue/i })).toHaveCount(0);
    await expect(page.locator('.q .solution').first()).toBeHidden();
    await expect(page.locator('.q ul.options').first()).toBeHidden();
    await expect(page.locator('.q').first().getByRole('radio')).toHaveCount(5);
    expect(await violations(page)).toEqual([]);
  });

  test(`${OPEN}: nothing is marked until "Check my paper", which warns once about blanks, then shows the score, the answers and every solution, and keeps them over a reload`, async ({ page }) => {
    await page.goto(OPEN);
    const letters = await correctLetters(page);
    const qs = page.locator('.q');
    // Question 1 right, question 2 wrong, the rest blank.
    await qs.nth(0).getByRole('radio').nth('ABCDEFGH'.indexOf(letters[0])).check();
    await qs.nth(1).getByRole('radio').nth(letters[1] === 'A' ? 1 : 0).check();
    await expect(page.locator('.paper-result:visible')).toHaveCount(0);
    const check = page.getByRole('button', { name: 'Check my paper' });
    // Each fieldset of options is described by its question's words.
    const described = (await qs.nth(0).locator('fieldset').getAttribute('aria-describedby'))!.split(' ');
    await expect(qs.nth(0).locator(`.qtext#${described[0]}`)).toHaveCount(1);
    await check.click();
    const summary = page.locator('.paper-summary');
    await expect(summary).toContainText('You have not answered question');
    await expect(summary).toBeFocused();
    // The summary takes the focus, so it is not also a live region (it would be read twice).
    await expect(summary).not.toHaveAttribute('aria-live');
    await expect(summary).not.toHaveAttribute('role');
    // Each unanswered question number links to its question.
    const blankLink = summary.getByRole('link', { name: '3', exact: true });
    await expect(blankLink).toHaveAttribute('href', '#question-3');
    await expect(page.locator('#question-3')).toHaveClass(/paper-q/);
    await expect(page.locator('.q .solution').first()).toBeHidden();
    await check.click();
    await expect(summary).toContainText(`You scored 1 out of ${open.questions}`);
    await expect(summary).toBeFocused();
    await expect(summary).toContainText('made-up sample questions');
    // "What to do next" comes after the results, not between the last question and "Check my paper".
    expect((await page.locator('.paper-next').boundingBox())!.y).toBeGreaterThan((await summary.boundingBox())!.y);
    // Under the score, a link to every question with how it went.
    const jump = summary.getByRole('list', { name: 'Each question and how it went' });
    await expect(jump.getByRole('link')).toHaveText(['1 right', '2 wrong', '3 not answered']);
    await expect(jump.getByRole('link', { name: '2 wrong' })).toHaveAttribute('href', '#question-2');
    // A word beside each question number, so colour is not the only signal.
    await expect(qs.nth(0).locator('.paper-q-status')).toHaveText('Right');
    await expect(qs.nth(1).locator('.paper-q-status')).toHaveText('Wrong');
    await expect(qs.nth(2).locator('.paper-q-status')).toHaveText('Not answered');
    await expect(qs.nth(0).locator('.paper-result')).toHaveText(`Right: ${letters[0]}.`);
    await expect(qs.nth(1).locator('.paper-result p').first()).toContainText(`The answer is ${letters[1]}.`);
    // The slip behind the wrong answer has its own paragraph.
    await expect(qs.nth(1).locator('.paper-result p.paper-slip')).toContainText(/^How [A-H] happens: \S/);
    await expect(qs.nth(2).locator('.paper-result')).toContainText('Not answered');
    for (let i = 0; i < open.questions; i += 1) await expect(qs.nth(i).locator('.solution')).toBeVisible();
    await expect(qs.nth(0).getByRole('radio').first()).toBeDisabled();
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      expect(await violations(page), `checked, ${scheme}`).toEqual([]);
    }
    await page.setViewportSize({ width: 320, height: 640 });
    expect(await violations(page), 'checked, at 320px').toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), 'no sideways scroll at 320px').toBeLessThanOrEqual(320);

    await page.reload();
    await expect(summary).toContainText(`You scored 1 out of ${open.questions}`);
    await expect(qs.nth(0).locator('.solution')).toBeVisible();
    // Only the options chosen, the time and the ticks are kept, on this device, under one key.
    const stored = await page.evaluate(() => Object.keys(window.localStorage).filter((key) => key.includes('paper')));
    expect(stored).toEqual(['mc-beyond-papers-v1']);

    // "Try the paper again" asks first: saying no keeps everything.
    page.once('dialog', (dialog) => dialog.dismiss());
    await page.getByRole('button', { name: 'Try the paper again' }).click();
    await expect(qs.nth(0).locator('.solution')).toBeVisible();
    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'Try the paper again' }).click();
    await expect(qs.nth(0).locator('.solution')).toBeHidden();
    await expect(qs.nth(0).locator('.paper-q-status')).toBeHidden();
    await expect(qs.nth(0).getByRole('radio').first()).toBeEnabled();
    expect(await qs.nth(0).getByRole('radio').evaluateAll((radios) => radios.some((r) => (r as HTMLInputElement).checked))).toBe(false);
    await expect(check).toBeVisible();
  });

  test(`${OPEN}: the timer is optional, keyboard operable, pausable, never announced second by second, and comes back paused after a reload`, async ({ page }) => {
    await page.clock.install();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(OPEN);
    const clock = page.getByRole('timer');
    await expect(clock).toBeHidden();
    const start = page.getByRole('button', { name: `Start the ${open.minutes}-minute timer` });
    await start.focus();
    await page.keyboard.press('Enter');
    await expect(clock).toBeVisible();
    await expect(clock).toHaveAttribute('aria-live', 'off');
    await expect(page.locator('.paper-timer-status')).toHaveText(`Timer started: ${open.minutes} minutes.`);
    await page.clock.runFor(61_000);
    await expect(clock).toHaveText(`${open.minutes - 2}:59 left of ${open.minutes} min`);
    expect(await clock.evaluate((node) => getComputedStyle(node).animationName)).toBe('none');

    const pause = page.getByRole('button', { name: 'Pause' });
    await expect(pause).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('.paper-timer-status')).toContainText('Paused');
    await page.clock.runFor(30_000);
    await expect(clock).toHaveText(`${open.minutes - 2}:59 left of ${open.minutes} min`);
    // Paused, the bar keeps the clock and offers Carry on beside it.
    await expect(page.locator('.paper-timer-bar').getByRole('button', { name: 'Carry on with the timer' })).toBeVisible();

    await page.getByRole('button', { name: 'Hide the clock' }).click();
    await expect(clock).toBeHidden();
    await page.getByRole('button', { name: 'Show the clock' }).click();
    await expect(clock).toBeVisible();

    await page.reload();
    await expect(page.getByRole('button', { name: 'Carry on with the timer' })).toBeVisible();
    await expect(page.locator('.paper-timer-status')).toContainText('paused');
    await page.getByRole('button', { name: 'Carry on with the timer' }).click();
    await page.clock.runFor(open.minutes * 60_000);
    await expect(clock).toHaveText('Time is up');
    await expect(page.locator('.paper-timer-status')).toContainText('Time is up');
    // Time running out never takes the paper away: answers can still be chosen and checked.
    await page.locator('.q').first().getByRole('radio').first().check();
    await expect(page.getByRole('button', { name: 'Check my paper' })).toBeEnabled();
  });

  test(`${OPEN}: once started, the clock and Pause stay at the top of a phone screen in a slim bar, in its own row`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(OPEN);
    const bar = page.locator('.paper-timer-bar');
    // Before the timer is started the bar holds only the count of answers.
    await expect(bar.getByText(`Answered 0 of ${open.questions}`)).toBeVisible();
    await expect(bar.getByRole('timer')).toBeHidden();
    await page.getByRole('button', { name: `Start the ${open.minutes}-minute timer` }).click();
    await expect(bar).toBeVisible();
    await expect(bar.getByRole('timer')).toHaveAttribute('aria-live', 'off');
    await expect(bar.getByRole('button', { name: 'Pause' })).toBeVisible();
    // Before scrolling, the bar is a row of its own: it sits above the first question, not on it.
    const barBox = (await bar.boundingBox())!;
    expect(barBox.height, 'slim').toBeLessThanOrEqual(60);
    expect(barBox.y + barBox.height).toBeLessThanOrEqual((await page.locator('.q').first().boundingBox())!.y);
    // Scrolled to the last question, it is still at the top of the screen.
    await page.locator('.q').last().scrollIntoViewIfNeeded();
    await page.locator('.q').last().evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await expect.poll(async () => (await bar.boundingBox())!.y).toBeLessThanOrEqual(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), 'no sideways scroll').toBeLessThanOrEqual(375);
    expect(await violations(page), 'with the timer bar showing').toEqual([]);
  });

  test(`${OPEN}: a written (long-question) paper in exam conditions shows its mark scheme as tick boxes only once checked`, async ({ page }) => {
    // The proof papers are both multiple choice, so the long-question path is tried on the same page with its questions
    // swapped for a written one (the markup of docs/beyond-papers-authoring.md), served in place of the real page.
    const written = `<div class="q" data-qid="paper-sample-1" data-type="show" data-marks="2">
  <p class="qtext">Show that the sum of two odd numbers is even.</p>
  <div class="solution"><p><b>Habit:</b> say exactly what is claimed.</p><ul class="markscheme"><li>M1 writes the numbers as 2a + 1 and 2b + 1</li><li>A1 the sum is 2(a + b + 1), which is even</li></ul></div>
</div>`;
    await page.route(`**${OPEN}`, async (route) => {
      const response = await route.fetch();
      const html = (await response.text()).replace(/(<div class="paper-timer"[\s\S]*?<\/div>)[\s\S]*?(<div class="paper-check")/, `$1\n${written}\n$2`);
      await route.fulfill({ response, body: html.replace('data-paper-style="mc"', 'data-paper-style="long"') });
    });
    await page.goto(OPEN);
    const q = page.locator('.q');
    await expect(q).toHaveCount(1);
    await expect(q.locator('.paper-q-status')).toBeHidden();
    await expect(q.locator('.paper-on-paper')).toBeVisible();
    await expect(q.locator('.solution')).toBeHidden();
    await page.getByRole('button', { name: 'Check my paper' }).click();
    await expect(q.locator('.solution')).toBeVisible();
    const boxes = q.getByRole('checkbox');
    await expect(boxes).toHaveCount(2);
    await boxes.first().check();
    await expect(q.locator('.mark-total')).toHaveText('Marks: 1 of 2.');
    await expect(page.locator('.paper-summary')).toContainText('Marks so far: 1 of 2.');
    await expect(q.locator('.paper-q-status')).toHaveText('Mark it');
    expect(await violations(page)).toEqual([]);
  });

  test(`${OPEN}: on a paper with both kinds of question, the summary says the score and the marks are counted separately`, async ({ page }) => {
    const written = `<div class="q" data-qid="paper-sample-4" data-type="show" data-marks="1">
  <p class="qtext">Show that 91 is not prime.</p>
  <div class="solution"><p><b>Habit:</b> test small cases.</p><ul class="markscheme"><li>B1 91 = 7 &times; 13</li></ul></div>
</div>`;
    await page.route(`**${OPEN}`, async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, body: (await response.text()).replace('<div class="paper-check"', `${written}\n<div class="paper-check"`) });
    });
    await page.goto(OPEN);
    await expect(page.locator('.q')).toHaveCount(open.questions + 1);
    const check = page.getByRole('button', { name: 'Check my paper' });
    await check.click();
    await check.click();
    const summary = page.locator('.paper-summary');
    await expect(summary).toContainText('counted separately');
    await expect(summary.getByRole('link').last()).toHaveText(`${open.questions + 1} mark it`);
  });

  test(`${OPEN_FULL}: at 320 by 256 the bar never covers the focused answer, and at 375px it never covers a question's first line`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 256 });
    await page.goto(OPEN_FULL);
    // Scrolling lands at once, so every position below is a final one.
    await page.addStyleTag({ content: 'html{scroll-behavior:auto !important;}' });
    await page.getByRole('button', { name: /^Start the/ }).click();
    const bar = page.locator('.paper-timer-bar');
    const barBottom = async () => { const box = (await bar.boundingBox())!; return box.y + box.height; };
    const firstRadios = [0, 1, 2, 3, 4].map((i) => page.locator('.q').first().getByRole('radio').nth(i));
    const eachQuestion = [0, 1, 2, 3, 4].map((i) => page.locator('.q').nth(i).getByRole('radio').first());
    for (const radio of [...firstRadios, ...eachQuestion]) {
      // From further down the page, so the answer comes into view from under the bar.
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await radio.focus();
      const box = (await radio.boundingBox())!;
      expect(box.y).toBeGreaterThanOrEqual(await barBottom());
      expect(box.y + box.height, 'on the screen').toBeLessThanOrEqual(256);
    }
    // Shift+Tab walks backwards up the page, the case where a sticky bar hides the focus.
    await page.locator('.q').nth(4).getByRole('radio').first().focus();
    for (let step = 0; step < 3; step += 1) {
      await page.keyboard.press('Shift+Tab');
      const top = await page.evaluate(() => document.activeElement!.getBoundingClientRect().top);
      expect(top).toBeGreaterThanOrEqual(await barBottom());
    }
    await page.setViewportSize({ width: 375, height: 667 });
    await page.getByRole('link', { name: 'Go to question 3', exact: true }).click();
    await expect.poll(async () => (await page.locator('#question-3 > .qtext').first().boundingBox())!.y).toBeLessThan(200);
    expect((await page.locator('#question-3 > .qtext').first().boundingBox())!.y).toBeGreaterThanOrEqual(await barBottom());
  });

  test(`${OPEN}: checking the paper takes the bar and the timer box away and leaves no "Timer started"`, async ({ page }) => {
    await page.goto(OPEN);
    await page.getByRole('button', { name: /^Start the/ }).click();
    await expect(page.getByRole('timer')).toHaveText(new RegExp(`^\\d+:\\d\\d left of ${open.minutes} min$`));
    const check = page.getByRole('button', { name: 'Check my paper' });
    await check.click();
    await check.click();
    await expect(page.locator('.paper-summary')).toContainText('You scored');
    for (let visit = 0; visit < 2; visit += 1) {
      await expect(page.locator('.paper-timer-bar')).toBeHidden();
      await expect(page.locator('.paper-timer')).toBeHidden();
      await expect(page.locator('.paper-strip')).toBeHidden();
      await expect(page.locator('.paper-timer-status')).toHaveText('');
      await page.reload();
    }
  });

  test(`${OPEN}: when the time runs out with the focus on Pause, the focus stays in the bar and the page does not move; anywhere else the focus stays put`, async ({ page }) => {
    await page.clock.install();
    await page.goto(OPEN);
    await page.getByRole('button', { name: /^Start the/ }).click();
    await expect(page.getByRole('button', { name: 'Pause' })).toBeFocused();
    // Started by mouse, Pause keeps the focus while the student scrolls: the end of the time must not take them away.
    const question = page.locator('#question-3');
    await question.evaluate((node) => node.scrollIntoView({ block: 'start', behavior: 'instant' }));
    const scrolledTo = await page.evaluate(() => window.scrollY);
    await page.clock.runFor(open.minutes * 60_000 + 1000);
    await expect(page.getByRole('timer')).toHaveText('Time is up');
    await expect(page.locator('.paper-bar-words')).toBeFocused();
    await expect(page.locator('.paper-bar-words')).toBeInViewport();
    await expect(question).toBeInViewport();
    expect(await page.evaluate(() => window.scrollY)).toBe(scrolledTo);

    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'Clear the whole paper' }).click();
    await page.getByRole('button', { name: /^Start the/ }).click();
    const radio = page.locator('.q').nth(1).getByRole('radio').first();
    await radio.focus();
    await page.clock.runFor(open.minutes * 60_000 + 1000);
    await expect(page.getByRole('timer')).toHaveText('Time is up');
    await expect(radio).toBeFocused();
  });

  test(`${OPEN_FULL}: an answer can be cleared, and the whole paper cleared before checking, by keyboard; the count and the strip follow`, async ({ page }) => {
    await page.goto(OPEN_FULL);
    const progress = page.locator('.paper-progress');
    const total = openFull.questions;
    await expect(progress).toHaveText(`Answered 0 of ${total}`);
    // Silent as answers change: neither the count nor anything around it is a live region.
    expect(await progress.evaluate((node) => Boolean(node.closest('[aria-live], [role="status"]')))).toBe(false);
    const strip = page.getByRole('navigation', { name: 'Questions on this paper' });
    await expect(strip.getByRole('link')).toHaveCount(total);
    await expect(strip.getByRole('link', { name: 'Go to question 13', exact: true })).toHaveAttribute('href', '#question-13');

    const q = page.locator('.q').nth(1);
    const clear = q.getByRole('button', { name: 'Clear my answer to question 2' });
    await expect(clear).toBeHidden();
    await q.getByRole('radio').nth(2).focus();
    await page.keyboard.press('Space');
    await expect(progress).toHaveText(`Answered 1 of ${total}`);
    const answered = strip.getByRole('link', { name: 'Go to question 2, answered' });
    await expect(answered).toHaveClass(/is-answered/);
    expect(await violations(page), 'with an answer chosen').toEqual([]);
    await clear.focus();
    await page.keyboard.press('Enter');
    await expect(q.getByRole('radio', { checked: true })).toHaveCount(0);
    await expect(q.getByRole('radio').first()).toBeFocused();
    await expect(clear).toBeHidden();
    await expect(progress).toHaveText(`Answered 0 of ${total}`);
    await expect(answered).toHaveCount(0);
    await page.reload();
    await expect(q.getByRole('radio', { checked: true })).toHaveCount(0);

    // The whole paper: asks first.
    await q.getByRole('radio').nth(2).check();
    const reset = page.getByRole('button', { name: 'Clear the whole paper' });
    page.once('dialog', (dialog) => dialog.dismiss());
    await reset.click();
    await expect(progress).toHaveText(`Answered 1 of ${total}`);
    page.once('dialog', (dialog) => dialog.accept());
    await reset.focus();
    await page.keyboard.press('Enter');
    await expect(progress).toHaveText(`Answered 0 of ${total}`);
    await expect(page.getByRole('radio', { checked: true })).toHaveCount(0);
  });

  for (const [path, paper] of [[OPEN_FULL, openFull], [OPEN_LONG, openLong]] as const) {
    test(`${path}: the count and the question strip fit a 320px screen, with the timer running and paused`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(path);
      const bar = page.locator('.paper-timer-bar');
      const fits = async () => {
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
        expect(await bar.evaluate((node) => node.scrollWidth <= node.clientWidth), 'nothing spills out of the bar').toBe(true);
        expect((await bar.boundingBox())!.height, 'slim').toBeLessThanOrEqual(64);
      };
      await expect(page.locator('.paper-strip a')).toHaveCount(paper.questions);
      await fits();
      await page.getByRole('button', { name: /^Start the/ }).click();
      await fits();
      expect(await violations(page)).toEqual([]);
      // Paused within the first second, too, the button says Carry on, not Start.
      await page.getByRole('button', { name: 'Pause' }).click();
      await expect(bar.getByRole('button')).toHaveAccessibleName('Carry on with the timer');
      await fits();
      await page.locator('.q').last().evaluate((node) => node.scrollIntoView({ block: 'center' }));
      await expect(page.locator('.paper-progress')).toBeInViewport();
    });
  }

  test(`${OPEN_LONG}: a written answer is counted when the student says it is written, and the count can be undone`, async ({ page }) => {
    await page.goto(OPEN_LONG);
    const progress = page.locator('.paper-progress');
    const box = page.getByRole('checkbox', { name: 'I have written my answer to question 2' });
    await box.check();
    await expect(progress).toHaveText(`Answered 1 of ${openLong.questions}`);
    await page.reload();
    await expect(box).toBeChecked();
    await expect(page.getByRole('link', { name: 'Go to question 2, answered' })).toBeVisible();
    await box.uncheck();
    await expect(progress).toHaveText(`Answered 0 of ${openLong.questions}`);
  });

  test(`${OPEN_LONG}: a paper in parts names each part in the strip`, async ({ page }) => {
    // No exam-conditions paper is in parts yet, so two questions of this one are labelled as the build labels parts.
    await page.route(`**${OPEN_LONG}`, async (route) => {
      const response = await route.fetch();
      let part = 0;
      const html = (await response.text()).replace(/<div class="q"/g, (tag) => { part += 1; return part <= 2 ? `${tag} data-question="1" data-part="1(${'i'.repeat(part)})"` : tag; });
      await route.fulfill({ response, body: html });
    });
    await page.goto(OPEN_LONG);
    await expect(page.locator('.paper-strip a').nth(1)).toHaveText('1(ii)');
    await expect(page.getByRole('link', { name: 'Go to question 1(ii)', exact: true })).toHaveAttribute('href', '#question-2');
  });

  test(`${OPEN_LONG}: the summary counts the best four questions out of 80 and calls the rest extra practice`, async ({ page }) => {
    await page.goto(OPEN_LONG);
    await expect(page.locator('.hero .paper-facts')).toContainText('6 questions \u00b7 answer any 4');
    await page.getByRole('button', { name: 'Check my paper' }).click();
    const summary = page.locator('.paper-summary');
    await expect(summary).toContainText('Your best four count: 0 of 80.');
    const tick = (question: number, marks: number) => page.locator('.q').nth(question - 1).locator('.mark-box').evaluateAll((boxes, n) => boxes.slice(0, n).forEach((box) => (box as HTMLInputElement).click()), marks);
    await tick(1, 20);
    await expect(summary).toContainText('Your best four count: 20 of 80.');
    await expect(summary).not.toContainText('of 120');
    await expect(summary).not.toContainText('extra practice');
    for (const [question, marks] of [[2, 3], [3, 10], [4, 11], [5, 12]]) await tick(question, marks);
    await expect(summary).toContainText('Your best four count: 53 of 80.');
    await expect(summary).toContainText('Question 2 is extra practice: its marks (3) are not in that total.');
    await page.reload();
    await expect(summary).toContainText('Your best four count: 53 of 80.');
  });

  test(`${OPEN_FULL}: the options are described by the whole question: the statements and the question after them`, async ({ page }) => {
    await page.goto(OPEN_FULL);
    const q = page.locator('.q').nth(12);
    await expect(q.getByRole('group', { name: 'Your answer to question 13' })).toHaveAccessibleDescription(/three statements about a real number[\s\S]*if and only if[\s\S]*Which of these statements are true for every real number/);
  });

  test(`${OPEN}: printed, only the paper is left: no timer, bar, strip, buttons or reading options`, async ({ page }) => {
    await page.goto(OPEN);
    await page.getByRole('button', { name: /^Start the/ }).click();
    await page.locator('.q').first().getByRole('radio').first().check();
    await expect(page.locator('.read-tools')).toBeVisible();
    await page.emulateMedia({ media: 'print' });
    for (const gone of ['.paper-timer', '.paper-timer-bar', '.paper-strip', '.paper-check', '.read-tools']) await expect(page.locator(gone)).toBeHidden();
    await expect(page.locator('main').getByRole('button')).toHaveCount(0);
    await expect(page.locator('.q').first()).toBeVisible();
    await expect(page.locator('.paper-choice').first()).toBeVisible();
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test(`${OPEN}: a note says why the answers show`, async ({ page }) => {
      await page.goto(OPEN);
      await expect(page.locator('.paper-noscript')).toBeVisible();
      await expect(page.locator('.paper-noscript')).toContainText('needs JavaScript to hide');
      await expect(page.locator('.q .solution').first()).toBeVisible();
    });
  });

  test(`${OPEN}?review=1: the reviewer sees every option and solution, with no exam controls`, async ({ page }) => {
    await page.goto(`${OPEN}?review=1`);
    await expect(page.locator('.q ul.options').first()).toBeVisible();
    await expect(page.locator('.q .solution').first()).toBeVisible();
    await expect(page.getByRole('radio')).toHaveCount(0);
  });
});

test(`${GUIDED_LONG}: the clue comes before the mark scheme button, and opening the mark scheme finishes the part and puts the clue button away`, async ({ page }) => {
  await page.goto(GUIDED_LONG);
  const q = page.locator('.q').first();
  const clue = q.locator('.q-help > button');
  const reveal = q.getByRole('button', { name: 'I have written my answer: show me the mark scheme' });
  expect((await clue.boundingBox())!.y).toBeLessThan((await reveal.boundingBox())!.y);
  expect(await clue.evaluate((node, other) => Boolean(node.compareDocumentPosition(other!) & Node.DOCUMENT_POSITION_FOLLOWING), await reveal.elementHandle())).toBe(true);
  await clue.click();
  await reveal.click();
  await expect(q.locator('.solution')).toBeVisible();
  await expect(clue).toBeHidden();
  await expect(q.locator('.rungs li').first()).toBeVisible();
  await expect(page.locator('[data-topic-progress]')).toContainText(`You have finished 1 of ${guidedLong.questions} parts.`);
  await page.reload();
  await expect(page.locator('[data-topic-progress]')).toContainText(`You have finished 1 of ${guidedLong.questions} parts.`);
  // Asking for the last clue, then the answer, opens the mark scheme too.
  const second = page.locator('.q').nth(1);
  const help = second.locator('.q-help > button');
  while (!(await help.isDisabled())) await help.click();
  await expect(second.locator('.solution')).toBeVisible();
  await expect(second.getByRole('button', { name: /show me the mark scheme/ })).toBeDisabled();
  await expect(page.locator('[data-topic-progress]')).toContainText(`You have finished 2 of ${guidedLong.questions} parts.`);
});

test(`${GUIDED}: a right answer puts the clue button away; printed, no help or reading options are left`, async ({ page }) => {
  await page.goto(GUIDED);
  const [right] = await correctLetters(page);
  const q = page.locator('.q').first();
  await q.locator('.mc-option').nth('ABCDEFGH'.indexOf(right)).click();
  await expect(q.locator('.solution')).toBeVisible();
  await expect(q.locator('.q-help > button')).toBeHidden();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.read-tools')).toBeHidden();
  await expect(page.getByRole('button', { name: /clue/i })).toHaveCount(0);
});

/** WCAG contrast of two "rgb(r, g, b)" colours. */
function contrast(one: string, two: string) {
  const luminance = (colour: string) => colour.match(/\d+/g)!.slice(0, 3).map(Number).map((v) => v / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const [light, dark] = [luminance(one), luminance(two)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

test(`${GUIDED}: a link back into the course keeps a readable colour under the pointer (4.5:1), with a thicker underline`, async ({ page }) => {
  await page.goto(GUIDED);
  const [right] = await correctLetters(page);
  const q = page.locator('.q').first();
  await q.locator('.mc-option').nth('ABCDEFGH'.indexOf(right)).click();
  const link = q.locator('.solution a.see-course').first();
  await link.hover();
  const { colour, line } = await link.evaluate((node) => ({ colour: getComputedStyle(node).color, line: getComputedStyle(node).textDecorationThickness }));
  for (const background of ['rgb(255, 255, 255)', 'rgb(248, 245, 238)']) expect(contrast(colour, background)).toBeGreaterThanOrEqual(4.5);
  expect(line).toBe('3px');
});

test(`${BEYOND_BOOK_PATH}key/papers/: every paper has a noindex answer key that opens the paper`, async ({ page }) => {
  const sitemap = readFileSync(join(PUBLIC, 'sitemap.xml'), 'utf8');
  for (const paper of BEYOND_PAPER_DATA) {
    await page.goto(`${BEYOND_BOOK_PATH}key/papers/${paper.id}.html`);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.locator('.key-table > tbody > tr')).toHaveCount(paper.questions);
    await expect(page.getByRole('link', { name: 'Open the questions' })).toHaveAttribute('href', `../../papers/${paper.id}.html`);
    expect(sitemap).toContain(`<loc>https://mathscourses.uk${BEYOND_BOOK_PATH}papers/${paper.id}</loc>`);
  }
});

test.describe('an exam-conditions paper open in two tabs', () => {
  type Page = import('@playwright/test').Page;
  const STORE = 'mc-beyond-papers-v1';
  const savedAttempt = (page: Page, id: string) => page.evaluate(([key, paperId]) => JSON.parse(window.localStorage.getItem(key) ?? '{}')[paperId], [STORE, id] as const);
  const radio = (page: Page, question: number, option: number) => page.locator('.q').nth(question).getByRole('radio').nth(option);
  const press = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click();
  async function clearIn(tab: Page, name: string) {
    tab.once('dialog', (dialog) => dialog.accept());
    await press(tab, name);
    await expect(tab.locator('.paper-summary')).toContainText('The paper is clear.');
  }
  const CLEARED = { picks: {}, written: [], left: null, checked: false, marks: {}, timeUsed: null };

  test(`${OPEN}: "Clear the whole paper" in one tab stays cleared while the other tab's timer was running`, async ({ page, context }) => {
    await context.clock.install();
    await page.goto(OPEN);
    await radio(page, 0, 0).check();
    await press(page, `Start the ${open.minutes}-minute timer`);
    await context.clock.runFor(12_000);
    const otherTab = await context.newPage();
    await otherTab.goto(OPEN);
    await clearIn(otherTab, 'Clear the whole paper');

    await context.clock.runFor(30_000);
    await expect(page.locator('.paper-summary')).toHaveText('This paper was cleared in another tab.');
    await expect(page.locator('.paper-clock')).toBeHidden();
    await expect(page.getByRole('button', { name: `Start the ${open.minutes}-minute timer` })).toBeVisible();
    await expect(page.locator('.q input:checked')).toHaveCount(0);
    expect(await savedAttempt(page, open.id)).toMatchObject(CLEARED);
    // leaving the stale tab does not bring the old attempt back either
    await page.reload();
    await otherTab.reload();
    for (const tab of [page, otherTab]) await expect(tab.locator('.q input:checked')).toHaveCount(0);
    expect(await savedAttempt(page, open.id)).toMatchObject(CLEARED);
  });

  test(`${OPEN}: "Try the paper again" in one tab clears the results shown in the other, and they do not come back`, async ({ page, context }) => {
    await page.goto(OPEN);
    await radio(page, 0, 0).check();
    await press(page, 'Check my paper');
    await press(page, 'Check my paper');
    const otherTab = await context.newPage();
    await otherTab.goto(OPEN);
    await clearIn(otherTab, 'Try the paper again');

    await expect(page.locator('.paper-result:visible')).toHaveCount(0);
    await expect(page.locator('.q .solution').first()).toBeHidden();
    await radio(page, 1, 1).check();
    const saved = await savedAttempt(page, open.id);
    expect(saved).toMatchObject({ checked: false, timeUsed: null });
    expect(Object.values(saved.picks)).toEqual(['B']);
  });

  test(`${OPEN}: answers given in two tabs are all kept, and checking in one shows the same results in both`, async ({ page, context }) => {
    const otherTab = await context.newPage();
    await otherTab.goto(OPEN);
    await page.goto(OPEN);
    await radio(page, 0, 0).check();
    await radio(otherTab, 1, 1).check();
    await expect(radio(page, 1, 1)).toBeChecked();
    await expect(radio(otherTab, 0, 0)).toBeChecked();
    expect(Object.values((await savedAttempt(page, open.id)).picks)).toEqual(['A', 'B']);

    await press(otherTab, 'Check my paper');
    await press(otherTab, 'Check my paper');
    await expect(page.locator('.paper-summary')).toContainText('You scored');
    await expect(radio(page, 2, 0)).toBeDisabled();
    expect(await page.locator('.paper-summary').textContent()).toBe(await otherTab.locator('.paper-summary').textContent());
  });

  test(`${OPEN}: a tab that has not heard of a change still saves only what is done in it, on top of what is saved now`, async ({ page }) => {
    await page.goto(OPEN);
    await radio(page, 0, 0).check();
    // A write made by the page itself raises no storage event: the tab is as stale as one whose event is still on its way.
    await page.evaluate(([key, paperId]) => {
      const all = JSON.parse(window.localStorage.getItem(key) ?? '{}');
      all[paperId] = { picks: {}, written: [], left: null, checked: false, marks: {}, timeUsed: null, round: 1 };
      window.localStorage.setItem(key, JSON.stringify(all));
    }, [STORE, open.id] as const);
    await radio(page, 1, 1).check();
    expect(Object.values((await savedAttempt(page, open.id)).picks)).toEqual(['B']);
    await expect(radio(page, 0, 0)).not.toBeChecked();
  });

  test(`${OPEN}: a clock with more time left does not give back time another tab has used`, async ({ page, context }) => {
    await context.clock.install();
    await page.goto(OPEN);
    await press(page, `Start the ${open.minutes}-minute timer`);
    await context.clock.runFor(10_000);
    // Saved without a storage event, as if another tab had used nearly all of the time and this one had not heard yet.
    await page.evaluate(([key, paperId]) => {
      const all = JSON.parse(window.localStorage.getItem(key) ?? '{}');
      all[paperId].left = 100;
      window.localStorage.setItem(key, JSON.stringify(all));
    }, [STORE, open.id] as const);
    await context.clock.runFor(10_000);
    expect((await savedAttempt(page, open.id)).left).toBe(100);
    await press(page, 'Pause');
    expect((await savedAttempt(page, open.id)).left).toBe(100);
    await expect(page.locator('.paper-clock')).toContainText('1:40 left');
  });

  test(`${OPEN_LONG}: ticks and answers cleared in one tab do not come back when the other tab is used`, async ({ page, context }) => {
    await page.goto(OPEN_LONG);
    const written = (tab: Page, at: number) => tab.getByRole('checkbox', { name: /^I have written my answer/ }).nth(at);
    await written(page, 0).check();
    await press(page, 'Check my paper');
    await page.locator('.mark-box').nth(0).check();
    const otherTab = await context.newPage();
    await otherTab.goto(OPEN_LONG);
    await expect(otherTab.locator('.mark-box').nth(0)).toBeChecked();
    await otherTab.locator('.mark-box').nth(1).check();
    await expect(page.locator('.mark-box').nth(1)).toBeChecked();
    await expect(page.locator('.mark-total').first()).toContainText('Marks: 2 of');
    await clearIn(otherTab, 'Try the paper again');

    await expect(page.locator('.mark-box:visible')).toHaveCount(0);
    await expect(written(page, 0)).not.toBeChecked();
    await written(page, 1).check();
    const saved = await savedAttempt(page, openLong.id);
    expect(saved).toMatchObject({ marks: {}, checked: false });
    expect(saved.written).toHaveLength(1);
  });

  test(`${OPEN}: a clear the browser refuses to save stays cleared on this page, and is not blamed on another tab`, async ({ page }) => {
    await page.goto(OPEN);
    await radio(page, 0, 0).check();
    await page.evaluate(() => {
      const setItem = Storage.prototype.setItem;
      Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); };
      Object.assign(window, { allowSaving: () => { Storage.prototype.setItem = setItem; } });
    });
    await clearIn(page, 'Clear the whole paper');
    await radio(page, 1, 1).check();
    await expect(radio(page, 0, 0)).not.toBeChecked();
    await expect(page.locator('.paper-summary')).not.toContainText('another tab');
    await page.evaluate(() => (Reflect.get(window, 'allowSaving') as () => void)());
    await radio(page, 2, 0).check();
    expect(Object.values((await savedAttempt(page, open.id)).picks)).toEqual(['B', 'A']);
  });

  test(`${OPEN}: the warning about blank questions is given again after another tab changes the answers`, async ({ page, context }) => {
    await page.goto(OPEN);
    await radio(page, 0, 0).check();
    await press(page, 'Check my paper');
    await expect(page.locator('.paper-summary')).toContainText('You have not answered');
    const otherTab = await context.newPage();
    await otherTab.goto(OPEN);
    await otherTab.locator('.q').first().locator('.paper-clear').click();
    await expect(page.locator('.paper-summary')).toBeEmpty();
    await press(page, 'Check my paper');
    await expect(page.locator('.paper-summary')).toContainText('You have not answered');
  });

  test(`${OPEN}: checking or clearing in another tab does not drop the focus, and a clear is said aloud`, async ({ page, context }) => {
    await page.goto(OPEN);
    await radio(page, 0, 0).check();
    await radio(page, 0, 0).focus();
    const otherTab = await context.newPage();
    await otherTab.goto(OPEN);
    await press(otherTab, 'Check my paper');
    await press(otherTab, 'Check my paper');
    await expect(page.locator('.paper-summary')).toBeFocused();
    await page.locator('.paper-summary a').first().focus();
    await clearIn(otherTab, 'Try the paper again');
    await expect(page.locator('.paper-summary')).toBeFocused();
    await expect(page.getByRole('status').filter({ hasText: 'This paper was cleared in another tab.' })).toBeVisible();
    // and it is written where it can be seen, by the timer, until the student does something
    const note = page.locator('[data-paper-timer] .paper-elsewhere');
    await expect(note).toHaveText('This paper was cleared in another tab.');
    expect((await note.boundingBox())?.width).toBeGreaterThan(100); // not the 1px box that only a screen reader reads
    await radio(page, 0, 0).check();
    await expect(note).toBeEmpty();
    await expect(page.locator('main > [role="status"].sr-only')).toBeEmpty();
  });

  test(`${OPEN}: when another tab's clock runs out and takes "Carry on" away, the focus goes to the count of answers, not an empty box`, async ({ page, context }) => {
    await context.clock.install();
    await page.goto(OPEN);
    await press(page, `Start the ${open.minutes}-minute timer`);
    await context.clock.runFor(2_000);
    await press(page, 'Pause');
    const carryOn = page.getByRole('button', { name: 'Carry on with the timer' });
    await expect(carryOn).toBeFocused();
    const otherTab = await context.newPage();
    await otherTab.goto(OPEN);
    await press(otherTab, 'Carry on with the timer');
    await context.clock.runFor(open.minutes * 60_000);
    await expect(carryOn).toBeHidden();
    await expect(page.locator('.paper-bar-words')).toBeFocused();
  });

  test(`${OPEN}: when another tab removes the blank-questions warning, the focus on its link goes to the count of answers`, async ({ page, context }) => {
    await page.goto(OPEN);
    await radio(page, 0, 0).check();
    await press(page, 'Check my paper');
    await page.locator('.paper-summary a').first().focus();
    const otherTab = await context.newPage();
    await otherTab.goto(OPEN);
    await radio(otherTab, 1, 0).check();
    await expect(page.locator('.paper-summary')).toBeEmpty();
    await expect(page.locator('.paper-bar-words')).toBeFocused();
  });

  test(`${OPEN}: when another tab empties the blank-questions warning, the focus does not stay on the empty box`, async ({ page, context }) => {
    await page.goto(OPEN);
    await radio(page, 0, 0).check();
    await press(page, 'Check my paper');
    await expect(page.locator('.paper-summary')).toBeFocused();
    const otherTab = await context.newPage();
    await otherTab.goto(OPEN);
    await radio(otherTab, 1, 0).check();
    await expect(page.locator('.paper-summary')).toBeEmpty();
    await expect(page.locator('.paper-bar-words')).toBeFocused();
  });

  test(`${OPEN}: a clear made in another tab is said by a live region that was on the page, showing, while the results were`, async ({ page, context }) => {
    await page.goto(OPEN);
    await press(page, 'Check my paper');
    await press(page, 'Check my paper');
    const announcer = await page.locator('main > [role="status"].sr-only').elementHandle();
    if (!announcer) throw new Error('no announcer on the page');
    expect(await announcer.evaluate((node) => ({ words: node.textContent, isHidden: node.closest('[hidden]') !== null }))).toEqual({ words: '', isHidden: false });
    const otherTab = await context.newPage();
    await otherTab.goto(OPEN);
    await clearIn(otherTab, 'Try the paper again');
    await expect.poll(() => announcer.evaluate((node) => node.textContent)).toBe('This paper was cleared in another tab.');
    expect(await announcer.evaluate((node) => node.isConnected)).toBe(true);
  });
});
