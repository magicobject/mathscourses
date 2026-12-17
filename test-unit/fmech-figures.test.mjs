// The Further Mechanics figure library (docs/further-mechanics-plan.md, stage E3): it re-exports the A-level Mechanics
// figures it reuses, and what it adds is drawn from its data, carries the data in data-* attributes, refuses bad data
// and an empty title or desc, never carries a hidden value, and is deterministic (pinned).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { FIGURES as OBLIQUE_FIGURES } from '../src/book/fmech/figures/oblique-impact-surface.mjs';
import * as fmech from '../src/book/fmech/figure-lib.mjs';
import * as mech from '../src/book/mech/figure-lib.mjs';
import { collisionLine, energyBars, forceGraph, circleFromAbove, conicalPendulum, ENERGY_KINDS, momentumTriangle, springLine , lamina, verticalCircle, verticalOutcomes, obliqueImpact, referenceCircle, planetLine } from '../src/book/fmech/figure-lib.mjs';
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

test('collisionLine with stages draws one row per stage, each body with its velocity (or "at rest") on every row', () => {
  const svg = SAMPLES.collisionLineStages();
  assert.match(svg, /data-bodies="3" data-rows="stage-1,stage-2,stage-3"/);
  for (const name of ['Start', 'After A hits B', 'After B hits C']) assert.ok(svg.includes(`>${name}</text>`), name);
  assert.equal([...svg.matchAll(/class="track-body"/g)].length, 9);
  assert.match(svg, /data-of="B" data-row="stage-3" data-velocity="1 m s\^-1" data-direction="left"/);
  assert.match(svg, /data-at-rest="C" data-row="stage-2"/);
  assert.doesNotMatch(svg, /data-relative=|data-impulse=/);
  const base = { bodies: [{ label: 'A', mass: '1 kg', velocities: [{ label: 'u' }, null] }], positive: 'right', ...meta('s') };
  assert.throws(() => collisionLine({ ...base, stages: ['Start'] }), /two to four stages/);
  assert.throws(() => collisionLine({ ...base, stages: ['Start', 'Then', 'Later'] }), /one velocity per stage/);
  assert.throws(() => collisionLine({ ...base, stages: ['Start', ''] }), /stage/);
  assert.throws(() => collisionLine({ ...base, stages: ['Start', 'Then'], relative: { approach: 'w' } }), /no relative/);
  assert.throws(() => collisionLine({ ...base, bodies: [{ label: 'A', mass: '1 kg', before: null, velocities: [null, null] }], stages: ['Start', 'Then'] }), /not before and after/);
  assert.match(collisionLine({ ...base, stages: ['Start', 'Then'], wall: 'right' }), /data-wall="right"/);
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

test('forceGraph can name the force axis T, so a page about a string\'s tension does not call it F', () => {
  const svg = forceGraph({ against: 'distance', forceName: 'T', points: [[0, 0], [0.4, 48]], x: [0, 0.4, 0.1], y: [0, 48, 12], ...meta('fgt') });
  assert.match(svg, /data-figure="forceGraph" data-kind="force-distance"/);
  assert.match(svg, />T \(N\)</);
  assert.doesNotMatch(svg, />F \(N\)</);
  assert.match(forceGraph({ against: 'distance', points: [[0, 0], [0.4, 48]], x: [0, 0.4, 0.1], y: [0, 48, 12], ...meta('fgf') }), />F \(N\)</, 'F is still the default');
});

test('springLine draws the same string once for each state, from one fixed end, with a dashed natural-length line and dimension lines', () => {
  const svg = SAMPLES.springLine();
  assert.match(svg, /data-figure="springLine" data-kind="string" data-orientation="vertical" data-rows="2"/);
  assert.deepEqual(attrs(svg, 'data-length-ratio'), ['1', '1.4']);
  assert.deepEqual(attrs(svg, 'data-dimension'), ['natural-length', 'extension']);
  assert.equal((svg.match(/data-line="natural-length"/g) ?? []).length, 1, 'one dashed natural-length line across the picture');
  assert.equal((svg.match(/data-point="particle"/g) ?? []).length, 1, 'a particle only on the row that has one');
  assert.equal((svg.match(/data-point="end"/g) ?? []).length, 1, 'a plain end on the other row');
});

test('springLine draws a spring as a coil, a compression as a dimension, and a string shorter than its natural length as a slack wave', () => {
  const springs = SAMPLES.springLineSpring();
  assert.match(springs, /data-kind="spring"/);
  assert.deepEqual(attrs(springs, 'data-dimension'), ['natural-length', 'extension', 'compression']);
  assert.ok((springs.match(/ L /g) ?? []).length > 20, 'a coil is a zigzag');
  const slack = SAMPLES.springLineSlack();
  assert.match(slack, /data-orientation="horizontal"/);
  assert.ok(/ C /.test(slack), 'the slack string is a wave');
  assert.ok(!/ C /.test(SAMPLES.springLine()), 'a taut string is straight');
});

test('springLine in a horizontal figure puts the rows one above the other, from a wall on the left', () => {
  const svg = SAMPLES.springLineHorizontal();
  assert.match(svg, /data-orientation="horizontal" data-rows="2"/);
  assert.match(svg, /class="surface wall"/);
  assert.doesNotMatch(svg, /class="surface ceiling"/);
});

test('springLine draws a zero level across a vertical figure when asked, and refuses one it cannot place', () => {
  const svg = SAMPLES.springLineZeroLevel();
  assert.match(svg, /<g class="zero-level" data-label="zero level" data-at="1.5">/);
  assert.doesNotMatch(SAMPLES.springLine(), /zero-level/, 'no zero level unless asked for');
  const rows = [{ label: 'r', length: 1.2 }];
  assert.throws(() => springLine({ rows, orientation: 'horizontal', zeroLevel: { at: 1, label: 'zero level' }, ...meta('zz1') }), /vertical figure only/);
  assert.throws(() => springLine({ rows, zeroLevel: { at: 1.5, label: 'zero level' }, ...meta('zz2') }), /0 to 1.2 times/);
  assert.throws(() => springLine({ rows, zeroLevel: { at: 1, label: '' }, ...meta('zz3') }), /zero level/);
});

test('springLine draws the zero level behind the particles, and as a band under the dashed line when it is at the natural length', () => {
  const rows = [{ label: 'r', length: 1, bodyLabel: 'A' }, { label: 's', length: 1.2, extensionLabel: 'x', bodyLabel: 'A' }];
  const behind = springLine({ rows, zeroLevel: { at: 1.2, label: 'zero level' }, ...meta('zb1') });
  assert.ok(behind.indexOf('class="zero-level"') < behind.indexOf('class="spring-row"'), 'the zero level is drawn before the rows');
  assert.match(behind, /<line class="axis"/);
  assert.doesNotMatch(behind, /zero-band/);
  const onGuide = springLine({ rows, zeroLevel: { at: 1, label: 'zero level' }, ...meta('zb2') });
  assert.match(onGuide, /<line class="zero-band"/);
  assert.ok(onGuide.indexOf('zero-band') < onGuide.indexOf('data-line="natural-length"'), 'the dashed natural-length line is drawn on top of the band');
});

test('springLine labels only what it is given and refuses bad data', () => {
  const rows = [{ label: 'natural', length: 1 }, { label: 'stretched', length: 1.5, extensionLabel: 'x' }];
  assert.doesNotMatch(springLine({ rows, ...meta('sa') }), /data-dimension="natural-length"/, 'no natural-length label unless asked for');
  assert.throws(() => springLine({ kind: 'rope', rows, ...meta('sb') }), /string/);
  assert.throws(() => springLine({ orientation: 'diagonal', rows, ...meta('sc') }), /vertical/);
  assert.throws(() => springLine({ rows: [], ...meta('sd') }), /one to 3 rows/);
  assert.throws(() => springLine({ rows: Array.from({ length: 4 }, (_, i) => ({ label: 'r' + i, length: 1 })), ...meta('se') }), /one to 3 rows/);
  assert.throws(() => springLine({ rows: [{ label: 'long', length: 2.5 }], ...meta('sf') }), /0.5 to 2 times/);
  assert.throws(() => springLine({ rows: [{ label: 'short', length: 0.3 }], ...meta('sg') }), /0.5 to 2 times/);
  assert.throws(() => springLine({ rows: [{ label: 'natural', length: 1, extensionLabel: 'x' }], ...meta('sh') }), /no extension/);
  assert.throws(() => springLine({ rows: [{ label: '', length: 1.2 }], ...meta('si') }), /row/);
  assert.throws(() => springLine({ rows, id: 'sj', title: '', desc: 'd' }), /title/);
  assert.throws(() => springLine({ rows, id: 'sk', title: 't', desc: '' }), /desc/);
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

test('momentumTriangle draws the momentum before and after as dashed arrows and the impulse between their tips as a solid one', () => {
  const svg = SAMPLES.momentumTriangle();
  assert.match(svg, /data-figure="momentumTriangle" data-mode="triangle" data-step="2" data-before="6,4" data-after="-2,10"/);
  assert.match(svg, /data-kind="momentum" data-of="before" data-label="mu" data-x="6" data-y="4"/);
  assert.match(svg, /data-kind="momentum" data-of="after" data-label="mv" data-x="-2" data-y="10"/);
  assert.match(svg, /data-kind="impulse" data-label="I" data-x="-8" data-y="6"/, 'the impulse is after minus before');
  assert.equal([...svg.matchAll(/class="motion-arrow velocity-arrow"/g)].length, 3, 'two momentum arrows and the key sample, dashed');
  assert.equal([...svg.matchAll(/class="force-arrow"/g)].length, 2, 'the impulse and the key sample, solid');
  assert.match(svg, /data-key="momentum"/);
  assert.match(svg, /data-key="impulse"/);
  const bare = momentumTriangle({ before: { x: 3, y: 1, label: 'a' }, after: { x: 1, y: 4, label: 'b' }, hideTickLabels: true, ...meta('b') });
  assert.doesNotMatch(bare, />\u22122<|>3<|>4</, 'hideTickLabels leaves the numbers off the axes');
});

test('momentumTriangle components marks the two legs and the acute angle; turn marks the angle between two velocities', () => {
  const components = SAMPLES.momentumTriangleComponents();
  assert.match(components, /data-mode="components" data-step="2" data-vector="-8,6"/);
  assert.match(components, /data-leg="horizontal"/);
  assert.match(components, /data-leg="vertical"/);
  assert.ok(components.includes('36.9\u00b0'));
  const turn = SAMPLES.momentumTriangleTurn();
  assert.match(turn, /data-mode="turn" data-step="3" data-before="12,0" data-after="0,9"/);
  assert.ok(turn.includes('90\u00b0'));
  assert.match(turn, /data-label-of="before"/);
  assert.doesNotMatch(turn, /<text[^>]*>[\u22120-9]+<\/text>/, 'the sample hides its tick labels');
});

test('momentumTriangle refuses bad data', () => {
  const a = { x: 3, y: 1, label: 'a' };
  const b = { x: 1, y: 4, label: 'b' };
  assert.throws(() => momentumTriangle({ mode: 'sphere', before: a, after: b, ...meta('x') }), /mode/);
  assert.throws(() => momentumTriangle({ before: a, ...meta('x') }), /needs the vector "after"/);
  assert.throws(() => momentumTriangle({ before: a, after: { ...a }, ...meta('x') }), /same vector/);
  assert.throws(() => momentumTriangle({ before: { x: 0, y: 0, label: 'z' }, after: b, ...meta('x') }), /zero vector/);
  assert.throws(() => momentumTriangle({ before: { ...a, label: '' }, after: b, ...meta('x') }), /label/);
  assert.throws(() => momentumTriangle({ before: { ...a, x: Number.NaN }, after: b, ...meta('x') }), /number/);
  assert.throws(() => momentumTriangle({ before: a, after: b, step: 0, ...meta('x') }), /step/);
  assert.throws(() => momentumTriangle({ mode: 'components', before: a, ...meta('x') }), /legLabels/);
  assert.throws(() => momentumTriangle({ mode: 'components', before: { x: 3, y: 0, label: 'a' }, legLabels: ['3', '0'], angleLabel: '0', ...meta('x') }), /two non-zero/);
  assert.throws(() => momentumTriangle({ mode: 'turn', before: a, after: b, ...meta('x') }), /angleLabel/);
  assert.throws(() => momentumTriangle({ before: a, after: b, id: 'x', title: '', desc: 'd' }), /title/);
});

test('lamina draws labelled axes to one scale, a particle for each point with its label and mass, and a cross for a centre of mass', () => {
  const svg = SAMPLES.lamina();
  assert.match(svg, /data-figure="lamina" data-particles="4" data-shapes="1" data-marks="1"/);
  assert.deepEqual(attrs(svg, 'data-particle'), ['A', 'B', 'C', 'D']);
  assert.deepEqual(attrs(svg, 'data-at'), ['0,0', '6,0', '6,4', '0,4', '3,2.8']);
  assert.deepEqual(attrs(svg, 'data-mass'), ['1 kg', '2 kg', '3 kg', '4 kg']);
  assert.deepEqual(attrs(svg, 'data-mark'), ['G']);
  assert.match(svg, /class="frame" data-shape="rectangle" data-style="frame" data-points="0,0 6,0 6,4 0,4"/);
  assert.match(svg, /class="mark-cross"/);
  // one scale in both directions: the 6 by 4 rectangle is drawn 6 : 4
  const polygon = /points="([\d., -]+)"/.exec(svg)[1].split(' ').map((point) => point.split(',').map(Number));
  const [width, height] = [polygon[1][0] - polygon[0][0], polygon[0][1] - polygon[3][1]];
  assert.ok(Math.abs(width / Math.abs(height) - 1.5) < 0.01, `the rectangle is drawn ${width} by ${height}`);
});

test('lamina on a line draws negative tick labels with a minus sign, and a filled lamina uses the wedge style', () => {
  const line = SAMPLES.laminaLine();
  assert.match(line, />\u22124</, 'a minus sign, not a hyphen');
  assert.deepEqual(attrs(line, 'data-at'), ['-4,0', '3,0', '-1.5,0']);
  const triangle = SAMPLES.laminaTriangle();
  assert.match(triangle, /class="wedge" data-shape="triangle" data-style="lamina" data-points="0,0 8,0 4,6"/);
  assert.match(triangle, />x \(m\)</);
  assert.doesNotMatch(triangle, /data-mass=|data-mark=/, 'a particle with no mass and a figure with no mark carry none');
  assert.match(triangle, /data-lines="3"/);
  assert.deepEqual(attrs(triangle, 'data-line'), ['0,0 6,3', '8,0 2,3', '4,6 4,0'], 'the three medians');
  assert.doesNotMatch(SAMPLES.lamina(), /data-lines=|class="guide"/, 'no guide lines unless asked for');
});

test('lamina draws a polygon for a body that hangs, with the axes hidden when asked, and refuses a bad polygon', () => {
  const svg = SAMPLES.laminaTilted();
  assert.match(svg, /data-shape="polygon" data-style="lamina" data-points="1,1 5,2 4.5,4 0.5,3"/);
  assert.match(svg, /data-axes="hidden"/);
  assert.doesNotMatch(svg, /axis-label|lamina-axes|class="tick/, 'no axes drawn');
  assert.doesNotMatch(SAMPLES.lamina(), /data-axes=/, 'axes shown unless hidden');
  const base = { axes: { xmin: 0, xmax: 4, ymin: 0, ymax: 4, hidden: true }, ...meta('x') };
  assert.doesNotThrow(() => lamina({ ...base, axes: { xmin: 0, xmax: 400, ymin: 0, ymax: 4, hidden: true } }), 'hidden axes need no tick count');
  assert.throws(() => lamina({ ...base, shapes: [{ kind: 'polygon', points: [[0, 0], [1, 1]] }] }), /polygon/);
  assert.throws(() => lamina({ ...base, shapes: [{ kind: 'polygon', points: [[0, 0], [1, 1], [9, 9]] }] }), /outside the axes/);
});

test('lamina refuses bad data', () => {
  const base = { axes: { xmin: 0, xmax: 4, ymin: 0, ymax: 4 }, ...meta('x') };
  assert.throws(() => lamina({ ...base, axes: undefined }), /axes/);
  assert.throws(() => lamina({ ...base, axes: { xmin: 4, xmax: 0, ymin: 0, ymax: 4 } }), /upwards/);
  assert.throws(() => lamina({ ...base, axes: { xmin: 0, xmax: 100, ymin: 0, ymax: 4 } }), /too many ticks/);
  assert.throws(() => lamina({ ...base, particles: [{ at: [5, 1], label: 'A' }] }), /outside the axes/);
  assert.throws(() => lamina({ ...base, particles: [{ at: [1, 1], label: '' }] }), /label/);
  assert.throws(() => lamina({ ...base, particles: [{ at: [1, 1], label: 'A', mass: '' }] }), /mass/);
  assert.throws(() => lamina({ ...base, particles: [{ at: [1, 1], label: 'A' }, { at: [2, 2], label: 'A' }] }), /both labelled/);
  assert.throws(() => lamina({ ...base, particles: [{ at: [1, 'x'], label: 'A' }] }), /point/);
  assert.throws(() => lamina({ ...base, particles: [{ at: [1, 1], label: 'A', side: 'middle' }] }), /above, below, left or right/);
  assert.throws(() => lamina({ ...base, marks: [{ at: [9, 1], label: 'G' }] }), /outside the axes/);
  assert.throws(() => lamina({ ...base, shapes: [{ kind: 'circle' }] }), /rectangle or a triangle/);
  assert.throws(() => lamina({ ...base, lines: [[[0, 0]]] }), /two points/);
  assert.throws(() => lamina({ ...base, lines: [[[0, 0], [9, 1]]] }), /outside the axes/);
  assert.throws(() => lamina({ ...base, shapes: [{ kind: 'rectangle', from: [1, 1], to: [1, 3] }] }), /width and a height/);
  assert.throws(() => lamina({ ...base, shapes: [{ kind: 'triangle', points: [[0, 0], [1, 1]] }] }), /three points/);
  assert.throws(() => lamina({ ...base, shapes: [{ kind: 'rectangle', from: [0, 0], to: [2, 2], style: 'hollow' }] }), /lamina or frame/);
  assert.throws(() => lamina({ ...base, title: ' ' }), /title/);
  assert.throws(() => lamina({ ...base, desc: '' }), /desc/);
  assert.doesNotMatch(lamina(base), /data-mark=|data-particle=/, 'axes alone');
});

test('verticalCircle draws the positions anticlockwise from the downward vertical, forces solid, velocities dashed along the tangent, and the height between two levels', () => {
  const svg = SAMPLES.verticalCircle();
  assert.match(svg, /data-figure="verticalCircle" data-support="string" data-positions="0,60" data-levels="0,60"/);
  assert.deepEqual(attrs(svg, 'data-force'), ['T', 'mg']);
  assert.deepEqual(attrs(svg, 'data-along'), ['centre', 'weight']);
  assert.deepEqual(attrs(svg, 'data-velocity'), ['u', 'v']);
  assert.match(svg, /data-dimension="height" data-label="r\(1 - cos θ\)"/);
  assert.match(svg, /data-angle-mark="theta"/);
  assert.equal(attrs(svg, 'data-support').filter((s) => s === 'string').length, 3, 'the figure and one string per position');
  // at the lowest point the velocity points right (anticlockwise) and the tension up
  const low = /<g class="vertical-position" data-angle="0"[\s\S]*?<\/g><\/g>|<g class="vertical-position" data-angle="0"[\s\S]*?(?=<g class="vertical-position")/.exec(svg)[0];
  assert.match(low, /data-velocity="u"/);
});

test('verticalCircle at the highest point puts the tension and the weight side by side, and draws a rod and a hoop', () => {
  const top = SAMPLES.verticalCircleTop();
  assert.match(top, /data-support="rod"/);
  assert.deepEqual(attrs(top, 'data-force'), ['T', 'mg']);
  const hoop = SAMPLES.verticalCircleHoop();
  assert.match(hoop, /data-track="inside"/);
  assert.deepEqual(attrs(hoop, 'data-force'), ['R', 'mg']);
});

test('verticalOutcomes draws three panels: a swing below the level of O, a slack point with its projectile path, and a full circle', () => {
  const svg = SAMPLES.verticalOutcomes();
  assert.match(svg, /data-figure="verticalOutcomes" data-outcomes="oscillates,slack,round"/);
  assert.equal((svg.match(/class="outcome-panel"/g) ?? []).length, 3);
  assert.equal((svg.match(/data-level="centre"/g) ?? []).length, 3, 'a dashed level of O in each panel');
  assert.equal((svg.match(/data-path="swing"/g) ?? []).length, 1);
  assert.equal((svg.match(/data-path="after-leaving"/g) ?? []).length, 1, 'only the slack panel has a projectile path');
  assert.equal((svg.match(/data-path="all-the-way-round"/g) ?? []).length, 1);
  assert.deepEqual(attrs(svg, 'data-caption'), ['u^2 ≤ 2gr', '2gr &lt; u^2 &lt; 5gr', 'u^2 ≥ 5gr']);
  // the swing stays below the level of O: its two end points are below the dashed line (a larger y than O)
  const swing = /data-path="swing"[^>]* d="M ([\d.]+) ([\d.]+) A/.exec(svg);
  assert.ok(Number(swing[2]) > 110, 'the swing starts below the level of O');
  // the projectile path starts on the circle above the level of O and stays inside the picture
  const pathData = /data-path="after-leaving"[^>]* d="([^"]*)"/.exec(svg)[1];
  const points = [...pathData.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.ok(points[0][1] < 110, "the slack point is above the level of O");
  for (const [x, y] of points) assert.ok(x > 0 && x < 720 && y > 0 && y < 292, `${x},${y}`);
  assert.match(svg, /^<svg[^>]* viewBox="0 0 720 292"/);
});

test('verticalOutcomes refuses bad data', () => {
  const panels = [{ outcome: 'oscillates', name: 'a', caption: 'b' }, { outcome: 'slack', name: 'a', caption: 'b' }, { outcome: 'round', name: 'a', caption: 'b' }];
  assert.throws(() => verticalOutcomes({ panels: panels.slice(0, 2), ...meta('x') }), /exactly three/);
  assert.throws(() => verticalOutcomes({ panels: [...panels.slice(0, 2), { ...panels[2], outcome: 'slack' }], ...meta('x') }), /both "slack"/);
  assert.throws(() => verticalOutcomes({ panels: [{ ...panels[0], outcome: 'falls' }, ...panels.slice(1)], ...meta('x') }), /an outcome is one of/);
  assert.throws(() => verticalOutcomes({ panels: [{ ...panels[0], name: '' }, ...panels.slice(1)], ...meta('x') }), /a name needs a label/);
  assert.throws(() => verticalOutcomes({ panels: [{ ...panels[0], caption: ' ' }, ...panels.slice(1)], ...meta('x') }), /a caption needs a label/);
  assert.throws(() => verticalOutcomes({ panels, id: 'x', title: '', desc: 'd' }), /title/);
});

test('verticalCircle refuses bad data', () => {
  const base = { positions: [{ angle: 0 }], ...meta('v') };
  assert.throws(() => verticalCircle({ ...base, support: 'chain' }), /support is one of/);
  assert.throws(() => verticalCircle({ ...base, positions: [] }), /one to four/);
  assert.throws(() => verticalCircle({ ...base, positions: [{ angle: 200 }] }), /0 to 180/);
  assert.throws(() => verticalCircle({ ...base, positions: [{ angle: 10 }, { angle: 10 }] }), /two positions/);
  assert.throws(() => verticalCircle({ ...base, positions: [{ angle: 0, forces: [{ label: 'R', along: 'outward' }] }] }), /a string draws forces/);
  assert.throws(() => verticalCircle({ ...base, positions: [{ angle: 30, angleLabel: 'a' }, { angle: 60, angleLabel: 'b' }] }), /one position only/);
  assert.throws(() => verticalCircle({ ...base, levels: { from: 0, to: 90, label: 'h' } }), /two different positions/);
  assert.throws(() => verticalCircle({ ...base, title: '' }), /title/);
  assert.throws(() => verticalCircle({ ...base, motion: 'sideways' }), /anticlockwise or clockwise/);
  assert.throws(() => verticalCircle({ ...base, angleFrom: 'left' }), /down or up/);
  assert.throws(() => verticalCircle({ ...base, leaves: 120 }), /leaves is the angle of a position/);
  assert.throws(() => verticalCircle({ ...base, positions: [{ angle: 60 }], leaves: 60 }), /between 90 and 180/);
});

test('verticalCircle draws a particle leaving the outside of a sphere: clockwise, the angle from the upward vertical, and the projectile path from the leaving point', () => {
  const svg = SAMPLES.verticalCircleLeaves();
  assert.match(svg, /data-support="outside" data-positions="180,131.8" data-motion="clockwise" data-leaves="131.8"/);
  assert.match(svg, /data-line="upward-vertical"/);
  assert.deepEqual(attrs(svg, 'data-along'), ['outward', 'weight']);
  // the path starts at the leaving point and, sliding clockwise down the right-hand side, moves right and falls
  const points = /data-path="after-leaving"[^>]*d="([^"]*)"/.exec(svg)[1].split(/[ML]/).filter(Boolean).map((pair) => pair.trim().split(' ').map(Number));
  assert.ok(points.length > 10, 'a curve, not a point');
  const [first, last] = [points[0], points.at(-1)];
  assert.ok(last[0] > first[0] && last[1] > first[1], 'it moves right and down');
  // a string that goes slack: the path starts up and to the left, inside the circle, and ends back on it
  const slack = verticalCircle({ positions: [{ angle: 0 }, { angle: 120 }], leaves: 120, ...meta('vs') });
  const path = /data-path="after-leaving"[^>]*d="([^"]*)"/.exec(slack)[1].split(/[ML]/).filter(Boolean).map((pair) => pair.trim().split(' ').map(Number));
  assert.ok(path[1][0] < path[0][0] && path[1][1] < path[0][1], 'it leaves up and to the left');
  assert.ok(Math.abs(Math.hypot(path.at(-1)[0] - 390, path.at(-1)[1] - 285) - 165) < 8, 'it ends where it meets the circle again');
});

