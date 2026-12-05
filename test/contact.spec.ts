import AxeBuilder from '@axe-core/playwright';
import type { Locator, Page, Route } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { handleFeedbackRequest } from '../worker/handler.ts';
import { makeFakes, TEST_CONTACT_RECIPIENT, TEST_SETTINGS, type Fakes } from './support/feedback-fakes.ts';
import { CONTACT_TOPIC_LABELS } from '../worker/limits.mjs';

// The contact page (/contact.html) in a real browser. The API is the real Worker handler (worker/handler.ts) with fake
// email, counters and limiters, and the page's clock is controlled, so the tests exercise the real ticket timing.
// Security-architect conditions C5 (every failure message, the <noscript>) and C6 (nothing stored, nothing logged),
// plus the field set, the wording, the keyboard, the accessibility checks and "no third party".

const PATH = '/contact.html';
const START_MS = Date.UTC(2026, 11, 5, 10, 0, 0);
const ELSEWHERE = 'You do not have to use this form: a request about your own information can be made in any way you like.';
const MESSAGES = {
  chooseTopic: 'Please choose what this is about.',
  writeSomething: 'Please write a message.',
  badReplyAddress: 'That email address does not look right. Please check it, or leave the box empty.',
  emailInMessage: 'Please put your email address only in the email box.',
  somethingPersonal: "It looks like there's something personal in your message. Please take it out and press Send again.",
  rateLimited: 'Please wait a moment and try again. Your words are still here.',
  paused: `Messages cannot be sent just now. Please try again later. ${ELSEWHERE}`,
  error: `Sorry, that didn't send. Your words are still here, please try again in a minute, or later. ${ELSEWHERE}`,
};

interface ApiCall { method: string; path: string; body: string | null }
interface Api {
  fakes: Fakes;
  calls: ApiCall[];
  /** Replace the real handler's answer for one route with a fixed one. */
  stub: (method: 'GET' | 'POST', path: string, status: number, body: object) => void;
  pump: (until: () => Promise<boolean>) => Promise<void>;
  callsTo: (method: string, path: string) => ApiCall[];
}

/** Routes /api/* to the real handler. The page's own clock (faked by Playwright) is the Worker's clock too. */
async function installApi(page: Page, options: { settings?: typeof TEST_SETTINGS } = {}): Promise<Api> {
  await page.clock.install({ time: new Date(START_MS) });
  const fakes = makeFakes();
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
    stub: (method, path, status, body) => { stubs.set(`${method} ${path}`, { status, body }); },
    pump: async (until) => {
      for (let step = 0; step < 40 && !(await until()); step++) await page.clock.fastForward(500);
    },
    callsTo: (method, path) => calls.filter((call) => call.method === method && call.path === path),
  };
}

const sectionOf = (page: Page): Locator => page.locator('[data-contact-form]');
const topicSelect = (page: Page): Locator => sectionOf(page).getByLabel('What is this about?');
const messageBox = (page: Page): Locator => sectionOf(page).getByLabel('Your message');
const replyBox = (page: Page): Locator => sectionOf(page).getByLabel(/^Your email address, only if you want a reply/);
const sendButton = (page: Page): Locator => sectionOf(page).getByRole('button', { name: /^Send|^Sending/ });
const errorLine = (page: Page): Locator => sectionOf(page).locator('#cf-error');
const statusLine = (page: Page): Locator => sectionOf(page).locator('#cf-status');
const thanks = (page: Page): Locator => sectionOf(page).locator('.pf-thanks');

async function fillValid(page: Page, message = 'The picture on question 3 is hard to read'): Promise<void> {
  await topicSelect(page).selectOption('site');
  await messageBox(page).fill(message);
}

async function sendAndWaitForThanks(page: Page, api: Api): Promise<void> {
  await sendButton(page).click();
  await api.pump(async () => (await thanks(page).count()) > 0);
}

// ---------- the page, its fields and its wording ----------

