// The Further Pure glossary follows docs/glossary-structure.md: one file per strand, a capitalised term, a plain-text definition,
// an example, real links, accessible diagrams, and back-links from the topic pages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { GLOSSARY, GLOSSARY_BY_AREA } from '../src/book/further/glossary.mjs';
import { TERM_FIGURES } from '../src/book/further/term-figures.mjs';
import { STRANDS, TOPICS } from '../src/book/further/topics.mjs';

const ids = new Set(GLOSSARY.map((entry) => entry.id));
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('each strand file holds only its own strand, and its name is the strand id without "fp-"', () => {
  for (const { area, entries } of GLOSSARY_BY_AREA) {
    assert.ok(STRANDS[`fp-${area}`], `glossary/${area}.mjs is not a strand`);
    for (const entry of entries) assert.equal(entry.strand, `fp-${area}`, `${entry.id} is in the wrong file`);
  }
});

test('every strand has terms, and the glossary is a decent size', () => {
  for (const strand of Object.keys(STRANDS)) assert.ok(GLOSSARY.some((entry) => entry.strand === strand), `no terms for ${strand}`);
  assert.ok(GLOSSARY.length >= 250, `only ${GLOSSARY.length} terms`);
});

test('every entry has the required fields in the right shape', () => {
  assert.equal(ids.size, GLOSSARY.length, 'duplicate term id');
  for (const entry of GLOSSARY) {
    assert.match(entry.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, `bad id ${entry.id}`);
    assert.match(entry.term, /^[A-Z]/, `${entry.id}: the term must start with a capital letter`);
    assert.ok(entry.def && entry.def.length >= 30, `${entry.id}: needs a definition`);
    assert.doesNotMatch(entry.def, /\{m:|\{term:|<[a-z]/, `${entry.id}: the definition is plain text (it is the pop-up)`);
    const example = [entry.example].flat().filter(Boolean);
    assert.ok(example.length > 0, `${entry.id}: needs an example`);
    for (const key of ['see', 'aka']) assert.ok(entry[key] === undefined || Array.isArray(entry[key]), `${entry.id}: ${key} is a list`);
    for (const other of entry.see ?? []) assert.ok(ids.has(other), `${entry.id}: see "${other}" is not a term`);
    for (const line of [...example, entry.watch, entry.flip].filter(Boolean)) {
      for (const [, linked] of line.matchAll(/\{term:([a-z0-9-]+)/g)) assert.ok(ids.has(linked), `${entry.id}: {term:${linked}} is not a term`);
    }
  }
});

test('each topic lists real words, and every {term:...} on a topic page is a real term', () => {
  for (const topic of TOPICS) {
    const extras = read(`../src/book/further/topics/${topic.id}.mjs`);
    const words = [...(extras.match(/words:\s*\[([^\]]*)\]/)?.[1] ?? '').matchAll(/'([a-z0-9-]+)'/g)].map((m) => m[1]);
    for (const word of words) assert.ok(ids.has(word), `${topic.id}: words lists unknown "${word}"`);
    const page = read(`../src/pages/courses/further-pure/${topic.id}.html`);
    for (const [, linked] of page.matchAll(/\{term:([a-z0-9-]+)/g)) assert.ok(ids.has(linked), `${topic.id}: {term:${linked}} is not a term`);
  }
});

test('every topic page links to the glossary through at least three terms', () => {
  for (const topic of TOPICS) {
    const page = read(`../src/pages/courses/further-pure/${topic.id}.html`);
    assert.ok([...page.matchAll(/\{term:/g)].length >= 3, `${topic.id}: link its technical terms with {term:id}`);
  }
});

test('each diagram belongs to a real term, is accessible and has no outside link', () => {
  assert.ok(Object.keys(TERM_FIGURES).length >= 60, `only ${Object.keys(TERM_FIGURES).length} diagrams`);
  for (const [id, svg] of Object.entries(TERM_FIGURES)) {
    assert.ok(ids.has(id), `${id} is not a glossary term`);
    assert.match(svg, /^<svg/, id);
    assert.match(svg, /role="img"/, `${id}: role`);
    assert.match(svg, /<title[^>]*>[^<]+<\/title>/, `${id}: title`);
    assert.match(svg, /<desc[^>]*>[^<]{30,}<\/desc>/, `${id}: desc`);
    assert.doesNotMatch(svg, /href=|https?:\/\/(?!www\.w3\.org\/2000\/svg)/, `${id}: no outside link`);
  }
});

test('the diagram sources are plain ASCII', () => {
  const folder = new URL('../src/book/further/term-figures/', import.meta.url);
  for (const name of readdirSync(folder)) assert.ok(!/[^\x00-\x7f]/.test(readFileSync(new URL(name, folder), 'utf8')), `${name} has non-ASCII text`);
});

test('the course home page links the glossary near the top', () => {
  const home = read('../src/pages/courses/further-pure/index.html');
  assert.ok(home.indexOf('glossary-callout') > 0 && home.indexOf('glossary-callout') < home.indexOf('id="route"'));
  assert.match(home, /href="glossary.html">Glossary</);
});
