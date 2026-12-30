// A reload, or leaving a page and coming back, shows each question as it was left on this device: the option chosen, right or not
// yet and its message, the clues opened, the mark scheme opened and the marks ticked (public/js/book-answer-state.mjs). What a
// student types is never saved. The page itself stays still and silent while it does this.
import type { Locator, Page } from '@playwright/test';
import { violations } from './support/axe-violations';
import { test, expect } from './support/fixtures';

const TOPIC_PAGES = [
  { path: '/courses/gcse/ratio.html', store: 'mc-gcse-v1' },
  { path: '/courses/ks2/y6-equations.html', store: 'mc-ks2-v1' },
  { path: '/courses/ks3/y7-coordinates.html', store: 'mc-ks3-v1' },
  { path: '/courses/a-level/inequalities.html', store: 'mc-a-level-v1' },
  { path: '/courses/beyond/habit-small-cases.html', store: 'mc-beyond-v1' },
];
const WRONG_ANSWER = '987654321';

const typedQuestions = (page: Page) => page.locator('.q[data-answers]:not([data-order]):not([data-mode="matrix"])');
const questionById = (page: Page, id: string) => page.locator(`.q[data-qid="${id}"]`);
const idOf = async (question: Locator) => (await question.getAttribute('data-qid')) ?? '';
const savedText = (page: Page, store: string) => page.evaluate((key) => window.localStorage.getItem(key) ?? '', store);

async function typeAnswer(question: Locator, answer: string) {
  await question.locator('.q-input').fill(answer);
  await question.locator('.q-form .btn-check').click();
}
async function typeRightAnswer(question: Locator) {
  await typeAnswer(question, ((await question.getAttribute('data-answers')) ?? '').split(';')[0]);
  await expect(question).toHaveClass(/q-correct/);
}

/** The letters (in the written order) of the right option and of one wrong option, read from the page's own source. */
async function optionLetters(page: Page, id: string) {
  const isRight = await page.evaluate(async (questionId) => {
    const source = new DOMParser().parseFromString(await (await fetch(window.location.href)).text(), 'text/html');
    return [...source.querySelectorAll(`.q[data-qid="${questionId}"] ul.options > li`)].map((li) => li.hasAttribute('data-correct'));
  }, id);
  const letterAt = (at: number) => String.fromCharCode(65 + at);
  return { right: letterAt(isRight.indexOf(true)), wrong: letterAt(isRight.lastIndexOf(false)) };
}

/** Notes anything that would disturb a reader while the page opens: focus moved, a scroll asked for, a sound, speech, or a reward. */
async function watchForDisturbance(page: Page) {
  await page.addInitScript(() => {
    const noted: string[] = [];
    Object.assign(window, { disturbances: noted });
    const note = (target: object, method: string) => {
      const original = Reflect.get(target, method);
      if (typeof original !== 'function') return;
      Reflect.set(target, method, function noteAndCall(this: unknown, ...args: unknown[]) { noted.push(method); return Reflect.apply(original, this, args); });
    };
    note(HTMLElement.prototype, 'focus');
    note(Element.prototype, 'scrollIntoView');
    note(window, 'scrollTo');
    note(HTMLMediaElement.prototype, 'play');
    note(window.speechSynthesis, 'speak');
    document.addEventListener('mc-solved', () => noted.push('mc-solved'), true);
  });
}
const disturbances = (page: Page) => page.evaluate(() => Reflect.get(window, 'disturbances') as string[]);

