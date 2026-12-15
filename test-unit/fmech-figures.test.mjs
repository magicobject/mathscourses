// The Further Mechanics figure library (docs/further-mechanics-plan.md, stage E3): it re-exports the A-level Mechanics
// figures it reuses, and what it adds is drawn from its data, carries the data in data-* attributes, refuses bad data
// and an empty title or desc, never carries a hidden value, and is deterministic (pinned).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import * as fmech from '../src/book/fmech/figure-lib.mjs';
import * as mech from '../src/book/mech/figure-lib.mjs';
import { collisionLine, energyBars, forceGraph, circleFromAbove, conicalPendulum, ENERGY_KINDS } from '../src/book/fmech/figure-lib.mjs';
import { SAMPLES } from '../test/support/fmech-figure-samples.mjs';

const meta = (id) => ({ id, title: 'A figure', desc: 'What it shows, in words.' });
const attrs = (svg, name) => [...svg.matchAll(new RegExp(`${name}="([^"]*)"`, 'g'))].map((m) => m[1]);
const ab = (after = { label: 'v' }) => [
  { label: 'A', mass: '2 kg', before: { label: 'u', direction: 'right' }, after },
  { label: 'B', mass: '1 kg', before: null, after },
];

test('the library re-exports the A-level Mechanics figures it reuses, the very same functions', () => {
  for (const name of ['forceDiagram', 'inclinedPlane', 'pulleySystem', 'beam', 'motionGraph', 'motionLine', 'projectilePath']) assert.equal(fmech[name], mech[name], name);
});

test('collisionLine draws a Before and an After row, each body with its mass, and each velocity as a dashed arrow', () => {
  const svg = SAMPLES.collisionLine();
  assert.match(svg, /data-figure="collisionLine" data-bodies="2" data-rows="before,after"/);
  assert.deepEqual(attrs(svg, 'data-mass'), ['2 kg', '3 kg', '2 kg', '3 kg']);
  assert.deepEqual(attrs(svg, 'data-velocity'), ['5 m s^-1', '2 m s^-1', 'v_A', 'v_B']);
  assert.deepEqual(attrs(svg, 'data-direction'), ['right', 'left', 'right', 'right'], 'an unknown is drawn the positive way');
  assert.equal((svg.match(/class="motion-arrow velocity-arrow"/g) ?? []).length, 4, 'velocities are dashed, not forces');
  assert.match(svg, /data-positive="right"/);
  assert.match(svg, />positive direction</);
  assert.match(svg, />Before</);
  assert.match(svg, />After</);
});

test('collisionLine draws an unknown the other way only when told to, and "at rest" for a body at rest', () => {
  const svg = collisionLine({ bodies: ab({ label: 'v' }), positive: 'left', ...meta('l') });
  assert.deepEqual(attrs(svg, 'data-direction'), ['right', 'left', 'left'], 'unknowns after follow a leftward positive direction');
  assert.deepEqual(attrs(svg, 'data-at-rest'), ['B']);
});

test('collisionLine with impulses draws equal and opposite solid arrows, each pushing its body away from the other', () => {
  const svg = SAMPLES.collisionLineImpulses();
  assert.match(svg, /data-rows="before,during,after"/);
  assert.deepEqual(attrs(svg, 'data-impulse'), ['I', 'I']);
  const impulses = [...svg.matchAll(/data-impulse="I" data-of="(\w)" data-direction="(\w+)"/g)].map((m) => `${m[1]} ${m[2]}`);
  assert.deepEqual(impulses, ['A left', 'B right']);
  assert.equal((svg.match(/class="force-arrow"/g) ?? []).length, 3, 'two impulses and the key\'s force arrow are solid');
  assert.match(svg, /data-key="force"/);
  assert.match(svg, />During the impact</);
  const wall = SAMPLES.collisionLineWall();
  assert.match(wall, /data-wall="right"/);
  assert.equal((wall.match(/data-wall="right"/g) ?? []).length, 2, 'the wall is on every row');
  const withImpulse = collisionLine({ bodies: [{ label: 'P', mass: '1 kg', before: { label: 'u', direction: 'right' }, after: { label: 'v', direction: 'left' } }], positive: 'right', wall: 'right', impulses: true, ...meta('w') });
  assert.match(withImpulse, /data-impulse="I" data-of="P" data-direction="left"/, 'the wall pushes the body back');
});

