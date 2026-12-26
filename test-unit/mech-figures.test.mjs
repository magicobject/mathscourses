// The Mechanics figure library (docs/alevel-mechanics-plan.md, section 8, the diagram standard): every figure is drawn
// from its data, carries the data in data-* attributes, refuses bad data and an empty title or desc, and is
// deterministic (its output is pinned below, so a change to a figure's drawing is a deliberate one).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { forceDiagram, inclinedPlane, pulleySystem, beam, motionGraph, motionLine, projectilePath } from '../src/book/mech/figure-lib.mjs';
import { SAMPLES } from '../test/support/mech-figure-samples.mjs';

const meta = (id) => ({ id, title: 'A figure', desc: 'What it shows, in words.' });
const attrs = (svg, name) => [...svg.matchAll(new RegExp(`${name}="([^"]*)"`, 'g'))].map((m) => m[1]);
const numbers = (svg, name) => attrs(svg, name).map(Number);
const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'css', 'book-mech.css'), 'utf8');

/** The first arrow drawn for the force with this label: its start (the shaft's first end) and tip (the head's first point). */
function arrowOf(svg, forceLabel) {
  const group = new RegExp(`<g class="(?:force|motion)-arrow-group" data-force="${forceLabel}"[^>]*><line class="(?:force|motion)-arrow" x1="([\\d.-]+)" y1="([\\d.-]+)" x2="([\\d.-]+)" y2="([\\d.-]+)"/><polygon class="arrowhead (?:force|motion)-head" points="([\\d.-]+),([\\d.-]+)`).exec(svg);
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
  assert.equal([...hanging.matchAll(/data-kind="acceleration"/g)].length, 2, 'both accelerations are the acceleration kind');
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
  assert.throws(draw({ angle: 90 }), /below 90 degrees/);
  assert.throws(draw({ angle: -90, height: 5 }), /above -90/);
  assert.throws(draw({ angle: -5 }), /thrown below the horizontal needs a launch height/);
  assert.throws(draw({ speed: 0 }), /above 0/);
  assert.throws(draw({ height: -1 }), /below the ground/);
  assert.throws(draw({ angle: 0 }), /never flies/);
});

test('a projectile picture is cropped to what it draws, and its launch arrow and labels keep clear of the path', () => {
  const level = projectilePath({ speed: 18, angle: 40, labels: { speed: '18 m s^-1', angle: '40\u00b0', range: 'X' }, ...meta('p-clear') });
  const [, viewTop, viewHeight] = /viewBox="0 ([\d.]+) 720 ([\d.]+)"/.exec(level);
  assert.ok(Number(viewTop) > 150, `the empty sky above the path is cropped (the picture starts at ${viewTop})`);
  assert.ok(Number(viewHeight) < 260, `and the picture is short (${viewHeight} tall)`);
  const [startX, startY] = [110, 400];
  const arrow = /<line class="motion-arrow velocity-arrow" x1="([\d.]+)" y1="([\d.]+)"/.exec(level);
  assert.ok(Math.hypot(Number(arrow[1]) - startX, Number(arrow[2]) - startY) > 15, 'the launch arrow is drawn beside the path, not on it');
  const speedLabel = /<text class="svg-t alt halo" x="([\d.]+)" y="([\d.]+)" text-anchor="(\w+)">18/.exec(level);
  assert.ok(speedLabel, 'the speed label has a halo');
  assert.equal(speedLabel[3], 'end', 'and is drawn to the left of the arrow tip, away from the path that curves to the right');
  const cliff = projectilePath({ speed: 12, angle: 30, height: 20, labels: { height: '20 m' }, ...meta('p-cliff') });
  const cliffLeft = Number(/<rect class="cliff" x="([\d.]+)"/.exec(cliff)[1]);
  const heightLabelX = Number(/data-label="20 m"><line[^>]*\/><text class="svg-t small halo" x="([\d.]+)"/.exec(cliff)[1]);
  assert.ok(heightLabelX < cliffLeft, 'the cliff height label is left of the cliff, so it never crosses its edge');
});

