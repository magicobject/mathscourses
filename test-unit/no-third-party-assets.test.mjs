// No built page or stylesheet may load a font, stylesheet, script, image or frame from another host, and the Content
// Security Policy names no host at all. (The privacy page tells visitors that nothing is loaded from anywhere else.)
// These read the built pages in public/, so run `npm run build` first (npm test does).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const publicDirectory = join(root, 'public');

function walk(directory, wanted) {
  return readdirSync(directory).flatMap((name) => {
    const full = join(directory, name);
    if (statSync(full).isDirectory()) return walk(full, wanted);
    return wanted(full) ? [full] : [];
  });
}

const OTHER_HOST = /^(?:https?:)?\/\//i;
/** Link relations that make the browser fetch something (canonical and alternate only name an address). */
const FETCHING_RELATIONS = /\b(?:stylesheet|preload|modulepreload|prefetch|preconnect|dns-prefetch|icon|manifest)\b/i;

test('no built page links a font, stylesheet, script, image or frame on another host', () => {
  const pages = walk(publicDirectory, (file) => file.endsWith('.html'));
  assert.ok(pages.length > 300, `found ${pages.length} pages`);
  for (const file of pages) {
    const name = relative(publicDirectory, file).split(sep).join('/');
    const html = readFileSync(file, 'utf8');
    for (const tag of html.match(/<link\b[^>]*>/gi) ?? []) {
      const relation = /\brel="([^"]*)"/i.exec(tag)?.[1] ?? '';
      const target = /\bhref="([^"]*)"/i.exec(tag)?.[1] ?? '';
      if (FETCHING_RELATIONS.test(relation)) assert.doesNotMatch(target, OTHER_HOST, `${name}: ${tag}`);
    }
    for (const tag of html.match(/<(?:script|img|iframe|source|video|audio|embed|object)\b[^>]*>/gi) ?? []) {
      const target = /\b(?:src|data)="([^"]*)"/i.exec(tag)?.[1] ?? '';
      assert.doesNotMatch(target, OTHER_HOST, `${name}: ${tag}`);
    }
    assert.doesNotMatch(html, /fonts\.(?:googleapis|gstatic)\.com/, name);
  }
});

test('no stylesheet imports or loads anything from another host', () => {
  for (const file of walk(publicDirectory, (name) => name.endsWith('.css'))) {
    const css = readFileSync(file, 'utf8');
    assert.doesNotMatch(css, /@import\s+(?:url\()?["']?(?:https?:)?\/\//i, relative(root, file));
    assert.doesNotMatch(css, /url\(\s*["']?(?:https?:)?\/\//i, relative(root, file));
  }
});

test('the Content Security Policy lists no outside host', () => {
  const csp = /Content-Security-Policy: (.+)/.exec(readFileSync(join(publicDirectory, '_headers'), 'utf8'))?.[1] ?? '';
  assert.ok(csp.length > 0);
  assert.doesNotMatch(csp, /https?:\/\//);
  assert.ok(csp.split('; ').includes("font-src 'self'"));
});
