// The KS2 glossary diagrams (src/book/ks2/term-figures.mjs): each is a large, accessible picture, and none gives an answer away
// in its label. Plain Node tests: the pictures are strings, so the checks need no browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TERM_FIGURES } from '../src/book/ks2/term-figures.mjs';
import { loadGlossary } from '../src/book/ks2/load.mjs';
import { INK, BLUE, ORANGE, GREEN, PURPLE, WHITE, T_ORANGE, T_GREEN, T_BLUE, T_PURPLE } from '../src/book/ks2/term-figures/lib.mjs';

const glossary = await loadGlossary();
const glossaryIds = new Set(glossary.map((term) => term.id));
const figures = Object.entries(TERM_FIGURES);

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test('the KS2 glossary has a large diagram for at least 150 of its words, and each belongs to a real word', () => {
  assert.ok(figures.length >= 150, `only ${figures.length} diagrams`);
  for (const [id] of figures) assert.ok(glossaryIds.has(id), `${id} is not a glossary term`);
});

test('every diagram is a large, labelled picture on its own white card', () => {
  for (const [id, svg] of figures) {
    assert.match(svg, /^<svg viewBox="0 0 320 200" class="term-svg term-big" role="img" aria-label="[^"]{20,}"/, `${id}: opening tag`);
    assert.ok(svg.endsWith('</svg>'), `${id}: closed`);
    assert.ok(svg.includes(`<rect width="320" height="200" rx="12" fill="${WHITE}"/>`), `${id}: white card`);
  }
});

test('no diagram uses an id, a marker or a clip path (many pictures share one page), or a non-ASCII character', () => {
  for (const [id, svg] of figures) {
    assert.doesNotMatch(svg, /\sid="|url\(#|<marker|<clipPath/, `${id}: id or url()`);
    assert.doesNotMatch(svg, /[^\x20-\x7e]/, `${id}: non-ASCII`);
  }
});

test('text is at least 14 units, and every colour is one of the checked palette', () => {
  const allowed = new Set([INK, BLUE, ORANGE, GREEN, PURPLE, WHITE]);
  for (const [id, svg] of figures) {
    for (const [, size] of svg.matchAll(/<text[^>]*font-size="([\d.]+)"/g)) assert.ok(Number(size) >= 14, `${id}: text size ${size}`);
    for (const [, fill] of svg.matchAll(/<text[^>]*fill="(#[0-9a-f]{6})"/g)) assert.ok(allowed.has(fill), `${id}: text colour ${fill}`);
    for (const [, fill] of svg.matchAll(/<tspan[^>]*fill="(#[0-9a-f]{6})"/g)) assert.ok(allowed.has(fill), `${id}: tspan colour ${fill}`);
  }
});

test('text clears 4.5:1: every colour on white, ink on every tint, and a colour on its own tint (white text only sits on ink)', () => {
  for (const colour of [INK, BLUE, ORANGE, GREEN, PURPLE]) assert.ok(contrast(colour, WHITE) >= 4.5, `${colour} on white: ${contrast(colour, WHITE).toFixed(2)}`);
  for (const tint of [T_ORANGE, T_GREEN, T_BLUE, T_PURPLE]) assert.ok(contrast(INK, tint) >= 4.5, `ink on ${tint}`);
  for (const [colour, tint] of [[ORANGE, T_ORANGE], [GREEN, T_GREEN], [BLUE, T_BLUE], [PURPLE, T_PURPLE]]) assert.ok(contrast(colour, tint) >= 4.5, `${colour} on ${tint}: ${contrast(colour, tint).toFixed(2)}`);
  assert.ok(contrast(WHITE, INK) >= 4.5);
});

test('a label describes the picture without a digit that a question could ask for', () => {
  // Digits in a label are only allowed where they name the scale or the clock being drawn.
  const mayNameScale = new Set(['analogue-clock', 'twenty-four-hour-clock', 'estimate', 'thousandth']);
  for (const [id, svg] of figures) {
    const label = svg.match(/aria-label="([^"]+)"/)[1];
    if (!mayNameScale.has(id)) assert.doesNotMatch(label, /\d/, `${id}: digit in label "${label}"`);
  }
});