test('obliqueImpact draws the paths before and after at their angles from the surface, with component legs and angle marks', () => {
  const svg = SAMPLES.obliqueImpact();
  assert.match(svg, /data-figure="obliqueImpact" data-kind="surface" data-slope="0" data-approach-angle="50" data-rebound-angle="30"/);
  assert.match(svg, /data-path="approach" data-angle="50" data-label="8 m s\^-1"/);
  assert.match(svg, /data-path="rebound" data-angle="30" data-label="v"/);
  assert.equal(attrs(svg, 'data-component').length, 4, 'two legs for each path');
  assert.deepEqual(attrs(svg, 'data-label-of').filter((name) => /-(along|perpendicular)$/.test(name)), ['approach-along', 'approach-perpendicular', 'rebound-perpendicular'], 'a null leg label is drawn unlabelled');
  assert.deepEqual(attrs(svg, 'data-angle-mark'), ['approach', 'rebound']);
  // the drawn directions are the data: the approach arrow comes down at 50 degrees, the rebound leaves at 30
  const direction = (name) => {
    const [x1, y1, x2, y2] = new RegExp(`data-path="${name}"[^>]*><line[^>]*x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)"`).exec(svg).slice(1).map(Number);
    return (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI; // degrees below the surface, the page's y running down
  };
  assert.ok(Math.abs(direction('approach') - 50) < 0.01, 'the approach goes down at 50 degrees to the surface');
  assert.ok(Math.abs(direction('rebound') + 30) < 0.01, 'the rebound goes up at 30 degrees to the surface');
  assert.match(svg, /data-key="velocity"[\s\S]*data-key="component"/);
});

const FIGURES_BOUNCE = () => OBLIQUE_FIGURES['oblique-impact-surface-bounce']();

test('obliqueImpact keeps the rebound angle label clear of the dashed leg along the surface', () => {
  for (const svg of [SAMPLES.obliqueImpact(), FIGURES_BOUNCE()]) {
    const labelBaseline = Number(/data-label-of="rebound-angle" x="[^"]+" y="([^"]+)"/.exec(svg)[1]);
    const legHeight = Number(/data-component="along" data-of="rebound"[^>]*y1="([^"]+)"/.exec(svg)[1]);
    assert.ok(labelBaseline - 14 > legHeight, `the label's top (${labelBaseline - 14}) is below the leg (${legHeight})`);
  }
});

test('obliqueImpact tilts the surface for a slope, and draws a corner off two cushions from the coefficients', () => {
  const slope = SAMPLES.obliqueImpactSlope();
  assert.match(slope, /data-slope="30" data-approach-angle="60" data-rebound-angle="40"/);
  assert.match(slope, /data-horizontal="true"/);
  assert.match(slope, /data-label-of="slope"[^>]*>30°</);
  assert.doesNotMatch(slope, /data-component/);
  const corner = SAMPLES.obliqueImpactCorner();
  assert.match(corner, /data-kind="corner" data-approach-angle="35" data-restitution="0.6,0.9"/);
  assert.deepEqual(attrs(corner, 'data-path'), ['approach', 'after-first', 'after-second']);
  assert.deepEqual(attrs(corner, 'data-cushion'), ['first', 'second']);
  const question = obliqueImpact({ slope: 20, slopeLabel: '20°', approach: { angle: 70, label: '7 m s^-1' }, ...meta('q') });
  assert.doesNotMatch(question, /data-angle-mark|data-path="rebound"/);
});

test('obliqueImpact draws two spheres at impact, with the line of centres and velocities before and after', () => {
  const svg = SAMPLES.obliqueImpactSpheres();
  assert.match(svg, /data-figure="obliqueImpact" data-kind="spheres" data-before="40,rest" data-after="75,0"/);
  assert.deepEqual(attrs(svg, 'data-line-of-centres'), ['before', 'after']);
  assert.deepEqual(attrs(svg, 'data-row-name'), ['before', 'after']);
  assert.deepEqual(attrs(svg, 'data-path'), ['before', 'after', 'after']);
  assert.deepEqual(attrs(svg, 'data-at-rest'), ['B']);
  assert.deepEqual(attrs(svg, 'data-angle-mark'), ['before-A', 'after-A']);
  // the drawn directions are the data: A arrives moving at 40 degrees to the line of centres, leaves at 75; B leaves along it
  const direction = (row, of) => {
    const [x1, y1, x2, y2] = new RegExp(`data-path="${row}" data-of="${of}"[^>]*><line[^>]*x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)"`).exec(svg).slice(1).map(Number);
    return (Math.atan2(y1 - y2, x2 - x1) * 180) / Math.PI; // anticlockwise from the line of centres, the page's y running down
  };
  assert.ok(Math.abs(direction('before', 'A') - 40) < 0.05);
  assert.ok(Math.abs(direction('after', 'A') - 75) < 0.05);
  assert.ok(Math.abs(direction('after', 'B')) < 0.05);
  // the spheres touch: their centres are two radii apart on the line of centres
  const centres = [...svg.matchAll(/<circle class="body-block" cx="([^"]+)" cy="([^"]+)" r="([^"]+)"/g)].map((m) => m.slice(1).map(Number));
  assert.equal(centres.length, 4);
  assert.ok(Math.abs(centres[1][0] - centres[0][0] - 2 * centres[0][2]) < 0.01 && centres[0][1] === centres[1][1]);
  // every label and arrow stays inside the 720-wide picture
  for (const [, x] of svg.matchAll(/ x[12]?="([^"]+)"/g)) assert.ok(Number(x) >= 0 && Number(x) <= 720, x);
  assert.match(svg, /data-key="velocity"[\s\S]*data-key="line-of-centres"/);
  // a Before row only, and the existing kinds are unchanged by the new one
  const beforeOnly = obliqueImpact({ kind: 'spheres', spheres: [{ label: 'A', mass: '1 kg', before: { angle: 30, label: 'u' } }, { label: 'B', mass: '1 kg', before: { angle: 150, label: 'w' } }], ...meta('b') });
  assert.match(beforeOnly, /data-before="30,150"(?! data-after)/);
  assert.deepEqual(attrs(beforeOnly, 'data-row-name'), ['before']);
});

test('obliqueImpact refuses bad sphere data', () => {
  const sphere = (label, before, after) => ({ label, mass: 'm', before, ...(after === undefined ? {} : { after }) });
  const draw = (spheres) => () => obliqueImpact({ kind: 'spheres', spheres, ...meta('x') });
  assert.throws(draw([sphere('A', null)]), /spheres are \[first, second\]/);
  assert.throws(draw([sphere('A', null), sphere('A', null)]), /different labels/);
  assert.throws(draw([{ label: 'A', mass: 'm' }, sphere('B', null)]), /needs before/);
  assert.throws(draw([sphere('A', { angle: 200, label: 'u' }), sphere('B', null)]), /at most 180/);
  assert.throws(draw([sphere('A', { angle: 0, label: 'u', angleLabel: 'a' }), sphere('B', null)]), /no angle to mark/);
  assert.throws(draw([sphere('A', { angle: 30, label: '' }), sphere('B', null)]), /label/);
  assert.throws(draw([sphere('A', { angle: 30, label: 'u' }, null), sphere('B', null)]), /both spheres or for neither/);
});

test('obliqueImpact refuses bad data', () => {
  const approach = { angle: 40, label: 'u' };
  assert.throws(() => obliqueImpact({ kind: 'balls', approach, ...meta('x') }), /kind is surface, corner or spheres/);
  assert.throws(() => obliqueImpact({ ...meta('x') }), /needs the approach/);
  assert.throws(() => obliqueImpact({ approach: { angle: 90, label: 'u' }, ...meta('x') }), /between 0 and 90/);
  assert.throws(() => obliqueImpact({ approach: { angle: 40, label: '' }, ...meta('x') }), /label/);
  assert.throws(() => obliqueImpact({ approach, rebound: { angle: 0, label: 'v' }, ...meta('x') }), /between 0 and 90/);
  assert.throws(() => obliqueImpact({ approach, slope: 70, ...meta('x') }), /slope is 0 to 60/);
  assert.throws(() => obliqueImpact({ approach, slopeLabel: '10°', ...meta('x') }), /needs a slope/);
  assert.throws(() => obliqueImpact({ approach: { ...approach, components: ['a'] }, ...meta('x') }), /along, perpendicular/);
  assert.throws(() => obliqueImpact({ kind: 'corner', approach, restitution: [0.5], afterLabels: ['a', 'b'], ...meta('x') }), /restitution \[e1, e2\]/);
  assert.throws(() => obliqueImpact({ kind: 'corner', approach, restitution: [0.5, 1.2], afterLabels: ['a', 'b'], ...meta('x') }), /at most 1/);
  assert.throws(() => obliqueImpact({ kind: 'corner', approach, restitution: [0.5, 0.5], ...meta('x') }), /afterLabels/);
  assert.throws(() => obliqueImpact({ approach, id: 'x', title: '', desc: 'd' }), /title/);
});

const PINNED = {
  verticalOutcomes: '50b1469fdc514190',
  lamina: '652fc6aa43aa7bf0',
  laminaLine: '1b7c2b481cb6cd14',
  laminaTilted: '312c4e8b01dbf5a1',
  laminaTriangle: 'b791fd5dc9e6ce87',
  springLine: '647caf9e3ad6b912',
  springLineSpring: 'ede3bd0f6024e398',
  springLineHorizontal: '32dab2f84b124090',
  springLineSlack: 'cb1b863be93a97ec',
  springLineZeroLevel: 'db5534b7deb86ce2',
  circleFromAbove: '8329737e167beb82',
  circleFromAboveCentreC: '57cf2b2809360973',
  circleFromAboveChange: 'a42d20a6ad5bea23',
  collisionLine: '6ed3a2489ebc0414',
  collisionLineImpulses: 'f2ebf99ed13fdfc3',
  collisionLineWall: '6db7e49d3c1328d6',
  conicalPendulum: 'ccec6c01036d6eef',
  conicalPendulumBanked: '74b849463e7770db',
  conicalPendulumCone: 'e53195c47d5e7a8e',
  conicalPendulumRing: 'a07407db82d17a86',
  conicalPendulumTable: 'dece93474ff75f68',
  conicalPendulumTwoStrings: 'a7bf96d93e4a8c6c',
  collisionLineRelative: 'b70f017602a6db7a',
  collisionLineWallRelative: 'a8ad6e73b4258c87',
  collisionLineStages: '01b7651f23a3656f',
  energyBars: '6730f2cbe84bfa97',
  energyBarsHidden: '29265c003d887eff',
  forceGraph: 'd21fe1c18a822211',
  forceGraphDistance: '9c952dc9cd8fb223',
  forceGraphSpeed: '2c64175cc170f3f4',
  momentumTriangle: 'e2d2bd9ad68bb731',
  momentumTriangleComponents: '7a8d0f4313ed340d',
  momentumTriangleTurn: '547498073c15df52',
  verticalCircle: 'a546f29c96013063',
  verticalCircleTop: 'f1422cb0ac42081b',
  verticalCircleHoop: 'c95789002c201b93',
  verticalCircleLeaves: 'b5447d655fd2a04d',
  obliqueImpact: '325b17982840db44',
  obliqueImpactSlope: 'b189a5cf6c2328fb',
  obliqueImpactCorner: 'e7394315323e10bb',
  obliqueImpactSpheres: 'cf31958915dba63b',
  referenceCircle: '2c9b488b8617fdeb',
  referenceCircleSweep: 'f2247a162eb3a9a3',
  planetLine: '562d24565d16ce39',
  planetLineRising: '9ea23b384cac0975',
};

test('referenceCircle draws the point, its shadow at a cos(angle), the radius and the arrows: velocity dashed, accelerations dotted', () => {
  const svg = SAMPLES.referenceCircle();
  assert.match(svg, /data-figure="referenceCircle" data-angles="50"/);
  assert.equal(Number(attrs(svg, 'data-shadow')[0]).toFixed(4), Math.cos((50 * Math.PI) / 180).toFixed(4));
  assert.deepEqual(attrs(svg, 'data-velocity'), ['aω']);
  assert.deepEqual(attrs(svg, 'data-acceleration'), ['aω^2', 'ω^2x']);
  assert.deepEqual(attrs(svg, 'data-of'), ['point', 'shadow']);
  assert.match(svg, /class="motion-arrow velocity-arrow"/);
  assert.equal((svg.match(/class="motion-arrow acceleration-arrow"/g) ?? []).length, 3, "the point's, the shadow's and the key's");
  assert.match(svg, /data-angle-mark="angle"/);
  assert.match(svg, /data-shadow-label="x"/);
  assert.match(svg, /data-key="velocity"[\s\S]*data-key="acceleration"/);
  // the shadow's acceleration is the horizontal part of the point's: drawn left (towards O) for a point right of O
  const shadow = /<g class="motion-arrow-group" data-kind="acceleration" data-of="shadow"[^>]*><line[^>]*x1="([\d.]+)"[^>]*x2="([\d.]+)"/.exec(svg);
  assert.ok(Number(shadow[2]) < Number(shadow[1]), 'towards O');
});

test('referenceCircle with two points draws both shadows and the angle turned between them, anticlockwise', () => {
  const svg = SAMPLES.referenceCircleSweep();
  assert.match(svg, /data-angles="-113.58,-53.13" data-sweep-label="angle turned"/);
  assert.equal(attrs(svg, 'data-sweep')[0], String(Math.round((113.58 - 53.13) * 1e6) / 1e6));
  assert.deepEqual(attrs(svg, 'data-shadow-label'), ['-0.2', '0.3']);
  assert.deepEqual(attrs(svg, 'data-shadow').map((c) => (Number(c) * 0.5).toFixed(2)), ['-0.20', '0.30']);
  assert.doesNotMatch(svg, /data-kind=/, 'no arrows unless asked');
});

test('referenceCircle refuses bad data', () => {
  const base = { points: [{ angle: 40 }], ...meta('rx') };
  assert.throws(() => referenceCircle({ ...base, points: [] }), /one or two points/);
  assert.throws(() => referenceCircle({ ...base, points: [{ angle: 200 }] }), /at most 180/);
  assert.throws(() => referenceCircle({ ...base, points: [{ angle: 30 }, { angle: 30 }] }), /same angle/);
  assert.throws(() => referenceCircle({ ...base, sweep: { label: 'θ' } }), /joins two points/);
  assert.throws(() => referenceCircle({ ...base, arrows: { force: 'T' } }), /velocity, acceleration and shadow/);
  assert.throws(() => referenceCircle({ ...base, points: [{ angle: 85 }], arrows: { shadow: 'x' } }), /too short/);
  assert.throws(() => referenceCircle({ ...base, endLabels: ['-a'] }), /\[left, right\]/);
  assert.throws(() => referenceCircle({ ...base, title: '' }), /title/);
});

test('planetLine puts each body at its distance in planet radii, the pull solid towards O and the velocity dashed', () => {
  const svg = SAMPLES.planetLine();
  assert.match(svg, /data-figure="planetLine" data-bodies="3"/);
  const centre = Number(/<circle class="body-particle" cx="([\d.]+)"[^>]*data-point="centre"/.exec(svg)[1]);
  const radius = Number(/<circle class="body-block"[^>]* r="([\d.]+)" data-planet/.exec(svg)[1]);
  const particle = Number(/<circle class="body-particle" cx="([\d.]+)"[^>]*data-point="particle"/.exec(svg)[1]);
  assert.equal(particle - centre, 3 * radius, 'the body is 3 radii from O');
  assert.match(svg, /data-kind="force" data-direction="centre" data-force="k\/x\^2"/);
  assert.match(svg, /data-distance="x"/);
  assert.match(svg, /data-positive="out"/);
  const rising = SAMPLES.planetLineRising();
  assert.equal((rising.match(/data-kind="velocity" data-direction="out"/g) ?? []).length, 2);
  assert.match(rising, /velocity-arrow/, 'velocities dashed');
});

test('planetLine refuses bad data', () => {
  const base = { bodies: [{ at: 2 }], id: 'p', title: 'A figure', desc: 'In words.' };
  assert.throws(() => planetLine({ ...base, bodies: [] }), /one or two bodies/);
  assert.throws(() => planetLine({ ...base, bodies: [{ at: 0.5 }] }), /on or outside the surface/);
  assert.throws(() => planetLine({ ...base, bodies: [{ at: 9 }] }), /on or outside the surface/);
  assert.throws(() => planetLine({ ...base, bodies: [{ at: 2 }, { at: 3 }] }), /2\.2 planet radii/);
  assert.throws(() => planetLine({ ...base, bodies: [{ at: 2, velocity: { label: 'v', direction: 'up' } }] }), /"out" or "in"/);
  assert.throws(() => planetLine({ ...base, radiusLabel: '' }), /radius/);
  assert.throws(() => planetLine({ ...base, title: '' }), /title/);
});

test('every added figure is deterministic and its output is pinned', () => {
  assert.deepEqual(Object.keys(SAMPLES).sort(), Object.keys(PINNED).sort());
  for (const [name, draw] of Object.entries(SAMPLES)) {
    const first = draw();
    assert.equal(draw(), first, `${name} is deterministic`);
    const digest = createHash('sha256').update(first).digest('hex').slice(0, 16);
    assert.equal(digest, PINNED[name], `${name} digest`);
  }
});

test('largerTextOnPhones marks a finished figure, and refuses anything else', async () => {
  const { FIGURES } = await import('../src/book/fmech/figures/simple-harmonic-motion.mjs');
  for (const name of Object.keys(FIGURES)) assert.match(FIGURES[name](), /^<svg class="graph-svg mech-fig fig-phone-text"/, name);
  const { FIGURES: ladders } = await import('../src/book/fmech/figures/rigid-body-equilibrium.mjs');
  for (const name of Object.keys(ladders)) assert.match(ladders[name](), /^<svg class="graph-svg mech-fig fig-phone-text"/, name);
  assert.throws(() => fmech.largerTextOnPhones('<svg class="other"></svg>'), /finished figure/);
});

test('on a phone every Further Mechanics figure (not only the marked ones) has its text raised by book-fmech.css, and a graph keeps its axis names apart', async () => {
  const { readFileSync } = await import('node:fs');
  const css = readFileSync(new URL('../public/css/book-fmech.css', import.meta.url), 'utf8');
  assert.match(css, /@media \(max-width:520px\)\{[^@]*\.book\[class\*="strand-fm-"\] svg\.graph-svg\.mech-fig \.svg-t\{font-size:30px;\}/);
  assert.match(css, /data-figure="motionGraph"\] \.svg-t\[data-axis="y"\]\{transform:translate\(80px,0\);\}/);
});
