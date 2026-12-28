import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { cleanLinksInHtml, servedHref } from '../scripts/clean-links.mjs';

const everyPage = () => true;

test('a link to a built page is written as the address the host serves', () => {
  assert.equal(servedHref('percentages.html', everyPage), 'percentages');
  assert.equal(servedHref('../../index.html', everyPage), '../../');
  assert.equal(servedHref('index.html#my-stickers', everyPage), './#my-stickers');
  assert.equal(servedHref('glossary.html?q=1#surd', everyPage), 'glossary?q=1#surd');
});

test('other addresses are left alone', () => {
  for (const href of ['#top', 'data.csv', 'https://example.org/a.html', '//example.org/a.html', 'mailto:a.html']) {
    assert.equal(servedHref(href, everyPage), href);
  }
  assert.equal(servedHref('missing.html', () => false), 'missing.html');
});

test('only links change, never scripts, comments or other attributes', () => {
  const html = '<!-- <a href="a.html"> --><script>x = \'<a href="a.html">\'</script><a class="b" href="a.html">a.html</a><div data-x="a.html"></div>';
  assert.equal(cleanLinksInHtml(html, everyPage), html.replace('class="b" href="a.html"', 'class="b" href="a"'));
});

test('no built page links to an address that redirects', () => {
  const publicDir = join(fileURLToPath(new URL('..', import.meta.url)), 'public');
  const redirecting = readdirSync(publicDir, { recursive: true })
    .filter((file) => file.endsWith('.html'))
    .flatMap((file) => [...readFileSync(join(publicDir, file), 'utf8').matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)]
      .map((match) => match[1])
      .filter((href) => !/^[a-z]+:/i.test(href) && /\.html($|[?#])/.test(href))
      .map((href) => `${file}: ${href}`));
  assert.deepEqual(redirecting.slice(0, 10), []);
});
