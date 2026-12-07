// The Worker's request logic, driven with fake email, counters, limiters and clock (spec AC9 to AC17, AC30 to AC40,
// AC42 to AC51, AC62 to AC66, AC72 to AC74, AC79 to AC81, AC83, AC87, AC89). No real email is ever sent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadWorker, loadFakes } from './support/worker-loader.mjs';

const { handleFeedbackRequest } = await loadWorker('handler');
const { issueTicket } = await loadWorker('crypto');
const fakesModule = await loadFakes();
const { makeFakes, makeRequest, TEST_SETTINGS, TEST_PAGE_PATH, TEST_RECIPIENT, TEST_START_MS } = fakesModule;

const handle = (fakes, request, settings = TEST_SETTINGS) => handleFeedbackRequest(request, settings, fakes.dependencies);
const json = async (response) => JSON.parse(await response.text());

async function sendNote(fakes, overrides = {}, options = {}) {
  const settings = options.settings ?? TEST_SETTINGS;
  const ticket = options.ticket ?? await issueTicket(TEST_SETTINGS.ticketKey, fakes.clock.nowMs - (options.ageMs ?? 5000), 'feedback');
  const note = { ticket, pagePath: TEST_PAGE_PATH, role: 'student', liked: 'Nice page', problem: '', improve: '', reference: '', ...overrides };
  const body = options.rawBody ?? JSON.stringify(note);
  return handle(fakes, makeRequest('/api/feedback', { body, headers: options.headers }), settings);
}
const sendRating = (fakes, overrides = {}, options = {}) =>
  handle(fakes, makeRequest('/api/rating', { body: options.rawBody ?? JSON.stringify({ pagePath: TEST_PAGE_PATH, rating: 'happy', ...overrides }), headers: options.headers }), options.settings ?? TEST_SETTINGS);

const REQUIRED_HEADERS = {
  'content-security-policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'",
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'no-referrer',
  'cache-control': 'no-store',
  'content-type': 'application/json',
};
function assertWorkerHeaders(response, label) {
  for (const [name, value] of Object.entries(REQUIRED_HEADERS)) assert.equal(response.headers.get(name), value, `${label}: ${name}`);
  assert.match(response.headers.get('strict-transport-security') ?? '', /max-age=\d+/, `${label}: HSTS`);
  for (const [name] of response.headers) assert.ok(!name.startsWith('access-control-'), `${label}: no CORS header ${name}`);
}

test('a good note is emailed once, with a fixed sender and recipient, and the reply is fixed (AC8, AC16)', async () => {
  const fakes = makeFakes();
  const response = await sendNote(fakes, { rating: 'unhappy' });
  assert.equal(response.status, 202);
  assert.deepEqual(await json(response), { status: 'sent' });
  assert.equal(fakes.sent.length, 1);
  assert.equal(fakes.sent[0].to, TEST_RECIPIENT);
  assert.equal(fakes.sent[0].from, 'feedback@mathscourses.uk');
  assert.equal(fakes.sent[0].subject, 'Feedback: Fractions');
  assert.ok(fakes.sent[0].text.includes('Rating: Unhappy'));
  assert.deepEqual(fakes.logs, [{ outcome: 'sent', status: 202, errorCode: 'none' }]);
  assert.equal(fakes.ratingStoreCalls.count, 0, 'a rating line in a note does not add to the counts');
});

