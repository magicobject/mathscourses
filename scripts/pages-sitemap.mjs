// public/sitemap-pages.xml (generated, not in git): every built page that search engines may index and that neither
// hand-kept public/sitemap.xml nor the Big Ideas sitemap lists, such as the topic pages and the lesson starters.
// A page is left out by giving it "noindex" (answer keys, lesson plans, KS1): nothing here needs a list of pages.
// Each address is the page's own canonical link. robots.txt names all three sitemaps (scripts/site-switch.mjs).
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OTHER_SITEMAPS = ['sitemap.xml', 'big-ideas/sitemap.xml'];
// "/courses/gcse/" and "/courses/gcse/index.html" are one page.
const pageOf = (url) => (url.endsWith('/') ? `${url}index.html` : url);

export function canonicalOfIndexablePage(html) {
  if (/<meta name="robots" content="[^"]*noindex/.test(html)) return null;
  return html.match(/<link rel="canonical" href="([^"]+)">/)?.[1] ?? null;
}

export function writePagesSitemap(root) {
  const publicDir = join(root, 'public');
  const listed = new Set(
    OTHER_SITEMAPS.flatMap((file) => [...readFileSync(join(publicDir, file), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)])
      .map((match) => pageOf(match[1])),
  );
  const urls = readdirSync(publicDir, { recursive: true })
    .filter((file) => file.endsWith('.html'))
    .map((file) => canonicalOfIndexablePage(readFileSync(join(publicDir, file), 'utf8')))
    .filter((url) => url && !listed.has(pageOf(url)))
    .sort();
  const entries = urls.map((url) => `  <url>\n    <loc>${url}</loc>\n  </url>\n`).join('');
  writeFileSync(join(publicDir, 'sitemap-pages.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}</urlset>\n`);
  return urls.length;
}