test('a surface is drawn touching the block, hatched on the far side, below or above, and only when asked for', () => {
  const below = SAMPLES.forceDiagramSurface();
  assert.match(below, /data-surface="below"/);
  const ground = /<g class="surface" data-surface="below"><line class="ground" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/.exec(below);
  assert.equal(Number(ground[2]), 230 + 28, 'the ground line is level with the block\'s lower edge');
  assert.ok([...below.matchAll(/<line class="ground-hatch" [^>]*y1="([\d.]+)"/g)].every((m) => Number(m[1]) > 258), 'the hatching is under the ground');
  const above = SAMPLES.forceDiagramCeiling();
  assert.equal(Number(/data-surface="above"><line class="ground" [^>]*y1="([\d.]+)"/.exec(above)[1]), 230 - 28, 'the ceiling is level with the block\'s upper edge');
  assert.ok([...above.matchAll(/<line class="ground-hatch" [^>]*y1="([\d.]+)"/g)].every((m) => Number(m[1]) < 202), 'the hatching is over the ceiling');
  assert.doesNotMatch(SAMPLES.forceDiagramBlock(), /surface/, 'no surface unless asked for');
  const particle = forceDiagram({ forces: [{ label: 'W', angle: 270 }], surface: 'below', bodyLabel: 'P', ...meta('fd-ps') });
  assert.match(particle, /<line class="ground" [^>]*y1="241"/, 'a particle rests on the ground with its lowest point on the line');
  assert.throws(() => forceDiagram({ forces: [{ label: 'W', angle: 270 }], surface: 'side', ...meta('x') }), /"below" or "above"/);
});

test('a right-angle square is drawn where a force meets the surface, and only for a force perpendicular to it', () => {
  const svg = SAMPLES.forceDiagramSurface();
  const [square] = [...svg.matchAll(/<polyline class="angle-mark right-angle-mark" data-right-angle="R" points="([\d.-]+),([\d.-]+) ([\d.-]+),([\d.-]+) ([\d.-]+),([\d.-]+)"/g)].map((m) => m.slice(1).map(Number));
  assert.ok(square, 'R has a right-angle mark');
  assert.equal(square[1], 258, 'one arm lies along the ground, at the foot of the perpendicular');
  assert.equal(square[5], 244, 'the other arm runs up the force\'s line, into the block');
  assert.equal(square[0], 374, 'the foot is under the force\'s line (the centre, 360)');
  const slope = SAMPLES.inclinedPlaneRightAngle();
  assert.match(slope, /data-right-angle="R"/);
  const [aX, aY, cornerX, cornerY, bX, bY] = /data-right-angle="R" points="([\d.-]+),([\d.-]+) ([\d.-]+),([\d.-]+) ([\d.-]+),([\d.-]+)"/.exec(slope).slice(1).map(Number);
  const dot = (aX - cornerX) * (bX - cornerX) + (aY - cornerY) * (bY - cornerY);
  assert.ok(Math.abs(dot) < 0.5, 'the two arms of the square are at right angles');
  assert.equal(attrs(SAMPLES.inclinedPlane(), 'data-right-angle').length, 0, 'no mark unless asked for');
  const draw = (extra, surface = 'below') => () => forceDiagram({ body: 'block', surface, forces: [{ label: 'R', angle: 90, ...extra }], ...meta('x') });
  assert.throws(draw({ rightAngle: true }, null), /no surface/);
  assert.throws(draw({ rightAngle: true, angle: 45 }), /not perpendicular/);
  assert.throws(() => inclinedPlane({ angle: 30, forces: [{ label: 'W', angle: 270, rightAngle: true }], ...meta('x') }), /not perpendicular/);
});

