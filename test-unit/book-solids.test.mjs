// The "3D solids" topic (src/pages/courses/gcse/solids.html): every key, slip, faded-example blank and
// "number in front of the pi" is recomputed here from first principles, so a wrong key fails the suite.
// The formulas below are written out again on purpose, separately from the page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { matches } from '../public/js/book-answer.mjs';

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'pages', 'courses', 'gcse', 'solids.html'), 'utf8');

const plain = (fragment) => fragment.replace(/<[^>]+>/g, ' ').replace(/&times;/g, 'x').replace(/&[a-z0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();
const questions = [...html.matchAll(/<div class="q"([^>]*)>/g)].map((opening, index, all) => {
  const body = html.slice(opening.index, index + 1 < all.length ? all[index + 1].index : html.length);
  const answers = /data-answers="([^"]*)"/.exec(opening[1])?.[1];
  return {
    attrs: opening[1],
    body,
    text: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(body)?.[1] ?? ''),
    keys: answers === undefined ? [] : answers.split(';').map((token) => token.trim()),
    slips: [...body.matchAll(/<li data-if="([^"]*)">([^<]*)/g)].map((m) => ({ values: m[1].split(';').map((token) => token.trim()), message: m[2] })),
  };
});
const find = (pattern) => {
  const found = questions.filter((question) => pattern.test(question.text));
  assert.equal(found.length, 1, `${pattern} matches ${found.length} questions`);
  return found[0];
};
const number = (token) => (/^\d+\/\d+$/.test(token) ? Number(token.split('/')[0]) / Number(token.split('/')[1]) : Number(token));
const approx = (a, b) => Math.abs(a - b) < 1e-9;
const round1 = (x) => Math.round(x * 10) / 10;

// ---- solids from first principles ----
const prism = (sides) => ({ faces: sides + 2, vertices: 2 * sides, edges: 3 * sides });
const pyramid = (sides) => ({ faces: sides + 1, vertices: sides + 1, edges: 2 * sides });
const eulerHolds = (s) => s.faces + s.vertices - s.edges === 2;
// Volumes and areas, as the number in front of pi where the answer is in terms of pi.
const pyramidVolume = (baseArea, height) => (baseArea * height) / 3;
const coneVolume = (r, h) => (r * r * h) / 3;
const coneCurved = (r, l) => r * l;
const sphereVolume = (r) => (4 * r ** 3) / 3;
const sphereArea = (r) => 4 * r * r;
const cylinderVolume = (r, h) => r * r * h;
const slantHeight = (r, h) => Math.hypot(r, h);
// A frustum made from a cone of base radius R and a smaller top radius r, height h.
const frustum = (R, r, h) => {
  const wholeHeight = h / (1 - r / R);
  return { wholeHeight, whole: coneVolume(R, wholeHeight), small: coneVolume(r, wholeHeight - h), slantWhole: slantHeight(R, wholeHeight), slantSmall: slantHeight(r, wholeHeight - h) };
};