test('only POST reaches the note route and only GET the ticket route (AC12)', async () => {
  const fakes = makeFakes();
  for (const method of ['GET', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']) {
    const response = await handle(fakes, makeRequest('/api/feedback', { method }));
    assert.equal(response.status, 405, method);
    assertWorkerHeaders(response, method);
  }
  for (const method of ['POST', 'PUT', 'DELETE', 'OPTIONS', 'HEAD']) {
    assert.equal((await handle(fakes, makeRequest('/api/feedback/ticket', { method }))).status, 405, `ticket ${method}`);
  }
  assert.equal(fakes.sent.length, 0);
});

test('other content types are refused (AC39)', async () => {
  const fakes = makeFakes();
  for (const contentType of ['application/x-www-form-urlencoded', 'multipart/form-data; boundary=x', 'text/plain', 'application/json5', 'text/json', null]) {
    const response = await sendNote(fakes, {}, { headers: { 'Content-Type': contentType } });
    assert.equal(response.status, 415, String(contentType));
  }
  assert.equal((await sendNote(fakes, {}, { headers: { 'Content-Type': 'application/json; charset=utf-8' } })).status, 202);
  assert.equal(fakes.sent.length, 1);
});

test('bad inputs are refused with 400 and send nothing (AC13)', async () => {
  const fakes = makeFakes();
  const bad = [
    { extra: 'x' }, { title: 'Forged title' }, { role: 'admin' }, { role: 'student\nBcc: x@example.invalid' }, { liked: 7 },
    { liked: '', problem: '', improve: '' }, { liked: '   ' }, { liked: 'x'.repeat(1001) }, { pagePath: TEST_PAGE_PATH + '/' },
    { rating: '' }, { rating: null }, { rating: 'happy\r\nBcc: x@example.invalid' }, { reference: 5 },
  ];
  for (const overrides of bad) {
    const response = await sendNote(fakes, overrides);
    assert.equal(response.status, 400, JSON.stringify(overrides).slice(0, 80));
    assert.deepEqual(await json(response), { status: 'invalid' });
  }
  for (const rawBody of ['', 'not json', '[]', 'null', '{"a":1,"a":2}', '{"ticket":"x"', '{"pagePath":"/x","pagePath":"/y"}']) {
    assert.equal((await sendNote(fakes, {}, { rawBody })).status, 400, rawBody);
  }
  assert.equal(fakes.sent.length, 0);
});

test('paths that are not in the build list are refused, including look-alikes (AC34)', async () => {
  const fakes = makeFakes();
  const paths = [
    '', '/', '/courses/gcse/fractions', '/courses/gcse/fractions.html/', '/courses/gcse/../gcse/fractions.html', '/courses/gcse/%66ractions.html',
    '/Courses/gcse/fractions.html', 'https://mathscourses.uk/courses/gcse/fractions.html', 'https://evil.example/courses/gcse/fractions.html',
    '//evil.example/courses/gcse/fractions.html', '/courses/gcse/fractions.html?x=1', '/courses/gcse/fractions.html#a', ' /courses/gcse/fractions.html',
    '/index.html', '/courses/gcse/key/fractions.html', '__proto__', 'constructor',
  ];
  for (const pagePath of paths) assert.equal((await sendNote(fakes, { pagePath })).status, 400, JSON.stringify(pagePath));
  for (const pagePath of paths) assert.equal((await sendRating(fakes, { pagePath })).status, 400, `rating ${JSON.stringify(pagePath)}`);
  assert.equal(fakes.sent.length, 0);
  assert.equal(fakes.ratingStoreCalls.count, 0);
});

test('the title and link in the email come from the build list, never from the request (AC34, AC35)', async () => {
  const fakes = makeFakes();
  assert.equal((await sendNote(fakes, { title: 'Forged' })).status, 400, 'a supplied title is an unknown field');
  await sendNote(fakes, { liked: 'https://evil.example/x' });
  assert.equal(fakes.sent[0].subject, 'Feedback: Fractions');
  assert.ok(fakes.sent[0].text.includes(`Link: https://mathscourses.uk${TEST_PAGE_PATH}`));
});

test('a filled spam trap, a bad ticket and a too-fresh ticket all get 202 and send nothing (AC14)', async () => {
  const fakes = makeFakes();
  const goodTicket = await issueTicket(TEST_SETTINGS.ticketKey, fakes.clock.nowMs - 5000, 'feedback');
  const cases = [
    await sendNote(fakes, { reference: 'I am a bot' }),
    await sendNote(fakes, {}, { ticket: 'garbage' }),
    await sendNote(fakes, {}, { ticket: goodTicket.slice(0, -1) + (goodTicket.endsWith('0') ? '1' : '0') }),
    await sendNote(fakes, {}, { ageMs: 2999 }),
    await sendNote(fakes, {}, { ticket: await issueTicket('wrong-key', fakes.clock.nowMs - 5000, 'feedback') }),
    await sendNote(fakes, {}, { ticket: await issueTicket(TEST_SETTINGS.ticketKey, fakes.clock.nowMs - 5000, 'contact') }),
  ];
  for (const response of cases) {
    assert.equal(response.status, 202);
    assert.deepEqual(await json(response), { status: 'sent' }, 'the same reply as a real one');
  }
  assert.equal(fakes.sent.length, 0);
  assert.equal(fakes.limiterKeys.feedback.length, 0, 'dropped before any counter is touched');
});

test('a ticket over two hours old gets 409 so the page can fetch a new one (AC43)', async () => {
  const fakes = makeFakes();
  const response = await sendNote(fakes, {}, { ageMs: 2 * 3600_000 + 1 });
  assert.equal(response.status, 409);
  assert.deepEqual(await json(response), { status: 'ticket-expired' });
  assert.equal((await sendNote(fakes, {}, { ageMs: 2 * 3600_000 })).status, 202);
  assert.equal(fakes.sent.length, 1);
});

test('the ticket route hands out a ticket the note route accepts after three seconds (AC43, AC44)', async () => {
  const fakes = makeFakes();
  const ticketResponse = await handle(fakes, makeRequest('/api/feedback/ticket', { method: 'GET' }));
  assert.equal(ticketResponse.status, 200);
  assertWorkerHeaders(ticketResponse, 'ticket');
  const { ticket } = await json(ticketResponse);
  assert.equal((await sendNote(fakes, {}, { ticket })).status, 202);
  assert.equal(fakes.sent.length, 0, 'too fresh: silently dropped');
  fakes.clock.nowMs += 3000;
  assert.equal((await sendNote(fakes, {}, { ticket })).status, 202);
  assert.equal(fakes.sent.length, 1);
});

test('after a key rotation the previous key still works for the overlap, then not (AC43)', async () => {
  const fakes = makeFakes();
  const oldTicket = await issueTicket('the-old-key', fakes.clock.nowMs - 5000, 'feedback');
  const rotated = { ...TEST_SETTINGS, ticketKey: 'the-new-key', ticketKeyPrevious: 'the-old-key' };
  assert.equal((await sendNote(fakes, {}, { ticket: oldTicket, settings: rotated })).status, 202);
  assert.equal(fakes.sent.length, 1);
  const afterOverlap = { ...rotated, ticketKeyPrevious: undefined };
  await sendNote(fakes, {}, { ticket: oldTicket, settings: afterOverlap });
  assert.equal(fakes.sent.length, 1, 'refused once the previous key is removed');
});

test('a ticket handed out before tickets named their form gets 409, so the page fetches a new one; nothing is sent', async () => {
  const fakes = makeFakes();
  const body = `v1.${fakes.clock.nowMs - 5000}`;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(TEST_SETTINGS.ticketKey), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = [...new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body)))].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  const response = await sendNote(fakes, {}, { ticket: `${body}.${signature}` });
  assert.equal(response.status, 409);
  assert.equal(fakes.sent.length, 0);
});

