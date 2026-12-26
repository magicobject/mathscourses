// The things a KS1 counting picture is made of, one drawing each, centred on a point in a cell of 56.

export const OBJECT_KINDS = {
  apple: { one: 'apple', many: 'apples' },
  // Green, and with a ring round it, so it is told apart from the red apple without its colour.
  greenapple: { one: 'green apple', many: 'green apples' },
  star: { one: 'star', many: 'stars' },
  bird: { one: 'bird', many: 'birds' },
  // A bird seen from the front, so that both its eyes show (for counting eyes in 2s).
  frontbird: { one: 'bird', many: 'birds' },
  counter: { one: 'counter', many: 'counters' },
};

export function objectShape(kind, cx, cy) {
  if (kind === 'apple') return `<circle class="ks1-obj ks1-obj-apple" cx="${cx}" cy="${cy + 3}" r="19"/><path class="ks1-obj-stem" d="M${cx} ${cy - 14} q2 -9 8 -11" fill="none"/><ellipse class="ks1-obj-leaf" cx="${cx + 9}" cy="${cy - 20}" rx="7" ry="3.5"/>`;
  if (kind === 'greenapple') return `<g transform="translate(${cx} ${cy + 2}) scale(.8)">${objectShape('apple', 0, 0).replace('ks1-obj-apple', 'ks1-obj-greenapple')}</g><circle class="ks1-obj-ring" cx="${cx}" cy="${cy}" r="25"/>`;
  if (kind === 'star') return `<polygon class="ks1-obj ks1-obj-star" points="${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const r = i % 2 === 0 ? 23 : 10; const a = (-90 + i * 36) * Math.PI / 180; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ')}"/>`;
  if (kind === 'bird') return `<ellipse class="ks1-obj ks1-obj-bird" cx="${cx}" cy="${cy + 3}" rx="19" ry="14"/><circle class="ks1-obj-bird-head" cx="${cx + 14}" cy="${cy - 8}" r="9"/><polygon class="ks1-obj-beak" points="${cx + 22},${cy - 9} ${cx + 31},${cy - 6} ${cx + 22},${cy - 4}"/><circle class="ks1-obj-eye" cx="${cx + 16}" cy="${cy - 10}" r="2"/>`;
  if (kind === 'frontbird') {
    const eye = (x) => `<circle class="ks1-obj-eye-white" cx="${x}" cy="${cy - 6}" r="7"/><circle class="ks1-obj-eye" cx="${x}" cy="${cy - 6}" r="3.5"/>`;
    return `<ellipse class="ks1-obj ks1-obj-bird" cx="${cx}" cy="${cy}" rx="22" ry="21"/>${eye(cx - 9)}${eye(cx + 9)}<polygon class="ks1-obj-beak" points="${cx - 5},${cy + 3} ${cx + 5},${cy + 3} ${cx},${cy + 11}"/>`;
  }
  return `<circle class="ks1-obj ks1-obj-counter" cx="${cx}" cy="${cy}" r="19"/>`;
}

/** A thing of the second part of a two-part picture: a hollow counter, or any other thing with a ring round it. */
export function secondPartShape(kind, cx, cy) {
  if (kind === 'counter') return `<circle class="ks1-obj ks1-obj-hollow" cx="${cx}" cy="${cy}" r="19"/><circle class="ks1-obj-hollow-ring" cx="${cx}" cy="${cy}" r="10"/>`;
  return `${objectShape(kind, cx, cy)}<circle class="ks1-obj-ring" cx="${cx}" cy="${cy}" r="26"/>`;
}

/** A thing that is taken away: faded, with an ink cross over it. */
export function crossedShape(drawn, cx, cy, reach = 20) {
  return `<g class="ks1-gone">${drawn}</g>${crossOut(cx, cy, reach)}`;
}

export const crossOut = (cx, cy, reach, reachDown = reach) => `<path class="ks1-cross" d="M${cx - reach} ${cy - reachDown} L${cx + reach} ${cy + reachDown} M${cx + reach} ${cy - reachDown} L${cx - reach} ${cy + reachDown}"/>`;
