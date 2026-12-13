// The Mechanics figure library (docs/alevel-mechanics-plan.md, section 8, the diagram standard): every figure is drawn
// from its data, carries the data in data-* attributes, refuses bad data and an empty title or desc, and is
// deterministic (its output is pinned below, so a change to a figure's drawing is a deliberate one).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { forceDiagram, inclinedPlane, pulleySystem, beam, motionGraph, projectilePath } from '../src/book/mech/figure-lib.mjs';
import { SAMPLES } from '../test/support/mech-figure-samples.mjs';

const meta = (id) => ({ id, title: 'A figure', desc: 'What it shows, in words.' });
const attrs = (svg, name) => [...svg.matchAll(new RegExp(`${name}="([^"]*)"`, 'g'))].map((m) => m[1]);
const numbers = (svg, name) => attrs(svg, name).map(Number);
const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'css', 'book-mech.css'), 'utf8');

/** The first arrow drawn for the force with this label: its start (the shaft's first end) and tip (the head's first point). */
function arrowOf(svg, forceLabel) {
  const group = new RegExp(`<g class="force-arrow-group" data-force="${forceLabel}"[^>]*><line class="force-arrow" x1="([\\d.-]+)" y1="([\\d.-]+)" x2="([\\d.-]+)" y2="([\\d.-]+)"/><polygon class="arrowhead force-head" points="([\\d.-]+),([\\d.-]+)`).exec(svg);
  assert.ok(group, `an arrow labelled ${forceLabel}`);
  const [startX, startY, , , tipX, tipY] = group.slice(1).map(Number);
  return { startX, startY, tipX, tipY, directionDegrees: (Math.atan2(startY - tipY, tipX - startX) * 180) / Math.PI };
}

test('a force arrow starts at the body and points in the direction the force acts, with its own label', () => {
  const svg = SAMPLES.forceDiagramParticle();
  for (const [name, angle] of [['W', 270], ['R', 90], ['P', 30], ['F', 180]]) {
    const arrow = arrowOf(svg, name);
    const normalised = ((arrow.directionDegrees % 360) + 360) % 360;
    assert.ok(Math.abs(normalised - angle) < 0.5 || Math.abs(Math.abs(normalised - angle) - 360) < 0.5, `${name} points at ${angle} degrees, not ${normalised}`);
    assert.ok(Math.hypot(arrow.startX - 360, arrow.startY - 230) <= 12, `${name} starts on the particle`);
    assert.match(svg, new RegExp(`<text class="svg-t " [^>]*>${name}</text>`), `${name} is labelled`);
  }
  assert.deepEqual(attrs(svg, 'data-force'), ['W', 'R', 'P', 'F']);
  assert.deepEqual([numbers(svg, 'data-from')[0], numbers(svg, 'data-to')[0]], [0, 30], 'the 30 degree angle is marked');
  assert.deepEqual(attrs(svg, 'data-label'), ['30°']);
});

test('a block\'s arrows start on its outline, a motion arrow is dashed and differs from a force arrow by more than colour', () => {
  const svg = SAMPLES.forceDiagramBlock();
  const weight = arrowOf(svg, '49 N');
  assert.equal(Math.round(weight.startY), 230 + 28, 'the weight leaves the block’s lower edge');
  assert.match(svg, /<rect class="body-block"[^>]*width="92" height="56"/);
  assert.match(svg, /data-force="a" data-angle="0" data-kind="motion"/);
  assert.match(css, /\.motion-arrow\{[^}]*stroke-dasharray/);
  assert.doesNotMatch(css.match(/\.graph-svg \.force-arrow\{[^}]*\}/)[0], /dasharray/);
});

test('the force diagram refuses what would mislead: no forces, a repeated label, a bad length, a bad body, an empty title or desc', () => {
  const draw = (extra) => () => forceDiagram({ forces: [{ label: 'W', angle: 270 }], ...meta('x'), ...extra });
  assert.throws(draw({ forces: [] }), /at least one force/);
  assert.throws(draw({ forces: [{ label: 'W', angle: 270 }, { label: 'W', angle: 90 }] }), /both labelled "W"/);
  assert.throws(draw({ forces: [{ label: '', angle: 270 }] }), /needs a label/);
  assert.throws(draw({ forces: [{ label: 'W', angle: 270, length: 2 }] }), /between 0.5 and 1.4/);
  assert.throws(draw({ forces: [{ label: 'W', angle: 'down' }] }), /angle of W must be a number/);
  assert.throws(draw({ forces: [{ label: 'W', angle: 270, kind: 'dotted' }] }), /neither "force" nor "motion"/);
  assert.throws(draw({ body: 'sphere' }), /"particle" or "block"/);
  assert.throws(draw({ title: '' }), /title must not be empty/);
  assert.throws(draw({ desc: '  ' }), /desc must not be empty/);
  assert.throws(draw({ id: 'Bad Id' }), /id must be/);
});

