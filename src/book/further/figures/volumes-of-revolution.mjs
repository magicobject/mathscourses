// Figures for the Further Pure "Volumes of revolution" page (src/pages/courses/further-pure/volumes-of-revolution.html).
//
// Both belong to lesson 3, "a region between two curves", and are drawn from the same two functions, y = x and y = x^2:
// the region with one thin strip, and the washer that strip sweeps out, seen face on. The washer's radii are the two heights
// of the strip, so the ring has the proportions of the region. test-unit/further-volumes-of-revolution.test.mjs recomputes them.
import { plane } from '../../alevel/figure-lib.mjs';

export const upperCurve = (x) => x;
export const lowerCurve = (x) => x * x;
/** Where the two curves meet, and the thin strip drawn between them. */
export const MEETING_XS = Object.freeze([0, 1]);
export const STRIP = Object.freeze({ x: 0.7, width: 0.06 });

const WIDTH = 600;
const MARGIN = Object.freeze({ left: 40, right: 40, top: 50, bottom: 40 });
const fmt = (value) => (Math.round(value * 100) / 100).toString();

/** A plane at the same number of pixels per unit across and up. */
function equalPlane([xmin, xmax], [ymin, ymax], options = {}) {
  const unit = (WIDTH - MARGIN.left - MARGIN.right) / (xmax - xmin);
  const height = Math.round((ymax - ymin) * unit + MARGIN.top + MARGIN.bottom);
  return plane({ xmin, xmax, ymin, ymax, width: WIDTH, height, ...MARGIN, grid: false, ticks: false, ...options });
}

/** A measuring line with an arrowhead at each end, between two points in graph units. */
function measure(graph, from, to, name) {
  const [x1, y1, x2, y2] = [graph.X(from[0]), graph.Y(from[1]), graph.X(to[0]), graph.Y(to[1])];
  const length = Math.hypot(x2 - x1, y2 - y1);
  const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
  const head = (tipX, tipY, way) => `<polygon class="arrowhead" points="${fmt(tipX)},${fmt(tipY)} ${fmt(tipX - way * 14 * ux - 6 * uy)},${fmt(tipY - way * 14 * uy + 6 * ux)} ${fmt(tipX - way * 14 * ux + 6 * uy)},${fmt(tipY - way * 14 * uy - 6 * ux)}"/>`;
  graph.raw(`<g data-measure="${name}" data-from="${from.join(',')}" data-to="${to.map((value) => +value.toFixed(6)).join(',')}"><line class="line" style="stroke-width:2.5" x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}"/>${head(x2, y2, 1)}${head(x1, y1, -1)}</g>`);
}

export const FIGURES = {
  'volumes-of-revolution-between-curves': () => {
    const graph = equalPlane([-0.12, 1.4], [-0.12, 1.22]);
    const [start, end] = MEETING_XS;
    graph.shade(upperCurve, lowerCurve, start, end);
    const { x, width } = STRIP;
    const [left, right] = [x - width / 2, x + width / 2];
    const corners = [[left, lowerCurve(x)], [right, lowerCurve(x)], [right, upperCurve(x)], [left, upperCurve(x)]];
    graph.raw(`<polygon class="shade strip" data-strip="${x}" points="${corners.map(([px, py]) => `${fmt(graph.X(px))},${fmt(graph.Y(py))}`).join(' ')}"/>`);
    graph.curve(upperCurve, { from: start, to: 1.14 });
    graph.curve(lowerCurve, { from: start, to: 1.09, cls: 'curve-b' });
    for (const meeting of MEETING_XS) graph.point(meeting, upperCurve(meeting));
    measure(graph, [left - 0.045, 0], [left - 0.045, upperCurve(x)], 'y1');
    measure(graph, [right + 0.045, 0], [right + 0.045, lowerCurve(x)], 'y2');
    graph.text(left - 0.085, 0.07, 'y_1', { anchor: 'end' });
    graph.text(right + 0.085, 0.07, 'y_2', { anchor: 'start' });
    graph.text(0.96, 1.1, 'y = x', { anchor: 'end' });
    graph.text(1.0, 0.76, 'y = x^2', { anchor: 'start' });
    return graph.svg({
      id: 'volumes-of-revolution-between-curves',
      title: 'The region between the line y equals x and the curve y equals x squared, with one thin upright strip',
      desc: 'Axes x and y with the same scale on both. A solid line y = x and a dashed curve y = x squared start together at the origin and cross again further up, at the two dots. The region between them is shaded, the line above the curve. One thin upright strip fills the gap between the curve and the line. The height from the x-axis to the top of the strip is labelled y 1, and the height from the x-axis to the bottom of the strip is labelled y 2.',
    });
  },

  'volumes-of-revolution-washer': () => {
    const outer = 1;
    const inner = lowerCurve(STRIP.x) / upperCurve(STRIP.x);
    const graph = equalPlane([-1.7, 1.7], [-1.5, 1.08], { axes: false });
    const [cx, cy] = [graph.X(0), graph.Y(0)];
    const [outerPixels, innerPixels] = [graph.X(outer) - cx, graph.X(inner) - cx];
    const circlePath = (radius) => `M${fmt(cx - radius)} ${fmt(cy)} a${fmt(radius)} ${fmt(radius)} 0 1 0 ${fmt(2 * radius)} 0 a${fmt(radius)} ${fmt(radius)} 0 1 0 ${fmt(-2 * radius)} 0Z`;
    graph.raw(`<path class="shade" fill-rule="evenodd" d="${circlePath(outerPixels)} ${circlePath(innerPixels)}"/>`);
    graph.raw(`<circle class="curve" data-radius="${outer}" cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(outerPixels)}"/>`);
    graph.raw(`<circle class="curve-b" data-radius="${+inner.toFixed(6)}" cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(innerPixels)}"/>`);
    const at = (radius, degrees) => [radius * Math.cos((degrees * Math.PI) / 180), radius * Math.sin((degrees * Math.PI) / 180)];
    measure(graph, [0, 0], at(outer, 145), 'y1');
    measure(graph, [0, 0], at(inner, 35), 'y2');
    graph.point(0, 0);
    graph.text(...at(0.4, 172), 'y_1', { dy: 8 });
    graph.text(...at(0.4, 8), 'y_2', { dy: 8 });
    graph.text(0, -1.36, 'area = πy_1^2 - πy_2^2');
    return graph.svg({
      id: 'volumes-of-revolution-washer',
      title: 'One slice of the solid seen face on: a flat ring with outer radius y 1 and inner radius y 2',
      desc: 'Two circles with the same centre. The ring between them is shaded and the middle is an empty hole. A radius from the centre to the outer circle is labelled y 1. A shorter radius from the centre to the inner circle is labelled y 2. Underneath: area equals pi y 1 squared minus pi y 2 squared.',
    });
  },
};
