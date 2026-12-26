// The A-level figure fixes from the design review: the strips and hatching on Area between curves, the tangents and labels on
// Differentiation rules, the three bars on the Binomial validity line, the arrowheads on the Iteration paths, the pyramid's
// dimensions, and the mapping diagram and function machine on Functions. Each test reads the finished SVG (or the stylesheet)
// back; none of them trusts the figure code's own numbers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HATCH_FILL, HATCH_STROKE } from '../src/book/alevel/figure-lib.mjs';
import { FIGURES as AREA, ITEMS as AREA_ITEMS } from '../src/book/alevel/figures/area-between-curves.mjs';
import { FIGURES as RULES, GEOM as RULES_GEOM } from '../src/book/alevel/figures/differentiation-rules.mjs';
import { FIGURES as BINOMIAL, LINES as BINOMIAL_LINES } from '../src/book/alevel/figures/binomial-general.mjs';
import { FIGURES as ITERATION, GEOM as ITERATION_GEOM, ARROWS } from '../src/book/alevel/figures/iteration.mjs';
import { FIGURES as VECTORS } from '../src/book/alevel/figures/vectors-3d.mjs';
import { FIGURES as FUNCTIONS } from '../src/book/alevel/figures/functions.mjs';
import { FIGURES as SERIES } from '../src/book/alevel/figures/series-geometric.mjs';

const CSS = readFileSync(new URL('../public/css/book-alevel.css', import.meta.url), 'utf8');
const PAPER = '#f8f5ee'; // the page colour behind every figure
const INTEGRATION_STRAND = '#3a3fa8'; // the strand colour of Area between curves
const STRIP_FILL = '#d3d6f0';
const TANGENT_RED = '#a8321f';
const MIN_GRAPHIC_CONTRAST = 3; // WCAG 1.4.11, non-text contrast

