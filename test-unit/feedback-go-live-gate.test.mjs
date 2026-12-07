// The contact form ("Tell us about this page") must not send, count or email anything until it has had its security
// review. worker/go-live-gate.ts holds one named constant for that. While it is false, the Worker's own switches are
// forced off whatever the Cloudflare secrets say, so every route answers "paused".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadWorker, loadFakes } from './support/worker-loader.mjs';
import { checkBuiltPrivacyPage, findPrivacyPlaceholders, readSendingApproved } from '../scripts/privacy-placeholders.mjs';
import { fileURLToPath } from 'node:url';

const { FEEDBACK_SENDING_APPROVED, applyGoLiveGate } = await loadWorker('go-live-gate');
const { handleFeedbackRequest } = await loadWorker('handler');
const { issueTicket } = await loadWorker('crypto');
const { makeFakes, makeRequest, TEST_SETTINGS, TEST_PAGE_PATH } = await loadFakes();

// Opened 7 Dec 2026: security-engineer release check done (code passed; its conditions were the DPIA, signed 7 Dec,
// and the privacy line following this flag). The Cloudflare switches still keep it paused until the owner sets them.
test('the shipped gate is open now the security review and DPIA are done', () => {
  assert.equal(FEEDBACK_SENDING_APPROVED, true);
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
  const ticket = await issueTicket(TEST_SETTINGS.ticketKey, fakes.clock.nowMs - 5000, 'feedback');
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

// ---------- the privacy page's placeholders must be filled in before the form can send (F5) ----------

const repoRoot = fileURLToPath(new URL('..', import.meta.url));

test('the build reads the same gate value the Worker uses', () => {
  assert.equal(readSendingApproved(repoRoot), FEEDBACK_SENDING_APPROVED);
});

test('once the gate is approved the privacy page may have no placeholder, and the build fails if it does', () => {
  const built = readFileSync(new URL('../public/privacy.html', import.meta.url), 'utf8');
  if (FEEDBACK_SENDING_APPROVED) assert.deepEqual(findPrivacyPlaceholders(built), [], 'approving the gate needs the owner wording filled in');
  if (findPrivacyPlaceholders(built).length > 0) assert.throws(() => checkBuiltPrivacyPage(repoRoot, true), /placeholder/i, 'with a placeholder on the page, an open gate fails the build');
  if (!FEEDBACK_SENDING_APPROVED) assert.doesNotThrow(() => checkBuiltPrivacyPage(repoRoot, false));
});