test('the per-address burst limit refuses with 429 and a different address is not affected (AC15)', async () => {
  const fakes = makeFakes();
  fakes.behaviour.feedbackLimiter = 'deny';
  const response = await sendNote(fakes);
  assert.equal(response.status, 429);
  assert.deepEqual(await json(response), { status: 'rate-limited' });
  assert.equal(fakes.sent.length, 0);
  fakes.behaviour.feedbackLimiter = 'allow';
  assert.equal((await sendNote(fakes, {}, { headers: { 'CF-Connecting-IP': '198.51.100.9' } })).status, 202);
});

test('the limiter only ever sees an HMAC key: it changes by day and address and holds no address (AC42)', async () => {
  const fakes = makeFakes();
  await sendNote(fakes);
  await sendNote(fakes, {}, { headers: { 'CF-Connecting-IP': '198.51.100.9' } });
  fakes.clock.nowMs += 86_400_000;
  await sendNote(fakes);
  const keys = fakes.limiterKeys.feedback;
  assert.equal(new Set(keys).size, 3);
  for (const key of keys) {
    assert.match(key, /^[0-9a-f]{64}$/);
    assert.ok(!key.includes('203.0.113.7') && !key.includes('198.51.100.9'));
  }
  assert.ok(!JSON.stringify(fakes.quotaKv.entries) .includes('203.0.113'));
});

test('the worldwide cap: 60 an hour and 200 a day, one alert a day, rolling over correctly (AC30, AC31, AC32)', async () => {
  const fakes = makeFakes();
  for (let note = 1; note <= 60; note++) assert.equal((await sendNote(fakes)).status, 202, `note ${note}`);
  assert.equal(fakes.sent.length, 60);
  const sixtyFirst = await sendNote(fakes);
  assert.equal(sixtyFirst.status, 503);
  assert.deepEqual(await json(sixtyFirst), { status: 'paused' });
  assert.equal(fakes.sent.length, 61, 'the 61st note is not sent; one cap alert is');
  assert.ok(!fakes.sent[60].text.includes('Nice page'), 'the alert holds no note content');
  await sendNote(fakes);
  await sendNote(fakes);
  assert.equal(fakes.sent.length, 61, 'no second alert the same day');

  // Hour by hour up to the daily cap: the next hours open up, then the day is full.
  let sentNotes = 60;
  for (let hour = 1; sentNotes < 200; hour++) {
    fakes.clock.nowMs = TEST_START_MS + hour * 3600_000;
    for (let note = 0; note < 60 && sentNotes < 200; note++) {
      assert.equal((await sendNote(fakes)).status, 202);
      sentNotes++;
    }
  }
  const hourLater = TEST_START_MS + 4 * 3600_000;
  fakes.clock.nowMs = hourLater;
  assert.equal((await sendNote(fakes)).status, 503, 'the 201st note of the day');
  fakes.clock.nowMs = Date.UTC(2026, 11, 4, 0, 0, 1);
  assert.equal((await sendNote(fakes)).status, 202, 'the next UTC day opens again');
  assert.deepEqual(Object.keys(fakes.quotaKv.get('quota')).sort(), ['capAlertSent', 'dayCount', 'hourCount', 'hourStart', 'utcDay']);
  assert.deepEqual([...fakes.quotaKv.entries.keys()], ['quota']);
});

test('fail closed: every dependency that errors means 503 and no note is sent (AC30)', async () => {
  for (const [label, arrange] of [
    ['quota', (fakes) => { fakes.behaviour.quotaThrows = true; }],
    ['limiter', (fakes) => { fakes.behaviour.feedbackLimiter = 'throw'; }],
    ['page list', (fakes) => { fakes.behaviour.pageListFails = true; }],
    ['mail', (fakes) => { fakes.behaviour.sendFails = true; }],
  ]) {
    const fakes = makeFakes();
    arrange(fakes);
    const response = await sendNote(fakes);
    assert.equal(response.status, 503, label);
    assert.deepEqual(await json(response), { status: 'error' }, label);
    assertWorkerHeaders(response, label);
    assert.equal(fakes.sent.length, 0, label);
  }
});