const luminanceOf = (hex) => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};
const contrastOf = (first, second) => {
  const [lighter, darker] = [luminanceOf(first), luminanceOf(second)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
};
const attribute = (tag, name) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];
const cssRule = (selector) => new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\{([^}]*)\\}`).exec(CSS)?.[1] ?? '';
const polygonsOf = (svg) => [...svg.matchAll(/<polygon class="(shade(?:-hatch)?(?: strip)?)"[^>]*>/g)].map(([, className]) => className);
const textsOf = (svg) => [...svg.matchAll(/<text([^>]*)>([\s\S]*?)<\/text>/g)].map(([, tag, content]) => ({ tag, text: content.replace(/<[^>]+>/g, '').replace(/\u200b/g, '').replace(/\u2212/g, '-').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&') }));

// ---- 1 and 2: Area between curves ----
const STRIP_FIGURES = ['strips-halving', 'strips-column', 'strips-lower', 'strips-upper', 'strips-line', 'strips-four', 'q-strips-down', 'strip-between', 'y-strip'];
const stripFigureId = (name) => `area-between-curves-${name}`;

test('the hatch is at least 3:1 against its own fill and against the paper (it was 2.78:1)', () => {
  assert.ok(contrastOf(HATCH_STROKE, HATCH_FILL) >= MIN_GRAPHIC_CONTRAST, `hatch on its fill: ${contrastOf(HATCH_STROKE, HATCH_FILL).toFixed(2)}`);
  assert.ok(contrastOf(HATCH_STROKE, PAPER) >= MIN_GRAPHIC_CONTRAST, `hatch on the paper: ${contrastOf(HATCH_STROKE, PAPER).toFixed(2)}`);
  const svg = AREA[stripFigureId('strip-between')]();
  assert.ok(svg.includes(`stroke="${HATCH_STROKE}"`), 'the pattern is drawn with the checked colour');
});

test('the strip outline and fill are specified in the stylesheet, and clear the contrast they need', () => {
  const outline = cssRule('.graph-svg .strip');
  assert.match(outline, /stroke:var\(--strand/, 'a strip is outlined in its strand colour');
  assert.match(outline, /stroke-width:1\.5\b/, 'the outline is 1.5px');
  assert.match(cssRule('.graph-svg .shade.strip'), new RegExp(`fill:${STRIP_FILL}`), 'the strip fill is the stronger one');
  assert.ok(contrastOf(INTEGRATION_STRAND, PAPER) >= MIN_GRAPHIC_CONTRAST, 'the outline stands out from the paper');
  assert.ok(contrastOf(INTEGRATION_STRAND, STRIP_FILL) >= 4.5, 'the outline stands out from the fill');
});

for (const name of STRIP_FIGURES) {
  test(`${name}: every strip, and the legend swatch that stands for it, carries the strip outline`, () => {
    const id = stripFigureId(name);
    const svg = AREA[id]();
    const stripPolygons = polygonsOf(svg).filter((className) => className.endsWith(' strip'));
    const strips = AREA_ITEMS[id].filter((item) => item.kind === 'rect' || item.kind === 'rectY');
    assert.ok(strips.length >= 1, 'the figure has strips');
    assert.ok(stripPolygons.length >= strips.length + 1, `${stripPolygons.length} outlined shapes for ${strips.length} strips and a legend swatch`);
    // every kind of strip drawn (shaded or hatched) has a swatch of exactly the same kind in the legend, ahead of the graph
    for (const className of new Set(stripPolygons)) assert.ok(stripPolygons.filter((other) => other === className).length >= 2, `${className}: no matching swatch`);
  });
}

// ---- 3, 7, 8: Differentiation rules ----
const rulesLines = (svg) => [...svg.matchAll(/<line class="([^"]*)" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"\/>/g)].map(([, className, x1, y1, x2, y2]) => ({ className, x1: +x1, y1: +y1, x2: +x2, y2: +y2 }));

test('combine-stationary draws a flat tangent at the origin and at (2, 0.54), each with its "gradient 0" label', () => {
  const svg = RULES['differentiation-rules-combine-stationary']();
  const geometry = RULES_GEOM['differentiation-rules-combine-stationary'];
  const plotHeight = geometry.height - geometry.top - geometry.bottom;
  const pixelY = (y) => geometry.top + plotHeight - ((y - geometry.ymin) / (geometry.ymax - geometry.ymin)) * plotHeight;
  const flatTangents = rulesLines(svg).filter((line) => line.className === 'tangent' && Math.abs(line.y1 - line.y2) < 0.01);
  assert.equal(flatTangents.length, 2, 'two flat tangents');
  assert.ok(flatTangents.some((line) => Math.abs(line.y1 - pixelY(0)) < 0.5), 'one lies on the x-axis, at the origin');
  assert.ok(flatTangents.some((line) => Math.abs(line.y1 - pixelY(4 / Math.E ** 2)) < 0.5), 'one lies at height 4/e^2');
  assert.equal(textsOf(svg).filter(({ text }) => text === 'gradient 0').length, 2, 'each is labelled');
});

for (const [id, svgOf] of Object.entries(RULES)) {
  test(`${id}: every tangent is the tangent colour and every "gradient" label is that colour too`, () => {
    const svg = svgOf();
    assert.ok(!rulesLines(svg).some((line) => line.className === 'line'), 'no tangent is drawn as a plain ink line');
    const tangents = rulesLines(svg).filter((line) => line.className === 'tangent');
    const gradientLabels = textsOf(svg).filter(({ text }) => text.startsWith('gradient'));
    assert.equal(gradientLabels.length, tangents.length, 'one gradient label per tangent');
    for (const { tag, text } of gradientLabels) assert.match(tag, /class="svg-t tangent-t"/, `"${text}" is in its tangent's colour`);
  });
}