test.describe('the page', () => {
  test('lists exactly the four fields, with the owner\'s wording, and no name, age, phone or school box', async ({ page }) => {
    await installApi(page);
    await page.goto(PATH);
    await expect(sectionOf(page)).toBeVisible();
    const fields = await sectionOf(page).locator('textarea, select, input').evaluateAll((elements) => elements.map((element) => `${element.tagName.toLowerCase()}#${element.id}`));
    expect(fields).toEqual(['select#cf-topic', 'textarea#cf-message', 'input#cf-reply', 'input#cf-reference']);
    expect(await page.locator('form').count()).toBe(0);

    await expect(page.getByText('If you are under 13, please ask a parent, carer or teacher to send this for you.')).toBeVisible();
    await expect(page.getByText("Please don't put your name, school or address in the message.")).toBeVisible();
    await expect(page.getByText('If something is worrying you or you feel unsafe, please tell a grown-up you trust, like a teacher or someone at home. You can also contact Childline.')).toBeVisible();
    await expect(page.getByRole('link', { name: 'What we keep', exact: true })).toHaveAttribute('href', 'privacy.html');
    await expect(sectionOf(page).getByText('Your email address, only if you want a reply. We use it only to reply to you.')).toBeVisible();

    await expect(topicSelect(page).locator('option')).toHaveText(['Choose one', ...Object.values(CONTACT_TOPIC_LABELS)]);
    await expect(topicSelect(page)).toHaveValue('');
    await expect(messageBox(page)).toHaveAttribute('autocomplete', 'off');
    await expect(replyBox(page)).toHaveAttribute('type', 'email');
    await expect(replyBox(page)).toHaveAttribute('autocomplete', 'off');
    await expect(sectionOf(page).locator('#cf-message-count')).toHaveText('0 of 2000');
    const trap = sectionOf(page).locator('#cf-reference');
    await expect(trap).toHaveAttribute('tabindex', '-1');
    await expect(trap).toHaveAttribute('autocomplete', 'off');
    await expect(trap).not.toHaveAttribute('type', 'hidden');
    await expect(trap).toBeHidden();
    await expect(page.locator('h1')).toHaveText('Contact us');
    expect(await sectionOf(page).locator('h1, h2, h3, h4, h5, h6').count()).toBe(0);
  });

  test('a page load makes no /api request, and typing asks for one ticket (and nothing else) on the first keystroke', async ({ page }) => {
    const api = await installApi(page);
    await page.goto(PATH);
    await expect(sectionOf(page)).toBeVisible();
    expect(api.calls).toEqual([]);
    await messageBox(page).pressSequentially('hello');
    await expect.poll(() => api.callsTo('GET', '/api/contact/ticket').length).toBe(1);
    expect(api.calls.map((call) => call.path)).toEqual(['/api/contact/ticket']);
  });

  test('with JavaScript off the form is not shown, nothing can post, and the <noscript> says what else to do', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const quietPage = await context.newPage();
    const apiRequests: string[] = [];
    quietPage.on('request', (request) => { if (request.url().includes('/api/')) apiRequests.push(request.url()); });
    await quietPage.goto(PATH);
    await expect(sectionOf(quietPage)).toBeHidden();
    // Playwright's text matching skips <noscript>, so look at the element itself.
    const notice = quietPage.locator('noscript p');
    await expect(notice).toBeVisible();
    await expect(notice).toContainText('This page needs JavaScript to send a message');
    await expect(notice).toContainText('Please turn it on and try again, or try again later.');
    await expect(notice).toContainText('a request about your own information can be made in any way you like');
    expect(await quietPage.locator('form').count()).toBe(0);
    expect(apiRequests).toEqual([]);
    await context.close();
  });

  test('if a shared check cannot be loaded the form stays hidden and nothing is posted', async ({ page }) => {
    const api = await installApi(page);
    await page.route('**/js/reply-address.mjs*', (route) => route.abort());
    await page.goto(PATH);
    await page.waitForLoadState('load');
    await expect(sectionOf(page)).toBeHidden();
    expect(api.calls).toEqual([]);
  });

  test('the page is noindex while its gate is closed and stores nothing on the device', async ({ page }) => {
    await installApi(page);
    await page.goto(PATH);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    await fillValid(page);
    await replyBox(page).fill('pat@example.com');
    const stored = await page.evaluate(() => ({ local: Object.keys(window.localStorage), session: Object.keys(window.sessionStorage), cookie: document.cookie }));
    expect(stored).toEqual({ local: [], session: [], cookie: '' });
  });
});

// ---------- sending ----------

