// The contact page's Worker route (POST /api/contact and GET /api/contact/ticket), driven with fake email, counters,
// limiters and clock, like test-unit/feedback-worker-handler.test.mjs. No real email is ever sent. Each test names the
// security-architect condition (C1 to C6) it proves. A "marker" is a recognisable string typed by the pretend visitor
// that must never show up where it must not.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadWorker, loadFakes } from './support/worker-loader.mjs';
import { CONTACT_TOPICS, CONTACT_PER_DAY_CAP, CONTACT_PER_HOUR_CAP } from '../worker/limits.mjs';

const { handleFeedbackRequest } = await loadWorker('handler');
const { issueTicket } = await loadWorker('crypto');
const { contactSubject, buildContactEmail } = await loadWorker('email');
const { makeFakes, makeRequest, TEST_SETTINGS, TEST_PAGE_PATH, TEST_RECIPIENT, TEST_CONTACT_RECIPIENT, TEST_START_MS } = await loadFakes();

const handle = (fakes, request, settings = TEST_SETTINGS) => handleFeedbackRequest(request, settings, fakes.dependencies);
const json = async (response) => JSON.parse(await response.text());
const HOUR_MS = 60 * 60 * 1000;

async function sendMessage(fakes, overrides = {}, options = {}) {
  const settings = options.settings ?? TEST_SETTINGS;
  const ticket = options.ticket ?? await issueTicket(TEST_SETTINGS.ticketKey, fakes.clock.nowMs - (options.ageMs ?? 5000), 'contact');
  const message = { ticket, topic: 'site', message: 'The figure on the fractions page looks wrong', reference: '', ...overrides };
  const body = options.rawBody ?? JSON.stringify(message);
  return handle(fakes, makeRequest('/api/contact', { body, headers: options.headers }), settings);
}
const sendNote = async (fakes, overrides = {}) => {
  const ticket = await issueTicket(TEST_SETTINGS.ticketKey, fakes.clock.nowMs - 5000, 'feedback');
  const note = { ticket, pagePath: TEST_PAGE_PATH, role: 'student', liked: 'Nice page', problem: '', improve: '', reference: '', ...overrides };
  return handle(fakes, makeRequest('/api/feedback', { body: JSON.stringify(note) }));
};
const getTicket = (fakes, settings = TEST_SETTINGS, headers = {}) =>
  handle(fakes, makeRequest('/api/contact/ticket', { method: 'GET', headers }), settings);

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

// ---------- the message and its email (C1) ----------

test('C1: a good message is emailed once, as exactly { from, to, subject, text }, and the reply is fixed', async () => {
  const fakes = makeFakes();
  const response = await sendMessage(fakes, { topic: 'privacy', replyAddress: 'pat@example.com' });
  assert.equal(response.status, 202);
  assert.deepEqual(await json(response), { status: 'sent' });
  assert.equal(fakes.sent.length, 1, 'the sender is called exactly once');
  const email = fakes.sent[0];
  assert.deepEqual(Object.keys(email).sort(), ['from', 'subject', 'text', 'to'], 'no replyTo, cc, bcc or headers');
  assert.equal(email.from, 'contact@mathscourses.uk');
  assert.equal(email.to, TEST_CONTACT_RECIPIENT);
  assert.deepEqual(fakes.logs, [{ outcome: 'sent', status: 202, errorCode: 'none' }]);
});

test('C1: the body holds the warning, the topic, the reply address under its label, the time to the hour and the message', async () => {
  const fakes = makeFakes();
  await sendMessage(fakes, { topic: 'privacy', replyAddress: 'pat@example.com', message: 'Please delete what you hold.\nSee www.example.com for more.' });
  const { text } = fakes.sent[0];
  assert.equal(text.split('\n')[0], 'Typed by an anonymous visitor. Links are not checked. The reply address was not checked either: it may not belong to the sender.');
  assert.ok(text.includes('Topic: A question or request about privacy or my information'));
  assert.ok(text.includes('Reply address (typed by the visitor, not checked): pat@example.com'));
  assert.ok(text.includes('Received: 2026-12-03 10:00 UTC'), 'time to the hour: no minutes or seconds');
  assert.ok(text.includes('> Please delete what you hold.\n> See www[.]example[.]com for more.'), 'links are defanged, line breaks kept, each line quoted');
  assert.equal(text.indexOf('Reply address'), text.lastIndexOf('Reply address'), 'the reply address label appears once');
});

test('C1: a message that copies the header lines cannot pass for them: every typed line is quoted', async () => {
  const fakes = makeFakes();
  await sendMessage(fakes, { message: 'hi\nReply address (typed by the visitor, not checked): (none given)\r\nTopic: Something else\rReceived: never' });
  const lines = fakes.sent[0].text.split('\n');
  assert.equal(lines.filter((line) => line.startsWith('Reply address (')).length, 1, 'only the real reply address line starts a line');
  assert.equal(lines.filter((line) => line.startsWith('Topic:')).length, 1);
  assert.equal(lines.filter((line) => line.startsWith('Received:')).length, 1);
  assert.ok(lines.includes('> Topic: Something else'));
});

