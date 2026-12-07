// How the contact page is built and configured: its own go-live gate, switch, limiter and counter (security-architect
// condition C4), the wording and the fields of the page (C5), the no-storage and no-leak rules (C6), and that a change
// to any of it runs the whole test suite. These read the built pages in public/, so run `npm run build` first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadWorker, loadFakes } from './support/worker-loader.mjs';
import { testScopeFor } from '../scripts/test-scope.mjs';
import { contactTopicOptions, fillContactPage } from '../scripts/contact-page.mjs';
import {
  CONTACT_MESSAGE_MAX_CODE_POINTS, CONTACT_PER_DAY_CAP, CONTACT_PER_HOUR_CAP, CONTACT_QUOTA_INSTANCE, CONTACT_TOPICS, CONTACT_TOPIC_LABELS,
  TICKET_CLIENT_WAIT_MS,
} from '../worker/limits.mjs';
import { CONTACT_SENDING_APPROVED } from '../worker/contact-sending-approved.mjs';
import { FEEDBACK_SENDING_APPROVED } from '../worker/sending-approved.mjs';

const { applyContactGate, applyGoLiveGate, CONTACT_SENDING_APPROVED: gateConstant } = await loadWorker('go-live-gate');
const { handleFeedbackRequest } = await loadWorker('handler');
const { QuotaLogic, NOTE_CAPS } = await loadWorker('quota-logic');
const { issueTicket } = await loadWorker('crypto');
const { makeFakes, makeRequest, MemoryKv, TEST_SETTINGS } = await loadFakes();

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(root, path), 'utf8');
const readJson = (path) => JSON.parse(read(path));
const walk = (directory, wanted) => readdirSync(directory).flatMap((name) => {
  const full = join(directory, name);
  return statSync(full).isDirectory() ? walk(full, wanted) : wanted(full) ? [full] : [];
});

// ---------- the go-live gate (C4) ----------

test('C4: the contact page is open (owner decision, 5 Dec 2026), behind its own gate, in its own file', () => {
  assert.equal(CONTACT_SENDING_APPROVED, true);
  assert.equal(gateConstant, CONTACT_SENDING_APPROVED, 'the Worker reads the same value the build reads');
  assert.match(read('worker/contact-sending-approved.mjs'), /^export const CONTACT_SENDING_APPROVED = true;$/m);
  assert.notEqual(read('worker/contact-sending-approved.mjs'), read('worker/sending-approved.mjs'));
  assert.ok(!/export const CONTACT_/.test(read('worker/sending-approved.mjs')) && !/export const FEEDBACK_/.test(read('worker/contact-sending-approved.mjs')), 'two gates, kept apart');
});

test('C4: a closed gate forces only the contact switch off, whatever the secret says', () => {
  const gated = applyContactGate({ ...TEST_SETTINGS, contactEnabled: 'true' }, false);
  assert.equal(gated.contactEnabled, undefined);
  assert.equal(gated.contactTo, TEST_SETTINGS.contactTo, 'other settings pass through untouched');
  assert.equal(gated.feedbackEnabled, 'true');
  assert.equal(gated.ratingEnabled, 'true');
  const settings = { ...TEST_SETTINGS, contactEnabled: 'true' };
  assert.deepEqual(applyContactGate(settings, true), settings, 'an open gate leaves the secret in charge');
});

test('C4: the two gates are independent: opening one never opens the other', () => {
  const allOn = { ...TEST_SETTINGS, feedbackEnabled: 'true', ratingEnabled: 'true', contactEnabled: 'true' };
  const feedbackClosed = applyGoLiveGate(allOn, false);
  assert.equal(feedbackClosed.contactEnabled, 'true', 'the notes gate does not touch the contact switch');
  const contactClosed = applyContactGate(allOn, false);
  assert.equal(contactClosed.feedbackEnabled, 'true', 'the contact gate does not touch the notes switch');
  assert.equal(contactClosed.ratingEnabled, 'true');
  assert.equal(typeof FEEDBACK_SENDING_APPROVED, 'boolean');
});

test('C4: with the gate closed, a well-formed message is answered "paused" and nothing is emailed or counted', async () => {
  const fakes = makeFakes();
  const gated = applyContactGate({ ...TEST_SETTINGS, contactEnabled: 'true' }, false);
  const ticket = await issueTicket(TEST_SETTINGS.ticketKey, fakes.clock.nowMs - 5000, 'contact');
  const body = JSON.stringify({ ticket, topic: 'site', message: 'A problem', reference: '' });
  const response = await handleFeedbackRequest(makeRequest('/api/contact', { body }), gated, fakes.dependencies);
  assert.equal(response.status, 503);
  assert.deepEqual(JSON.parse(await response.text()), { status: 'paused' });
  assert.equal(fakes.sent.length, 0);
  assert.equal(fakes.limiterKeys.contact.length, 0);
  assert.equal(fakes.contactQuotaKv.entries.size, 0);
  const ticketResponse = await handleFeedbackRequest(makeRequest('/api/contact/ticket', { method: 'GET' }), gated, fakes.dependencies);
  assert.equal(ticketResponse.status, 503);
});

