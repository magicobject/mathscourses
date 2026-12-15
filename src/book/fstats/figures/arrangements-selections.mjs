// Figures for the Arrangements, selections and probability topic page (src/pages/courses/further-statistics/arrangements-selections.html).
// Both are rows of places to fill: each box is a place, and the label under it says how many objects can go there.
// A description never gives the answer to a question.
import { trialStrip } from '../figure-lib.mjs';

export const FIGURES = {
  // ---- lesson 1: three places, 3 choices then 2 then 1 ----
  'arrangements-selections-places': () => trialStrip({
    outcomes: ['?', '?', '?'],
    labels: ['3 choices', '2 choices', '1 choice'],
    id: 'arrangements-selections-places',
    title: 'Three places in a row, with 3 choices for the first, 2 for the second and 1 for the third',
    desc: 'Three boxes in a row, each holding a question mark, for a place not yet filled. Under the first box is the label 3 choices, under the second 2 choices and under the third 1 choice.',
  }),

  // ---- lesson 3: a fixed place is filled first ----
  'arrangements-selections-fixed-first': () => trialStrip({
    outcomes: ['?', '?', '?', '?', '?'],
    labels: ['1 way', '4 choices', '3 choices', '2 choices', '1 choice'],
    id: 'arrangements-selections-fixed-first',
    title: 'Five places in a row, with the first place fixed',
    desc: 'Five boxes in a row, each holding a question mark. Under the first box is the label 1 way, because that place must hold one particular object. Under the other four boxes are the labels 4 choices, 3 choices, 2 choices and 1 choice.',
  }),
};
