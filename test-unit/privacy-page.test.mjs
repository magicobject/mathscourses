import { CONTACT_SENDING_APPROVED } from '../worker/contact-sending-approved.mjs';
// The privacy page (/privacy.html), the go-live check on its placeholders, and the privacy wording on the other pages
// (docs/specs/page-feedback-form.md, AC22 and AC75). These read the built pages in public/, so run `npm run build` first.
import { FEEDBACK_SENDING_APPROVED } from '../worker/sending-approved.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_IS_LIVE } from '../site.config.mjs';
import { assertNoPrivacyPlaceholdersWhenLive, findPrivacyPlaceholders } from '../scripts/privacy-placeholders.mjs';
import { feedbackCourseFor } from '../scripts/feedback-pages.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(root, path), 'utf8');

/** The visible text of a built page: tags removed, entities for the few characters used decoded, spaces collapsed. */
const visibleText = (html) => html
  .replace(/<script[\s\S]*?<\/script>/g, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replaceAll('&mdash;', '\u2014').replaceAll('&rsquo;', "'").replaceAll('&lsquo;', "'").replaceAll('&amp;', '&')
  .replace(/\s+/g, ' ');

const privacyHtml = read('public/privacy.html');
const privacyText = visibleText(privacyHtml);

// ---------- the go-live check on the placeholders ----------

test('placeholders are found whatever dash is used, and clean text has none', () => {
  assert.equal(findPrivacyPlaceholders('<p>[CONTROLLER WORDING &mdash; owner to decide]</p><p>[CONTACT ROUTE \u2014 owner to decide]</p>').length, 2);
  assert.equal(findPrivacyPlaceholders('<p>Maths Courses is run by someone real.</p>').length, 0);
});

test('while the site is not live a placeholder is allowed; once it is live the build fails on one', () => {
  const withPlaceholder = '<p>[CONTACT ROUTE &mdash; owner to decide]</p>';
  assert.doesNotThrow(() => assertNoPrivacyPlaceholdersWhenLive(withPlaceholder, false));
  assert.throws(() => assertNoPrivacyPlaceholdersWhenLive(withPlaceholder, true), /placeholder/i);
  assert.doesNotThrow(() => assertNoPrivacyPlaceholdersWhenLive('<p>All filled in.</p>', true));
});

test('the shipped privacy page has no placeholder once SITE_IS_LIVE is true', () => {
  if (SITE_IS_LIVE) assert.deepEqual(findPrivacyPlaceholders(privacyHtml), []);
  else assert.ok(findPrivacyPlaceholders(privacyHtml).length >= 2, 'while the site is not live the two placeholders are still marked');
});

// ---------- what the page says ----------

test('the privacy page says what is collected, who else handles it, how long it is kept and how to complain', () => {
  const lines = [
    'designed not to collect personal data',
    'a note you type might still contain some',
    'deleted as soon as it is read',
    'Cloudflare',
    'internet address',
    'mailbox provider',
    'stored only on your own device',
    'kept for 90 days',
    'ico.org.uk',
    'The data controller for this site is',
    'who is responsible for the information described on this page',
    FEEDBACK_SENDING_APPROVED ? 'we cannot reply to a note' : 'switched off for now, so nothing you type there is sent',
  ];
  for (const line of lines) assert.ok(privacyText.includes(line), `missing: ${line}`);
});

test('the privacy page never claims there is no personal data', () => {
  assert.doesNotMatch(privacyText, /no personal data/i);
  assert.doesNotMatch(privacyText, /doesn't collect (any )?personal data|does not collect (any )?personal data/i);
});

test('the privacy page links only inside the site, and names the regulator as text, not a link', () => {
  const links = [...privacyHtml.matchAll(/<a [^>]*href="([^"]*)"/g)].map((match) => match[1]);
  assert.ok(links.length > 0);
  for (const link of links) assert.doesNotMatch(link, /^(https?:)?\/\//, `external link ${link}`);
  assert.doesNotMatch(privacyHtml, /mailto:|@[a-z0-9-]+\.[a-z]/i, 'no email address on the page');
});

// Pages with no footer. The graph sketcher is a full-screen app that sends and keeps nothing (docs/graph-sketcher.md);
// test/graph-sketcher.spec.ts checks that, and the Courses page that leads to it has the link.
const PAGES_WITHOUT_A_FOOTER = ['404.html', 'graph-sketcher/index.html'];

test('every course page links its form to the privacy page, and every page footer links to it', () => {
  const walk = (directory) => readdirSync(directory).flatMap((name) => {
    const full = join(directory, name);
    return statSync(full).isDirectory() ? walk(full) : full.endsWith('.html') ? [full] : [];
  });
  const pages = walk(join(root, 'public'));
  assert.ok(pages.length > 300);
  for (const file of pages) {
    const page = relative(join(root, 'public'), file).split(sep).join('/');
    const html = readFileSync(file, 'utf8');
    const depth = page.split('/').length - 1;
    const expectedLink = `href="${'../'.repeat(depth)}privacy"`;
    if (!PAGES_WITHOUT_A_FOOTER.includes(page)) assert.ok(/<footer[\s\S]*<\/footer>/.exec(html)?.[0].includes(expectedLink), `${page}: footer links to the privacy page`);
    if (feedbackCourseFor(page.replace(/\.html$/, ''))) {
      const form = /<section class="page-feedback"[\s\S]*?<\/section>/.exec(html)?.[0] ?? '';
      assert.ok(form.includes(`${expectedLink}>What we keep</a>`), `${page}: the form links to the privacy page`);
    }
  }
});

// ---------- the wording on the parents pages (AC22, AC75) ----------

test('the parents pages no longer say a note goes "nowhere else", and point to the privacy page', () => {
  for (const course of ['ks2', 'ks3', 'gcse']) {
    const html = read(`public/courses/${course}/parents.html`);
    const text = visibleText(html);
    assert.doesNotMatch(text, /nowhere else/i, course);
    assert.ok(text.includes('mailbox provider'), `${course}: names who stores the emailed notes`);
    assert.ok(text.includes('designed not to collect personal data'), `${course}: says what the form is designed to do`);
    assert.ok(html.includes('href="../../privacy"'), `${course}: links to the privacy page`);
  }
});

test('every page footer links to the contact page while its gate is open, and not otherwise', () => {
  const walk = (directory) => readdirSync(directory).flatMap((name) => {
    const full = join(directory, name);
    return statSync(full).isDirectory() ? walk(full) : full.endsWith('.html') ? [full] : [];
  });
  for (const file of walk(join(root, 'public'))) {
    const page = relative(join(root, 'public'), file).split(sep).join('/');
    const footer = /<footer[\s\S]*<\/footer>/.exec(readFileSync(file, 'utf8'))?.[0];
    if (!footer || page === '404.html') continue;
    const link = `<a href="${'../'.repeat(page.split('/').length - 1)}contact">Contact us</a>`;
    assert.equal(footer.includes(link), CONTACT_SENDING_APPROVED, page);
  }
});
