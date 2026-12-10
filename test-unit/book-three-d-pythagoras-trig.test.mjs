// The "3D Pythagoras and trigonometry" topic page. Every numeric answer key is recomputed here from the numbers in the
// question, by a different route from the page's own method: points get coordinates in space, the angle between a line
// and a plane comes from the plane's normal vector, and an angle between two lines comes from the dot product. A mistyped
// key, or a wrong-answer message whose value is really the right answer, fails.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'src', 'pages', 'courses', 'gcse', 'three-d-pythagoras-trig.html'), 'utf8');

// ---------- the page, split into questions ----------
const openings = [...html.matchAll(/<div class="q"([^>]*)>/g)];
const questions = openings.map((opening, index) => ({
  attributes: opening[1],
  markup: html.slice(opening.index, index + 1 < openings.length ? openings[index + 1].index : html.length),
})).map((question) => {
  // a question ends with its solution: anything after that (a worked example, a figure) belongs to the page, not to it
  const solutionEnd = question.markup.indexOf('</div>', question.markup.indexOf('<div class="solution">'));
  return { ...question, markup: solutionEnd === -1 ? question.markup : question.markup.slice(0, solutionEnd + 6) };
});
const plain = (text) => text.replace(/<[^>]+>/g, '').replace(/&deg;/g, ' deg').replace(/\s+/g, ' ');
const findQuestion = (needle) => {
  const matches = questions.filter((question) => plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(question.markup)?.[1] ?? '').includes(needle));
  assert.equal(matches.length, 1, `exactly one question contains "${needle}" (found ${matches.length})`);
  return matches[0];
};
const acceptedAnswers = (question) => (/data-answers="([^"]*)"/.exec(question.attributes)?.[1] ?? '').split(';').filter(Boolean);
const wrongValues = (question) => [...question.markup.matchAll(/<li data-if="([^"]*)">/g)].flatMap((match) => match[1].split(';'));

// ---------- 3D helpers (vectors, not the page's shadow triangles) ----------
const subtract = (p, q) => p.map((value, i) => value - q[i]);
const dot = (p, q) => p.reduce((sum, value, i) => sum + value * q[i], 0);
const length = (p) => Math.sqrt(dot(p, p));
const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
const degrees = (radians) => (radians * 180) / Math.PI;
const radians = (angle) => (angle * Math.PI) / 180;
const angleBetweenLines = (from, toA, toB) => degrees(Math.acos(dot(subtract(toA, from), subtract(toB, from)) / (length(subtract(toA, from)) * length(subtract(toB, from)))));
const angleLinePlane = (p, q, normal) => degrees(Math.asin(Math.abs(dot(subtract(q, p), normal)) / (length(subtract(q, p)) * length(normal))));
const anglePlanes = (normalA, normalB) => degrees(Math.acos(Math.abs(dot(normalA, normalB)) / (length(normalA) * length(normalB))));
const triangleArea = (a, b, c) => length(cross(subtract(b, a), subtract(c, a))) / 2;
const bisect = (f, lo, hi) => { for (let i = 0; i < 200; i += 1) { const mid = (lo + hi) / 2; if (f(mid) < 0) lo = mid; else hi = mid; } return (lo + hi) / 2; };

const BASE = [0, 0, 1]; const FRONT = [0, 1, 0]; const LEFT = [1, 0, 0];
// Cuboid ABCDEFGH with AB = l (x), BC = w (y), CG = h (z).
const cuboid = (l, w, h) => ({ A: [0, 0, 0], B: [l, 0, 0], C: [l, w, 0], D: [0, w, 0], E: [0, 0, h], F: [l, 0, h], G: [l, w, h], H: [0, w, h] });
// Wedge ABCDEF: rectangular base ABCD (AB = l, BC = w), vertical edges DE and CF of height h.
const wedge = (l, w, h) => ({ A: [0, 0, 0], B: [l, 0, 0], C: [l, w, 0], D: [0, w, 0], E: [0, w, h], F: [l, w, h] });
// Pyramid VABCD on a rectangle l by w, with V above the centre (or above A).
const pyramidCentre = (l, w, h) => ({ A: [0, 0, 0], B: [l, 0, 0], C: [l, w, 0], D: [0, w, 0], V: [l / 2, w / 2, h], M: [l / 2, w / 2, 0] });
const pyramidCorner = (l, w, h) => ({ A: [0, 0, 0], B: [l, 0, 0], C: [l, w, 0], D: [0, w, 0], V: [0, 0, h] });
// The angle a sloping face makes with the base: between the face's plane and the base.
const slopeAngle = (p, q, r) => anglePlanes(cross(subtract(q, p), subtract(r, p)), BASE);