test('fail closed: a missing secret or recipient means 503, never a send (AC30)', async () => {
  for (const missing of ['ticketKey', 'ipHashKey', 'feedbackTo']) {
    const fakes = makeFakes();
    const response = await sendNote(fakes, {}, { settings: { ...TEST_SETTINGS, [missing]: undefined } });
    assert.equal(response.status, 503, missing);
    assert.equal(fakes.sent.length, 0, missing);
  }
  const fakes = makeFakes();
  assert.equal((await sendNote(fakes, {}, { settings: { ...TEST_SETTINGS, feedbackTo: 'a@b.com\nBcc: c@d.com' } })).status, 503);
});

test('kill switch: all routes are paused unless FEEDBACK_ENABLED is exactly "true", and missing means paused (AC48, AC60, AC83)', async () => {
  for (const value of [undefined, '', 'false', 'TRUE', 'yes', '1', ' true']) {
    const fakes = makeFakes();
    const settings = { ...TEST_SETTINGS, feedbackEnabled: value };
    const note = await sendNote(fakes, {}, { settings });
    const ticket = await handle(fakes, makeRequest('/api/feedback/ticket', { method: 'GET' }), settings);
    const rating = await sendRating(fakes, {}, { settings });
    for (const response of [note, ticket, rating]) assert.equal(response.status, 503, String(value));
    assert.deepEqual(await json(note), { status: 'paused' });
    assert.deepEqual(await json(ticket), { status: 'paused' });
    assert.deepEqual(await json(rating), { status: 'paused' });
    assert.equal(fakes.sent.length, 0);
    assert.equal(fakes.ratingStoreCalls.count, 0);
  }
});

test('RATING_ENABLED pauses ratings only; the form and the ticket keep working (AC83)', async () => {
  for (const value of [undefined, '', 'false']) {
    const fakes = makeFakes();
    const settings = { ...TEST_SETTINGS, ratingEnabled: value };
    assert.deepEqual(await json(await sendRating(fakes, {}, { settings })), { status: 'paused' });
    assert.equal(fakes.ratingStoreCalls.count, 0);
    assert.equal((await sendNote(fakes, {}, { settings })).status, 202);
    assert.equal((await handle(fakes, makeRequest('/api/feedback/ticket', { method: 'GET' }), settings)).status, 200);
    assert.equal(fakes.sent.length, 1);
  }
});

test('same-origin only: wrong, missing and http origins are refused, OPTIONS is 405, no CORS headers ever (AC38)', async () => {
  const fakes = makeFakes();
  const cases = [
    { Origin: 'https://evil.example' }, { Origin: null }, { Origin: 'http://mathscourses.uk' }, { Origin: 'https://mathscourses.uk.evil.example' },
    { Origin: 'https://mathscourses.uk:8443' }, { Origin: 'null' }, { 'Sec-Fetch-Site': 'cross-site' }, { 'Sec-Fetch-Site': 'same-site' }, { 'Sec-Fetch-Site': 'none' },
  ];
  for (const headers of cases) {
    const note = await sendNote(fakes, {}, { headers });
    const rating = await sendRating(fakes, {}, { headers });
    assert.equal(note.status, 403, JSON.stringify(headers));
    assert.equal(rating.status, 403, JSON.stringify(headers));
    assertWorkerHeaders(note, 'origin');
  }
  assert.equal((await sendNote(fakes, {}, { headers: { 'Sec-Fetch-Site': null } })).status, 202, 'Sec-Fetch-Site may be absent');
  assert.equal((await handle(fakes, makeRequest('/api/feedback', { method: 'OPTIONS', headers: { Origin: 'https://evil.example' } }))).status, 405);
  assert.equal(fakes.ratingStoreCalls.count, 0);
});

test('the ticket route refuses another origin and a cross-site fetch (AC38)', async () => {
  const fakes = makeFakes();
  assert.equal((await handle(fakes, makeRequest('/api/feedback/ticket', { method: 'GET', headers: { Origin: 'https://evil.example' } }))).status, 403);
  assert.equal((await handle(fakes, makeRequest('/api/feedback/ticket', { method: 'GET', headers: { 'Sec-Fetch-Site': 'cross-site' } }))).status, 403);
});

test('a body is cut off at 16 KB on the bytes actually read, even with no length header (AC46)', async () => {
  const fakes = makeFakes();
  const filler = 'x'.repeat(20_000);
  assert.equal((await sendNote(fakes, {}, { rawBody: JSON.stringify({ liked: filler }) })).status, 413);

  const chunk = new TextEncoder().encode('x'.repeat(64 * 1024));
  let chunksRead = 0;
  const endlessBody = new ReadableStream({
    pull(controller) {
      chunksRead++;
      if (chunksRead > 16) controller.close();
      else controller.enqueue(chunk);
    },
  });
  const response = await handle(fakes, makeRequest('/api/feedback', { body: endlessBody, headers: { 'Content-Length': null } }));
  assert.equal(response.status, 413);
  assert.ok(chunksRead <= 3, `stopped reading early (read ${chunksRead} chunks)`);
  assert.equal(fakes.sent.length, 0);
});

