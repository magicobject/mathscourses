// Figures for the "Conditional probability" topic page (src/pages/courses/a-level-statistics/conditional.html).
// Venn diagrams and probability trees from the Statistics figure library, each drawn from the numbers the page uses.
// Every description gives each region's or branch's number, so a reader who cannot see the picture has the same data.
// A question figure's title and description give the data only, never the answer.
import { tree, venn } from '../figure-lib.mjs';
import { HATCH, levelSpan, picture, words, wordsOnHatch } from '../figure-extras.mjs';

/** The four regions of a two-set Venn diagram, in the order the descriptions read them. */
const vennDesc = (regions) => 'A rectangle holds two overlapping circles, A on the left and B on the right. '
  + `The probability in A only is ${regions.onlyA}, in both circles ${regions.both}, in B only ${regions.onlyB}, `
  + `and outside both circles ${regions.neither}.`;

/** One branch: a label, its probability as a number, and (for a fraction) the text printed on it. */
const branch = (label, p, text) => (text ? { label, p, text } : { label, p });

/** "First stage: Lemon 6/10 and Lime 4/10. After Lemon: ..." for a two-stage tree's description. */
function treeDesc(first, second) {
  const show = (b) => `${b.label} ${b.text ?? b.p}`;
  const after = first.map((b, i) => `After ${b.label}, the branches are ${second[i].map(show).join(' and ')}.`).join(' ');
  return `A probability tree with two stages. The first branches are ${first.map(show).join(' and ')}. ${after}`;
}

const twoStageTree = ({ first, second, id, title }) => tree({ first, second, id, title, desc: treeDesc(first, second) });

// Lesson 5's bag scanner as counts: 2% of 10 000 bags are banned; the alarm sounds for 85% of those and 3% of the rest.
export const SCANNER_BAGS = (() => {
  const [banned, allowed] = [0.02, 0.98].map((share) => Math.round(10000 * share));
  return { banned, allowed, trueAlarms: Math.round(banned * 0.85), falseAlarms: Math.round(allowed * 0.03) };
})();

/** The worked Venn diagram of lesson 2, with one of its events as the new whole: what counts is hatched inside it, and
 * what is ruled out has dashed edges and no numbers. */
export const WORKED_VENN = { onlyA: 0.33, both: 0.12, onlyB: 0.36, neither: 0.19 };
function wholeOfVenn(given, top) {
  const [left, width, height, r] = [120, 480, 280, 105];
  const [ax, bx, y] = [300, 430, top + 150];
  const middle = (ax + bx) / 2;
  const half = Math.sqrt(r * r - ((bx - ax) / 2) ** 2);
  const arc = (large, sweep, end) => `A${r} ${r} 0 ${large} ${sweep} ${middle} ${(y + end * half).toFixed(2)}`;
  const start = `M${middle} ${(y - half).toFixed(2)}`;
  const insideB = given === 'B';
  const { onlyA, both, onlyB, neither } = WORKED_VENN;
  const whole = (insideB ? both + onlyB : onlyA + neither).toFixed(2);
  const counted = insideB ? `${start}${arc(0, 0, 1)}${arc(0, 0, -1)}Z` : `${start}${arc(1, 0, 1)}${arc(0, 1, -1)}Z`;
  const circle = (x, side, solid) => `<circle class="${solid ? `venn-set venn-${side}` : 'guide'}" cx="${x}" cy="${y}" r="${r}"/>`;
  const numbers = insideB
    ? wordsOnHatch(middle, y + 8, String(both)) + words(bx + 45, y + 8, String(onlyB))
    : wordsOnHatch(ax - 45, y + 8, String(onlyA)) + words(left + width - 44, top + height - 20, String(neither));
  return `<g data-given="${insideB ? 'B' : 'not B'}" data-whole="${whole}">${words(360, top - 16, insideB ? `given B: the whole is ${whole}` : `given B\u2032: the whole is ${whole}`)}`
    + `<path class="shade-hatch" fill="url(#hatch)" data-counted="${insideB ? both : onlyA}" d="${counted}"/>`
    + `<rect class="${insideB ? 'guide' : 'line'}" x="${left}" y="${top}" width="${width}" height="${height}"/>${circle(ax, 'a', !insideB)}${circle(bx, 'b', true)}${numbers}`
    + `${words(ax - 90, y - 88, 'A', { alt: true })}${words(bx + 90, y - 88, 'B', { alt: true })}</g>`;
}