for (const { path, store } of TOPIC_PAGES) {
  test(`${path} shows right and wrong answers and opened clues after a reload, and never saves what was typed`, async ({ page }) => {
    await watchForDisturbance(page);
    await page.goto(path);
    const ids = { right: await idOf(typedQuestions(page).nth(0)), wrong: await idOf(typedQuestions(page).nth(1)), clue: await idOf(typedQuestions(page).nth(2)) };
    await typeRightAnswer(questionById(page, ids.right));
    await typeAnswer(questionById(page, ids.wrong), WRONG_ANSWER);
    await expect(questionById(page, ids.wrong).locator('.q-feedback')).toHaveClass(/oops/);
    await questionById(page, ids.clue).locator('.btn-stuck').click();
    const clueText = await questionById(page, ids.clue).locator('.rungs').textContent();
    const progressText = await page.locator('[data-topic-progress]').textContent();
    const saved = await savedText(page, store);
    expect(saved, 'the right store is being read').toContain(ids.wrong);
    expect(saved).not.toContain(WRONG_ANSWER);

    await page.reload();
    const right = questionById(page, ids.right);
    await expect(right).toHaveClass(/q-correct/);
    await expect(right.locator('.q-feedback.ok')).toContainText('You got this one right.');
    await expect(right.locator('.solution')).toBeVisible();
    await expect(right.locator('.q-form')).toBeHidden();
    await expect(right.locator('.q-form, .ks2-pad-toggle').filter({ visible: true })).toHaveCount(0);
    const wrong = questionById(page, ids.wrong);
    await expect(wrong).not.toHaveClass(/q-correct/);
    await expect(wrong.locator('.q-feedback.oops')).toContainText('not right yet');
    await expect(wrong.locator('.q-input')).toHaveValue('');
    await expect(questionById(page, ids.clue).locator('.rungs')).toHaveText(clueText ?? '');
    await expect(questionById(page, ids.clue).locator('.btn-stuck')).toHaveText(/Another clue|Show me the answer|No more hints/);
    await expect(page.locator('[data-topic-progress]')).toHaveText(progressText ?? '');
    expect(await disturbances(page)).toEqual([]);
    expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('BODY');
    expect(await violations(page)).toEqual([]);

    // a question left wrong can still be answered
    await typeRightAnswer(questionById(page, ids.wrong));

    // a new visit starts at the top of the page (a reload keeps the browser's own place)
    await page.goto('/courses/index.html');
    await page.goto(path);
    await expect(right).toHaveClass(/q-correct/);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test(`${path} shows the options tried in a multiple-choice question after a reload, however they are shuffled`, async ({ page }) => {
    await page.goto(path);
    const id = await idOf(page.locator('.q[data-type="mc"]').first());
    const question = questionById(page, id);
    const { right, wrong } = await optionLetters(page, id);
    await question.locator(`.mc-option[data-letter="${wrong}"]`).click();
    await expect(question.locator('.q-feedback.oops')).not.toBeEmpty();
    const message = await question.locator('.q-feedback').textContent() ?? '';

    await page.reload();
    await expect(question.locator('.mc-option.is-wrong')).toHaveCount(1);
    await expect(question.locator('.mc-option.is-wrong')).toHaveAttribute('data-letter', wrong);
    await expect(question.locator('.mc-option.is-right')).toHaveCount(0);
    await expect(question.locator('.q-feedback.oops')).toHaveText(message);

    await question.locator(`.mc-option[data-letter="${right}"]`).click();
    await expect(question).toHaveClass(/q-correct/);
    await page.reload();
    await expect(question).toHaveClass(/q-correct/);
    await expect(question.locator('.mc-option.is-right')).toHaveAttribute('data-letter', right);
    await expect(question.locator('.mc-option.is-wrong')).toHaveAttribute('data-letter', wrong);
    await expect(question.locator('.solution')).toBeVisible();
  });
}

const savedRecord = async (page: Page, store: string, id: string) => JSON.parse(await savedText(page, store)).view[id];

for (const { path, store } of TOPIC_PAGES) {
  test(`${path} saves the outcome of a typed answer and nothing else: two different wrong answers leave the same record`, async ({ page }) => {
    // a typed question that has its own message for a common slip, and that slip
    await page.goto(path);
    const { id, slip } = await page.evaluate(async () => {
      const source = new DOMParser().parseFromString(await (await fetch(window.location.href)).text(), 'text/html');
      for (const question of source.querySelectorAll<HTMLElement>('.q[data-qid][data-answers]:not([data-order]):not([data-mode="matrix"])')) {
        const slipAnswer = question.querySelector<HTMLElement>('ul.wrong > li[data-if]')?.dataset.if?.split(';')[0].trim();
        if (slipAnswer) return { id: question.dataset.qid ?? '', slip: slipAnswer };
      }
      return { id: '', slip: '' };
    });
    expect(slip).not.toBe('');
    const question = questionById(page, id);

    const records: unknown[] = [];
    const messages: (string | null)[] = [];
    for (const wrongAnswer of [slip, WRONG_ANSWER]) {
      await typeAnswer(question, wrongAnswer);
      await expect(question.locator('.q-feedback')).toHaveClass(/oops/);
      messages.push(await question.locator('.q-feedback').textContent());
      records.push(await savedRecord(page, store, id));
      await page.reload();
      await expect(question.locator('.q-feedback.oops')).toHaveText('Your last answer was not right yet. Have another go.');
      // Each wrong answer is a first try: a second try on KS2 opens a clue, which is saved, and would hide what is compared here.
      page.once('dialog', (dialog) => dialog.accept());
      await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'Start this page again' }).click()]);
    }
    expect(messages[0], 'the slip has a message of its own').not.toBe(messages[1]);
    expect(records[0]).toEqual({ f: expect.any(String), a: 'w' });
    expect(records[1]).toEqual(records[0]);

    await typeRightAnswer(question);
    expect(await savedRecord(page, store, id)).toEqual({ f: expect.any(String), a: 'r' });
  });
}

