// Figures for the Hanging and resting bodies topic page (src/pages/courses/further-mechanics/suspended-bodies.html).
// Each is drawn by lamina() (src/book/fmech/figure-lib.mjs) from the numbers it shows, so a picture cannot disagree with
// the working on the page. A body drawn "in its own picture" has labelled axes; a body drawn hanging, or resting on a slope,
// is the same body turned (the helpers below turn it by the angle the working finds), with no axes. A centre of mass G is
// marked only on a figure that belongs to a worked example; a figure on a question carries the given shape and never G.
import { lamina } from '../figure-lib.mjs';
import { angleArc, cross, dot, fmt, guideLine, polygonOf, rightAngleMark, sketch, toDegrees, words } from '../figure-parts.mjs';

const roundForFigure = (value) => Math.round(value * 1e4) / 1e4;
const turnPoint = ([x, y], [aboutX, aboutY], angleRadians) => {
  const [dx, dy] = [x - aboutX, y - aboutY];
  return [aboutX + dx * Math.cos(angleRadians) - dy * Math.sin(angleRadians), aboutY + dx * Math.sin(angleRadians) + dy * Math.cos(angleRadians)];
};

/** Named corners of a hanging body (the name goes on the side facing away from the centre of mass), so an edge can be called A B. */
function cornerNames(hanging, named) {
  return named.map(([name, index]) => {
    const [x, y] = hanging.corners[index];
    const [dx, dy] = [x - hanging.centreAt[0], y - hanging.centreAt[1]];
    const side = Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'right' : 'left') : (dy >= 0 ? 'above' : 'below');
    return { at: [x, y], label: name, side };
  });
}

/** The axes (hidden) that just contain every point, with a margin. */
function fitHiddenAxes(points, margin = 1.5) {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  return { xmin: Math.floor(Math.min(...xs) - margin), xmax: Math.ceil(Math.max(...xs) + margin), ymin: Math.floor(Math.min(...ys) - margin), ymax: Math.ceil(Math.max(...ys) + margin), hidden: true };
}

/**
 * A body hanging freely: its corners (`outline`, in the body's own picture), the pivot and its centre of mass G are
 * turned about the pivot until the line from the pivot to G points straight down. Returns what lamina() needs.
 */
function hangingBody({ outline, pivot, centre }) {
  const angleOfPivotToCentre = Math.atan2(centre[1] - pivot[1], centre[0] - pivot[0]);
  const turn = -Math.PI / 2 - angleOfPivotToCentre; // to point straight down
  const placed = (point) => turnPoint(point, pivot, turn).map(roundForFigure);
  const corners = outline.map(placed);
  const centreAt = placed(centre);
  const pivotAt = pivot.map(roundForFigure);
  return { corners, centreAt, pivotAt, axes: fitHiddenAxes([...corners, centreAt, pivotAt]) };
}

/**
 * A body resting on a rough slope that falls to the right, its base along the slope, the slope at `slopeDegrees`.
 * `body` is in its own picture: the base along the x-axis from the lower corner at (0, 0) up the slope, y measured
 * perpendicular to the slope. Returns the slope wedge, the body's corners, and where its centre of mass G and the lower corner are.
 */
function bodyOnSlope({ body, centre, slopeDegrees, runUpFromBottom = 5, slopeLength = 40 }) {
  const slope = (slopeDegrees * Math.PI) / 180;
  const up = [-Math.cos(slope), Math.sin(slope)]; // up the slope
  const normal = [Math.sin(slope), Math.cos(slope)]; // away from the slope
  const bottomEnd = [slopeLength * Math.cos(slope), 0];
  const lowerCorner = [bottomEnd[0] + runUpFromBottom * up[0], bottomEnd[1] + runUpFromBottom * up[1]];
  const placed = ([x, y]) => [lowerCorner[0] + x * up[0] + y * normal[0], lowerCorner[1] + x * up[1] + y * normal[1]].map(roundForFigure);
  const corners = body.map(placed);
  const centreAt = placed(centre);
  const wedge = [[0, 0], [roundForFigure(bottomEnd[0]), 0], [0, roundForFigure(slopeLength * Math.sin(slope))]];
  const lowerAt = lowerCorner.map(roundForFigure);
  return { wedge, corners, centreAt, lowerAt, axes: fitHiddenAxes([...wedge, ...corners, centreAt, lowerAt], 1) };
}