test('invalid UTF-8 and deeply nested JSON are refused without a crash (AC46)', async () => {
  const fakes = makeFakes();
  const invalidUtf8 = new Uint8Array([0x7b, 0x22, 0xff, 0xfe, 0x22, 0x3a, 0x31, 0x7d]);
  assert.equal((await handle(fakes, makeRequest('/api/feedback', { body: invalidUtf8 }))).status, 400);
  assert.equal((await sendNote(fakes, {}, { rawBody: `${'['.repeat(5000)}${']'.repeat(5000)}` })).status, 400);
  assert.equal(fakes.sent.length, 0);
});

test('text is cleaned before it is emailed: control and bidi characters go, line breaks stay (AC17, AC46)', async () => {
  const fakes = makeFakes();
  await sendNote(fakes, { liked: 'a\u0000b‮c\r\nd', problem: '⁦x⁩' });
  assert.ok(fakes.sent[0].text.includes('> ab' + 'c\n> d'), 'line breaks stay, and each typed line is quoted');
  assert.ok(!/[\u0000‮⁦⁩]/.test(fakes.sent[0].text));
});

test('every response carries the Worker headers and echoes nothing from the request (AC36, AC37)', async () => {
  const fakes = makeFakes();
  const marker = 'MARKER-9f3a-do-not-echo';
  const cases = [
    () => sendNote(fakes, { liked: marker, role: marker, pagePath: `/${marker}`, extra: marker }),
    () => sendNote(fakes, { liked: marker }, { headers: { Origin: `https://${marker}.example`, 'X-Marker': marker } }),
    () => sendNote(fakes, {}, { rawBody: `{"${marker}":` }),
    () => sendNote(fakes, { liked: marker }, { ticket: marker }),
    () => sendNote(fakes, { reference: marker }),
    () => sendNote(fakes, { liked: marker }),
    () => sendRating(fakes, { rating: marker, pagePath: marker }),
    () => sendRating(fakes, { pagePath: `/${marker}` }),
    () => sendRating(fakes, { rating: 'happy' }, { headers: { 'X-Marker': marker, 'Content-Type': marker } }),
    () => handle(fakes, makeRequest(`/api/${marker}`, { method: 'GET' })),
    () => handle(fakes, makeRequest(`/api/rating/${marker}`, { method: 'GET' })),
    () => handle(fakes, makeRequest(`/api/feedback?x=${marker}`, { method: 'PUT' })),
    () => handle(fakes, makeRequest('/api/feedback/ticket', { method: 'GET', headers: { 'X-Marker': marker } })),
    () => handle(fakes, makeRequest('/api/feedback', { method: 'OPTIONS', headers: { Origin: marker } })),
    () => sendNote(fakes, { liked: marker }, { settings: { ...TEST_SETTINGS, feedbackEnabled: 'false' } }),
  ];
  for (const [index, run] of cases.entries()) {
    const response = await run();
    assertWorkerHeaders(response, `case ${index}`);
    const text = await response.text();
    assert.ok(!text.includes(marker), `case ${index} echoed the marker`);
    for (const [name, value] of response.headers) assert.ok(!value.includes(marker) && !name.includes(marker), `case ${index} header ${name}`);
  }
  assert.ok(!JSON.stringify(fakes.logs).includes(marker), 'the log never holds request values');
  for (const line of fakes.logs) assert.deepEqual(Object.keys(line).sort(), ['errorCode', 'outcome', 'status']);
});

test('one fixed log line per request, the handler never throws, and logging failures change nothing (AC40)', async () => {
  const fakes = makeFakes();
  await sendNote(fakes, {}, { rawBody: '{"liked":"MARKER-in-bad-body"' });
  await sendNote(fakes, { liked: 'x'.repeat(30_000) });
  assert.equal(fakes.logs.length, 2);
  assert.ok(!JSON.stringify(fakes.logs).includes('MARKER'));

  const brokenLog = makeFakes();
  brokenLog.dependencies.log = () => { throw new Error('log down MARKER'); };
  assert.equal((await sendNote(brokenLog)).status, 202);

  const exploding = makeFakes();
  exploding.dependencies.now = () => { throw new Error('clock exploded MARKER'); };
  const response = await sendNote(exploding, {}, { ticket: 'x' });
  assert.equal(response.status, 500);
  assert.deepEqual(exploding.logs, [{ outcome: 'error', status: 500, errorCode: 'internal' }]);
  assert.ok(!(await response.text()).includes('MARKER'));
});

test('anything not under /api/ goes to the static site untouched; unknown /api/ paths get a JSON 404 (AC51)', async () => {
  const fakes = makeFakes();
  const page = await handle(fakes, makeRequest('/courses/gcse/fractions.html', { method: 'GET' }));
  assert.equal(page.status, 200);
  assert.equal(page.headers.get('content-type'), 'text/html');
  assert.equal((await handle(fakes, makeRequest('/apiary.html', { method: 'GET' }))).headers.get('content-type'), 'text/html');
  for (const path of ['/api/nope', '/api/', '/api/feedback/other', '/api/ratings']) {
    const response = await handle(fakes, makeRequest(path, { method: 'GET' }));
    assert.equal(response.status, 404, path);
    assertWorkerHeaders(response, path);
  }
  assert.equal(fakes.logs.length, 4, 'static requests are not logged');
});