const GCSE_TOPIC = '/courses/gcse/ratio.html';

test(`${GCSE_TOPIC} shows its answers again when the student follows a link and presses Back`, async ({ page }) => {
  await page.goto(GCSE_TOPIC);
  const question = typedQuestions(page).first();
  await typeRightAnswer(question);
  await page.goto('/courses/gcse/index.html');
  await page.goBack();
  await expect(question).toHaveClass(/q-correct/);
});

test(`${GCSE_TOPIC} "I'm ready to try again" really resets: after a reload the question is fresh, and its clues are still open`, async ({ page }) => {
  await page.goto(GCSE_TOPIC);
  const question = questionById(page, await idOf(typedQuestions(page).first()));
  await typeRightAnswer(question);
  const tryAgain = question.getByRole('button', { name: "I'm ready to try again" });
  for (let clue = 0; clue < 8 && !await tryAgain.isVisible(); clue += 1) await question.locator('.btn-stuck').click();
  const clueCount = await question.locator('.rungs > li').count();

  // the same button on the page as it comes back: the answer box returns, empty and ready
  await page.reload();
  await expect(question.locator('.rungs > li')).toHaveCount(clueCount);
  await expect(question.locator('.q-form')).toBeHidden();
  await tryAgain.click();
  await expect(question).not.toHaveClass(/q-correct/);
  await expect(question.locator('.q-input')).toBeFocused();
  await expect(question.locator('.q-input')).toBeEditable();

  await page.reload();
  await expect(question).not.toHaveClass(/q-correct/);
  await expect(question.locator('.q-feedback')).toBeEmpty();
  await expect(question.locator('.solution')).toBeHidden();
  await expect(question.locator('.q-form')).toBeVisible();
  await expect(question.locator('.rungs > li')).toHaveCount(clueCount);
  await typeRightAnswer(question);
});

test(`${GCSE_TOPIC} "Start this page again" clears what the page shows, on this page only, and keeps the finished count`, async ({ page }) => {
  await page.goto('/courses/gcse/percentage-change.html');
  await typeRightAnswer(typedQuestions(page).first());
  await page.goto(GCSE_TOPIC);
  const startAgain = page.getByRole('button', { name: 'Start this page again' });
  await expect(startAgain).toHaveCount(0); // nothing to clear yet
  await typeRightAnswer(typedQuestions(page).first());
  await page.reload();
  await expect(page.locator('.q-correct')).toHaveCount(1);

  page.once('dialog', (dialog) => dialog.dismiss());
  await startAgain.click();
  await expect(page.locator('.q-correct')).toHaveCount(1);
  await typeRightAnswer(typedQuestions(page).nth(1)); // answered on this visit: cleared with the rest
  const progressText = await page.locator('[data-topic-progress]').textContent();
  page.once('dialog', (dialog) => dialog.accept());
  await startAgain.click();
  await expect(page.locator('.q-correct')).toHaveCount(0);
  await expect(startAgain).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.q-correct')).toHaveCount(0);
  await expect(page.locator('[data-topic-progress]')).toHaveText(progressText ?? '');
  await page.goto('/courses/gcse/percentage-change.html');
  await expect(page.locator('.q-correct')).toHaveCount(1);
});

