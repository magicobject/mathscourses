// The privacy page's contact-form wording (decision, 5 Dec 2026; security-architect condition C8), the link to the contact
// page that only exists while its own gate is open (C5), and the build check that fails if a required part is missing
// once the site is live or the contact page can send. These read the built pages in public/, so run `npm run build` first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONTACT_SENDING_APPROVED } from '../worker/contact-sending-approved.mjs';
import { contactRouteHtml, contactStatusHtml, feedbackStatusHtml, fillContactRoute } from '../scripts/privacy-contact.mjs';
import {
  REQUIRED_PRIVACY_PARTS, assertRequiredPrivacyPartsWhenLive, checkBuiltPrivacyPage, findMissingPrivacyParts, readContactSendingApproved,
} from '../scripts/privacy-placeholders.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(root, path), 'utf8');
const visibleText = (html) => html
  .replace(/<script[\s\S]*?<\/script>/g, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replaceAll('&ldquo;', '"').replaceAll('&rdquo;', '"').replaceAll('&rsquo;', "'").replaceAll('&amp;', '&')
  .replace(/\s+/g, ' ');

const privacyHtml = read('public/privacy.html');
const privacyText = visibleText(privacyHtml);
/** The text of one section: from its h2 to the next h2. */
function sectionText(heading) {
  const start = privacyHtml.indexOf(`<h2>${heading}</h2>`);
  assert.ok(start >= 0, `a "${heading}" section`);
  const next = privacyHtml.indexOf('<h2>', start + 4);
  return visibleText(privacyHtml.slice(start, next < 0 ? undefined : next)).trim();
}

// ---------- the controller (C8) ----------

test('the privacy page names the controller in one sentence, and no longer says "run by one person, its owner"', () => {
  const controllerSection = sectionText('Who is responsible');
  assert.match(controllerSection, /^Who is responsible The data controller for this site is [A-Z][a-z]+ [A-Z][a-z]+, who is responsible for the information described on this page\.$/);
  assert.doesNotMatch(privacyText, /run by one person, its owner/);
});

// ---------- the "Contact form" section (C8) ----------

test('the "Contact form" section says what is received, why, the lawful bases, who handles it and how long it is kept', () => {
  const section = sectionText('Contact form');
  for (const part of [
    'If you are under 13, please ask a parent, carer or teacher to send it for you',
    'what you chose the message is about',
    'the words you typed in the message',
    'your email address, but only if you choose to give one. We use it only to reply to you',
    'when the message arrived, to the nearest hour',
    'We do not send an automatic reply',
    'it is only emailed',
    'Why we use it.',
    'Article 6(1)(c)',
    'a request about your own personal information',
    'Article 6(1)(f)',
    'legitimate interests',
    'Who else handles it.',
    'Cloudflare',
    'mailbox provider',
    'How long we keep it.',
    'deleted 90 days after the last message either way',
    'kept for 12 months after we close it',
  ]) assert.ok(section.includes(part), `the Contact form section is missing: ${part}`);
});

test('the "Contact form" section does not ask for or claim to collect a name, age, phone number or school', () => {
  const section = sectionText('Contact form');
  assert.match(section, /does not ask for your name, age, phone number or school/);
});

// ---------- the rights (C8) ----------

test('the "Your rights" section lists access, rectification, erasure, restriction and objection, and says a request can be made any way', () => {
  const section = sectionText('Your rights');
  for (const right of ['(access)', '(rectification)', '(erasure)', '(restriction)', '(objection)']) assert.ok(section.includes(right), right);
  assert.ok(section.includes('You can make a request any way you like'));
  assert.ok(section.includes('does not have to use the contact page'));
  assert.ok(section.includes('check that the information is really about you'), 'nothing is disclosed before the person is verified');
});

test('the complaint to the regulator is still there', () => {
  assert.ok(privacyText.includes('Information Commissioner'));
  assert.ok(privacyText.includes('ico.org.uk'));
});

test('the retention list names contact messages', () => {
  const section = sectionText('How long things are kept');
  assert.ok(section.includes('Contact messages: 90 days after the last message either way'));
  assert.ok(section.includes('12 months after it is closed'));
});

// ---------- the route to the contact page is tied to its own gate (C5) ----------

test('the wording that points to the contact page matches the gate: a link only while it is open, otherwise "not open yet"', () => {
  const route = sectionText('How to contact us');
  const hasLink = /<a href="contact\.html">/.test(privacyHtml);
  if (CONTACT_SENDING_APPROVED) {
    assert.ok(hasLink, 'approved: the page links to /contact.html');
    assert.doesNotMatch(route, /not open yet/);
    assert.doesNotMatch(sectionText('Contact form'), /not open yet/);
  } else {
    assert.equal(hasLink, false, 'not approved: no link to /contact.html yet');
    assert.match(route, /The contact page is not open yet/);
    assert.match(sectionText('Contact form'), /The contact page is not open yet\. Nothing described in this part is collected until it opens/);
  }
});

test('the route paragraph for each state of the gate', () => {
  assert.match(contactRouteHtml(true), /<a href="contact\.html">contact page<\/a>/);
  assert.match(contactRouteHtml(true), /any way you like/);
  assert.doesNotMatch(contactRouteHtml(false), /<a /);
  assert.match(contactRouteHtml(false), /not open yet/);
  assert.equal(contactStatusHtml(true), '');
  assert.match(contactStatusHtml(false), /not open yet/);
  assert.equal(contactRouteHtml(), contactRouteHtml(CONTACT_SENDING_APPROVED), 'the default is the gate itself');
});

test('the build fills the route token and fails if the source has none', () => {
  assert.equal(fillContactRoute('{{CONTACT_STATUS}}<p>x</p>{{CONTACT_ROUTE}}{{FEEDBACK_STATUS}}', false, false), `${contactStatusHtml(false)}<p>x</p>${contactRouteHtml(false)}${feedbackStatusHtml(false)}`);
  assert.throws(() => fillContactRoute('<p>no token</p>{{CONTACT_STATUS}}{{FEEDBACK_STATUS}}'), /no \{\{CONTACT_ROUTE\}\}/);
  assert.throws(() => fillContactRoute('<p>no token</p>{{CONTACT_ROUTE}}{{FEEDBACK_STATUS}}'), /no \{\{CONTACT_STATUS\}\}/);
  assert.ok(!privacyHtml.includes('{{'), 'no token is left in the built page');
});

test('no other page links to the contact page while its gate is closed', () => {
  if (CONTACT_SENDING_APPROVED) return;
  const walk = (directory) => readdirSync(directory).flatMap((name) => {
    const full = join(directory, name);
    return statSync(full).isDirectory() ? walk(full) : full.endsWith('.html') ? [full] : [];
  });
  for (const file of walk(join(root, 'public'))) {
    assert.ok(!/href="(?:\.\.\/)*contact\.html"/.test(readFileSync(file, 'utf8')), `${file} links to the contact page`);
  }
});

// ---------- the build check: live or approved means every part must be present (C8) ----------

test('the shipped privacy page has every required part', () => {
  assert.deepEqual(findMissingPrivacyParts(privacyHtml), []);
  assert.equal(REQUIRED_PRIVACY_PARTS.length >= 16, true);
});

test('each required part is checked: removing any one makes the check fail when live or approved', () => {
  for (const [name, pattern] of REQUIRED_PRIVACY_PARTS) {
    const match = pattern.exec(privacyHtml);
    assert.ok(match, name);
    const without = privacyHtml.replace(match[0], '');
    assert.ok(findMissingPrivacyParts(without).includes(name), `${name}: removing it is noticed`);
    assert.throws(() => assertRequiredPrivacyPartsWhenLive(without, true), /missing/, name);
    assert.doesNotThrow(() => assertRequiredPrivacyPartsWhenLive(without, false), `${name}: allowed while nothing is live`);
  }
});

test('the check is applied to the built page when the contact page alone is approved', () => {
  assert.equal(readContactSendingApproved(), CONTACT_SENDING_APPROVED);
  assert.doesNotThrow(() => checkBuiltPrivacyPage(root, true));
  assert.doesNotThrow(() => checkBuiltPrivacyPage(root, false));
});

// ---------- the note box line follows its own gate (security-engineer release check B2, 7 Dec 2026) ----------

test('the privacy page says the note box is off only while its gate is closed', async () => {
  const { FEEDBACK_SENDING_APPROVED } = await import('../worker/sending-approved.mjs');
  const offLine = 'switched off for now, so nothing you type there is sent';
  assert.match(feedbackStatusHtml(false), new RegExp(offLine));
  assert.doesNotMatch(feedbackStatusHtml(true), new RegExp(offLine));
  assert.match(feedbackStatusHtml(true), /cannot reply/);
  const source = '{{CONTACT_ROUTE}}{{CONTACT_STATUS}}{{FEEDBACK_STATUS}}';
  assert.doesNotMatch(fillContactRoute(source, true, true), new RegExp(offLine));
  assert.match(fillContactRoute(source, true, false), new RegExp(offLine));
  assert.throws(() => fillContactRoute('{{CONTACT_ROUTE}}{{CONTACT_STATUS}}', true, true), /FEEDBACK_STATUS/);
  if (FEEDBACK_SENDING_APPROVED) assert.doesNotMatch(privacyText, new RegExp(offLine));
  else assert.match(privacyText, new RegExp(offLine));
});