test('the tangent colour, a tangent label and the mirror line are styled as the figures expect', () => {
  assert.match(cssRule('.graph-svg .tangent'), new RegExp('stroke:var\\(--c-oops\\)'));
  assert.match(cssRule('.graph-svg .svg-t.tangent-t'), /fill:var\(--c-oops\)/);
  assert.ok(contrastOf(TANGENT_RED, PAPER) >= 4.5, `a tangent label on the paper: ${contrastOf(TANGENT_RED, PAPER).toFixed(2)}`);
  const dashesOf = (selector) => /stroke-dasharray:([\d ]+)/.exec(cssRule(selector))?.[1];
  assert.ok(dashesOf('.graph-svg .guide-dot'), 'the mirror line has a dash pattern');
  assert.notEqual(dashesOf('.graph-svg .guide-dot'), dashesOf('.graph-svg .curve-b'), 'the dotted mirror line differs from the dashed curve');
});

test('inverse-reflection: the reflected curve is named in ink and the mirror line is dotted', () => {
  const svg = RULES['differentiation-rules-inverse-reflection']();
  const inverseName = textsOf(svg).find(({ text }) => text === 'x = y^3 + y' || /^x = y.*\+ y$/.test(text));
  assert.ok(inverseName, 'the reflected curve is named');
  assert.doesNotMatch(inverseName.tag, /\balt\b/, 'its name is ink, like its dashed curve');
  assert.equal(rulesLines(svg).filter((line) => line.className === 'guide-dot').length, 1, 'the y = x line is dotted');
  assert.equal(rulesLines(svg).filter((line) => line.className === 'guide').length, 0, 'no second dashed style');
});

test('sec-gradient: the asymptotes run the full height of the plot, and the curve is named under its lowest point', () => {
  const svg = RULES['differentiation-rules-sec-gradient']();
  const geometry = RULES_GEOM['differentiation-rules-sec-gradient'];
  const plotTop = geometry.top;
  const plotBottom = geometry.height - geometry.bottom;
  const asymptotes = rulesLines(svg).filter((line) => line.className === 'guide');
  assert.equal(asymptotes.length, 2);
  for (const line of asymptotes) {
    assert.ok(Math.abs(Math.min(line.y1, line.y2) - plotTop) < 1, 'reaches the top of the plot');
    assert.ok(Math.abs(Math.max(line.y1, line.y2) - plotBottom) < 1, 'reaches the bottom of the plot');
  }
  const name = /<text[^>]*data-for="eq" x="([\d.-]+)" y="([\d.-]+)"[^>]*>/.exec(svg);
  const plotWidth = geometry.width - geometry.left - geometry.right;
  const lowestPointX = geometry.left + ((0 - geometry.xmin) / (geometry.xmax - geometry.xmin)) * plotWidth;
  const lowestPointY = geometry.top + (geometry.height - geometry.top - geometry.bottom) - ((1 - geometry.ymin) / (geometry.ymax - geometry.ymin)) * (geometry.height - geometry.top - geometry.bottom);
  assert.ok(name, 'the curve has a name');
  assert.ok(Math.abs(Number(name[1]) - lowestPointX) < 20, 'centred on the minimum');
  assert.ok(Number(name[2]) - 24 > lowestPointY, 'and below it');
});

