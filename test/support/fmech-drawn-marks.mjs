// Reads back where the marks of a Further Mechanics picture are drawn, in drawing units (y runs down the page), so a unit test
// can measure the picture itself and not only the numbers it was asked to show. For pictures made with src/book/fmech/figure-parts.mjs.

/** Every arrow: { attributes (its data-* values by name), from, to } with `to` the very tip. */
export function drawnArrows(svg) {
  const arrow = /<g class="[^"]*arrow-group"([^>]*)><line class="[^"]*" x1="([^"]+)" y1="([^"]+)"[^>]*\/><polygon class="[^"]*" points="([^ ,]+),([^ ,]+) /g;
  return [...svg.matchAll(arrow)].map(([, attributeText, fromX, fromY, toX, toY]) => ({
    attributes: Object.fromEntries([...attributeText.matchAll(/data-([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [name, value])),
    from: [Number(fromX), Number(fromY)],
    to: [Number(toX), Number(toY)],
  }));
}

/** The one arrow whose data-<attribute> is `value`. */
export function drawnArrow(svg, attribute, value) {
  const found = drawnArrows(svg).filter(({ attributes }) => attributes[attribute] === value);
  if (found.length !== 1) throw new Error(`${found.length} arrows have data-${attribute}="${value}"; expected one`);
  return found[0];
}

export const arrowLength = ({ from, to }) => Math.hypot(to[0] - from[0], to[1] - from[1]);

/** The middle of the cross marked `name`. */
export function drawnCross(svg, name) {
  const [, left, top, right, bottom] = svg.match(new RegExp(`data-mark="${name}" d="M (\\S+) (\\S+) L (\\S+) (\\S+) `));
  return [(Number(left) + Number(right)) / 2, (Number(top) + Number(bottom)) / 2];
}

/** The corners of the polygon that carries `attributeText`, in order. */
export function drawnPolygon(svg, attributeText) {
  const tag = [...svg.matchAll(/<polygon [^>]*>/g)].map(([text]) => text).find((text) => text.includes(attributeText));
  if (!tag) throw new Error(`no polygon has ${attributeText}`);
  return tag.match(/points="([^"]+)"/)[1].split(' ').map((point) => point.split(',').map(Number));
}
