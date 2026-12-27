// Where a point of a finished motionGraph() picture is, for a figure that adds something the library does not draw (a wall, a
// third path, thin rectangles). The places come from the picture's own tick marks, so an addition lies on the same axes.

/** The tick numbers of motionGraph() are written this far below (across) and beside (up) the places they name. */
const TICK_TEXT_DROP = 7;

const round = (value) => Math.round(value * 100) / 100;

/** A function from (across, up), in the graph's own units, to [x, y] in the drawing. `x` and `y` are the graph's [min, max, step]. */
export function placesOn(svg, { x, y }) {
  const tickAt = (axis, value) => {
    const found = new RegExp(`data-tick-${axis}="${value}" x="([^"]*)" y="([^"]*)"`).exec(svg);
    if (!found) throw new Error(`placesOn: the graph has no tick at ${value} on its ${axis} axis`);
    return Number(found[axis === 'x' ? 1 : 2]);
  };
  const [[, xmax, xstep], [, ymax, ystep]] = [x, y];
  const pixelsAcross = (tickAt('x', xmax) - tickAt('x', xstep)) / (xmax - xstep);
  const pixelsUp = (tickAt('y', ystep) - tickAt('y', ymax)) / (ymax - ystep);
  return (across, up) => [round(tickAt('x', xstep) + (across - xstep) * pixelsAcross), round(tickAt('y', ystep) - TICK_TEXT_DROP - (up - ystep) * pixelsUp)];
}

/** `addition` put into the picture `svg` in front of the first piece that contains `before` (so it is drawn under that piece). */
export function insertBefore(svg, before, addition) {
  const at = svg.indexOf(before);
  if (at < 0) throw new Error(`insertBefore: the picture has no ${before}`);
  return svg.slice(0, at) + addition + svg.slice(at);
}
