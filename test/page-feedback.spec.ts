import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import type { Locator, Page, Route } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { handleFeedbackRequest } from '../worker/handler.ts';
import { makeFakes, TEST_SETTINGS, type Fakes } from './support/feedback-fakes.ts';
import type { PageEntry, PageList } from '../worker/types.ts';

// The feedback form and quick rating in a real browser. The API is the real Worker handler (worker/handler.ts) with fake
// email, counters and limiters, and the page's clock is controlled, so the tests exercise the real ticket timing.
// Spec acceptance criteria AC5 to AC11, AC21 to AC27, AC43 to AC45, AC59, AC61 to AC65, AC69 to AC76, AC84, AC85.

const pageListFile = JSON.parse(readFileSync(join(__dirname, '..', 'worker', 'generated', 'page-list.json'), 'utf8')) as { pages: PageEntry[] };
const REAL_PAGE_LIST: PageList = new Map(pageListFile.pages.map((entry) => [entry.path, entry]));
const firstPathOf = (course: string, notIndex = true): string => {
  const entry = pageListFile.pages.find((candidate) => candidate.course === course && (!notIndex || !candidate.path.endsWith('/index.html')));
  if (!entry) throw new Error(`no ${course} page in the list`);
  return entry.path;
};
const COURSE_PAGES = [
  { course: 'GCSE', path: '/courses/gcse/fractions.html' },
  { course: 'A-level', path: firstPathOf('A-level') },
  { course: 'KS3', path: firstPathOf('KS3') },
  { course: 'KS2', path: firstPathOf('KS2') },
  { course: 'Lesson starters', path: firstPathOf('Lesson starters') },
];
const GCSE_PAGE = COURSE_PAGES[0]!.path;

/** The three lines at the top of the form (decision, 4 Dec 2026): what not to write, where the note goes, who to tell if worried. */
const FORM_LINES = [
  "Please don't write your name, anyone else's name, your school, where you live, or any way to contact you. Just tell us about this page.",
  "Your note is emailed to the person who writes this site. We can't reply.",
  'If something is worrying you or you feel unsafe, please tell a grown-up you trust, like a teacher or someone at home. You can also contact Childline.',
];
const START_MS = Date.UTC(2026, 11, 3, 10, 0, 0);

interface ApiCall { method: string; path: string; body: string | null }
interface Api {
  fakes: Fakes;
  calls: ApiCall[];
  /** Replace the real handler's answer for one route with a fixed one. */
  stub: (path: string, status: number, body: object) => void;
  pump: (until: () => Promise<boolean>) => Promise<void>;
  callsTo: (method: string, path: string) => ApiCall[];
}

/** Routes /api/* to the real handler. The page's own clock (faked by Playwright) is the Worker's clock too. */
async function installApi(page: Page, options: { settings?: typeof TEST_SETTINGS } = {}): Promise<Api> {
  await page.clock.install({ time: new Date(START_MS) });
  const fakes = makeFakes({ pageList: REAL_PAGE_LIST });
  const calls: ApiCall[] = [];
  const stubs = new Map<string, { status: number; body: object }>();
  await page.route('**/api/**', async (route: Route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    calls.push({ method: request.method(), path, body: request.postData() });
    const stub = stubs.get(`${request.method()} ${path}`);
    if (stub) {
      await route.fulfill({ status: stub.status, contentType: 'application/json', body: JSON.stringify(stub.body) });
      return;
    }
    fakes.clock.nowMs = await page.evaluate(() => Date.now());
    const headers: Record<string, string> = { 'Sec-Fetch-Site': 'same-origin', 'CF-Connecting-IP': '203.0.113.7', ...(request.method() === 'POST' ? { Origin: 'https://mathscourses.uk', 'Content-Type': 'application/json' } : {}) };
    const init: RequestInit = { method: request.method(), headers };
    const posted = request.postData();
    if (posted !== null && request.method() === 'POST') init.body = posted;
    const response = await handleFeedbackRequest(new Request(`https://mathscourses.uk${path}`, init), options.settings ?? TEST_SETTINGS, fakes.dependencies);
    await route.fulfill({ status: response.status, headers: Object.fromEntries(response.headers), body: await response.text() });
  });
  return {
    fakes,
    calls,
    stub: (path, status, body) => { stubs.set(`POST ${path}`, { status, body }); stubs.set(`GET ${path}`, { status, body }); },
    pump: async (until) => {
      for (let step = 0; step < 40 && !(await until()); step++) await page.clock.fastForward(500);
    },
    callsTo: (method, path) => calls.filter((call) => call.method === method && call.path === path),
  };
}

