// Glossary pictures: 3D shapes. Drawn in oblique projection: the front is true shape, depth goes up and to the right.
// Hidden edges are dashed. Keys are glossary term ids.
import { COL, FILL, line, poly, polyline, rect, dot, path, txt, rightMark, arrow, fig, wedge, circle, mid, lerp, ticks } from './lib.mjs';

const HIDDEN = { stroke: '#6b778a', w: 2, dash: '5 5' };
const add = (p, v, t = 1) => [p[0] + v[0] * t, p[1] + v[1] * t];
const dashed = (p, q) => line(p, q, HIDDEN);
const NAVY = { stroke: COL.navy, w: 3 };

/** A cuboid drawn from its front-bottom-left corner. Returns the corner points and the drawn faces. */
const cuboid = ({ x = 84, y = 170, w = 130, h = 88, depth = [70, -44], faces = {} } = {}) => {
  const f = { bl: [x, y], br: [x + w, y], tr: [x + w, y - h], tl: [x, y - h] };
  const b = { bl: add(f.bl, depth), br: add(f.br, depth), tr: add(f.tr, depth), tl: add(f.tl, depth) };
  const front = poly([f.bl, f.br, f.tr, f.tl], { fill: faces.front ?? FILL.blue, ...NAVY });
  const top = poly([f.tl, f.tr, b.tr, b.tl], { fill: faces.top ?? FILL.green, ...NAVY });
  const right = poly([f.br, b.br, b.tr, f.tr], { fill: faces.right ?? FILL.orange, ...NAVY });
  const hidden = `${dashed(b.bl, b.br)}${dashed(b.bl, b.tl)}${dashed(b.bl, f.bl)}`;
  return { f, b, svg: `${front}${top}${right}${hidden}` };
};

/** A triangular prism: triangle at the front, running back along `depth`. */
const prism = ({ base = [[42, 160], [150, 160], [96, 70]], depth = [92, -40], front = FILL.pink } = {}) => {
  const [a, b, c] = base;
  const [a2, b2, c2] = base.map((p) => add(p, depth));
  const rightFace = poly([b, b2, c2, c], { fill: FILL.blue, ...NAVY });
  const leftRoof = poly([a, c, c2, a2], { fill: FILL.green, ...NAVY });
  const frontFace = poly([a, b, c], { fill: front, ...NAVY });
  return { a, b, c, a2, b2, c2, svg: `${leftRoof}${rightFace}${frontFace}${dashed(a2, b2)}${dashed(a, a2)}` };
};

/** A square-based pyramid: the base is a parallelogram on the ground, the apex is above its middle. */
const pyramid = ({ A = [60, 158], B = [190, 158], C = [262, 122], D = [132, 122], apexHeight = 112 } = {}) => {
  const centre = mid(A, C);
  const apex = [centre[0], centre[1] - apexHeight];
  const front = poly([apex, A, B], { fill: FILL.blue, ...NAVY });
  const right = poly([apex, B, C], { fill: FILL.orange, ...NAVY });
  return { A, B, C, D, apex, svg: `${right}${front}${dashed(D, A)}${dashed(D, C)}${dashed(D, apex)}` };
};