test('forces that share a line are offset sideways so each is seen and labelled', () => {
  const shared = SAMPLES.forceDiagramSharedLine();
  const starts = ['R', 'T', 'a'].map((name) => arrowOf(shared, name).startX);
  assert.deepEqual([...starts].sort((a, b) => a - b).map((x) => Math.round(x - 360)), [-38, 0, 38], 'three arrows up, spread evenly about the centre');
  assert.equal(new Set(starts).size, 3);
  assert.ok(Math.abs(arrowOf(shared, '4g').startX - 360) < 0.01, 'the lone weight is not moved');
  assert.deepEqual(attrs(shared, 'data-offset'), ['-38', '38'], 'an arrow that has moved says by how much; the middle one has not moved');
  const explicit = SAMPLES.forceDiagramOffsets();
  assert.equal(arrowOf(explicit, 'T').startX, 384, 'a negative offset moves an upward arrow to the right (positive is to the left of its direction)');
  assert.equal(arrowOf(explicit, 'N').startX, 336);
  assert.equal(arrowOf(explicit, 'T').startY, 230 - 28, 'an offset arrow still starts on the block\'s outline');
  assert.doesNotMatch(SAMPLES.forceDiagramBlock(), /data-offset/);
  assert.match(SAMPLES.inclinedPlaneRightAngle(), /data-force="a"[^>]*data-offset="/, 'a dashed acceleration is moved off a force along the slope');
  const draw = (extra) => () => forceDiagram({ body: 'block', forces: [{ label: 'T', angle: 90, ...extra }], ...meta('x') });
  assert.throws(draw({ offset: 60 }), /off the body/);
  assert.throws(draw({ offset: 'left' }), /offset of T must be a number/);
  assert.throws(() => forceDiagram({ forces: [{ label: 'T', angle: 90, offset: 5 }], ...meta('x') }), /off the body/, 'a dot is too small to offset an arrow');
  assert.throws(() => forceDiagram({ body: 'block', spreadParallel: true, forces: ['A', 'B', 'C', 'D'].map((name) => ({ label: name, angle: 90 })), ...meta('x') }), /no room to spread 4 arrows/);
});

test('a motion line is drawn to scale with an origin, a positive-direction arrow, marked positions and bodies with arrows', () => {
  const svg = SAMPLES.motionLineCatchUp();
  assert.match(svg, /data-figure="motionLine" data-range="0,60"/);
  assert.match(svg, /<text class="svg-t alt" data-axis="x"[^>]*>x \(m\)</, 'the track is named with its unit');
  assert.match(svg, /data-positive="right"/);
  assert.match(svg, /<g class="mark-origin" data-at="0">[^]*?>O</);
  assert.deepEqual(attrs(svg, 'data-at'), ['0', '30', '60', '0', '30'], 'the origin, two marked positions, then each body');
  assert.deepEqual(attrs(svg, 'data-body'), ['A', 'B']);
  assert.deepEqual(attrs(svg, 'data-force'), ['8 m s^-1', '5 m s^-1', 'a']);
  assert.deepEqual(attrs(svg, 'data-kind'), ['velocity', 'velocity', 'acceleration'], 'a velocity is dashed and an acceleration dotted with a double head');
  const centres = [...svg.matchAll(/<circle class="body-particle" cx="([\d.]+)"/g)].map((m) => Number(m[1]));
  const ticks = [...svg.matchAll(/<g class="mark-(?:origin|position)" data-at="([\d.]+)"[^>]*><line class="tick" x1="([\d.]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
  const scale = (ticks[2][1] - ticks[0][1]) / 60;
  assert.ok(Math.abs((centres[1] - centres[0]) - 30 * scale) < 0.01, 'bodies are placed to the same scale as the ticks');
  assert.ok(Math.abs(centres[0] - ticks[0][1]) < 0.01, 'a body at 0 is over the origin');
  assert.match(SAMPLES.motionLineOneBody(), /data-range="-10,40"/);
  const draw = (extra) => () => motionLine({ range: [0, 10], ...meta('m'), ...extra });
  assert.throws(draw({ range: [1, 10] }), /include 0/);
  assert.throws(draw({ range: 5 }), /range as \[min, max\]/);
  assert.throws(draw({ positions: [{ at: 12, label: 'x' }] }), /off the track/);
  assert.throws(draw({ positions: [{ at: 0, label: 'x' }] }), /marked twice/);
  assert.throws(draw({ positions: [{ at: 3, label: '' }] }), /position needs a label/);
  assert.throws(draw({ bodies: [{ label: 'A', at: 1 }, { label: 'A', at: 2 }] }), /both labelled "A"/);
  assert.throws(draw({ bodies: [{ label: 'A', at: 1, velocity: { label: 'v', direction: 'up' } }] }), /points right or left/);
  assert.throws(draw({ bodies: [{ label: 'A', at: 0, velocity: { label: 'v', direction: 'left' } }] }), /run off the picture/);
  assert.throws(draw({ axisLabel: '' }), /track needs a label/);
  assert.throws(draw({ title: '' }), /title must not be empty/);
});

test('a motion graph can carry a second line: solid and dashed, each named at its end, both inside the axes', () => {
  const svg = SAMPLES.velocityTimeTwoLines();
  const lines = svg.match(/<polyline class="curve[^"]*"[^>]*>/g);
  assert.equal(lines.length, 2);
  assert.match(lines[0], /^<polyline class="curve" data-kind="velocity-time" data-points="0,0 6,12 12,12"/);
  assert.match(lines[1], /^<polyline class="curve curve-b" data-kind="velocity-time" data-line="second" data-points="0,4 12,4"/);
  assert.match(css + readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'css', 'book-alevel.css'), 'utf8'), /\.curve-b\{[^}]*stroke-dasharray/, 'the second line is dashed in CSS, not only coloured differently');
  assert.deepEqual(attrs(svg, 'data-line-label'), ['A', 'B']);
  const curves = SAMPLES.displacementTimeTwoCurves();
  assert.equal(curves.match(/<polyline class="curve[^"]*"/g).length, 2);
  assert.doesNotMatch(SAMPLES.velocityTime(), /data-line|curve-b/, 'one line is drawn as before');
  const draw = (extra) => () => motionGraph({ kind: 'velocity-time', points: [[0, 0], [2, 4]], lineLabel: 'A', x: [0, 4, 1], y: [0, 5, 1], second: { points: [[0, 1], [3, 2]], label: 'B' }, ...meta('g'), ...extra });
  assert.doesNotThrow(draw({}));
  assert.throws(draw({ second: { points: [[0, 1], [3, 9]], label: 'B' } }), /second line\): the point \(3, 9\) is outside the axes/);
  assert.throws(draw({ second: { points: [[0, 1], [3, 2]], label: '' } }), /second line needs a label/);
  assert.throws(draw({ lineLabel: '' }), /first line.*needs a label/);
  assert.throws(draw({ lineLabel: 'B' }), /both lines are labelled "B"/);
  assert.throws(draw({ second: { label: 'B' } }), /second line\): give either points or a curve/);
});

