// The go-live switch's two outputs: robots.txt and the _headers file. Both are generated into public/ by the build
// (scripts/build.mjs) from SITE_IS_LIVE in site.config.mjs, so they can never disagree. public/robots.txt and
// public/_headers are therefore not in git; the _headers source is src/site/headers.template.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SITE_IS_LIVE, SITE_ORIGIN } from '../site.config.mjs';

const NOINDEX_HEADER = 'X-Robots-Tag: noindex, nofollow';
const PLACEHOLDER_LINE = /^[ \t]*\{\{ROBOTS_HEADER\}\}[ \t]*\r?\n/m;

export function renderRobotsTxt({ isLive }) {
  if (!isLive) return 'User-agent: *\nDisallow: /\n';
  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\nSitemap: ${SITE_ORIGIN}/big-ideas/sitemap.xml\nSitemap: ${SITE_ORIGIN}/sitemap-pages.xml\n`;
}

export function renderHeadersFile(template, { isLive }) {
  if (!PLACEHOLDER_LINE.test(template)) throw new Error('headers.template has no {{ROBOTS_HEADER}} line');
  return template.replaceAll('\r\n', '\n').replace(PLACEHOLDER_LINE, isLive ? '' : `  ${NOINDEX_HEADER}\n`);
}

/** Writes public/robots.txt and public/_headers for the current switch position. */
export function writeSiteSwitchFiles(root, isLive = SITE_IS_LIVE) {
  const template = readFileSync(join(root, 'src/site/headers.template'), 'utf8');
  writeFileSync(join(root, 'public/_headers'), renderHeadersFile(template, { isLive }));
  writeFileSync(join(root, 'public/robots.txt'), renderRobotsTxt({ isLive }));
}
