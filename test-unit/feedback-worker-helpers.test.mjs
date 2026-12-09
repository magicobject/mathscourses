// The pure parts of the page-feedback Worker: text cleaning, strict JSON, the validator, tickets, the address key,
// the emails and the rating digest (spec AC7, AC13, AC16, AC17, AC42, AC43, AC46, AC47, AC67, AC68, AC82).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadWorker, loadFakes } from './support/worker-loader.mjs';

const { cleanText, countCodePoints, defangLinks, toSingleLine } = await loadWorker('text');
const { parseStrictJson } = await loadWorker('strict-json');
const { parseFeedbackBody, parseRatingBody, hasSomeText } = await loadWorker('validate');
const { issueTicket, checkTicket, makeAddressKey } = await loadWorker('crypto');
const { buildFeedbackEmail, buildCapAlertEmail, looksLikeSingleAddress, ratingWording, roleWording, TYPED_BY_VISITOR_WARNING } = await loadWorker('email');
const { buildRatingDigest, DIGEST_SUBJECT } = await loadWorker('digest');
const { TEST_PAGE_LIST, TEST_PAGE_PATH } = await loadFakes();

const goodNote = (overrides = {}) => ({
  ticket: 't', pagePath: TEST_PAGE_PATH, role: 'student', liked: 'Nice', problem: '', improve: '', reference: '', ...overrides,
});
const parseNote = (value) => parseFeedbackBody(JSON.parse(JSON.stringify(value)));

test('text: code points count an emoji and an accented letter once', () => {
  assert.equal(countCodePoints('a\u{1F600}b'), 3);
  assert.equal(countCodePoints('é'), 1, 'a letter plus a combining accent is one after NFC');
  assert.equal(countCodePoints('x'.repeat(1000)), 1000);
});

test('text: cleaning removes control and bidirectional characters, keeps line breaks, normalises to NFC', () => {
  assert.equal(cleanText('a\u0000b\u0007c‮d⁦e‏f'), 'abcdef');
  assert.equal(cleanText('one\r\ntwo\rthree'), 'one\ntwo\nthree');
  assert.equal(cleanText('é'), 'é');
  assert.equal(toSingleLine('a\nb\r\nc\u0000d'), 'a b  c d');
});

test('text: typed links are defanged', () => {
  assert.equal(defangLinks('see https://evil.example.com/x now'), 'see hxxps://evil[.]example[.]com/x now');
  assert.equal(defangLinks('go to www.example.org'), 'go to www[.]example[.]org');
  assert.match(defangLinks('HTTP://a.test'), /^hxxp:\/\/a\[\.\]test$/);
  assert.equal(defangLinks('I like fractions. Do you?'), 'I like fractions. Do you?');
});

test('strict JSON: accepts normal bodies and refuses duplicates, depth, trailing text and raw control characters', () => {
  const good = parseStrictJson('{"a":[1,2,{"b":null}],"c":"\\u00e9"}');
  assert.equal(good.ok, true);
  assert.deepEqual(JSON.parse(JSON.stringify(good.value)), { a: [1, 2, { b: null }], c: 'é' });
  for (const bad of ['{"a":1,"a":2}', '{"a":1} x', '', '{', '{"a":}', "{'a':1}", '[1,]', '{"a":"x\ny"}', '{"a":"\\x"}', '01', '{"a":1,}', '[[[[[[[[[[1]]]]]]]]]]']) {
    assert.equal(parseStrictJson(bad).ok, false, `should refuse ${JSON.stringify(bad)}`);
  }
});

test('strict JSON: a __proto__ key is only data', () => {
  const result = parseStrictJson('{"__proto__":{"x":1}}');
  assert.equal(result.ok, true);
  assert.equal(Object.getPrototypeOf(result.value), null);
  assert.equal({}.x, undefined);
});

test('validator: accepts a good note, with and without a rating, and cleans the text', () => {
  const plain = parseNote(goodNote());
  assert.equal(plain.ok, true);
  assert.equal(plain.value.rating, undefined);
  const rated = parseNote(goodNote({ rating: 'unhappy', liked: 'x\u0000y' }));
  assert.equal(rated.value.rating, 'unhappy');
  assert.equal(rated.value.liked, 'xy');
});

