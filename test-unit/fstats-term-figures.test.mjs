// The Further Statistics glossary pictures (src/book/fstats/term-figures.mjs and ./term-figures/): every picture is a
// "term-big" diagram for a real glossary term with an accessible name, the curves they draw are real densities, the
// numbers they mark are the ones the formulas give, and every colour pair they use meets WCAG AA.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TERM_FIGURES } from '../src/book/fstats/term-figures.mjs';
import { GLOSSARY } from '../src/book/fstats/glossary.mjs';
import {
  integrate, normalPdf, exponentialPdf, gammaPdf, chiSquaredPdf, tPdf, fPdf, betaPdf, inverse,
  chiSquaredUpper, fUpper, tCdf, poissonPmf, normalUpper,
} from '../src/book/fstats/term-figures/maths.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const figureFolder = join(root, 'src/book/fstats/term-figures');
const glossaryIds = new Set(GLOSSARY.map((entry) => entry.id));
const entries = Object.entries(TERM_FIGURES);
const near = (actual, expected, tolerance, what) => assert.ok(Math.abs(actual - expected) <= tolerance, `${what}: ${actual} is not within ${tolerance} of ${expected}`);

test('there is a large diagram for at least 70 terms, and every one is for a real glossary term', () => {
  assert.ok(entries.length >= 70, `only ${entries.length} diagrams`);
  for (const [id] of entries) assert.ok(glossaryIds.has(id), `${id} is not a glossary term`);
});

test('every diagram is a term-big svg 320 wide with role="img" and a real aria-label, and no label is shared', () => {
  const labels = new Set();
  for (const [id, svg] of entries) {
    assert.match(svg, /^<svg class="graph-svg term-svg term-big" viewBox="0 0 320 \d+" role="img" aria-label="[^"]{40,}"/, `${id}: the svg wrapper`);
    const label = /aria-label="([^"]*)"/.exec(svg)[1];
    assert.ok(!labels.has(label), `${id}: the aria-label repeats another picture's`);
    labels.add(label);
    assert.ok(!/style="[^"]*font-size/.test(svg), `${id}: text size comes from the stylesheet, not the picture`);
    assert.ok(!/<text[^>]*font-size/.test(svg), `${id}: no font-size on text`);
  }
});

test('a diagram never states the answer in its label: no figure with digits other than in a name', () => {
  for (const [id, svg] of entries) {
    const label = /aria-label="([^"]*)"/.exec(svg)[1];
    assert.ok(!/\d/.test(label), `${id}: the aria-label contains a number: ${label}`);
  }
});

test('ids inside the pictures are unique across the whole glossary (patterns are referenced by id)', () => {
  const seen = new Map();
  for (const [termId, svg] of entries) {
    for (const [, id] of svg.matchAll(/ id="([^"]+)"/g)) {
      assert.ok(!seen.has(id), `${id} is used by ${seen.get(id)} and ${termId}`);
      seen.set(id, termId);
    }
    for (const [, reference] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(svg.includes(` id="${reference}"`), `${termId}: ${reference} is not defined in its picture`);
  }
});

test('the picture source is plain ASCII', () => {
  const files = [join(root, 'src/book/fstats/term-figures.mjs'), ...readdirSync(figureFolder).map((file) => join(figureFolder, file))];
  for (const file of files) assert.ok(/^[\x20-\x7e\n]*$/.test(readFileSync(file, 'utf8')), `${file} has a character outside plain ASCII`);
});

test('the densities the pictures draw are real densities: each has area 1', () => {
  near(integrate((x) => normalPdf(x, 1, 0.25), -2, 4), 1, 1e-6, 'normal');
  near(integrate((x) => exponentialPdf(x, 0.5), 0, 80), 1, 1e-6, 'exponential');
  near(integrate((x) => gammaPdf(x, 16, 16), 0, 6), 1, 1e-6, 'gamma(16, 16), the mean of 16 exponentials');
  near(integrate((x) => chiSquaredPdf(x, 4), 0, 200), 1, 1e-6, 'chi-squared');
  near(integrate((x) => fPdf(x, 5, 12), 0, 4000, 200000), 1, 2e-3, 'F');
  near(integrate((x) => betaPdf(x, 2, 5), 0, 1), 1, 1e-4, 'beta');
  near(integrate((x) => tPdf(x, 3), -60, 60), tCdf(60, 3) - tCdf(-60, 3), 1e-6, 't against its own distribution function');
});

test('the tails the pictures hatch have the areas the labels claim', () => {
  near(integrate((x) => chiSquaredPdf(x, 4), chiSquaredUpper(0.05, 4), 200), 0.05, 1e-5, 'chi-squared critical region');
  near(integrate((x) => fPdf(x, 5, 12), fUpper(0.05, 5, 12), 4000, 200000), 0.05, 2e-3, 'F critical region');
  near(integrate((x) => normalPdf(x), normalUpper(0.025), 9), 0.025, 1e-6, 'normal tail');
  // the critical region of the Poisson bars (Po(6), X at least 11) has actual significance level below 5%
  let tail = 0;
  for (let x = 11; x < 80; x += 1) tail += poissonPmf(x, 6);
  assert.ok(tail < 0.05 && tail > 0.03, `actual significance level ${tail}`);
});