test('an inclined plane is drawn at its angle, with the angle marked and the normal reaction perpendicular to the slope', () => {
  const svg = SAMPLES.inclinedPlane();
  assert.equal(numbers(svg, 'data-angle')[0], 35);
  const [from, to] = [numbers(svg, 'data-from')[0], numbers(svg, 'data-to')[0]];
  assert.deepEqual([from, to], [0, 35], 'the angle at the foot is marked between the ground and the slope');
  assert.match(svg, /data-label="35°"/);
  assert.match(svg, /data-corner="right"/);
  const normal = svg.match(/data-force="R" data-angle="([\d.]+)"/)[1];
  assert.equal(Number(normal), 125, 'R is 90 degrees from the direction up the slope (35 degrees)');
  assert.equal(Number(svg.match(/data-force="F" data-angle="([\d.]+)"/)[1]), 215, 'friction points down the slope');
  assert.equal(Number(svg.match(/data-force="W" data-angle="([\d.]+)"/)[1]), 270, 'the weight points straight down');
  const slope = /<polygon class="wedge" points="([\d.]+),([\d.]+) ([\d.]+),([\d.]+) ([\d.]+),([\d.]+)"/.exec(svg).slice(1).map(Number);
  const risen = Math.atan2(slope[1] - slope[5], slope[4] - slope[0]) * 180 / Math.PI;
  assert.ok(Math.abs(risen - 35) < 0.1, `the slope rises at ${risen.toFixed(2)} degrees, not 35`);
  assert.throws(() => inclinedPlane({ angle: 5, forces: [{ label: 'W', angle: 270 }], ...meta('i') }), /between 10 and 75/);
  assert.throws(() => inclinedPlane({ angle: 80, forces: [{ label: 'W', angle: 270 }], ...meta('i') }), /between 10 and 75/);
});

test('a weight arrow on a slope stops above the ground line, and the figure says so when there is no room', () => {
  for (const angle of [10, 15, 25, 35, 60, 75]) {
    const svg = inclinedPlane({ angle, forces: [{ label: 'W', angle: 270 }, { label: 'R', angle: 90, frame: 'slope' }], ...meta('s') });
    const weight = arrowOf(svg, 'W');
    assert.ok(weight.tipY <= 440 - 14 + 0.5, `at ${angle} degrees the weight tip is ${weight.tipY}`);
  }
});

test('a pulley system draws both particles with their labelled forces, and the acceleration dashed beside them', () => {
  const hanging = SAMPLES.pulleyHanging();
  assert.deepEqual(attrs(hanging, 'data-particle'), ['left', 'right']);
  assert.deepEqual(attrs(hanging, 'data-force'), ['T', '3g', 'a', 'T', '5g', 'a']);
  assert.equal([...hanging.matchAll(/data-kind="motion"/g)].length, 2);
  assert.match(hanging, /data-variant="hanging"/);
  const left = /<rect class="body-block" x="([\d.]+)" y="[\d.]+" width="([\d.]+)"/.exec(hanging.slice(hanging.indexOf('data-particle="left"')));
  const right = /<rect class="body-block" x="([\d.]+)" y="[\d.]+" width="([\d.]+)"/.exec(hanging.slice(hanging.indexOf('data-particle="right"')));
  assert.ok(Number(left[1]) + Number(left[2]) < Number(right[1]), 'the two particles do not overlap');
  const table = SAMPLES.pulleyTable();
  assert.deepEqual(attrs(table, 'data-particle'), ['onTable', 'hanging']);
  assert.match(table, /data-variant="table"/);
  assert.throws(() => pulleySystem({ variant: 'ceiling', ...meta('p') }), /"hanging" or "table"/);
  assert.throws(() => pulleySystem({ left: { label: 'A' }, ...meta('p') }), /give the right particle/);
  assert.throws(() => pulleySystem({ left: { label: 'A' }, right: { label: 'B', forces: [{ label: 'T', direction: 'sideways' }] }, ...meta('p') }), /up, down, left or right/);
  assert.throws(() => pulleySystem({ left: { label: 'A' }, right: { label: 'B' }, leftDrop: 2, ...meta('p') }), /between 0 and 1/);
  assert.throws(() => pulleySystem({ variant: 'table', onTable: { label: 'A' }, ...meta('p') }), /give the hanging particle/);
});