// the L-shaped lamina of the running example: a horizontal bar and a vertical bar (see the page), G at (4.5, 3)
const L_OUTLINE = [[0, 0], [12, 0], [12, 3], [3, 3], [3, 9], [0, 9]];
const L_CENTRE = [4.5, 3];
const L_PIVOT = [0, 9];

const PANEL_FOOT = 44; // room below the lowest corner, for the end of the dashed vertical

/**
 * The L of the running example hung from `pivot`, drawn with parts from figure-parts.mjs: the vertical from the pivot through G
 * dashed, and the angle between that vertical and the edge from the pivot towards `edgeEnd` marked at the pivot. `corner` is
 * the foot of the perpendicular from G to the edge, for the right-angled triangle (with its two side lengths), or null.
 */
function hangingPanel({ pivot, pivotName, edgeEnd, edgeEndName, angleText, corner = null, sideLengths = null, unit, pivotAt, arcRadius = 64, labelRadius = arcRadius + 28, labelAngle, labelAnchor }) {
  const extras = [edgeEnd, ...(corner ? [corner] : [])];
  const hanging = hangingBody({ outline: [...L_OUTLINE, ...extras], pivot, centre: L_CENTRE });
  const toPage = ([x, y]) => [pivotAt[0] + (x - hanging.pivotAt[0]) * unit, pivotAt[1] - (y - hanging.pivotAt[1]) * unit];
  const outline = hanging.corners.slice(0, L_OUTLINE.length).map(toPage);
  const [endAt, cornerAt] = hanging.corners.slice(L_OUTLINE.length).map(toPage);
  const centreAt = toPage(hanging.centreAt);
  const directionTo = ([x, y], [fromX, fromY]) => (toDegrees(Math.atan2(fromY - y, x - fromX)) + 360) % 360;
  const edgeDirection = directionTo(endAt, pivotAt);
  const lowest = Math.max(...outline.map(([, y]) => y));
  // a name goes just outside the lamina, on the far side of the point from G
  const outwards = ([x, y], distance) => {
    const length = Math.hypot(x - centreAt[0], y - centreAt[1]);
    return [x + ((x - centreAt[0]) / length) * distance, y + ((y - centreAt[1]) / length) * distance + 8];
  };
  const parts = [
    polygonOf(outline, 'wedge', `data-hung-from="${pivotName}" data-angle="${fmt(Math.abs(edgeDirection - 270))}"`),
    guideLine(pivotAt, [pivotAt[0], lowest + 26]),
    angleArc(pivotAt, arcRadius, Math.min(edgeDirection, 270), Math.max(edgeDirection, 270), angleText, { labelRadius, labelAngle, anchor: labelAnchor }),
  ];
  if (corner) {
    const inside = [(pivotAt[0] + centreAt[0] + cornerAt[0]) / 3, (pivotAt[1] + centreAt[1] + cornerAt[1]) / 3];
    const besideSide = (from, to) => { // just outside the triangle, level with the middle of the side
      const middle = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
      const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
      const normal = [(from[1] - to[1]) / length, (to[0] - from[0]) / length];
      const outward = Math.sign(normal[0] * (middle[0] - inside[0]) + normal[1] * (middle[1] - inside[1]));
      return [middle[0] + outward * normal[0] * 26, middle[1] + outward * normal[1] * 26 + 8];
    };
    const [towardsPivot, towardsCentre] = [directionTo(pivotAt, cornerAt), directionTo(centreAt, cornerAt)];
    const isAnticlockwise = Math.abs((towardsCentre - towardsPivot + 360) % 360 - 90) < 0.01;
    parts.push(guideLine(cornerAt, centreAt), rightAngleMark(cornerAt, isAnticlockwise ? towardsPivot : towardsCentre, 16),
      words(besideSide(pivotAt, cornerAt), sideLengths[0], { small: true }), words(besideSide(cornerAt, centreAt), sideLengths[1], { small: true }));
  }
  parts.push(dot(pivotAt), words([pivotAt[0], pivotAt[1] - 20], pivotName), cross(centreAt, 'G'), words([centreAt[0] + 18, centreAt[1] + 8], 'G', { anchor: 'start' }),
    words(outwards(endAt, 26), edgeEndName));
  return { parts, lowest };
}

