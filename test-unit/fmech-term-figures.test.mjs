// The Further Mechanics glossary diagrams: every one is a large, labelled picture of a real glossary term (src/book/fmech/term-figures.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { TERM_FIGURES } from '../src/book/fmech/term-figures.mjs';
import { GLOSSARY } from '../src/book/fmech/glossary.mjs';

const glossaryIds = new Set(GLOSSARY.map((entry) => entry.id));

test('there are plenty of diagrams, and each belongs to a glossary term', () => {
  const ids = Object.keys(TERM_FIGURES);
  assert.ok(ids.length >= 70, `only ${ids.length} diagrams`);
  for (const id of ids) assert.ok(glossaryIds.has(id), `${id} is not a glossary term`);
});

test('each diagram is a large 320-wide picture with a role and a label', () => {
  for (const [id, svg] of Object.entries(TERM_FIGURES)) {
    assert.match(svg, /^<svg class="[^"]*\bterm-big\b/, `${id} lacks term-big`);
    assert.match(svg, /viewBox="0 0 320 \d+"/, `${id} is not 320 wide`);
    assert.match(svg, /role="img"/, `${id} lacks role=img`);
    assert.match(svg, /aria-label="[^"]{30,}"/, `${id} lacks a descriptive aria-label`);
    assert.match(svg, /<title>[^<]+<\/title><desc>[^<]+<\/desc>/, `${id} lacks a title and desc`);
  }
});

test('the diagram sources are plain ASCII', () => {
  const folder = new URL('../src/book/fmech/term-figures/', import.meta.url);
  for (const file of readdirSync(folder)) assert.ok(!/[^\x00-\x7f]/.test(readFileSync(new URL(file, folder), 'utf8')), `${file} has a non-ASCII character`);
});

test('the course home page links the glossary near the top', () => {
  const home = readFileSync(new URL('../src/pages/courses/further-mechanics/index.html', import.meta.url), 'utf8');
  assert.ok(home.indexOf('glossary-callout') < home.indexOf('id="route"'));
  assert.match(home, /all the language you need to know for this course/i);
  assert.match(home, /tap any dotted word/);
});
