// Points every link in the built pages at the address the host serves (scripts/served-path.mjs), so that following
// one, as a visitor or a search engine, does not go through a redirect first. Pages are still written and linked as
// x.html in src/; this is the last pass over public/. Only <a href> (and <area>) to a built page of this site changes.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const SCRIPT_OR_COMMENT = /<!--[\s\S]*?-->|<script\b[\s\S]*?<\/script>/gi;
const LINK_HREF = /(<(?:a|area)\b(?:"[^"]*"|'[^']*'|[^'">])*?\shref=")([^"]*)(?=")/gi;
const HAS_SCHEME_OR_HOST = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;

/** The served form of one href, given which paths are built pages. Anything else comes back unchanged. */
export function servedHref(href, isBuiltPage) {
  const [, path, suffix] = href.match(/^([^?#]*)([\s\S]*)$/);
  if (HAS_SCHEME_OR_HOST.test(href) || !path.endsWith('.html') || !isBuiltPage(path)) return href;
  const folderPath = path.replace(/(^|\/)index\.html$/, '$1');
  if (folderPath !== path) return `${folderPath || './'}${suffix}`;
  return `${path.slice(0, -'.html'.length)}${suffix}`;
}

/** A whole page: comments and scripts are left alone. */
export function cleanLinksInHtml(html, isBuiltPage) {
  const rewrite = (markup) => markup.replace(LINK_HREF, (_match, before, href) => before + servedHref(href, isBuiltPage));
  let output = '';
  let cursor = 0;
  for (const skipped of html.matchAll(SCRIPT_OR_COMMENT)) {
    output += rewrite(html.slice(cursor, skipped.index)) + skipped[0];
    cursor = skipped.index + skipped[0].length;
  }
  return output + rewrite(html.slice(cursor));
}

/** Run over every built page in public/. Returns how many pages changed. */
export function cleanLinksInBuiltSite(root) {
  const publicDir = join(root, 'public');
  const pages = readdirSync(publicDir, { recursive: true }).filter((file) => file.endsWith('.html'));
  let changedPageCount = 0;
  for (const page of pages) {
    const file = join(publicDir, page);
    const before = readFileSync(file, 'utf8');
    const after = cleanLinksInHtml(before, (path) =>
      existsSync(path.startsWith('/') ? join(publicDir, path) : join(dirname(file), path)));
    if (after !== before) {
      writeFileSync(file, after);
      changedPageCount += 1;
    }
  }
  return changedPageCount;
}