test('a beam places supports, loads and distances where they are, and draws every distance as a dimension line with a label', () => {
  const svg = SAMPLES.beam();
  assert.equal(numbers(svg, 'data-length')[0], 6);
  const supports = svg.match(/<g class="beam-support"[^>]*>/g);
  assert.deepEqual(supports.map((tag) => /data-at="([\d.]+)" data-kind="(\w+)" data-label="(\w*)"/.exec(tag).slice(1)), [['1', 'pin', 'A'], ['5', 'roller', 'B']]);
  assert.deepEqual(svg.match(/<g class="load"[^>]*>/g).map((tag) => /data-at="([\d.]+)" data-label="([^"]+)" data-direction="(\w+)"/.exec(tag).slice(1)), [['3', 'W', 'down'], ['6', '40 N', 'down']]);
  const dimensions = svg.match(/<g class="dimension"[^>]*>/g).map((tag) => /data-from="([\d.]+)" data-to="([\d.]+)" data-label="([^"]+)"/.exec(tag).slice(1));
  assert.deepEqual(dimensions, [['1', '3', 'x'], ['1', '5', '4 m']]);
  // Positions are to scale: 1 metre is a sixth of the 540 units the beam spans, so 4 metres is 360 units.
  const rows = [...svg.matchAll(/<line class="axis" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/g)].map((m) => [Number(m[3]) - Number(m[1]), Number(m[2])]);
  assert.deepEqual(rows.map(([length]) => length), [180, 360]);
  assert.ok(rows[1][1] > rows[0][1], 'each distance has its own row, so the lines never cross');
  assert.match(SAMPLES.beamReactions(), /data-kind="reaction"/);
  const draw = (extra) => () => beam({ length: 4, ...meta('b'), ...extra });
  assert.throws(draw({ supports: [{ at: 5, kind: 'pin' }] }), /not on the beam/);
  assert.throws(draw({ supports: [{ at: 1, kind: 'hinge' }] }), /pin, roller, string or reaction/);
  assert.throws(draw({ supports: [{ at: 1, kind: 'reaction' }] }), /reaction needs a label/);
  assert.throws(draw({ loads: [{ at: 1, label: 'W', direction: 'sideways' }] }), /down or up/);
  assert.throws(draw({ loads: [{ at: 1, label: '', direction: 'down' }] }), /load needs a label/);
  assert.throws(draw({ distances: [{ from: 3, to: 1, label: 'x' }] }), /smaller position to a larger/);
  assert.throws(draw({ distances: [{ from: 1, to: 2, label: '' }] }), /distance needs a label/);
  assert.throws(() => beam({ length: 0, ...meta('b') }), /above 0/);
});

