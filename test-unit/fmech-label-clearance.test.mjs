// Further Mechanics labels that a drawn line or cross once ran through (the picture sweep, 28 Dec 2026).
// Each is checked where it is placed, in drawing units.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FIGURES as particles } from '../src/book/fmech/figures/centre-of-mass-particles.mjs';
import { FIGURES as solids } from '../src/book/fmech/figures/centre-of-mass-solids.mjs';
import { FIGURES as ladders } from '../src/book/fmech/figures/rigid-body-equilibrium.mjs';
import { FIGURES as motion } from '../src/book/fmech/figures/simple-harmonic-motion.mjs';
import { FIGURES as resisted } from '../src/book/fmech/figures/resisted-motion.mjs';
import { FIGURES as circles } from '../src/book/fmech/figures/vertical-circles.mjs';
import { FIGS as circularTerms } from '../src/book/fmech/term-figures/circular.mjs';

const textOf = (svg, words) => {
  const found = [...svg.matchAll(/<text ([^>]*)>(.*?)<\/text>/g)].find(([, , inside]) => inside.replace(/<[^>]+>/g, '') === words);
  assert.ok(found, `no label "${words}"`);
  const attribute = (name) => new RegExp(`(?:^| )${name}="([^"]*)"`).exec(found[1])?.[1];
  return { x: Number(attribute('x')), y: Number(attribute('y')), anchor: attribute('text-anchor') ?? 'start' };
};

test('a number under a centre-of-mass cross on the x axis is written below the cross', () => {
  for (const [figures, name, number] of [
    [particles, 'centre-of-mass-particles-line', '−1'],
    [solids, 'centre-of-mass-solids-cone-vertex', '3'],
    [solids, 'centre-of-mass-solids-hemisphere', '1'],
  ]) {
    const svg = figures[name]();
    const axisY = Number(/<line class="axis" x1="[^"]*" y1="([^"]*)"/.exec(svg)[1]);
    assert.ok(textOf(svg, number).y >= axisY + 32, name);
  }
});

test('a short dimension of a ladder has its words before it, not across its dashed guides', () => {
  const svg = ladders['rigid-body-equilibrium-ladder']();
  assert.equal(textOf(svg, '1.25 m').anchor, 'end');
});

test('B of a ladder against a rough wall is below the dashed height line', () => {
  const svg = ladders['rigid-body-equilibrium-rough-wall']();
  const wallTop = Number(/<line class="guide" x1="[^"]*" y1="([^"]*)" x2="[^"]*" y2="\1"/.exec(svg)[1]);
  assert.ok(textOf(svg, 'B').y >= wallTop + 30);
});

test('the radius of the reference circle has no words where they would sit on a dashed line or read as the angle', () => {
  const svg = motion['simple-harmonic-motion-opposite-sides']();
  const radius = /<g class="radius"[\s\S]*?<\/g>/.exec(svg)[0];
  assert.ok(!radius.includes('<text'), radius);
  assert.equal(textOf(svg, 'angle turned').anchor, 'middle');
});

test('the weight of the ball inside the hoop is written below its arrow, not on the rim', () => {
  const svg = circles['vertical-circles-hoop']();
  const tip = /data-along="weight"[\s\S]*?<text [^>]*x="([^"]*)" y="([^"]*)"/.exec(svg);
  const centreX = Number(/data-line="downward-vertical" x1="([^"]*)"/.exec(svg)[1]);
  assert.ok(Number(tip[1]) > centreX && textOf(svg, 'mg').x === Number(tip[1]));
  assert.ok(textOf(svg, 'mg').y > textOf(svg, 'R').y + 20);
});

test('the radius of the hoop is written clear of the dashed downward vertical', () => {
  const svg = circles['vertical-circles-hoop']();
  const centreX = Number(/data-line="downward-vertical" x1="([^"]*)"/.exec(svg)[1]);
  const radius = textOf(svg, '1.4 m');
  assert.equal(radius.anchor, 'end');
  assert.ok(radius.x < centreX - 10);
});

test('"start" in the period picture is inside the ring, clear of the arrow that goes round', () => {
  const figure = circularTerms['period-of-revolution'];
  assert.ok(textOf(typeof figure === 'string' ? figure : figure.svg, 'start').y > 39 + 15);
});

test('the key of the rising ball stands clear below the words on its weight', () => {
  const svg = resisted['resisted-motion-up']();
  assert.ok(textOf(svg, 'motion').y - textOf(svg, 'mg').y >= 50);
});