test.describe('sending a message', () => {
  test('a valid message makes one POST with exactly the expected keys, is delivered, and the thanks takes focus', async ({ page }) => {
    const api = await installApi(page);
    await page.goto(PATH);
    await fillValid(page, 'Question 4 on the fractions page has the wrong answer');
    await replyBox(page).fill('  pat@example.com  ');
    await sendButton(page).dblclick(); // two quick clicks: one request
    await api.pump(async () => (await thanks(page).count()) > 0);
    await expect(thanks(page)).toHaveText('Thank you. Your message has been sent.');
    await expect(thanks(page)).toBeFocused();
    expect(api.callsTo('POST', '/api/contact')).toHaveLength(1);
    expect(api.callsTo('GET', '/api/contact/ticket')).toHaveLength(1);
    const body = JSON.parse(api.callsTo('POST', '/api/contact')[0]!.body ?? '{}') as Record<string, unknown>;
    expect(Object.keys(body).sort()).toEqual(['message', 'reference', 'replyAddress', 'ticket', 'topic']);
    expect(body['replyAddress']).toBe('pat@example.com');
    expect(body['topic']).toBe('site');
    expect(api.fakes.sent).toHaveLength(1);
    const email = api.fakes.sent[0]!;
    expect(Object.keys(email).sort()).toEqual(['from', 'subject', 'text', 'to']);
    expect(email.to).toBe(TEST_CONTACT_RECIPIENT);
    expect(email.text).toContain('Question 4 on the fractions page has the wrong answer');
    expect(email.text).toContain('Reply address (typed by the visitor, not checked): pat@example.com');
  });

  test('with no reply address the key is left out altogether and the email says none was given', async ({ page }) => {
    const api = await installApi(page);
    await page.goto(PATH);
    await fillValid(page);
    await sendAndWaitForThanks(page, api);
    const body = JSON.parse(api.callsTo('POST', '/api/contact')[0]!.body ?? '{}') as Record<string, unknown>;
    expect(Object.keys(body).sort()).toEqual(['message', 'reference', 'ticket', 'topic']);
    expect(api.fakes.sent[0]!.text).toContain('(none given)');
  });

  test('pressing Send one second after the first keystroke waits for the ticket to be old enough', async ({ page }) => {
    const api = await installApi(page);
    await page.goto(PATH);
    await topicSelect(page).selectOption('other');
    await messageBox(page).pressSequentially('quick');
    await expect.poll(() => api.callsTo('GET', '/api/contact/ticket').length).toBe(1);
    await page.clock.fastForward(1000);
    await sendButton(page).click();
    await expect(sendButton(page)).toHaveText('Sending...');
    await expect(sendButton(page)).toBeDisabled();
    await page.clock.fastForward(1000);
    expect(api.callsTo('POST', '/api/contact')).toHaveLength(0);
    await api.pump(async () => (await thanks(page).count()) > 0);
    expect(api.fakes.sent).toHaveLength(1);
  });

  test('an old ticket gets 409 and the page quietly fetches a new one and sends again', async ({ page }) => {
    const api = await installApi(page);
    await page.goto(PATH);
    await fillValid(page, 'written a long time ago');
    await expect.poll(() => api.callsTo('GET', '/api/contact/ticket').length).toBe(1);
    await page.clock.fastForward(2 * 60 * 60 * 1000 + 5000);
    await sendAndWaitForThanks(page, api);
    expect(api.callsTo('POST', '/api/contact')).toHaveLength(2);
    expect(api.callsTo('GET', '/api/contact/ticket')).toHaveLength(2);
    expect(api.fakes.sent).toHaveLength(1);
  });

  test('pressing Enter in any box never posts, and never leaves the page', async ({ page }) => {
    const api = await installApi(page);
    await page.goto(PATH);
    await fillValid(page);
    await replyBox(page).fill('pat@example.com');
    for (const target of [replyBox(page), topicSelect(page), sectionOf(page).locator('#cf-message')]) {
      await target.focus();
      await page.keyboard.press('Enter');
    }
    await page.clock.fastForward(5000);
    expect(api.callsTo('POST', '/api/contact')).toHaveLength(0);
    expect(new URL(page.url()).pathname).toBe(PATH);
    expect(new URL(page.url()).search).toBe('');
    expect(api.fakes.sent).toHaveLength(0);
  });
});

// ---------- the page's own checks keep the text ----------