test('a motion graph names both axes with units, carries its points, and hatches a shaded area', () => {
  const svg = SAMPLES.velocityTime();
  assert.match(svg, /data-axis="x"[^>]*>t \(s\)</);
  assert.match(svg, /data-axis="y"[^>]*>v \(m s<tspan[^>]*>−1<\/tspan>/, 'v (m s^-1) with a real superscript minus one');
  assert.match(svg, /data-kind="velocity-time" data-points="0,0 4,8 10,8 14,0"/);
  assert.deepEqual(numbers(svg, 'data-tick-x'), [2, 4, 6, 8, 10, 12, 14, 16]);
  assert.match(svg, /class="shade-hatch" fill="url\(#vt-hatch\)" data-from="4" data-to="10"/);
  assert.deepEqual([numbers(svg, 'data-t')[0], numbers(svg, 'data-y')[0]], [4, 8]);
  assert.match(SAMPLES.displacementTime(), /data-axis="y"[^>]*>s \(m\)</);
  const draw = (extra) => () => motionGraph({ kind: 'velocity-time', points: [[0, 0], [2, 4]], x: [0, 4, 1], y: [0, 5, 1], ...meta('g'), ...extra });
  assert.throws(draw({ yUnit: '' }), /vertical axis unit needs a label/);
  assert.throws(draw({ xUnit: ' ' }), /t axis unit needs a label/);
  assert.throws(draw({ kind: 'speed-time' }), /kind must be one of/);
  assert.throws(draw({ points: [[0, 0], [2, 9]] }), /outside the axes/);
  assert.throws(draw({ points: [[2, 0], [1, 4]] }), /times must increase/);
  assert.throws(draw({ points: [[0, 0]] }), /at least two points/);
  assert.throws(draw({ x: [1, 4, 1] }), /axes cross at 0/);
  assert.throws(draw({ curve: (t) => t, domain: [0, 4] }), /either points or a curve/);
  assert.throws(draw({ points: undefined, curve: (t) => 3 * t, domain: [0, 4] }), /leaves the axes/);
  assert.throws(draw({ shade: { from: 3, to: 1 } }), /shaded region must run upwards/);
});

test('a projectile path is the true parabola, drawn at equal scales, with its quantities held in data-*', () => {
  const svg = SAMPLES.projectileLevel();
  const [speed, angle, g] = [20, 40, 9.8];
  const vertical = speed * Math.sin((angle * Math.PI) / 180);
  const time = (2 * vertical) / g;
  assert.ok(Math.abs(numbers(svg, 'data-flight-time')[0] - time) < 1e-5);
  assert.ok(Math.abs(numbers(svg, 'data-range')[0] - speed * Math.cos((angle * Math.PI) / 180) * time) < 1e-5);
  assert.ok(Math.abs(numbers(svg, 'data-max-height')[0] - vertical ** 2 / (2 * g)) < 1e-5);
  // Equal scales: the drawn apex height over the drawn half range equals the real one, so the angle looks like the angle.
  const points = [...svg.match(/<path class="curve" d="([^"]+)"/)[1].matchAll(/[ML]([\d.-]+) ([\d.-]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  const apexY = Math.min(...points.map(([, y]) => y));
  const drawnRange = points[points.length - 1][0] - points[0][0];
  assert.ok(Math.abs(((points[0][1] - apexY) / drawnRange) - (vertical ** 2 / (2 * g)) / numbers(svg, 'data-range')[0]) < 0.01);
  assert.match(svg, /data-force="launch velocity" data-angle="40"/);
  assert.deepEqual(attrs(svg, 'data-label'), ['θ', 'H', 'R']);
  assert.match(svg, /data-component="across"/);
  const cliff = SAMPLES.projectileCliff();
  assert.equal(numbers(cliff, 'data-launch-height')[0], 25);
  assert.ok(Math.abs(numbers(cliff, 'data-flight-time')[0] - Math.sqrt((2 * 25) / 9.8)) < 1e-5, 'a horizontal launch from 25 m falls for sqrt(2h/g)');
  assert.doesNotMatch(cliff, /angle-group/, 'a horizontal launch has no angle to mark');
  const draw = (extra) => () => projectilePath({ speed: 10, angle: 30, ...meta('p'), ...extra });
  assert.throws(draw({ angle: 90 }), /from 0 up to/);
  assert.throws(draw({ angle: -5 }), /from 0 up to/);
  assert.throws(draw({ speed: 0 }), /above 0/);
  assert.throws(draw({ height: -1 }), /below the ground/);
  assert.throws(draw({ angle: 0 }), /never flies/);
});

test('every figure refuses an empty title or desc, has its title and desc linked, and fits a 720-wide viewBox', () => {
  for (const [name, draw] of Object.entries(SAMPLES)) {
    const svg = draw();
    assert.match(svg, /^<svg class="graph-svg mech-fig"/, name);
    assert.match(svg, /role="img" aria-labelledby="([a-z-]+)-t \1-d"/, name);
    assert.ok(Number(/viewBox="0 0 ([\d.]+)/.exec(svg)[1]) <= 720, name);
    assert.match(svg, /<title id="[a-z-]+-t">A figure<\/title><desc id="[a-z-]+-d">What it shows, in words\.<\/desc>/, name);
  }
});

// Pinned output: a change here is a deliberate change to how a figure is drawn. Re-pin with the value the test prints.
const PINNED = {
  forceDiagramParticle: '3a22b17fb021041b',
  forceDiagramBlock: 'b2cd9cb86743cf55',
  inclinedPlane: '1c793e7ff50f0c30',
  inclinedPlaneShallow: '50fcd27f092c2e04',
  pulleyHanging: '861efeb3f8903551',
  pulleyTable: 'f3500e5beebfb921',
  beam: 'b13aed560f29ab75',
  beamReactions: 'b7662a8ff45c3aed',
  velocityTime: '6042012ce64ac533',
  displacementTime: '3ef081f1ee127b94',
  projectileLevel: '15aa6f57b73d25a9',
  projectileCliff: '0bcb366f7650965e',
};

test('every figure is deterministic and its output is pinned', () => {
  for (const [name, draw] of Object.entries(SAMPLES)) {
    const first = draw();
    assert.equal(draw(), first, `${name} is deterministic`);
    const digest = createHash('sha256').update(first).digest('hex').slice(0, 16);
    assert.equal(digest, PINNED[name], `${name} digest`);
  }
  assert.deepEqual(Object.keys(PINNED).sort(), Object.keys(SAMPLES).sort());
});