const roundHalfUp = (value, places) => Math.floor(value * 10 ** places + 0.5) / 10 ** places;
const significant = (value, figures) => { const magnitude = Math.floor(Math.log10(Math.abs(value))); return roundHalfUp(value, figures - magnitude - 1); };

// ---------- each numeric key, recomputed ----------
const wedgeSlopeHeight = (width, slopeDegrees) => bisect((h) => { const s = wedge(10, width, h); return slopeAngle(s.A, s.B, s.F) - slopeDegrees; }, 0.001, 100);
const cuboidHeightForBaseAngle = (l, w, angleDegrees) => bisect((h) => { const c = cuboid(l, w, h); return angleLinePlane(c.A, c.G, BASE) - angleDegrees; }, 0.001, 100);
const mastHeightFromTwoElevations = (separation, elevationA, elevationB) => bisect((h) => Math.hypot(h / Math.tan(radians(elevationA)), h / Math.tan(radians(elevationB))) - separation, 0.001, 1000);
const surfaceUnfoldingShortest = (a, b, c) => Math.min(...[[a, b, c], [a, c, b], [b, c, a]].map(([x, y, z]) => Math.hypot(x + y, z)));

const KEYS = [
  ['shorter sides of 9 cm and 12 cm', () => Math.hypot(9, 12), 0],
  ['opposite the angle x and a side of 12 cm adjacent', () => degrees(Math.atan2(5, 12)), 1],
  ['sides of 6 cm, 7 cm and 8 cm. Find its largest angle', () => {
    // sides 6 and 7 meet at the origin O; turn the 7 cm side until the third side is 8 cm long
    const P = [6, 0, 0];
    const turn = bisect((angle) => length(subtract([7 * Math.cos(angle), 7 * Math.sin(angle), 0], P)) - 8, 0, Math.PI);
    return degrees(turn);
  }, 1],
  ['9 cm and 12 cm, with an angle of 35', () => 0.5 * 9 * 12 * Math.sin(radians(35)), 1],
  ['AB = 8 cm, BC = 7 cm and CG = 6 cm. Find the angle between AG and the front face', () => { const c = cuboid(8, 7, 6); return angleLinePlane(c.A, c.G, FRONT); }, 1],
  ['AB = 9 cm, BC = 6 cm and CG = 12 cm. Find the angle between AG and the left face', () => { const c = cuboid(9, 6, 12); return angleLinePlane(c.A, c.G, LEFT); }, 1],
  ['AB = 20 cm, BC = 21 cm and CG = 16 cm. Find the angle between the line BH', () => { const c = cuboid(20, 21, 16); return angleLinePlane(c.B, c.H, BASE); }, 1],
  ['6 m long (AB), 4 m wide (BC) and 3 m high (CG)', () => { const c = cuboid(6, 4, 3); return angleLinePlane(c.A, c.G, FRONT); }, 1],
  ['BC = 15 cm and DE = 8 cm. Find the angle that the sloping face', () => { const s = wedge(9, 15, 8); return slopeAngle(s.A, s.B, s.F); }, 1],
  ['AB = 9 cm, BC = 12 cm and CF = 8 cm. Find the length of the line AF', () => { const s = wedge(9, 12, 8); return length(subtract(s.F, s.A)); }, 0],
  ['AB = 7 cm, BC = 24 cm and DE = 20 cm. Find the angle between the line BE', () => { const s = wedge(7, 24, 20); return angleLinePlane(s.B, s.E, BASE); }, 1],
  ['6 m long (AB) and 4.5 m wide (BC)', () => { const s = wedge(6, 4.5, 2.7); return angleLinePlane(s.A, s.F, BASE); }, 1],
  ['AB = 6 cm, BC = 7 cm and VA = 6 cm. Find the length of the edge VC', () => { const p = pyramidCorner(6, 7, 6); return length(subtract(p.V, p.C)); }, 0],
  ['AB = 9 cm and VA = 12 cm. Find the angle between the edge VB', () => { const p = pyramidCorner(9, 5, 12); return angleLinePlane(p.V, p.B, BASE); }, 1],
  ['square base of side 14 cm. V is directly above the centre of the base, at a height of 9 cm', () => { const p = pyramidCentre(14, 14, 9); return slopeAngle(p.V, p.A, p.B); }, 1],
  ['side 16 cm. Its top point V is directly above the centre of the base, at a height of 15 cm', () => { const p = pyramidCentre(16, 16, 15); return triangleArea(p.V, p.A, p.B); }, 0],
  ['square base of side 6 m. The sloping faces make an angle of 55', () => bisect((h) => { const p = pyramidCentre(6, 6, h); return slopeAngle(p.V, p.A, p.B) - 55; }, 0.001, 100), 1],
  ['The space diagonals AG and BH cross at the centre O', () => { const c = cuboid(6, 8, 24); const O = c.G.map((g) => g / 2); return angleBetweenLines(O, c.A, c.B); }, 1],
  ['square base of side 8 cm. V is directly above the centre of the base, at a height of 9 cm. Find the angle AVB', () => { const p = pyramidCentre(8, 8, 9); return angleBetweenLines(p.V, p.A, p.B); }, 1],
  ['ABCDEFGH is a cube of side 6 cm. Work out the area of triangle ACF', () => { const c = cuboid(6, 6, 6); return triangleArea(c.A, c.C, c.F); }, 1],
  ['rectangular base, 6 cm by 8 cm. V is directly above the centre M of the base, at a height of 12 cm. Find the angle AVC', () => { const p = pyramidCentre(6, 8, 12); return angleBetweenLines(p.V, p.A, p.C); }, 1],
  ['AB = 120 m. The angle of elevation of P from A is 26', () => mastHeightFromTwoElevations(120, 26, 35), 1],
  ['A and B are 100 m apart on level ground', () => {
    // A at the origin, B 100 m along x. T lies on the ray from A at 35 degrees, where the angle at B is 50 degrees.
    const B = [100, 0, 0];
    const footOnRay = (distanceFromA) => [distanceFromA * Math.cos(radians(35)), distanceFromA * Math.sin(radians(35)), 0];
    const distanceAT = bisect((t) => degrees(Math.atan2(footOnRay(t)[1], 100 - footOnRay(t)[0])) - 50, 1, 99);
    return length(footOnRay(distanceAT)) * Math.tan(radians(20)) + 0 * B[0];
  }, 1],
  ['45 m high, the angle of depression of a boat at B is 33', () => 45 / Math.tan(radians(21)) - 45 / Math.tan(radians(33)), 1],
  ['PT is 12 m high. A and B are on level ground with angle ATB = 90', () => {
    const midpoint = [12, 35, 0]; // A = (24, 0, 0), B = (0, 70, 0), T at the origin
    return angleLinePlane(midpoint, [0, 0, 12], BASE);
  }, 1],
  ['AB = 8 cm and BC = 6 cm. The angle between AG and the base ABCD is 40', () => cuboidHeightForBaseAngle(8, 6, 40), 1],
  ['AB = 3 cm and BC = 4 cm. The space diagonal AG is 13 cm', () => bisect((h) => length(subtract(cuboid(3, 4, h).G, cuboid(3, 4, h).A)) - 13, 0.001, 100), 0],
  ['square base of side 16 cm. V is directly above the centre M of the base. Each sloping edge', () => bisect((h) => length(subtract(pyramidCentre(16, 16, h).V, pyramidCentre(16, 16, h).A)) - 17, 0.001, 100), 1],
  ['angle of 25 deg with the ground, and the base is 4 m wide', () => wedgeSlopeHeight(4, 25), 1],
  ['A box measures 7 cm by 9 cm by 11 cm', () => { const c = cuboid(7, 9, 11); return length(subtract(c.G, c.A)); }, 1],
  ['rectangular base, 16 cm by 12 cm. V is directly above the centre of the base, at a height of 21 cm', () => { const p = pyramidCentre(16, 12, 21); return angleLinePlane(p.A, p.V, BASE); }, 1],
  ['sloping face ABFE that makes an angle of 35', () => { const h = wedgeSlopeHeight(3.2, 35); const s = wedge(10, 3.2, h); return length(subtract(s.E, s.A)); }, 1],
  ['ABCDEFGH is a cube of side 4 cm. Find the angle between the space diagonal AG and the front face', () => { const c = cuboid(4, 4, 4); return angleLinePlane(c.A, c.G, FRONT); }, 1],
  ['AB = 7 cm, BC = 24 cm and DE = 60 cm. Find the length of the line BE', () => { const s = wedge(7, 24, 60); return length(subtract(s.E, s.B)); }, 0],
  ['AB = 16 cm, BC = 12 cm and AE = 9 cm', () => { const c = cuboid(16, 12, 9); return angleLinePlane(c.C, c.E, BASE); }, 1],
  ['AB = 48 cm and BC = 14 cm. V is directly above the centre of the base, at a height of 32 cm', () => { const p = pyramidCentre(48, 14, 32); return angleLinePlane(p.A, p.V, BASE); }, 1],
  ['PT is a vertical mast, 25 m high', () => {
    const groundA = 25 / Math.tan(radians(32)); const groundB = 25 / Math.tan(radians(25));
    const A = [groundA, 0, 0]; const B = [groundB * Math.cos(radians(110)), groundB * Math.sin(radians(110)), 0];
    return significant(length(subtract(A, B)), 3);
  }, 'sf3'],
  ['An ant walks over the outside surfaces of the box', () => surfaceUnfoldingShortest(3, 4, 12), 1],
];