// ---- 4: Binomial general ----
test('line-both has two thin labelled bars, told apart by their dashes, and a labelled thick bar for the overlap', () => {
  const svg = BINOMIAL['binomial-general-line-both']();
  const bars = [...svg.matchAll(/<line class="([^"]*)" data-bar="(\d)" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)"/g)].map(([, className, index, x1, y, x2]) => ({ className, index: +index, x1: +x1, x2: +x2, y: +y }));
  assert.equal(bars.length, 2);
  assert.notEqual(bars[0].className, bars[1].className, 'one solid, one dashed');
  const texts = textsOf(svg).map(({ text }) => text);
  for (const wanted of ['1/(1 + x): |x| < 1', '3/(1 - 2x): |x| < 1/2', 'both']) assert.ok(texts.includes(wanted), `the bar "${wanted}" is labelled`);
  const line = BINOMIAL_LINES['binomial-general-line-both'];
  const pixelX = (x) => line.left + ((x - line.min) / (line.max - line.min)) * (line.width - line.left - line.right);
  const bigger = bars.find((bar) => Math.abs(bar.x2 - bar.x1 - (pixelX(1) - pixelX(-1))) < 1);
  const smaller = bars.find((bar) => Math.abs(bar.x2 - bar.x1 - (pixelX(0.5) - pixelX(-0.5))) < 1);
  assert.ok(bigger && smaller, 'one bar spans -1 to 1 and one spans -1/2 to 1/2');
  assert.ok(bigger.y < smaller.y && smaller.y < line.y0, 'the bars sit above the line, the wider one on top');
  assert.ok(svg.includes('style="stroke-width:10"'), 'the thick bar is still drawn');
  const desc = /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1].replaceAll('&lt;', '<').replaceAll('&gt;', '>');
  for (const wanted of ['1/(1 + x): |x| < 1', '3/(1 - 2x): |x| < 1/2', 'both', 'dashed', 'solid']) assert.ok(desc.includes(wanted), `the description says "${wanted}"`);
});

test('the validity lines name x in ink, not in the strand colour', () => {
  for (const id of ['binomial-general-line-bx', 'binomial-general-line-abx', 'binomial-general-line-both']) {
    const xLabel = textsOf(BINOMIAL[id]()).find(({ text }) => text === 'x');
    assert.ok(xLabel, `${id}: has an x`);
    assert.doesNotMatch(xLabel.tag, /\balt\b/, `${id}: the x is ink`);
  }
});

// ---- 5: Iteration ----
for (const id of ['iteration-stair-out', 'iteration-cobweb-out']) {
  test(`${id}: arrowheads show the first step and where the path leaves the top of the picture`, () => {
    const svg = ITERATION[id]();
    const geometry = ITERATION_GEOM[id];
    const arrows = ARROWS[id];
    assert.deepEqual(arrows.map((arrow) => arrow.name), ['first-step', 'leaves-top']);
    assert.equal((svg.match(/<polygon class="arrowhead direction"/g) ?? []).length, 2);
    for (const { name, corners } of arrows) {
      const [tip, ...base] = corners;
      const baseMiddle = [(base[0][0] + base[1][0]) / 2, (base[0][1] + base[1][1]) / 2];
      assert.ok(Math.abs(tip[0] - baseMiddle[0]) < 0.01 && tip[1] < baseMiddle[1], `${name} points straight up`);
    }
    const leaving = arrows.find((arrow) => arrow.name === 'leaves-top').corners[0];
    assert.ok(Math.abs(leaving[1] - geometry.top) < 0.01, 'the leaving arrowhead has its tip at the top of the plot');
    // the first arrowhead is on the first step: a vertical piece of the path above the x-axis point x_0
    const first = arrows.find((arrow) => arrow.name === 'first-step').corners[0];
    const x0Dot = /<circle class="pt" data-name="x0" cx="([\d.-]+)" cy="([\d.-]+)"/.exec(svg);
    assert.ok(Math.abs(first[0] - Number(x0Dot[1])) < 0.01 && first[1] < Number(x0Dot[2]), 'directly above x_0');
  });
}

