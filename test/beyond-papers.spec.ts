import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { violations } from './support/axe-violations';
import { BEYOND_BOOK_PATH, BEYOND_PAPER_DATA } from './support/beyond-pages';

// The Beyond A-level sample practice papers (src/book/beyond/papers.mjs; docs/beyond-papers-authoring.md) in a browser:
// a guided paper (clues that link back into the course, feedback at once) and an exam-conditions paper (no clues, no
// feedback until "Check my paper", an optional timer kept on the device). The rules each paper's source keeps, and each
// paper's maths, are checked in test-unit/beyond-papers.test.mjs and test-unit/beyond-paper-<id>.test.mjs.
const guided = BEYOND_PAPER_DATA.find((paper) => paper.kind === 'guided' && paper.style === 'mc');
const open = BEYOND_PAPER_DATA.find((paper) => paper.kind === 'open' && paper.style === 'mc');
if (!guided || !open) throw new Error('beyond-papers.spec: needs a guided and an exam-conditions multiple-choice paper');
const GUIDED = `${BEYOND_BOOK_PATH}papers/${guided.id}.html`;
const OPEN = `${BEYOND_BOOK_PATH}papers/${open.id}.html`;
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
    await expect(page.locator('[data-topic-progress]')).toContainText(`You have finished 0 of ${chooseFrom.questions} parts. You only need to answer ${answer} of the ${from} questions.`);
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
    const described = await qs.nth(0).locator('fieldset').getAttribute('aria-describedby');
    await expect(qs.nth(0).locator(`.qtext#${described}`)).toHaveCount(1);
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
    await expect(clock).toHaveText(`Time left: ${open.minutes - 2}:59`);
    expect(await clock.evaluate((node) => getComputedStyle(node).animationName)).toBe('none');

    const pause = page.getByRole('button', { name: 'Pause' });
    await expect(pause).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('.paper-timer-status')).toContainText('Paused');
    await page.clock.runFor(30_000);
    await expect(clock).toHaveText(`Time left: ${open.minutes - 2}:59`);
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
    await expect(bar).toBeHidden();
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

  test(`${OPEN}?review=1: the reviewer sees every option and solution, with no exam controls`, async ({ page }) => {
    await page.goto(`${OPEN}?review=1`);
    await expect(page.locator('.q ul.options').first()).toBeVisible();
    await expect(page.locator('.q .solution').first()).toBeVisible();
    await expect(page.getByRole('radio')).toHaveCount(0);
  });
});

test(`${BEYOND_BOOK_PATH}key/papers/: every paper has a noindex answer key that opens the paper`, async ({ page }) => {
  const sitemap = readFileSync(join(PUBLIC, 'sitemap.xml'), 'utf8');
  for (const paper of BEYOND_PAPER_DATA) {
    await page.goto(`${BEYOND_BOOK_PATH}key/papers/${paper.id}.html`);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.locator('.key-table tbody tr')).toHaveCount(paper.questions);
    await expect(page.getByRole('link', { name: 'Open the questions' })).toHaveAttribute('href', `../../papers/${paper.id}.html`);
    expect(sitemap).toContain(`https://mathscourses.uk${BEYOND_BOOK_PATH}papers/${paper.id}.html`);
  }
});