/** The commuter tree with each path's product at its end; the paths that end in "on time" are dashed. */
function commutePaths(meta) {
  const [rain, lateIfRain, lateIfDry] = [0.3, 0.25, 0.1];
  const product = (a, b) => String(Math.round(a * b * 1e6) / 1e6);
  const end = (name, first, p) => ({ label: `${name}: ${product(first, p)}`, p });
  const drawn = tree({
    first: [branch('Rain', rain), branch('Dry', 1 - rain)],
    second: [
      [end('Late', rain, lateIfRain), end('On time', rain, 1 - lateIfRain)],
      [end('Late', 1 - rain, lateIfDry), end('On time', 1 - rain, 1 - lateIfDry)],
    ],
    ...meta,
  });
  return drawn.replace(/(data-path="[12]\.2"[^>]*><line class=")line"/g, '$1guide"').replace(/(data-path="[12]\.1"[^>]*><line class=")line"/g, '$1curve"');
}

const flipTree = (pA, afterA, afterNotA, meta) => tree({
  first: [branch('A', pA), branch('A\u2032', 1 - pA)],
  second: [afterA, afterNotA].map(([p, text, otherText]) => [branch('B', p, text), { label: 'B\u2032', p: 1 - p, text: otherText }]),
  ...meta,
});

export const FIGURES = {
  // ---- lesson 2, worked example: the event after the bar becomes the whole ----
  'conditional-new-whole': () => picture('newWhole', {
    id: 'conditional-new-whole',
    title: 'The Venn diagram of the worked example twice: with B as the whole, then with not B as the whole',
    desc: 'Two copies of the Venn diagram. In the first, given B, circle B is the whole, 0.48. The overlap, 0.12, is hatched, and the rest of B is 0.36. Circle A and the rectangle are dashed, because everything outside B is ruled out. In the second, given B\u2032, the whole is everything outside circle B, 0.52. A only, 0.33, is hatched, and the part outside both circles is 0.19.',
    height: 700,
  }, wholeOfVenn('B', 46) + wholeOfVenn('not B', 396), HATCH),

  // ---- lesson 5: the commuter tree again, with the product at the end of each path ----
  'conditional-commute-paths': () => commutePaths({
    id: 'conditional-commute-paths',
    title: 'The commuter tree with the probability of each path at its end',
    desc: 'The first branches are Rain 0.3 and Dry 0.7. After Rain: Late 0.25 and On time 0.75. After Dry: Late 0.1 and On time 0.9. At the ends of the paths are the products: rain and late 0.075, rain and on time 0.225, dry and late 0.07, dry and on time 0.63. The two branches to Late are drawn thick and the two to On time are dashed.',
  }),

  // ---- Flip it, worked examples: a tree with one branch unknown ----
  'conditional-flip-after-not-a': () => flipTree(0.4, [0.3], [0.2, '?', ' '], {
    id: 'conditional-flip-after-not-a',
    title: 'A tree for A and then B, with the branch to B after A\u2032 unknown',
    desc: 'The first branches are A 0.4 and A\u2032 0.6. After A, the branches are B 0.3 and B\u2032 0.7. After A\u2032, the branch to B is marked with a question mark and the branch to B\u2032 is left blank.',
  }),
  'conditional-flip-unknown-branch': () => flipTree(0.25, [0.6, 'x', '1 - x'], [0.2], {
    id: 'conditional-flip-unknown-branch',
    title: 'A tree for A and then B, with the branch to B after A marked x',
    desc: 'The first branches are A 0.25 and A\u2032 0.75. After A, the branches are B, marked x, and B\u2032, marked 1 minus x. After A\u2032, the branches are B 0.2 and B\u2032 0.8.',
  }),

  // ---- lesson 5, the bag scanner as counts out of 10 000 bags, then its alarms drawn to scale ----
  'conditional-scanner-counts': () => {
    const { banned, allowed, trueAlarms, falseAlarms } = SCANNER_BAGS;
    const bags = (count) => `${count}`;
    return tree({
      first: [{ label: 'Banned', p: 0.02, text: bags(banned) }, { label: 'Allowed', p: 0.98, text: bags(allowed) }],
      second: [
        [{ label: 'Alarm', p: 0.85, text: bags(trueAlarms) }, { label: 'No alarm', p: 0.15, text: bags(banned - trueAlarms) }],
        [{ label: 'Alarm', p: 0.03, text: bags(falseAlarms) }, { label: 'No alarm', p: 0.97, text: bags(allowed - falseAlarms) }],
      ],
      id: 'conditional-scanner-counts',
      title: 'The bag scanner tree again, with the number of bags on each branch, out of 10 000 bags',
      desc: `The same two-stage tree with a count on each branch in place of a probability. Of 10 000 bags, ${banned} are banned and ${allowed} are allowed. Of the ${banned} banned bags, ${trueAlarms} sound the alarm and ${banned - trueAlarms} do not. Of the ${allowed} allowed bags, ${falseAlarms} sound the alarm and ${allowed - falseAlarms} do not.`,
    });
  },
  'conditional-scanner-alarms': () => {
    const { trueAlarms, falseAlarms } = SCANNER_BAGS;
    const all = trueAlarms + falseAlarms;
    const [left, width, top, height] = [40, 640, 60, 90];
    const split = left + (trueAlarms / all) * width;
    return picture('splitBar', {
      id: 'conditional-scanner-alarms',
      title: 'All the bags that sound the alarm, split to scale into banned and allowed',
      desc: `One bar stands for the ${all} bags that sound the alarm. It is split to scale into a hatched part for the ${trueAlarms} banned bags, a little over a third of the bar, and a longer plain part for the ${falseAlarms} allowed bags.`,
      height: 220,
    }, `<rect class="bar-hatch" fill="url(#hatch)" data-count="${trueAlarms}" x="${left}" y="${top}" width="${(split - left).toFixed(2)}" height="${height}"/>`
      + `<rect class="stat-bar" data-count="${falseAlarms}" x="${split.toFixed(2)}" y="${top}" width="${(left + width - split).toFixed(2)}" height="${height}"/>`
      + words((left + split) / 2, top - 16, `${trueAlarms} banned`) + words((split + left + width) / 2, top - 16, `${falseAlarms} allowed`)
      + levelSpan(left, left + width, top + height + 24) + words(left + width / 2, top + height + 60, `all ${all} alarms`, { alt: true }), HATCH);
  },

  // ---- lesson 2, worked example: P(A | B), P(B | A) and P(A | B') from a Venn diagram of probabilities ----
  'conditional-venn-worked': () => {
    const regions = { onlyA: 0.33, both: 0.12, onlyB: 0.36, neither: 0.19 };
    return venn({ labels: ['A', 'B'], regions, id: 'conditional-venn-worked', title: 'A Venn diagram of probabilities for events A and B', desc: vennDesc(regions) });
  },

  // ---- lesson 2, check questions: P(A | B) and P(B' | A) ----
  'conditional-q-venn': () => {
    const regions = { onlyA: 0.26, both: 0.24, onlyB: 0.4, neither: 0.1 };
    return venn({ labels: ['A', 'B'], regions, id: 'conditional-q-venn', title: 'A Venn diagram of probabilities for events A and B, for the questions', desc: vennDesc(regions) });
  },

  // ---- lesson 3, worked example: two sweets from a jar of 6 lemon and 4 lime, without replacement ----
  'conditional-jar': () => twoStageTree({
    first: [branch('Lemon', 6 / 10, '6/10'), branch('Lime', 4 / 10, '4/10')],
    second: [
      [branch('Lemon', 5 / 9, '5/9'), branch('Lime', 4 / 9, '4/9')],
      [branch('Lemon', 6 / 9, '6/9'), branch('Lime', 3 / 9, '3/9')],
    ],
    id: 'conditional-jar',
    title: 'A tree for two sweets taken from a jar of 6 lemon and 4 lime sweets, without replacement',
  }),

  // ---- lesson 3, worked example: rain, then late or on time (used again in lesson 5) ----
  'conditional-commute': () => twoStageTree({
    first: [branch('Rain', 0.3), branch('Dry', 0.7)],
    second: [
      [branch('Late', 0.25), branch('On time', 0.75)],
      [branch('Late', 0.1), branch('On time', 0.9)],
    ],
    id: 'conditional-commute',
    title: 'A tree for the weather, then whether the commuter is late',
  }),

  // ---- lesson 3, check question: parcels sorted by hand or by machine, then sent to the right place or not ----
  'conditional-q-parcels': () => twoStageTree({
    first: [branch('Hand', 0.65), branch('Machine', 0.35)],
    second: [
      [branch('Error', 0.04), branch('OK', 0.96)],
      [branch('Error', 0.1), branch('OK', 0.9)],
    ],
    id: 'conditional-q-parcels',
    title: 'A tree for how a parcel is sorted, then whether it is sent to the wrong place',
  }),

  // ---- lesson 5, worked example: a bag scanner ----
  'conditional-scanner': () => twoStageTree({
    first: [branch('Banned', 0.02), branch('Allowed', 0.98)],
    second: [
      [branch('Alarm', 0.85), branch('No alarm', 0.15)],
      [branch('Alarm', 0.03), branch('No alarm', 0.97)],
    ],
    id: 'conditional-scanner',
    title: 'A tree for whether a bag holds a banned item, then whether the scanner sounds its alarm',
  }),

  // ---- lesson 5, check questions: a driver's route, then whether the delivery is late ----
  'conditional-q-routes': () => twoStageTree({
    first: [branch('Coast', 0.6), branch('Motorway', 0.4)],
    second: [
      [branch('Late', 0.15), branch('On time', 0.85)],
      [branch('Late', 0.25), branch('On time', 0.75)],
    ],
    id: 'conditional-q-routes',
    title: 'A tree for the route a driver takes, then whether the delivery is late',
  }),
};
