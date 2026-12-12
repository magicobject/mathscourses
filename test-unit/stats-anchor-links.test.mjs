// Every hand-written in-page link (href="#...") on a Statistics page must point at an id the built page will have.
// The build gives each <h2> and <h3> an id from its text, cut to 40 characters (addHeadingIds in scripts/book-lib.mjs),
// so a link written from the full heading text can break silently: "Skip to the lesson" on discrete-distributions.html
// did (12 Dec 2026). This runs the build's own addHeadingIds on each page source, so it fails before a browser test
// would. Statistics pages only for now: the other books have their own link crawl in test/book.spec.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { addHeadingIds } from '../scripts/book-lib.mjs';

const pagesFolder = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'pages', 'courses', 'a-level-statistics');

/** The in-page links in a page source whose target id the built page will not have. */
export function brokenInPageLinks(source) {
  const withIds = addHeadingIds(source);
  const ids = new Set([...withIds.matchAll(/\sid="([^"]+)"/g)].map((found) => found[1]));
  return [...source.matchAll(/href="#([^"]*)"/g)].map((found) => found[1]).filter((target) => !ids.has(target));
}

test('the check flags a link written from a long heading\'s full text, and accepts the id the build makes', () => {
  const heading = '<h2>1. Random variables and their distributions</h2>';
  assert.deepEqual(brokenInPageLinks(`<a href="#s-1-random-variables-and-their-distributions">Skip</a>${heading}`), ['s-1-random-variables-and-their-distributions']);
  assert.deepEqual(brokenInPageLinks(`<a href="#s-1-random-variables-and-their-distributio">Skip</a>${heading}`), []);
  // A short heading, and an id written by hand, both resolve; a target that is nowhere does not.
  assert.deepEqual(brokenInPageLinks('<a href="#s-2-mean">x</a><h3>2. Mean</h3><a href="#data">y</a><div id="data"></div><a href="#nowhere">z</a>'), ['nowhere']);
});

test('every in-page link on every Statistics page points at an id the built page has', () => {
  const pages = readdirSync(pagesFolder).filter((file) => file.endsWith('.html'));
  assert.ok(pages.length >= 3, 'the check found the Statistics pages');
  const broken = pages.flatMap((file) => brokenInPageLinks(readFileSync(join(pagesFolder, file), 'utf8')).map((target) => `${file}: #${target}`));
  assert.deepEqual(broken, []);
});