test('pulley arrows can be given a length, drawn in proportion to a value, or drawn at one neutral length for an unknown', () => {
  const length = (svg, name, section) => {
    const group = svg.slice(svg.indexOf(`data-particle="${section}"`));
    const [x0, y0, x1, y1] = new RegExp(`data-force="${name}"[^>]*><line class="force-arrow" x1="([\\d.-]+)" y1="([\\d.-]+)" x2="([\\d.-]+)" y2="([\\d.-]+)"`).exec(group).slice(1).map(Number);
    return Math.hypot(x1 - x0, y1 - y0) + 20; // plus the head
  };
  const equal = SAMPLES.pulleyHanging();
  assert.equal(length(equal, '3g', 'left'), length(equal, '5g', 'right'), 'without options every arrow is as long as the next, as always');
  const scaled = SAMPLES.pulleyProportional();
  const [light, heavy] = [length(scaled, '3g', 'left'), length(scaled, '5g', 'right')];
  assert.ok(Math.abs(light / heavy - 29.4 / 49) < 0.01, `the weights are in the ratio of their values (${light} to ${heavy})`);
  assert.ok(Math.abs(heavy - 1.2 * 110) < 0.5, 'the largest force is drawn at 1.2 times the base length');
  const unknowns = [length(scaled, 'T', 'left'), length(scaled, 'T', 'right')];
  assert.equal(unknowns[0], unknowns[1], 'every unknown is drawn at the same length, so its length tells nothing');
  assert.ok(Math.abs(unknowns[0] - 0.8 * 110) < 0.5, 'the neutral length');
  assert.deepEqual(attrs(scaled, 'data-unknown'), ['true', 'true']);
  assert.doesNotMatch(equal, /data-unknown/);
  const draw = (left, extra = {}) => () => pulleySystem({ left: { label: 'A', forces: left }, right: { label: 'B' }, ...meta('p'), ...extra });
  const own = pulleySystem({ left: { label: 'A', forces: [{ label: 'T', direction: 'up', length: 1.2 }, { label: 'W', direction: 'down', length: 0.5 }] }, right: { label: 'B' }, ...meta('p') });
  assert.ok(length(own, 'T', 'left') > 2 * length(own, 'W', 'left') - 20, 'a force given its own length is drawn at it');
  assert.throws(draw([{ label: 'T', direction: 'up', length: 3 }]), /between 0.5 and 1.4/);
  assert.throws(draw([{ label: 'T', direction: 'up', unknown: true, length: 1 }]), /unknown, so it has no length or value/);
  assert.throws(draw([{ label: 'T', direction: 'up' }], { proportional: true }), /needs a value above 0/);
  assert.throws(draw([{ label: 'T', direction: 'up', value: 100 }, { label: 'W', direction: 'down', value: 1 }], { proportional: true }), /too small/);
  const unknownDiagram = SAMPLES.forceDiagramUnknown();
  const lengths = ['R', 'P'].map((name) => { const a = arrowOf(unknownDiagram, name); return Math.hypot(a.tipX - a.startX, a.tipY - a.startY); });
  assert.ok(Math.abs(lengths[0] - 0.8 * 110) < 0.5 && Math.abs(lengths[1] - 0.8 * 110) < 0.5, 'a force diagram draws an unknown at the neutral length too');
  assert.throws(() => forceDiagram({ forces: [{ label: 'R', angle: 90, unknown: true, length: 1 }], ...meta('x') }), /unknown, so it has no length/);
});