test('collisionLine with relative speeds draws an approach bracket in the Before row and a separation bracket in the After row', () => {
  const svg = SAMPLES.collisionLineRelative();
  assert.match(svg, /<g class="collision-row" data-row="before">[\s\S]*data-relative="approach" data-speed="8 m s\^-1"[\s\S]*<g class="collision-row" data-row="after">/);
  assert.match(svg, /<g class="collision-row" data-row="after">[\s\S]*data-relative="separation" data-speed="4 m s\^-1"/);
  assert.equal((svg.match(/data-relative=/g) ?? []).length, 2);
  const wall = SAMPLES.collisionLineWallRelative();
  assert.match(wall, /data-wall="left"/);
  assert.match(wall, /data-relative="approach" data-speed="u"/);
  assert.match(wall, /data-relative="separation" data-speed="v"/);
  const approachOnly = collisionLine({ bodies: ab(), positive: 'right', relative: { approach: 'w' }, ...meta('r') });
  assert.equal((approachOnly.match(/data-relative=/g) ?? []).length, 1);
  assert.doesNotMatch(SAMPLES.collisionLine(), /data-relative=/, 'no bracket unless asked for');
});

test('collisionLine refuses relative speeds it cannot draw', () => {
  const three = [{ label: 'A', mass: '1 kg', before: null }, { label: 'B', mass: '1 kg', before: null }, { label: 'C', mass: '1 kg', before: null }];
  assert.throws(() => collisionLine({ bodies: three, positive: 'right', relative: { approach: 'w' }, ...meta('x') }), /relative speeds/);
  assert.throws(() => collisionLine({ bodies: [{ label: 'A', mass: '1 kg', before: null }], positive: 'right', relative: { approach: 'w' }, ...meta('x') }), /relative speeds/);
  assert.throws(() => collisionLine({ bodies: ab(), positive: 'right', relative: {}, ...meta('x') }), /approach and separation/);
  assert.throws(() => collisionLine({ bodies: ab(), positive: 'right', relative: { closing: 'w' }, ...meta('x') }), /approach and separation/);
  assert.throws(() => collisionLine({ bodies: ab(), positive: 'right', relative: { approach: '' }, ...meta('x') }), /approach/);
  assert.throws(() => collisionLine({ bodies: [{ label: 'A', mass: '1 kg', before: { label: 'u', direction: 'right' } }, { label: 'B', mass: '1 kg', before: null }], positive: 'right', relative: { separation: 'w' }, ...meta('x') }), /After row/);
});

test('collisionLine refuses bad data', () => {
  assert.throws(() => collisionLine({ bodies: [], positive: 'right', ...meta('x') }), /one to three/);
  assert.throws(() => collisionLine({ bodies: ab(), positive: 'up', ...meta('x') }), /right or left/);
  assert.throws(() => collisionLine({ bodies: ab(), positive: 'right', wall: 'top', ...meta('x') }), /right or left/);
  assert.throws(() => collisionLine({ bodies: [{ label: 'A', mass: '', before: null }], positive: 'right', ...meta('x') }), /mass/);
  assert.throws(() => collisionLine({ bodies: [{ label: 'A', mass: '1 kg', before: null }, { label: 'A', mass: '1 kg', before: null }], positive: 'right', ...meta('x') }), /both labelled/);
  assert.throws(() => collisionLine({ bodies: [{ label: 'A', mass: '1 kg' }], positive: 'right', ...meta('x') }), /before/);
  assert.throws(() => collisionLine({ bodies: [{ label: 'A', mass: '1 kg', before: null, after: null }, { label: 'B', mass: '1 kg', before: null }], positive: 'right', ...meta('x') }), /every body/);
  assert.throws(() => collisionLine({ bodies: ab(), positive: 'right', wall: 'right', impulses: true, ...meta('x') }), /impulses/);
  assert.throws(() => collisionLine({ bodies: [{ label: 'A', mass: '1 kg', before: { label: '', direction: 'right' } }], positive: 'right', ...meta('x') }), /label/);
  assert.throws(() => collisionLine({ bodies: ab(), positive: 'right', id: 'x', title: ' ', desc: 'd' }), /title/);
  assert.throws(() => collisionLine({ bodies: ab(), positive: 'right', id: 'x', title: 't', desc: '' }), /desc/);
  assert.match(collisionLine({ bodies: [{ label: 'A', mass: '1 kg', before: { label: 'u', direction: 'right' } }], positive: 'right', ...meta('b') }), /data-rows="before"/, 'the Before row alone');
});

