// The large glossary pictures of the A-level Mechanics book (src/book/mech/term-figures.mjs) and the glossary link on
// the course home page.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TERM_FIGURES } from '../src/book/mech/term-figures.mjs';
import { GLOSSARY } from '../src/book/mech/glossary.mjs';

test('every picture is a large, labelled glossary diagram for a real term', () => {
  const termIds = new Set(GLOSSARY.map((entry) => entry.id));
  for (const [id, svg] of Object.entries(TERM_FIGURES)) {
    assert.ok(termIds.has(id), `${id} is a glossary term`);
    assert.match(svg, /class="[^"]*\bterm-big\b/, `${id} is term-big`);
    assert.match(svg, /viewBox="0 -?\d+ 320 \d+"/, `${id} is 320 wide`);
    assert.match(svg, /role="img"/, `${id} has role=img`);
    assert.match(svg, /aria-label="[^"]{30,}"/, `${id} has a real aria-label`);
    assert.doesNotMatch(svg, /https?:\/\/(?!www\.w3\.org)/, `${id} loads nothing from another site`);
  }
});

test('most terms have a picture', () => {
  assert.ok(Object.keys(TERM_FIGURES).length >= 55, `only ${Object.keys(TERM_FIGURES).length} pictures`);
});

test('the pictures are deterministic', async () => {
  const again = (await import(`../src/book/mech/term-figures.mjs?again`)).TERM_FIGURES;
  assert.deepEqual(again, TERM_FIGURES);
});

test('the course home page invites students to read the glossary', () => {
  const home = readFileSync('src/pages/courses/a-level-mechanics/index.html', 'utf8');
  assert.match(home, /All the language you need to know for this course/);
  assert.ok(home.indexOf('glossary-callout') < home.indexOf('id="route"'), 'the callout comes before the route');
});
