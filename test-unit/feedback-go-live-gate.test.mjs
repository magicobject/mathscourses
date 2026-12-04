// The contact form ("Tell us about this page") must not send, count or email anything until it has had its security
// review. worker/go-live-gate.ts holds one named constant for that. While it is false, the Worker's own switches are
// forced off whatever the Cloudflare secrets say, so every route answers "paused".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadWorker, loadFakes } from './support/worker-loader.mjs';

const { FEEDBACK_SENDING_APPROVED, applyGoLiveGate } = await loadWorker('go-live-gate');
const { handleFeedbackRequest } = await loadWorker('handler');
const { issueTicket } = await loadWorker('crypto');
const { makeFakes, makeRequest, TEST_SETTINGS, TEST_PAGE_PATH } = await loadFakes();

test('the shipped gate is closed until the security review is done', () => {
  assert.equal(FEEDBACK_SENDING_APPROVED, false);
});

test('a closed gate forces both switches off even when the secrets say "true"', () => {
  const gated = applyGoLiveGate({ ...TEST_SETTINGS, feedbackEnabled: 'true', ratingEnabled: 'true' }, false);
  assert.equal(gated.feedbackEnabled, undefined);
  assert.equal(gated.ratingEnabled, undefined);
  assert.equal(gated.feedbackTo, TEST_SETTINGS.feedbackTo, 'other settings pass through untouched');
});

test('an open gate leaves the secrets in charge', () => {
  const settings = { ...TEST_SETTINGS, feedbackEnabled: 'true', ratingEnabled: 'true' };
  assert.deepEqual(applyGoLiveGate(settings, true), settings);
});

test('with the gate closed, a well-formed note is answered "paused" and nothing is emailed', async () => {
  const fakes = makeFakes();
  const gated = applyGoLiveGate({ ...TEST_SETTINGS, feedbackEnabled: 'true', ratingEnabled: 'true' }, false);
  const ticket = await issueTicket(TEST_SETTINGS.ticketKey, fakes.clock.nowMs - 5000);
  const body = JSON.stringify({ ticket, pagePath: TEST_PAGE_PATH, role: 'student', liked: 'Nice page', problem: '', improve: '', reference: '' });
  const response = await handleFeedbackRequest(makeRequest('/api/feedback', { body }), gated, fakes.dependencies);
  assert.equal(response.status, 503);
  assert.equal(JSON.parse(await response.text()).status, 'paused');
  assert.equal(fakes.sent.length, 0);
});

test('the Worker entry point applies the gate to its settings', () => {
  const entry = readFileSync(new URL('../worker/index.ts', import.meta.url), 'utf8');
  assert.match(entry, /applyGoLiveGate\(/);
});