// ---------- quick rating ----------

test('a rating click counts one and sends no email; the reply is a fixed status (AC62, AC81)', async () => {
  const fakes = makeFakes();
  const response = await sendRating(fakes, { rating: 'unhappy' });
  assert.equal(response.status, 200);
  assert.deepEqual(await json(response), { status: 'counted' });
  assert.equal(fakes.sent.length, 0);
  assert.deepEqual(fakes.logs, [{ outcome: 'counted', status: 200, errorCode: 'none' }]);
  const rows = fakes.ratingKv.entries;
  assert.deepEqual(
    [...rows.keys()].sort(),
    [`cap:2026-12-03`, `count:2026-12-03:${TEST_PAGE_PATH}`],
  );
  assert.deepEqual(rows.get(`count:2026-12-03:${TEST_PAGE_PATH}`), { utcDay: '2026-12-03', pagePath: TEST_PAGE_PATH, happyCount: 0, notSureCount: 0, unhappyCount: 1 });
  assert.deepEqual(rows.get('cap:2026-12-03'), { utcDay: '2026-12-03', dayTotal: 1, capAlertSent: false });
});

test('the rating route applies the same controls as the form (AC64)', async () => {
  const fakes = makeFakes();
  const badBodies = [
    { rating: 'ok' }, { rating: '' }, { rating: null }, { rating: 'happy\r\nX: y' }, { ticket: 'x' }, { extra: 1 }, { title: 'x' }, { pagePath: 5 },
  ];
  for (const overrides of badBodies) assert.equal((await sendRating(fakes, overrides)).status, 400, JSON.stringify(overrides));
  for (const rawBody of ['', '[]', '{"pagePath":"/a","rating":"happy","rating":"unhappy"}', '{"rating":"happy"}']) {
    assert.equal((await sendRating(fakes, {}, { rawBody })).status, 400, rawBody);
  }
  assert.equal((await sendRating(fakes, {}, { rawBody: JSON.stringify({ pagePath: TEST_PAGE_PATH, rating: 'happy', pad: 'x'.repeat(1100) }) })).status, 413, '1 KB limit');
  const chunk = new TextEncoder().encode('x'.repeat(512));
  let reads = 0;
  const stream = new ReadableStream({ pull(controller) { if (++reads > 50) controller.close(); else controller.enqueue(chunk); } });
  assert.equal((await handle(fakes, makeRequest('/api/rating', { body: stream, headers: { 'Content-Length': null } }))).status, 413);
  assert.ok(reads <= 4);
  for (const contentType of ['text/plain', 'application/x-www-form-urlencoded', null]) {
    assert.equal((await sendRating(fakes, {}, { headers: { 'Content-Type': contentType } })).status, 415);
  }
  assert.equal(fakes.ratingStoreCalls.count, 0);
});

test('every method on /api/rating and below it answers with only the allowed body keys (AC81)', async () => {
  const fakes = makeFakes();
  for (const path of ['/api/rating', '/api/rating/anything', '/api/rating/']) {
    for (const method of ['GET', 'HEAD', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'POST']) {
      const response = await handle(fakes, makeRequest(path, { method, body: method === 'POST' ? '{}' : undefined }));
      assertWorkerHeaders(response, `${method} ${path}`);
      if (method !== 'HEAD') {
        const body = await json(response);
        assert.deepEqual(Object.keys(body), ['status'], `${method} ${path}`);
        assert.ok(['counted', 'paused', 'refused', 'error'].includes(body.status), `${method} ${path}`);
      }
    }
  }
  assert.equal((await handle(fakes, makeRequest('/api/rating/anything', { method: 'GET' }))).status, 404);
  assert.equal((await handle(fakes, makeRequest('/api/rating', { method: 'GET' }))).status, 405);
});

test('ratings fail closed when a dependency errors (AC66)', async () => {
  for (const [label, arrange, expectedStatus] of [
    ['limiter', (fakes) => { fakes.behaviour.ratingLimiter = 'throw'; }, 503],
    ['page list', (fakes) => { fakes.behaviour.pageListFails = true; }, 503],
    ['counter', (fakes) => { fakes.behaviour.ratingsThrow = true; }, 503],
  ]) {
    const fakes = makeFakes();
    arrange(fakes);
    const response = await sendRating(fakes);
    assert.equal(response.status, expectedStatus, label);
    assert.deepEqual(await json(response), { status: 'error' }, label);
    assert.equal(fakes.ratingKv.entries.size, 0, label);
  }
});

test('the rating burst limit refuses, and the form is untouched by it (AC66, AC74, AC79)', async () => {
  const fakes = makeFakes();
  fakes.behaviour.ratingLimiter = 'deny';
  const response = await sendRating(fakes);
  assert.equal(response.status, 429);
  assert.deepEqual(await json(response), { status: 'refused' });
  assert.equal((await sendNote(fakes)).status, 202, 'the notes limiter is separate');
  assert.deepEqual(fakes.limiterKeys.rating.length, 1);
});