// One entry per numeric question: how to find it, the key worked out from scratch, and every slip worked out.
const PI = Math.PI;
const sandCone = coneVolume(1.5, 1.2) * PI;
const lamp = frustum(15, 10, 12);
const bucket = frustum(18, 12, 10);
const flowerpot = frustum(10, 5, 9);
const bigFrustum = frustum(9, 3, 8);
const curvedFrustum = frustum(18, 9, 12);
// A solid with 12 pentagon faces and 20 vertices (a dodecahedron): each edge is shared by 2 faces.
const dodecahedron = { faces: 12, vertices: 20, edges: (12 * 5) / 2 };
const toySlant = slantHeight(16, 30);
const CASES = [
  // 1. faces, edges, vertices
  { q: /How many edges does a cube have/, key: prism(4).edges, slips: [prism(4).vertices, prism(4).faces] },
  { q: /prism has an octagon \(8 sides\) at each end/, key: prism(8).vertices, slips: [8, prism(8).faces, prism(8).edges] },
  { q: /How many edges does this square-based pyramid have/, key: pyramid(4).edges, slips: [pyramid(4).faces, 4] },
  { q: /hexagonal prism has two hexagon ends/, key: prism(6).edges, slips: [prism(6).vertices, prism(6).faces] },
  { q: /faces plus the number of vertices minus/, key: dodecahedron.edges, slips: [dodecahedron.faces + dodecahedron.vertices + 2, dodecahedron.faces + dodecahedron.vertices] },
  // 2. nets
  { q: /Which number is opposite the 2/, key: 7 - 2, slips: [1, 3, 6] },
  { q: /total area of its net\? Answer in cm/, key: 2 * (5 * 3 + 5 * 2 + 3 * 2), slips: [5 * 3 + 5 * 2 + 3 * 2, 5 * 3 * 2] },
  { q: /net of a square-based pyramid. The square has sides of 6 cm/, key: 6 * 6 + 4 * (0.5 * 6 * 5), slips: [6 * 6 + 4 * (6 * 5), 4 * (0.5 * 6 * 5), 6 * 6 + 0.5 * 6 * 5] },
  // 3. pyramids
  { q: /square base with sides of 9 cm. Its perpendicular height is 11 cm/, key: pyramidVolume(81, 11), slips: [81 * 11, 9 * 11 / 3, 9 * 11] },
  { q: /rectangular base 8 cm by 6 cm/, key: pyramidVolume(8 * 6, 9), slips: [8 * 6 * 9, (8 * 6 * 9) / 2] },
  { q: /triangular base. The triangle has two sides of 6 cm and 8 cm/, key: pyramidVolume(0.5 * 6 * 8, 10), slips: [0.5 * 6 * 8 * 10, pyramidVolume(6 * 8, 10)] },
  { q: /sloping faces are 13 cm high/, key: pyramidVolume(10 * 10, 12), slips: [round1(pyramidVolume(100, 13)), 100 * 12] },
  { q: /tent is a square-based pyramid/, key: pyramidVolume(3 * 3, 2.4), slips: [3 * 3 * 2.4, 2.4] },
  // 4. cones (volume)
  { q: /radius of 6 cm and a perpendicular height of 9 cm. Its volume is/, key: coneVolume(6, 9), slips: [6 * 6 * 9, (6 * 9) / 3] },
  { q: /diameter of 22 cm and a perpendicular height of 3 cm/, key: coneVolume(11, 3), slips: [coneVolume(22, 3), 11 * 11 * 3] },
  { q: /radius of 4.5 cm and a perpendicular height of 10 cm/, key: round1(coneVolume(4.5, 10) * PI), slips: [round1(4.5 * 4.5 * 10 * PI), round1(((4.5 * 10) / 3) * PI)] },
  { q: /waffle cone is 12 cm tall/, key: round1(coneVolume(3, 12) * PI), slips: [round1(3 * 3 * 12 * PI), round1(((3 * 12) / 3) * PI)] },
  // 4. cones (surface area)
  { q: /radius of 3 cm and a slant height of 7 cm. Its curved/, key: coneCurved(3, 7), slips: [3 * 3 * 7, 3 + 7] },
  { q: /radius of 5 cm and a slant height of 9 cm. Its total/, key: coneCurved(5, 9) + 5 * 5, slips: [coneCurved(5, 9), 5 * 5] },
  { q: /radius of 8 cm and a perpendicular height of 15 cm. Its curved/, key: coneCurved(8, slantHeight(8, 15)), slips: [8 * 15, 8 * 8] },
  // 5. spheres and hemispheres
  { q: /sphere has a radius of 3 cm. Its volume/, key: sphereVolume(3), slips: [4 * 27, (4 * 9) / 3] },
  { q: /sphere has a diameter of 10 cm. Its surface area/, key: sphereArea(5), slips: [sphereArea(10), 4 * 5] },
  { q: /football has a radius of 11 cm/, key: round1(sphereVolume(11) * PI), slips: [round1(sphereArea(11) * PI), round1(4 * 11 ** 3 * PI), round1(sphereVolume(11) / 11 * PI)] },
  { q: /hemisphere with a diameter of 42 cm/, key: sphereVolume(21) / 2, slips: [sphereVolume(21), sphereVolume(42) / 2] },
  { q: /solid hemisphere has a radius of 5 cm. Its total/, key: sphereArea(5) / 2 + 5 * 5, slips: [sphereArea(5) / 2, sphereArea(5), sphereArea(5) + 5 * 5] },
  { q: /round water tank is a sphere/, key: Math.round(sphereVolume(1.5) * PI * 1000), slips: [round1(sphereVolume(1.5) * PI), round1((4 / 3) * 1.5 ** 2 * PI * 1000)] },
  // 6. composite solids
  { q: /ice cream is a cone with a hemisphere/, key: coneVolume(30, 80) + sphereVolume(30) / 2, slips: [coneVolume(30, 80), coneVolume(30, 80) + sphereVolume(30)] },
  { q: /capsule is a cylinder with a hemisphere/, key: 2 * 4 * 6 + 4 * 4 + 2 * 4 * 4, slips: [2 * 4 * 6 + 4 * 4 + 2 * 4 * 4 + 4 * 4, 2 * 4 * 6 + 2 * 4 * 4, 2 * 4 * 6 + 4 * 4 + sphereArea(4)] },
  { q: /cone-shaped hole/, key: cylinderVolume(9, 7) - coneVolume(9, 7), slips: [cylinderVolume(9, 7), cylinderVolume(9, 7) + coneVolume(9, 7)] },
  { q: /grain silo/, key: round1(cylinderVolume(2.5, 6) * PI + (sphereVolume(2.5) / 2) * PI), slips: [round1(cylinderVolume(2.5, 6) * PI), round1((cylinderVolume(2.5, 6) + sphereVolume(2.5)) * PI)] },
  { q: /cylinder with a cone on top. Both have a radius of 8 cm/, key: cylinderVolume(8, 10) + coneVolume(8, 6), slips: [cylinderVolume(8, 10), cylinderVolume(8, 10) - coneVolume(8, 6)] },
  { q: /The solid in the last question has a cone with a slant height of 10 cm/, key: coneCurved(8, slantHeight(8, 6)) + 2 * 8 * 10 + 8 * 8, slips: [coneCurved(8, 10) + 2 * 8 * 10 + 8 * 8 + 8 * 8, coneCurved(8, 10) + 2 * 8 * 10, coneCurved(8, 6) + 2 * 8 * 10 + 8 * 8] },
  // 7. frustums
  { q: /base radius of 9 cm, a top radius of 3 cm and a height of 8 cm/, key: bigFrustum.whole - bigFrustum.small, slips: [bigFrustum.whole, bigFrustum.small, coneVolume(9, 8) - coneVolume(3, 8)] },
  { q: /flowerpot is a frustum. Its top radius is 10 cm/, key: flowerpot.whole - flowerpot.small, slips: [flowerpot.whole, flowerpot.whole + flowerpot.small] },
  { q: /What fraction of the volume of the whole cone/, key: (4 / 12) ** 3, slips: [4 / 12, (4 / 12) ** 2] },
  { q: /lampshade is a frustum/, key: round1((lamp.whole - lamp.small) * PI), slips: [round1(lamp.whole * PI), round1(lamp.small * PI)] },
  { q: /base radius of 18 cm, a top radius of 9 cm and a height of 12 cm/, key: 18 * curvedFrustum.slantWhole - 9 * curvedFrustum.slantSmall, slips: [18 * curvedFrustum.slantWhole, 18 * curvedFrustum.slantWhole + 9 * curvedFrustum.slantSmall, 9 * curvedFrustum.slantSmall] },
  // 8. running it backwards
  { q: /volume of 4500.*What is its radius/, key: Math.cbrt((4500 * 3) / 4), slips: [(4500 * 3) / 4, 4500 / 4] },
  { q: /surface area of 64.*What is its radius/, key: Math.sqrt(64 / 4), slips: [64 / 4, Math.sqrt(64)] },
  { q: /volume of 48.*perpendicular height of 9 cm. What is its radius/, key: Math.sqrt((48 * 3) / 9), slips: [(48 * 3) / 9, 48 * 3] },
  { q: /sphere has a volume of 500 cm/, key: round1(Math.cbrt((3 * 500) / (4 * PI))), slips: [round1((3 * 500) / (4 * PI))] },
  { q: /volume of 250 cm.*perpendicular height of 12 cm/, key: round1(Math.sqrt((3 * 250) / (PI * 12))), slips: [round1((3 * 250) / (PI * 12))] },
  { q: /slant height of 15 cm and a curved surface area of 90/, key: 90 / 15, slips: [90 * 15] },
  { q: /volume of 60.*radius of 3 cm. What is its perpendicular height/, key: (60 * 3) / (3 * 3), slips: [60 * 3] },
  // flip it
  { q: /rectangular base 10 cm by 6 cm and a volume of 220/, key: (220 * 3) / (10 * 6), slips: [220 / (10 * 6), 220 * 3] },
  { q: /radius of 4 cm and a volume of 80.*perpendicular height/, key: (80 * 3) / (4 * 4), slips: [80 * 3, 80 / (4 * 4)] },
  { q: /surface area of 1600.*What is its radius/, key: Math.sqrt(1600 / 4), slips: [1600 / 4, Math.sqrt(1600)] },
  { q: /height of 15 cm and a volume of 320 cm.*one side of its base/, key: Math.sqrt((320 * 3) / 15), slips: [(320 * 3) / 15] },
  // mixed review
  { q: /cylinder has a radius of 2 cm and a height of 7 cm/, key: cylinderVolume(2, 7), slips: [2 * 7, 2 * 7 * 7] },
  { q: /cone and a cylinder have the same radius and the same height/, key: 90 / 3, slips: [90 * 3, 90 / 2] },
  { q: /sphere has a volume of 80/, key: 80 / 2, slips: [80 * 2] },
  { q: /paperweight is a solid hemisphere with a radius of 4 cm/, key: round1((sphereVolume(4) / 2) * PI), slips: [round1(sphereVolume(4) * PI), round1(((2 / 3) * 4 ** 2) * PI)] },
  { q: /cube has edges of 4 cm/, key: 6 * 4 * 4, slips: [4 ** 3, 4 * 4] },
  { q: /volume of 648.*perpendicular height of 24 cm. What is its radius/, key: Math.sqrt((648 * 3) / 24), slips: [(648 * 3) / 24] },
  // exam style
  { q: /pile of sand is the shape of a cone/, key: round1(sandCone), slips: [round1(1.5 * 1.5 * 1.2 * PI), round1(((1.5 * 1.2) / 3) * PI)] },
  { q: /solid pyramid has a square base with sides of 12 cm/, key: pyramidVolume(12 * 12, Math.sqrt(10 ** 2 - 6 ** 2)), slips: [pyramidVolume(144, 10), 144 * 8] },
  { q: /toy is a solid hemisphere of radius 16 cm/, key: sphereArea(16) / 2 + coneCurved(16, toySlant), slips: [sphereArea(16) / 2 + coneCurved(16, toySlant) + 16 * 16, coneCurved(16, toySlant), sphereArea(16) / 2 + coneCurved(16, 30)] },
  { q: /bucket is a frustum. Its top radius is 18 cm/, key: round1((bucket.whole - bucket.small) * PI), slips: [round1(bucket.whole * PI), round1(bucket.small * PI)] },
  { q: /How many cones can be made/, key: sphereVolume(10) / coneVolume(2, 5), slips: [sphereVolume(10) / (2 * 2 * 5), 10 ** 3 / coneVolume(2, 5)] },
  // warm-up, recap and going further
  { q: /Work out \{frac:1\/3\} of 36/, key: 36 / 3, slips: [36 * 3, 36 / 2] },
  { q: /circle has a radius of 5 cm. Its area is/, key: 5 * 5, slips: [2 * 5, 10 * 10] },
  { q: /cylinder has a radius of 4 cm and a height of 3 cm/, key: cylinderVolume(4, 3), slips: [4 * 3, 2 * 4 * 3] },
  { q: /radius of a sphere is doubled/, key: sphereVolume(2) / sphereVolume(1), slips: [sphereArea(2) / sphereArea(1), 2] },
  // r cubed is 1050 here, because the cylinder (as tall as its radius) holds pi r cubed
  { q: /cone, a hemisphere and a cylinder all have the same radius/, key: ((4 / 3) * 1050) / 2, slips: [1050 / 3, (4 / 3) * 1050] },
  // Push it: the slush cone has half the depth, so the full cup is an enlargement of it with scale factor 2 and holds 2 cubed scoops; one is in already
  { q: /paper cup is a cone.*half of its depth/, key: 2 ** 3 - 1, slips: [1, 2 ** 2 - 1, 2 ** 3] },
];

