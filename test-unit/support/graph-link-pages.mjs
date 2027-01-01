// The built pages' links from lessons to the graph sketcher, and where each one stands. Used by
// test-unit/graph-links.test.mjs (where they may be) and test/graph-sketcher.spec.ts (that they all work).
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const LINK_PARAGRAPH = /^<p class="try-graph"><a href="([^"]*)"[^>]*>([\s\S]*?)<\/a><\/p>/;

export const builtPages = (publicFolder) => readdirSync(publicFolder, { recursive: true })
  .map((path) => String(path).replaceAll('\\', '/'))
  .filter((path) => path.endsWith('.html'))
  .sort();

export const readBuiltPage = (publicFolder, path) => readFileSync(join(publicFolder, path), 'utf8');

/**
 * Every lesson link of a page, in order, with what it stands inside: the class names of the elements around it, as
 * "tag.class" from the outermost.
 * @returns {{ href: string, words: string, inside: string[] }[]}
 */
export function graphLinksIn(html) {
  const open = [];
  const links = [];
  for (const found of html.matchAll(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>|<(\/?)([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g)) {
    const [tag, , closing, name, attributes] = found;
    if (!name) continue;
    if (closing) {
      const at = open.map((element) => element.name).lastIndexOf(name);
      if (at >= 0) open.length = at;
      continue;
    }
    const classes = /\sclass="([^"]*)"/.exec(attributes)?.[1].split(/\s+/).filter(Boolean) ?? [];
    if (classes.includes('try-graph')) {
      const [, href, words] = LINK_PARAGRAPH.exec(html.slice(found.index)) ?? [];
      links.push({ href, words, inside: open.map((element) => [element.name, ...element.classes].join('.')) });
    }
    if (!VOID_TAGS.has(name) && !tag.endsWith('/>')) open.push({ name, classes });
  }
  return links;
}

/** The rule of docs/graph-sketcher.md: never in a question (the GCSE diagnostic's are div.dq), warm-up, hint, recap or
 * faded example. A solution may. */
export function isLinkAllowedIn({ inside }) {
  const classes = inside.flatMap((element) => element.split('.').slice(1));
  if (['ladder', 'recap', 'faded', 'check-line'].some((name) => classes.includes(name))) return false;
  return classes.includes('solution') || !['q', 'dq', 'ckw'].some((name) => classes.includes(name));
}
