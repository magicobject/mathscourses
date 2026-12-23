// The go-live switch (site.config.mjs SITE_IS_LIVE): while the site is not live, every response is noindex and
// robots.txt disallows everything. The two outputs always follow the one switch.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderHeadersFile, renderRobotsTxt } from '../scripts/site-switch.mjs';
import { SITE_IS_LIVE, SITE_ORIGIN } from '../site.config.mjs';

const template = readFileSync(new URL('../src/site/headers.template', import.meta.url), 'utf8');

test('not live: robots.txt disallows everything and names no sitemap', () => {
  const robots = renderRobotsTxt({ isLive: false });
  assert.match(robots, /^User-agent: \*\r?\nDisallow: \/\r?\n$/);
  assert.doesNotMatch(robots, /Sitemap/i);
});

test('live: robots.txt allows everything and names the sitemap on the site host', () => {
  const robots = renderRobotsTxt({ isLive: true });
  assert.match(robots, /Allow: \//);
  assert.doesNotMatch(robots, /Disallow:\s*\/\s*$/m);
  assert.ok(robots.includes(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`));
  assert.ok(robots.includes(`Sitemap: ${SITE_ORIGIN}/sitemap-pages.xml`));
});

test('not live: the headers file sends noindex on every path, under the same /* block as the CSP', () => {
  const headers = renderHeadersFile(template, { isLive: false });
  const everyPathBlock = headers.split(/\r?\n\r?\n/).find((block) => block.startsWith('/*'));
  assert.ok(everyPathBlock.includes('X-Robots-Tag: noindex, nofollow'));
  assert.ok(everyPathBlock.includes('Content-Security-Policy:'));
  assert.doesNotMatch(headers, /\{\{/);
});

test('live: the headers file has no noindex and no leftover placeholder', () => {
  const headers = renderHeadersFile(template, { isLive: true });
  assert.doesNotMatch(headers, /X-Robots-Tag/i);
  assert.doesNotMatch(headers, /\{\{/);
  assert.ok(headers.includes('Content-Security-Policy:'));
});

test('the template contains the placeholder exactly once', () => {
  assert.equal(template.split('{{ROBOTS_HEADER}}').length - 1, 1);
});

test('the site is live on mathscourses.uk (went live 4 Dec 2026), so only the custom domain serves it', () => {
  assert.equal(SITE_IS_LIVE, true);
  const wrangler = JSON.parse(readFileSync(new URL('../wrangler.json', import.meta.url), 'utf8'));
  // The workers.dev and preview addresses carry the Cloudflare account name, so they are off once live.
  assert.equal(wrangler.workers_dev, false);
  assert.equal(wrangler.preview_urls, false);
});

test('the built public files follow the switch', () => {
  const builtHeaders = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8');
  const builtRobots = readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8');
  assert.equal(builtHeaders, renderHeadersFile(template, { isLive: SITE_IS_LIVE }));
  assert.equal(builtRobots, renderRobotsTxt({ isLive: SITE_IS_LIVE }));
});