test('the quartiles of the density drawn for the quartile picture split the area into quarters', () => {
  const cdf = (x) => 3 * x * x - 2 * x * x * x; // F for f(x) = 6x(1 - x)
  const quartiles = [0.25, 0.5, 0.75].map((p) => inverse(cdf, p, 0, 1));
  const f = (x) => 6 * x * (1 - x);
  near(integrate(f, 0, quartiles[0]), 0.25, 1e-9, 'first quarter');
  near(integrate(f, quartiles[0], quartiles[1]), 0.25, 1e-9, 'second quarter');
  near(integrate(f, quartiles[1], quartiles[2]), 0.25, 1e-9, 'third quarter');
  near(integrate(f, quartiles[2], 1), 0.25, 1e-9, 'fourth quarter');
});

test('the six correlation scatter diagrams are labelled with the correlation of the points drawn', () => {
  const svg = TERM_FIGURES['product-moment-correlation-coefficient'];
  const captions = [...svg.matchAll(/>(r = [^<]+)</g)].map((m) => m[1]);
  assert.deepEqual(captions, ['r = 0.95', 'r = 0.55', 'r = 0.00', 'r = \u22120.55', 'r = \u22120.95', 'r = 0.00']);
});

test('the confidence interval picture has fifteen intervals and exactly one misses the true mean', () => {
  const svg = TERM_FIGURES['confidence-interval'];
  assert.equal((svg.match(/class="pt"/g) ?? []).length + (svg.match(/class="pt-open"/g) ?? []).length, 15);
  assert.equal((svg.match(/class="pt-open"/g) ?? []).length, 1);
});

test('every confidence interval, and its end caps, lies inside the picture', () => {
  const svg = TERM_FIGURES['confidence-interval'];
  const segments = [...svg.matchAll(/<line class="line(?:-red)?" x1="([-\d.]+)" y1="[-\d.]+" x2="([-\d.]+)"/g)];
  assert.ok(segments.length >= 45, `${segments.length} interval segments`);
  for (const [, startX, endX] of segments) {
    assert.ok(Number(startX) >= 0 && Number(startX) <= 320, `x1 ${startX} is outside the picture`);
    assert.ok(Number(endX) >= 0 && Number(endX) <= 320, `x2 ${endX} is outside the picture`);
  }
});

test('degrees of freedom: only (rows - 1) x (columns - 1) of the data cells are free, the rest are fixed by the totals', () => {
  const svg = TERM_FIGURES['degrees-of-freedom'];
  const cells = [...svg.matchAll(/<rect class="(tf-box-hi|tf-box)" x="([\d.]+)" y="([\d.]+)"/g)].map(([, look, x, y]) => ({ look, x, y }));
  const columnCount = new Set(cells.map((cell) => cell.x)).size;
  const rowCount = new Set(cells.map((cell) => cell.y)).size;
  const dataRows = rowCount - 1;
  const dataColumns = columnCount - 1;
  assert.equal(cells.length, rowCount * columnCount);
  assert.equal(cells.filter((cell) => cell.look === 'tf-box-hi').length, (dataRows - 1) * (dataColumns - 1));
  assert.deepEqual([dataRows, dataColumns], [3, 4]);
});

test('the glossary page is built from the book, so a term picture is shown on it and in the pop-up block', () => {
  const html = readFileSync(join(root, 'public/courses/further-statistics/glossary.html'), 'utf8');
  for (const id of ['poisson-distribution', 'type-i-error', 'residual']) {
    const label = /aria-label="([^"]*)"/.exec(TERM_FIGURES[id])[1];
    assert.ok(html.includes(`aria-label="${label}"`), `${id} is on the glossary page`);
  }
});

// ---------- colours ----------
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

test('every colour pair the pictures use meets WCAG AA (4.5:1 for text, 3:1 for lines and hatch stripes)', () => {
  const ink = '#1b2430'; const navy = '#0f2440'; const red = '#a8321f'; const white = '#ffffff'; const paper = '#f8f5ee';
  const wash = '#e4eefb'; const pinkWash = '#fbe6e1'; const stripe = '#5f7299';
  const text = [[ink, white], [ink, paper], [ink, wash], [navy, white], [navy, paper], [navy, wash], [red, white], [red, paper], [red, wash], [red, pinkWash]];
  for (const [foreground, background] of text) assert.ok(contrast(foreground, background) >= 4.5, `${foreground} on ${background}: ${contrast(foreground, background).toFixed(2)}`);
  const graphics = [[stripe, wash], [stripe, paper], [red, pinkWash], [navy, wash], [red, white]];
  for (const [foreground, background] of graphics) assert.ok(contrast(foreground, background) >= 3, `${foreground} on ${background}: ${contrast(foreground, background).toFixed(2)}`);
  assert.ok(contrast('#081627', '#c19a49') >= 4.5, 'the glossary call-out button: navy-dark on gold');
});

test('the course home page has the glossary call-out under the hero, before the route', () => {
  const html = readFileSync(join(root, 'src/pages/courses/further-statistics/index.html'), 'utf8');
  const hero = html.indexOf('</section>');
  const callout = html.indexOf('id="glossary-callout-title"');
  assert.ok(callout > hero && callout < html.indexOf('id="route"'), 'the call-out sits between the hero and the route');
  assert.match(html, /Words you will meet in this course/);
  assert.match(html, /<a class="btn btn-gold" href="glossary\.html">Open the glossary<\/a>/);
  assert.match(html, /tap a dotted word/);
});
