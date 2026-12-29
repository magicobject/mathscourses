// The University Maths glossary follows docs/glossary-structure.md, with one file per subject and one for everyday words
// (docs/university-maths-plan.md, section 4a).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EVERYDAY_STRAND, GLOSSARY, GLOSSARY_BY_FILE, GLOSSARY_STRANDS } from '../src/book/university/glossary.mjs';
import { TERM_FIGURES } from '../src/book/university/term-figures.mjs';
import { PAGE_SOURCES, WRITTEN_SUBJECTS } from './support/university-pages.mjs';

const ids = new Set(GLOSSARY.map((entry) => entry.id));

test('every subject with a page has a glossary file, and every file belongs to a subject with a page', () => {
  assert.deepEqual(GLOSSARY_BY_FILE.map(({ fileId }) => fileId).sort(), ['everyday', ...WRITTEN_SUBJECTS.map(({ id }) => id)].sort());
});

test('every entry has the required fields in the right shape', () => {
  assert.equal(ids.size, GLOSSARY.length, 'duplicate term id');
  for (const entry of GLOSSARY) {
    assert.match(entry.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, `bad id ${entry.id}`);
    assert.match(entry.term, /^[A-Z]/, `${entry.id}: the term must start with a capital letter`);
    assert.ok(entry.strand in GLOSSARY_STRANDS, `${entry.id}: strand`);
    assert.ok(entry.def.length >= 30, `${entry.id}: needs a definition`);
    assert.doesNotMatch(entry.def, /\{m:|\{term:|<[a-z]|&[a-z]+;/, `${entry.id}: the definition is plain text (it is the pop-up)`);
    const example = [entry.example].flat().filter(Boolean);
    assert.ok(example.length > 0, `${entry.id}: needs an example`);
    for (const other of entry.see ?? []) assert.ok(ids.has(other) && other !== entry.id, `${entry.id}: see "${other}"`);
    for (const line of [...example, entry.watch, entry.flip].filter(Boolean)) {
      for (const [, linked] of line.matchAll(/\{term:([a-z0-9-]+)/g)) assert.ok(ids.has(linked), `${entry.id}: {term:${linked}} is not a term`);
    }
  }
});

test('every everyday word warns about its everyday meaning', () => {
  for (const entry of GLOSSARY.filter(({ strand }) => strand === EVERYDAY_STRAND)) assert.ok(entry.watch, `${entry.id}: needs a watch`);
  for (const id of ['code', 'trivial', 'normal', 'some', 'or']) assert.ok(GLOSSARY.find((entry) => entry.id === id)?.watch, id);
});

test('every subject page links at least three terms, and each {term:...} on any page is a real one', () => {
  for (const { id, source } of WRITTEN_SUBJECTS) assert.ok(source.split('{term:').length - 1 >= 3, `${id}: link its technical terms with {term:id}`);
  for (const [file, source] of Object.entries(PAGE_SOURCES)) {
    for (const [, linked] of source.matchAll(/\{term:([a-z0-9-]+)/g)) assert.ok(ids.has(linked), `${file}: {term:${linked}} is not a term`);
  }
});

test('each diagram belongs to a real term, is accessible and has no outside link', () => {
  for (const [id, svg] of Object.entries(TERM_FIGURES)) {
    assert.ok(ids.has(id), `${id} is not a glossary term`);
    assert.match(svg, /^<svg aria-label="[^"]+"/, `${id}: name`);
    assert.match(svg, /role="img"/, `${id}: role`);
    assert.match(svg, /<desc[^>]*>[^<]{30,}<\/desc>/, `${id}: desc`);
    assert.doesNotMatch(svg, /href=/, `${id}: no link`);
  }
});

test('the home page links to the glossary once, from the callout and not from the hero', () => {
  assert.equal(PAGE_SOURCES['index.html'].split('href="glossary.html"').length - 1, 1);
  assert.match(PAGE_SOURCES['index.html'], /<p class="glossary-callout"><a href="glossary\.html">/);
});

test('the eigenvector picture has no letter O, and the kernel picture has one, to the right of the axis', async () => {
  const { FIGS } = await import('../src/book/university/term-figures/linear-algebra.mjs');
  assert.equal(FIGS.eigenvector.match(/>O<\/text>/g), null);
  const letters = [...FIGS.kernel.matchAll(/<text[^>]*text-anchor="(\w+)"[^>]*>O<\/text>/g)].map(([, anchor]) => anchor);
  assert.deepEqual(letters, ['start'], 'one O, to the right of the axis');
});