test('/courses/gcse/index.html "Clear my ticks" clears the answers shown on the topic pages too', async ({ page }) => {
  await page.goto(GCSE_TOPIC);
  await typeRightAnswer(typedQuestions(page).first());
  await page.goto('/courses/gcse/index.html');
  page.once('dialog', (dialog) => dialog.accept());
  await Promise.all([page.waitForEvent('load'), page.locator('[data-reset-progress]').click()]);
  await page.goto(GCSE_TOPIC);
  await expect(page.locator('.q-correct, .q-was-done')).toHaveCount(0);
});

test(`${GCSE_TOPIC} and another topic open in two tabs keep both their answers, whichever was answered last`, async ({ page, context }) => {
  const otherTab = await context.newPage();
  await page.goto(GCSE_TOPIC);
  await otherTab.goto('/courses/gcse/percentage-change.html');
  const answered: { tab: Page; id: string }[] = [];
  for (const at of [0, 1]) {
    for (const tab of [page, otherTab]) {
      const question = typedQuestions(tab).filter({ visible: true }).nth(at);
      await typeRightAnswer(question);
      answered.push({ tab, id: await idOf(question) });
    }
  }
  const saved = JSON.parse(await savedText(page, 'mc-gcse-v1'));
  const answeredIds = answered.map(({ id }) => id).sort();
  expect(Object.keys(saved.done).sort()).toEqual(answeredIds);
  expect(Object.keys(saved.view).sort()).toEqual(answeredIds);
  await page.reload();
  await otherTab.reload();
  for (const { tab, id } of answered) await expect(questionById(tab, id)).toHaveClass(/q-correct/);
});

test('/courses/gcse/index.html "Clear my ticks" stays cleared when a topic page left open in another tab is answered next', async ({ page, context }) => {
  await page.goto(GCSE_TOPIC);
  await typeRightAnswer(typedQuestions(page).nth(0));
  const hubTab = await context.newPage();
  await hubTab.goto('/courses/gcse/index.html');
  hubTab.once('dialog', (dialog) => dialog.accept());
  await Promise.all([hubTab.waitForEvent('load'), hubTab.locator('[data-reset-progress]').click()]);
  await page.bringToFront();
  const answeredNext = typedQuestions(page).nth(1);
  await typeRightAnswer(answeredNext);
  const saved = JSON.parse(await savedText(page, 'mc-gcse-v1'));
  expect(Object.keys(saved.done)).toEqual([await idOf(answeredNext)]);
  expect(Object.keys(saved.view)).toEqual([await idOf(answeredNext)]);
});

/** Makes the browser refuse every save, as it does when its storage is full, until allowSaves is called. */
const refuseSaves = (page: Page) => page.evaluate(() => {
  const setItem = Storage.prototype.setItem;
  Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); };
  Object.assign(window, { allowSaving: () => { Storage.prototype.setItem = setItem; } });
});
const allowSaves = (page: Page) => page.evaluate(() => (Reflect.get(window, 'allowSaving') as () => void)());

/** Everything saved for the GCSE course. */
const savedProgress = async (page: Page) => JSON.parse(await savedText(page, 'mc-gcse-v1'));