/** An ellipse as a closed path with no fill rule surprises (used for circular faces seen at a slant). */
const ellipse = (c, rx, ry, o = {}) => `<ellipse cx="${c[0]}" cy="${c[1]}" rx="${rx}" ry="${ry}" fill="${o.fill ?? FILL.blue}" stroke="${o.stroke ?? COL.navy}" stroke-width="${o.w ?? 3}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
/** The front (lower) half of an ellipse, as a solid line, and the back half dashed. */
const rim = (c, rx, ry) => `${path(`M${c[0] - rx} ${c[1]} A${rx} ${ry} 0 0 0 ${c[0] + rx} ${c[1]}`, NAVY)}${path(`M${c[0] - rx} ${c[1]} A${rx} ${ry} 0 0 1 ${c[0] + rx} ${c[1]}`, HIDDEN)}`;

export const FIGS = {
  'cuboid': (() => {
    const { f, svg } = cuboid({});
    return fig('A box shape with six rectangular faces, drawn so that the front, top and right faces can be seen and the hidden edges are dashed; its length, width and height are labelled',
      `${svg}${txt((f.bl[0] + f.br[0]) / 2, f.bl[1] + 22, 'length', { size: 16 })}${txt(f.br[0] + 56, f.br[1] - 6, 'width', { size: 16, anchor: 'start' })}${txt(f.bl[0] - 8, (f.bl[1] + f.tl[1]) / 2 + 6, 'height', { size: 16, anchor: 'end' })}`);
  })(),

  'face': (() => {
    const { f, svg } = cuboid({ faces: { front: FILL.pink } });
    return fig('A box shape with its front face shaded pink and labelled as one face; a face is one flat surface of a solid',
      `${svg}${line(f.bl, f.br, { stroke: COL.pink, w: 4 })}${txt((f.bl[0] + f.br[0]) / 2, (f.bl[1] + f.tl[1]) / 2 + 6, 'face', { size: 22, color: COL.pink, halo: false })}`);
  })(),

  'edge': (() => {
    const { f, b, svg } = cuboid({});
    return fig('A box shape with one edge, where two faces meet, drawn thick and teal and labelled as an edge',
      `${svg}${line(f.tr, b.tr, { stroke: COL.teal, w: 7 })}${txt(mid(f.tr, b.tr)[0] - 6, mid(f.tr, b.tr)[1] - 14, 'edge', { size: 20, color: COL.teal })}`);
  })(),

  'vertex': (() => {
    const { f, svg } = cuboid({});
    return fig('A box shape with one corner, where edges meet, marked with a large dot and labelled as a vertex',
      `${svg}${dot(f.tl, COL.pink, 9)}${txt(f.tl[0] - 14, f.tl[1] + 2, 'vertex', { size: 20, color: COL.pink, anchor: 'end' })}`);
  })(),

  'prism': (() => {
    const p = prism({});
    return fig('A solid with a triangle at the front and the same triangle all the way along its length, so the sides are flat rectangles; the triangle end is shaded',
      `${p.svg}${txt(96, 134, 'same', { size: 14, halo: false })}${txt(96, 150, 'shape', { size: 14, halo: false })}${txt(230, 176, 'all the way along', { size: 14, color: COL.grey, bold: false })}`);
  })(),

  'cross-section': (() => {
    const p = prism({});
    const slice = p.a ? [p.a, p.b, p.c].map((q) => add(q, [92, -40], 0.5)) : [];
    return fig('A solid with a triangle at its end and a dashed slice cut through its middle parallel to the end; the slice is the same triangle, shaded, and is the cross-section',
      `${p.svg}${poly(slice, { fill: FILL.pink, stroke: COL.pink, w: 3 })}${txt(12, 38, 'cross-section', { size: 16, color: COL.pink, anchor: 'start' })}${arrow([112, 34], [slice[2][0] - 4, slice[2][1] - 2], { stroke: COL.pink, w: 2.5 })}`);
  })(),

  'pyramid': (() => {
    const p = pyramid({});
    return fig('A solid with a square base and four triangular faces that meet at a point above the base, called the apex; hidden edges are dashed',
      `${p.svg}${dot(p.apex, COL.pink, 6)}${txt(p.apex[0] + 12, p.apex[1] + 2, 'apex', { size: 18, color: COL.pink, anchor: 'start' })}${txt(p.B[0] + 6, p.B[1] + 24, 'square base', { size: 15, color: COL.grey })}`);
  })(),

  'cone': (() => {
    const apex = [160, 22];
    const c = [160, 150];
    return fig('A solid with a circular base and a curved surface that narrows to a single point, the apex, at the top; the hidden part of the base edge is dashed',
      `${path(`M${apex[0]} ${apex[1]} L${c[0] - 84} ${c[1]} A84 22 0 0 0 ${c[0] + 84} ${c[1]} Z`, { fill: FILL.blue, ...NAVY })}${path(`M${c[0] - 84} ${c[1]} A84 22 0 0 1 ${c[0] + 84} ${c[1]}`, HIDDEN)}${dot(apex, COL.pink, 6)}${txt(apex[0] + 12, apex[1] + 6, 'apex', { size: 18, color: COL.pink, anchor: 'start' })}${txt(160, 192, 'circular base', { size: 15, color: COL.grey })}`);
  })(),

  'slant-height': (() => {
    const apex = [160, 22];
    const c = [160, 150];
    return fig('A cone with its sloping side from the apex down to the edge of the base drawn thick and pink as the slant height, and a dashed line straight down the middle for comparison',
      `${path(`M${apex[0]} ${apex[1]} L${c[0] - 84} ${c[1]} A84 22 0 0 0 ${c[0] + 84} ${c[1]} Z`, { fill: FILL.blue, ...NAVY })}${path(`M${c[0] - 84} ${c[1]} A84 22 0 0 1 ${c[0] + 84} ${c[1]}`, HIDDEN)}${line(apex, [c[0] + 84, c[1]], { stroke: COL.pink, w: 6 })}${line(apex, c, { stroke: COL.teal, w: 2.5, dash: '6 5' })}${rightMark(c, [c[0], c[1] - 24], [c[0] + 24, c[1]], 10)}`
      + `${txt(224, 78, 'slant height', { size: 16, color: COL.pink, anchor: 'start' })}${txt(150, 96, 'height', { size: 14, color: COL.teal, anchor: 'end' })}`);
  })(),

  'cylinder': (() => {
    const [top, bottom] = [[160, 48], [160, 150]];
    return fig('A solid with two flat circular ends joined by a curved side, like a tin can; the top face is shaded and the hidden part of the bottom edge is dashed',
      `${path(`M90 ${top[1]} L90 ${bottom[1]} A70 20 0 0 0 230 ${bottom[1]} L230 ${top[1]} Z`, { fill: FILL.blue, ...NAVY })}${path(`M90 ${bottom[1]} A70 20 0 0 1 230 ${bottom[1]}`, HIDDEN)}${ellipse(top, 70, 20, { fill: FILL.green })}${txt(160, 116, 'curved surface', { size: 15, color: COL.grey, halo: false })}${txt(160, 52, 'circular end', { size: 14, color: COL.grey, halo: false })}${txt(160, 192, 'two circular ends', { size: 15, color: COL.grey, bold: false, halo: false })}`);
  })(),

  'sphere': (() => {
    const c = [160, 100];
    return fig('A perfectly round ball with a dashed line round its middle and a dashed line from its centre to its surface, labelled as the radius',
      `${circle(c, 80, { fill: FILL.blue })}${path('M80 100 A80 22 0 0 0 240 100', { stroke: '#6b778a', w: 2.5 })}${path('M80 100 A80 22 0 0 1 240 100', HIDDEN)}${line(c, [240, 100], { stroke: COL.pink, w: 4 })}${dot(c, COL.navy, 5)}${dot([240, 100], COL.pink, 5)}${txt(200, 84, 'radius', { size: 17, color: COL.pink })}${txt(c[0] - 6, c[1] + 28, 'centre', { size: 15, anchor: 'end' })}`);
  })(),

  'hemisphere': (() => {
    const c = [160, 128];
    return fig('Half of a ball: a curved dome sitting on a flat circular face, with the hidden part of the flat face edge dashed',
      `${path(`M${c[0] - 86} ${c[1]} A86 86 0 0 1 ${c[0] + 86} ${c[1]} A86 22 0 0 1 ${c[0] - 86} ${c[1]} Z`, { fill: FILL.blue, ...NAVY })}${path(`M${c[0] - 86} ${c[1]} A86 22 0 0 0 ${c[0] + 86} ${c[1]}`, HIDDEN)}${txt(160, 82, 'curved surface', { size: 15, color: COL.grey, halo: false })}${txt(160, 176, 'flat circular face', { size: 15, color: COL.grey, bold: false, halo: false })}`);
  })(),

  'frustum': (() => {
    const [top, bottom] = [[160, 54], [160, 150]];
    return fig('A cone with its tip cut off by a flat slice parallel to the base, leaving a small circle at the top and a larger circle at the bottom, joined by a sloping curved side',
      `${path(`M${top[0] - 48} ${top[1]} L${bottom[0] - 88} ${bottom[1]} A88 22 0 0 0 ${bottom[0] + 88} ${bottom[1]} L${top[0] + 48} ${top[1]} Z`, { fill: FILL.blue, ...NAVY })}${path(`M${bottom[0] - 88} ${bottom[1]} A88 22 0 0 1 ${bottom[0] + 88} ${bottom[1]}`, HIDDEN)}${ellipse(top, 48, 13, { fill: FILL.green })}${txt(160, 192, 'a cone with its tip cut off', { size: 15, color: COL.grey, bold: false, halo: false })}`);
  })(),

  'net': (() => {
    const s = 38;
    const [x0, y0] = [40, 34];
    const cells = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]];
    const fills = [FILL.pink, FILL.blue, FILL.green, FILL.orange, FILL.blue, FILL.green];
    const flat = cells.map(([c, r], i) => rect(x0 + c * s, y0 + r * s, s, s, { fill: fills[i], w: 2.5 })).join('');
    const cube = (() => {
      const [fx, fy, size, d] = [232, 150, 42, [22, -14]];
      return `${poly([[fx, fy], [fx + size, fy], [fx + size, fy - size], [fx, fy - size]], { fill: FILL.blue, w: 2.5 })}${poly([[fx, fy - size], [fx + size, fy - size], [fx + size + d[0], fy - size + d[1]], [fx + d[0], fy - size + d[1]]], { fill: FILL.pink, w: 2.5 })}${poly([[fx + size, fy], [fx + size + d[0], fy + d[1]], [fx + size + d[0], fy - size + d[1]], [fx + size, fy - size]], { fill: FILL.green, w: 2.5 })}`;
    })();
    return fig('A flat cross-shaped pattern of six squares on the left, and on the right the cube it folds up to make',
      `${flat}${arrow([196, 96], [222, 96], { stroke: COL.grey, w: 3 })}${cube}${txt(100, 192, 'flat shape that folds up', { size: 14, color: COL.grey, bold: false, halo: false })}`);
  })(),

  'plan': (() => {
    const base = pyramid({ A: [26, 152], B: [100, 152], C: [140, 126], D: [66, 126], apexHeight: 78 });
    return fig('A square-based pyramid on the left, and on the right a square with its corners joined to the middle: the view of the pyramid looking straight down from above, called the plan',
      `${base.svg}${rect(196, 36, 90, 90, { fill: FILL.pink, stroke: COL.pink, w: 4 })}${line([196, 36], [286, 126], { w: 2.5 })}${line([286, 36], [196, 126], { w: 2.5 })}${txt(241, 150, 'plan', { size: 20, color: COL.pink })}${txt(241, 170, 'view from above', { size: 14, color: COL.grey, bold: false, halo: false })}${arrow([70, 12], [70, 36], { stroke: COL.grey, w: 2.5 })}`);
  })(),

  'elevation': (() => {
    const base = pyramid({ A: [26, 152], B: [100, 152], C: [140, 126], D: [66, 126], apexHeight: 78 });
    return fig('A square-based pyramid on the left, and on the right a triangle: the view of the pyramid looking straight at one side, called the elevation',
      `${base.svg}${poly([[196, 150], [286, 150], [241, 44]], { fill: FILL.pink, stroke: COL.pink, w: 4 })}${txt(241, 174, 'elevation', { size: 20, color: COL.pink })}${txt(241, 190, 'view from the front', { size: 14, color: COL.grey, bold: false, halo: false })}${arrow([62, 192], [62, 166], { stroke: COL.grey, w: 2.5 })}`);
  })(),

  'space-diagonal': (() => {
    const { f, b, svg } = cuboid({});
    return fig('A box shape with a thick pink line through the inside from one bottom corner at the front to the opposite top corner at the back, labelled as the space diagonal',
      `${svg}${line(f.bl, b.tr, { stroke: COL.pink, w: 5 })}${dot(f.bl, COL.pink, 6)}${dot(b.tr, COL.pink, 6)}${txt(mid(f.bl, b.tr)[0] - 10, mid(f.bl, b.tr)[1] - 14, 'space diagonal', { size: 16, color: COL.pink, anchor: 'end' })}`);
  })(),

  'line-plane-angle': (() => {
    const plane = [[30, 176], [226, 176], [300, 128], [104, 128]];
    const foot = [238, 152];
    const top = [238, 30];
    const start = [84, 160];
    return fig('A flat sloping sheet, the plane, with a slanting line rising from a point on it to a point above; a dashed line drops straight down from the top to the plane, and the angle at the bottom between the slanting line and its dashed shadow on the plane is shaded',
      `${poly(plane, { fill: FILL.blue, w: 3 })}${line(start, foot, { stroke: '#6b778a', w: 2.5, dash: '6 5' })}${line(top, foot, { stroke: '#6b778a', w: 2.5, dash: '6 5' })}${rightMark(foot, top, start, 12)}${wedge(start, foot, top, 56, { fill: FILL.pink })}${line(start, top, { stroke: COL.pink, w: 4.5 })}${dot(start, COL.navy, 5)}${dot(top, COL.pink, 5.5)}`
      + `${txt(186, 96, 'line', { size: 16, color: COL.pink, anchor: 'end' })}${txt(60, 118, 'plane', { size: 16, color: COL.grey })}${txt(194, 170, 'shadow', { size: 14, color: COL.grey, halo: false })}`);
  })(),

  'volume': (() => {
    const s = 44;
    const depthStep = [18, -12];
    const [nx, ny, nz] = [3, 2, 2];
    const origin = [30, 178];
    const front = (i, j) => [origin[0] + i * s, origin[1] - j * s];
    let g = '';
    // right side faces, then top faces, then front faces (so the front sits on top)
    const dz = (k) => [depthStep[0] * k, depthStep[1] * k];
    for (let k = 0; k < nz; k += 1) for (let j = 0; j < ny; j += 1) {
      const p = add(front(nx, j), dz(k));
      g += poly([p, add(p, dz(1)), add(p, [dz(1)[0], dz(1)[1] - s]), add(p, [0, -s])], { fill: FILL.orange, w: 1.8 });
    }
    for (let k = 0; k < nz; k += 1) for (let i = 0; i < nx; i += 1) {
      const p = add(front(i, ny), dz(k));
      g += poly([p, add(p, [s, 0]), add(p, [s + dz(1)[0], dz(1)[1]]), add(p, dz(1))], { fill: FILL.green, w: 1.8 });
    }
    for (let j = 0; j < ny; j += 1) for (let i = 0; i < nx; i += 1) g += rect(front(i, j + 1)[0], front(i, j + 1)[1], s, s, { fill: FILL.blue, w: 1.8 });
    return fig('A box built from small identical cubes, three along, two high and two deep, with the front, top and right faces drawn as grids of squares',
      `${g}${txt(262, 96, 'space inside,', { size: 16, color: COL.grey, bold: false, halo: false })}${txt(262, 116, 'counted in', { size: 16, color: COL.grey, bold: false, halo: false })}${txt(262, 136, 'cubes', { size: 16, color: COL.grey, bold: false, halo: false })}`);
  })(),

  'surface-area': (() => {
    const { svg, f } = cuboid({ faces: { front: FILL.pink, top: FILL.blue, right: FILL.green } });
    return fig('A box shape with its front, top and right faces shaded in three different colours; the surface area is the total area of all the faces',
      `${svg}${txt((f.bl[0] + f.br[0]) / 2, 128, 'front', { size: 17, color: COL.pink, halo: false })}${txt(168, 70, 'top', { size: 17, color: COL.blue, halo: false })}${txt(f.br[0] + 34, 116, 'side', { size: 17, color: COL.teal, halo: false })}${txt(160, 190, 'area of every face added up', { size: 14, color: COL.grey, bold: false, halo: false })}`);
  })(),
};