for (const [needle, expected, places] of KEYS) {
  test(`key recomputed: ${needle}`, () => {
    const question = findQuestion(needle);
    const [first] = acceptedAnswers(question);
    assert.ok(first, 'the question has a data-answers key');
    const exact = expected();
    const rounded = places === 'sf3' ? exact : roundHalfUp(exact, places);
    assert.equal(Number(first), places === 'sf3' ? significant(exact, 3) : rounded, `${needle}: key ${first}, recomputed ${exact}`);
    assert.ok(acceptedAnswers(question).every((answer) => Number(answer) === Number(first)), 'every accepted spelling is the same number');
    assert.ok(!wrongValues(question).some((value) => Number(value) === Number(first)), 'no wrong-answer message is really the right answer');
  });
}

test('the mast with a right angle at the foot: AB comes out of Pythagoras on the two ground distances', () => {
  // worked and faded examples on the page (not questions): recompute their displayed results
  assert.equal(roundHalfUp(Math.hypot(30 / Math.tan(radians(24)), 30 / Math.tan(radians(37))), 1), 78.3);
  assert.equal(roundHalfUp(Math.hypot(20 / Math.tan(radians(30)), 20 / Math.tan(radians(45))), 1), 40);
});

test('the worked and faded results on the page are recomputed from coordinates', () => {
  const front = cuboid(12, 4, 3); assert.equal(roundHalfUp(angleLinePlane(front.A, front.G, FRONT), 1), 17.9);
  const left = cuboid(15, 6, 8); assert.equal(roundHalfUp(angleLinePlane(left.A, left.G, LEFT), 1), 56.3);
  const slope = wedge(10, 6, 4); assert.equal(roundHalfUp(angleLinePlane(slope.A, slope.F, BASE), 1), 18.9);
  const slope2 = wedge(24, 7, 10); assert.equal(roundHalfUp(angleLinePlane(slope2.A, slope2.F, BASE), 1), 21.8);
  const corner = pyramidCorner(12, 16, 15); assert.equal(roundHalfUp(angleLinePlane(corner.V, corner.C, BASE), 1), 36.9);
  const corner2 = pyramidCorner(5, 12, 26); assert.equal(roundHalfUp(angleLinePlane(corner2.V, corner2.C, BASE), 1), 63.4);
  const faceDiagonals = cuboid(6, 8, 6); assert.equal(roundHalfUp(angleBetweenLines(faceDiagonals.A, faceDiagonals.C, faceDiagonals.F), 1), 64.9);
  const faceDiagonals2 = cuboid(4, 3, 12); assert.equal(roundHalfUp(angleBetweenLines(faceDiagonals2.A, faceDiagonals2.C, faceDiagonals2.F), 1), 75.3);
  assert.equal(roundHalfUp(cuboidHeightForBaseAngle(15, 8, 25), 1), 7.9);
});