// a uniform rectangle 12 cm by 5 cm hung from the corner A
const RECTANGLE_OUTLINE = [[0, 0], [12, 0], [12, 5], [0, 5]];
const RECTANGLE_CENTRE = [6, 2.5];

export const FIGURES = {
  // ---- lesson 1: hanging freely ----
  'suspended-bodies-rectangle-hanging': () => {
    const hanging = hangingBody({ outline: RECTANGLE_OUTLINE, pivot: [0, 5], centre: RECTANGLE_CENTRE });
    return lamina({
      id: 'suspended-bodies-rectangle-hanging',
      title: 'A rectangular lamina hanging freely from the corner A, with the vertical through A passing through its centre of mass',
      desc: 'A rectangle 12 centimetres by 5 centimetres hanging from the corner A at the top, turned so that its diagonal from A is vertical. A dashed vertical line runs from A straight down to the centre of mass G, marked with a cross. The corners are named A, B, C and D, with A B 12 centimetres and B C 5 centimetres. The centre of mass is at the middle of the diagonal A C, 6.5 centimetres below A.',
      axes: hanging.axes,
      shapes: [{ kind: 'polygon', points: hanging.corners, style: 'lamina' }],
      lines: [[hanging.pivotAt, hanging.centreAt]],
      particles: [{ at: hanging.pivotAt, label: 'A', side: 'left' }, ...cornerNames(hanging, [['D', 0], ['C', 1], ['B', 2]])],
      marks: [{ at: hanging.centreAt, label: 'G', side: 'right' }],
    });
  },

  // ---- lesson 2: the vertical through the pivot ----
  'suspended-bodies-l-original': () => lamina({
    id: 'suspended-bodies-l-original',
    title: 'An L-shaped lamina in its own picture, with the line from the pivot A to the centre of mass G',
    desc: 'An L-shape on axes from minus 1 to 13 metres across and minus 1 to 10 metres up. A horizontal rectangle runs from (0, 0) to (12, 3) and a vertical rectangle from (0, 3) to (3, 9). The pivot A is the top left corner, at (0, 9). The centre of mass G, marked with a cross, is at (4.5, 3). A dashed line runs from A to G, and a second dashed line runs from the point (0, 3) across to G, so that A, G and the point (0, 3) are the corners of a right-angled triangle with sides 6 and 4.5 and a hypotenuse of 7.5.',
    axes: { xmin: -1, xmax: 13, ymin: -1, ymax: 10, step: 2, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [
      { kind: 'rectangle', from: [0, 0], to: [12, 3], style: 'lamina' },
      { kind: 'rectangle', from: [0, 3], to: [3, 9], style: 'lamina' },
    ],
    lines: [[L_PIVOT, L_CENTRE], [[0, 3], L_CENTRE]],
    particles: [{ at: L_PIVOT, label: 'A', side: 'right' }],
    marks: [{ at: L_CENTRE, label: 'G', side: 'above' }],
  }),

  // ---- lesson 3: the angle with the vertical ----
  'suspended-bodies-l-hanging': () => {
    const hanging = hangingBody({ outline: L_OUTLINE, pivot: L_PIVOT, centre: L_CENTRE });
    return lamina({
      id: 'suspended-bodies-l-hanging',
      title: 'The L-shaped lamina hanging freely from the corner A, with the vertical through A and the centre of mass G',
      desc: 'The L-shaped lamina of the previous figure turned so that it hangs from the pivot A at the top. A dashed vertical line runs from A straight down 7.5 metres to the centre of mass G, marked with a cross. The long left-hand edge of the lamina, from A down to the foot of the L, leans away from this vertical line by an angle whose tangent is 4.5 divided by 6.',
      axes: hanging.axes,
      shapes: [{ kind: 'polygon', points: hanging.corners, style: 'lamina' }],
      lines: [[hanging.pivotAt, hanging.centreAt]],
      particles: [{ at: hanging.pivotAt, label: 'A', side: 'above' }],
      marks: [{ at: hanging.centreAt, label: 'G', side: 'right' }],
    });
  },
  'suspended-bodies-q-l': () => lamina({
    id: 'suspended-bodies-q-l',
    title: 'An L-shaped lamina with the corner A marked',
    desc: 'An L-shape on axes from minus 1 to 13 metres across and minus 1 to 13 metres up. A horizontal rectangle runs from (0, 0) to (12, 4) and a vertical rectangle from (0, 4) to (3, 12). The corner A, at (12, 0), is marked with a dot. No centre of mass is marked.',
    axes: { xmin: -1, xmax: 13, ymin: -1, ymax: 13, step: 2, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [
      { kind: 'rectangle', from: [0, 0], to: [12, 4], style: 'lamina' },
      { kind: 'rectangle', from: [0, 4], to: [3, 12], style: 'lamina' },
    ],
    particles: [{ at: [12, 0], label: 'A', side: 'right' }],
  }),

  // ---- lesson 4: hanging from a different point ----
  'suspended-bodies-two-pivots': () => {
    const fromA = hangingPanel({ pivot: L_PIVOT, pivotName: 'A', edgeEnd: [0, 0], edgeEndName: 'O', angleText: '36.9\u00b0', labelRadius: 146, labelAngle: 248, unit: 25, pivotAt: [200, 50] });
    const fromB = hangingPanel({ pivot: [12, 0], pivotName: 'B', edgeEnd: [0, 0], edgeEndName: 'O', angleText: '21.8\u00b0', labelRadius: 88, labelAngle: 303, labelAnchor: 'start', unit: 25, pivotAt: [540, 50] });
    return sketch('hangingPanels', {
      id: 'suspended-bodies-two-pivots',
      title: 'The same L-shaped lamina hung from the corner A and then from the corner B',
      desc: 'Two pictures of the same L-shaped lamina, side by side. On the left it hangs from the corner A, and the long left-hand edge, from A to O, leans at 36.9 degrees to the dashed vertical line through A. On the right it hangs from the corner B, at the end of the bottom edge, and the bottom edge, from B to O, leans at 21.8 degrees to the dashed vertical line through B. In both, the vertical line passes through the same point of the lamina, its centre of mass G.',
    }, 720, Math.max(fromA.lowest, fromB.lowest) + PANEL_FOOT, [fromA.parts, fromB.parts]);
  },
  'suspended-bodies-pivot-c': () => {
    const panel = hangingPanel({ pivot: [3, 9], pivotName: 'C', edgeEnd: [3, 3], edgeEndName: 'D', angleText: '\u03b8', corner: [3, 3], sideLengths: ['6', '1.5'], labelRadius: 126, unit: 40, pivotAt: [330, 60] });
    return sketch('hangingPanels', {
      id: 'suspended-bodies-pivot-c',
      title: 'The L-shaped lamina hung from the corner C, with the right-angled triangle from C to G',
      desc: 'The L-shaped lamina hangs from the corner C. A dashed vertical line runs from C straight down through the centre of mass G. The edge from C to D leans away from it by the angle theta, marked at C. The triangle C D G has its right angle at D, with C D labelled 6 and D G labelled 1.5.',
    }, 720, panel.lowest + PANEL_FOOT, panel.parts);
  },
  'suspended-bodies-pivot-n': () => {
    const panel = hangingPanel({ pivot: [6, 0], pivotName: 'N', edgeEnd: [0, 0], edgeEndName: 'O', angleText: '\u03b8', corner: [4.5, 0], sideLengths: ['1.5', '3'], unit: 46, pivotAt: [360, 165], arcRadius: 38 });
    return sketch('hangingPanels', {
      id: 'suspended-bodies-pivot-n',
      title: 'The L-shaped lamina hung from N, the midpoint of its bottom edge, with the right-angled triangle from N to G',
      desc: 'The L-shaped lamina hangs from N, the midpoint of its bottom edge. A dashed vertical line runs from N straight down through the centre of mass G. The part of the edge from N towards O leans away from it by the angle theta, marked at N. The right-angled triangle has a side of 1.5 along the edge from N and a side of 3 from there to G.',
    }, 720, panel.lowest + PANEL_FOOT, panel.parts);
  },

  // ---- lesson 5: resting on a slope ----
  'suspended-bodies-slope-rectangle': () => {
    const resting = bodyOnSlope({ body: [[0, 0], [12, 0], [12, 20], [0, 20]], centre: [6, 10], slopeDegrees: (Math.atan(0.6) * 180) / Math.PI });
    return lamina({
      id: 'suspended-bodies-slope-rectangle',
      title: 'A rectangular lamina on the point of tipping on a slope, with the vertical through its centre of mass passing through the lower corner',
      desc: 'A slope that falls to the right, drawn as a triangle outline. A rectangle 12 centimetres wide along the slope and 20 centimetres high stands with its base on the slope. Its centre of mass G, marked with a cross, is 10 centimetres above the middle of the base. A dashed vertical line runs from G straight down to the lower corner A of the base, where the dot is. The slope is at the angle at which the lamina is on the point of tipping, whose tangent is 0.6.',
      axes: resting.axes,
      shapes: [{ kind: 'triangle', points: resting.wedge, style: 'frame' }, { kind: 'polygon', points: resting.corners, style: 'lamina' }],
      lines: [[resting.centreAt, resting.lowerAt]],
      particles: [{ at: resting.lowerAt, label: 'A', side: 'below' }],
      marks: [{ at: resting.centreAt, label: 'G', side: 'left' }],
    });
  },
  'suspended-bodies-slope-triangle': () => {
    const resting = bodyOnSlope({ body: [[0, 0], [12, 0], [3, 9]], centre: [5, 3], slopeDegrees: (Math.atan(5 / 3) * 180) / Math.PI, runUpFromBottom: 4, slopeLength: 28 });
    return lamina({
      id: 'suspended-bodies-slope-triangle',
      title: 'A triangular lamina on the point of tipping on a slope, with the vertical through its centre of mass passing through the lower corner',
      desc: 'A slope that falls to the right, drawn as a triangle outline. A triangle with a base of 12 centimetres along the slope and a height of 9 centimetres stands on the slope, its top vertex above the point 3 centimetres up the base from the lower corner A. Its centre of mass G, marked with a cross, is 3 centimetres above the base and 5 centimetres up the base from A. A dashed vertical line runs from G straight down to A, where the dot is. The tangent of the angle of the slope is 5 divided by 3.',
      axes: resting.axes,
      shapes: [{ kind: 'triangle', points: resting.wedge, style: 'frame' }, { kind: 'triangle', points: resting.corners, style: 'lamina' }],
      lines: [[resting.centreAt, resting.lowerAt]],
      particles: [{ at: resting.lowerAt, label: 'A', side: 'below' }],
      marks: [{ at: resting.centreAt, label: 'G', side: 'left' }],
    });
  },
};