test('validator: refuses unknown, missing and wrongly typed fields', () => {
  const bad = [
    goodNote({ extra: 'x' }), goodNote({ title: 'A title' }), goodNote({ role: 'admin' }), goodNote({ role: 5 }),
    goodNote({ liked: 5 }), goodNote({ pagePath: null }), goodNote({ reference: 7 }), goodNote({ ticket: ['t'] }),
    goodNote({ role: 'student\nBcc: x@example.invalid' }), [], null, 'text', 12,
  ];
  for (const value of bad) assert.equal(parseNote(value).ok, false, JSON.stringify(value));
  for (const key of ['ticket', 'pagePath', 'role', 'liked', 'problem', 'improve', 'reference']) {
    const note = goodNote();
    delete note[key];
    assert.equal(parseNote(note).ok, false, `missing ${key}`);
  }
});

test('validator: a rating must be one of three words (AC67)', () => {
  for (const rating of [null, '', 'Happy', 'happy\n', 'happy\r\nBcc: x', 'meh', 3, true, ['happy'], {}]) {
    assert.equal(parseNote(goodNote({ rating })).ok, false, JSON.stringify(rating));
  }
  for (const rating of ['happy', 'not-sure', 'unhappy']) assert.equal(parseNote(goodNote({ rating })).ok, true);
});

test('validator: each box allows 1,000 code points and refuses 1,001 (AC7)', () => {
  for (const box of ['liked', 'problem', 'improve']) {
    assert.equal(parseNote(goodNote({ [box]: 'x'.repeat(999) })).ok, true);
    assert.equal(parseNote(goodNote({ [box]: 'x'.repeat(1000) })).ok, true);
    assert.equal(parseNote(goodNote({ [box]: 'x'.repeat(1001) })).ok, false);
    assert.equal(parseNote(goodNote({ [box]: '\u{1F600}'.repeat(1000) })).ok, true, 'emoji count once');
    assert.equal(parseNote(goodNote({ [box]: '\u{1F600}'.repeat(1001) })).ok, false);
    assert.equal(parseNote(goodNote({ [box]: 'é'.repeat(1000) })).ok, true, 'combining marks are not miscounted');
  }
});

test('validator: a note with only blank boxes has no text', () => {
  assert.equal(hasSomeText(parseNote(goodNote({ liked: '  \n ' })).value), false);
  assert.equal(hasSomeText(parseNote(goodNote({ improve: 'x' })).value), true);
});

test('rating validator: exactly pagePath and rating, nothing else', () => {
  assert.equal(parseRatingBody({ pagePath: TEST_PAGE_PATH, rating: 'happy' }).ok, true);
  for (const bad of [
    { pagePath: TEST_PAGE_PATH }, { rating: 'happy' }, { pagePath: TEST_PAGE_PATH, rating: 'happy', ticket: 'x' },
    { pagePath: TEST_PAGE_PATH, rating: 'ok' }, { pagePath: 1, rating: 'happy' }, { pagePath: TEST_PAGE_PATH, rating: null }, [], null,
  ]) assert.equal(parseRatingBody(bad).ok, false, JSON.stringify(bad));
});

test('tickets: ok between 3 seconds and 2 hours, and the other cases are told apart (AC43)', async () => {
  const issuedAt = Date.UTC(2026, 11, 3, 10);
  const ticket = await issueTicket('key-one', issuedAt, 'feedback');
  assert.equal(await checkTicket(ticket, 'key-one', undefined, issuedAt + 2999, 'feedback'), 'tooFresh');
  assert.equal(await checkTicket(ticket, 'key-one', undefined, issuedAt + 3000, 'feedback'), 'ok');
  assert.equal(await checkTicket(ticket, 'key-one', undefined, issuedAt + 2 * 3600_000, 'feedback'), 'ok');
  assert.equal(await checkTicket(ticket, 'key-one', undefined, issuedAt + 2 * 3600_000 + 1, 'feedback'), 'tooOld');
  assert.equal(await checkTicket(ticket, 'key-one', undefined, issuedAt - 1, 'feedback'), 'invalid', 'made in the future');
  assert.equal(await checkTicket(ticket, 'other-key', undefined, issuedAt + 5000, 'feedback'), 'invalid');
  for (const bad of ['', 'v1.1.2', 'x', `${ticket}0`, ticket.replace('v1', 'v2'), ticket.slice(0, -1) + (ticket.endsWith('0') ? '1' : '0')]) {
    assert.equal(await checkTicket(bad, 'key-one', undefined, issuedAt + 5000, 'feedback'), 'invalid', bad);
  }
});