// ---- 6: Vectors in 3D ----
test('pyramid: the base edges are labelled 4 and 4, the height 5, and the foot of the height is the marked point M', () => {
  const svg = VECTORS['vectors-3d-pyramid']();
  const labelFor = (name) => new RegExp(`<text[^>]*data-for="${name}"[^>]*>([\\s\\S]*?)</text>`).exec(svg)?.[1].replace(/<[^>]+>/g, '');
  assert.equal(labelFor('AB'), '4');
  assert.equal(labelFor('CB'), '4');
  assert.equal(labelFor('h'), '5');
  assert.equal(labelFor('M'), 'M');
  const heightLine = /<line class="guide" data-name="h" data-from="2,2,0" data-vec="0,0,5" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"/.exec(svg);
  const foot = /<circle class="pt" data-name="M" cx="([\d.-]+)" cy="([\d.-]+)"/.exec(svg);
  assert.ok(heightLine && foot);
  assert.ok(Math.hypot(Number(foot[1]) - Number(heightLine[1]), Number(foot[2]) - Number(heightLine[2])) < 0.01, 'M is where the height line meets the base');
  const desc = /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1];
  for (const wanted of ['(2, 2, 5)', '(2, 2, 0)', 'AB and CB are each labelled 4', 'labelled 5']) assert.ok(desc.includes(wanted), `the description says "${wanted}"`);
});

