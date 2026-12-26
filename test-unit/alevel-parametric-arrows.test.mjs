// The direction arrowheads on the Parametric equations figures: each one sits on its curve, points the way the point moves as t
// increases (found here by walking the curve a little further on, not read back from the figure code), and keeps clear of every
// label and marked point. The figure's own words say which way the curve is traced.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FIGURES, CURVES, GEOM } from '../src/book/alevel/figures/parametric.mjs';
import { textBox, boxTouchesSegment } from './support/figure-label-boxes.mjs';

const FIGURES_WITH_ARROWS = ['parametric-points', 'parametric-circle', 'parametric-clockwise', 'parametric-sketch', 'parametric-wheel', 'parametric-ellipse', 'parametric-area-backwards'];
const LABEL_FONT_SIZE_PX = 24; // .graph-svg .svg-t in public/css/book-alevel.css
const MAX_DIRECTION_ERROR_DEGREES = 3;
const MIN_ARROWS = 2;
const MARKER_RADIUS_PX = 7;
const AIR_AROUND_MARKER_PX = 6;
const ARROW_HALF_LENGTH_PX = 9;

const attribute = (tag, name) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];

/** The pixel position of a point of the graph, from the picture's own size and range (written here, not taken from the figure code). */
function pixelOf(figureId, point) {
  const g = GEOM[figureId];
  const plotWidth = g.width - g.left - g.right;
  const plotHeight = g.height - g.top - g.bottom;
  return [g.left + ((point.x - g.xmin) / (g.xmax - g.xmin)) * plotWidth, g.top + plotHeight - ((point.y - g.ymin) / (g.ymax - g.ymin)) * plotHeight];
}

const curvePixel = (figureId, curve, t) => pixelOf(figureId, { x: curve.fx(t), y: curve.fy(t) });

function arrowheadsOf(svg) {
  return [...svg.matchAll(/<polygon [^>]*class="arrowhead direction"[^>]*>/g)].map(([tag]) => {
    const corners = attribute(tag, 'points').trim().split(/\s+/).map((pair) => pair.split(',').map(Number));
    assert.equal(corners.length, 3, 'an arrowhead is a triangle');
    return {
      curveName: attribute(tag, 'data-curve'),
      t: Number(attribute(tag, 'data-t')),
      tip: corners[0],
      baseMiddle: [(corners[1][0] + corners[2][0]) / 2, (corners[1][1] + corners[2][1]) / 2],
      corners,
    };
  });
}

for (const figureId of FIGURES_WITH_ARROWS) {
  const svg = FIGURES[figureId]();
  const arrowheads = arrowheadsOf(svg);

  test(`${figureId}: has direction arrowheads, and says which way the curve is traced`, () => {
    assert.ok(arrowheads.length >= MIN_ARROWS, `only ${arrowheads.length} arrowheads`);
    const title = /<title[^>]*>([\s\S]*?)<\/title>/.exec(svg)[1];
    const description = /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1];
    assert.match(title, /arrowheads/i, 'the title mentions the arrowheads');
    assert.match(description, /arrowheads[^.]*(increasing t|as t (grows|increases))/i, 'the description says the arrowheads show the direction of increasing t');
  });

  test(`${figureId}: every arrowhead sits on its curve and points along increasing t`, () => {
    for (const arrow of arrowheads) {
      const curve = CURVES[figureId].find((candidate) => candidate.name === arrow.curveName);
      assert.ok(curve, `${figureId}: no curve named ${arrow.curveName}`);
      assert.ok(arrow.t > curve.t0 && arrow.t < curve.t1, `t = ${arrow.t} is outside the curve's range`);
      const dt = (curve.t1 - curve.t0) / 10000;
      const before = curvePixel(figureId, curve, arrow.t - dt);
      const after = curvePixel(figureId, curve, arrow.t + dt);
      const at = curvePixel(figureId, curve, arrow.t);
      const middleOfArrow = [(arrow.tip[0] + arrow.baseMiddle[0]) / 2, (arrow.tip[1] + arrow.baseMiddle[1]) / 2];
      assert.ok(Math.hypot(middleOfArrow[0] - at[0], middleOfArrow[1] - at[1]) < 1.5, `the arrowhead at t = ${arrow.t} is not on the curve`);
      const curveAngle = Math.atan2(after[1] - before[1], after[0] - before[0]);
      const arrowAngle = Math.atan2(arrow.tip[1] - arrow.baseMiddle[1], arrow.tip[0] - arrow.baseMiddle[0]);
      let differenceDegrees = Math.abs(((curveAngle - arrowAngle) * 180) / Math.PI) % 360;
      if (differenceDegrees > 180) differenceDegrees = 360 - differenceDegrees;
      assert.ok(differenceDegrees < MAX_DIRECTION_ERROR_DEGREES, `the arrowhead at t = ${arrow.t} is ${differenceDegrees.toFixed(1)} degrees off the direction of increasing t`);
    }
  });

  test(`${figureId}: no arrowhead crosses a label or a marked point`, () => {
    const labels = [...svg.matchAll(/(<text [^>]*>)([\s\S]*?)<\/text>/g)]
      .filter(([, tag]) => attribute(tag, 'data-for'))
      .map(([, tag, content]) => {
        const text = content.replace(/<[^>]+>/g, '');
        return { text, box: textBox({ text, x: Number(attribute(tag, 'x')), y: Number(attribute(tag, 'y')), anchor: attribute(tag, 'text-anchor'), fontSize: LABEL_FONT_SIZE_PX }) };
      });
    assert.ok(labels.length > 0, 'the figure has labels');
    const markers = [...svg.matchAll(/<circle [^>]*class="pt"[^>]*>/g)].map(([tag]) => [Number(attribute(tag, 'cx')), Number(attribute(tag, 'cy'))]);
    for (const arrow of arrowheads) {
      const edges = arrow.corners.map((corner, index) => {
        const next = arrow.corners[(index + 1) % 3];
        return { x1: corner[0], y1: corner[1], x2: next[0], y2: next[1], halfStroke: 0 };
      });
      for (const label of labels) {
        for (const edge of edges) assert.ok(!boxTouchesSegment(label.box, edge), `the arrowhead at t = ${arrow.t} touches the label "${label.text}"`);
      }
      const middleOfArrow = [(arrow.tip[0] + arrow.baseMiddle[0]) / 2, (arrow.tip[1] + arrow.baseMiddle[1]) / 2];
      for (const [markerX, markerY] of markers) {
        const distance = Math.hypot(markerX - middleOfArrow[0], markerY - middleOfArrow[1]);
        assert.ok(distance > MARKER_RADIUS_PX + AIR_AROUND_MARKER_PX + ARROW_HALF_LENGTH_PX, `the arrowhead at t = ${arrow.t} sits on a marked point`);
      }
    }
  });
}