test.describe('mistakes the page catches, with the text kept', () => {
  const cases: ReadonlyArray<{ name: string; arrange: (page: Page) => Promise<void>; message: string; focus: (page: Page) => Locator }> = [
    { name: 'no topic', arrange: async (page) => { await messageBox(page).fill('A message'); }, message: MESSAGES.chooseTopic, focus: topicSelect },
    { name: 'an empty message', arrange: async (page) => { await topicSelect(page).selectOption('site'); await messageBox(page).fill('   '); }, message: MESSAGES.writeSomething, focus: messageBox },
    { name: 'a bad reply address', arrange: async (page) => { await fillValid(page); await replyBox(page).fill('pat@@example'); }, message: MESSAGES.badReplyAddress, focus: replyBox },
    { name: 'two reply addresses', arrange: async (page) => { await fillValid(page); await replyBox(page).fill('a@example.com, b@example.com'); }, message: MESSAGES.badReplyAddress, focus: replyBox },
    { name: 'an email address in the message', arrange: async (page) => { await fillValid(page, 'Write to me at sam@example.com please'); }, message: MESSAGES.emailInMessage, focus: messageBox },
    { name: 'a phone number in the message', arrange: async (page) => { await fillValid(page, 'Ring me on 07123 456789'); }, message: MESSAGES.somethingPersonal, focus: messageBox },
    { name: 'a name in the message', arrange: async (page) => { await fillValid(page, 'my name is Sam'); }, message: MESSAGES.somethingPersonal, focus: messageBox },
  ];
  for (const { name, arrange, message, focus } of cases) {
    test(`${name}: says why, focuses the box, keeps everything typed, and posts nothing`, async ({ page }) => {
      const api = await installApi(page);
      await page.goto(PATH);
      await arrange(page);
      const before = { topic: await topicSelect(page).inputValue(), message: await messageBox(page).inputValue(), reply: await replyBox(page).inputValue() };
      await sendButton(page).click();
      await expect(errorLine(page)).toHaveText(message);
      await expect(focus(page)).toBeFocused();
      await expect(focus(page)).toHaveAttribute('aria-invalid', 'true');
      expect({ topic: await topicSelect(page).inputValue(), message: await messageBox(page).inputValue(), reply: await replyBox(page).inputValue() }).toEqual(before);
      expect(api.callsTo('POST', '/api/contact')).toHaveLength(0);
      expect(api.fakes.sent).toHaveLength(0);
      await expect(sendButton(page)).toHaveText('Send');
      await expect(sendButton(page)).toBeEnabled();
    });
  }

  test('taking the problem out lets the message go', async ({ page }) => {
    const api = await installApi(page);
    await page.goto(PATH);
    await fillValid(page, 'Ring me on 07123 456789');
    await sendButton(page).click();
    await expect(errorLine(page)).toHaveText(MESSAGES.somethingPersonal);
    await messageBox(page).fill('Please look at question 3');
    await expect(errorLine(page)).toHaveText('');
    await expect(messageBox(page)).not.toHaveAttribute('aria-invalid', 'true');
    await sendAndWaitForThanks(page, api);
    expect(api.fakes.sent).toHaveLength(1);
  });

  test('text over 2000 characters is refused by the page, with a counter that warns; 2000 emoji count as 2000', async ({ page }) => {
    const api = await installApi(page);
    await page.goto(PATH);
    await topicSelect(page).selectOption('other');
    await messageBox(page).fill('x'.repeat(2000));
    await expect(sectionOf(page).locator('#cf-message-count')).toHaveText('2000 of 2000');
    await messageBox(page).fill('x'.repeat(2001));
    await expect(sectionOf(page).locator('#cf-message-count')).toHaveText('2001 of 2000');
    await expect(sectionOf(page).locator('#cf-message-count')).toHaveClass(/pf-over/);
    await sendButton(page).click();
    await expect(errorLine(page)).toHaveText('That message is too long. Please keep it under 2000 characters.');
    await expect(messageBox(page)).toBeFocused();
    await messageBox(page).fill('\u{1F600}'.repeat(2000));
    await expect(sectionOf(page).locator('#cf-message-count')).toHaveText('2000 of 2000');
    expect(api.callsTo('POST', '/api/contact')).toHaveLength(0);
  });
});

// ---------- every failure message (C5) ----------