test('a velocity, an acceleration and a force are three different line styles, with a key naming them', () => {
  const svg = SAMPLES.forceDiagramMotionKinds();
  assert.match(svg, /<g class="motion-arrow-group" data-force="v"[^>]*data-kind="velocity"[^>]*><line class="motion-arrow velocity-arrow"[^>]*\/><polygon class="arrowhead motion-head"[^>]*\/><\/g>/, 'a velocity is dashed with one head');
  const acceleration = /<g class="motion-arrow-group" data-force="a"[^>]*data-kind="acceleration"[^>]*><line class="motion-arrow acceleration-arrow"[^>]*\/>((?:<polygon[^>]*\/>)+)<\/g>/.exec(svg);
  assert.equal(acceleration[1].match(/<polygon/g).length, 2, 'an acceleration has a double head');
  assert.match(css, /\.acceleration-arrow\{[^}]*stroke-dasharray:2 8/, 'and is dotted');
  assert.match(css, /\.motion-arrow\{[^}]*stroke-dasharray:12 7/, 'where a velocity is dashed');
  assert.match(svg, /<g class="force-arrow-group" data-force="P"[^>]*><line class="force-arrow"[^>]*\/><polygon class="arrowhead force-head"[^>]*\/><\/g>/, 'and a force is solid');
  assert.deepEqual(attrs(svg, 'data-key'), ['force', 'velocity', 'acceleration'], 'the key lists each kind drawn, in a fixed order');
  assert.ok([...svg.matchAll(/<text class="svg-t small" x="[\d.]+" y="[\d.]+" text-anchor="start">(force|velocity|acceleration)</g)].length === 3, 'with its name');
  assert.doesNotMatch(SAMPLES.forceDiagramSurface(), /class="key"/, 'no key unless asked for');
  const line = SAMPLES.motionLineKey();
  assert.deepEqual(attrs(line, 'data-kind'), ['velocity', 'acceleration']);
  assert.deepEqual(attrs(line, 'data-key'), ['velocity', 'acceleration']);
  assert.throws(() => forceDiagram({ forces: [{ label: 'v', angle: 0, kind: 'speed' }], ...meta('x') }), /neither "force" nor "motion"/);
});

test('a motion graph can keep its line off the numbers, hide what a worked example should not show, split a shaded area and mark with a cross', () => {
  const aids = SAMPLES.velocityTimeReadingAids();
  const plain = SAMPLES.velocityTime();
  const index = (svg, text) => svg.indexOf(text);
  assert.ok(index(aids, 'data-tick-x="2"') > index(aids, '<polyline class="curve"'), 'with a halo the numbers are drawn after the line, so it cannot strike through them');
  assert.ok(index(plain, 'data-tick-x="2"') < index(plain, '<polyline class="curve"'), 'and without it they are drawn before, as always');
  assert.match(aids, /class="svg-t small halo" data-tick-x="2"/);
  assert.match(css, /\.svg-t\.halo\{[^}]*paint-order:stroke/);
  assert.deepEqual(numbers(aids, 'data-tick-y'), [2, 4, 6, 10], 'the hidden tick number is not in the figure at all');
  assert.equal([...aids.matchAll(/<line class="tick"/g)].length, [...plain.matchAll(/<line class="tick"/g)].length, 'but its tick is');
  assert.doesNotMatch(aids, /hidden/, 'a hidden mark leaves no trace');
  assert.match(aids, /<line class="shade-split" data-t="4"/, 'the shaded area is split at t = 4');
  assert.doesNotMatch(aids, /<circle class="pt"/, 'a cross is not a plotted point');
  assert.match(aids, /<path class="mark-cross" data-label-at="4,8"/);
  assert.doesNotMatch(aids, /data-t="4" data-y/);
  assert.doesNotMatch(plain, /halo|shade-split|mark-cross/);
  const draw = (extra) => () => motionGraph({ kind: 'velocity-time', points: [[0, 0], [4, 8], [10, 8]], x: [0, 12, 2], y: [0, 10, 2], shade: { from: 0, to: 10 }, ...meta('g'), ...extra });
  assert.throws(draw({ shade: { from: 0, to: 10, split: 12 } }), /split \(12\) must lie inside/);
  assert.throws(draw({ shade: { from: 0, to: 10, split: 0 } }), /split \(0\) must lie inside/);
  assert.doesNotThrow(draw({ shade: { from: 0, to: 10, split: [4, 6] } }));
  assert.throws(draw({ marks: [{ t: 4, y: 8, style: 'star' }] }), /point, cross or none/);
  assert.doesNotMatch(draw({ marks: [{ t: 4, y: 8, label: 'A', style: 'none' }] })(), /<circle class="pt"|mark-cross/);
});

