// Wording rule (owner's request, 9 Dec 2026): visitors are using a course, never "a book". Where the site means itself
// or one of its courses it says "course" (or "courses"). The word "book" is only for real books: a word problem about a
// library, "some books write ...", a book written in Baghdad.
//
// This scans what a visitor can read in the built site: text, titles, aria-labels, placeholders, alt text, meta
// descriptions, the search indexes, and the sentences in the hand-written browser scripts. Every single "book" that is
// not explained by the list below fails. Add to the list only for a real book, never for the course.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PUBLIC = join(ROOT, 'public');

/**
 * Where a single "book" is a real book. Plural "books" is always real (a library, a shelf, a pictogram, "some books
 * write"), so only the singular needs a reason. Each entry is the text just before the word and just after it.
 */
export const REAL_SINGLE_BOOK_CONTEXTS = [
  { before: /\b(?:a|an|1|one|each|another|every|of a|a half-open) $/i, after: /^/ }, // "A book has 312 pages", "the title of a book"
  { before: /\bthe $/i, after: /^ (?:cost|costs|is|change|then)\b/ }, // "How many pence does the book cost", "the book is £7"
  { before: /\b(?:finishes|cost of|price of|only|call|change) the $/i, after: /^/ }, // "finishes the book", "the cost of the book"
  { before: /\bthe $/i, after: /^'s price\b/ }, // "call the book's price x pounds"
  { before: /\bthe $/i, after: /^ order inside/ }, // the counting problem about books on a shelf
  { before: /\btypes of $/i, after: /^ read by/ }, // "Types of book read by 80 children", a pie chart
  { before: /\bclos(?:e|ing) the $/i, after: /^ (?:and|or)\b/ }, // the study advice "Close the book and answer questions from memory": shutting any book, not the course
  { before: /\bfamous $/i, after: /^ of geometry/ }, // the history note about Euclid
];

/** Names that only look like the word: a file name, a CSS class or an npm script. */
const LOOKS_LIKE_CODE = /^(?:-|\.mjs|:review|:audio)/;

/** Every single "book" in the text that nothing explains, with its surroundings: that is "book" meaning the course. */
export function courseUsesOfBook(text) {
  const clean = text.replace(/&rsquo;|&#39;|’/g, "'").replace(/&pound;/g, '£').replace(/\s+/g, ' ');
  const found = [];
  for (const match of clean.matchAll(/(?<![\w-])books?(?![\w])/gi)) {
    const before = clean.slice(Math.max(0, match.index - 20), match.index);
    const after = clean.slice(match.index + match[0].length, match.index + match[0].length + 20);
    const isPlural = /s$/i.test(match[0]);
    if (isPlural || LOOKS_LIKE_CODE.test(after)) continue;
    if (REAL_SINGLE_BOOK_CONTEXTS.some((context) => context.before.test(before) && context.after.test(after))) continue;
    found.push(`${before}${match[0]}${after}`.trim());
  }
  return found;
}

/** Breaks a built page into the pieces a visitor can read, one string each. */
function readableTextOf(html) {
  const withoutCode = html
    .replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
  const texts = [...withoutCode.matchAll(/>([^<]+)</g)].map((m) => m[1]);
  const attributes = [...withoutCode.matchAll(/\b(?:aria-label|title|placeholder|alt|content|data-why|data-hint)="([^"]*)"/g)].map((m) => m[1]);
  return [...texts, ...attributes];
}

function* filesUnder(dir, fileNameEnd) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      if (name !== 'audio' && name !== 'built' && name !== 'node_modules') yield* filesUnder(path, fileNameEnd);
    } else if (name.endsWith(fileNameEnd)) yield path;
  }
}

const shown = (path) => relative(ROOT, path).split(sep).join('/');
const needsBuild = !existsSync(join(PUBLIC, 'index.html')) && 'run npm run build first';

test('the helper tells the course from a real book', () => {
  assert.equal(courseUsesOfBook('Search the whole book').length, 1);
  assert.equal(courseUsesOfBook('GCSE Maths Book | Maths Courses').length, 1);
  assert.equal(courseUsesOfBook('How to use this book').length, 1);
  assert.equal(courseUsesOfBook('Next in the GCSE book:').length, 1);
  assert.equal(courseUsesOfBook('The book remembers your choice').length, 1);
  assert.equal(courseUsesOfBook('Search the whole course').length, 0);
  assert.equal(courseUsesOfBook('The library has 1846 books on shelves').length, 0);
  assert.equal(courseUsesOfBook('Some books use a or x instead of u').length, 0);
  assert.equal(courseUsesOfBook('A book has 312 pages').length, 0);
  assert.equal(courseUsesOfBook('How many pence does the book cost?').length, 0);
  assert.equal(courseUsesOfBook('book.mjs failed; run npm run book:review').length, 0);
});

test('no built page says "book" where it means the course', { skip: needsBuild }, () => {
  const hits = [];
  // The lesson starters (public/starters/, docs/starters.md) are stories about real books (Euclid's Elements, the Domesday
  // Book, Liber Abaci) and never refer to a course, so their "book" is always a real book. Every other page is scanned.
  for (const path of filesUnder(PUBLIC, '.html').filter((file) => !shown(file).startsWith('public/starters/'))) {
    for (const piece of readableTextOf(readFileSync(path, 'utf8'))) {
      for (const around of courseUsesOfBook(piece)) hits.push(`${shown(path)}: ...${around}...`);
    }
  }
  assert.deepEqual(hits.slice(0, 40), [], `${hits.length} uses of "book" for the course; say "course"`);
});

test('no search index says "book" where it means the course', { skip: needsBuild }, () => {
  const hits = [];
  for (const path of filesUnder(PUBLIC, 'search-index.json')) {
    for (const entry of JSON.parse(readFileSync(path, 'utf8'))) {
      for (const value of Object.values(entry)) {
        if (typeof value === 'string') for (const around of courseUsesOfBook(value)) hits.push(`${shown(path)}: ...${around}...`);
      }
    }
  }
  assert.deepEqual(hits.slice(0, 40), [], `${hits.length} uses of "book" for the course in the search index`);
});

test('no browser script says "book" in a sentence a visitor reads', () => {
  const hits = [];
  const scripts = readdirSync(join(PUBLIC, 'js')).filter((name) => /\.(mjs|js)$/.test(name));
  for (const name of scripts) {
    const path = join(PUBLIC, 'js', name);
    for (const line of readFileSync(path, 'utf8').split('\n')) {
      if (/^\s*(\/\/|\*|\/\*)/.test(line)) continue;
      for (const literal of line.matchAll(/(['"`])((?:\\.|(?!\1).)*)\1/g)) {
        if (!/\s/.test(literal[2])) continue; // no space: an identifier, a class name or a key, not a sentence
        for (const around of courseUsesOfBook(literal[2])) hits.push(`${shown(path)}: ...${around}...`);
      }
    }
  }
  assert.deepEqual(hits, [], 'a string in a script says "book" for the course');
});
