// Glossary diagrams for the centre-of-mass topics (particles, laminas, solids, integration) and the suspended bodies.
// Each key is a glossary term id (src/book/fmech/glossary/*.mjs); each picture is drawn with kit.mjs.
import { termFigure } from './kit.mjs';

/** The corners of a rectangle of width `width` and height `height` that stands on the corner (pivotX, pivotY) and has been tipped
 * clockwise through `tipDegrees` about it: its top-left corner is, before the tip, above-left of the pivot. y runs upwards from the ground. */
function tippedBlock(pivotX, groundY, width, height, tipDegrees) {
  const cos = Math.cos((tipDegrees * Math.PI) / 180);
  const sin = Math.sin((tipDegrees * Math.PI) / 180);
  const place = ([x, y]) => [pivotX + x * cos + y * sin, groundY - (-x * sin + y * cos)];
  return { corners: [[-width, 0], [-width, height], [0, height], [0, 0]].map(place), centre: place([-width / 2, height / 2]) };
}

// The region under y = 0.3 x^2 + 1 is drawn from x = 0 to 4; X and Y turn graph values into drawing units.
const stripX = (x) => 40 + 62 * x;
const stripY = (y) => 175 - 24 * y;
const stripCurve = (x) => 0.3 * x * x + 1;
const STRIP_LEFT = stripX(2);
const STRIP_RIGHT = stripX(2.3);
const STRIP_TOP = stripY(stripCurve(2.15));

function drawRegionWithStrip(canvas) {
  canvas.axes(40, 175, 300, 25, 'x', 'y');
  canvas.curve(stripCurve, 0, 4, stripX, stripY);
  canvas.text(120, 62, 'y = f(x)', { cls: 'alt' });
  canvas.rect(STRIP_LEFT, STRIP_TOP, STRIP_RIGHT - STRIP_LEFT, 175 - STRIP_TOP, 'tf-body');
}