test('every numeric question has the key and the slips worked out from scratch', () => {
  const failures = [];
  for (const entry of CASES) {
    const question = find(entry.q);
    const keyNumbers = question.keys.filter((token) => !/[=]|or|,/.test(token)).map(number);
    if (keyNumbers.length === 0 || !keyNumbers.every((value) => approx(value, entry.key))) failures.push(`${entry.q}: key ${question.keys} should be ${entry.key}`);
    const slipNumbers = question.slips.flatMap((slip) => slip.values.filter((token) => !/,| and /.test(token)).slice(0, 1)).map(number).sort((a, b) => a - b);
    const expectedSlips = entry.slips.map((value) => (Number.isInteger(value) ? value : Math.round(value * 10) / 10)).sort((a, b) => a - b);
    const sameSlips = slipNumbers.length === expectedSlips.length && slipNumbers.every((value, i) => Math.abs(value - expectedSlips[i]) < 0.051);
    if (!sameSlips) failures.push(`${entry.q}: slips ${slipNumbers} should be ${expectedSlips}`);
    for (const value of entry.slips) if (approx(value, entry.key)) failures.push(`${entry.q}: slip ${value} equals the key`);
  }
  assert.deepEqual(failures, []);
});

test('a decimal slip also gets its message when the value is typed to two decimal places', () => {
  // The full-precision value of each slip, worked out again here, in the same question order as the page.
  const FULL_PRECISION_SLIPS = [
    [/football has a radius of 11 cm/, [sphereArea(11) * PI, 4 * 11 ** 3 * PI, (4 / 3) * 11 ** 2 * PI]],
    [/radius of 4.5 cm and a perpendicular height of 10 cm/, [4.5 * 4.5 * 10 * PI, ((4.5 * 10) / 3) * PI]],
    [/waffle cone is 12 cm tall/, [3 * 3 * 12 * PI, ((3 * 12) / 3) * PI]],
    [/round water tank is a sphere/, [sphereVolume(1.5) * PI, (4 / 3) * 1.5 ** 2 * PI * 1000]],
    [/grain silo/, [cylinderVolume(2.5, 6) * PI, (cylinderVolume(2.5, 6) + sphereVolume(2.5)) * PI]],
    [/lampshade is a frustum/, [lamp.whole * PI, lamp.small * PI]],
    [/bucket is a frustum. Its top radius is 18 cm/, [bucket.whole * PI, bucket.small * PI]],
    [/paperweight is a solid hemisphere with a radius of 4 cm/, [sphereVolume(4) * PI, (2 / 3) * 4 ** 2 * PI]],
    [/pile of sand is the shape of a cone/, [1.5 * 1.5 * 1.2 * PI, ((1.5 * 1.2) / 3) * PI]],
    [/sloping faces are 13 cm high/, [pyramidVolume(100, 13)]],
    [/sphere has a volume of 500 cm/, [(3 * 500) / (4 * PI)]],
    [/volume of 250 cm.*perpendicular height of 12 cm/, [(3 * 250) / (PI * 12)]],
  ];
  const failures = [];
  for (const [pattern, values] of FULL_PRECISION_SLIPS) {
    const question = find(pattern);
    for (const value of values) {
      const slip = question.slips.find((candidate) => candidate.values.some((token) => Math.abs(number(token) - value) < 0.051));
      if (!slip) { failures.push(`${pattern}: no slip for ${value}`); continue; }
      const typed = String(Math.round(value * 100) / 100);
      if (!matches(typed, slip.values, 'value')) failures.push(`${pattern}: ${typed} (from ${value}) does not trigger "${slip.message}"`);
    }
  }
  assert.deepEqual(failures, []);
});