test('the lesson hooks quote results that recompute', () => {
  const box = cuboid(10, 24, 7);
  assert.equal(roundHalfUp(angleLinePlane(box.A, box.G, BASE), 1), 15.1);
  assert.equal(roundHalfUp(angleLinePlane(box.A, box.G, FRONT), 1), 63.0);
  const doorstop = wedge(14, 48, 30);
  assert.equal(roundHalfUp(angleLinePlane(doorstop.A, doorstop.F, BASE), 1), 31.0);
  assert.equal(roundHalfUp(slopeAngle(doorstop.A, doorstop.B, doorstop.F), 1), 32.0);
  const pyramid = pyramidCentre(30, 30, 25);
  assert.equal(roundHalfUp(angleLinePlane(pyramid.A, pyramid.V, BASE), 1), 49.7);
  assert.equal(roundHalfUp(slopeAngle(pyramid.V, pyramid.A, pyramid.B), 1), 59.0);
  const cube = cuboid(5, 5, 5); assert.equal(roundHalfUp(angleBetweenLines(cube.A, cube.C, cube.F), 1), 60);
  const longBox = cuboid(5, 5, 10); assert.equal(roundHalfUp(angleBetweenLines(longBox.A, longBox.C, longBox.F), 1), 71.6);
  const mastAB = Math.hypot(40 / Math.tan(radians(35)), 40 / Math.tan(radians(55)));
  assert.equal(roundHalfUp(mastAB, 1), 63.6);
  assert.equal(roundHalfUp(degrees(Math.atan2(40, mastAB / 2)), 1), 51.5);
});