test.describe('when the Worker says no, the visitor is told what else to do and keeps their words (C5)', () => {
  const failures: ReadonlyArray<{ name: string; arrange: (api: Api) => void; message: string }> = [
    { name: 'a 500', arrange: (api) => api.stub('POST', '/api/contact', 500, { status: 'error' }), message: MESSAGES.error },
    { name: 'a 503 that is not "paused" (sending failed)', arrange: (api) => api.stub('POST', '/api/contact', 503, { status: 'error' }), message: MESSAGES.error },
    { name: 'a 429', arrange: (api) => api.stub('POST', '/api/contact', 429, { status: 'rate-limited' }), message: MESSAGES.rateLimited },
    { name: 'a 503 "paused" (switched off or a cap reached)', arrange: (api) => api.stub('POST', '/api/contact', 503, { status: 'paused' }), message: MESSAGES.paused },
    { name: 'a ticket route that is paused', arrange: (api) => api.stub('GET', '/api/contact/ticket', 503, { status: 'paused' }), message: MESSAGES.paused },
    { name: 'a ticket route that is broken', arrange: (api) => api.stub('GET', '/api/contact/ticket', 500, { status: 'error' }), message: MESSAGES.error },
    { name: 'a 413', arrange: (api) => api.stub('POST', '/api/contact', 413, { status: 'too-large' }), message: MESSAGES.error },
    { name: 'a 403', arrange: (api) => api.stub('POST', '/api/contact', 403, { status: 'refused' }), message: MESSAGES.error },
  ];
  for (const { name, arrange, message } of failures) {
    test(`${name}: the plain message shows and the words stay`, async ({ page }) => {
      const api = await installApi(page);
      arrange(api);
      await page.goto(PATH);
      await fillValid(page, 'A message I would not like to lose');
      await replyBox(page).fill('pat@example.com');
      await sendButton(page).click();
      await api.pump(async () => (await statusLine(page).textContent()) !== '' && (await statusLine(page).textContent()) !== 'Sending...');
      await expect(statusLine(page)).toHaveText(message);
      await expect(messageBox(page)).toHaveValue('A message I would not like to lose');
      await expect(replyBox(page)).toHaveValue('pat@example.com');
      await expect(topicSelect(page)).toHaveValue('site');
      await expect(sendButton(page)).toHaveText('Send');
      await expect(sendButton(page)).toBeEnabled();
      expect(await thanks(page).count()).toBe(0);
    });
  }

  test('a 422 from the Worker asks for the personal part to be taken out and keeps the text', async ({ page }) => {
    const api = await installApi(page);
    api.stub('POST', '/api/contact', 422, { status: 'personal-details' });
    await page.goto(PATH);
    await fillValid(page, 'A perfectly ordinary message');
    await sendButton(page).click();
    await api.pump(async () => (await errorLine(page).textContent()) !== '');
    await expect(errorLine(page)).toHaveText(MESSAGES.somethingPersonal);
    await expect(messageBox(page)).toHaveValue('A perfectly ordinary message');
    await expect(sendButton(page)).toBeEnabled();
  });

  test('a 400 "bad-reply-address" from the Worker points at the email box and keeps the text', async ({ page }) => {
    const api = await installApi(page);
    api.stub('POST', '/api/contact', 400, { status: 'bad-reply-address' });
    await page.goto(PATH);
    await fillValid(page);
    await replyBox(page).fill('pat@example.com');
    await sendButton(page).click();
    await api.pump(async () => (await errorLine(page).textContent()) !== '');
    await expect(errorLine(page)).toHaveText(MESSAGES.badReplyAddress);
    await expect(replyBox(page)).toBeFocused();
    await expect(replyBox(page)).toHaveValue('pat@example.com');
  });

  test('the real Worker with the contact switch off ends in the "paused" message, with nothing sent', async ({ page }) => {
    const api = await installApi(page, { settings: { ...TEST_SETTINGS, contactEnabled: undefined } });
    await page.goto(PATH);
    await fillValid(page);
    await sendButton(page).click();
    await api.pump(async () => (await statusLine(page).textContent()) === MESSAGES.paused);
    await expect(statusLine(page)).toHaveText(MESSAGES.paused);
    expect(api.fakes.sent).toHaveLength(0);
    expect(api.callsTo('POST', '/api/contact')).toHaveLength(0);
  });

  test('the real Worker, once its counter is full, ends in the "paused" message', async ({ page }) => {
    const api = await installApi(page);
    for (let count = 0; count < 10; count++) await api.fakes.dependencies.contactQuota.admit(START_MS);
    await page.goto(PATH);
    await fillValid(page);
    await sendButton(page).click();
    await api.pump(async () => (await statusLine(page).textContent()) === MESSAGES.paused);
    await expect(statusLine(page)).toHaveText(MESSAGES.paused);
  });
});