const sectionOf = (page: Page): Locator => page.locator('[data-page-feedback]');
const box = (page: Page, name: RegExp): Locator => sectionOf(page).getByLabel(name);
const likedBox = (page: Page): Locator => box(page, /What do you like/);
const problemBox = (page: Page): Locator => box(page, /anything wrong/);
const sendButton = (page: Page): Locator => sectionOf(page).getByRole('button', { name: /^Send|^Sending/ });
const faceButton = (page: Page, name: string): Locator => sectionOf(page).getByRole('button', { name: new RegExp(`^${name}`) });

async function openForm(page: Page): Promise<void> {
  await sectionOf(page).getByText('Tell us about this page', { exact: true }).click();
  await expect(likedBox(page)).toBeVisible();
}

for (const { course, path } of COURSE_PAGES) {
  test.describe(`${course}: ${path}`, () => {
    test('the form is collapsed on load and lists exactly the expected fields (AC1, AC5, AC45, AC61)', async ({ page }) => {
      await installApi(page);
      await page.goto(path);
      await expect(sectionOf(page)).toBeVisible();
      await expect(sectionOf(page).locator('details.pf-details')).not.toHaveAttribute('open', '');
      await expect(likedBox(page)).toBeHidden();
      await expect(sectionOf(page).getByRole('group', { name: 'How do you feel about this page?' })).toBeVisible();
      for (const name of ['Happy', 'Not sure', 'Unhappy']) await expect(faceButton(page, name)).toBeVisible();
      await openForm(page);
      for (const line of FORM_LINES) await expect(sectionOf(page).getByText(line)).toBeVisible();
      await expect(sectionOf(page).getByRole('link', { name: 'What we keep' })).toHaveAttribute('href', /privacy\.html$/);
      for (const textarea of await sectionOf(page).locator('textarea').all()) await expect(textarea).toHaveAttribute('autocomplete', 'off');
      const fields = await sectionOf(page).locator('textarea, select, input').evaluateAll((elements) => elements.map((element) => `${element.tagName.toLowerCase()}#${element.id}`));
      expect(fields).toEqual(['textarea#pf-liked', 'textarea#pf-problem', 'textarea#pf-improve', 'select#pf-role', 'input#pf-reference']);
      await expect(sectionOf(page).getByLabel('I am a...')).toHaveValue('rather-not-say');
      await expect(sectionOf(page).getByLabel('I am a...').locator('option')).toHaveText(['Student', 'Parent', 'Teacher', 'Rather not say']);
      const trap = sectionOf(page).locator('#pf-reference');
      await expect(trap).toHaveAttribute('autocomplete', 'off');
      await expect(trap).toHaveAttribute('tabindex', '-1');
      await expect(trap).not.toHaveAttribute('type', 'hidden');
      await expect(trap).toBeHidden();
      await expect(sectionOf(page).locator('.pf-about-title')).not.toBeEmpty();
    });

    test('a page load makes no /api request, and the form uses the page path (AC4, AC44, AC71)', async ({ page }) => {
      const api = await installApi(page);
      await page.goto(path);
      await expect(sectionOf(page)).toBeVisible();
      expect(api.calls).toEqual([]);
      await expect(sectionOf(page)).toHaveAttribute('data-page-path', path);
    });

    test('with JavaScript off the form and faces are not shown and nothing can post (AC9, AC76)', async ({ browser, baseURL }) => {
      const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
      const quietPage = await context.newPage();
      const apiRequests: string[] = [];
      quietPage.on('request', (request) => { if (request.url().includes('/api/')) apiRequests.push(request.url()); });
      await quietPage.goto(path);
      await expect(sectionOf(quietPage)).toBeHidden();
      await expect(faceButton(quietPage, 'Happy')).toBeHidden();
      expect(await quietPage.locator('form[action*="api"], [data-page-feedback] form').count()).toBe(0);
      expect(apiRequests).toEqual([]);
      await context.close();
    });
  });
}