test('the daily rating cap holds, sends one alert and resets the next UTC day (AC74, AC80)', async () => {
  const fakes = makeFakes({ ratingDailyCap: 5 });
  for (let rating = 1; rating <= 5; rating++) assert.equal((await sendRating(fakes)).status, 200, `rating ${rating}`);
  const sixth = await sendRating(fakes);
  assert.equal(sixth.status, 503);
  assert.deepEqual(await json(sixth), { status: 'refused' });
  assert.equal(fakes.sent.length, 1, 'one alert');
  assert.match(fakes.sent[0].subject, /ratings/i);
  await sendRating(fakes);
  assert.equal(fakes.sent.length, 1, 'only one alert a day');
  fakes.clock.nowMs = Date.UTC(2026, 11, 4, 0, 0, 5);
  assert.equal((await sendRating(fakes)).status, 200, 'resets on the next UTC day');
});

test('the isolate remembers a full cap and stops asking the counter until midnight UTC (AC87)', async () => {
  const fakes = makeFakes({ ratingDailyCap: 2 });
  await sendRating(fakes);
  await sendRating(fakes);
  await sendRating(fakes); // first refusal: asks the counter
  const callsAtFirstRefusal = fakes.ratingStoreCalls.count;
  for (let attempt = 0; attempt < 5; attempt++) assert.equal((await sendRating(fakes)).status, 503);
  assert.equal(fakes.ratingStoreCalls.count, callsAtFirstRefusal, 'no more counter calls today');
  fakes.clock.nowMs = Date.UTC(2026, 11, 4, 0, 0, 1);
  assert.equal((await sendRating(fakes)).status, 200);
  assert.equal(fakes.ratingStoreCalls.count, callsAtFirstRefusal + 1);
});

test('a full rating cap and limiter do not stop notes, and 1,000 ratings leave the note counter alone (AC79)', async () => {
  const fakes = makeFakes({ ratingDailyCap: 3 });
  for (let rating = 0; rating < 1000; rating++) await sendRating(fakes);
  fakes.behaviour.ratingLimiter = 'deny';
  await sendRating(fakes);
  assert.equal((await sendNote(fakes)).status, 202);
  assert.equal(fakes.sent.filter((mail) => mail.subject.startsWith('Feedback:')).length, 1);
  assert.deepEqual([...fakes.quotaKv.entries.keys()], ['quota']);
  assert.equal(fakes.quotaKv.get('quota').dayCount, 1);
});

test('concurrent ratings never go past the cap and raise exactly one alert (AC80)', async () => {
  const fakes = makeFakes({ ratingDailyCap: 10 });
  const responses = await Promise.all(Array.from({ length: 20 }, (_, index) => sendRating(fakes, { rating: ['happy', 'not-sure', 'unhappy'][index % 3] })));
  assert.equal(responses.filter((response) => response.status === 200).length, 10);
  assert.equal(fakes.sent.length, 1, 'exactly one alert');
  const total = [...fakes.ratingKv.entries.values()].filter((row) => 'happyCount' in row).reduce((sum, row) => sum + row.happyCount + row.notSureCount + row.unhappyCount, 0);
  assert.equal(total, 10);
});

test('the browser cannot supply the day: the Worker uses its own clock (AC80)', async () => {
  const fakes = makeFakes();
  assert.equal((await sendRating(fakes, { utcDay: '2020-01-01' })).status, 400);
  await sendRating(fakes);
  assert.ok([...fakes.ratingKv.entries.keys()].every((key) => key.includes('2026-12-03')));
});

test('ratings refuse to count if any starting number is missing or not a positive number (AC89)', async () => {
  for (const [name, value] of [['ratingBodyMaxBytes', undefined], ['ratingBodyMaxBytes', '0'], ['ratingBodyMaxBytes', 'abc'], ['ratingBodyMaxBytes', '-5'],
    ['ratingDailyCap', undefined], ['ratingDailyCap', ''], ['ratingDailyCap', '0'], ['ratingDailyCap', 1.5], ['ratingDailyCap', 'lots']]) {
    const fakes = makeFakes();
    const response = await sendRating(fakes, {}, { settings: { ...TEST_SETTINGS, [name]: value } });
    assert.deepEqual(await json(response), { status: 'error' }, `${name}=${String(value)}`);
    assert.equal(fakes.ratingStoreCalls.count, 0);
  }
  const numeric = makeFakes();
  assert.equal((await sendRating(numeric, {}, { settings: { ...TEST_SETTINGS, ratingBodyMaxBytes: 1024, ratingDailyCap: 2000 } })).status, 200);
});

test('a rating chosen with a note adds nothing to the counts, and a note works without one (AC67)', async () => {
  const fakes = makeFakes();
  assert.equal((await sendNote(fakes)).status, 202);
  assert.equal((await sendNote(fakes, { rating: 'not-sure' })).status, 202);
  assert.ok(!fakes.sent[0].text.includes('Rating:'));
  assert.ok(fakes.sent[1].text.includes('Rating: Not sure'));
  assert.equal(fakes.ratingKv.entries.size, 0);
});

// ---------- the host allow-list (security review F1) ----------

