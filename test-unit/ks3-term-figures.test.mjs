import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TERM_FIGURES } from '../src/book/ks3/term-figures.mjs';
import { loadGlossary } from '../src/book/ks3/load.mjs';

const figures = Object.entries(TERM_FIGURES);

test('there is a large diagram for most KS3 glossary terms', () => {
  assert.ok(figures.length >= 200, `only ${figures.length} diagrams`);
});

test('every diagram belongs to a KS3 glossary term', async () => {
  const ids = new Set((await loadGlossary()).map((term) => term.id));
  for (const [id] of figures) assert.ok(ids.has(id), `${id} is not a glossary term`);
});

test('every diagram is a large, labelled, plain-ASCII picture with no ids', () => {
  for (const [id, svg] of figures) {
    assert.match(svg, /^<svg viewBox="0 0 320 200" class="geo-svg term-svg term-big" role="img" aria-label="[^"]{20,}">/, id);
    assert.ok(!/ id="/.test(svg), `${id} has an id attribute (several diagrams share a page)`);
    assert.ok(/^[\x20-\x7e]*$/.test(svg), `${id} has a non-ASCII character: use an entity`);
    assert.ok(svg.endsWith('</svg>'), id);
    assert.ok(!/<text[^>]*><\/text>/.test(svg), `${id} has an empty text element`);
  }
});

test('no label sits outside the picture (rough width estimate)', () => {
  for (const [id, svg] of figures) {
    for (const match of svg.matchAll(/<text class="tf-t ([^"]*)" x="([-\d.]+)" y="([-\d.]+)" text-anchor="(\w+)">([^<]*)<\/text>/g)) {
      const [, classes, x, y, anchor, content] = match;
      const size = classes.includes('xl') ? 26 : classes.includes('lg') ? 16 : classes.includes('sm') ? 14 : classes.includes('sup') ? 11 : 15;
      const width = content.replace(/&[a-z0-9#]+;/g, 'm').length * size * 0.52;
      const left = anchor === 'start' ? +x : anchor === 'end' ? +x - width : +x - width / 2;
      assert.ok(left >= 0 && left + width <= 320, `${id}: "${content}" is about ${Math.round(width)} wide at x=${x}`);
      assert.ok(+y > 8 && +y < 200, `${id}: "${content}" is outside vertically`);
    }
  }
});

// WCAG contrast, computed from the colours in ks3.css.
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (hi + 0.05) / (lo + 0.05);
};
const css = readFileSync(new URL('../public/css/ks3.css', import.meta.url), 'utf8');
const tokens = (block) => Object.fromEntries([...block.matchAll(/--tf-([a-z]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]));
const light = Object.fromEntries([...css.match(/\.term-big \{([^}]*)\}/)[1].matchAll(/--tf-([a-z]+),\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]));
const dark = tokens([...css.matchAll(/:root\[data-theme="dark"\] \.ks3 \{([^}]*)\}/g)].map((m) => m[1]).find((block) => block.includes('--tf-ink')));

for (const [mode, palette, extraPapers] of [['light', light, ['#fdf1d6']], ['dark', dark, []]]) {
  test(`${mode} diagram colours: ink and every accent are at least 4.5:1 on the paper and every fill`, () => {
    const backgrounds = [palette.paper, palette.fb, palette.fg, palette.fy, palette.fp, ...extraPapers];
    const foregrounds = [palette.ink, palette.hl, palette.teal, palette.blue, palette.plum];
    assert.equal([...backgrounds, ...foregrounds].filter(Boolean).length, backgrounds.length + 5, `${mode} palette incomplete`);
    for (const background of backgrounds) {
      for (const foreground of foregrounds) {
        assert.ok(contrast(foreground, background) >= 4.5, `${mode}: ${foreground} on ${background} is ${contrast(foreground, background).toFixed(2)}`);
      }
    }
  });
}