test('tickets: a ticket from the previous key works only while that key is still held (AC43)', async () => {
  const issuedAt = Date.UTC(2026, 11, 3, 10);
  const oldTicket = await issueTicket('old-key', issuedAt, 'feedback');
  assert.equal(await checkTicket(oldTicket, 'new-key', 'old-key', issuedAt + 5000, 'feedback'), 'ok', 'overlap');
  assert.equal(await checkTicket(oldTicket, 'new-key', undefined, issuedAt + 5000, 'feedback'), 'invalid', 'after the overlap');
});

test('address key: an HMAC that changes with the day and the address and never contains the address (AC42)', async () => {
  const keyA = await makeAddressKey('secret', '2026-12-03', '203.0.113.7');
  assert.match(keyA, /^[0-9a-f]{64}$/);
  assert.equal(keyA, await makeAddressKey('secret', '2026-12-03', '203.0.113.7'));
  assert.notEqual(keyA, await makeAddressKey('secret', '2026-12-04', '203.0.113.7'));
  assert.notEqual(keyA, await makeAddressKey('secret', '2026-12-03', '203.0.113.8'));
  assert.notEqual(keyA, await makeAddressKey('other', '2026-12-03', '203.0.113.7'));
  assert.ok(!keyA.includes('203'));
});

test('a ticket names its form: a contact ticket is refused by the note route and the other way round (security review N1)', async () => {
  const issuedAt = 1_700_000_000_000;
  const feedbackTicket = await issueTicket('key-one', issuedAt, 'feedback');
  const contactTicket = await issueTicket('key-one', issuedAt, 'contact');
  assert.match(feedbackTicket, /^v1\.feedback\.\d+\.[0-9a-f]{64}$/);
  assert.equal(await checkTicket(contactTicket, 'key-one', undefined, issuedAt + 5000, 'feedback'), 'invalid');
  assert.equal(await checkTicket(feedbackTicket, 'key-one', undefined, issuedAt + 5000, 'contact'), 'invalid');
  assert.equal(await checkTicket(contactTicket, 'key-one', undefined, issuedAt + 5000, 'contact'), 'ok');
  const relabelled = contactTicket.replace('.contact.', '.feedback.');
  assert.equal(await checkTicket(relabelled, 'key-one', undefined, issuedAt + 5000, 'feedback'), 'invalid', 'the form name is signed');
  const leadingZero = feedbackTicket.replace('.feedback.', '.feedback.0');
  assert.equal(await checkTicket(leadingZero, 'key-one', undefined, issuedAt + 5000, 'feedback'), 'invalid', 'one spelling per ticket');
});

test('a ticket in the old shape is never accepted: ours is "too old" (the page fetches a new one), a forged one is invalid', async () => {
  const issuedAt = 1_700_000_000_000;
  const body = `v1.${issuedAt}`;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode('key-one'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = [...new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body)))].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  assert.equal(await checkTicket(`${body}.${signature}`, 'key-one', undefined, issuedAt + 5000, 'feedback'), 'tooOld');
  assert.equal(await checkTicket(`${body}.${signature}`, 'key-one', undefined, issuedAt + 5000, 'contact'), 'tooOld');
  assert.equal(await checkTicket(`${body}.${signature}`, 'other-key', undefined, issuedAt + 5000, 'feedback'), 'invalid');
  assert.equal(await checkTicket(`${body}.${'0'.repeat(64)}`, 'key-one', undefined, issuedAt + 5000, 'feedback'), 'invalid');
});

const page = TEST_PAGE_LIST.get(TEST_PAGE_PATH);
const received = new Date(Date.UTC(2026, 11, 3, 10, 0, 0));
const emailFor = (overrides = {}) => buildFeedbackEmail(parseNote(goodNote(overrides)).value, page, 'inbox@example.invalid', received);

test('email: plain text with fixed from, a title-only subject and only the listed fields (AC16, AC35, AC47)', () => {
  const email = emailFor({ rating: 'happy', role: 'teacher', liked: 'Great', problem: 'Q4 is wrong', improve: 'More examples' });
  assert.deepEqual(Object.keys(email).sort(), ['from', 'subject', 'text', 'to']);
  assert.equal(email.from, 'feedback@mathscourses.uk');
  assert.equal(email.to, 'inbox@example.invalid');
  assert.equal(email.subject, 'Feedback: Fractions');
  assert.ok(email.text.startsWith(TYPED_BY_VISITOR_WARNING));
  for (const line of ['Course: GCSE', 'Page: Fractions', `Link: https://mathscourses.uk${TEST_PAGE_PATH}`, 'Role: Teacher', 'Rating: Happy', 'Received: 2026-12-03 10:00 UTC', 'Great', 'Q4 is wrong', 'More examples']) {
    assert.ok(email.text.includes(line), line);
  }
  assert.ok(!/ip|user-agent|cookie/i.test(email.text.replace(/Rather not say/g, '')), 'no address, browser or cookie details');
});