test(`${GCSE_TOPIC} open twice: what "Start this page again" clears in one tab does not come back from the other`, async ({ page, context }) => {
  await page.goto(GCSE_TOPIC);
  const ids = { right: await idOf(typedQuestions(page).nth(0)), wrong: await idOf(typedQuestions(page).nth(1)), choice: await idOf(page.locator('.q[data-type="mc"]').first()) };
  const wrongLetters = await page.locator(`.q[data-qid="${ids.choice}"]`).evaluate(async (node) => {
    const source = new DOMParser().parseFromString(await (await fetch(window.location.href)).text(), 'text/html');
    const options = [...source.querySelectorAll(`.q[data-qid="${(node as HTMLElement).dataset.qid}"] ul.options > li`)];
    return options.flatMap((li, at) => (li.hasAttribute('data-correct') ? [] : [String.fromCharCode(65 + at)]));
  });
  const choose = (letter: string) => questionById(page, ids.choice).locator(`.mc-option[data-letter="${letter}"]`).click();
  await typeRightAnswer(questionById(page, ids.right));
  await typeAnswer(questionById(page, ids.wrong), WRONG_ANSWER);
  await choose(wrongLetters[0]);

  const otherTab = await context.newPage();
  await otherTab.goto(GCSE_TOPIC);
  otherTab.once('dialog', (dialog) => dialog.accept());
  await Promise.all([otherTab.waitForEvent('load'), otherTab.getByRole('button', { name: 'Start this page again' }).click()]);
  expect((await savedProgress(otherTab)).view).toEqual({});

  // this tab still shows the old answers: each thing done here now saves itself and nothing older
  await page.bringToFront();
  for (const id of [ids.right, ids.wrong]) await questionById(page, id).locator('.btn-stuck').click();
  await choose(wrongLetters[1]);
  const { view } = await savedProgress(page);
  expect(view[ids.right]).toEqual({ f: expect.any(String), c: 1 });
  expect(view[ids.wrong]).toEqual({ f: expect.any(String), c: 1 });
  expect(view[ids.choice]).toEqual({ f: expect.any(String), a: 'w', o: [wrongLetters[1].charCodeAt(0) - 65] });
  await page.reload();
  await expect(questionById(page, ids.right)).not.toHaveClass(/q-correct/);
  await expect(questionById(page, ids.wrong).locator('.q-feedback')).toBeEmpty();
  await expect(questionById(page, ids.choice).locator('.mc-option.is-wrong')).toHaveCount(1);
});

test(`${GCSE_TOPIC} open twice: a clue opened in one tab keeps the right answer given in the other`, async ({ page, context }) => {
  const otherTab = await context.newPage();
  await otherTab.goto(GCSE_TOPIC);
  await page.goto(GCSE_TOPIC);
  const id = await idOf(typedQuestions(page).first());
  await typeRightAnswer(questionById(page, id));
  await questionById(otherTab, id).locator('.btn-stuck').click();
  expect((await savedProgress(page)).view[id]).toEqual({ f: expect.any(String), a: 'r', c: 1 });
});

test('/courses/gcse/index.html "Clear my ticks" stays cleared when a topic page left open opens a clue and ticks a box', async ({ page, context }) => {
  await page.goto(GCSE_TOPIC);
  const question = typedQuestions(page).first();
  const checklist = page.locator('[data-checklist] input');
  await typeRightAnswer(question);
  await checklist.nth(0).check();
  const hubTab = await context.newPage();
  await hubTab.goto('/courses/gcse/index.html');
  hubTab.once('dialog', (dialog) => dialog.accept());
  await Promise.all([hubTab.waitForEvent('load'), hubTab.locator('[data-reset-progress]').click()]);

  await page.bringToFront();
  await question.locator('.btn-stuck').click();
  await checklist.nth(1).check();
  const saved = await savedProgress(page);
  expect(saved.view).toEqual({ [await idOf(question)]: { f: expect.any(String), c: 1 } });
  expect(saved.done).toEqual({});
  expect(saved.rq).toEqual({});
  const [ticks] = Object.values(saved.ticks) as boolean[][];
  expect(ticks.flatMap((isTicked, at) => (isTicked ? [at] : []))).toEqual([1]);
});