test('no typed-answer question on the page is left out of the recomputed list', () => {
  const covered = new Set(CASES.map((entry) => find(entry.q)));
  const prismQuestion = find(/How many faces and how many vertices does it have/);
  const left = questions.filter((question) => question.keys.length > 0 && !covered.has(question) && question !== prismQuestion).map((question) => question.text.slice(0, 70));
  assert.deepEqual(left, []);
  assert.ok(questions.length >= 70, `questions: ${questions.length}`);
});

test('the dice net: the face opposite 2 is the one two along the row, and opposite faces add to 7', () => {
  const row = [2, 1, 5, 6];
  assert.equal(row[2], 7 - row[0]);
  assert.equal(row[3], 7 - row[1]);
  assert.equal(3 + 4, 7);
});

test('the faces, edges and vertices questions follow the solids they name', () => {
  for (const [name, solid] of [['cube', prism(4)], ['triangular prism', prism(3)], ['hexagonal prism', prism(6)], ['octagonal prism', prism(8)], ['square-based pyramid', pyramid(4)], ['tetrahedron', pyramid(3)], ['pentagonal pyramid', pyramid(5)], ['dodecahedron', dodecahedron]]) assert.ok(eulerHolds(solid), name);
  const prismQuestion = find(/How many faces and how many vertices does it have/);
  assert.deepEqual(prismQuestion.keys, ['5, 6']);
  assert.ok(!prismQuestion.keys.some((key) => key.split(/[\s,]+/).includes('or')), 'a hedged "5 or 6" is not written into the answers');
  assert.equal(prism(3).faces, 5);
  assert.equal(prism(3).vertices, 6);
  assert.deepEqual(prismQuestion.slips[0].values, ['5, 9']);
  assert.equal(prism(3).edges, 9);
});