test('energyBars stacks each kind at each position, labels each part with its value and unit, and keys every kind present', () => {
  const svg = SAMPLES.energyBars();
  assert.match(svg, /data-figure="energyBars" data-states="2"/);
  assert.deepEqual(attrs(svg, 'data-state'), ['At A', 'At B']);
  assert.deepEqual(attrs(svg, 'data-total'), ['160', '160']);
  assert.deepEqual(attrs(svg, 'data-kind'), ['kinetic', 'gravitational', 'kinetic', 'gravitational', 'work'], 'stacked in the fixed order, kinetic at the bottom');
  assert.deepEqual(attrs(svg, 'data-value'), ['40', '120', '100', '30', '30']);
  assert.match(svg, />KE = 40 J</);
  assert.deepEqual(attrs(svg, 'data-key'), ['kinetic', 'gravitational', 'work']);
  assert.match(svg, /fill="url\(#eb-gravitational\)"/, 'a hatch, not only a colour');
  const heights = [...svg.matchAll(/data-kind="\w+"(?: data-value="[^"]*")?><rect class="energy-bar[^"]*"(?: fill="[^"]*")? x="[\d.]+" y="[\d.]+" width="\d+" height="([\d.]+)"/g)].map((m) => Number(m[1]));
  assert.ok(Math.abs(heights[1] / heights[0] - 3) < 0.01, 'drawn to scale: 120 is three times 40');
  assert.deepEqual(Object.keys(ENERGY_KINDS), ['kinetic', 'gravitational', 'elastic', 'work']);
});

test('energyBars with hideValues writes no number, carries none in data-*, and draws every part the same height', () => {
  const svg = SAMPLES.energyBarsHidden();
  assert.match(svg, /data-hide-values="true"/);
  assert.deepEqual(attrs(svg, 'data-value'), []);
  assert.deepEqual(attrs(svg, 'data-total'), []);
  assert.doesNotMatch(svg.replace(/<desc[\s\S]*?<\/desc>/, ''), /=\s*\d/, 'no "= number" label');
  const heights = new Set([...svg.matchAll(/data-kind="\w+"(?: data-value="[^"]*")?><rect class="energy-bar[^"]*"(?: fill="[^"]*")? x="[\d.]+" y="[\d.]+" width="\d+" height="([\d.]+)"/g)].map((m) => m[1]));
  assert.equal(heights.size, 1, 'sizes give nothing away');
  assert.match(svg, />EPE</);
});

test('energyBars refuses bad data', () => {
  const state = (label, parts) => ({ label, parts });
  assert.throws(() => energyBars({ states: [state('a', [{ kind: 'kinetic', value: 1 }])], ...meta('x') }), /two or three/);
  assert.throws(() => energyBars({ states: [state('a', [{ kind: 'heat', value: 1 }]), state('b', [{ kind: 'kinetic', value: 1 }])], ...meta('x') }), /not a kind/);
  assert.throws(() => energyBars({ states: [state('a', [{ kind: 'kinetic', value: -1 }]), state('b', [{ kind: 'kinetic', value: 1 }])], ...meta('x') }), /negative/);
  assert.throws(() => energyBars({ states: [state('a', [{ kind: 'kinetic', value: 1 }, { kind: 'kinetic', value: 2 }]), state('b', [{ kind: 'kinetic', value: 1 }])], ...meta('x') }), /twice/);
  assert.throws(() => energyBars({ states: [state('a', [{ kind: 'kinetic', value: 1 }]), state('b', [{ kind: 'kinetic', value: 100 }])], ...meta('x') }), /too small/);
  assert.throws(() => energyBars({ states: [state('a', [{ kind: 'kinetic', value: 0 }]), state('b', [{ kind: 'kinetic', value: 0 }])], ...meta('x') }), /empty/);
  assert.throws(() => energyBars({ states: [state('a', []), state('b', [{ kind: 'kinetic', value: 1 }])], ...meta('x') }), /no parts/);
  assert.throws(() => energyBars({ states: [state('a', [{ kind: 'kinetic', value: 1 }]), state('b', [{ kind: 'kinetic', value: 1 }])], id: 'x', title: '', desc: 'd' }), /title/);
});

test('forceGraph is motionGraph with a force on the vertical axis: named axes and units, the area hatched, and its own kind', () => {
  const svg = SAMPLES.forceGraph();
  assert.match(svg, /data-figure="forceGraph" data-kind="force-time"/);
  assert.doesNotMatch(svg, /velocity-time|motionGraph/);
  assert.match(svg, />F \(N\)</);
  assert.match(svg, />t \(s\)</);
  assert.deepEqual(attrs(svg, 'data-points'), ['0,0 2,10 6,10 8,0']);
  assert.deepEqual(attrs(svg, 'data-from'), ['0']);
  assert.deepEqual(attrs(svg, 'data-to'), ['8']);
  const distance = SAMPLES.forceGraphDistance();
  assert.match(distance, /data-kind="force-distance"/);
  assert.match(distance, />x \(m\)</);
  assert.deepEqual(attrs(distance, 'data-points'), ['0,0 3,8 5,0 6,-4 7,0'], 'a force below the axis is drawn below it');
  assert.match(forceGraph({ points: [[0, 0], [20, 6], [40, 0]], x: [0, 50, 10], y: [0, 8, 2], xUnit: 'ms', ...meta('ms') }), />t \(ms\)</);
});

test('forceGraph against speed draws the driving force falling as a curve, the resistance as a second line, and its own kind', () => {
  const svg = SAMPLES.forceGraphSpeed();
  assert.match(svg, /data-figure="forceGraph" data-kind="force-speed"/);
  assert.doesNotMatch(svg, /velocity-time|motionGraph/);
  assert.match(svg, />F \(N\)</);
  assert.match(svg, />v \(m s<tspan/, 'the horizontal axis is the speed, in metres per second');
  assert.deepEqual(attrs(svg, 'data-line'), ['second'], 'the resistance is a second line');
  assert.match(svg, /data-line-label="D"/);
  assert.match(svg, /data-line-label="F"/);
  assert.doesNotMatch(svg, /shade-hatch/, 'no area is shaded: it is not a work or an impulse');
});

test('forceGraph refuses bad data, as motionGraph does', () => {
  const base = { points: [[0, 0], [2, 4], [4, 0]], x: [0, 5, 1], y: [0, 5, 1], ...meta('x') };
  assert.throws(() => forceGraph({ ...base, against: 'velocity' }), /time", "distance" or "speed/);
  assert.throws(() => forceGraph({ ...base, points: [[0, 0], [2, 9], [4, 0]] }), /outside the axes/);
  assert.throws(() => forceGraph({ ...base, points: [[0, 0], [0, 4], [4, 0]] }), /times must increase/);
  assert.throws(() => forceGraph({ ...base, shade: { from: 3, to: 1 } }), /upwards/);
  assert.throws(() => forceGraph({ ...base, title: ' ' }), /title/);
  assert.throws(() => forceGraph({ ...base, desc: '' }), /desc/);
});

test('circleFromAbove draws the circle, the radius, a dashed tangent velocity and a dotted acceleration to the centre', () => {
  const svg = SAMPLES.circleFromAbove();
  assert.match(svg, /data-figure="circleFromAbove" data-radius="0.6 m" data-speed="v" data-acceleration="a"/);
  assert.deepEqual(attrs(svg, 'data-direction'), ['tangent', 'centre', 'centre']);
  assert.equal((svg.match(/class="motion-arrow velocity-arrow"/g) ?? []).length, 2, 'the velocity arrow and its key sample are dashed');
  assert.equal((svg.match(/class="motion-arrow acceleration-arrow"/g) ?? []).length, 2, 'the acceleration arrow and its key sample are dotted');
  assert.deepEqual(attrs(svg, 'data-kind').filter((kind) => kind === 'force'), ['force']);
  assert.match(svg, /data-circle="path"/);
  assert.match(svg, /data-point="centre"/);
  assert.deepEqual(attrs(svg, 'data-key'), ['force', 'velocity', 'acceleration']);
  const plain = circleFromAbove({ radiusLabel: 'r', speedLabel: '5 m s^-1', ...meta('p') });
  assert.doesNotMatch(plain, /data-acceleration|acceleration-arrow/, 'no acceleration unless asked for');
});

test('circleFromAbove names the centre O unless a page asks for another letter, and refuses an empty one', () => {
  const named = (svg) => />([A-Z])<\/text>/.exec(svg.slice(svg.indexOf('data-point="centre"')))[1];
  assert.equal(named(SAMPLES.circleFromAbove()), 'O');
  assert.equal(named(SAMPLES.circleFromAboveCentreC()), 'C');
  assert.equal(named(circleFromAbove({ radiusLabel: 'r', speedLabel: 'v', angleSwept: 40, centreLabel: 'C', ...meta('q') })), 'C');
  assert.throws(() => circleFromAbove({ radiusLabel: 'r', speedLabel: 'v', centreLabel: '', ...meta('x') }), /centre/);
});

test('conicalPendulum with a horizontal lower string (a ring) draws the acceleration just under the string', () => {
  const svg = SAMPLES.conicalPendulumRing();
  const particleY = Number(/data-point="particle"/.test(svg) && /cy="([\d.]+)" r="11" data-point="particle"/.exec(svg)[1]);
  const acceleration = /<line class="motion-arrow acceleration-arrow" x1="[\d.]+" y1="([\d.]+)" x2="[\d.]+" y2="([\d.]+)"/.exec(svg);
  assert.equal(Number(acceleration[1]), Number(acceleration[2]), 'the acceleration is horizontal');
  assert.ok(Number(acceleration[1]) - particleY >= 20, 'it is drawn below the horizontal string, not along it');
  assert.ok(!/data-point="centre"/.test(svg), 'the centre is B itself, already named');
});

test('circleFromAbove with angleSwept shows two positions, their velocities, and the change in velocity pointing to the centre', () => {
  const svg = SAMPLES.circleFromAboveChange();
  assert.match(svg, /data-angle-swept="40"/);
  assert.deepEqual(attrs(svg, 'data-position').sort(), ['1', '1', '2', '2']);
  assert.deepEqual(attrs(svg, 'data-change'), ['v_2 - v_1']);
  assert.deepEqual(attrs(svg, 'data-swept'), ['40']);
  const change = /data-direction="centre" data-change="[^"]*"><line class="motion-arrow acceleration-arrow" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/.exec(svg);
  assert.ok(change, 'the change arrow is drawn');
  assert.ok(Number(change[4]) > Number(change[2]), 'it points downwards on the page: towards the centre, which is below the two positions');
});

test('circleFromAbove refuses bad data', () => {
  assert.throws(() => circleFromAbove({ radiusLabel: '', speedLabel: 'v', ...meta('x') }), /radius/);
  assert.throws(() => circleFromAbove({ radiusLabel: 'r', speedLabel: '', ...meta('x') }), /speed/);
  assert.throws(() => circleFromAbove({ radiusLabel: 'r', speedLabel: 'v', angleSwept: 120, ...meta('x') }), /10 to 90/);
  assert.throws(() => circleFromAbove({ radiusLabel: 'r', speedLabel: 'v', angleSwept: 40, accelerationLabel: 'a', ...meta('x') }), /no acceleration or force/);
  assert.throws(() => circleFromAbove({ radiusLabel: 'r', speedLabel: 'v', forces: [{ label: 'T' }, { label: 'F' }], accelerationLabel: 'a', ...meta('x') }), /at most two/);
  assert.throws(() => circleFromAbove({ radiusLabel: 'r', speedLabel: 'v', id: 'x', title: '', desc: 'd' }), /title/);
});

test('conicalPendulum draws the circle edge on, its centre C, real forces only and one horizontal dotted acceleration to C', () => {
  const svg = SAMPLES.conicalPendulum();
  assert.match(svg, /data-figure="conicalPendulum"[^>]*data-variant="plain" data-angle="40"/);
  assert.match(svg, /data-circle="path"/);
  assert.match(svg, /data-point="centre"/);
  assert.deepEqual(attrs(svg, 'data-force'), ['T', 'mg']);
  assert.deepEqual(attrs(svg, 'data-along'), ['string', 'weight']);
  const acceleration = /data-kind="acceleration" data-direction="centre" data-horizontal="true"><line class="motion-arrow acceleration-arrow" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/.exec(svg);
  assert.ok(acceleration, 'one dotted acceleration');
  assert.equal(acceleration[2], acceleration[4], 'horizontal');
  assert.ok(Number(acceleration[3]) < Number(acceleration[1]), 'pointing in, towards the axis on the left');
  assert.deepEqual(attrs(svg, 'data-key'), ['force', 'acceleration']);
  assert.deepEqual(attrs(svg, 'data-depth'), ['h']);
  assert.deepEqual(attrs(svg, 'data-radius'), ['r']);
});

test('conicalPendulum variants: a table, two strings, a cone and a banked road', () => {
  assert.match(SAMPLES.conicalPendulumTable(), /data-table="smooth"/);
  assert.deepEqual(attrs(SAMPLES.conicalPendulumTable(), 'data-along'), ['string', 'normal', 'weight']);
  const two = SAMPLES.conicalPendulumTwoStrings();
  assert.match(two, /data-rod="vertical"/);
  assert.deepEqual(attrs(two, 'data-string'), ['lower', 'upper']);
  assert.deepEqual(attrs(two, 'data-angle-mark').sort(), ['lower', 'string']);
  const cone = SAMPLES.conicalPendulumCone();
  assert.deepEqual(attrs(cone, 'data-wall'), ['right', 'left']);
  assert.match(cone, /data-point="V"/);
  const banked = SAMPLES.conicalPendulumBanked();
  assert.match(banked, /data-bank="20"/);
  assert.deepEqual(attrs(banked, 'data-along'), ['normal', 'weight', 'down-slope']);
  assert.doesNotMatch(banked, /data-circle="path"/, 'a banked road draws no circle');
  const plain = conicalPendulum({ angle: 30, angleLabel: 'θ', ...meta('p') });
  assert.doesNotMatch(plain, /acceleration-arrow|data-key/, 'no arrows unless asked for');
});

test('conicalPendulum refuses bad data', () => {
  const base = { angle: 40, angleLabel: 'θ', ...meta('x') };
  assert.throws(() => conicalPendulum({ ...base, variant: 'hoop' }), /variant/);
  assert.throws(() => conicalPendulum({ ...base, angle: 80 }), /25 to 70/);
  assert.throws(() => conicalPendulum({ ...base, variant: 'banked', angle: 50 }), /10 to 40/);
  assert.throws(() => conicalPendulum({ ...base, angleLabel: '' }), /angle/);
  assert.throws(() => conicalPendulum({ ...base, forces: [{ label: 'R', along: 'normal' }] }), /needs the table/);
  assert.throws(() => conicalPendulum({ ...base, forces: [{ label: 'F', along: 'up-slope' }] }), /along/);
  assert.throws(() => conicalPendulum({ ...base, forces: [{ label: 'T', along: 'string' }, { label: 'S', along: 'string' }] }), /one force per direction/);
  assert.throws(() => conicalPendulum({ ...base, variant: 'two-strings' }), /lowerAngle/);
  assert.throws(() => conicalPendulum({ ...base, lowerAngle: 60 }), /only two-strings/);
  assert.throws(() => conicalPendulum({ ...base, variant: 'banked', angle: 20, radiusLabel: 'r' }), /banked draws no/);
  assert.throws(() => conicalPendulum({ ...base, variant: 'banked', angle: 20, table: true }), /only plain/);
  assert.throws(() => conicalPendulum({ ...base, title: '' }), /title/);
});

const PINNED = {
  circleFromAbove: '8329737e167beb82',
  circleFromAboveCentreC: '57cf2b2809360973',
  circleFromAboveChange: 'a42d20a6ad5bea23',
  collisionLine: '83ecd17ff3fea2e3',
  collisionLineImpulses: 'b5a959a008c92ff2',
  collisionLineWall: 'd193e023fcbd6c4f',
  conicalPendulum: 'ccec6c01036d6eef',
  conicalPendulumBanked: '74b849463e7770db',
  conicalPendulumCone: 'e53195c47d5e7a8e',
  conicalPendulumRing: 'a07407db82d17a86',
  conicalPendulumTable: 'dece93474ff75f68',
  conicalPendulumTwoStrings: 'a7bf96d93e4a8c6c',
  collisionLineRelative: '2fa502fa8d3f87ab',
  collisionLineWallRelative: 'd70fa6f54f695ee3',
  energyBars: '551bd577f8cff8bb',
  energyBarsHidden: '8138593d74cbc338',
  forceGraph: 'd21fe1c18a822211',
  forceGraphDistance: '9c952dc9cd8fb223',
  forceGraphSpeed: '2c64175cc170f3f4',
};

test('every added figure is deterministic and its output is pinned', () => {
  assert.deepEqual(Object.keys(SAMPLES).sort(), Object.keys(PINNED).sort());
  for (const [name, draw] of Object.entries(SAMPLES)) {
    const first = draw();
    assert.equal(draw(), first, `${name} is deterministic`);
    const digest = createHash('sha256').update(first).digest('hex').slice(0, 16);
    assert.equal(digest, PINNED[name], `${name} digest`);
  }
});