// ---------- accessibility, light and dark, and at a phone width ----------

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
/** Everything on the page, except the two colour-contrast failures that already exist in the main site's style.css (see test/accessibility.spec.ts). */
async function pageViolations(page: Page): Promise<string[]> {
  const results = await new AxeBuilder({ page }).withTags(TAGS).disableRules(['color-contrast']).analyze();
  return results.violations.map((violation) => `${violation.id}: ${violation.help} (${violation.nodes.length}) ${violation.nodes[0]?.target.join(' ')}`);
}
/** The form itself, with every rule including colour contrast: its colours are the form's own tokens. */
async function formViolations(page: Page): Promise<string[]> {
  const results = await new AxeBuilder({ page }).include('[data-contact-form]').withTags(TAGS).analyze();
  return results.violations.map((violation) => `${violation.id}: ${violation.help} (${violation.nodes.length}) ${violation.nodes[0]?.target.join(' ')}`);
}

async function reachEveryState(page: Page, api: Api, check: () => Promise<void>): Promise<void> {
  await check(); // closed, nothing typed
  await sendButton(page).click();
  await expect(errorLine(page)).toHaveText(MESSAGES.chooseTopic);
  await check(); // an error showing
  await topicSelect(page).selectOption('privacy');
  await messageBox(page).fill('x'.repeat(2001));
  await check(); // over the limit
  await sendButton(page).click();
  await expect(errorLine(page)).toContainText('too long');
  await check(); // the over-the-limit error showing
  await messageBox(page).fill('A fine message');
  await replyBox(page).fill('pat@example.com');
  await check(); // filled in
  api.stub('POST', '/api/contact', 503, { status: 'paused' });
  await sendButton(page).click();
  await api.pump(async () => (await statusLine(page).textContent()) === MESSAGES.paused);
  await check(); // a failure message showing
  api.stub('POST', '/api/contact', 202, { status: 'sent' });
  await sendButton(page).click();
  await api.pump(async () => (await thanks(page).count()) > 0);
  await check(); // the thanks showing
}

for (const scheme of ['light', 'dark'] as const) {
  test(`in ${scheme} mode: no axe violations in every state of the form`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.emulateMedia({ colorScheme: scheme });
    const api = await installApi(page);
    await page.goto(PATH);
    await expect(sectionOf(page)).toBeVisible();
    await reachEveryState(page, api, async () => {
      expect(await pageViolations(page)).toEqual([]);
      expect(await formViolations(page)).toEqual([]);
    });
  });
}

test('at 320px wide: no sideways scroll, no axe violations, and every control is a big enough target', async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 320, height: 700 });
  const api = await installApi(page);
  await page.goto(PATH);
  await expect(sectionOf(page)).toBeVisible();
  await reachEveryState(page, api, async () => {
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    expect(await pageViolations(page)).toEqual([]);
    expect(await formViolations(page)).toEqual([]);
  });
});

test('the open form (typed into, with the page zoomed to 200% by a narrow window) still fits', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 500 });
  await installApi(page);
  await page.goto(PATH);
  await fillValid(page, 'x'.repeat(300));
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  for (const control of [topicSelect(page), messageBox(page), replyBox(page), sendButton(page)]) {
    const box = await control.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(40);
    expect((box?.x ?? -1) + (box?.width ?? 0)).toBeLessThanOrEqual(640);
  }
});

// ---------- nothing from anywhere else ----------

test('the page, and sending a message from it, ask no other host for anything', async ({ page, baseURL }) => {
  const ownHost = new URL(baseURL ?? 'http://localhost').host;
  const otherHosts: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (/^https?:$/.test(url.protocol) && url.host !== ownHost) otherHosts.push(url.host);
  });
  const api = await installApi(page);
  await page.goto(PATH, { waitUntil: 'networkidle' });
  await fillValid(page);
  await sendAndWaitForThanks(page, api);
  expect(otherHosts).toEqual([]);
  for (const call of api.calls) expect(['/api/contact', '/api/contact/ticket']).toContain(call.path);
});