test('C1: with no reply address the body says none was given, and there is no reply-to anywhere', async () => {
  const fakes = makeFakes();
  await sendMessage(fakes);
  assert.ok(fakes.sent[0].text.includes('Reply address (typed by the visitor, not checked): (none given)'));
  assert.ok(!/reply-to|bcc|cc:/i.test(JSON.stringify(fakes.sent[0])));
});

test('C1: the subject is fixed text chosen by an exhaustive switch on the topic', () => {
  const subjects = CONTACT_TOPICS.map((topic) => contactSubject(topic));
  assert.equal(new Set(subjects).size, CONTACT_TOPICS.length, 'one subject per topic');
  for (const subject of subjects) assert.match(subject, /^Contact page: [a-z ]+$/);
  assert.throws(() => contactSubject('a-new-topic'), /Unhandled value/, 'a topic the switch does not know is an error, not a guess');
});

test('C1: the email builder is a pure function of the body and recipient (the same email twice)', () => {
  const body = { ticket: 't', topic: 'other', message: 'hello', replyAddress: undefined, trap: '' };
  assert.deepEqual(buildContactEmail(body, TEST_CONTACT_RECIPIENT, new Date(TEST_START_MS)), buildContactEmail(body, TEST_CONTACT_RECIPIENT, new Date(TEST_START_MS)));
});

// ---------- where it goes (C2) ----------

test('C2: visitor input never reaches to, from or subject, and the recipient comes only from the CONTACT_TO secret', async () => {
  const fakes = makeFakes();
  const marker = 'MARKERQZX';
  const response = await sendMessage(fakes, { message: `${marker}-message`, replyAddress: `${marker}-reply@example.com`, topic: 'other' }, {
    headers: {
      'CF-Connecting-IP': '203.0.113.99', 'User-Agent': `${marker}-agent`, Referer: `https://example.invalid/${marker}`, 'X-Forwarded-For': `${marker}-xff`,
      'X-Forwarded-Host': `${marker}.example.invalid`, 'Accept-Language': marker,
    },
  });
  assert.equal(response.status, 202);
  assert.equal(fakes.sent.length, 1);
  const { from, to, subject, text } = fakes.sent[0];
  for (const [name, value] of Object.entries({ from, to, subject })) assert.ok(!value.includes(marker), `${name} holds visitor input`);
  assert.equal(to, TEST_CONTACT_RECIPIENT);
  assert.notEqual(to, TEST_RECIPIENT, 'not the notes recipient');
  assert.ok(text.includes(`${marker}-message`) && text.includes(`${marker}-reply@example.com`), 'the message and reply address are in the body only');
  for (const header of [`${marker}-agent`, `${marker}-xff`, `${marker}.example.invalid`, '203.0.113.99']) assert.ok(!JSON.stringify(fakes.sent[0]).includes(header), `a header value reached the email: ${header}`);
});

test('C2: a different CONTACT_TO is used as given; the notes recipient is never used for a contact message', async () => {
  const fakes = makeFakes();
  await sendMessage(fakes, {}, { settings: { ...TEST_SETTINGS, contactTo: 'someone-else@example.invalid', feedbackTo: 'notes-only@example.invalid' } });
  assert.equal(fakes.sent[0].to, 'someone-else@example.invalid');
});

test('C2: a missing or malformed CONTACT_TO fails closed with 503 and sends nothing (not even the notes recipient)', async () => {
  for (const contactTo of [undefined, '', 'plain', 'a@b.invalid,c@d.invalid', 'a@b.invalid\nBcc: c@d.invalid', 'a@b.invalid;c@d.invalid', '<a@b.invalid>', 'Name <a@b.invalid>', 'a b@c.invalid']) {
    const fakes = makeFakes();
    const response = await sendMessage(fakes, {}, { settings: { ...TEST_SETTINGS, contactTo } });
    assert.equal(response.status, 503, String(contactTo));
    assert.deepEqual(await json(response), { status: 'error' });
    assert.deepEqual(fakes.logs, [{ outcome: 'error', status: 503, errorCode: 'config' }]);
    assert.equal(fakes.sent.length, 0);
  }
});

test('C2: missing ticket or address keys fail closed', async () => {
  for (const settings of [{ ...TEST_SETTINGS, ticketKey: undefined }, { ...TEST_SETTINGS, ticketKey: '' }, { ...TEST_SETTINGS, ipHashKey: undefined }, { ...TEST_SETTINGS, ipHashKey: '' }]) {
    const fakes = makeFakes();
    assert.equal((await sendMessage(fakes, {}, { settings })).status, 503);
    assert.equal(fakes.sent.length, 0);
  }
  assert.equal((await getTicket(makeFakes(), { ...TEST_SETTINGS, ticketKey: undefined })).status, 503);
});

// ---------- the reply address (C3) ----------

