// The domain role addresses (owner decision, 5 Dec 2026): privacy@ is on the privacy page as a second way to reach the site, and
// security@ is in /.well-known/security.txt. Neither is written whole in a page's source; both forward to the owner.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(root, path), 'utf8');

test('the privacy page offers privacy@ as a joined-up link, never the whole address in the source', () => {
  const html = read('public/privacy.html');
  assert.match(html, /<a class="js-email" data-user="privacy"[^>]*>privacy at mathscourses\.uk<\/a>/);
  assert.doesNotMatch(html, /privacy@|mailto:/i);
  assert.match(html, /<script[^>]+src="js\/main\.js/, 'the page loads the script that joins the address');
});

test('main.js joins a js-email link into a mailto on the current domain', () => {
  const script = read('public/js/main.js');
  assert.match(script, /a\.js-email\[data-user\]/);
  assert.match(script, /'mailto:' \+ address/);
  assert.doesNotMatch(script, /@mathscourses/, 'no whole address in the script either');
});

test('security.txt names security@, is canonical on the live domain, and has not expired (renew it within a year)', () => {
  const text = read('public/.well-known/security.txt');
  assert.match(text, /^Contact: mailto:security@mathscourses\.uk$/m);
  assert.match(text, /^Canonical: https:\/\/mathscourses\.uk\/\.well-known\/security\.txt$/m);
  const expires = Date.parse(/^Expires: (.+)$/m.exec(text)?.[1] ?? '');
  assert.ok(expires > Date.now() + 30 * 24 * 60 * 60 * 1000, 'Expires is more than a month away: update it');
  assert.ok(expires < Date.now() + 366 * 24 * 60 * 60 * 1000, 'Expires is no more than a year away (RFC 9116 advice)');
});
