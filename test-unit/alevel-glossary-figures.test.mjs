// Every extra glossary figure is an inline picture of a real glossary term, with a title and description, plain ASCII, and nothing external.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { TERM_FIGURES } from '../src/book/alevel/term-figures.mjs';
import { GLOSSARY } from '../src/book/alevel/glossary.mjs';
import { FIGS as proofMore } from '../src/book/alevel/term-figures/proof-more.mjs';
import { FIGS as algebraMore } from '../src/book/alevel/term-figures/algebra-more.mjs';
import { FIGS as coordinateMore } from '../src/book/alevel/term-figures/coordinate-more.mjs';
import { FIGS as sequencesMore } from '../src/book/alevel/term-figures/sequences-more.mjs';
import { FIGS as trigonometryMore } from '../src/book/alevel/term-figures/trigonometry-more.mjs';
import { FIGS as exponentialsMore } from '../src/book/alevel/term-figures/exponentials-more.mjs';
import { FIGS as differentiationMore } from '../src/book/alevel/term-figures/differentiation-more.mjs';
import { FIGS as integrationMore } from '../src/book/alevel/term-figures/integration-more.mjs';
import { FIGS as numericalMore } from '../src/book/alevel/term-figures/numerical-more.mjs';
import { FIGS as vectorsMore } from '../src/book/alevel/term-figures/vectors-more.mjs';

const glossaryIds = new Set(GLOSSARY.map((term) => term.id));
const EXTRA_FIGURES = { ...proofMore, ...algebraMore, ...coordinateMore, ...sequencesMore, ...trigonometryMore, ...exponentialsMore, ...differentiationMore, ...integrationMore, ...numericalMore, ...vectorsMore };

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

const FONT_PX = { small: 20, big: 29, normal: 24 };

test('every label of an extra figure sits inside the picture (its anchor point, and roughly its width)', () => {
  const problems = [];
  for (const [id, svg] of Object.entries(EXTRA_FIGURES)) {
    const [width, height] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number);
    for (const [, classes, x, y, anchor, content] of svg.matchAll(/<text class="([^"]*)" x="(-?[\d.]+)" y="(-?[\d.]+)" text-anchor="(\w+)"[^>]*>(.*?)<\/text>/g)) {
      const size = classes.includes('small') ? FONT_PX.small : classes.includes('big') ? FONT_PX.big : FONT_PX.normal;
      const plain = content.replace(/<[^>]*>/g, '');
      const fullWidth = plain.length * size * 0.46;
      const left = anchor === 'start' ? Number(x) : anchor === 'end' ? Number(x) - fullWidth : Number(x) - fullWidth / 2;
      if (!(Number(y) > size * 0.6 && Number(y) < height - 2)) problems.push(`${id}: "${plain}" at y=${y} is outside the ${height}px picture`);
      if (!(left > -4 && left + fullWidth < width + 4)) problems.push(`${id}: "${plain}" runs outside the ${width}px picture`);
    }
  }
  assert.deepEqual(problems, []);
});