test(`${GCSE_TOPIC} a save the browser refuses is made with the next one, and never overwrites what another tab saved since`, async ({ page, context }) => {
  await page.goto(GCSE_TOPIC);
  const mine = [await idOf(typedQuestions(page).nth(0)), await idOf(typedQuestions(page).nth(1))];
  await refuseSaves(page);
  await typeRightAnswer(questionById(page, mine[0]));
  expect(await savedText(page, 'mc-gcse-v1')).toBe('');
  await allowSaves(page);

  const otherTab = await context.newPage();
  await otherTab.goto('/courses/gcse/percentage-change.html');
  const otherQuestion = typedQuestions(otherTab).filter({ visible: true }).first();
  await typeRightAnswer(otherQuestion);

  await page.bringToFront();
  await typeRightAnswer(questionById(page, mine[1]));
  const everyAnswer = [...mine, await idOf(otherQuestion)].sort();
  const saved = await savedProgress(page);
  expect(Object.keys(saved.done).sort()).toEqual(everyAnswer);
  expect(Object.keys(saved.view).sort()).toEqual(everyAnswer);
});

test(`${GCSE_TOPIC} an answer the browser refused to save does not come back once the progress is cleared in another tab`, async ({ page, context }) => {
  await page.goto(GCSE_TOPIC);
  await typeRightAnswer(typedQuestions(page).nth(0));
  await refuseSaves(page);
  await typeRightAnswer(typedQuestions(page).nth(1));
  await allowSaves(page);
  const hubTab = await context.newPage();
  await hubTab.goto('/courses/gcse/index.html');
  hubTab.once('dialog', (dialog) => dialog.accept());
  await Promise.all([hubTab.waitForEvent('load'), hubTab.locator('[data-reset-progress]').click()]);
  await page.bringToFront();
  const answeredNext = typedQuestions(page).nth(2);
  await typeRightAnswer(answeredNext);
  expect(Object.keys((await savedProgress(page)).done)).toEqual([await idOf(answeredNext)]);
});