test('a pulley system draws an acceleration dotted with a double head, as a force diagram does, and clear of every force', () => {
  const svg = SAMPLES.pulleyTableAcceleration();
  const accelerations = svg.match(/<g class="motion-arrow-group" data-force="a"[^>]*data-kind="acceleration"[^>]*>(?:(?!<\/g>).)*<\/g>/g);
  assert.equal(accelerations.length, 2);
  for (const group of accelerations) {
    assert.match(group, /<line class="motion-arrow acceleration-arrow"/);
    assert.equal(group.match(/<polygon/g).length, 2, 'a double head');
  }
  assert.doesNotMatch(svg, /data-kind="motion"/, 'no pulley arrow is still the plain dashed kind');
  // The table block's acceleration runs sideways above it; the upward R must stay clear of it by 16 or more.
  const table = svg.slice(svg.indexOf('data-particle="onTable"'), svg.indexOf('data-particle="hanging"'));
  const R = arrowOf(table, 'R');
  const [accelerationStart] = [...table.matchAll(/<g class="motion-arrow-group" data-force="a"[^>]*><line class="motion-arrow acceleration-arrow" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)"/g)].map((m) => m.slice(1).map(Number));
  const [startX, accelerationY, baseX] = accelerationStart;
  const [left, right] = [Math.min(startX, baseX), Math.max(startX, baseX)];
  assert.ok(R.tipY < accelerationY, 'R rises past the height of the acceleration arrow, so the two could meet');
  assert.ok(R.startX <= left - 16 || R.startX >= right + 16, `R at x = ${R.startX} is clear of the acceleration arrow (${left} to ${right})`);
  const noForce = pulleySystem({ variant: 'table', onTable: { label: 'A', acceleration: { label: 'a', direction: 'right' } }, hanging: { label: 'B' }, ...meta('p') });
  assert.match(noForce, /data-force="a"/, 'a particle with no forces still gets its acceleration');
});

test('a pulley figure grows taller when a downward arrow is long, so its label stays inside the picture', () => {
  const tableWith = (hangingWeightLength) => pulleySystem({
    variant: 'table', onTable: { label: 'A', forces: [{ label: 'T', direction: 'right' }] },
    hanging: { label: 'B', forces: [{ label: 'T', direction: 'up' }, { label: 'W', direction: 'down', length: hangingWeightLength }] }, ...meta('p'),
  });
  const heightOf = (svg) => Number(/viewBox="0 0 720 ([\d.]+)"/.exec(svg)[1]);
  const labelBaseline = (svg) => Number(/<text class="svg-t " x="[\d.]+" y="([\d.]+)" text-anchor="\w+">W<\/text>/.exec(svg)[1]);
  assert.equal(heightOf(SAMPLES.pulleyTable()), 500, 'a figure whose arrows fit keeps its height');
  assert.equal(heightOf(tableWith(0.7)), 500);
  const long = tableWith(1);
  assert.ok(heightOf(long) > 500, 'the picture grows');
  assert.ok(labelBaseline(long) + 8 <= heightOf(long), `the label of W at length 1 (baseline ${labelBaseline(long)}) is inside a picture ${heightOf(long)} tall`);
  const tallest = tableWith(1.4);
  assert.ok(labelBaseline(tallest) + 8 <= heightOf(tallest), 'and at the longest length');
  const hangingLong = pulleySystem({ left: { label: 'A', forces: [{ label: 'W', direction: 'down', length: 1.4 }] }, right: { label: 'B' }, leftDrop: 1, ...meta('p') });
  assert.ok(labelBaseline(hangingLong) + 8 <= heightOf(hangingLong), 'the same for a hanging pair');
});

test('an inclined plane can label its angle with a letter or a question mark, and name its block, and still says what it always did', () => {
  assert.match(SAMPLES.inclinedPlane(), /data-label="35°"/, 'by default the angle is its size in degrees');
  assert.doesNotMatch(SAMPLES.inclinedPlane(), /<text[^>]*>[^<]*kg|data-label=""/, 'and the block has no name');
  const letter = SAMPLES.inclinedPlaneLabelled();
  assert.match(letter, /data-label="θ"/);
  assert.match(letter, /<text class="svg-t small"[^>]*>θ<\/text>/, 'the letter is written at the angle mark');
  assert.doesNotMatch(letter, /40°/, 'the degrees are not printed');
  assert.match(letter, /data-angle="40"/, 'but the slope is still drawn at 40 degrees');
  assert.match(letter, /<g transform="rotate\([\d.-]+ [\d.]+ [\d.]+\)"><rect class="body-block"[^>]*\/><text class="svg-t small"[^>]*>5 kg<\/text>/, 'the block carries its label, turned with the block');
  const unknown = SAMPLES.inclinedPlaneUnknownAngle();
  assert.match(unknown, /data-label="\?"/);
  assert.doesNotMatch(unknown, /25°/, 'an unknown angle shows no number');
  assert.match(unknown, />A<\/text><\/g>/, 'a block named A');
  assert.throws(() => inclinedPlane({ angle: 30, angleLabel: ' ', forces: [{ label: 'W', angle: 270 }], ...meta('i') }), /angle needs a label/);
});

test('when a slope\'s weight arrow is shortened at the ground, every arrow shrinks with it, so R and the parts stay in proportion to W', () => {
  const drawnLength = (svg, name) => { const a = arrowOf(svg, name); return Math.hypot(a.tipX - a.startX, a.tipY - a.startY); };
  for (let angle = 10; angle <= 65; angle += 5) {
    const radiansOf = (angle * Math.PI) / 180;
    const forces = [
      { label: 'W', angle: 270, length: 1.4 },
      { label: 'R', angle: 90, frame: 'slope', length: Number((1.4 * Math.cos(radiansOf)).toFixed(3)) },
      { label: 'W cos', angle: 270 + angle, kind: 'motion', length: Number((1.4 * Math.cos(radiansOf)).toFixed(3)) },
    ];
    const svg = inclinedPlane({ angle, forces, ...meta('prop') });
    const [whole, reaction, part] = ['W', 'R', 'W cos'].map((name) => drawnLength(svg, name));
    assert.ok(reaction <= whole + 0.01, `at ${angle} degrees R (${reaction}) is no longer than W (${whole})`);
    assert.ok(part <= whole + 0.01, `at ${angle} degrees a part (${part}) is no longer than W (${whole})`);
    assert.ok(Math.abs(reaction / whole - Math.cos(radiansOf)) < 0.01, `at ${angle} degrees R is W cos(theta) as drawn`);
    assert.ok(Math.abs(part / whole - Math.cos(radiansOf)) < 0.01, `and so is the part`);
    assert.ok(arrowOf(svg, 'W').tipY <= 440 - 14 + 0.5, 'W still stops above the ground');
  }
  const steep = SAMPLES.inclinedPlaneSteep();
  assert.ok(arrowOf(steep, 'R').tipX > 40, 'on a steep slope a long R and its label stay inside the picture');
  assert.equal(Number(/<polyline class="angle-mark" data-corner="right" points="([\d.]+)/.exec(steep)[1]) > 100, true, 'the steep slope is drawn further right');
});

test('an inclined plane can mark the angle between a force and the slope', () => {
  const svg = SAMPLES.inclinedPlaneMarked();
  const groups = svg.match(/<g class="angle-group" data-from="([\d.-]+)" data-to="([\d.-]+)" data-label="([^"]*)"/g);
  assert.deepEqual(groups.map((g) => /data-from="([\d.-]+)" data-to="([\d.-]+)" data-label="([^"]*)"/.exec(g).slice(1)), [['0', '30', '30°'], ['30', '60', 'φ']], 'the foot of the slope, then phi from the slope (30) to the rope (60 on the page)');
  assert.equal(Number(svg.match(/data-force="T" data-angle="([\d.]+)"/)[1]), 60);
  assert.deepEqual(attrs(SAMPLES.inclinedPlane(), 'data-from'), ['0'], 'no extra arc unless asked for');
  const onPage = inclinedPlane({ angle: 30, forces: [{ label: 'P', angle: 0 }], marks: [{ from: 0, to: 30, label: 'x', frame: 'page' }], ...meta('m') });
  assert.deepEqual(attrs(onPage, 'data-from'), ['0', '0']);
  assert.throws(() => inclinedPlane({ angle: 30, forces: [{ label: 'P', angle: 0 }], marks: [{ from: 'a', to: 3 }], ...meta('m') }), /from must be a number/);
});

test('a projectile can have a wall, a downward launch, a dashed launch velocity and no derived data', () => {
  const wall = SAMPLES.projectileWall();
  assert.match(wall, /<g class="wall-group" data-wall-x="14" data-wall-height="3" data-label="post"><rect class="cliff wall"/);
  assert.match(wall, />post<\/text><\/g>/);
  const [scale] = [(() => { const rect = /<rect class="cliff wall" x="([\d.]+)" y="([\d.]+)" width="14" height="([\d.]+)"/.exec(wall); return Number(rect[3]) / 3; })()];
  const landX = Number(/data-landing="true" cx="([\d.]+)"/.exec(wall)[1]);
  assert.ok(Math.abs((landX - 110) / scale - numbers(wall, 'data-range')[0]) < 0.5, 'the wall is drawn at the same scale as the path');
  assert.doesNotMatch(SAMPLES.projectileLevel(), /wall/);
  assert.throws(() => projectilePath({ speed: 10, angle: 30, walls: [{ x: 500, height: 2 }], ...meta('p') }), /not between the launch point and the landing point/);
  assert.throws(() => projectilePath({ speed: 10, angle: 30, walls: [{ x: 3, height: 0 }], ...meta('p') }), /taller than 0/);
  const below = SAMPLES.projectileBelow();
  assert.match(below, /data-angle="-25"/);
  const drop = Math.sqrt(15 ** 2 * Math.sin((25 * Math.PI) / 180) ** 2 + 2 * 9.8 * 30);
  assert.ok(Math.abs(numbers(below, 'data-flight-time')[0] - (drop - 15 * Math.sin((25 * Math.PI) / 180)) / 9.8) < 1e-4, 'thrown down, it lands sooner than one dropped');
  assert.equal(numbers(below, 'data-max-height')[0], 30, 'the highest point is the launch point');
  assert.match(below, /data-from="0" data-to="-25"/, 'the angle below the horizontal is marked');
  const arrow = /<g class="motion-arrow-group" data-force="launch velocity" data-angle="-25"[^>]*><line class="motion-arrow velocity-arrow"/;
  assert.match(below, arrow, 'the launch velocity is a dashed velocity arrow');
  assert.match(SAMPLES.projectileLevel(), /data-force="launch velocity" data-angle="40" data-kind="velocity"|<g class="motion-arrow-group" data-force="launch velocity"/);
  assert.doesNotMatch(SAMPLES.projectileLevel(), /force-arrow-group" data-force="launch velocity"/);
  const hidden = SAMPLES.projectileHidden();
  assert.doesNotMatch(hidden, /data-(flight-time|range|max-height|launch-height)/);
  assert.match(hidden, /data-speed="20" data-angle="30" data-g="9.8"/, 'the given values stay');
  assert.match(SAMPLES.projectileLevel(), /data-flight-time/, 'and without the option they are there');
});

test('every figure refuses an empty title or desc, has its title and desc linked, and fits a 720-wide viewBox', () => {
  for (const [name, draw] of Object.entries(SAMPLES)) {
    const svg = draw();
    assert.match(svg, /^<svg class="graph-svg mech-fig"/, name);
    assert.match(svg, /role="img" aria-labelledby="([a-z-]+)-t \1-d"/, name);
    assert.ok(Number(/viewBox="0 [\d.]+ ([\d.]+)/.exec(svg)[1]) <= 720, name);
    assert.match(svg, /<title id="[a-z-]+-t">A figure<\/title><desc id="[a-z-]+-d">What it shows, in words\.<\/desc>/, name);
  }
});

// Pinned output: a change here is a deliberate change to how a figure is drawn. Re-pin with the value the test prints.
const PINNED = {
  forceDiagramParticle: '3a22b17fb021041b',
  forceDiagramBlock: 'b2cd9cb86743cf55',
  forceDiagramSurface: '74a1ed7894c5cb93',
  forceDiagramCeiling: 'f1b6d369b86ab3bd',
  forceDiagramSharedLine: 'e14b9efae52bf009',
  forceDiagramOffsets: '47713d6d569a7f0e',
  forceDiagramMotionKinds: '9fcb775cbf078d3a',
  forceDiagramUnknown: '4b8d1075f3db5c9f',
  inclinedPlane: 'a68d967f7a467542',
  inclinedPlaneShallow: 'ea3c4f1500e75cb7',
  inclinedPlaneLabelled: '9508077c6431b852',
  inclinedPlaneUnknownAngle: '1481bf6c3ceb91a1',
  inclinedPlaneSteep: '2ba7f39335e62046',
  inclinedPlaneVerySteep: 'fc7ba0bedcf27efb',
  inclinedPlaneMarked: 'c4084a07930ae99d',
  inclinedPlaneRightAngle: 'd8cba862d069dcd5',
  pulleyHanging: '2e06fd003b134368',
  pulleyTable: 'f3500e5beebfb921',
  pulleyTableAcceleration: '05fc7105ebfc12c1',
  pulleyTableLongWeight: 'ba2c282ab28375fe',
  pulleyProportional: '18c24457834e5916',
  beam: 'b13aed560f29ab75',
  beamReactions: 'b7662a8ff45c3aed',
  velocityTime: '6042012ce64ac533',
  displacementTime: '3ef081f1ee127b94',
  velocityTimeTwoLines: '3d665ae2720f8c90',
  displacementTimeTwoCurves: '7fc3ddc89ed7707d',
  motionLineOneBody: '5572cc2f165c5dff',
  motionLineCatchUp: 'c34481c416c0353b',
  velocityTimeReadingAids: '3378d658baeb85de',
  motionLineKey: '76cd0ec4084653f8',
  projectileLevel: '7b08585e4a8414e2',
  projectileWall: '0996130a2d84c10a',
  projectileBelow: 'abf9782c2a5b3f17',
  projectileHidden: '4fbfc27f8739db2d',
  projectileCliff: '54166a1c6c050836',
  bodyLineTension: '02f198b3823544b0',
  bodyLineSystem: '8f054ec595831a32',
  bodyLineTrain: '980980ab08ccec0c',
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