const PREVIEW_HOSTS = ['abc123-mathscourses.magicobject.workers.dev', 'branch-mathscourses.magicobject.workers.dev', 'mathscourses.magicobject.workers.dev', 'localhost', 'example.com', 'mathscourses.uk.evil.example'];

test('on any host but the live site every route answers exactly as if paused, and nothing is sent or counted (F1)', async () => {
  for (const host of PREVIEW_HOSTS) {
    const fakes = makeFakes();
    const ticket = await issueTicket(TEST_SETTINGS.ticketKey, fakes.clock.nowMs - 5000, 'feedback');
    const note = await handle(fakes, makeRequest('/api/feedback', { host, body: JSON.stringify({ ticket, pagePath: TEST_PAGE_PATH, role: 'student', liked: 'x', problem: '', improve: '', reference: '' }) }));
    const ticketRoute = await handle(fakes, makeRequest('/api/feedback/ticket', { method: 'GET', host }));
    const rating = await handle(fakes, makeRequest('/api/rating', { host, body: JSON.stringify({ pagePath: TEST_PAGE_PATH, rating: 'happy' }) }));
    for (const response of [note, ticketRoute, rating]) {
      assert.equal(response.status, 503, host);
      assert.deepEqual(await json(response), { status: 'paused' }, host);
      assertWorkerHeaders(response, host);
    }
    assert.equal(fakes.sent.length, 0, host);
    assert.equal(fakes.ratingKv.entries.size, 0, host);
    assert.equal(fakes.quotaKv.entries.size, 0, host);
  }
});

test('the live site and its www name work (F1)', async () => {
  for (const host of ['mathscourses.uk', 'www.mathscourses.uk']) {
    const fakes = makeFakes();
    const ticket = await issueTicket(TEST_SETTINGS.ticketKey, fakes.clock.nowMs - 5000, 'feedback');
    const note = await handle(fakes, makeRequest('/api/feedback', { host, body: JSON.stringify({ ticket, pagePath: TEST_PAGE_PATH, role: 'student', liked: 'x', problem: '', improve: '', reference: '' }) }));
    assert.equal(note.status, 202, host);
    assert.equal(fakes.sent.length, 1, host);
    assert.equal((await handle(fakes, makeRequest('/api/rating', { host, body: JSON.stringify({ pagePath: TEST_PAGE_PATH, rating: 'happy' }) }))).status, 200, host);
  }
});

test('static pages are still served on any host (F1)', async () => {
  const fakes = makeFakes();
  assert.equal((await handle(fakes, makeRequest('/index.html', { method: 'GET', host: 'mathscourses.magicobject.workers.dev' }))).status, 200);
});

// ---------- the personal-details screen (worker/personal-details.mjs): reject, never redact ----------

test('a note that looks as if it holds personal details is refused with 422, sends nothing, and the marker is never echoed or logged', async () => {
  const fakes = makeFakes();
  const marker = 'MARKER-07123-456789';
  for (const box of ['liked', 'problem', 'improve']) {
    const response = await sendNote(fakes, { [box]: `ring me on 07123 456789 ${marker}` });
    assert.equal(response.status, 422, box);
    const text = await response.text();
    assert.deepEqual(JSON.parse(text), { status: 'personal-details' }, box);
    assert.ok(!text.includes('07123') && !text.includes(marker), 'the reply never echoes the note');
    assertWorkerHeaders(response, box);
  }
  assert.equal(fakes.sent.length, 0, 'nothing is emailed');
  assert.deepEqual(fakes.logs, Array(3).fill({ outcome: 'refused', status: 422, errorCode: 'personal-details' }));
  assert.ok(!JSON.stringify(fakes.logs).includes('07123') && !JSON.stringify(fakes.logs).includes(marker), 'the log never holds the matched text');
});

test('the screen runs on the cleaned text, so hidden characters do not get a number past it', async () => {
  const fakes = makeFakes();
  const response = await sendNote(fakes, { liked: '0712\u200B3 456\u200D789' });
  assert.equal(response.status, 422);
  assert.equal(fakes.sent.length, 0);
});

test('a box that is more than twice the limit once normalised is refused with 400 before any screening (F2)', async () => {
  const fakes = makeFakes();
  // 600 look-alike letters is within the 1000 limit as typed but 2,400 characters after NFKC.
  const response = await sendNote(fakes, { liked: '\u2177'.repeat(600) });
  assert.equal(response.status, 400);
  assert.deepEqual(await json(response), { status: 'invalid' });
  assert.equal(fakes.sent.length, 0);
});

test('ordinary maths in a note still goes through the screen', async () => {
  const fakes = makeFakes();
  const response = await sendNote(fakes, { liked: 'x^2 + 7x + 12 = 0 is wrong', problem: '0.7123456789 and (3, -2)', improve: 'Year 9 mark scheme' });
  assert.equal(response.status, 202);
  assert.equal(fakes.sent.length, 1);
});

test('a refused note does not use up the note allowance or the burst limiter', async () => {
  const fakes = makeFakes();
  await sendNote(fakes, { liked: 'my name is Sam' });
  const response = await sendNote(fakes, { liked: 'Nice page' });
  assert.equal(response.status, 202);
});