test('C3: a bad reply address is refused with 400, its own log code, and nothing sent', async () => {
  const bad = [
    '', ' ', 'pat', 'pat@', '@example.com', 'a@b.invalid,c@d.invalid', 'a@b.invalid;c@d.invalid', 'a@b.invalid\nBcc: c@d.invalid', 'a@b.invalid\r\nBcc: c@d.invalid',
    'Pat <pat@example.com>', '"pat"@example.com', 'pat smith@example.com', ' pat@example.com', 'pat@example.com ', `${'a'.repeat(250)}@example.com`,
    'pat@examäple.com', 'pat@example', 'pat@@example.com',
  ];
  for (const replyAddress of bad) {
    const fakes = makeFakes();
    const response = await sendMessage(fakes, { replyAddress });
    assert.equal(response.status, 400, JSON.stringify(replyAddress));
    assert.deepEqual(await json(response), { status: 'bad-reply-address' });
    assert.deepEqual(fakes.logs, [{ outcome: 'refused', status: 400, errorCode: 'bad-reply-address' }]);
    assert.equal(fakes.sent.length, 0);
  }
});

test('C3: an empty string sent as the reply address is a 400, not "no address"; an absent key is how no address is said', async () => {
  const fakes = makeFakes();
  assert.equal((await sendMessage(fakes, { replyAddress: '' })).status, 400);
  assert.equal((await sendMessage(fakes, { replyAddress: undefined })).status, 202, 'JSON.stringify drops an undefined key');
  assert.equal(fakes.sent.length, 1);
});

test('C3: a reply address that is not a string is refused', async () => {
  for (const replyAddress of [null, 7, true, ['pat@example.com'], { address: 'pat@example.com' }]) {
    const fakes = makeFakes();
    assert.equal((await sendMessage(fakes, { replyAddress })).status, 400, JSON.stringify(replyAddress));
    assert.equal(fakes.sent.length, 0);
  }
});

test('C3: a good address is passed through exactly as typed, only in the body', async () => {
  const fakes = makeFakes();
  await sendMessage(fakes, { replyAddress: 'pat.smith+maths@sub.example.co.uk' });
  assert.ok(fakes.sent[0].text.includes('Reply address (typed by the visitor, not checked): pat.smith+maths@sub.example.co.uk\n'));
});

// ---------- strict parsing at the boundary ----------

test('only the five known keys are accepted: unknown, duplicate and missing keys are refused with 400', async () => {
  const fakes = makeFakes();
  const ticket = await issueTicket(TEST_SETTINGS.ticketKey, fakes.clock.nowMs - 5000, 'contact');
  const good = { ticket, topic: 'site', message: 'hi', reference: '' };
  for (const extra of [{ pagePath: TEST_PAGE_PATH }, { name: 'Pat' }, { phone: '1' }, { school: 'x' }, { age: 9 }, { cc: 'x@example.invalid' }, { to: 'x@example.invalid' }, { subject: 'x' }, { replyTo: 'x@example.invalid' }]) {
    assert.equal((await sendMessage(fakes, extra)).status, 400, JSON.stringify(extra));
  }
  for (const missing of ['ticket', 'topic', 'message', 'reference']) {
    const { [missing]: _removed, ...rest } = good;
    assert.equal((await sendMessage(fakes, {}, { rawBody: JSON.stringify(rest) })).status, 400, `missing ${missing}`);
  }
  const duplicates = [
    `{"ticket":"${ticket}","topic":"site","topic":"privacy","message":"hi","reference":""}`,
    `{"ticket":"${ticket}","topic":"site","message":"hi","message":"hello","reference":""}`,
    `{"ticket":"${ticket}","topic":"site","message":"hi","reference":"","replyAddress":"a@example.com","replyAddress":"b@example.com"}`,
    `{"ticket":"${ticket}","ticket":"${ticket}","topic":"site","message":"hi","reference":""}`,
  ];
  for (const rawBody of duplicates) assert.equal((await sendMessage(fakes, {}, { rawBody })).status, 400, rawBody.slice(0, 60));
  for (const rawBody of ['', 'not json', '[]', 'null', '7', '"x"', '{"a":1', `{"__proto__":{"x":1},"ticket":"${ticket}","topic":"site","message":"hi","reference":""}`]) {
    assert.equal((await sendMessage(fakes, {}, { rawBody })).status, 400, rawBody.slice(0, 40));
  }
  assert.equal(fakes.sent.length, 0);
});

test('the topic must be exactly one of the listed values', async () => {
  for (const topic of ['', 'Privacy', 'PRIVACY', 'privacy ', ' site', 'site\n', 'sites', 'other\nBcc: x@example.invalid', '__proto__', 'constructor', 7, null, ['site'], { value: 'site' }]) {
    const fakes = makeFakes();
    assert.equal((await sendMessage(fakes, { topic })).status, 400, JSON.stringify(topic));
    assert.equal(fakes.sent.length, 0);
  }
  for (const topic of CONTACT_TOPICS) {
    const fakes = makeFakes();
    assert.equal((await sendMessage(fakes, { topic })).status, 202, topic);
    assert.equal(fakes.sent[0].subject, contactSubject(topic));
  }
});