// ---------- the shape of the page ----------
test('the page has the structure every topic needs', () => {
  assert.ok(questions.length >= 40, `${questions.length} questions`);
  assert.ok((html.match(/<section class="ckw"/g) ?? []).length >= 8, 'a Check-your-knowledge set after every chunk');
  assert.ok(html.includes('<section class="flip-section">'), 'a Flip it section');
  assert.ok(html.includes('<h2>Spot the mistake</h2>') && html.includes('<h2>Exam style</h2>'));
  for (const question of questions) {
    assert.match(question.markup, /<ol class="ladder">(<li>[\s\S]*?<\/li>){2,}<\/ol>/, 'a "Help, I am stuck" ladder of at least two hints');
    assert.match(question.markup, /<div class="solution">/, 'a worked solution');
    if (/ABCDEFGH|ABCDEF|VABCD|mast|tower|wedge|box|room/.test(plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(question.markup)?.[1] ?? ''))) {
      assert.match(question.markup, /<figure class="figure qfig">/, 'a question about a solid or a mast carries a figure');
    }
  }
  const numericQuestions = questions.filter((question) => /data-answers="/.test(question.attributes) && !/data-type="mc"/.test(question.attributes));
  assert.ok(numericQuestions.filter((question) => wrongValues(question).length > 0).length >= numericQuestions.length - 2, 'wrong-answer messages on the numeric questions');
});