test('/teachers.html names the buttons that clear a shared device, and each is on the page it says', async ({ page }) => {
  await page.goto('/teachers.html');
  const text = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
  const buttons = ['Start this page again', 'Clear the whole paper', 'Try the paper again', 'Delete this note', 'Clear my ticks on this device'];
  for (const name of buttons) expect(text).toContain(name);

  // "Start this page again" is checked above; the note stays when it is pressed, and has its own button
  await page.goto(GCSE_TOPIC);
  await typeRightAnswer(typedQuestions(page).first());
  await page.locator('.explain-notes summary').click();
  await page.locator('.explain-text').fill('Share in equal parts');
  await expect(page.locator('.explain-status')).toHaveText('Saved in this browser.');
  await page.reload();
  page.once('dialog', (dialog) => dialog.accept());
  await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'Start this page again' }).click()]);
  await expect(page.locator('.explain-text')).toHaveValue('Share in equal parts');
  await page.getByRole('button', { name: 'Delete this note' }).click();
  await page.reload();
  await expect(page.locator('.explain-text')).toHaveValue('');

  await page.goto('/courses/gcse/index.html');
  await expect(page.getByRole('button', { name: 'Clear my ticks on this device' })).toBeVisible();
  for (const paper of ['habits-open-sample', 'open-long-paper', 'open-reasoning-paper']) {
    await page.goto(`/courses/beyond/papers/${paper}.html`);
    await expect(page.getByRole('button', { name: 'Clear the whole paper' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Start this page again' })).toHaveCount(0);
  }
});

test(`${GCSE_TOPIC} opens cleanly on a save from before answers were kept, on a damaged one, and on a record of another question`, async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  const oldSave = { done: { 'ratio-1': 1 }, ticks: {}, days: ['2026-12-01'], rq: {}, diag: [], marks: { 'ratio-2': [1, 2] } };
  const saves = [
    JSON.stringify(oldSave),
    JSON.stringify({ ...oldSave, view: 'broken' }),
    JSON.stringify({ ...oldSave, view: { 'ratio-1': null, 'ratio-2': { f: 7 }, 'ratio-3': { f: 'zzz', a: 'r' }, 'ratio-6': { f: 'zzz', a: 'w', o: [99] } } }),
  ];
  await page.goto(GCSE_TOPIC);
  for (const save of saves) {
    await page.evaluate((text) => window.localStorage.setItem('mc-gcse-v1', text), save);
    await page.reload();
    await expect(page.locator('[data-topic-progress]')).toContainText('You have finished 1 of');
    await expect(questionById(page, 'ratio-1')).toHaveClass(/q-was-done/);
    await expect(page.locator('.q-correct, .q-tried')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Start this page again' })).toHaveCount(0);
  }
  await page.evaluate(() => window.localStorage.setItem('mc-gcse-v1', '{not json'));
  await page.reload();
  await expect(page.locator('[data-topic-progress]')).toContainText('You have finished 0 of');
  expect(errors).toEqual([]);
});

test('/courses/gcse/practice.html deals its questions fresh, and does not change how the topic pages were left', async ({ page }) => {
  await page.goto(GCSE_TOPIC);
  await typeRightAnswer(typedQuestions(page).first());
  const savedViews = () => page.evaluate(() => JSON.stringify(JSON.parse(window.localStorage.getItem('mc-gcse-v1') ?? '{}').view));
  const before = await savedViews();
  await page.goto('/courses/gcse/practice.html');
  await expect(page.locator('[data-practice-set] .q')).toHaveCount(5);
  await expect(page.locator('.q-correct')).toHaveCount(0);
  await page.locator('[data-practice-set] .q .btn-stuck').first().click();
  expect(await savedViews()).toBe(before);
});

test('/courses/ks2/y3-compare-order.html a "put these in order" question comes back as right, without its column in the starting order', async ({ page }) => {
  await page.goto('/courses/ks2/y3-compare-order.html');
  const question = questionById(page, await idOf(page.locator('.q[data-order]').first()));
  await question.evaluate((node) => {
    const answerBox = node.querySelector('.q-input') as HTMLInputElement;
    answerBox.value = (node as HTMLElement).dataset.answers!.split(';')[0];
    node.querySelector('form')!.requestSubmit();
  });
  await expect(question).toHaveClass(/q-correct/);
  await page.reload();
  await expect(question.locator('.q-feedback.ok')).toBeVisible();
  await expect(question.locator('.ord-list')).toBeHidden();
});

test('/courses/further-pure/matrices-arithmetic.html a matrix answer comes back as right, with its empty grid put away', async ({ page }) => {
  await page.goto('/courses/further-pure/matrices-arithmetic.html');
  const question = questionById(page, await idOf(page.locator('.q[data-mode="matrix"]').first()));
  const entries = ((await question.getAttribute('data-answers')) ?? '').split(';')[0].split(/[|,]/);
  const id = await idOf(question);
  for (const wrongEntry of ['91', '92']) {
    for (const at of entries.keys()) await question.locator('.mx-cell').nth(at).fill(wrongEntry);
    await question.locator('.q-form .btn-check').click();
    await expect(question.locator('.q-feedback')).toHaveClass(/oops/);
    expect(await savedRecord(page, 'mc-further-v1', id)).toEqual({ f: expect.any(String), a: 'w' });
  }
  for (const [at, entry] of entries.entries()) await question.locator('.mx-cell').nth(at).fill(entry.trim());
  await question.locator('.q-form .btn-check').click();
  await expect(question).toHaveClass(/q-correct/);
  await page.reload();
  await expect(question).toHaveClass(/q-correct/);
  await expect(question.locator('.mx-grid')).toBeHidden();
  await expect(question.locator('.solution')).toBeVisible();
});

const WRITTEN_PAPER = '/courses/beyond/papers/guided-long-paper.html';
const CHOICE_PAPER = '/courses/beyond/papers/guided-reasoning-paper.html';

test(`${WRITTEN_PAPER} shows opened mark schemes, ticked marks and opened clues after a reload, until the page is started again`, async ({ page }) => {
  await watchForDisturbance(page);
  await page.goto(WRITTEN_PAPER);
  const parts = page.locator('.q');
  for (const at of [0, 1, 3]) await parts.nth(at).locator(':scope > .btn-check').click();
  for (const box of await parts.nth(0).locator('.mark-box').all()) await box.check();
  await parts.nth(1).locator('.mark-box').nth(1).check();
  await parts.nth(2).locator('.btn-stuck').click();
  const totals = [await parts.nth(0).locator('.mark-total').textContent(), await parts.nth(1).locator('.mark-total').textContent()];
  const saved = () => page.evaluate(() => { const { rq, marks, done } = JSON.parse(window.localStorage.getItem('mc-beyond-v1') ?? '{}'); return JSON.stringify({ rq, marks, done }); });
  const savedBefore = await saved();

  await page.reload();
  for (const at of [0, 1]) {
    await expect(parts.nth(at).locator('.solution')).toBeVisible();
    await expect(parts.nth(at).locator(':scope > .btn-check')).toBeDisabled();
    await expect(parts.nth(at).locator('.mark-total')).toHaveText(totals[at] ?? '');
  }
  await expect(parts.nth(0)).toHaveClass(/q-correct/);
  await expect(parts.nth(1)).not.toHaveClass(/q-correct/);
  await expect(parts.nth(1).locator('.mark-box:checked')).toHaveCount(1);
  await expect(parts.nth(1).locator('.mark-box').nth(1)).toBeChecked();
  await expect(parts.nth(2).locator('.rungs > li')).toHaveCount(1);
  await expect(parts.nth(2).locator('.solution')).toBeHidden();
  await expect(parts.nth(3).locator('.mark-total')).toContainText('Tick each mark you earned.'); // opened, nothing ticked yet
  await expect(page.locator('[data-topic-progress]')).toContainText('You have finished 3 of');
  expect(await saved(), 'showing the page again changes no mark, date or finished question').toBe(savedBefore);
  expect(await disturbances(page)).toEqual([]);

  page.once('dialog', (dialog) => dialog.accept());
  await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'Start this page again' }).click()]);
  await page.reload();
  await expect(page.locator('.mark-box:checked')).toHaveCount(0);
  await expect(page.locator('.q .solution.open')).toHaveCount(0);
  await expect(page.locator('.q .rungs > li')).toHaveCount(0);
});