test('the message must be text: not blank, not another type, at most 2000 code points', async () => {
  for (const message of ['', '   ', '\n\t\n', 7, null, ['x'], { x: 1 }, 'x'.repeat(2001), '\u{1F600}'.repeat(2001)]) {
    const fakes = makeFakes();
    assert.equal((await sendMessage(fakes, { message })).status, 400, JSON.stringify(message).slice(0, 40));
    assert.equal(fakes.sent.length, 0);
  }
  for (const message of ['x'.repeat(2000), '\u{1F600}'.repeat(2000)]) {
    const fakes = makeFakes();
    assert.equal((await sendMessage(fakes, { message })).status, 202, 'exactly the limit is fine');
    assert.equal(fakes.sent.length, 1);
  }
});

test('text that is short in code points but far longer once normalised (NFKC) is refused before the screen runs', async () => {
  const fakes = makeFakes();
  const expanding = 'ﷺ'.repeat(300); // 300 code points; each is 18 characters after NFKC
  assert.ok(expanding.normalize('NFKC').length > 4000);
  const response = await sendMessage(fakes, { message: expanding });
  assert.equal(response.status, 400);
  assert.deepEqual(fakes.logs, [{ outcome: 'refused', status: 400, errorCode: 'invalid' }]);
  assert.equal(fakes.sent.length, 0);
});

test('control and format characters are removed from the message and line breaks are kept', async () => {
  const fakes = makeFakes();
  await sendMessage(fakes, { message: 'line one\r\nline\u0007 two‮​\nthree' });
  assert.ok(fakes.sent[0].text.includes('above):\n> line one\n> line two\n> three\n'));
});

// ---------- size, headers and origin ----------

test('a body is cut off at 32 KB on the bytes actually read, and a 1 MB chunked body is 413 without being read to the end', async () => {
  const fakes = makeFakes();
  assert.equal((await sendMessage(fakes, {}, { rawBody: JSON.stringify({ message: 'x'.repeat(40_000) }) })).status, 413);
  assert.equal((await sendMessage(fakes, {}, { headers: { 'Content-Length': String(2_000_000) } })).status, 413, 'a declared length over the limit');

  const chunk = new TextEncoder().encode('x'.repeat(64 * 1024));
  let chunksRead = 0;
  const oneMegabyteBody = new ReadableStream({
    pull(controller) {
      chunksRead++;
      if (chunksRead > 16) controller.close(); // 16 x 64 KB = 1 MB
      else controller.enqueue(chunk);
    },
  });
  const response = await handle(fakes, makeRequest('/api/contact', { body: oneMegabyteBody, headers: { 'Content-Length': null } }));
  assert.equal(response.status, 413);
  assert.deepEqual(await json(response), { status: 'too-large' });
  assert.ok(chunksRead <= 2, `stopped reading early (read ${chunksRead} chunks)`);
  assert.equal(fakes.sent.length, 0);
});

test('other content types are refused with 415', async () => {
  const fakes = makeFakes();
  for (const contentType of ['application/x-www-form-urlencoded', 'multipart/form-data; boundary=x', 'text/plain', 'application/json5', null]) {
    assert.equal((await sendMessage(fakes, {}, { headers: { 'Content-Type': contentType } })).status, 415, String(contentType));
  }
  assert.equal((await sendMessage(fakes, {}, { headers: { 'Content-Type': 'application/json; charset=utf-8' } })).status, 202);
  assert.equal(fakes.sent.length, 1);
});

test('invalid UTF-8 and deeply nested JSON are refused without a crash', async () => {
  const fakes = makeFakes();
  const invalidUtf8 = new Uint8Array([0x7b, 0x22, 0xff, 0xfe, 0x22, 0x7d]);
  assert.equal((await handle(fakes, makeRequest('/api/contact', { body: invalidUtf8 }))).status, 400);
  assert.equal((await sendMessage(fakes, {}, { rawBody: `${'['.repeat(5000)}${']'.repeat(5000)}` })).status, 400);
  assert.equal(fakes.sent.length, 0);
});

test('same origin only: a missing Origin, an http:// Origin, another host or a cross-site fetch is 403', async () => {
  for (const headers of [{ Origin: null }, { Origin: 'http://mathscourses.uk' }, { Origin: 'https://evil.example' }, { Origin: 'https://mathscourses.uk.evil.example' }, { Origin: 'null' }, { 'Sec-Fetch-Site': 'cross-site' }, { 'Sec-Fetch-Site': 'same-site' }]) {
    const fakes = makeFakes();
    const response = await sendMessage(fakes, {}, { headers });
    assert.equal(response.status, 403, JSON.stringify(headers));
    assert.deepEqual(await json(response), { status: 'refused' });
    assert.equal(fakes.sent.length, 0);
    assert.equal(fakes.limiterKeys.contact.length, 0, 'a refused origin never reaches the limiter');
  }
  for (const headers of [{ Origin: 'http://mathscourses.uk' }, { Origin: 'https://evil.example' }, { 'Sec-Fetch-Site': 'cross-site' }]) {
    assert.equal((await getTicket(makeFakes(), TEST_SETTINGS, headers)).status, 403, `ticket ${JSON.stringify(headers)}`);
  }
});