test('every course page has the three form lines and the link to the privacy page (C1)', () => {
  const root = join(__dirname, '..', 'public');
  const plain = (html: string): string => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  expect(pageListFile.pages.length).toBeGreaterThan(300);
  for (const entry of pageListFile.pages) {
    const html = readFileSync(join(root, entry.path), 'utf8');
    const form = /<section class="page-feedback"[\s\S]*?<\/section>/.exec(html)?.[0] ?? '';
    const formText = plain(form);
    for (const line of FORM_LINES) expect(formText, `${entry.path}: ${line}`).toContain(line);
    expect(form, `${entry.path}: link`).toMatch(/<a href="(?:\.\.\/)*privacy\.html">What we keep<\/a>/);
    expect(form.match(/<textarea [^>]*autocomplete="off"/g), `${entry.path}: autocomplete`).toHaveLength(3);
    expect(form, `${entry.path}: no external link`).not.toMatch(/href="(?:https?:)?\/\//);
  }
});

test.describe('the personal-details screen on the page (C2)', () => {
  test('a note that looks like it has a phone number is not sent, says why, and keeps the text', async ({ page }) => {
    const api = await installApi(page);
    await page.goto(GCSE_PAGE);
    await openForm(page);
    await likedBox(page).fill('Great page. Ring me on 07123 456789 if you like.');
    await sendButton(page).click();
    await expect(sectionOf(page).locator('#pf-error')).toHaveText("It looks like there's a phone number in your note. Please take it out and press Send again.");
    await expect(likedBox(page)).toHaveValue('Great page. Ring me on 07123 456789 if you like.');
    await expect(likedBox(page)).toBeFocused();
    await expect(likedBox(page)).toHaveAttribute('aria-invalid', 'true');
    expect(api.callsTo('POST', '/api/feedback')).toHaveLength(0);
    expect(api.fakes.sent).toHaveLength(0);
    // Taking it out lets the note go.
    await likedBox(page).fill('Great page.');
    await expect(sectionOf(page).locator('#pf-error')).toHaveText('');
    await sendButton(page).click();
    await api.pump(async () => (await sectionOf(page).locator('.pf-thanks').count()) > 0);
    expect(api.fakes.sent).toHaveLength(1);
  });

  // One test for each box, so each has a fresh page and its own timeout (one test that went round all three boxes failed on a busy machine).
  const BOX_CASES: ReadonlyArray<{ boxName: string; find: (page: Page) => Locator; words: string; what: string }> = [
    { boxName: 'what you like', find: likedBox, words: 'write to sam@example.com', what: 'an email address' },
    { boxName: 'anything wrong', find: problemBox, words: 'I am at 12 Station Road', what: 'a street address' },
    { boxName: 'how to make it better', find: (page) => box(page, /could we make it better/), words: 'my name is Sam', what: 'something about who you are or where you are' },
  ];
  for (const { boxName, find, words, what } of BOX_CASES) {
    test(`a note in the "${boxName}" box gets its own friendly message and the screen reads that box`, async ({ page }) => {
      await installApi(page);
      await page.goto(GCSE_PAGE);
      await openForm(page);
      const target = find(page);
      await target.fill(words);
      await sendButton(page).click();
      await expect(sectionOf(page).locator('#pf-error')).toHaveText(`It looks like there's ${what} in your note. Please take it out and press Send again.`);
      await expect(target).toBeFocused();
    });
  }

  test('if the screen cannot be loaded the form stays hidden and nothing is posted (F6)', async ({ page }) => {
    const api = await installApi(page);
    await page.route('**/js/personal-details.mjs*', (route) => route.abort());
    await page.goto(GCSE_PAGE);
    await page.waitForLoadState('load');
    await expect(sectionOf(page)).toBeHidden();
    await expect(sectionOf(page).getByText('Tell us about this page', { exact: true })).toBeHidden();
    await expect(faceButton(page, 'Happy')).toBeHidden();
    expect(api.callsTo('POST', '/api/feedback')).toHaveLength(0);
    expect(api.callsTo('POST', '/api/rating')).toHaveLength(0);
    expect(api.calls).toEqual([]);
  });

  test('ordinary maths is not stopped', async ({ page }) => {
    const api = await installApi(page);
    await page.goto(GCSE_PAGE);
    await openForm(page);
    await likedBox(page).fill('x^2 + 7x + 12 = 0, 0.7123456789, 07:30, (3, -2), 2x + 3y = 12, Year 9, mark scheme');
    await sendButton(page).click();
    await api.pump(async () => (await sectionOf(page).locator('.pf-thanks').count()) > 0);
    expect(api.fakes.sent).toHaveLength(1);
  });

  test('if the Worker refuses a note as personal, the page asks for it to be taken out and keeps the text', async ({ page }) => {
    const api = await installApi(page);
    api.stub('/api/feedback', 422, { status: 'personal-details' });
    await page.goto(GCSE_PAGE);
    await openForm(page);
    await likedBox(page).fill('A perfectly ordinary note');
    await sendButton(page).click();
    await api.pump(async () => (await sectionOf(page).locator('#pf-error').textContent()) !== '');
    await expect(sectionOf(page).locator('#pf-error')).toHaveText("It looks like there's something personal in your note. Please take it out and press Send again.");
    await expect(likedBox(page)).toHaveValue('A perfectly ordinary note');
    await expect(sendButton(page)).toHaveText('Send');
    await expect(sendButton(page)).toBeEnabled();
  });
});

test.describe('sending a note', () => {
  test('a valid note makes one POST, is delivered and the thanks takes focus (AC8, AC11, AC43)', async ({ page }) => {
    const api = await installApi(page);
    await page.goto(GCSE_PAGE);
    await openForm(page);
    await likedBox(page).fill('Lovely clear steps');
    await problemBox(page).fill('Question 4 answer looks wrong');
    await sectionOf(page).getByLabel('I am a...').selectOption('teacher');
    await sendButton(page).dblclick(); // two quick clicks: one request
    await api.pump(async () => (await sectionOf(page).locator('.pf-thanks').count()) > 0);
    const thanks = sectionOf(page).locator('.pf-thanks');
    await expect(thanks).toHaveText('Thank you. Your note has been sent.');
    await expect(thanks).toBeFocused();
    expect(api.callsTo('POST', '/api/feedback')).toHaveLength(1);
    expect(api.callsTo('GET', '/api/feedback/ticket')).toHaveLength(1);
    expect(api.fakes.sent).toHaveLength(1);
    const note = api.fakes.sent[0]!;
    expect(note.text).toContain('Role: Teacher');
    expect(note.text).toContain('Lovely clear steps');
    expect(note.text).toContain('Question 4 answer looks wrong');
    expect(note.text).toContain(`https://mathscourses.uk${GCSE_PAGE}`);
    const body = JSON.parse(api.callsTo('POST', '/api/feedback')[0]!.body ?? '{}') as Record<string, unknown>;
    expect(Object.keys(body).sort()).toEqual(['improve', 'liked', 'pagePath', 'problem', 'reference', 'role', 'ticket']);
    expect(body['pagePath']).toBe(GCSE_PAGE);
  });

  test('pressing Send one second after the first keystroke waits for the ticket to be old enough (AC43)', async ({ page }) => {
    const api = await installApi(page);
    await page.goto(GCSE_PAGE);
    await openForm(page);
    await likedBox(page).pressSequentially('quick');
    await expect.poll(() => api.callsTo('GET', '/api/feedback/ticket').length).toBe(1);
    await page.clock.fastForward(1000);
    await sendButton(page).click();
    await expect(sendButton(page)).toHaveText('Sending...');
    await expect(sendButton(page)).toBeDisabled();
    await page.clock.fastForward(1000);
    expect(api.callsTo('POST', '/api/feedback')).toHaveLength(0);
    await api.pump(async () => (await sectionOf(page).locator('.pf-thanks').count()) > 0);
    expect(api.fakes.sent).toHaveLength(1);
  });

  test('an old ticket gets 409 and the page quietly fetches a new one and sends again (AC43)', async ({ page }) => {
    const api = await installApi(page);
    await page.goto(GCSE_PAGE);
    await openForm(page);
    await likedBox(page).fill('written a long time ago');
    await expect.poll(() => api.callsTo('GET', '/api/feedback/ticket').length).toBe(1);
    await page.clock.fastForward(2 * 60 * 60 * 1000 + 5000);
    await sendButton(page).click();
    await api.pump(async () => (await sectionOf(page).locator('.pf-thanks').count()) > 0);
    expect(api.callsTo('POST', '/api/feedback')).toHaveLength(2);
    expect(api.callsTo('GET', '/api/feedback/ticket')).toHaveLength(2);
    expect(api.fakes.sent).toHaveLength(1);
    expect(api.fakes.sent[0]!.text).toContain('written a long time ago');
  });

  test('empty boxes are not sent: a message shows and focus goes to the first box (AC6)', async ({ page }) => {
    const api = await installApi(page);
    await page.goto(GCSE_PAGE);
    await openForm(page);
    await sendButton(page).click();
    await expect(sectionOf(page).getByRole('alert')).toHaveText('Please write something in at least one box.');
    await expect(likedBox(page)).toBeFocused();
    await expect(likedBox(page)).toHaveAttribute('aria-invalid', 'true');
    expect(api.callsTo('POST', '/api/feedback')).toHaveLength(0);
    await likedBox(page).fill('x');
    await expect(sectionOf(page).getByRole('alert')).toHaveText('');
  });

  test('text over the limit is refused by the page, with a counter that warns (AC7)', async ({ page }) => {
    const api = await installApi(page);
    await page.goto(GCSE_PAGE);
    await openForm(page);
    await likedBox(page).fill('x'.repeat(1000));
    await expect(sectionOf(page).locator('#pf-liked-count')).toHaveText('1000 of 1000');
    await likedBox(page).fill('x'.repeat(1001));
    await expect(sectionOf(page).locator('#pf-liked-count')).toHaveText('1001 of 1000');
    await expect(sectionOf(page).locator('#pf-liked-count')).toHaveClass(/pf-over/);
    await sendButton(page).click();
    await expect(sectionOf(page).getByRole('alert')).toContainText('too long');
    await expect(likedBox(page)).toBeFocused();
    await likedBox(page).fill('\u{1F600}'.repeat(1000));
    await expect(sectionOf(page).locator('#pf-liked-count')).toHaveText('1000 of 1000');
    expect(api.callsTo('POST', '/api/feedback')).toHaveLength(0);
  });

  for (const { label, status, body, message } of [
    { label: '500', status: 500, body: { status: 'error' }, message: "Sorry, that didn't send. Your words are still here, please try again in a minute." },
    { label: '429', status: 429, body: { status: 'rate-limited' }, message: 'Please wait a moment and try again. Your words are still here.' },
    { label: '503 cap', status: 503, body: { status: 'paused' }, message: 'Notes are not available yet. Please try again later.' },
  ]) {
    test(`a ${label} reply keeps the text and shows a plain message (AC10)`, async ({ page }) => {
      const api = await installApi(page);
      api.stub('/api/feedback', status, body);
      await page.goto(GCSE_PAGE);
      await openForm(page);
      await likedBox(page).fill('please keep me');
      await sendButton(page).click();
      await api.pump(async () => (await sectionOf(page).locator('.pf-status').textContent())?.includes('.') === true);
      await expect(sectionOf(page).locator('.pf-status')).toHaveText(message);
      await expect(likedBox(page)).toHaveValue('please keep me');
      await expect(sendButton(page)).toBeEnabled();
      await expect(sendButton(page)).toHaveText('Send');
    });
  }

  test('with the switch off the real handler answers paused and the form says so (AC48)', async ({ page }) => {
    const api = await installApi(page, { settings: { ...TEST_SETTINGS, feedbackEnabled: undefined } });
    await page.goto(GCSE_PAGE);
    await expect(sectionOf(page)).toBeVisible();
    await openForm(page);
    await likedBox(page).fill('anyone there?');
    await sendButton(page).click();
    await api.pump(async () => ((await sectionOf(page).locator('.pf-status').textContent()) ?? '').length > 10);
    await expect(sectionOf(page).locator('.pf-status')).toContainText('not available yet');
    expect(api.fakes.sent).toHaveLength(0);
  });

  test('a spam-trap value is sent and silently dropped by the Worker (AC14, AC45)', async ({ page }) => {
    const api = await installApi(page);
    await page.goto(GCSE_PAGE);
    await openForm(page);
    await likedBox(page).fill('hello');
    await page.evaluate(() => { (document.querySelector('#pf-reference') as HTMLInputElement).value = 'bot'; });
    await sendButton(page).click();
    await api.pump(async () => (await sectionOf(page).locator('.pf-thanks').count()) > 0);
    expect(api.fakes.sent).toHaveLength(0);
  });

  test('Enter in a box never posts the page anywhere: there is no form element (AC59)', async ({ page }) => {
    await installApi(page);
    await page.goto(GCSE_PAGE);
    expect(await sectionOf(page).locator('form').count()).toBe(0);
    await openForm(page);
    const before = page.url();
    await likedBox(page).fill('line one');
    await likedBox(page).press('Enter');
    await sectionOf(page).getByLabel('I am a...').press('Enter');
    expect(page.url()).toBe(before);
    expect(new URL(page.url()).search).toBe('');
  });

  test('the section stays hidden if its script never starts (AC59)', async ({ page }) => {
    await page.route('**/js/page-feedback.mjs*', (route) => route.abort());
    await page.goto(GCSE_PAGE);
    await expect(sectionOf(page)).toBeHidden();
  });

  test('the whole form works by keyboard alone (AC26)', async ({ page }) => {
    const api = await installApi(page);
    await page.goto(GCSE_PAGE);
    const summary = sectionOf(page).locator('summary');
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(likedBox(page)).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(sectionOf(page).getByRole('link', { name: 'What we keep' })).toBeFocused(); // the privacy link comes before the first box
    await page.keyboard.press('Tab');
    await expect(likedBox(page)).toBeFocused();
    await page.keyboard.type('keyboard only');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(sectionOf(page).getByLabel('I am a...')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(sendButton(page)).toBeFocused();
    await page.keyboard.press('Enter');
    await api.pump(async () => (await sectionOf(page).locator('.pf-thanks').count()) > 0);
    expect(api.fakes.sent).toHaveLength(1);
  });
});

test.describe('the quick rating', () => {
  test('one click makes one POST of exactly pagePath and rating, leaves the form closed and keeps focus (AC62, AC85)', async ({ page }) => {
    const api = await installApi(page);
    await page.goto(GCSE_PAGE);
    const before = await page.evaluate(() => JSON.stringify({ ...window.localStorage }));
    await faceButton(page, 'Happy').click();
    await expect(sectionOf(page).locator('#pf-rating-message')).toHaveText('Thanks, your rating was counted.');
    await expect(faceButton(page, 'Happy')).toHaveAttribute('aria-pressed', 'true');
    await expect(faceButton(page, 'Unhappy')).toHaveAttribute('aria-pressed', 'false');
    await expect(faceButton(page, 'Happy')).toBeFocused();
    await expect(sectionOf(page).locator('details.pf-details')).not.toHaveAttribute('open', '');
    expect(api.callsTo('POST', '/api/rating')).toHaveLength(1);
    expect(JSON.parse(api.callsTo('POST', '/api/rating')[0]!.body ?? '')).toEqual({ pagePath: GCSE_PAGE, rating: 'happy' });
    expect(api.fakes.sent).toHaveLength(0);
    expect(api.calls.filter((call) => call.path === '/api/feedback')).toHaveLength(0);

    const more = sectionOf(page).getByRole('button', { name: 'Tell us more' });
    await expect(more).toBeVisible();
    await more.click();
    await expect(sectionOf(page).locator('details.pf-details')).toHaveAttribute('open', '');
    await expect(likedBox(page)).toBeFocused();

    // Only the rating key changed in this browser's storage (AC23, AC65).
    const after = await page.evaluate(() => ({ ...window.localStorage }));
    const changed = Object.keys(after).filter((key) => JSON.stringify(after[key]) !== JSON.stringify((JSON.parse(before) as Record<string, string>)[key]));
    expect(changed).toEqual(['mc-page-rating-v1']);
    expect(JSON.parse(after['mc-page-rating-v1'] ?? '{}')).toEqual({ [GCSE_PAGE]: 'happy' });
  });

  test('a remembered rating is not shown as pressed until a click, then says already rated and sends nothing (AC65, AC84)', async ({ page }) => {
    const api = await installApi(page);
    await page.goto(GCSE_PAGE);
    await faceButton(page, 'Unhappy').click();
    await expect(sectionOf(page).locator('#pf-rating-message')).toHaveText('Thanks, your rating was counted.');
    await page.reload();
    for (const name of ['Happy', 'Not sure', 'Unhappy']) await expect(faceButton(page, name)).toHaveAttribute('aria-pressed', 'false');
    await expect(sectionOf(page).locator('#pf-rating-message')).toHaveText('');
    const callsBefore = api.callsTo('POST', '/api/rating').length;
    await faceButton(page, 'Happy').click();
    await expect(sectionOf(page).locator('#pf-rating-message')).toHaveText('You have already rated this page.');
    await expect(faceButton(page, 'Unhappy')).toHaveAttribute('aria-pressed', 'true');
    expect(api.callsTo('POST', '/api/rating')).toHaveLength(callsBefore);
  });

  test('a remembered rating is never sent with a note; one chosen in this view is, and can be removed (AC84)', async ({ page }) => {
    const api = await installApi(page);
    await page.addInitScript((path) => { try { if (!window.localStorage.getItem('mc-page-rating-v1')) window.localStorage.setItem('mc-page-rating-v1', JSON.stringify({ [path]: 'unhappy' })); } catch { /* none */ } }, GCSE_PAGE);
    await page.goto(GCSE_PAGE);
    await expect(faceButton(page, 'Unhappy')).toHaveAttribute('aria-pressed', 'false');
    await openForm(page);
    await expect(sectionOf(page).locator('#pf-chosen')).toBeHidden();
    await likedBox(page).fill('first note');
    await sendButton(page).click();
    await api.pump(async () => (await sectionOf(page).locator('.pf-thanks').count()) > 0);
    expect(api.fakes.sent[0]!.text).not.toContain('Rating:');
    expect(JSON.parse(api.callsTo('POST', '/api/feedback')[0]!.body ?? '{}')).not.toHaveProperty('rating');
  });

  test('a rating chosen in this page view travels with the note, shows a line and can be removed (AC67, AC84)', async ({ page }) => {
    const api = await installApi(page);
    await page.goto(GCSE_PAGE);
    await faceButton(page, 'Not sure').click();
    await expect(sectionOf(page).locator('#pf-rating-message')).toHaveText('Thanks, your rating was counted.');
    await sectionOf(page).getByRole('button', { name: 'Tell us more' }).click();
    await expect(sectionOf(page).locator('#pf-chosen')).toHaveText('Your rating: Not sure (sent with your note) Remove');
    await likedBox(page).fill('with a rating');
    await sendButton(page).click();
    await api.pump(async () => (await sectionOf(page).locator('.pf-thanks').count()) > 0);
    expect(api.fakes.sent[0]!.text).toContain('Rating: Not sure');
    expect([...api.fakes.ratingKv.entries.values()].filter((row) => (row as { pagePath?: string }).pagePath).length).toBe(1);
    expect(api.callsTo('POST', '/api/rating')).toHaveLength(1);
  });

  test('removing the rating from the form means it is not sent (AC84)', async ({ page }) => {
    const api = await installApi(page);
    await page.goto(GCSE_PAGE);
    await faceButton(page, 'Happy').click();
    await sectionOf(page).getByRole('button', { name: 'Tell us more' }).click();
    await sectionOf(page).getByRole('button', { name: 'Remove' }).click();
    await expect(sectionOf(page).locator('#pf-chosen')).toBeHidden();
    await likedBox(page).fill('no rating please');
    await sendButton(page).click();
    await api.pump(async () => (await sectionOf(page).locator('.pf-thanks').count()) > 0);
    expect(api.fakes.sent[0]!.text).not.toContain('Rating:');
  });

  test('a stored value that is not valid is discarded and the page still works (AC65, AC84)', async ({ page }) => {
    const api = await installApi(page);
    for (const garbage of ['not json', '[]', '{"/x":"meh"}', 'null', '{"__proto__":"happy"}', JSON.stringify({ [GCSE_PAGE]: 'amazing' })]) {
      await page.addInitScript((value) => { try { window.localStorage.setItem('mc-page-rating-v1', value); } catch { /* none */ } }, garbage);
      await page.goto(GCSE_PAGE);
      await expect(sectionOf(page)).toBeVisible();
      for (const name of ['Happy', 'Not sure', 'Unhappy']) await expect(faceButton(page, name)).toHaveAttribute('aria-pressed', 'false');
    }
    await faceButton(page, 'Happy').click();
    await expect(sectionOf(page).locator('#pf-rating-message')).toHaveText('Thanks, your rating was counted.');
    expect(api.callsTo('POST', '/api/rating')).toHaveLength(1);
  });

  for (const { label, status, body } of [
    { label: 'paused', status: 503, body: { status: 'paused' } },
    { label: '429', status: 429, body: { status: 'refused' } },
    { label: '500', status: 500, body: { status: 'error' } },
    { label: '503', status: 503, body: { status: 'error' } },
  ]) {
    test(`a ${label} reply: the faces were visible, and the click says it did not count and offers Tell us more (AC72, AC73)`, async ({ page }) => {
      const api = await installApi(page);
      api.stub('/api/rating', status, body);
      await page.goto(GCSE_PAGE);
      for (const name of ['Happy', 'Not sure', 'Unhappy']) await expect(faceButton(page, name)).toBeVisible();
      await faceButton(page, 'Happy').click();
      await expect(sectionOf(page).locator('#pf-rating-message')).toHaveText("Your rating didn't count this time.");
      await expect(sectionOf(page).getByRole('button', { name: 'Tell us more' })).toBeVisible();
      await expect(faceButton(page, 'Happy')).toHaveAttribute('aria-pressed', 'false');
      expect(await page.evaluate(() => window.localStorage.getItem('mc-page-rating-v1'))).toBeNull();
    });
  }

  test('with the real handler and both switches off the click says it did not count (AC72)', async ({ page }) => {
    const api = await installApi(page, { settings: { ...TEST_SETTINGS, ratingEnabled: undefined } });
    await page.goto(GCSE_PAGE);
    await faceButton(page, 'Unhappy').click();
    await expect(sectionOf(page).locator('#pf-rating-message')).toHaveText("Your rating didn't count this time.");
    expect(api.fakes.ratingKv.entries.size).toBe(0);
  });

  test('the faces work by keyboard and are a labelled group of real buttons (AC69)', async ({ page }) => {
    const api = await installApi(page);
    await page.goto(GCSE_PAGE);
    const group = sectionOf(page).getByRole('group', { name: 'How do you feel about this page?' });
    await expect(group.getByRole('button')).toHaveCount(3);
    await expect(group.locator('svg[aria-hidden="true"]')).toHaveCount(3);
    await faceButton(page, 'Happy').focus();
    await page.keyboard.press('Tab');
    await expect(faceButton(page, 'Not sure')).toBeFocused();
    await page.keyboard.press('Space');
    await expect(faceButton(page, 'Not sure')).toHaveAttribute('aria-pressed', 'true');
    await expect(sectionOf(page).locator('#pf-rating-message')).toHaveAttribute('aria-live', 'polite');
    expect(JSON.parse(api.callsTo('POST', '/api/rating')[0]!.body ?? '')).toEqual({ pagePath: GCSE_PAGE, rating: 'not-sure' });
  });
});

test.describe('privacy and delivery', () => {
  test('a page with the form open and used makes no request to another site (AC21, AC71)', async ({ page }) => {
    const outside: string[] = [];
    await installApi(page);
    page.on('request', (request) => { const url = new URL(request.url()); if (!['localhost', '127.0.0.1'].includes(url.hostname) && !url.protocol.startsWith('data')) outside.push(request.url()); });
    for (const { path } of COURSE_PAGES) {
      await page.goto(path);
      await faceButton(page, 'Happy').click();
      await openForm(page);
    }
    expect(outside).toEqual([]);
  });

  test('no console errors or CSP violations on a page with the form open and used (AC20)', async ({ page }) => {
    const problems: string[] = [];
    const api = await installApi(page);
    page.on('console', (message) => { if (['error', 'warning'].includes(message.type())) problems.push(message.text()); });
    page.on('pageerror', (error) => problems.push(error.message));
    await page.goto(GCSE_PAGE);
    await faceButton(page, 'Happy').click();
    await openForm(page);
    await likedBox(page).fill('check the console');
    await sendButton(page).click();
    await api.pump(async () => (await sectionOf(page).locator('.pf-thanks').count()) > 0);
    expect(problems).toEqual([]);
  });

  test('the page list is not a public file (AC55)', async ({ request }) => {
    for (const path of ['/page-list.json', '/worker/generated/page-list.json', '/generated/page-list.json', '/worker/index.ts', '/worker/limits.mjs']) {
      expect((await request.get(path)).status(), path).toBe(404);
    }
  });
});

// ---------- accessibility (AC25, AC70) ----------

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
async function violations(page: Page): Promise<string[]> {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((violation) => `${violation.id}: ${violation.help} (${violation.nodes.length}) ${violation.nodes[0]?.target.join(' ')}`);
}

async function reachEveryState(page: Page, api: Api, check: () => Promise<void>): Promise<void> {
  await check(); // closed, nothing chosen
  await faceButton(page, 'Happy').click();
  await expect(sectionOf(page).locator('#pf-rating-message')).toHaveText('Thanks, your rating was counted.');
  await check(); // one pressed, thanks message
  await sectionOf(page).getByRole('button', { name: 'Tell us more' }).click();
  await check(); // open, with the chosen-rating line
  await sendButton(page).click();
  await expect(sectionOf(page).getByRole('alert')).toHaveText('Please write something in at least one box.');
  await check(); // an error showing
  await likedBox(page).fill('x'.repeat(1001));
  await check(); // over the limit
  await likedBox(page).fill('fine');
  await sendButton(page).click();
  await api.pump(async () => (await sectionOf(page).locator('.pf-thanks').count()) > 0);
  await check(); // the thanks showing
}

for (const { course, path } of COURSE_PAGES) {
  for (const scheme of ['light', 'dark'] as const) {
    test(`${course} in ${scheme} mode: no axe violations in every state of the form and rating (AC25, AC70)`, async ({ page }) => {
      test.setTimeout(240_000); // axe over every state of a very large page takes over a minute when the machine is busy
      await page.emulateMedia({ colorScheme: scheme });
      const api = await installApi(page);
      await page.goto(path);
      await expect(sectionOf(page)).toBeVisible();
      await reachEveryState(page, api, async () => expect(await violations(page)).toEqual([]));
    });
  }

  test(`${course} at 320px: no sideways scroll and no axe violations (AC25, AC70)`, async ({ page }) => {
    test.setTimeout(240_000); // axe over every state of a very large page takes over a minute when the machine is busy
    await page.setViewportSize({ width: 320, height: 700 });
    const api = await installApi(page);
    await page.goto(path);
    await expect(sectionOf(page)).toBeVisible();
    await reachEveryState(page, api, async () => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
      expect(await violations(page)).toEqual([]);
    });
    for (const name of ['Happy', 'Not sure', 'Unhappy']) {
      const target = await faceButton(page, name).boundingBox();
      expect(target?.height ?? 0).toBeGreaterThanOrEqual(44);
      expect((target?.x ?? -1) + (target?.width ?? 0)).toBeLessThanOrEqual(320);
    }
  });
}

test('the heading outline is unchanged by the form (AC27)', async ({ page }) => {
  await installApi(page);
  await page.goto(GCSE_PAGE);
  await expect(sectionOf(page)).toBeVisible();
  expect(await sectionOf(page).locator('h1, h2, h3, h4, h5, h6').count()).toBe(0);
});
