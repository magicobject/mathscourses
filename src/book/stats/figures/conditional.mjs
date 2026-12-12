// Figures for the "Conditional probability" topic page (src/pages/courses/a-level-statistics/conditional.html).
// Venn diagrams and probability trees from the Statistics figure library, each drawn from the numbers the page uses.
// Every description gives each region's or branch's number, so a reader who cannot see the picture has the same data.
// A question figure's title and description give the data only, never the answer.
import { tree, venn } from '../figure-lib.mjs';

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

export const FIGURES = {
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
