// Pictures of the glossary words of Mechanics. docs/glossary-structure.md, section 4.
import { TINT, dot, frame, seg, text } from '../../alevel/term-figures/draw.mjs';

/** An ellipse, its two foci, and the two lines from one point of it whose lengths have a fixed total. */
function focus() {
  const centre = { x: 260, y: 150 };
  const [halfWidth, halfHeight] = [200, 120];
  const focusDistance = Math.sqrt(halfWidth ** 2 - halfHeight ** 2);
  const angle = 1.05;
  const point = { x: centre.x + halfWidth * Math.cos(angle), y: centre.y - halfHeight * Math.sin(angle) };
  const foci = [centre.x - focusDistance, centre.x + focusDistance];
  const body = `<ellipse class="line" cx="${centre.x}" cy="${centre.y}" rx="${halfWidth}" ry="${halfHeight}" style="fill:${TINT}"/>`
    + foci.map((x) => seg(x, centre.y, point.x, point.y, 'curve') + dot(x, centre.y) + text(x + (x < centre.x ? 24 : -24), centre.y + 34, 'focus')).join('') + dot(point.x, point.y);
  return frame('focus', 'The two foci of an ellipse', 'An ellipse with two points marked inside it, one towards each end, both labelled focus. A straight line joins each focus to the same point on the ellipse.', body, { height: 300 });
}

export const FIGS = { focus: focus() };