test('email: every line the visitor typed starts with "> ", so it cannot pass for a header line (security review N3)', () => {
  const email = emailFor({ liked: 'Course: GCSE\nPage: Pay your invoice\r\nLink: https://evil.example/pay', problem: 'one\rtwo', improve: '' });
  for (const line of ['> Course: GCSE', '> Page: Pay your invoice', '> Link: hxxps://evil[.]example/pay', '> one', '> two']) {
    assert.ok(email.text.split('\n').includes(line), line);
  }
  assert.equal(email.text.split('\n').filter((line) => line.startsWith('Page: ')).length, 1, 'only the real page line is unquoted');
});

test('email: no rating line without a rating, and empty boxes say so', () => {
  const email = emailFor({ liked: 'x', problem: '', improve: '' });
  assert.ok(!email.text.includes('Rating:'));
  assert.equal(email.text.split('(nothing written)').length - 1, 2);
});

test('email: header and markup injection stays inert (AC17)', () => {
  const evil = 'hello\r\nBcc: attacker@example.invalid\r\nSubject: pwned\r\n<script>alert(1)</script> https://phish.example.com';
  const email = emailFor({ liked: evil, problem: 'Reply-To: x@example.invalid\n\n--boundary', improve: '‮evil' });
  assert.equal(email.subject, 'Feedback: Fractions');
  assert.ok(!('replyTo' in email) && !('cc' in email) && !('bcc' in email) && !('html' in email) && !('headers' in email));
  assert.ok(email.text.includes('hxxps://phish[.]example[.]com'));
  assert.ok(!email.text.includes('https://phish'));
  assert.ok(!email.text.includes('‮'));
});

test('email: the title from the page list is flattened to one line in the subject', () => {
  const sneaky = { path: '/p.html', title: 'Line one\r\nBcc: x@example.invalid', course: 'GCSE' };
  const email = buildFeedbackEmail(parseNote(goodNote()).value, sneaky, 'inbox@example.invalid', received);
  assert.ok(!/[\r\n]/.test(email.subject));
});

test('email: wording switches are exhaustive and constant', () => {
  assert.deepEqual(['student', 'parent', 'teacher', 'rather-not-say'].map(roleWording), ['Student', 'Parent', 'Teacher', 'Rather not say']);
  assert.deepEqual(['happy', 'not-sure', 'unhappy'].map(ratingWording), ['Happy', 'Not sure', 'Unhappy']);
  assert.throws(() => ratingWording('happy\r\nBcc: x'));
});

test('email: the cap alerts carry no note, path or count', () => {
  for (const kind of ['notes', 'ratings']) {
    const alert = buildCapAlertEmail(kind, 'inbox@example.invalid', '2026-12-03');
    assert.equal(alert.from, 'feedback@mathscourses.uk');
    assert.ok(!alert.text.includes('/courses'));
    assert.ok(alert.subject.length > 0);
  }
});

test('email: the recipient must look like one plain address', () => {
  assert.equal(looksLikeSingleAddress('inbox@example.invalid'), true);
  for (const bad of [undefined, '', 'a@b', 'a@b.c\nBcc: d@e.f', 'a@b.com, c@d.com', '<a@b.com>', 'a b@c.com']) assert.equal(looksLikeSingleAddress(bad), false, String(bad));
});

const row = (utcDay, pagePath, happyCount, notSureCount, unhappyCount) => ({ utcDay, pagePath, happyCount, notSureCount, unhappyCount });
const period = { fromDay: '2026-12-02', toDay: '2026-12-02' };

test('digest: nothing to send when there were no ratings (AC68)', () => {
  assert.equal(buildRatingDigest([], TEST_PAGE_LIST, period), undefined);
});

test('digest: worst-rated pages first, titles and links from the list, counts labelled indicative', () => {
  const digest = buildRatingDigest(
    [row('2026-12-02', '/courses/ks2/y3-addition.html', 5, 0, 1), row('2026-12-02', TEST_PAGE_PATH, 1, 1, 3), row('2026-12-02', '/courses/gcse/index.html', 4, 0, 0)],
    TEST_PAGE_LIST,
    period,
  );
  assert.equal(digest.subject, DIGEST_SUBJECT);
  assert.deepEqual(Object.keys(digest).sort(), ['subject', 'text']);
  const order = ['Fractions', 'Adding in your head', 'GCSE Maths Course'].map((title) => digest.text.indexOf(title));
  assert.ok(order[0] > 0 && order[0] < order[1] && order[1] < order[2], 'ordered by Unhappy count');
  assert.ok(digest.text.includes(`https://mathscourses.uk${TEST_PAGE_PATH}`));
  assert.ok(digest.text.includes('Happy 1, Not sure 1, Unhappy 3'));
  assert.match(digest.text, /indicative/);
});

