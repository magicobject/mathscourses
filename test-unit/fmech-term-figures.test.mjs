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

test('fmech term figures: the slack-string path stays inside the circle', async () => {
  const { SLACK_GEOMETRY } = await import('../src/book/fmech/term-figures/circular.mjs');
  const { centre, radius, path } = SLACK_GEOMETRY;
  for (const [x, y] of path) {
    const distanceFromCentre = Math.hypot(x - centre[0], y - centre[1]);
    assert.ok(distanceFromCentre <= radius + 0.5, `path point (${x}, ${y}) is ${distanceFromCentre} from the centre, more than ${radius}`);
  }
});

test('fmech term figures: Hooke\u2019s law draws 2x at double the extension and 2T at double the tension', async () => {
  const { TERM_FIGURES } = await import('../src/book/fmech/term-figures.mjs');
  const svg = TERM_FIGURES['hookes-law'];
  const originX = 50;
  const guideXs = [...svg.matchAll(/<line class="tf-guide" x1="([\d.]+)" y1="185" x2="\1" y2="([\d.]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.equal(guideXs.length, 2, 'two vertical guide lines');
  const [[xOne, yOne], [xTwo, yTwo]] = guideXs;
  assert.equal(xTwo - originX, 2 * (xOne - originX), 'extension doubles');
  assert.ok(Math.abs((185 - yTwo) - 2 * (185 - yOne)) < 0.01, 'tension doubles');
});