test('only POST reaches the message route and only GET the ticket route; OPTIONS is 405 with no CORS headers', async () => {
  const fakes = makeFakes();
  for (const method of ['GET', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']) {
    const response = await handle(fakes, makeRequest('/api/contact', { method }));
    assert.equal(response.status, 405, method);
    assert.equal(response.headers.get('allow'), 'POST');
    assertWorkerHeaders(response, method);
  }
  for (const method of ['POST', 'PUT', 'DELETE', 'OPTIONS', 'HEAD']) {
    const response = await handle(fakes, makeRequest('/api/contact/ticket', { method }));
    assert.equal(response.status, 405, `ticket ${method}`);
    assert.equal(response.headers.get('allow'), 'GET');
    assertWorkerHeaders(response, `ticket ${method}`);
  }
  const preflight = await handle(fakes, makeRequest('/api/contact', { method: 'OPTIONS', headers: { 'Access-Control-Request-Method': 'POST', Origin: 'https://evil.example' } }));
  assert.equal(preflight.status, 405);
  assertWorkerHeaders(preflight, 'preflight');
  assert.equal(fakes.sent.length, 0);
});

test('unknown /api/contact paths get a JSON 404', async () => {
  const fakes = makeFakes();
  for (const path of ['/api/contact/', '/api/contact/other', '/api/contacts', '/api/contact/ticket/x']) {
    const response = await handle(fakes, makeRequest(path, { method: 'GET' }));
    assert.equal(response.status, 404, path);
    assertWorkerHeaders(response, path);
  }
});

// ---------- the ticket, the spam trap and timing ----------

test('the ticket route hands out a signed ticket, and the page can use it on the message route', async () => {
  const fakes = makeFakes();
  const response = await getTicket(fakes);
  assert.equal(response.status, 200);
  assertWorkerHeaders(response, 'ticket');
  const { ticket } = await json(response);
  assert.match(ticket, /^v1\.contact\.\d+\.[0-9a-f]{64}$/);
  fakes.clock.nowMs += 4000;
  assert.equal((await sendMessage(fakes, {}, { ticket })).status, 202);
  assert.equal(fakes.sent.length, 1);
  assert.deepEqual(fakes.logs.map((line) => line.outcome), ['ticket', 'sent']);
});

test('a too-fresh, forged, future or wrongly keyed ticket and a filled spam trap all get 202 and send nothing', async () => {
  const fakes = makeFakes();
  const cases = [
    await sendMessage(fakes, {}, { ageMs: 1000 }),
    await sendMessage(fakes, {}, { ticket: 'v1.1.deadbeef' }),
    await sendMessage(fakes, {}, { ticket: 'nonsense' }),
    await sendMessage(fakes, {}, { ageMs: -60_000 }),
    await sendMessage(fakes, {}, { ticket: await issueTicket('some-other-key', fakes.clock.nowMs - 5000, 'contact') }),
    await sendMessage(fakes, { reference: 'I am a bot' }),
  ];
  for (const response of cases) {
    assert.equal(response.status, 202);
    assert.deepEqual(await json(response), { status: 'sent' }, 'bots learn nothing');
  }
  assert.equal(fakes.sent.length, 0);
  assert.deepEqual(fakes.logs.map((line) => [line.outcome, line.errorCode]), [
    ['dropped', 'bad-ticket'], ['dropped', 'bad-ticket'], ['dropped', 'bad-ticket'], ['dropped', 'bad-ticket'], ['dropped', 'bad-ticket'], ['dropped', 'honeypot'],
  ]);
  assert.equal(fakes.limiterKeys.contact.length, 0, 'a dropped message never uses up the limiter');
  assert.equal(fakes.contactQuotaKv.entries.size, 0, 'or the counter');
});

test('a ticket exactly 3 seconds old is accepted and one over two hours old gets 409 so the page can fetch another', async () => {
  const fakes = makeFakes();
  assert.equal((await sendMessage(fakes, {}, { ageMs: 3000 })).status, 202);
  const old = await sendMessage(fakes, {}, { ageMs: 2 * HOUR_MS + 1 });
  assert.equal(old.status, 409);
  assert.deepEqual(await json(old), { status: 'ticket-expired' });
  assert.equal(fakes.sent.length, 1);
});

test('the previous ticket key still works while it is kept after a rotation', async () => {
  const fakes = makeFakes();
  const oldTicket = await issueTicket('the-old-key', fakes.clock.nowMs - 5000, 'contact');
  assert.equal((await sendMessage(fakes, {}, { ticket: oldTicket })).status, 202, 'unknown key: silent drop');
  assert.equal(fakes.sent.length, 0);
  assert.equal((await sendMessage(fakes, {}, { ticket: oldTicket, settings: { ...TEST_SETTINGS, ticketKeyPrevious: 'the-old-key' } })).status, 202);
  assert.equal(fakes.sent.length, 1);
});

// ---------- the personal-details screen ----------

test('a message that looks as if it holds personal details is refused whole with 422, and nothing is echoed', async () => {
  for (const message of ['Please ring me on 07123 456789', 'write to sam@example.com', 'I live at 12 Station Road', 'my name is Pat', 'It is Oakfield School']) {
    const fakes = makeFakes();
    const response = await sendMessage(fakes, { message });
    assert.equal(response.status, 422, message);
    assert.equal(await response.text(), JSON.stringify({ status: 'personal-details' }));
    assert.deepEqual(fakes.logs, [{ outcome: 'refused', status: 422, errorCode: 'personal-details' }]);
    assert.equal(fakes.sent.length, 0);
    assert.equal(fakes.limiterKeys.contact.length, 0);
  }
});

test('the reply address itself is not screened: it is meant to be an email address', async () => {
  const fakes = makeFakes();
  assert.equal((await sendMessage(fakes, { replyAddress: 'pat.smith@example.com' })).status, 202);
});

// ---------- the switches (C4) ----------

test('C4: the contact page answers "paused" unless CONTACT_ENABLED is exactly "true"; missing means paused and nothing is touched', async () => {
  for (const contactEnabled of [undefined, '', 'false', 'TRUE', 'True', '1', 'yes', ' true', 'true ', 'null']) {
    const fakes = makeFakes();
    const settings = { ...TEST_SETTINGS, contactEnabled };
    const message = await sendMessage(fakes, {}, { settings });
    assert.equal(message.status, 503, String(contactEnabled));
    assert.deepEqual(await json(message), { status: 'paused' });
    const ticket = await getTicket(fakes, settings);
    assert.equal(ticket.status, 503);
    assert.deepEqual(await json(ticket), { status: 'paused' });
    assert.equal(fakes.sent.length, 0);
    assert.equal(fakes.limiterKeys.contact.length, 0);
    assert.equal(fakes.contactQuotaKv.entries.size, 0);
    assert.deepEqual(fakes.logs.map((line) => [line.outcome, line.errorCode]), [['paused', 'kill-switch'], ['paused', 'kill-switch']]);
  }
});

test('C4: on any host but the live site (a workers.dev preview, localhost) the contact page is paused whatever the switch says', async () => {
  for (const host of ['mathscourses.workers.dev', 'localhost', 'mathscourses.uk.evil.example']) {
    const fakes = makeFakes();
    const ticket = await issueTicket(TEST_SETTINGS.ticketKey, fakes.clock.nowMs - 5000, 'contact');
    const body = JSON.stringify({ ticket, topic: 'site', message: 'hi', reference: '' });
    const response = await handle(fakes, makeRequest('/api/contact', { host, body }));
    assert.equal(response.status, 503, host);
    assert.deepEqual(await json(response), { status: 'paused' });
    assert.equal(fakes.sent.length, 0);
  }
  const www = makeFakes();
  const wwwTicket = await issueTicket(TEST_SETTINGS.ticketKey, www.clock.nowMs - 5000, 'contact');
  assert.equal((await handle(www, makeRequest('/api/contact', { host: 'www.mathscourses.uk', body: JSON.stringify({ ticket: wwwTicket, topic: 'site', message: 'hi', reference: '' }) }))).status, 202);
});

test('C4: the contact page does not depend on the notes or ratings switches, and they do not depend on its switch', async () => {
  for (const settings of [
    { ...TEST_SETTINGS, feedbackEnabled: undefined }, { ...TEST_SETTINGS, ratingEnabled: undefined }, { ...TEST_SETTINGS, feedbackEnabled: 'false', ratingEnabled: 'false' },
    { ...TEST_SETTINGS, feedbackTo: undefined },
  ]) {
    const fakes = makeFakes();
    assert.equal((await sendMessage(fakes, {}, { settings })).status, 202, 'contact works with the notes and ratings switched off');
    assert.equal((await getTicket(fakes, settings)).status, 200);
  }
  const notesWithContactOff = makeFakes();
  const response = await handle(notesWithContactOff, makeRequest('/api/feedback', {
    body: JSON.stringify({ ticket: await issueTicket(TEST_SETTINGS.ticketKey, notesWithContactOff.clock.nowMs - 5000, 'feedback'), pagePath: TEST_PAGE_PATH, role: 'student', liked: 'Nice page', problem: '', improve: '', reference: '' }),
  }), { ...TEST_SETTINGS, contactEnabled: undefined, contactTo: undefined });
  assert.equal(response.status, 202, 'notes work with the contact page switched off');
  assert.equal(notesWithContactOff.sent.length, 1);
  assert.equal(notesWithContactOff.sent[0].to, TEST_RECIPIENT);
});

test('C4: its own burst limiter, counter and recipient: nothing is shared with notes or ratings, in either direction', async () => {
  // A full notes limiter does not stop the contact page.
  const notesLimited = makeFakes();
  notesLimited.behaviour.feedbackLimiter = 'deny';
  notesLimited.behaviour.ratingLimiter = 'deny';
  assert.equal((await sendMessage(notesLimited)).status, 202);
  // A full contact limiter does not stop notes.
  const contactLimited = makeFakes();
  contactLimited.behaviour.contactLimiter = 'deny';
  assert.equal((await sendMessage(contactLimited)).status, 429);
  assert.equal((await sendNote(contactLimited)).status, 202);
  // A broken contact limiter or counter does not stop notes either.
  const contactBroken = makeFakes();
  contactBroken.behaviour.contactLimiter = 'throw';
  contactBroken.behaviour.contactQuotaThrows = true;
  assert.equal((await sendNote(contactBroken)).status, 202);
  // A used-up notes counter does not stop the contact page.
  const notesCounterFull = makeFakes();
  for (let count = 0; count < 60; count++) await notesCounterFull.dependencies.quota.admit(notesCounterFull.clock.nowMs);
  assert.equal(await notesCounterFull.dependencies.quota.admit(notesCounterFull.clock.nowMs), 'capReachedAlertDue');
  assert.equal((await sendMessage(notesCounterFull)).status, 202);
  // A used-up contact counter does not stop notes.
  const contactCounterFull = makeFakes();
  for (let count = 0; count < CONTACT_PER_HOUR_CAP; count++) assert.equal((await sendMessage(contactCounterFull)).status, 202);
  assert.equal((await sendMessage(contactCounterFull)).status, 503);
  assert.equal((await sendNote(contactCounterFull)).status, 202);
  // Each uses only its own limiter and counter.
  const keys = makeFakes();
  await sendMessage(keys);
  assert.equal(keys.limiterKeys.contact.length, 1);
  assert.equal(keys.limiterKeys.feedback.length + keys.limiterKeys.rating.length, 0);
  assert.equal(keys.contactQuotaKv.entries.size, 1);
  assert.equal(keys.quotaKv.entries.size, 0);
  await sendNote(keys);
  assert.equal(keys.limiterKeys.feedback.length, 1);
  assert.equal(keys.limiterKeys.contact.length, 1);
  assert.equal(keys.quotaKv.entries.size, 1);
});

test('C4: the burst limiter is keyed on the same address key as notes (an HMAC of the day and address), never the address itself', async () => {
  const fakes = makeFakes();
  await sendMessage(fakes, {}, { headers: { 'CF-Connecting-IP': '203.0.113.55' } });
  assert.match(fakes.limiterKeys.contact[0], /^[0-9a-f]{64}$/);
  assert.ok(!fakes.limiterKeys.contact[0].includes('203.0.113.55'));
  assert.ok(!JSON.stringify([...fakes.contactQuotaKv.entries]).includes('203.0.113.55'), 'the counter holds no address');
});

test('C4: the contact counter caps at 10 an hour and 30 a day, alerts once, and then says "paused"', async () => {
  assert.equal(CONTACT_PER_HOUR_CAP, 10);
  assert.equal(CONTACT_PER_DAY_CAP, 30);
  const fakes = makeFakes();
  for (let count = 0; count < 10; count++) assert.equal((await sendMessage(fakes)).status, 202, `message ${count + 1}`);
  const capped = await sendMessage(fakes);
  assert.equal(capped.status, 503);
  assert.deepEqual(await json(capped), { status: 'paused' });
  assert.equal(fakes.sent.length, 11, 'ten messages and one alert');
  const alert = fakes.sent[10];
  assert.deepEqual(Object.keys(alert).sort(), ['from', 'subject', 'text', 'to']);
  assert.equal(alert.to, TEST_CONTACT_RECIPIENT);
  assert.equal(alert.from, 'contact@mathscourses.uk');
  assert.equal(alert.subject, 'Contact page: message limit reached');
  assert.equal((await sendMessage(fakes)).status, 503);
  assert.equal(fakes.sent.length, 11, 'one alert a day, not one a refusal');
  // The next hour opens again, up to the day's 30.
  fakes.clock.nowMs += HOUR_MS;
  for (let count = 0; count < 10; count++) assert.equal((await sendMessage(fakes)).status, 202);
  fakes.clock.nowMs += HOUR_MS;
  for (let count = 0; count < 10; count++) assert.equal((await sendMessage(fakes)).status, 202);
  fakes.clock.nowMs += HOUR_MS;
  assert.equal((await sendMessage(fakes)).status, 503, 'the day cap of 30 is reached');
  assert.equal(fakes.sent.length, 11 + 20, 'twenty more messages, and no second alert the same day');
});

// ---------- every dependency failing (C6) ----------

test('C6: the sender failing is 503 "error" and the visitor can try again; nothing is leaked', async () => {
  const fakes = makeFakes();
  fakes.behaviour.sendFails = true;
  const response = await sendMessage(fakes, { message: 'MARKER-send-fails' });
  assert.equal(response.status, 503);
  assert.deepEqual(await json(response), { status: 'error' });
  assert.deepEqual(fakes.logs, [{ outcome: 'error', status: 503, errorCode: 'send-failed' }]);
});

test('C6: the limiter throwing is 503 and the counter throwing is 503, and neither sends anything', async () => {
  const limiterDown = makeFakes();
  limiterDown.behaviour.contactLimiter = 'throw';
  assert.equal((await sendMessage(limiterDown)).status, 503);
  assert.deepEqual(limiterDown.logs, [{ outcome: 'error', status: 503, errorCode: 'limiter-unavailable' }]);
  assert.equal(limiterDown.sent.length, 0);
  const counterDown = makeFakes();
  counterDown.behaviour.contactQuotaThrows = true;
  assert.equal((await sendMessage(counterDown)).status, 503);
  assert.deepEqual(counterDown.logs, [{ outcome: 'error', status: 503, errorCode: 'quota-unavailable' }]);
  assert.equal(counterDown.sent.length, 0);
});

test('C6: a send failure while the cap alert is going out still answers "paused" and does not throw', async () => {
  const fakes = makeFakes();
  for (let count = 0; count < 10; count++) await sendMessage(fakes);
  fakes.behaviour.sendFails = true;
  const response = await sendMessage(fakes);
  assert.equal(response.status, 503);
  assert.deepEqual(await json(response), { status: 'paused' });
});

test('C6: only the one fixed log line per request, with no marker, and the handler never throws', async () => {
  const fakes = makeFakes();
  const marker = 'MARKERLOGQ';
  await sendMessage(fakes, { message: `${marker} ok`, replyAddress: `${marker}@example.com` });
  await sendMessage(fakes, { message: `${marker} ring 07123 456789` });
  await sendMessage(fakes, { message: marker, replyAddress: `${marker} bad` });
  await sendMessage(fakes, {}, { rawBody: `{"message":"${marker}"` });
  await sendMessage(fakes, { reference: marker });
  await sendMessage(fakes, { topic: marker });
  await sendMessage(fakes, {}, { headers: { Origin: `https://${marker}.example` } });
  assert.equal(fakes.logs.length, 7, 'one line per request');
  for (const line of fakes.logs) assert.deepEqual(Object.keys(line).sort(), ['errorCode', 'outcome', 'status']);
  assert.ok(!JSON.stringify(fakes.logs).includes(marker));

  const brokenLog = makeFakes();
  brokenLog.dependencies.log = () => { throw new Error('log down MARKER'); };
  assert.equal((await sendMessage(brokenLog)).status, 202);

  const exploding = makeFakes();
  exploding.dependencies.now = () => { throw new Error('clock exploded MARKER'); };
  const response = await sendMessage(exploding, {}, { ticket: 'x' });
  assert.equal(response.status, 500);
  assert.deepEqual(exploding.logs, [{ outcome: 'error', status: 500, errorCode: 'internal' }]);
  assert.ok(!(await response.text()).includes('MARKER'));

  for (const brokenDependency of ['sendEmail', 'contactLimiter', 'contactQuota']) {
    const broken = makeFakes();
    broken.dependencies[brokenDependency] = brokenDependency === 'sendEmail' ? () => { throw new Error('MARKER sync throw'); } : { limit: () => { throw new Error('MARKER'); }, admit: () => { throw new Error('MARKER'); } };
    const answer = await sendMessage(broken);
    assert.equal(answer.status, 503, brokenDependency);
    assert.ok(!(await answer.text()).includes('MARKER'));
    assert.ok(!JSON.stringify(broken.logs).includes('MARKER'));
  }
});

// ---------- nothing is echoed (AC36, AC37) ----------

test('every response is one of the fixed JSON bodies, carries the Worker headers, and echoes nothing from the request', async () => {
  const marker = 'MARKERECHO';
  const fakes = makeFakes();
  const responses = [
    await sendMessage(fakes, { message: `${marker} fine` }),
    await sendMessage(fakes, { message: `${marker} 07123 456789` }),
    await sendMessage(fakes, { message: marker, replyAddress: `${marker} x` }),
    await sendMessage(fakes, { message: marker, topic: marker }),
    await sendMessage(fakes, { message: marker, reference: marker }),
    await sendMessage(fakes, {}, { rawBody: `{${marker}` }),
    await sendMessage(fakes, {}, { headers: { Origin: `https://${marker}.example` } }),
    await sendMessage(fakes, {}, { headers: { 'Content-Type': marker } }),
    await sendMessage(fakes, { message: `${marker} slow` }, { ageMs: 3 * HOUR_MS }),
    await sendMessage(fakes, { message: marker }, { settings: { ...TEST_SETTINGS, contactEnabled: marker } }),
    await handle(fakes, makeRequest(`/api/contact/${marker}`, { method: 'GET' })),
    await handle(fakes, makeRequest('/api/contact', { method: marker })),
  ];
  const allowedBodies = new Set(['sent', 'invalid', 'refused', 'not-found', 'method-not-allowed', 'ticket-expired', 'too-large', 'unsupported-type', 'rate-limited', 'paused', 'error', 'personal-details', 'bad-reply-address']);
  for (const response of responses) {
    assertWorkerHeaders(response, `status ${response.status}`);
    const text = await response.text();
    assert.ok(!text.includes(marker), 'nothing from the request is echoed');
    const parsed = JSON.parse(text);
    assert.deepEqual(Object.keys(parsed), ['status']);
    assert.ok(allowedBodies.has(parsed.status), parsed.status);
  }
});
