// Keeps a number written with a thousands space ("11 200") on one line.
// Every page is written with an ordinary space between the groups, which a browser may break at. This pass runs once at the end of the
// build over the built pages and swaps that space for a narrow no-break space. It touches only running text: never an attribute, a script, a style
// sheet, a figure (<svg>), maths (<math>) or code, where "100 200" can be two coordinates or two values.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// U+202F, the narrow no-break space (the SI thin space that never breaks). Not &nbsp;: the Listen text treats the groups of a number joined
// by U+202F as one number, but keeps the old reading of a hand-written {nb:...} space (U+00A0), whose recordings already exist.
const NO_BREAK_SPACE = '&#8239;';

// 1 to 3 digits (no leading zero) then one to three " ddd" groups (up to 12 digits; a longer number is left to wrap, or it would run off a
// phone screen), not part of a longer number, a decimal, a code or a date.
const SPACED_NUMBER = /(?<![\w.,&#/\-−])(?<!\d )([1-9]\d{0,2})((?: \d{3}){1,3})(?! \d|\d|[.,]\d|[\w/])/g;

const TAG_OR_COMMENT = /<!--[\s\S]*?-->|<\/?([A-Za-z][\w:-]*)(?:"[^"]*"|'[^']*'|[^'">])*>/g;
const SKIPPED_ELEMENTS = new Set(['script', 'style', 'svg', 'math', 'code', 'pre', 'textarea', 'title']);

/** One stretch of running text: every thousands space becomes a narrow no-break space. */
export function bindThousandsInText(text) {
  return text.replace(SPACED_NUMBER, (_match, first, rest) => first + rest.replaceAll(' ', NO_BREAK_SPACE));
}

/** A whole page: only the running text between tags is changed. */
export function bindThousandsInHtml(html) {
  let output = '';
  let cursor = 0;
  let skippedDepth = 0;
  for (const tag of html.matchAll(TAG_OR_COMMENT)) {
    const text = html.slice(cursor, tag.index);
    output += skippedDepth > 0 ? text : bindThousandsInText(text);
    output += tag[0];
    cursor = tag.index + tag[0].length;
    const name = tag[1]?.toLowerCase();
    if (name && SKIPPED_ELEMENTS.has(name) && !tag[0].endsWith('/>')) {
      skippedDepth += tag[0].startsWith('</') ? -1 : 1;
      if (skippedDepth < 0) skippedDepth = 0;
    }
  }
  const tail = html.slice(cursor);
  return output + (skippedDepth > 0 ? tail : bindThousandsInText(tail));
}

function builtPagePaths(folder) {
  return readdirSync(folder).flatMap((entry) => {
    const path = join(folder, entry);
    if (statSync(path).isDirectory()) return entry === 'node_modules' || entry === 'built' ? [] : builtPagePaths(path);
    return path.endsWith('.html') ? [path] : [];
  });
}

/** Run over every built page in public/. Returns how many pages changed. */
export function bindThousandsInBuiltSite(root) {
  let changedPageCount = 0;
  for (const path of builtPagePaths(join(root, 'public'))) {
    const before = readFileSync(path, 'utf8');
    const after = bindThousandsInHtml(before);
    if (after !== before) {
      writeFileSync(path, after);
      changedPageCount += 1;
    }
  }
  return changedPageCount;
}
