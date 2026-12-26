// Figures for the "Conditional probability" topic page (src/pages/courses/a-level-statistics/conditional.html).
// Venn diagrams and probability trees from the Statistics figure library, each drawn from the numbers the page uses.
// Every description gives each region's or branch's number, so a reader who cannot see the picture has the same data.
// A question figure's title and description give the data only, never the answer.
import { tree, venn } from '../figure-lib.mjs';
import { HATCH, levelSpan, picture, words } from '../figure-extras.mjs';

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

export const FIGURES = {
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
