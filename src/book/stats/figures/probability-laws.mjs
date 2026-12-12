// Figures for the "Exclusive and independent events" topic page (src/pages/courses/a-level-statistics/probability-laws.html).
// Venn diagrams and probability trees from the Statistics figure library, each drawn from the numbers the page uses.
// Every description gives each region's or branch's number, so a reader who cannot see the picture has the same data.
// A question figure's title and description give the data only, never the answer.
import { tree, venn } from '../figure-lib.mjs';

/** The four regions of a two-set Venn diagram, in the order the descriptions read them. */
const vennDesc = (setA, setB, regions, unit) => `A rectangle holds two overlapping circles, ${setA} on the left and ${setB} on the right. `
  + `The number in ${setA} only is ${regions.onlyA.text ?? regions.onlyA}${unit}, the number in both circles is ${regions.both.text ?? regions.both}${unit}, `
  + `the number in ${setB} only is ${regions.onlyB.text ?? regions.onlyB}${unit}, and the number outside both circles is ${regions.neither.text ?? regions.neither}${unit}.`;

export const FIGURES = {
  // ---- lesson 1: 20 cards numbered 1 to 20; A is "a multiple of 4", B is "more than 14" ----
  'probability-laws-cards': () => {
    const regions = { onlyA: 3, both: 2, onlyB: 4, neither: 11 };
    return venn({
      labels: ['A', 'B'], regions,
      id: 'probability-laws-cards',
      title: 'Twenty cards numbered 1 to 20: A is a multiple of 4, B is more than 14',
      desc: `${vennDesc('A', 'B', regions, ' cards')} A only holds 4, 8 and 12. Both holds 16 and 20. B only holds 15, 17, 18 and 19.`,
    });
  },

  // ---- lesson 1, worked example: a Venn diagram of probabilities ----
  'probability-laws-venn-worked': () => {
    const regions = { onlyA: 0.25, both: 0.15, onlyB: 0.4, neither: 0.2 };
    return venn({
      labels: ['A', 'B'], regions,
      id: 'probability-laws-venn-worked',
      title: 'A Venn diagram of probabilities for events A and B',
      desc: vennDesc('A', 'B', regions, ''),
    });
  },

  // ---- lesson 1, check question: find P(B') ----
  'probability-laws-q-venn': () => {
    const regions = { onlyA: 0.18, both: 0.07, onlyB: 0.4, neither: 0.35 };
    return venn({
      labels: ['A', 'B'], regions,
      id: 'probability-laws-q-venn',
      title: 'A Venn diagram of probabilities for events A and B, for the question',
      desc: vennDesc('A', 'B', regions, ''),
    });
  },

  // ---- lesson 2, worked example: the Venn diagram filled in from P(A), P(B) and P(A union B) ----
  'probability-laws-addition': () => {
    const regions = { onlyA: 0.39, both: 0.16, onlyB: 0.19, neither: 0.26 };
    return venn({
      labels: ['A', 'B'], regions,
      id: 'probability-laws-addition',
      title: 'The Venn diagram for P(A) = 0.55, P(B) = 0.35 and P(A or B or both) = 0.74',
      desc: vennDesc('A', 'B', regions, ''),
    });
  },

  // ---- lesson 3: the cards again; A is "a multiple of 4", E is "an odd number": no card is in both ----
  'probability-laws-exclusive': () => {
    const regions = { onlyA: 5, both: 0, onlyB: 10, neither: 5 };
    return venn({
      labels: ['A', 'E'], regions,
      id: 'probability-laws-exclusive',
      title: 'Twenty cards numbered 1 to 20: A is a multiple of 4, E is an odd number',
      desc: `${vennDesc('A', 'E', regions, ' cards')} The overlap is empty: no card is both a multiple of 4 and odd.`,
    });
  },

  // ---- lesson 5, check question: a Venn diagram of counts, to test for independence ----
  'probability-laws-q-venn-counts': () => {
    const regions = { onlyA: 12, both: 8, onlyB: 12, neither: 18 };
    return venn({
      labels: ['A', 'B'], regions,
      id: 'probability-laws-q-venn-counts',
      title: 'A Venn diagram of the numbers of people in events A and B, out of 50 people',
      desc: vennDesc('A', 'B', regions, ' people'),
    });
  },

  // ---- lesson 6, worked example: two archers, independent ----
  'probability-laws-archers': () => tree({
    first: [{ label: 'first hits', p: 0.75 }, { label: 'first misses', p: 0.25 }],
    second: [
      [{ label: 'second hits', p: 0.8 }, { label: 'second misses', p: 0.2 }],
      [{ label: 'second hits', p: 0.8 }, { label: 'second misses', p: 0.2 }],
    ],
    id: 'probability-laws-archers',
    title: 'A tree diagram for two archers who each shoot one arrow',
    desc: 'The first stage has two branches: the first archer hits with probability 0.75 or misses with probability 0.25. After each of them, the second stage has the same two branches: the second archer hits with probability 0.8 or misses with probability 0.2.',
  }),

  // ---- lesson 6, check question: a filling machine and a capping machine, independent ----
  'probability-laws-q-tree': () => tree({
    first: [{ label: 'fill OK', p: 0.95 }, { label: 'fill faulty', p: 0.05 }],
    second: [
      [{ label: 'cap OK', p: 0.92 }, { label: 'cap faulty', p: 0.08 }],
      [{ label: 'cap OK', p: 0.92 }, { label: 'cap faulty', p: 0.08 }],
    ],
    id: 'probability-laws-q-tree',
    title: 'A tree diagram for the filling and the cap of one bottle',
    desc: 'The first stage has two branches: the filling is OK with probability 0.95 or faulty with probability 0.05. After each of them, the second stage has the same two branches: the cap is OK with probability 0.92 or faulty with probability 0.08.',
  }),

  // ---- Flip it, worked example: one region unknown ----
  'probability-laws-flip-venn': () => {
    const regions = { onlyA: 0.2, both: { text: 'x' }, onlyB: 0.3, neither: 0.1 };
    return venn({
      labels: ['A', 'B'], regions,
      id: 'probability-laws-flip-venn',
      title: 'A Venn diagram of probabilities with the overlap unknown, marked x',
      desc: vennDesc('A', 'B', regions, ''),
    });
  },

  // ---- Flip it, check question: one region unknown ----
  'probability-laws-q-flip-venn': () => {
    const regions = { onlyA: 0.15, both: { text: 'y' }, onlyB: 0.25, neither: 0.32 };
    return venn({
      labels: ['A', 'B'], regions,
      id: 'probability-laws-q-flip-venn',
      title: 'A Venn diagram of probabilities with the overlap unknown, marked y',
      desc: vennDesc('A', 'B', regions, ''),
    });
  },
};

