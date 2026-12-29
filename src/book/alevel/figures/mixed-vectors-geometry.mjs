// Figures for the Mixed problems: vectors and geometry page (src/pages/courses/a-level/mixed-vectors-geometry.html).
//
// A question figure: it shows which piece is the segment, and gives no area and no working.
// The same scale is used on both axes, so the circle is round and the angle looks the size it is.
import { clearPlane as plane } from '../figure-lib.mjs';

const WIDTH = 600;
const RANGE = { xmin: -1.6, xmax: 11.6, ymin: -1.5, ymax: 11.4 };
const HALO = 'paint-order:stroke;stroke:var(--paper);stroke-width:8px;stroke-linejoin:round';

/** The radius (cm) and the angle (radians) of the sector in Question 8. */
export const SECTOR = { radius: 10, angle: 1.2 };

export const FIGURES = {
  'mixed-vectors-geometry-q-sector': () => {
    const unit = (WIDTH - 64 - 48) / (RANGE.xmax - RANGE.xmin);
    const height = Math.round(unit * (RANGE.ymax - RANGE.ymin) + 44 + 52);
    const p = plane({ ...RANGE, width: WIDTH, height, left: 64, right: 48, top: 44, bottom: 52, grid: false, ticks: false, tickLabels: false, axes: false });
    const { radius, angle } = SECTOR;
    const at = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
    const pixel = ([x, y]) => `${p.X(x).toFixed(2)},${p.Y(y).toFixed(2)}`;
    const arc = (r, steps = 80) => Array.from({ length: steps + 1 }, (_, i) => at(r, (angle * i) / steps));
    const path = (points, cls) => p.raw(`<path class="${cls}" d="M${points.map(pixel).join(' L')}"/>`);
    const words = (x, y, text, anchor = 'middle') => p.raw(`<text class="svg-t" style="${HALO}" x="${p.X(x).toFixed(2)}" y="${p.Y(y).toFixed(2)}" text-anchor="${anchor}">${text}</text>`);
    const a = at(radius, 0);
    const b = at(radius, angle);

    p.raw(`<polygon class="shade" points="${arc(radius).map(pixel).join(' ')}"/>`); // the polygon closes along the chord
    p.line(0, 0, ...a, { cls: 'line', clip: false });
    p.line(0, 0, ...b, { cls: 'line', clip: false });
    p.line(...a, ...b, { cls: 'line', clip: false });
    path(arc(radius), 'curve');
    path(arc(2), 'guide');
    words(-0.3, -0.9, 'O', 'end');
    words(a[0] + 0.3, -0.9, 'A', 'start');
    words(b[0], b[1] + 0.6, 'B');
    words(5, -1, '10 cm');
    words(1.3, 5, '10 cm', 'end');
    words(3.6, 1.8, '1.2 rad');
    p.raw(`<rect class="shade" x="${p.X(5.4)}" y="${p.Y(10.6) - 24}" width="40" height="24"/>`);
    words(6.6, 10.6, 'segment', 'start');
    return p.svg({
      id: 'mixed-vectors-geometry-q-sector',
      title: 'A sector OAB with its chord AB, and the segment between the chord and the arc shaded',
      desc: 'A sector of a circle with centre O. The two straight sides OA and OB are each labelled 10 cm, and the angle at O between them is labelled 1.2 rad. A straight chord joins A to B. The piece between the chord and the curved arc AB is shaded: this is the segment. The triangle OAB is not shaded.',
    });
  },
};