test('every figure has a title and a description that do not give an answer, and a unique id', () => {
  const figures = [...html.matchAll(/<svg[^>]*aria-labelledby="([^"]+)"[^>]*><title id="([^"]+)">([^<]*)<\/title><desc id="([^"]+)">([^<]*)<\/desc>/g)];
  assert.ok(figures.length >= 40, `${figures.length} figures`);
  const ids = figures.map((match) => match[2]);
  assert.equal(new Set(ids).size, ids.length, 'figure ids are unique');
  for (const match of figures) {
    assert.equal(match[1], `${match[2]} ${match[4]}`, 'aria-labelledby names the title and the description');
  }
});

// ---------- the figures agree with the words ----------
const figuresIn = (markup) => [...markup.matchAll(/<figure class="figure qfig[^"]*"><svg[^>]*>[\s\S]*?<\/svg>/g)].map((match) => {
  const svg = match[0];
  return {
    id: /<title id="([^"]+)-t"/.exec(svg)?.[1] ?? '?',
    desc: /<desc id="[^"]+">([^<]*)<\/desc>/.exec(svg)?.[1] ?? '',
    labels: [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((label) => label[1].trim()),
    svg,
  };
});
const allFigures = figuresIn(html);

test('every "marked x", "marked N degrees" and question mark that a figure description mentions is drawn in the figure', () => {
  assert.ok(allFigures.length >= 50, `${allFigures.length} figures found`);
  for (const figure of allFigures) {
    const where = `${figure.id}: ${figure.desc}`;
    if (/marked x\b/.test(figure.desc)) assert.ok(figure.labels.includes('x'), `no x label (${where})`);
    if (/question mark/.test(figure.desc)) assert.ok(figure.labels.includes('?'), `no ? label (${where})`);
    for (const [, degreesGiven] of figure.desc.matchAll(/(\d+(?:\.\d+)?) degrees/g)) {
      assert.ok(figure.labels.includes(`${degreesGiven}&deg;`), `no ${degreesGiven} degree label (${where})`);
    }
    for (const label of figure.labels) assert.notEqual(label, '', `an empty text label (${where})`);
  }
});

// Numbers in a stem that are not facts about the figure, with the reason. Keyed by figure id.
const STEM_NUMBERS_NOT_DRAWN = new Map([
  ['td40', ['10 cm', '72 cm', '14.1 cm']], // the numbers in Dev's working, which the question asks you to check
  ['td41', ['67.4 m', '39.8 m', '107.2 m']], // the numbers in Ana's working, which the question asks you to check
]);
const quantitiesInStem = (stem) => [
  ...[...stem.matchAll(/(?<![\w;.])(\d+(?:\.\d+)?) ?(cm|m)(?![\w&])/g)].map((match) => `${match[1]} ${match[2]}`),
  ...[...stem.matchAll(/(\d+(?:\.\d+)?)&deg;/g)].map((match) => `${match[1]}&deg;`),
];

test('every length and angle given in a question stem is labelled in its figure', () => {
  const problems = [];
  for (const question of questions) {
    const figures = figuresIn(question.markup);
    if (figures.length === 0) continue;
    const stem = /<p class="qtext">([\s\S]*?)<\/p>/.exec(question.markup)?.[1] ?? '';
    const drawn = new Set(figures.flatMap((figure) => figure.labels));
    for (const quantity of quantitiesInStem(stem)) {
      const isRightAngleMark = quantity === '90&deg;' && figures.some((figure) => figure.svg.includes('<polyline'));
      if (!drawn.has(quantity) && !isRightAngleMark && !(STEM_NUMBERS_NOT_DRAWN.get(figures[0].id) ?? []).includes(quantity)) {
        problems.push(`${figures[0].id}: "${quantity}" is in the stem but not in the figure (${plain(stem).slice(0, 60)})`);
      }
    }
  }
  assert.deepEqual(problems, []);
});

