// The Big Ideas strand's own sitemap, public/big-ideas/sitemap.xml (generated, not in git), made from the one list of
// its pages (src/pages/big-ideas/pages.mjs). The main sitemap (public/sitemap.xml) is kept by hand and is shared by the
// whole site, so a Big Ideas page never needs a change to it: that is what lets the CI gate test only Big Ideas and the
// smoke set for a Big Ideas change. robots.txt names both sitemaps (scripts/site-switch.mjs).
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_ORIGIN } from '../site.config.mjs';
import { servedPath } from './served-path.mjs';
import { BIG_IDEAS_DOORS, BIG_IDEAS_FOLDER, BIG_IDEAS_HUB, BIG_IDEAS_LEGENDS, BIG_IDEAS_PAGES, BIG_IDEAS_TRAILS, bigIdeasPath } from '../src/pages/big-ideas/pages.mjs';

/** The sitemap's text. The hub is listed first and a little higher; the pages follow in the order of the list. */
export function renderBigIdeasSitemap() {
  const entry = (page, priority) => `  <url>\n    <loc>${SITE_ORIGIN}${servedPath(bigIdeasPath(page.id))}</loc>\n    <changefreq>monthly</changefreq>\n    <priority>${priority}</priority>\n  </url>\n`;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entry(BIG_IDEAS_HUB, '0.6')}${entry(BIG_IDEAS_DOORS, '0.6')}${entry(BIG_IDEAS_LEGENDS, '0.6')}${BIG_IDEAS_TRAILS.map((page) => entry(page, '0.5')).join('')}${BIG_IDEAS_PAGES.map((page) => entry(page, '0.5')).join('')}</urlset>\n`;
}

export function writeBigIdeasSitemap(root) {
  const outFile = join(root, 'public', BIG_IDEAS_FOLDER, 'sitemap.xml');
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, renderBigIdeasSitemap());
  console.log(`built public/${BIG_IDEAS_FOLDER}/sitemap.xml`);
}

writeBigIdeasSitemap(join(dirname(fileURLToPath(import.meta.url)), '..'));