test('C4: the Worker entry point applies both gates, reads the contact secrets, and gives the email sender only four fields', () => {
  const entry = read('worker/index.ts');
  assert.match(entry, /applyContactGate\(applyGoLiveGate\(/);
  assert.match(entry, /contactEnabled: env\.CONTACT_ENABLED/);
  assert.match(entry, /contactTo: env\.CONTACT_TO/);
  assert.match(entry, /contactLimiter: env\.CONTACT_RATE_LIMITER/);
  assert.ok(entry.includes('env.EMAIL.send({ from: message.from, to: message.to, subject: message.subject, text: message.text })'), 'no replyTo, cc, bcc or headers can be passed on');
  assert.match(entry, /getByName\(CONTACT_QUOTA_INSTANCE\)\.admit\(nowMs, CONTACT_CAPS\)/);
  assert.ok(!/CONTACT_TO|CONTACT_ENABLED/.test(read('worker/handler.ts')), 'the handler reads settings, never the environment');
});

// ---------- configuration (C4, AC19) ----------

const wrangler = readJson('wrangler.json');

test('C4: wrangler.json gives the contact page its own limiter (a new namespace, about one a minute) and no other new binding', () => {
  const limiter = wrangler.ratelimits.find((candidate) => candidate.name === 'CONTACT_RATE_LIMITER');
  assert.ok(limiter);
  assert.deepEqual(limiter.simple, { limit: 1, period: 60 });
  const namespaces = wrangler.ratelimits.map((candidate) => candidate.namespace_id);
  assert.equal(new Set(namespaces).size, namespaces.length, 'no two limiters share a namespace');
  assert.ok(!['1001', '1002'].includes(limiter.namespace_id));
  assert.deepEqual(wrangler.durable_objects.bindings.map((binding) => [binding.name, binding.class_name]).sort(), [['FEEDBACK_QUOTA', 'FeedbackQuota'], ['RATING_COUNTS', 'RatingCounts']], 'the counter is a new instance of the same class, not a new class');
  assert.deepEqual(wrangler.migrations.flatMap((migration) => migration.new_sqlite_classes ?? []).sort(), ['FeedbackQuota', 'RatingCounts']);
});

test('C4: the contact switch and recipient are secrets, never settings; previews stay paused', () => {
  const text = read('wrangler.json');
  assert.ok(!text.includes('CONTACT_TO'));
  assert.ok(!('CONTACT_ENABLED' in wrangler.vars), 'a vars value would be reset by a deploy');
  assert.equal(wrangler.previews.vars.CONTACT_ENABLED, 'false');
  assert.deepEqual(wrangler.send_email[0].allowed_sender_addresses, ['feedback@mathscourses.uk', 'contact@mathscourses.uk']);
  const environment = read('worker/environment.ts');
  for (const name of ['CONTACT_RATE_LIMITER: RateLimit', 'CONTACT_ENABLED?: string', 'CONTACT_TO?: string']) assert.ok(environment.includes(name), name);
});

test('C6, AC19: still no store of any kind, only the allowed configuration keys, and logging stays the one fixed line', () => {
  const allowedKeys = new Set(['name', 'main', 'compatibility_date', 'build', 'assets', 'send_email', 'ratelimits', 'durable_objects', 'migrations', 'triggers', 'observability', 'vars', 'previews', 'workers_dev', 'preview_urls']);
  assert.deepEqual(Object.keys(wrangler).filter((key) => !allowedKeys.has(key)), []);
  for (const forbidden of ['kv_namespaces', 'r2_buckets', 'd1_databases', 'queues', 'services', 'ai', 'analytics_engine_datasets', 'hyperdrive', 'browser', 'vectorize']) assert.ok(!(forbidden in wrangler), forbidden);
  assert.deepEqual(wrangler.observability.logs, { enabled: true, invocation_logs: false });
  assert.notEqual(wrangler.observability.traces?.enabled, true);
  assert.deepEqual(Object.keys(wrangler.vars).sort(), ['RATING_BODY_MAX_BYTES', 'RATING_DAILY_CAP'], 'no new setting');
  assert.deepEqual(wrangler.triggers.crons.length, 1, 'no new schedule');
});

test('C6: the Worker logs only the fixed line: no console call anywhere in the Worker but the fixed ones', () => {
  for (const file of readdirSync(join(root, 'worker')).filter((name) => /\.(ts|mjs)$/.test(name))) {
    const source = read(`worker/${file}`);
    const calls = source.match(/console\.\w+\(/g) ?? [];
    for (const call of calls) assert.equal(call, 'console.log(', `${file}: ${call}`);
    if (calls.length > 0) assert.ok(['index.ts', 'durable-objects.ts'].includes(file), `${file} logs`);
  }
  assert.match(read('worker/types.ts'), /'bad-reply-address'/, 'a new fixed error code, not free text');
});

test('C4: the contact counter is its own instance of the notes class, with its own caps (10 an hour, 30 a day)', () => {
  assert.equal(CONTACT_QUOTA_INSTANCE, 'contact');
  assert.equal(CONTACT_PER_HOUR_CAP, 10);
  assert.equal(CONTACT_PER_DAY_CAP, 30);
  const notesKv = new MemoryKv();
  const contactKv = new MemoryKv();
  const notes = new QuotaLogic(notesKv);
  const contact = new QuotaLogic(contactKv);
  const caps = { perHour: CONTACT_PER_HOUR_CAP, perDay: CONTACT_PER_DAY_CAP };
  for (let count = 0; count < 10; count++) assert.equal(contact.admit(Date.UTC(2026, 11, 5, 10), caps), 'admitted');
  assert.equal(contact.admit(Date.UTC(2026, 11, 5, 10), caps), 'capReachedAlertDue');
  assert.equal(notes.admit(Date.UTC(2026, 11, 5, 10)), 'admitted', 'the notes counter, with its own storage, is unaffected');
  assert.deepEqual(NOTE_CAPS, { perHour: 60, perDay: 200 }, 'the notes keep their own caps');
  const source = read('worker/durable-objects.ts');
  assert.match(source, /admit\(nowMs: number, caps\?: QuotaCaps\)/);
  assert.match(source, /Number\.isInteger\(caps\.perHour\) && caps\.perHour > 0 && Number\.isInteger\(caps\.perDay\) && caps\.perDay > 0/, 'caps that are not positive whole numbers fail closed');
});

// ---------- the page (C5) ----------

const contactHtml = read('public/contact.html');
const contactText = contactHtml.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replaceAll('&rsquo;', "'").replace(/\s+/g, ' ');

test('C5: the contact page has exactly the four fields and no name, age, phone or school field', () => {
  const fields = [...contactHtml.matchAll(/<(select|textarea|input)\b[^>]*\bid="([^"]+)"/g)].map((match) => `${match[1]}#${match[2]}`);
  assert.deepEqual(fields, ['select#cf-topic', 'textarea#cf-message', 'input#cf-reply', 'input#cf-reference']);
  assert.doesNotMatch(contactHtml, /<form\b/i, 'no form element: pressing Enter can never post it');
  assert.doesNotMatch(contactHtml, /type="submit"/);
  assert.match(contactHtml, /<input type="email" id="cf-reply" autocomplete="off"/);
  assert.match(contactHtml, /<textarea id="cf-message" rows="6" autocomplete="off"/);
  assert.match(contactHtml, /<input type="text" id="cf-reference" name="cf-reference" tabindex="-1" autocomplete="off">/);
  assert.match(contactHtml, /<section class="page-feedback" data-contact-form [^>]* hidden>/, 'hidden until its script has started');
});

test('C5: the topic choices, limits and wait come from the one shared list', () => {
  const options = [...contactHtml.matchAll(/<option value="([^"]*)">([^<]*)<\/option>/g)].map((match) => [match[1], match[2]]);
  assert.deepEqual(options, CONTACT_TOPICS.map((topic) => [topic, CONTACT_TOPIC_LABELS[topic]]));
  assert.match(contactHtml, new RegExp(`data-max="${CONTACT_MESSAGE_MAX_CODE_POINTS}" data-wait-ms="${TICKET_CLIENT_WAIT_MS}"`));
  assert.ok(contactHtml.includes(`0 of ${CONTACT_MESSAGE_MAX_CODE_POINTS}`));
  assert.equal(contactTopicOptions().split('\n').length, CONTACT_TOPICS.length);
  assert.throws(() => fillContactPage('{{CONTACT_SOMETHING_NEW}}'), /unfilled/);
});

test('C5: the page carries the owner\'s wording: under 13, no name school or address, Childline, the reply-address label', () => {
  for (const line of [
    'If you are under 13, please ask a parent, carer or teacher to send this for you.',
    "Please don't put your name, school or address in the message.",
    'If something is worrying you or you feel unsafe, please tell a grown-up you trust, like a teacher or someone at home. You can also contact Childline.',
    'Your email address, only if you want a reply. We use it only to reply to you.',
  ]) assert.ok(contactText.includes(line), line);
  assert.match(contactHtml, /<a href="privacy\.html">What we keep<\/a>/);
});

test('C5: a <noscript> says what else to do when JavaScript is off', () => {
  const noscript = /<noscript>([\s\S]*?)<\/noscript>/.exec(contactHtml)?.[1] ?? '';
  const text = noscript.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  assert.ok(text.includes('try again later'));
  assert.ok(text.includes('can be made in any way you like'));
  assert.ok(text.includes('needs JavaScript'));
});

test('C5: the page is kept out of search results until its own gate is open, and nothing links to it before then', () => {
  assert.equal(/<meta name="robots" content="noindex, nofollow">/.test(contactHtml), !CONTACT_SENDING_APPROVED);
  assert.equal(read('public/sitemap.xml').includes('<loc>https://mathscourses.uk/contact.html</loc>'), CONTACT_SENDING_APPROVED, 'in the sitemap exactly when the gate is open');
  assert.match(contactHtml, /<link rel="canonical" href="https:\/\/mathscourses\.uk\/contact\.html">/);
});

test('C6: the page script sends only to the two contact routes, stores nothing, and has no outside address', () => {
  const script = read('public/js/contact-form.mjs');
  assert.deepEqual([...script.matchAll(/fetch\('([^']+)'/g)].map((match) => match[1]).sort(), ['/api/contact', '/api/contact/ticket']);
  assert.ok(!/localStorage|sessionStorage|document\.cookie|indexedDB|navigator\.sendBeacon|XMLHttpRequest|WebSocket/.test(script));
  assert.ok(!/https?:\/\//.test(script));
  assert.ok(!/console\./.test(script), 'nothing typed is ever logged');
  assert.ok(!/\.submit\(|type="submit"|<form/.test(script));
  assert.ok(!/@[a-z0-9-]+\.[a-z]/i.test(script.replace(/'[^']*'/g, '')), 'no address in code');
});

test('C6: the contact page and its script hold no email address but the fixed sender, and the built page loads nothing from outside', () => {
  const allowed = new Set(['contact@mathscourses.uk']);
  for (const text of [read('src/pages/contact.html'), contactHtml, read('public/js/contact-form.mjs'), read('scripts/contact-page.mjs'), read('worker/reply-address.mjs')]) {
    for (const address of text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) ?? []) assert.ok(allowed.has(address), address);
  }
  assert.doesNotMatch(contactHtml, /mailto:/);
  assert.doesNotMatch(contactHtml, /(?:src|href)="(?:https?:)?\/\/(?!mathscourses\.uk)/, 'no outside link, script, style or embed');
});

test('the build copies the Worker\'s own reply-address check to the page, so the two can never disagree', () => {
  assert.equal(read('public/js/reply-address.mjs'), read('worker/reply-address.mjs'));
  assert.equal(read('public/js/personal-details.mjs'), read('worker/personal-details.mjs'));
  assert.ok(read('.gitignore').includes('public/js/reply-address.mjs'), 'generated, never committed');
});

test('the Worker imports nothing from outside (no new dependency for the contact route)', () => {
  for (const file of readdirSync(join(root, 'worker')).filter((name) => name.endsWith('.ts'))) {
    for (const [, specifier] of read(`worker/${file}`).matchAll(/from '([^']+)'/g)) assert.ok(specifier.startsWith('./') || specifier === 'cloudflare:workers', `${file} imports ${specifier}`);
  }
});

// ---------- the test scope ----------

test('a change to the contact page, its script, its Worker route, its privacy wording or its tests runs the whole suite', () => {
  for (const file of [
    'src/pages/contact.html', 'public/js/contact-form.mjs', 'scripts/contact-page.mjs', 'scripts/privacy-contact.mjs', 'worker/reply-address.mjs',
    'worker/contact-sending-approved.mjs', 'worker/handler.ts', 'worker/email.ts', 'worker/validate.ts', 'src/pages/privacy.html', 'scripts/privacy-placeholders.mjs',
    'test/contact.spec.ts', 'test-unit/contact-config.test.mjs', 'test-unit/contact-worker-handler.test.mjs', 'wrangler.json', 'test/support/pages.ts',
  ]) {
    assert.equal(testScopeFor([file]).playwrightFilters, 'all', file);
    assert.equal(testScopeFor([file, 'src/pages/courses/ks2/y3-addition.html']).playwrightFilters, 'all', `${file} with a KS2 page`);
  }
});

test('the contact page is registered with the page lists the specs use', () => {
  assert.ok(read('test/support/pages.ts').includes("path: '/contact.html'"));
  assert.ok(existsSync(join(root, 'test/contact.spec.ts')));
  const builtPages = walk(join(root, 'public'), (file) => file.endsWith('.html')).map((file) => relative(join(root, 'public'), file).split(sep).join('/'));
  assert.ok(builtPages.includes('contact.html'));
});