test('the faded examples have the right blanks, in order', () => {
  const faded = [...html.matchAll(/<div class="worked faded">([\s\S]*?)<\/details><\/div>/g)].map((m) => [...m[1].matchAll(/class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
  const penta = pyramid(5);
  const frustumFaded = frustum(8, 4, 6);
  const expected = [
    ['5', String(penta.faces), String(penta.vertices), '5', '5', String(penta.edges)],
    ['5', '25', '6', '6', '150'],
    ['15', '15', String(pyramidVolume(15, 8))],
    ['9', '9', String(coneVolume(3, 4))],
    ['625', '625', String(sphereArea(25))],
    [String(frustumFaded.wholeHeight), String(frustumFaded.whole), String(frustumFaded.small), String(frustumFaded.whole - frustumFaded.small)],
    [String(Math.sqrt(196 / 4) ** 2), String(Math.sqrt(196 / 4))],
    [String((135 * 3) / (9 * 9))],
  ];
  assert.equal(faded.length, expected.length);
  faded.forEach((blanks, index) => {
    assert.deepEqual(blanks.map((b) => b.split(';').map(Number).sort()), expected[index].map((v) => v.split(';').map(Number).sort()), `faded example ${index + 1}`);
  });
});

test('the worked examples quote the right numbers', () => {
  assert.equal(slantHeight(5, 12), 13);
  assert.equal(coneVolume(5, 12), 100);
  assert.equal(coneCurved(5, 13), 65);
  assert.equal(coneVolume(5, 12) * 0 + 25 + 65, 90);
  assert.equal(round1(44 * PI), 138.2);
  assert.equal(sphereVolume(6), 288);
  assert.equal(sphereArea(6), 144);
  assert.equal(sphereVolume(9) / 2, 486);
  assert.equal((2 * 81) + 81, 243);
  assert.equal(cylinderVolume(3, 8) + sphereVolume(3) / 2, 90);
  assert.equal(2 * 3 * 8 + 9 + 2 * 9, 75);
  assert.equal(cylinderVolume(6, 10) + coneVolume(6, 8), 456);
  assert.equal(slantHeight(6, 8), 10);
  assert.equal(2 * 6 * 10 + 36 + coneCurved(6, 10), 216);
  const f = frustum(6, 3, 4);
  assert.equal(f.wholeHeight, 8);
  assert.equal(f.whole - f.small, 84);
  assert.equal(6 * f.slantWhole - 3 * f.slantSmall, 45);
  assert.equal(45 + 36 + 9, 90);
  assert.equal(Math.cbrt((288 * 3) / 4), 6);
  assert.equal(Math.sqrt(150 / ((18 / 3))), 5);
  assert.equal(pyramidVolume(36, 7), 84);
  assert.equal(2 * (4 * 3 + 4 * 2 + 3 * 2), 52);
  assert.equal(6 * 5 * 5, 150);
  assert.equal(pyramidVolume(25, 9), 75);
  assert.equal(sphereVolume(18), 7776);
  assert.equal(18 ** 3 / 3, 1944);
  assert.equal(sphereArea(7) / 2 + 7 * 7, 147);
  assert.equal((2 * 49) + 49, 147);
  assert.equal(coneVolume(3, 20), 60);
  assert.equal(coneVolume(4, 15), 80);
});

test('a typed answer is accepted when it is right, and the labelled pair only with each value against its own name', () => {
  const faces = find(/How many faces and how many vertices does it have/);
  for (const typed of ['5 and 6', '5, 6']) assert.ok(matches(typed, faces.keys, 'value', faces.text), typed);
  for (const typed of ['6, 5', '6 and 5']) assert.ok(!matches(typed, faces.keys, 'value', faces.text), 'faces first: ' + typed);
  for (const typed of ['5, 9', '6, 6']) assert.ok(!matches(typed, faces.keys, 'value', faces.text), typed);
  for (const question of questions.filter((q) => q.keys.length > 0 && !q.attrs.includes('data-type'))) {
    for (const key of question.keys) assert.ok(matches(key, question.keys, 'value', question.text), `${question.text.slice(0, 50)}: key ${key}`);
    for (const slip of question.slips) {
      for (const token of slip.values) assert.ok(!matches(token, question.keys, 'value', question.text), `${question.text.slice(0, 50)}: slip ${token} is accepted as the answer`);
    }
  }
  // The one-over-27 answer is a fraction: it is also right as a decimal, but not as a nearby fraction.
  const fraction = find(/What fraction of the volume of the whole cone/);
  assert.ok(matches('1/27', fraction.keys, 'value', fraction.text));
  assert.ok(!matches('1/9', fraction.keys, 'value', fraction.text));
});

test('every question has a hint ladder of at least two steps and a worked solution', () => {
  for (const question of questions) {
    const rungs = [...question.body.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)][0]?.[1].match(/<li>/g)?.length ?? 0;
    assert.ok(rungs >= 2, `${question.text.slice(0, 60)}: ${rungs} hints`);
    assert.match(question.body, /<div class="solution">/, question.text.slice(0, 60));
  }
});

test('wrong-answer messages and reasons never use "just", and never state the key', () => {
  const failures = [];
  for (const question of questions) {
    const messages = [...question.slips.map((slip) => slip.message), ...[...question.body.matchAll(/data-why="([^"]*)"/g)].map((m) => m[1])];
    for (const message of messages) {
      if (/\bjust\b/i.test(message)) failures.push(`"just": ${message}`);
      if (/\b(top|bottom) (number|part)\b/i.test(message)) failures.push(`fraction wording: ${message}`);
    }
    const numericKeys = question.keys.filter((token) => /^\d+(\.\d+)?$/.test(token) && token.length >= 2);
    for (const message of question.slips.map((slip) => plain(slip.message))) {
      for (const keyToken of numericKeys) {
        if (new RegExp(`(^|[^\\d.])${keyToken.replace('.', '\\.')}([^\\d]|$)`).test(message)) failures.push(`message states the key ${keyToken}: ${message}`);
      }
    }
  }
  assert.deepEqual(failures, []);
});

test('every figure has a title and a description, and its ids are unique', () => {
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  const figures = [...html.matchAll(/<svg[^>]*role="img"[^>]*aria-labelledby="([^"]+)"[^>]*>/g)];
  assert.ok(figures.length >= 20, `figures: ${figures.length}`);
  for (const [, labelled] of figures) for (const id of labelled.split(' ')) assert.ok(ids.includes(id), id);
});

test('the Higher sections carry the Higher chip in their headings, and the Foundation ones do not', () => {
  const headings = [...html.matchAll(/<h2>([\s\S]*?)<\/h2>/g)].map((m) => m[1]);
  const higher = headings.filter((h) => h.includes('chip-higher')).map(plain);
  assert.deepEqual(higher, ['6. Composite solids Higher', 'Check your knowledge: composite solids Higher', '7. Volume and surface of a frustum Higher', 'Check your knowledge: volume and surface of a frustum Higher', '8. Radius or height from volume or area Higher', 'Check your knowledge: radius or height from volume or area Higher', 'Flip it: run it backwards Higher']);
  assert.match(html, /<h3>Worked example: the height of a pyramid <span class="chip chip-higher">Higher<\/span><\/h3>/);
  for (const foundation of ['1. Faces, edges and vertices', '2. Nets and surface area', '3. The volume of a pyramid', '4. Volume and surface area of a cone', '5. Spheres and hemispheres']) assert.ok(headings.some((h) => h === foundation), foundation);
});

test('the page is plain ASCII with no third-party address', () => {
  assert.ok(!/[^\x00-\x7f]/.test(html));
  assert.ok(!/https?:\/\//.test(html));
});