// ---------- the arithmetic in the solutions ----------
const TRIG = { sin: Math.sin, cos: Math.cos, tan: Math.tan };
const evaluablePrefix = (piece) => {
  const prepared = piece
    .replace(/(sin|cos|tan)&sup2; ?(\d+(?:\.\d+)?)&deg;/g, (_, fn, angle) => `(${TRIG[fn](radians(Number(angle)))})**2`)
    .replace(/(sin|cos|tan) ?(\d+(?:\.\d+)?)&deg;/g, (_, fn, angle) => `(${TRIG[fn](radians(Number(angle)))})`)
    .replace(/(\d+(?:\.\d+)?)&sup2;/g, '($1**2)')
    .replace(/\{frac:(\d+(?:\.\d+)?)(?:&hellip;)?\/(\d+(?:\.\d+)?)(?:&hellip;)?\}/g, '($1/$2)')
    .replace(/&times;/g, '*').replace(/&divide;/g, '/').replace(/&minus;/g, '-')
    .replace(/&radic;(\d+(?:\.\d+)?)/g, 'Math.sqrt($1)');
  const match = /^\s*([\d(][\d.\s+\-*/()Mathsqrt]*?)\s*(&hellip;)?(?=\s*(?:$|[,;]|\s[a-zA-Z]|\s*\.\s|\.$))/.exec(prepared);
  if (!match) return null;
  const expression = match[1].trim();
  if (!/[\d)]$/.test(expression)) return null;
  const decimals = /^\d+\.(\d+)$/.exec(expression)?.[1].length ?? (/^\d+$/.test(expression) ? 0 : null);
  try {
    const value = Function(`"use strict"; return (${expression});`)();
    if (!Number.isFinite(value)) return null;
    const unit = decimals === null ? Math.abs(value) * 5e-4 : Math.max(10 ** -decimals, 0.5 * (decimals === 0 ? 1 : 0));
    return { expression, value, tolerance: decimals === null ? unit : unit };
  } catch { return null; }
};

const solutionLines = (question) => plain(/<div class="solution">([\s\S]*?)<\/div>/.exec(question.markup)?.[1] ?? '');
const rawSolution = (question) => /<div class="solution">([\s\S]*?)<\/div>/.exec(question.markup)?.[1] ?? '';

test('in every solution, the sides of each "a = b = c" chain of arithmetic agree', () => {
  let chainsChecked = 0;
  const problems = [];
  for (const question of questions) {
    const text = rawSolution(question).replace(/<[^>]+>/g, '');
    for (const sentence of text.split(/\.\s+|[,;]\s+(?:so|and|which|then|but)\s|\s+and\s|;\s+/)) {
      const pieces = sentence.split(' = ');
      if (pieces.length < 3) continue;
      const evaluated = pieces.map((piece, index) => (index === 0 ? null : evaluablePrefix(piece))).filter(Boolean);
      if (evaluated.length < 2) continue;
      chainsChecked += 1;
      const [first, ...rest] = evaluated;
      for (const other of rest) {
        if (Math.abs(first.value - other.value) > Math.max(first.tolerance, other.tolerance)) {
          problems.push(`${sentence.slice(0, 120)}  ->  ${first.expression} is ${first.value}, but ${other.expression} is ${other.value}`);
        }
      }
    }
  }
  assert.ok(chainsChecked >= 10, `only ${chainsChecked} chains were evaluated`);
  assert.deepEqual(problems, []);
});

test('the two-point mast solution (cosine rule for AB) and the common-factor solution have the right intermediate values', () => {
  const triangleTwoSides = (a, b, includedDegrees) => a * a + b * b - 2 * a * b * Math.cos(radians(includedDegrees));
  const atA = 25 / Math.tan(radians(32)); const atB = 25 / Math.tan(radians(25));
  const solution = plain(findQuestion('angle of elevation of P from A is 32').markup.match(/<div class="solution">[\s\S]*?<\/div>/)[0]);
  assert.ok(solution.includes(`${triangleTwoSides(atA, atB, 110).toFixed(1)}`), `the solution quotes ${triangleTwoSides(atA, atB, 110).toFixed(1)}`);
  const cotSquared = (angle) => 1 / Math.tan(radians(angle)) ** 2;
  const mastSolution = plain(rawSolution(findQuestion('angle of elevation of P from A is 26')));
  for (const value of [cotSquared(26), cotSquared(35), cotSquared(26) + cotSquared(35)]) {
    assert.ok(mastSolution.includes(value.toFixed(4)), `the solution quotes ${value.toFixed(4)}`);
  }
});