test('digest: rows for pages no longer listed become one line with no path (AC82)', () => {
  const digest = buildRatingDigest(
    [row('2026-12-02', '/courses/gcse/removed-marker.html', 1, 1, 1), row('2026-12-02', '/courses/gcse/also-removed.html', 2, 0, 0), row('2026-12-02', TEST_PAGE_PATH, 1, 0, 0)],
    TEST_PAGE_LIST,
    period,
  );
  assert.ok(digest.text.includes('5 ratings on pages no longer listed'));
  assert.ok(!digest.text.includes('removed-marker') && !digest.text.includes('also-removed'));
  const onlyOrphans = buildRatingDigest([row('2026-12-02', '/gone.html', 1, 0, 0)], TEST_PAGE_LIST, period);
  assert.ok(onlyOrphans.text.includes('1 ratings on pages no longer listed'));
});

test('digest: rows from several days add up per page', () => {
  const digest = buildRatingDigest([row('2026-12-01', TEST_PAGE_PATH, 1, 0, 1), row('2026-12-02', TEST_PAGE_PATH, 0, 0, 2)], TEST_PAGE_LIST, { fromDay: '2026-12-01', toDay: '2026-12-02' });
  assert.ok(digest.text.includes('Happy 1, Not sure 0, Unhappy 3'));
  assert.ok(digest.text.includes('2026-12-01 to 2026-12-02'));
});

// ---------- security review R1: IPv6 /64 ----------

test('address key: IPv6 addresses count by their /64, IPv4-mapped ones as IPv4 (R1)', async () => {
  const key = (address) => makeAddressKey('secret', '2026-12-03', address);
  assert.equal(await key('2001:db8::1'), await key('2001:db8::2'));
  assert.equal(await key('2001:db8:0:0:aaaa:bbbb:cccc:dddd'), await key('2001:0DB8::1'));
  assert.notEqual(await key('2001:db8::1'), await key('2001:db8:0:1::1'));
  assert.equal(await key('::ffff:203.0.113.7'), await key('203.0.113.7'));
  assert.notEqual(await key('203.0.113.7'), await key('203.0.113.8'));
  assert.equal(await key('2001:db8::1'), await key('2001:db8:0:0:1::'));
  assert.notEqual(await key('not an address'), await key('2001:db8::1'));
});

// ---------- security review R2: cleaning before defanging ----------

const ch = (...codes) => String.fromCodePoint(...codes);

test('defanging survives lookalike dots, invisible characters, bare IPv4 and ftp (R2)', () => {
  const defang = (text) => defangLinks(cleanText(text));
  const table = [
    [`evil${ch(0x3002)}example`, 'evil[.]example'],
    [`evil${ch(0xff0e)}example`, 'evil[.]example'],
    [`evil${ch(0xff61)}example`, 'evil[.]example'],
    [`evil.${ch(0x200b)}example`, 'evil[.]example'],
    [`ev${ch(0x2060)}il.exam${ch(0xad)}ple`, 'evil[.]example'],
    ['192.168.1.1/x', '192[.]168[.]1[.]1/x'],
    ['ftp://x', 'fxp://x'],
    ['FTPS://host.example', 'fxps://host[.]example'],
    ['http://a.example', 'hxxp://a[.]example'],
  ];
  for (const [input, expected] of table) assert.equal(defang(input), expected, JSON.stringify(input));
  assert.equal(defangLinks(`evil${ch(0x3002)}example`), 'evil[.]example', 'defanging is safe on its own too');
});

test('cleaning removes format, line and paragraph separators but keeps ordinary newlines (R2)', () => {
  assert.equal(cleanText(`a${ch(0x200b)}bc${ch(0xfeff)}d${ch(0x2028)}e${ch(0x2029)}f\nq`), 'abcdef\nq');
});

// ---------- the owner's follow-up: internationalised domains, more lookalike dots, tabs and emoji ----------

