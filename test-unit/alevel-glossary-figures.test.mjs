// Every extra glossary figure is an inline picture of a real glossary term, with a title and description, plain ASCII, and nothing external.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { TERM_FIGURES } from '../src/book/alevel/term-figures.mjs';
import { GLOSSARY } from '../src/book/alevel/glossary.mjs';

const glossaryIds = new Set(GLOSSARY.map((term) => term.id));

test('every glossary figure belongs to a glossary term and is an accessible inline picture', () => {
  for (const [id, svg] of Object.entries(TERM_FIGURES)) {
    assert.ok(glossaryIds.has(id), `${id} is not a glossary term`);
    assert.match(svg, /role="img"/, id);
    assert.match(svg, /<title id="tf-/, `${id} needs a title`);
    assert.match(svg, /<desc id="tf-/, `${id} needs a description`);
    assert.doesNotMatch(svg, /href=|https?:\/\/(?!www\.w3\.org\/2000\/svg)/, `${id} must not link anywhere`);
  }
});

test('the extra figure files are plain ASCII', () => {
  const folder = new URL('../src/book/alevel/term-figures/', import.meta.url);
  for (const name of readdirSync(folder)) {
    assert.ok(!/[^\x00-\x7f]/.test(readFileSync(new URL(name, folder), 'utf8')), `${name} has non-ASCII text`);
  }
});

test('the course home page links to the glossary near the top', () => {
  const page = readFileSync(new URL('../src/pages/courses/a-level/index.html', import.meta.url), 'utf8');
  assert.ok(page.indexOf('glossary-callout') > 0 && page.indexOf('glossary-callout') < page.indexOf('id="route"'));
});