test(`${WRITTEN_PAPER} open twice: marks cleared in one tab do not come back when a mark is ticked in the other`, async ({ page, context }) => {
  await page.goto(WRITTEN_PAPER);
  const part = page.locator('.q').first();
  const id = await idOf(part);
  await part.locator(':scope > .btn-check').click();
  await part.locator('.mark-box').nth(0).check();
  const otherTab = await context.newPage();
  await otherTab.goto(WRITTEN_PAPER);
  otherTab.once('dialog', (dialog) => dialog.accept());
  await Promise.all([otherTab.waitForEvent('load'), otherTab.getByRole('button', { name: 'Start this page again' }).click()]);
  await page.bringToFront();
  await part.locator('.mark-box').nth(1).check();
  const saved = JSON.parse(await savedText(page, 'mc-beyond-v1'));
  expect(saved.view[id]).toEqual({ f: expect.any(String), t: [1] });
  expect(saved.marks[id][0]).toBe(1);
});

test(`${CHOICE_PAPER} shows the options chosen after a reload`, async ({ page }) => {
  await page.goto(CHOICE_PAPER);
  const id = await idOf(page.locator('.q').first());
  const question = questionById(page, id);
  const { right, wrong } = await optionLetters(page, id);
  for (const letter of [wrong, right]) await question.locator(`.mc-option[data-letter="${letter}"]`).click();
  await page.reload();
  await expect(question).toHaveClass(/q-correct/);
  await expect(question.locator('.mc-option.is-wrong')).toHaveAttribute('data-letter', wrong);
  await expect(question.locator('.mc-option.is-right')).toHaveAttribute('data-letter', right);
  await expect(question.locator('.btn-stuck')).toBeHidden();
});