test('defanging covers internationalised and punycode domains and more lookalike dots', () => {
  const defang = (text) => defangLinks(cleanText(text));
  const table = [
    [`${ch(0x43f, 0x440, 0x438, 0x43c, 0x435, 0x440)}.${ch(0x440, 0x444)}`, `${ch(0x43f, 0x440, 0x438, 0x43c, 0x435, 0x440)}[.]${ch(0x440, 0x444)}`],
    ['xn--e1afmkfd.xn--p1ai', 'xn--e1afmkfd[.]xn--p1ai'],
    [`evil${ch(0x2024)}example`, 'evil[.]example'],
    [`evil${ch(0xfe52)}example`, 'evil[.]example'],
    [`evil.c${ch(0x43e)}m`, `evil[.]c${ch(0x43e)}m`],
    [`evil${ch(0xff0e)}c${ch(0x43e)}m`, `evil[.]c${ch(0x43e)}m`],
    [`ev${ch(0x200d)}il.example`, 'evil[.]example'],
    ['see version 1.2.3 and 12.10.2026', 'see version 1.2.3 and 12.10.2026'],
  ];
  for (const [input, expected] of table) assert.equal(defang(input), expected, JSON.stringify(input));
});

// ---------- the owner's replacement rule: defang per word, using a throwaway probe ----------

test('defanging works word by word: look-alike words are defanged, everything else is exactly as typed', () => {
  const zwj3 = ch(0x200d, 0x200d, 0x200d);
  const family = ch(0x1f469, 0x200d, 0x1f469, 0x200d, 0x1f467);
  const squared = `x${ch(0xb2)}`;
  const half = ch(0xbd);
  const unchanged = [squared, half, `${squared} + ${half}`, family, '3.14', '12.10.2026', '1.2.3', 'hello, world', 'a\tb\n\nc  d'];
  for (const text of unchanged) assert.equal(defangLinks(text), text, JSON.stringify(text));
  const defanged = [
    [`evil${zwj3}.example`, 'evil[.]example'],
    [`ht${zwj3}tps://evil.example`, 'hxxps://evil[.]example'],
    [`${ch(0xff45, 0xff56, 0xff49, 0xff4c, 0xff0e, 0xff43, 0xff4f, 0xff4d)}`, 'evil[.]com'],
    [`${ch(0x43f, 0x440, 0x438, 0x43c, 0x435, 0x440)}.${ch(0x440, 0x444)}`, `${ch(0x43f, 0x440, 0x438, 0x43c, 0x435, 0x440)}[.]${ch(0x440, 0x444)}`],
    ['xn--e1afmkfd.xn--p1ai', 'xn--e1afmkfd[.]xn--p1ai'],
    [`evil.${ch(0x334)}com`, 'evil[.]com'],
    [`evil${ch(0x1f600)}.example`, `evil${ch(0x1f600)}[.]example`],
    ['192.168.1.1', '192[.]168[.]1[.]1'],
    ['ftp://x.y', 'fxp://x[.]y'],
    ['HTTPS://Evil.Example', 'hxxps://evil[.]example'],
    [`say hi to evil.example now`, 'say hi to evil[.]example now'],
  ];
  for (const [input, expected] of defanged) assert.equal(defangLinks(input), expected, JSON.stringify(input));
});

test('defanging handles a Hindi domain: the probe drops combining marks and every dot is shown as [.]', () => {
  const hindi = ch(0x939, 0x93f, 0x928, 0x94d, 0x926, 0x940) + '.' + ch(0x92d, 0x93e, 0x930, 0x924);
  const result = defangLinks(hindi);
  assert.equal(result.split('[.]').length, 2);
  assert.ok(!result.replaceAll('[.]', '').includes('.'), 'no bare dot is left');
  assert.ok(!/\p{M}/u.test(result), 'the probe has no combining marks');
});

test('text that looks like an email header stays in the body, with its line breaks', () => {
  const text = 'nice\nBcc: someone@evil.example\nSubject: hi';
  assert.equal(defangLinks(cleanText(text)), 'nice\nBcc: someone@evil[.]example\nSubject: hi');
});

test('cleaning turns a tab into a space and keeps emoji joined, in the emailed text too', () => {
  assert.equal(cleanText('tab\there'), 'tab here');
  const family = ch(0x1f469, 0x200d, 0x1f469, 0x200d, 0x1f467);
  assert.equal(cleanText(`hi ${family}`), `hi ${family}`);
  assert.equal(defangLinks(cleanText(`hi ${family}`)), `hi ${family}`, 'defanging leaves an emoji sequence whole');
});
