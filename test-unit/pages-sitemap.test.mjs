import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { canonicalOfIndexablePage } from '../scripts/pages-sitemap.mjs';
import { linkPreviewTags } from '../scripts/page-shell.mjs';
import { SITE_ORIGIN } from '../site.config.mjs';

const PUBLIC = new URL('../public/', import.meta.url);
const read = (file) => readFileSync(new URL(file, PUBLIC), 'utf8');
const locs = (file) => [...read(file).matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].replace(/\/$/, '/index.html'));
const pages = readdirSync(PUBLIC, { recursive: true }).filter((file) => file.endsWith('.html'));

test('every indexable page is in exactly one sitemap, and no noindex page is in the generated one', () => {
  const all = ['sitemap.xml', 'big-ideas/sitemap.xml', 'sitemap-pages.xml'].flatMap(locs);
  assert.equal(new Set(all).size, all.length, 'no address is listed twice');
  const listed = new Set(all);
  const indexable = pages.map((file) => canonicalOfIndexablePage(read(file))).filter(Boolean).map((url) => url.replace(/\/$/, '/index.html'));
  assert.deepEqual(indexable.filter((url) => !listed.has(url)), []);
  const allowed = new Set(indexable);
  assert.deepEqual(locs('sitemap-pages.xml').filter((url) => !allowed.has(url)), []);
});

test('every page with a canonical link has link preview tags that agree with it, and the picture exists', () => {
  for (const file of pages) {
    const html = read(file);
    const canonical = html.match(/<link rel="canonical" href="([^"]+)">/)?.[1];
    if (!canonical) continue;
    assert.ok(html.includes(`<meta property="og:url" content="${canonical}">`), file);
    assert.ok(html.includes(`<meta property="og:image" content="${SITE_ORIGIN}/img/share-card.png">`), file);
  }
  assert.ok(existsSync(new URL('img/share-card.png', PUBLIC)));
});

test('a double quote in a title cannot break out of its tag', () => {
  assert.ok(linkPreviewTags({ title: 'A "b"', description: 'd', url: 'u' }).includes('content="A &quot;b&quot;"'));
});
