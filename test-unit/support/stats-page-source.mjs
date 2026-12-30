// A-level Statistics topic pages link their technical terms to the glossary as {term:id|words}. The page tests look for the
// words a student reads, so they read the source with each token replaced by its own words. The links themselves are checked by
// test-unit/stats-glossary.test.mjs.
import { readFileSync } from 'node:fs';

/** The text with every {term:id|words} written as its words. */
export const withoutTermLinks = (source) => source.replace(/\{term:[a-z0-9-]+\|([^{}]*)\}/g, '$1');

/** A topic page's source, as a student reads it. */
export const readStatsPage = (path) => withoutTermLinks(readFileSync(path, 'utf8'));