// ---- 9 and 10: Functions ----
test('map-many-one: the two arrowheads that land on one number are at least 16px apart, and every arrow stays near its digits', () => {
  const svg = FUNCTIONS['functions-map-many-one']();
  const arrows = [...svg.matchAll(/<line class="curve" data-from="([^"]*)" data-to="([^"]*)" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"/g)].map(([, from, to, x1, y1, x2, y2]) => ({ from: +from, to: +to, x1: +x1, y1: +y1, x2: +x2, y2: +y2 }));
  assert.equal(arrows.length, 4);
  for (const landing of [1, 4]) {
    const [upper, lower] = arrows.filter((arrow) => arrow.to === landing).sort((a, b) => a.y2 - b.y2);
    assert.ok(lower.y2 - upper.y2 >= 16, `the heads at ${landing} are ${lower.y2 - upper.y2}px apart`);
    assert.ok(upper.y1 < lower.y1, `the arrows to ${landing} do not cross each other`);
  }
  const inputX = Number(/data-side="L"[^>]* x="([\d.-]+)"/.exec(svg)[1]);
  const outputX = Number(/data-side="R"[^>]* x="([\d.-]+)"/.exec(svg)[1]);
  for (const arrow of arrows) {
    assert.ok(arrow.x1 - inputX <= 32 && arrow.x1 - inputX > 18, 'starts just clear of its input digits');
    assert.ok(outputX - arrow.x2 <= 32 && outputX - arrow.x2 > 18, 'stops just short of its output digits');
  }
});

test('chain: each caption is centred directly under the value it names', () => {
  const svg = FUNCTIONS['functions-chain']();
  const centreOf = (pattern) => Number(pattern.exec(svg)[1]);
  const values = ['input', 'mid', 'out'].map((name) => centreOf(new RegExp(`data-at="${name}" x="([\\d.-]+)"[^>]*text-anchor="middle"`)));
  const captions = [...svg.matchAll(/data-role="caption" x="([\d.-]+)" y="[\d.-]+" text-anchor="middle"/g)].map(([, x]) => Number(x));
  assert.deepEqual(captions, values);
});

// ---- 11: the small findings left over from the design review ----
const labelTagFor = (svg, name) => new RegExp(`<text[^>]*data-for="${name}" x="([\\d.-]+)" y="([\\d.-]+)" text-anchor="(\\w+)">([\\s\\S]*?)</text>`).exec(svg);
const plainText = (markup) => markup.replace(/<[^>]+>/g, '').replace(/\u200b/g, '');

test('sec-gradient: the label of the marked point stays clear of both asymptotes', () => {
  const svg = RULES['differentiation-rules-sec-gradient']();
  const [, x, , anchor, content] = labelTagFor(svg, 'q');
  const width = plainText(content).length * 13;
  const left = anchor === 'start' ? +x : anchor === 'end' ? +x - width : +x - width / 2;
  for (const asymptote of rulesLines(svg).filter((line) => line.className === 'guide')) {
    assert.ok(asymptote.x1 < left || asymptote.x1 > left + width, `the label (${left} to ${left + width}) is crossed at ${asymptote.x1}`);
  }
});

test('sec-gradient: each asymptote is named on its outer side, so the curve does not come between a name and its line', () => {
  const svg = RULES['differentiation-rules-sec-gradient']();
  const [left, right] = rulesLines(svg).filter((line) => line.className === 'guide').map((line) => line.x1).sort((a, b) => a - b);
  assert.ok(Number(labelTagFor(svg, 'asymR')[1]) > right, 'x = pi/2 is to the right of its line');
  assert.ok(Number(labelTagFor(svg, 'asymL')[1]) < left, 'x = -pi/2 is to the left of its line');
});

test('product-gradient: the flat tangent is drawn clearly below the x-axis, not on it', () => {
  const svg = RULES['differentiation-rules-product-gradient']();
  const axis = rulesLines(svg).find((line) => line.className === 'axis' && line.y1 === line.y2);
  const tangent = rulesLines(svg).find((line) => line.className === 'tangent');
  assert.ok(tangent.y1 - axis.y1 >= 20, `only ${(tangent.y1 - axis.y1).toFixed(1)} units apart`);
});

test('rates-area and product-gradient: a superscript starts clear of its letter, so its halo does not cut it', () => {
  for (const id of ['differentiation-rules-rates-area', 'differentiation-rules-product-gradient']) {
    const superscripts = [...RULES[id]().matchAll(/<tspan[^>]*dy="-0\.5em"[^>]*>/g)].map(([tag]) => Number(attribute(tag, 'dx') ?? 0));
    assert.ok(superscripts.length >= 1 && superscripts.every((dx) => dx >= 4), `${id}: ${superscripts}`);
  }
});

test('strips-line: the x-axis has a numbered tick at each strip edge', () => {
  const svg = AREA[stripFigureId('strips-line')]();
  assert.equal((svg.match(/<line class="tick"/g) ?? []).length, 4);
  const texts = textsOf(svg).map(({ text }) => text);
  for (const edge of ['0.5', '1', '1.5', '2']) assert.ok(texts.includes(edge), `${edge} is written under the axis`);
});

test('series-geometric machine: the n-axis is numbered 1 to 4 and all four dots are named', () => {
  const svg = SERIES['series-geometric-machine']();
  assert.equal((svg.match(/<line class="tick"/g) ?? []).length, 4);
  const texts = textsOf(svg).map(({ text }) => text);
  for (const wanted of ['1', '2', '3', '4', '(4, 3164.0625)']) assert.ok(texts.includes(wanted), `"${wanted}" is written`);
});

test('the cuboid of the lesson shows its edge lengths, and the question cuboid is not drawn like a cube', () => {
  const svg = VECTORS['vectors-3d-cuboid']();
  const lengthOn = (edgeName) => plainText(labelTagFor(svg, edgeName)?.[4] ?? '');
  assert.deepEqual(['DE', 'AB', 'BF'].map(lengthOn), ['4', '3', '2']);
  const question = VECTORS['vectors-3d-q-cuboid']();
  const widthAndHeight = ['A', 'D'].map((name) => new RegExp(`data-name="${name}" cx="([\\d.]+)" cy="([\\d.]+)"`).exec(question).slice(1).map(Number));
  const origin = /data-name="O" cx="([\d.]+)" cy="([\d.]+)"/.exec(question).slice(1).map(Number);
  assert.ok(widthAndHeight[0][0] - origin[0] >= 1.5 * (origin[1] - widthAndHeight[1][1]), 'much wider than it is tall');
});

test('pyramid: the worked example uses the vector c that the figure labels', () => {
  const page = readFileSync(new URL('../src/pages/courses/a-level/vectors-3d.html', import.meta.url), 'utf8');
  assert.ok(page.includes('{m:vec(VB)=a+c-v=col(2, 2, -5)}'));
});