export const FIGS = {
  strip: termFigure({
    term: 'strip', height: 215,
    title: 'A strip cut from the region under a curve',
    desc: 'The curve y equals f of x with the region under it above the x-axis. One thin rectangle, the strip, stands on the axis with width delta x and height y. A dot marks the middle of its height, where all of its mass can be taken to act.',
    draw: (canvas) => {
      drawRegionWithStrip(canvas);
      canvas.particle((STRIP_LEFT + STRIP_RIGHT) / 2, (STRIP_TOP + 175) / 2);
      canvas.text(196, 138, 'mass acts', { anchor: 'start', cls: 'small' });
      canvas.text(196, 158, 'at the middle', { anchor: 'start', cls: 'small' });
      canvas.dimension(STRIP_LEFT - 12, 175, STRIP_LEFT - 12, STRIP_TOP, 'y', { labelOffset: -14 });
      canvas.line(STRIP_LEFT, 190, STRIP_LEFT, 175, 'tf-guide');
      canvas.line(STRIP_RIGHT, 190, STRIP_RIGHT, 175, 'tf-guide');
      canvas.dimension(STRIP_LEFT, 190, STRIP_RIGHT, 190, '{delta}x', { labelAt: [(STRIP_LEFT + STRIP_RIGHT) / 2, 208] });
    },
  }),

  'moment-of-a-strip': termFigure({
    term: 'moment-of-a-strip', height: 222,
    title: 'The distances that give the moment of a strip',
    desc: 'A thin strip under a curve with its mass marked by a dot at the middle of its height. A dimension line labelled x runs from the y-axis to the strip, along the foot of the picture. A second dimension line, labelled half y, runs from the x-axis up to the dot.',
    draw: (canvas) => {
      drawRegionWithStrip(canvas);
      const middleX = (STRIP_LEFT + STRIP_RIGHT) / 2;
      const middleY = (STRIP_TOP + 175) / 2;
      canvas.line(middleX, middleY, middleX, 192, 'tf-guide');
      canvas.dimension(40, 192, middleX, 192, 'x', { labelAt: [(40 + middleX) / 2, 210] });
      canvas.line(middleX, middleY, STRIP_RIGHT + 30, middleY, 'tf-guide');
      canvas.dimension(STRIP_RIGHT + 24, 175, STRIP_RIGHT + 24, middleY, '{half}y', { labelAt: [STRIP_RIGHT + 34, 166 - 0], tick: 5 });
      canvas.particle(middleX, middleY);
    },
  }),

  centroid: termFigure({
    term: 'centroid', height: 200,
    title: 'The centroid of a semicircle',
    desc: 'A flat semicircle of radius r standing on its diameter. A ringed dot labelled G marks its centroid on the line of symmetry, a little above the diameter. A dimension line shows the height of the centroid above the diameter, and another shows the diameter, 2r.',
    draw: (canvas) => {
      canvas.path('M80,150 A80,80 0 0 1 240,150 Z', 'tf-plate');
      canvas.centreOfMass(160, 150 - (4 * 80) / (3 * Math.PI), 'G', { dx: -12, dy: 6, anchor: 'end' });
      canvas.dimension(262, 150, 262, 150 - (4 * 80) / (3 * Math.PI), 'y-bar', { labelAt: [270, 138 - 4], tick: 5 });
      canvas.line(240, 150, 268, 150, 'tf-guide');
      canvas.line(160, 116, 268, 116, 'tf-guide');
      canvas.dimension(80, 172, 240, 172, '2r', { labelAt: [160, 192] });
      canvas.line(80, 150, 80, 178, 'tf-guide');
      canvas.line(240, 150, 240, 178, 'tf-guide');
    },
  }),

  lamina: termFigure({
    term: 'lamina', height: 185,
    title: 'A lamina: a flat body so thin that its thickness is ignored',
    desc: 'A flat plate drawn in perspective, with its very thin edge showing along the front and the side. A label points at the thin edge and says that its thickness is ignored.',
    draw: (canvas) => {
      canvas.polygon([[60, 112], [232, 112], [232, 119], [60, 119]], 'tf-plate');
      canvas.polygon([[232, 112], [272, 72], [272, 79], [232, 119]], 'tf-plate');
      canvas.polygon([[60, 112], [232, 112], [272, 72], [100, 72]], 'tf-plate');
      canvas.text(166, 98, 'flat plate', { cls: 'alt' });
      canvas.arrow(150, 152, 138, 122, { kind: 'plain' });
      canvas.text(150, 172, 'so thin its thickness is ignored', { cls: 'small' });
    },
  }),

  'composite-body': termFigure({
    term: 'composite-body', height: 225,
    title: 'A composite body made of two simple pieces',
    desc: 'A T-shaped plate made of a wide rectangular bar on top of a narrower rectangular stem. A hollow dot marks the centre of each piece, labelled G one for the bar and G two for the stem. A ringed dot labelled G, between them on the vertical line of symmetry, is the centre of mass of the whole.',
    draw: (canvas) => {
      canvas.polygon([[75, 32], [243, 32], [243, 74], [180, 74], [180, 200], [138, 200], [138, 74], [75, 74]], 'tf-plate');
      canvas.line(138, 74, 180, 74, 'tf-guide');
      canvas.line(159, 53, 159, 137, 'tf-guide');
      canvas.mark(159, 53);
      canvas.mark(159, 137);
      canvas.text(172, 58, 'G_1', { anchor: 'start' });
      canvas.text(194, 142, 'G_2', { anchor: 'start' });
      canvas.centreOfMass(159, 200 - 42 * 2.643, 'G', { dx: 36, dy: 4 });
      canvas.text(260, 58, 'bar', { anchor: 'start', cls: 'small' });
      canvas.text(194, 166, 'stem', { anchor: 'start', cls: 'small' });
    },
  }),

  median: termFigure({
    term: 'median', height: 215,
    title: 'The three medians of a triangle',
    desc: 'A triangle with a line drawn from each vertex to the midpoint of the opposite side. The three lines cross at one point, labelled G, which is two thirds of the way along each line from its vertex. Hollow dots mark the three midpoints.',
    draw: (canvas) => {
      const a = [60, 170];
      const b = [260, 170];
      const c = [150, 40];
      canvas.polygon([a, b, c], 'tf-plate');
      const bc = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2];
      const ca = [(c[0] + a[0]) / 2, (c[1] + a[1]) / 2];
      const ab = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      canvas.line(a[0], a[1], bc[0], bc[1], 'tf-line');
      canvas.line(b[0], b[1], ca[0], ca[1], 'tf-line');
      canvas.line(c[0], c[1], ab[0], ab[1], 'tf-line');
      for (const midpoint of [bc, ca, ab]) canvas.mark(midpoint[0], midpoint[1]);
      canvas.centreOfMass((a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, 'G', { dx: 8, dy: -8 });
      canvas.text(bc[0] + 12, bc[1] + 4, 'median', { anchor: 'start' });
      canvas.text(160, 203, 'G is 2/3 of the way down each median', { cls: 'small' });
    },
  }),

  framework: termFigure({
    term: 'framework', height: 230,
    title: 'A wire framework bent into a right-angled triangle',
    desc: 'A wire bent into a right-angled triangle with sides 3, 4 and 5. A solid dot at the midpoint of each side stands for that side, with a mass in proportion to its length. A ringed dot labelled G marks the centre of mass of the whole wire, inside the triangle.',
    draw: (canvas) => {
      const a = [60, 175];
      const b = [240, 175];
      const c = [60, 40];
      canvas.polygon([a, b, c], 'tf-wire');
      canvas.particle(150, 175);
      canvas.particle(60, 107.5);
      canvas.particle(150, 107.5);
      canvas.centreOfMass(127.5, 130, 'G', { dx: -12, dy: 6, anchor: 'end' });
      canvas.text(150, 196, '4', { cls: 'alt' });
      canvas.text(44, 112, '3', { anchor: 'end', cls: 'alt' });
      canvas.text(172, 102, '5', { anchor: 'start', cls: 'alt' });
      canvas.text(160, 222, 'a particle at the midpoint of each side', { cls: 'small' });
    },
  }),

  'centre-of-mass': termFigure({
    term: 'centre-of-mass', height: 220,
    title: 'The centre of mass balances a body',
    desc: 'A light rod carries a heavy particle of mass 2m at its left end and a lighter particle of mass m at its right end. A ringed dot labelled G on the rod, nearer the heavy particle, sits on a triangular support. Each particle has a downward weight arrow.',
    draw: (canvas) => {
      canvas.line(40, 100, 280, 100, 'tf-bar');
      canvas.circle(70, 100, 9, 'tf-particle');
      canvas.circle(250, 100, 6.5, 'tf-particle');
      canvas.text(70, 78, '2m');
      canvas.text(250, 78, 'm');
      canvas.polygon([[130, 106], [112, 150], [148, 150]], 'tf-body');
      canvas.line(95, 150, 165, 150, 'tf-ground');
      canvas.centreOfMass(130, 100, 'G', { dx: 0, dy: -14, anchor: 'middle' });
      canvas.arrow(70, 112, 70, 172, { kind: 'force', text: '2mg' });
      canvas.arrow(250, 109, 250, 142, { kind: 'force', text: 'mg' });
      canvas.text(160, 210, 'a support under G balances the body', { cls: 'small' });
    },
  }),

  'moment-of-a-mass': termFigure({
    term: 'moment-of-a-mass', height: 185,
    title: 'The moment of a mass about a line',
    desc: 'A vertical dashed line is the chosen line. A particle of mass m sits to the right of it. A dimension line labelled x shows its perpendicular distance from the chosen line. The moment is the mass times that distance.',
    draw: (canvas) => {
      canvas.line(60, 30, 60, 135, 'tf-curve-dash');
      canvas.text(60, 24, 'chosen line');
      canvas.particle(230, 80, 8);
      canvas.text(230, 60, 'm');
      canvas.line(230, 88, 230, 130, 'tf-guide');
      canvas.dimension(60, 120, 230, 120, 'x', { labelAt: [145, 112] });
      canvas.text(160, 170, 'moment = m x', { cls: 'alt' });
    },
  }),

  uniform: termFigure({
    term: 'uniform', height: 160,
    title: 'A uniform rod',
    desc: 'A rod drawn with evenly spaced marks along it to show the same material all the way through. A ringed dot labelled G marks its midpoint, and dimension lines show that the two halves are equal.',
    draw: (canvas) => {
      canvas.rect(40, 62, 240, 24, 'tf-body');
      for (let x = 56; x < 280; x += 16) canvas.line(x, 62, x, 86, 'tf-thin');
      canvas.centreOfMass(160, 74, 'G', { dx: 0, dy: -24, anchor: 'middle' });
      canvas.dimension(40, 112, 158, 112, 'half', { labelAt: [99, 134] });
      canvas.dimension(162, 112, 280, 112, 'half', { labelAt: [221, 134] });
      canvas.line(40, 86, 40, 118, 'tf-guide');
      canvas.line(160, 86, 160, 118, 'tf-guide');
      canvas.line(280, 86, 280, 118, 'tf-guide');
      canvas.text(160, 154, 'same material all the way through', { cls: 'small' });
    },
  }),

  'solid-of-revolution': termFigure({
    term: 'solid-of-revolution', height: 215,
    title: 'A solid of revolution',
    desc: 'A curve above a horizontal axis is turned through a full turn about that axis. The solid it makes is drawn from the side, as a smooth rounded shape that widens to the right, with a circular end showing on the right and the axis running through its middle.',
    draw: (canvas) => {
      const radiusAt = (x) => 20 + 40 * Math.sqrt((x - 60) / 180);
      const top = [];
      const bottom = [];
      for (let step = 0; step <= 40; step += 1) {
        const x = 60 + (180 * step) / 40;
        top.push([x, 105 - radiusAt(x)]);
        bottom.unshift([x, 105 + radiusAt(x)]);
      }
      canvas.polygon([...top, ...bottom], 'tf-body');
      canvas.ellipse(240, 105, 14, 60, 'tf-plate');
      canvas.ellipse(60, 105, 6, 20, 'tf-plate');
      canvas.line(20, 105, 300, 105, 'tf-curve-dash');
      canvas.text(30, 98, 'axis', { anchor: 'start', cls: 'small' });
      canvas.turn(240, 105, 44, 100, 10);
      canvas.text(160, 188, 'the region under the curve', { cls: 'small' });
      canvas.text(160, 206, 'turned through a full turn', { cls: 'small' });
    },
  }),

  disc: termFigure({
    term: 'disc', height: 222,
    title: 'A thin disc cut from a solid of revolution',
    desc: 'A solid of revolution lying on its side about a horizontal axis, with one thin slice drawn out, cut at right angles to the axis. A vertical dimension line shows its radius y from the axis to its edge, and a dimension line below the axis shows its thickness, delta x.',
    draw: (canvas) => {
      const radiusAt = (x) => 20 + 40 * Math.sqrt((x - 60) / 180);
      const top = [];
      const bottom = [];
      for (let step = 0; step <= 40; step += 1) {
        const x = 60 + (180 * step) / 40;
        top.push([x, 100 - radiusAt(x)]);
        bottom.unshift([x, 100 + radiusAt(x)]);
      }
      canvas.polygon([...top, ...bottom], 'tf-body');
      canvas.ellipse(240, 100, 14, 60, 'tf-plate');
      const discX = 150;
      const discRadius = radiusAt(discX);
      canvas.polygon([[discX, 100 - discRadius], [discX + 14, 100 - discRadius], [discX + 14, 100 + discRadius], [discX, 100 + discRadius]], 'tf-plate');
      canvas.ellipse(discX, 100, 8, discRadius, 'tf-plate');
      canvas.ellipse(discX + 14, 100, 8, discRadius, 'tf-plate');
      canvas.line(20, 100, 300, 100, 'tf-curve-dash');
      canvas.dimension(discX - 22, 100, discX - 22, 100 - discRadius, 'y', { labelAt: [discX - 30, 100 - discRadius / 2 + 5], tick: 5 });
      canvas.line(discX - 22, 100 - discRadius, discX, 100 - discRadius, 'tf-guide');
      canvas.line(discX, 100 + discRadius, discX, 190, 'tf-guide');
      canvas.line(discX + 14, 100 + discRadius, discX + 14, 190, 'tf-guide');
      canvas.dimension(discX, 190, discX + 14, 190, '', { tick: 5 });
      canvas.text(discX + 7, 210, '{delta}x');
    },
  }),

  frustum: termFigure({
    term: 'frustum', height: 235,
    title: 'A frustum: a cone with its top cut off',
    desc: 'A large cone, drawn from the side, with a small cone cut off its top by a cut parallel to the base. The small cone is drawn dashed and labelled as removed; what is left, shaded, is the frustum.',
    draw: (canvas) => {
      const apex = [160, 28];
      const cutY = 95;
      const cutHalf = 100 * ((cutY - 28) / (190 - 28));
      canvas.path(`M${160 - cutHalf},${cutY} L60,190 A100,18 0 0 0 260,190 L${160 + cutHalf},${cutY} A${cutHalf},${cutHalf * 0.18} 0 0 1 ${160 - cutHalf},${cutY} Z`, 'tf-body');
      canvas.ellipse(160, cutY, cutHalf, cutHalf * 0.18, 'tf-plate');
      canvas.path(`M60,190 A100,18 0 0 1 260,190`, 'tf-thin');
      canvas.line(apex[0], apex[1], 160 - cutHalf, cutY, 'tf-curve-dash');
      canvas.line(apex[0], apex[1], 160 + cutHalf, cutY, 'tf-curve-dash');
      canvas.text(212, 70, 'cut off', { anchor: 'start' });
      canvas.text(160, 160, 'frustum', { cls: 'alt' });
      canvas.text(160, 228, 'large cone take away small cone', { cls: 'small' });
    },
  }),

  density: termFigure({
    term: 'density', height: 206,
    title: 'Density: the mass of one cubic metre',
    desc: 'A cube drawn in perspective with each edge labelled one metre, so it holds one cubic metre of a material. A label beside it says that its mass is rho kilograms, where rho is the density.',
    draw: (canvas) => {
      canvas.polygon([[90, 72], [170, 72], [200, 42], [120, 42]], 'tf-plate');
      canvas.polygon([[170, 72], [200, 42], [200, 122], [170, 152]], 'tf-plate');
      canvas.rect(90, 72, 80, 80, 'tf-plate');
      canvas.text(130, 118, '1 m^3');
      canvas.dimension(90, 170, 170, 170, '1 m', { labelAt: [130, 190] });
      canvas.dimension(70, 72, 70, 152, '', { tick: 5 });
      canvas.text(62, 117, '1 m', { anchor: 'end' });
      canvas.text(214, 92, 'mass', { anchor: 'start' });
      canvas.text(214, 112, '{rho} kg', { anchor: 'start', cls: 'alt' });
    },
  }),

  'freely-suspended': termFigure({
    term: 'freely-suspended', height: 240,
    title: 'A freely suspended body',
    desc: 'An irregular flat body hangs from a string fixed to a ceiling, attached at a point labelled P near its top. A dashed vertical line runs down from P through the ringed dot G, the centre of mass, which is directly below P. A weight arrow labelled W points down from G.',
    draw: (canvas) => {
      canvas.ceiling(80, 240, 28);
      canvas.line(160, 28, 160, 92, 'tf-line');
      canvas.polygon([[100, 110], [150, 84], [215, 108], [235, 160], [190, 205], [120, 195], [88, 150]], 'tf-plate');
      canvas.mark(160, 92);
      canvas.text(172, 90, 'P', { anchor: 'start' });
      canvas.line(160, 92, 160, 232, 'tf-guide');
      canvas.centreOfMass(160, 150, 'G', { dx: 10, dy: -8 });
      canvas.arrow(160, 150, 160, 226, { kind: 'force', at: [172, 228, 'start'], text: 'W' });
    },
  }),

  'line-of-action': termFigure({
    term: 'line-of-action', height: 244,
    title: 'The line of action of the weight',
    desc: 'A flat body with its centre of mass G marked and a weight arrow pointing down from G. A long vertical dashed line is drawn through G above and below the body; it is the line of action of the weight. A point P on this line is marked, and a second point Q to the right of it has a dimension line d showing its perpendicular distance from the line.',
    draw: (canvas) => {
      canvas.polygon([[110, 95], [190, 85], [205, 140], [160, 160], [115, 150]], 'tf-plate');
      canvas.line(150, 20, 150, 222, 'tf-guide');
      canvas.centreOfMass(150, 115, 'G', { dx: 10, dy: -8 });
      canvas.arrow(150, 115, 150, 190, { kind: 'force', at: [140, 196, 'end'], text: 'W' });
      canvas.mark(150, 48);
      canvas.text(160, 62, 'P', { anchor: 'start' });
      canvas.text(168, 17, 'moment about P', { anchor: 'start', cls: 'small' });
      canvas.text(168, 36, 'is zero', { anchor: 'start', cls: 'small' });
      canvas.mark(250, 212);
      canvas.text(250, 232, 'Q');
      canvas.dimension(150, 212, 250, 212, 'd', { labelAt: [200, 204] });
    },
  }),

  'on-the-point-of-tipping': (() => {
    const pivotX = 215;
    const groundY = 185;
    const { corners, centre } = tippedBlock(pivotX, groundY, 80, 110, (Math.atan(80 / 110) * 180) / Math.PI);
    return termFigure({
      term: 'on-the-point-of-tipping', height: 228,
      title: 'On the point of tipping about a corner',
      desc: 'A rectangular block has been tipped up about its lower right corner, which is the only part still touching the ground. A dashed vertical line through the corner passes exactly through G, the centre of mass, directly above it. A weight arrow points down from G.',
      draw: (canvas) => {
        canvas.ground(40, 290, groundY);
        canvas.polygon(corners, 'tf-body');
        canvas.line(pivotX, groundY, pivotX, 28, 'tf-guide');
        canvas.centreOfMass(centre[0], centre[1], 'G', { dx: 10, dy: -8 });
        canvas.arrow(centre[0], centre[1], centre[0], centre[1] + 50, { kind: 'force', at: [pivotX + 12, centre[1] + 58, 'start'], text: 'W' });
        canvas.mark(pivotX, groundY);
        canvas.text(pivotX, groundY + 28, 'corner it turns about', { cls: 'small' });
      },
    });
  })(),
};

